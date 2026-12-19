/**
 * chatbot-engine.js
 * Motor de Inteligencia Normativa con Revelación Progresiva de Skills (SAMGP 2026)
 * Carga primero el índice ligero (data/skills/index_router.json + data/chatbot_knowledge.json)
 * y descarga bajo demanda (lazy-fetch) únicamente las Skills modulares necesarias
 * (data/skills/skill_00..09_*.json), cuidando LocalStorage y reduciendo tokens enviados a Gemini.
 */

const ALLOWED_SHORT_ACRONYMS = new Set(['ia', 'nt', 'ds', 'rm', 'op', 'oa', 'ua']);

const CITATION_WORDS = new Set([
    'ley', 'ds', 'decreto', 'supremo', 'legislativo', 'nt', 'norma', 'tecnica',
    'rsgp', 'rde', 'rm', 'resolucion', 'directiva', 'lineamientos', 'reglamento',
    'pcm', 'sgp', 'midagri', 'minagri', 'pcc', 'agroideas', 'segun', 'nro', 'num', 'sgtd', 'iso', 'iec'
]);

const STOPWORDS = new Set([
    'que', 'para', 'como', 'con', 'sin', 'por', 'sobre', 'entre', 'hacia', 'hasta', 'desde',
    'cuales', 'cual', 'quien', 'quienes', 'donde', 'cuando', 'cuyo', 'cuya', 'cuyos', 'cuyas',
    'son', 'sea', 'ser', 'estar', 'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas',
    'aquel', 'aquella', 'aquellos', 'aquellas', 'esto', 'eso', 'aquello', 'mas', 'muy', 'tanto',
    'del', 'las', 'los', 'una', 'uno', 'unas', 'unos', 'pero', 'sino', 'porque', 'pues', 'aunque',
    'habia', 'hay', 'tiene', 'tienen', 'hacer', 'pueden', 'puede', 'debe', 'deben', 'ademas',
    'luego', 'tambien', 'asi', 'bien', 'solo', 'solamente', 'cada', 'todo', 'toda', 'todos', 'todas',
    'institucion', 'institucional', 'entidad', 'entidades', 'publica', 'publicas', 'publico', 'publicos',
    'estado', 'estatal', 'gestion', 'general', 'sistema', 'sistemas',
    'oficina', 'camioneta', 'pasaporte', 'motor', 'reparar', 'renovar', 'cocinar', 'receta',
    'preparar', 'ceviche', 'norteno', 'futbol', 'partido', 'pelicula', 'clima'
]);

class SAMGPChatbotEngine {
    constructor() {
        this.CURRENT_VERSION = '2026.9';
        this.STORAGE_KEYS = {
            KNOWLEDGE: 'samgp_knowledge_base',
            ROUTER: 'samgp_skills_router_v2026_9',
            HISTORY: 'samgp_chat_history',
            SETTINGS: 'samgp_chatbot_settings'
        };
        this.knowledgeBase = null;
        this.routerIndex = null;
        this.skillsCache = new Map();
        this.allSkillsLoaded = false;
        this.history = [];
        this.settings = {
            useLiveLLM: false,
            geminiApiKey: '',
            activeCategory: 'all'
        };
        this.isInitialized = false;
    }

    safeSetStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            console.warn(`[SAMGP Chatbot Engine] No se pudo guardar en LocalStorage (${key}):`, err.name);
        }
    }

    async init() {
        if (this.isInitialized) return true;

        this.loadSettings();
        this.loadHistory();

        try {
            // Limpiar clave obsoleta de versión anterior para mantener LocalStorage limpio
            try { localStorage.removeItem('samgp_skills_router_v2026_8'); } catch (_) {}

            const [kbData, routerData] = await Promise.all([
                this.loadVersionedJson(this.STORAGE_KEYS.KNOWLEDGE, 'data/chatbot_knowledge.json'),
                this.loadVersionedJson(this.STORAGE_KEYS.ROUTER, 'data/skills/index_router.json')
            ]);
            this.knowledgeBase = kbData;
            this.routerIndex = routerData;
            this.isInitialized = true;
            const totalModules = this.routerIndex?.metadata?.total_modules || this.knowledgeBase?.metadata?.total_modules || 10;
            const totalNodes = this.routerIndex?.metadata?.total_nodes || this.knowledgeBase?.knowledge_nodes?.length || 0;
            console.log(`✅ [SAMGP Chatbot Engine] v${this.CURRENT_VERSION} listo. Módulos/Skills: ${totalModules} | Nodos indexados: ${totalNodes}`);
            return true;
        } catch (error) {
            console.error('❌ [SAMGP Chatbot Engine] Error al inicializar:', error);
            return false;
        }
    }

    async loadVersionedJson(storageKey, fileUrl) {
        const cachedRaw = localStorage.getItem(storageKey);
        if (cachedRaw) {
            try {
                const parsed = JSON.parse(cachedRaw);
                if (parsed?.metadata?.version === this.CURRENT_VERSION) {
                    return parsed;
                }
            } catch (e) {
                console.warn(`Caché inválida en ${storageKey}, recargando desde ${fileUrl}...`);
            }
        }
        const response = await fetch(fileUrl);
        if (!response.ok) throw new Error(`No se pudo cargar ${fileUrl} (HTTP ${response.status})`);
        const freshData = await response.json();
        this.safeSetStorage(storageKey, freshData);
        return freshData;
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem(this.STORAGE_KEYS.SETTINGS);
            if (saved) {
                this.settings = { ...this.settings, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.error('Error cargando ajustes:', e);
        }
    }

    saveSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.safeSetStorage(this.STORAGE_KEYS.SETTINGS, this.settings);
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem(this.STORAGE_KEYS.HISTORY);
            if (saved) {
                this.history = JSON.parse(saved);
            } else {
                this.history = [this.buildWelcomeMessage()];
                this.saveHistory();
            }
        } catch (e) {
            console.error('Error cargando historial:', e);
            this.history = [this.buildWelcomeMessage()];
        }
    }

    buildWelcomeMessage() {
        return {
            id: 'msg_welcome_' + Date.now(),
            sender: 'ai',
            text: `<p>👋 ¡Hola! Soy el <strong>Asistente Virtual del Sistema Administrativo de Modernización de la Gestión Pública (SAMGP)</strong> al 2030.</p>
                   <p class="mt-2">Trabajo con <strong>10 Skills Normativas modulares</strong> que indexan el marco legal oficial del Perú: la <strong>Ley N° 27658</strong>, la <strong>PNMGP al 2030 (DS N° 103-2022-PCM)</strong>, el <strong>Reglamento SAMGP</strong>, las <strong>Normas Técnicas 2025</strong> (Procesos, Calidad, Conocimiento e Innovación), los <strong>Instructivos Operativos de AGROIDEAS</strong> y el nuevo módulo de <strong>Inteligencia Artificial</strong> (<strong>Ley N° 31814</strong>, <strong>DS N° 115-2025-PCM</strong>, <strong>ENIA 2026-2030</strong>, ISO/IEC 42001 y Guías IA).</p>
                   <p class="mt-2 font-semibold text-blue-900">¿En qué consulta normativa o técnica te puedo ayudar hoy?</p>`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sources: []
        };
    }

    saveHistory() {
        this.safeSetStorage(this.STORAGE_KEYS.HISTORY, this.history);
    }

    clearHistory() {
        this.history = [this.buildWelcomeMessage()];
        this.saveHistory();
        return this.history;
    }

    setActiveCategory(categoryId) {
        this.saveSettings({ activeCategory: categoryId });
    }

    normalizeText(text) {
        if (!text) return '';
        return text.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s\-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    stemToken(word) {
        if (!word || word.length < 5) return word;
        const stripped = word.replace(
            /(?:aciones|acion|iciones|icion|mientos|miento|idades|idad|ales|al|icos|icas|ico|ica|ivos|ivas|ivo|iva|ando|iendo|aron|ieron|an|en|ar|er|ir|es|s)$/,
            ''
        );
        return stripped.length >= 4 ? stripped : word;
    }

    extractQueryNormNumbers(normalizedQuery) {
        const nums = new Set();
        for (const m of normalizedQuery.matchAll(/\b(\d{1,5}-\d{4})\b/g)) {
            nums.add(m[1]);
        }
        for (const m of normalizedQuery.matchAll(/\bley\s*(?:n\s*)?(\d{4,5})\b/g)) {
            nums.add(`ley ${m[1]}`);
        }
        for (const m of normalizedQuery.matchAll(/\biso\s*(?:iec\s*)?(\d{4,5})\b/g)) {
            nums.add(`iso ${m[1]}`);
        }
        return Array.from(nums);
    }

    tokenizeQuery(normalizedQuery) {
        return normalizedQuery
            .replace(/-/g, ' ')
            .split(' ')
            .filter(w => (w.length > 2 || ALLOWED_SHORT_ACRONYMS.has(w)) && !STOPWORDS.has(w));
    }

    splitSemanticTokens(queryTokens) {
        return queryTokens.filter(tok => !CITATION_WORDS.has(tok) && !/^\d+$/.test(tok));
    }

    toStemSet(text) {
        const stems = new Set();
        for (const w of this.normalizeText(text).replace(/-/g, ' ').split(' ')) {
            if (!w || w.length < 2) continue;
            stems.add(w);
            stems.add(this.stemToken(w));
        }
        return stems;
    }

    /**
     * Etapa 1 (Enrutamiento Ligero): Identifica qué Skills modulares descargar según la consulta.
     */
    routeCandidateSkills(query) {
        const dir = this.routerIndex?.skills_directory || [];
        if (dir.length === 0) return [];

        if (this.settings.activeCategory !== 'all') {
            return dir.filter(entry => entry.category === this.settings.activeCategory);
        }

        const normQ = this.normalizeText(query);
        const tokens = this.tokenizeQuery(normQ);

        const scored = dir.map(entry => {
            let score = 0;
            const normName = this.normalizeText(entry.name);
            const normSummary = this.normalizeText(entry.summary);

            for (const code of (entry.norm_codes || [])) {
                const normCode = this.normalizeText(code);
                if (normCode && normQ.includes(normCode)) score += 12.0;
            }
            for (const kw of (entry.routing_keywords || [])) {
                const normKw = this.normalizeText(kw);
                if (!normKw) continue;
                if (normKw.length <= 3) {
                    if (new RegExp(`\\b${normKw}\\b`).test(normQ)) score += 6.0;
                } else if (normQ.includes(normKw)) {
                    score += 7.0;
                }
            }
            for (const tok of tokens) {
                if (normName.includes(tok)) score += 2.0;
                if (normSummary.includes(tok)) score += 0.9;
            }
            return { entry, score };
        });

        scored.sort((a, b) => b.score - a.score);
        const topMatches = scored.filter(item => item.score > 0).slice(0, 3).map(item => item.entry);
        return topMatches;
    }

    async ensureSkillsLoaded(skillEntries) {
        const loaded = [];
        await Promise.all(skillEntries.map(async entry => {
            if (this.skillsCache.has(entry.skill_id)) {
                loaded.push(this.skillsCache.get(entry.skill_id));
                return;
            }
            try {
                const resp = await fetch(entry.file);
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const skillData = await resp.json();
                this.skillsCache.set(entry.skill_id, skillData);
                loaded.push(skillData);
            } catch (err) {
                console.warn(`No se pudo cargar la skill ${entry.file}:`, err);
            }
        }));
        if (this.routerIndex?.skills_directory && this.skillsCache.size >= this.routerIndex.skills_directory.length) {
            this.allSkillsLoaded = true;
        }
        return loaded;
    }

    collectCandidateNodes(loadedSkills) {
        const byId = new Map();
        // Base executive nodes (matching activeCategory if filtered)
        for (const node of (this.knowledgeBase?.knowledge_nodes || [])) {
            if (this.settings.activeCategory !== 'all' && node.category !== this.settings.activeCategory) continue;
            byId.set(node.id, node);
        }
        // Full nodes from lazy-loaded skills (override base copies by ID)
        for (const skill of loadedSkills) {
            for (const node of (skill.knowledge_nodes || [])) {
                if (this.settings.activeCategory !== 'all' && node.category !== this.settings.activeCategory) continue;
                byId.set(node.id, node);
            }
        }
        return Array.from(byId.values());
    }

    /**
     * Etapa 2 (Scoring Granular): Separa tokens de citación normativa (puntaje acotado)
     * de tokens semánticos con stemming español, priorizando quick_prompt y question_patterns.
     */
    retrieveRelevantNodes(query, candidateNodes = null) {
        const nodes = candidateNodes || this.knowledgeBase?.knowledge_nodes || [];
        if (nodes.length === 0) return [];

        const normalizedQuery = this.normalizeText(query);
        const queryTokens = this.tokenizeQuery(normalizedQuery);
        const semanticTokens = this.splitSemanticTokens(queryTokens);
        const semanticStems = Array.from(new Set(semanticTokens.map(t => this.stemToken(t))));
        const queryNormNumbers = this.extractQueryNormNumbers(normalizedQuery);
        const asksHistorical2023 = /\b(2023|095|202|224|244)\b/.test(normalizedQuery);
        const asksSpecificSection = /\b(art[ií]culo|anexo|p[aá]g|pagina|numeral|literal|disposici[oó]n)\s*\d+/i.test(query);

        const scoredNodes = nodes.map(node => {
            if (this.settings.activeCategory !== 'all' && node.category !== this.settings.activeCategory) {
                return { node, score: 0, hasKeywordMatch: false };
            }

            let score = 0;
            let hasKeywordMatch = false;
            const normTitle = this.normalizeText(node.title);
            const normSource = this.normalizeText(node.source);
            const normAnswer = this.normalizeText((node.answer || '').replace(/<[^>]*>?/gm, ' '));
            const titleStems = this.toStemSet(normTitle);
            const sourceStems = this.toStemSet(normSource);
            const answerStems = this.toStemSet(normAnswer);
            const kwText = (node.keywords || []).join(' ');
            const kwStems = this.toStemSet(kwText);

            // A1. Coincidencia con quick_prompt (señal más precisa para chips sugeridos)
            if (node.quick_prompt) {
                const normQuick = this.normalizeText(node.quick_prompt);
                if (normQuick && (normalizedQuery === normQuick || normalizedQuery.includes(normQuick) || normQuick.includes(normalizedQuery))) {
                    score += 20.0;
                    hasKeywordMatch = true;
                }
            }

            // A2. Coincidencia en question_patterns (subcadena o >= 75% de stems semánticos)
            let matchedPattern = false;
            for (const qp of (node.question_patterns || [])) {
                const normQP = this.normalizeText(qp);
                if (!normQP || normQP.length < 5) continue;
                let isHit = normalizedQuery.includes(normQP) || normQP.includes(normalizedQuery);
                if (!isHit && semanticStems.length >= 2) {
                    const qpStems = this.toStemSet(normQP);
                    const overlap = semanticStems.filter(s => qpStems.has(s)).length;
                    if (overlap / semanticStems.length >= 0.75) {
                        isHit = true;
                    }
                }
                if (isHit && !matchedPattern) {
                    score += 12.0;
                    matchedPattern = true;
                    hasKeywordMatch = true;
                }
            }

            // B. Puntaje de citación normativa ACOTADO (máx +6.0 por nodo para no ahogar la intención)
            let hasCitationMatch = false;
            if (queryNormNumbers.length > 0) {
                const combinedMeta = `${normTitle} ${normSource} ${this.normalizeText(kwText)}`;
                for (const ref of queryNormNumbers) {
                    if (combinedMeta.includes(ref)) {
                        hasCitationMatch = true;
                        break;
                    }
                }
                if (hasCitationMatch) {
                    score += 6.0;
                    hasKeywordMatch = true;
                }
            }

            // C1. Frases clave no-citación (ej. "valor publico", "sistemas administrativos", "riesgo alto")
            let phraseMatches = 0;
            for (const kw of (node.keywords || [])) {
                const normKw = this.normalizeText(kw);
                if (!normKw || !normKw.includes(' ')) continue;
                if (/\b\d{1,5}-\d{4}\b|\bley\s+\d|\bds\s+\d|\brm\s+\d|\brsgp\s+\d|\brde\s+\d|\bnt\s+\d/.test(normKw)) continue;
                if (normalizedQuery.includes(normKw)) {
                    phraseMatches++;
                    if (phraseMatches <= 2) {
                        score += 6.5;
                    }
                    hasKeywordMatch = true;
                }
            }

            // C2. Coincidencia semántica con stemming (sin contar códigos de citación)
            let matchedSemanticCount = 0;
            const activeSemantic = semanticTokens.length > 0 ? semanticTokens : queryTokens;
            for (const tok of activeSemantic) {
                const stem = this.stemToken(tok);
                const hitTitle = titleStems.has(tok) || titleStems.has(stem);
                const hitKw = kwStems.has(tok) || kwStems.has(stem);
                const hitSource = sourceStems.has(tok) || sourceStems.has(stem);
                const hitAnswer = answerStems.has(tok) || answerStems.has(stem);

                if (hitTitle || hitKw || hitSource || hitAnswer) {
                    matchedSemanticCount++;
                    if (hitTitle) score += 3.2;
                    if (hitKw) {
                        score += 2.5;
                        hasKeywordMatch = true;
                    }
                    if (!hitTitle && hitSource) score += 1.5;
                    if (hitAnswer) score += 1.0;
                }
            }

            // D. Cobertura de intención semántica y penalización cuando solo coincide el número de norma
            if (semanticTokens.length >= 2 && matchedSemanticCount === semanticTokens.length) {
                score *= 1.25;
            } else if (semanticTokens.length >= 1 && matchedSemanticCount === 0 && !matchedPattern) {
                score *= 0.25;
            }

            // E. Boost de precisión según tipo de consulta (curado vs artículo específico)
            if (score > 0) {
                if (asksSpecificSection && node.tier === 'extracted') {
                    const secMatches = query.match(/(?:art[ií]culo|anexo)\s*\d+/gi) || [];
                    for (const sm of secMatches) {
                        const smNorm = this.normalizeText(sm);
                        if (normTitle.includes(smNorm) || normSource.includes(smNorm)) {
                            score += 5.0;
                            hasKeywordMatch = true;
                        }
                    }
                } else if (!asksSpecificSection && node.tier === 'curated' && !(asksHistorical2023 && node.cohort === '2024')) {
                    score *= 1.35;
                }
            }

            // F. Aislamiento de cohorte: EEMRI 2023 se prioriza solo si el usuario consulta por 2023/RDEs de 2023
            if (node.is_historical_cohort === true || node.cohort === '2023') {
                if (asksHistorical2023) {
                    score *= 1.4;
                } else {
                    score *= 0.45;
                }
            }

            if (!hasKeywordMatch && score < 3.2) {
                score = 0;
            }

            return { node, score, hasKeywordMatch };
        });

        scoredNodes.sort((a, b) => b.score - a.score);
        return scoredNodes;
    }

    retrieveGlossaryMatches(query, loadedSkills) {
        const normQ = this.normalizeText(query);
        const matches = [];
        for (const skill of loadedSkills) {
            const skillName = skill.skill_meta?.name || '';
            for (const item of (skill.glossary || [])) {
                const normTerm = this.normalizeText(item.term);
                if (!normTerm || normTerm.length < 2) continue;
                const hit = normTerm.length <= 4
                    ? new RegExp(`\\b${normTerm}\\b`).test(normQ)
                    : normQ.includes(normTerm);
                if (hit) {
                    const score = (normQ.includes(`que es ${normTerm}`) || normQ.includes(`que significa ${normTerm}`)) ? 10.0 : 6.0;
                    matches.push({ ...item, skill_name: skillName, category: skill.skill_meta?.category, score });
                }
            }
        }
        matches.sort((a, b) => b.score - a.score);
        return matches.slice(0, 3);
    }

    formatPdfLink(pdfPath, page) {
        if (!pdfPath) return '';
        const base = pdfPath.split('#')[0];
        return page ? `${base}#page=${page}` : base;
    }

    async processUserQuery(userText) {
        const userMsg = {
            id: 'msg_u_' + Date.now(),
            sender: 'user',
            text: userText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        this.history.push(userMsg);
        this.saveHistory();

        // Etapa 1: Enrutamiento progresivo y carga bajo demanda
        const routedEntries = this.routeCandidateSkills(userText);
        let loadedSkills = await this.ensureSkillsLoaded(routedEntries);
        let candidateNodes = this.collectCandidateNodes(loadedSkills);
        let retrieved = this.retrieveRelevantNodes(userText, candidateNodes);

        // Fallback de exhaustividad: si no hubo coincidencia fuerte y aún faltan skills por cargar en modo 'all'
        if (
            this.settings.activeCategory === 'all' &&
            !this.allSkillsLoaded &&
            (!retrieved[0] || retrieved[0].score < 3.5) &&
            this.routerIndex?.skills_directory?.length
        ) {
            const loadedIds = new Set(this.skillsCache.keys());
            const missingEntries = this.routerIndex.skills_directory.filter(e => !loadedIds.has(e.skill_id));
            if (missingEntries.length > 0) {
                const extraSkills = await this.ensureSkillsLoaded(missingEntries);
                loadedSkills = [...loadedSkills, ...extraSkills];
                candidateNodes = this.collectCandidateNodes(loadedSkills);
                retrieved = this.retrieveRelevantNodes(userText, candidateNodes);
            }
        }

        const glossaryMatches = this.retrieveGlossaryMatches(userText, loadedSkills);
        const topCandidate = retrieved[0];

        const aiMsg = {
            id: 'msg_ai_' + (Date.now() + 1),
            sender: 'ai',
            text: '',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sources: []
        };

        // Guardrail Out-of-Scope
        const hasValidNode = topCandidate && topCandidate.score >= 2.5;
        const hasStrongGlossary = glossaryMatches.length > 0 && glossaryMatches[0].score >= 8.0;

        if (!hasValidNode && !hasStrongGlossary) {
            aiMsg.text = `<p>⚖️ <strong>Consulta fuera del alcance de especialización (Out of Scope):</strong></p>
                          <p class="mt-2">Como Asistente Virtual institucional del <strong>SAMGP</strong>, mi especialización está delimitada a los <strong>10 módulos normativos</strong> indexados:</p>
                          <ul class="list-disc pl-5 mt-2 space-y-1 text-slate-700">
                            <li><strong>Ley N° 27658 y DS N° 030-2002-PCM:</strong> Modernización del Estado y Valor Público.</li>
                            <li><strong>Política Nacional al 2030:</strong> Enfoques y sus 4 Objetivos Prioritarios (DS N° 103-2022-PCM).</li>
                            <li><strong>Reglamento SAMGP:</strong> Ente rector (SGP-PCM) y articulación sistémica (DS N° 123-2018-PCM).</li>
                            <li><strong>Normas Técnicas 2025:</strong> Gestión por Procesos (NT N° 002-2025), Calidad de Servicios (GCS), Gestión del Conocimiento (RSGP N° 001-2025) e Innovación Pública (RSGP N° 007-2025).</li>
                            <li><strong>Estructura del Estado:</strong> Ley N° 29158 (LOPE), DS N° 054-2018-PCM, ROF y MOP.</li>
                            <li><strong>Instructivos Operativos AGROIDEAS:</strong> Asociatividad, Gestión Empresarial (RDE 114-2026), Formas Asociativas, EEMRI (2024 / 2023) y Adopción de Tecnología (RDE 260-2023).</li>
                            <li><strong>Inteligencia Artificial en el Estado:</strong> Ley N° 31814, Reglamento DS N° 115-2025-PCM, ENIA 2026-2030 (RM N° 152-2026-PCM), ISO/IEC 42001 y Guías Metodológicas IA (SIPA / Gemini / NotebookLM / Antigravity).</li>
                          </ul>
                          <p class="mt-2 font-semibold text-blue-900">Por favor, reformula tu consulta en relación a las materias indicadas para brindarte el sustento documental exacto.</p>`;
            this.history.push(aiMsg);
            this.saveHistory();
            return { userMsg, aiMsg };
        }

        // Modo Gemini API en vivo con grounding progresivo (Decision Rules + Glossary + Top-4 Nodos)
        let fallbackTriggered = false;
        if (this.settings.useLiveLLM && this.settings.geminiApiKey && this.settings.geminiApiKey.trim() !== '') {
            try {
                const topNodes = retrieved.filter(r => r.score >= 2.0).slice(0, 4);
                const llmResult = await this.callGeminiAPI(userText, topNodes, loadedSkills, glossaryMatches);
                aiMsg.text = llmResult.text;
                aiMsg.sources = llmResult.sources;
                this.history.push(aiMsg);
                this.saveHistory();
                return { userMsg, aiMsg };
            } catch (error) {
                console.warn('Fallo al consultar Gemini en vivo, aplicando Fallback local:', error);
                fallbackTriggered = true;
            }
        }

        // Respuesta local desde Glosario si es una pregunta directa de definición sin nodo fuerte
        if (!hasValidNode && hasStrongGlossary) {
            const g = glossaryMatches[0];
            aiMsg.text = `<p><strong>${g.term}</strong> <em>(${g.skill_name})</em>:</p><p class="mt-1.5">${g.definition}</p>`;
            aiMsg.sources = [{
                title: `${g.source} (Glosario)`,
                category: g.category,
                page: g.page || null,
                pdf_path: ''
            }];
            this.history.push(aiMsg);
            this.saveHistory();
            return { userMsg, aiMsg };
        }

        // Respuesta estándar local de alta precisión
        aiMsg.text = topCandidate.node.answer;
        if (fallbackTriggered) {
            aiMsg.text = `<div class="mb-3 p-3 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl text-amber-900 text-xs flex items-start gap-2.5 shadow-sm">
                            <span class="text-base leading-none shrink-0">⚠️</span>
                            <div>
                                <strong class="block font-bold">Mecanismo de Resiliencia Activado (Fallback Local)</strong>
                                No se pudo conectar con Google Gemini en vivo. El sistema respondió automáticamente desde las Skills locales sin interrupción.
                            </div>
                          </div>` + aiMsg.text;
        }

        const primaryNode = topCandidate.node;
        aiMsg.sources = [{
            title: primaryNode.source,
            category: primaryNode.category,
            page: primaryNode.page || null,
            skill_title: primaryNode.skill_title || null,
            pdf_path: this.formatPdfLink(primaryNode.pdf_path, primaryNode.page)
        }];

        if (
            retrieved.length > 1 &&
            retrieved[1].score > (topCandidate.score * 0.6) &&
            retrieved[1].node.id !== primaryNode.id
        ) {
            const secondaryNode = retrieved[1].node;
            aiMsg.sources.push({
                title: secondaryNode.source,
                category: secondaryNode.category,
                page: secondaryNode.page || null,
                skill_title: secondaryNode.skill_title || null,
                pdf_path: this.formatPdfLink(secondaryNode.pdf_path, secondaryNode.page)
            });
        }

        this.history.push(aiMsg);
        this.saveHistory();
        return { userMsg, aiMsg };
    }

    async callGeminiAPI(userPrompt, topNodes, loadedSkills = [], glossaryMatches = []) {
        const apiKey = this.settings.geminiApiKey.trim();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

        const primaryCategory = topNodes[0]?.node?.category;
        const primarySkill = loadedSkills.find(s => s.skill_meta?.category === primaryCategory);
        const rulesText = primarySkill?.decision_rules?.length
            ? `REGLAS DE DECISIÓN (${primarySkill.skill_meta.name}):\n- ${primarySkill.decision_rules.join('\n- ')}\n\n`
            : '';

        const glossaryText = glossaryMatches.length
            ? `GLOSARIO RELEVANTE:\n${glossaryMatches.map(g => `- ${g.term}: ${g.definition} (${g.source})`).join('\n')}\n\n`
            : '';

        const nodesText = topNodes.map((item, idx) => {
            const cleanBody = (item.node.answer || '').replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
            const pageInfo = item.node.page ? ` [Pág. ${item.node.page}]` : '';
            return `--- FUENTE ${idx + 1}: ${item.node.source}${pageInfo} ---\n${cleanBody}\n`;
        }).join('\n');

        const systemPrompt = `Eres el Asistente Virtual Especializado del Sistema Administrativo de Modernización de la Gestión Pública (SAMGP), Instructivos Operativos AGROIDEAS y Marco de Inteligencia Artificial del Perú (AGROIDEAS - MIDAGRI).
Responde en HTML limpio (<p>, <strong>, <ul>, <ol>, <li>), de forma rigurosa, concisa e institucional.
Instrucción Innegociable: Responde EXCLUSIVAMENTE usando el contexto de Skills Normativas proporcionado, citando norma, artículo o página exacta. Si una referencia corresponde a la cohorte EEMRI 2023, acláralo explícitamente frente a EEMRI 2024.

${rulesText}${glossaryText}CONTEXTO RECUPERADO:
${nodesText}`;

        const payload = {
            contents: [{
                parts: [
                    { text: systemPrompt },
                    { text: `Pregunta del usuario: ${userPrompt}` }
                ]
            }],
            generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 1024
            }
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Gemini API HTTP status ${response.status}`);
        }

        const data = await response.json();
        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || '<p>Lo siento, no pude procesar la respuesta con la API en vivo.</p>';

        return {
            text: generatedText + `<div class="mt-3 pt-2 border-t border-slate-200/60 text-xs text-slate-500 italic">✨ Respuesta generada en vivo por Google Gemini con grounding progresivo de Skills SAMGP.</div>`,
            sources: topNodes.map(i => ({
                title: i.node.source,
                category: i.node.category,
                page: i.node.page || null,
                skill_title: i.node.skill_title || null,
                pdf_path: this.formatPdfLink(i.node.pdf_path, i.node.page)
            }))
        };
    }

    exportChatAsText() {
        if (this.history.length === 0) return 'No hay conversación para exportar.';

        const header = `========================================================================\n` +
            `  INFORME DE CONSULTAS NORMATIVAS - ASISTENTE VIRTUAL SAMGP AL 2030  \n` +
            `  Unidad de Planeamiento y Presupuesto | AGROIDEAS - MIDAGRI         \n` +
            `  Fecha de Exportación: ${new Date().toLocaleString('es-PE')}          \n` +
            `========================================================================\n\n`;

        const body = this.history.map(msg => {
            const who = msg.sender === 'user' ? '👤 CONSULTA CIUDADANA/SERVIDOR' : '🤖 ASISTENTE SAMGP (RESPUESTA LEGAL)';
            const cleanText = msg.text.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
            let sourcesInfo = '';
            if (msg.sources && msg.sources.length > 0) {
                sourcesInfo = `\n   📚 Fuentes citadas:\n` + msg.sources.map(s => `      - ${s.title}`).join('\n');
            }
            return `[${msg.timestamp}] ${who}:\n   ${cleanText}${sourcesInfo}\n------------------------------------------------------------------------\n`;
        }).join('\n');

        return header + body;
    }
}

window.SAMGPChatbot = new SAMGPChatbotEngine();
