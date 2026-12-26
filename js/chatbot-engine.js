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

const MAX_HISTORY_TURNS = 10;
const MAX_QUERY_CHARS = 1000;
const GEMINI_TIMEOUT_MS = 45000;
// Pega aquí la URL de implementación del Proxy Seguro en Google Apps Script (termina en /exec)
const DEFAULT_GEMINI_PROXY_URL = 'https://script.google.com/macros/s/AKfycbw3PGIsWo_hDg4o-pQm_S_RQYXMtjO5Zc5d_t5ANFouIO5xS7LXNLxay83ahQjWHWxVlQ/exec';

const FOLLOWUP_CONNECTORS_REGEX = /^(y\s+|pero\s+|ademas\s+|tambien\s+|cual(?:es)?\s+es\s+el\s+plazo|cual(?:es)?\s+son\s+(?:los\s+)?(?:requisitos|plazos|anexos|pasos)|que\s+(?:anexos|plazos|requisitos|norma)|dame\s+un\s+ejemplo|mas\s+detalle|profundiza|explicalo|como\s+se\s+aplica)/i;

const CATEGORY_PRACTICAL_TIPS = {
    marco_modernizacion: 'Al sustentar informes o directivas, vincula tu propuesta con la generación de Valor Público y optimización de recursos prevista en la Ley N° 27658.',
    politica_2030: 'Alinea tus iniciativas internas con alguno de los 4 Objetivos Prioritarios (OP1–OP4) de la PNMGP al 2030 y sus enfoques transversales.',
    reglamento_samgp: 'Ante dudas de alcance sistémico, verifica los lineamientos emitidos por la SGP-PCM como ente rector del SAMGP (DS N° 123-2018-PCM).',
    gestion_procesos: 'Antes de actualizar un flujo o MAPRO, valida que corresponda a la NT N° 002-2025-PCM/SGP (deroga la NT N° 001-2018) y consulta el Anexo aplicable en el PDF.',
    gestion_calidad: 'Documenta los estándares de atención y resultados de satisfacción ciudadana como insumo verificable para el plan de mejora continua.',
    gestion_conocimiento: 'Sistematiza aprendizajes y saber hacer crítico mediante los instrumentos oficiales (FLA, FBP, GT-SH o TCO) para evitar la fuga de conocimiento.',
    innovacion_publica: 'Valida prototipos en entornos controlados y utiliza los Anexos del Toolkit de Innovación (RSGP N° 007-2025) antes de escalar la solución.',
    organizacion_estado: 'Recuerda que AGROIDEAS, al ser un Programa, se rige por su Manual de Operaciones (MOP) y no por un ROF; revisa siempre la no duplicidad de funciones.',
    instructivos_agroideas: 'Verifica la cohorte normativa vigente (ej. RDE 114-2026 en Gestión Empresarial y diferenciación EEMRI 2024 vs 2023) antes de evaluar expedientes.',
    inteligencia_artificial: 'Aplica supervisión humana obligatoria, verifica el nivel de riesgo (DS N° 115-2025-PCM) y nunca ingreses datos personales sensibles en APIs externas.',
    estructura_agroideas: 'Verifica siempre la unidad funcional competente según el MOP vigente (RM N° 0188-2025-MIDAGRI, que derogó la RM N° 0128-2020-MINAGRI) y los criterios del Reglamento DS N° 011-2024-MIDAGRI.',
    default: 'Consulta siempre el documento PDF oficial enlazado en la fuente para confirmar el texto literal, anexos y página exacta antes de emitir opinión formal.'
};

const SUGGESTED_PROMPT_GROUPS = [
    { id: 'marco', label: 'Marco SAMGP', categories: ['marco_modernizacion', 'politica_2030', 'reglamento_samgp'] },
    { id: 'ejes', label: 'Ejes Técnicos', categories: ['gestion_procesos', 'gestion_calidad', 'gestion_conocimiento', 'innovacion_publica', 'organizacion_estado'] },
    { id: 'agroideas', label: 'AGROIDEAS e Instructivos', categories: ['instructivos_agroideas', 'estructura_agroideas'] },
    { id: 'ia', label: 'Inteligencia Artificial', categories: ['inteligencia_artificial'] }
];

const SUGGESTED_PROMPTS_BY_MODULE = {
    marco_modernizacion: [
        { label: 'Valor Público (Ley 27658)', query: '¿Qué es el Valor Público según la Ley N° 27658?', featured: true },
        { label: 'Ámbito del DS 030-2002-PCM', query: '¿Quiénes deben aplicar la Ley N° 27658 y su reglamento DS N° 030-2002-PCM?', featured: false },
        { label: 'Articulación con sistemas', query: '¿Con qué sistemas administrativos se articula la modernización de la gestión pública?', featured: false }
    ],
    politica_2030: [
        { label: 'Propósito de la PNMGP 2030', query: '¿Para qué sirve la Política Nacional de Modernización de la Gestión Pública al 2030?', featured: true },
        { label: 'Enfoques transversales PNMGP', query: '¿Por qué la PNMGP al 2030 aplica enfoques transversales en las entidades públicas?', featured: false },
        { label: 'Seguimiento de la PNMGP 2030', query: '¿Quién supervisa el cumplimiento y seguimiento de la PNMGP al 2030?', featured: false }
    ],
    reglamento_samgp: [
        { label: 'Rectoría y ámbito del SAMGP', query: '¿Quién ejerce la rectoría del SAMGP y a qué entidades aplica el DS N° 123-2018-PCM?', featured: true },
        { label: 'Ámbitos del Reglamento SAMGP', query: '¿Cuáles son los medios o ámbitos del Sistema Administrativo de Modernización de la Gestión Pública?', featured: false },
        { label: 'Adecuación al SAMGP', query: '¿Cuándo y cómo debe una entidad pública adecuar su gestión al Reglamento del SAMGP?', featured: false }
    ],
    gestion_procesos: [
        { label: 'Mapa de Procesos y plazo', query: '¿Quién aprueba el Mapa de Procesos y qué plazo de adecuación otorga la NT N° 002-2025-PCM/SGP?', featured: true },
        { label: 'Misionales vs. soporte (TIC)', query: '¿Qué procesos obedecen a normas sustantivas y cuáles a sistemas administrativos o funcionales?', featured: false },
        { label: 'Rol del Dueño del Proceso', query: '¿Quién asume el rol de Dueño del Proceso y qué actividades realiza en la gestión por procesos?', featured: false }
    ],
    gestion_calidad: [
        { label: 'Fases de Calidad (NT 001-2022)', query: '¿Qué fases contempla la evaluación y mejora de la calidad de servicios según la NT N° 001-2022-PCM/SGP?', featured: true },
        { label: 'Medición de satisfacción', query: '¿Cómo se mide la satisfacción de las personas usuarias en la Gestión de la Calidad de Servicios?', featured: false },
        { label: 'Responsables de la calidad', query: '¿Quiénes lideran la mejora de la calidad de bienes y servicios en una entidad pública?', featured: false }
    ],
    gestion_conocimiento: [
        { label: 'Finalidad de las 6 fases GC', query: '¿Para qué sirven las 6 fases de la Gestión del Conocimiento en la NT N° 001-2025-PCM/SGP?', featured: true },
        { label: 'Conocimiento tácito y explícito', query: '¿Cómo se captura y transfiere el conocimiento tácito y explícito en una entidad pública?', featured: false },
        { label: 'Anexos y autodiagnóstico GC', query: '¿Qué anexos incluye la NT N° 001-2025-PCM/SGP para el autodiagnóstico de Gestión del Conocimiento?', featured: false }
    ],
    innovacion_publica: [
        { label: 'Plazo y puntaje de FIIP', query: '¿Cuál es el plazo y puntaje mínimo para evaluar una Ficha de Iniciativa de Innovación Pública (FIIP)?', featured: true },
        { label: 'Etapas de innovación pública', query: '¿Cuáles son las etapas oficiales de un proyecto de innovación pública según la NT N° 003-2025-PCM/SGP?', featured: false },
        { label: 'Equipos ágiles y anexos', query: '¿Quiénes conforman los equipos ágiles y qué anexos exige la NT N° 003-2025-PCM/SGP?', featured: false }
    ],
    organizacion_estado: [
        { label: 'Cuándo usar ROF o MOP', query: '¿En qué casos una entidad aprueba un ROF y en qué casos un Manual de Operaciones (MOP)?', featured: true },
        { label: 'Niveles organizacionales', query: '¿Cómo se determinan los niveles organizacionales según el DS N° 054-2018-PCM y la OTV 2025?', featured: false },
        { label: 'Opinión y aprobación ROF/MOP', query: '¿Quién emite opinión técnica y aprueba un proyecto de ROF o MOP según los lineamientos de organización?', featured: false }
    ],
    instructivos_agroideas: [
        { label: 'Tramos UIT del PNT (Tabla 3)', query: '¿Cuáles son los tramos en UIT y porcentajes de cofinanciamiento de la Tabla 3 del PNT (RDE N° 260-2023)?', featured: true },
        { label: 'Gerente: años, % y tope UIT', query: '¿Por cuántos años, porcentajes y tope en UIT cofinancia AGROIDEAS al gerente en Gestión Empresarial?', featured: true },
        { label: 'Requisitos OAM y tope EEMRI', query: '¿Qué porcentaje mínimo de mujeres requiere una OAM y cuánto cofinancia EEMRI?', featured: false }
    ],
    inteligencia_artificial: [
        { label: 'Requisitos legales uso IA', query: '¿Qué requerimientos legales y éticos debo cumplir al usar herramientas de IA en la Gestión Pública?', featured: true },
        { label: 'Usos prohibidos y riesgos IA', query: '¿Qué sistemas de IA están prohibidos y cuántos niveles de riesgo define el DS N° 115-2025-PCM?', featured: true },
        { label: 'Plazos IA por entidad (DCF)', query: '¿Qué plazo tienen ministerios, GORE y municipalidades para implementar el Reglamento de IA?', featured: true }
    ],
    estructura_agroideas: [
        { label: 'Modernización y 13 procesos MOP', query: '¿Qué unidad implementa la modernización en AGROIDEAS y cuáles son los 13 procesos del MOP vigente?', featured: true },
        { label: 'Base legal y vigencia permanente', query: '¿Qué leyes establecen la vigencia permanente y los incentivos de AGROIDEAS?', featured: true },
        { label: 'Unidades de Línea y 25 UR', query: '¿Cómo operan las Unidades de Línea y las 25 Unidades Regionales según el MOP de AGROIDEAS?', featured: false }
    ]
};

class SAMGPChatbotEngine {
    constructor() {
        this.CURRENT_VERSION = '2026.13';
        this.STORAGE_KEYS = {
            KNOWLEDGE: 'samgp_knowledge_base',
            ROUTER: 'samgp_skills_router_v2026_13',
            HISTORY: 'samgp_chat_history',
            SETTINGS: 'samgp_chatbot_settings'
        };
        this.knowledgeBase = null;
        this.routerIndex = null;
        this.skillsCache = new Map();
        this.allSkillsLoaded = false;
        this.lastTurnContext = null;
        this.history = [];
        this.proxyUrl = DEFAULT_GEMINI_PROXY_URL;
        this.settings = {
            useLiveLLM: true,
            geminiApiKey: '',
            activeCategory: 'all',
            proxyDefaultApplied: true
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
            // Limpiar claves obsoletas de versiones anteriores para mantener LocalStorage limpio
            try {
                localStorage.removeItem('samgp_skills_router_v2026_8');
                localStorage.removeItem('samgp_skills_router_v2026_9');
                localStorage.removeItem('samgp_skills_router_v2026_10');
                localStorage.removeItem('samgp_skills_router_v2026_11');
                localStorage.removeItem('samgp_skills_router_v2026_12');
            } catch (_) {}

            const [kbData, routerData] = await Promise.all([
                this.loadVersionedJson(this.STORAGE_KEYS.KNOWLEDGE, 'data/chatbot_knowledge.json'),
                this.loadVersionedJson(this.STORAGE_KEYS.ROUTER, 'data/skills/index_router.json')
            ]);
            this.knowledgeBase = kbData;
            this.routerIndex = routerData;
            this.isInitialized = true;
            const totalModules = this.routerIndex?.metadata?.total_modules || this.knowledgeBase?.metadata?.total_modules || 11;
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
                const parsed = JSON.parse(saved);
                this.settings = { ...this.settings, ...parsed };
                // Migración única para usuarios previos: activar modo Gemini por defecto vía Proxy Seguro
                if (!parsed.proxyDefaultApplied) {
                    this.settings.useLiveLLM = true;
                    this.settings.proxyDefaultApplied = true;
                    this.safeSetStorage(this.STORAGE_KEYS.SETTINGS, this.settings);
                }
            }
        } catch (e) {
            console.error('Error cargando ajustes:', e);
        }
    }

    saveSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings, proxyDefaultApplied: true };
        this.safeSetStorage(this.STORAGE_KEYS.SETTINGS, this.settings);
    }

    getActiveProxyUrl() {
        return String(this.proxyUrl || '').trim();
    }

    setGeminiProxyUrl(url) {
        this.proxyUrl = String(url || '').trim();
    }

    getLiveModeInfo() {
        const hasPersonalKey = Boolean(this.settings.geminiApiKey && this.settings.geminiApiKey.trim() !== '');
        const hasProxy = Boolean(this.getActiveProxyUrl());
        if (!this.settings.useLiveLLM) {
            return { hasProxy, hasPersonalKey, mode: 'local_only' };
        }
        if (hasPersonalKey) {
            return { hasProxy, hasPersonalKey, mode: 'personal_key' };
        }
        if (hasProxy) {
            return { hasProxy, hasPersonalKey, mode: 'institutional_proxy' };
        }
        return { hasProxy, hasPersonalKey, mode: 'local_only' };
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
                   <p class="mt-2">Trabajo con <strong>11 Skills Normativas modulares</strong> que indexan el marco legal oficial del Perú y de AGROIDEAS: la <strong>Ley N° 27658</strong>, la <strong>PNMGP al 2030 (DS N° 103-2022-PCM)</strong>, el <strong>Reglamento SAMGP</strong>, las <strong>Normas Técnicas 2025</strong> (Procesos, Calidad, Conocimiento e Innovación), los <strong>Instructivos Operativos</strong>, <strong>Inteligencia Artificial</strong> (<strong>Ley N° 31814</strong>, <strong>DS N° 115-2025-PCM</strong>, <strong>ENIA 2026-2030</strong>) y la <strong>Estructura Funcional de AGROIDEAS</strong> (<strong>DL N° 1077</strong>, <strong>DS N° 011-2024-MIDAGRI</strong> y <strong>MOP RM N° 0188-2025-MIDAGRI</strong>).</p>
                   <p class="mt-2 font-semibold text-blue-900">¿En qué consulta normativa o técnica te puedo ayudar hoy?</p>`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sources: []
        };
    }

    saveHistory() {
        this.safeSetStorage(this.STORAGE_KEYS.HISTORY, this.history);
    }

    clearHistory() {
        this.lastTurnContext = null;
        this.history = [this.buildWelcomeMessage()];
        this.saveHistory();
        return this.history;
    }

    setActiveCategory(categoryId) {
        this.lastTurnContext = null;
        this.saveSettings({ activeCategory: categoryId });
    }

    stripHtml(html) {
        return String(html || '')
            .replace(/<[^>]*>?/gm, ' ')
            .replace(/&nbsp;/gi, ' ')
            .replace(/&amp;/gi, '&')
            .replace(/&lt;/gi, '<')
            .replace(/&gt;/gi, '>')
            .replace(/&quot;/gi, '"')
            .replace(/&#39;/gi, "'")
            .replace(/\s+/g, ' ')
            .trim();
    }

    isFollowUpQuery(query, semanticTokens, queryNormNumbers) {
        if (!this.lastTurnContext) return false;
        if (queryNormNumbers.length > 0) return false;
        const normQ = this.normalizeText(query);
        if (!normQ) return false;
        return FOLLOWUP_CONNECTORS_REGEX.test(normQ) || semanticTokens.length <= 2;
    }

    buildContextualQuery(userText) {
        const normalizedQuery = this.normalizeText(userText);
        const queryTokens = this.tokenizeQuery(normalizedQuery);
        const semanticTokens = this.splitSemanticTokens(queryTokens);
        const queryNormNumbers = this.extractQueryNormNumbers(normalizedQuery);

        if (!this.isFollowUpQuery(userText, semanticTokens, queryNormNumbers)) {
            return { effectiveQuery: userText, continuedContextLabel: null };
        }

        const contextHints = [];
        if (Array.isArray(this.lastTurnContext.normNumbers) && this.lastTurnContext.normNumbers.length > 0) {
            contextHints.push(this.lastTurnContext.normNumbers.join(' '));
        } else if (this.lastTurnContext.topicTitle) {
            contextHints.push(this.lastTurnContext.topicTitle);
        }

        const hintText = contextHints.join(' ').trim();
        if (!hintText) {
            return { effectiveQuery: userText, continuedContextLabel: null };
        }

        const label = this.lastTurnContext.topicTitle || this.lastTurnContext.skillName || 'consulta previa';
        return {
            effectiveQuery: `${userText} ${hintText}`,
            continuedContextLabel: label
        };
    }

    buildStructuredResponse({
        status = 'success',
        epistemicHeader = 'Información normativa oficial:',
        keyPoint = '',
        mainResponse = '',
        practicalTip = '',
        originalQuery = '',
        canEscalate = false,
        usedLiveLLM = false,
        fallbackTriggered = false,
        fallbackReason = null,
        continuedContextLabel = null
    }) {
        return {
            status,
            epistemicHeader,
            key_point: String(keyPoint || '').trim(),
            main_response: String(mainResponse || '').trim(),
            practical_tip: String(practicalTip || '').trim(),
            canEscalate: Boolean(canEscalate),
            originalQuery: String(originalQuery || '').trim(),
            usedLiveLLM: Boolean(usedLiveLLM),
            fallbackTriggered: Boolean(fallbackTriggered),
            fallbackReason: fallbackReason || null,
            continuedContextLabel: continuedContextLabel || null
        };
    }

    describeLiveFallbackReason(error) {
        const msg = String((error && error.message) || error || '');
        if (error && error.name === 'AbortError') {
            return 'Tiempo de espera agotado (45 s) al consultar Gemini.';
        }
        if (/RATE_LIMITED|\b429\b/i.test(msg)) {
            return 'Límite temporal de consultas por minuto alcanzado en Gemini.';
        }
        if (/\b503\b|UNAVAILABLE/i.test(msg)) {
            return 'Saturación temporal en los servidores de Google Gemini.';
        }
        if (/MISSING_API_KEY/i.test(msg)) {
            return 'Clave API no configurada en el Proxy Institucional.';
        }
        return 'Error temporal de red o servicio externo.';
    }

    buildOutOfScopeHtml() {
        return `<p>Como Asistente Virtual institucional del <strong>SAMGP</strong>, mi especialización está delimitada a los <strong>11 módulos normativos</strong> indexados:</p>
                <ul class="list-disc pl-5 mt-2 space-y-1 text-slate-700">
                  <li><strong>Ley N° 27658 y DS N° 030-2002-PCM:</strong> Modernización del Estado y Valor Público.</li>
                  <li><strong>Política Nacional al 2030:</strong> Enfoques y sus 4 Objetivos Prioritarios (DS N° 103-2022-PCM).</li>
                  <li><strong>Reglamento SAMGP:</strong> Ente rector (SGP-PCM) y articulación sistémica (DS N° 123-2018-PCM).</li>
                  <li><strong>Normas Técnicas 2025:</strong> Gestión por Procesos (NT N° 002-2025), Calidad de Servicios (GCS), Gestión del Conocimiento (RSGP N° 001-2025) e Innovación Pública (RSGP N° 007-2025).</li>
                  <li><strong>Estructura del Estado:</strong> Ley N° 29158 (LOPE), DS N° 054-2018-PCM, ROF y MOP.</li>
                  <li><strong>Instructivos Operativos AGROIDEAS:</strong> Asociatividad, Gestión Empresarial (RDE 114-2026), Formas Asociativas, EEMRI (2024 / 2023) y Adopción de Tecnología (RDE 260-2023).</li>
                  <li><strong>Inteligencia Artificial en el Estado:</strong> Ley N° 31814, Reglamento DS N° 115-2025-PCM, ENIA 2026-2030 (RM N° 152-2026-PCM), ISO/IEC 42001 y Guías Metodológicas IA (SIPA / Gemini / NotebookLM / Antigravity).</li>
                  <li><strong>Estructura Funcional de AGROIDEAS:</strong> DL N° 1077 (vigencia permanente Ley N° 31071), Reglamento DS N° 011-2024-MIDAGRI (UPS y 5 incentivos) y MOP vigente (RM N° 0188-2025-MIDAGRI, 13 procesos y 25 Unidades Regionales).</li>
                </ul>`;
    }

    buildLocalStructuredAnswer(userText, topCandidate, loadedSkills, glossaryMatches, options = {}) {
        const {
            hasValidNode = false,
            hasStrongGlossary = false,
            fallbackTriggered = false,
            fallbackReason = null,
            continuedContextLabel = null
        } = options;

        // Caso 1: Definición directa desde Glosario sin nodo fuerte
        if (!hasValidNode && hasStrongGlossary) {
            const g = glossaryMatches[0];
            const tip = CATEGORY_PRACTICAL_TIPS[g.category] || CATEGORY_PRACTICAL_TIPS.default;
            const structured = this.buildStructuredResponse({
                status: 'success',
                epistemicHeader: 'Definición normativa oficial (Glosario SAMGP):',
                keyPoint: `${g.term}: ${g.definition}`,
                mainResponse: `<p><strong>${g.term}</strong> <em>(${g.skill_name || 'Glosario SAMGP'})</em>:</p><p class="mt-1.5">${g.definition}</p>`,
                practicalTip: tip,
                originalQuery: userText,
                canEscalate: false,
                usedLiveLLM: false,
                fallbackTriggered,
                fallbackReason,
                continuedContextLabel
            });
            return {
                structured,
                sources: [{
                    title: `${g.source} (Glosario)`,
                    category: g.category,
                    page: g.page || null,
                    pdf_path: ''
                }]
            };
        }

        // Caso 2: Fuera de alcance (Out-of-Scope)
        if (!hasValidNode && !hasStrongGlossary) {
            const structured = this.buildStructuredResponse({
                status: 'no_data',
                epistemicHeader: 'No encontré una regla explícita en los 11 módulos SAMGP:',
                keyPoint: 'Tu consulta no presenta coincidencia normativa directa en el corpus indexado SAMGP 2026.',
                mainResponse: this.buildOutOfScopeHtml(),
                practicalTip: 'Reformula indicando la norma, proceso o instructivo específico, o deriva tu consulta a un especialista de la UPP.',
                originalQuery: userText,
                canEscalate: true,
                usedLiveLLM: false,
                fallbackTriggered,
                continuedContextLabel
            });
            return { structured, sources: [] };
        }

        const primaryNode = topCandidate.node;
        const category = primaryNode.category;
        const primarySkill = loadedSkills.find(s => s.skill_meta?.category === category)
            || loadedSkills.find(s => s.skill_meta?.skill_id === primaryNode.skill_id);
        const categoryTip = CATEGORY_PRACTICAL_TIPS[category] || CATEGORY_PRACTICAL_TIPS.default;

        const keyPoint = primaryNode.key_point
            || (primarySkill?.decision_rules && primarySkill.decision_rules[0])
            || primaryNode.title;

        const glossaryTip = glossaryMatches && glossaryMatches[0]
            ? `Concepto clave — ${glossaryMatches[0].term}: ${glossaryMatches[0].definition}`
            : null;

        const practicalTip = primaryNode.practical_tip
            || glossaryTip
            || (primarySkill?.decision_rules && primarySkill.decision_rules[1])
            || categoryTip;

        // Caso 3: Coincidencia parcial o débil en nodo extraído
        const isPartialMatch = primaryNode.tier === 'extracted' && topCandidate.score < 6.0;

        const structured = this.buildStructuredResponse({
            status: isPartialMatch ? 'no_data' : 'success',
            epistemicHeader: isPartialMatch
                ? 'No encontré una regla explícita directa, pero aquí tienes la referencia más cercana:'
                : 'Información normativa oficial:',
            keyPoint,
            mainResponse: primaryNode.answer,
            practicalTip,
            originalQuery: userText,
            canEscalate: isPartialMatch,
            usedLiveLLM: false,
            fallbackTriggered,
            fallbackReason,
            continuedContextLabel
        });

        return { structured };
    }

    buildGeminiHistory() {
        const priorMessages = this.history.slice(0, Math.max(0, this.history.length - 1));
        const usable = priorMessages.filter(msg => {
            if (!msg || !msg.sender) return false;
            if (msg.id && String(msg.id).startsWith('msg_welcome_')) return false;
            if (msg.structured && msg.structured.status === 'error') return false;
            return true;
        });
        const recent = usable.slice(-MAX_HISTORY_TURNS);
        return recent.map(msg => {
            const rawText = msg.structured?.main_response || msg.text || '';
            const cleanText = this.stripHtml(rawText).slice(0, 600);
            return {
                role: msg.sender === 'user' ? 'user' : 'model',
                parts: [{ text: cleanText }]
            };
        }).filter(item => item.parts[0].text.length > 0);
    }

    parseGeminiStructuredOutput(rawText, originalQuery, fallbackKeyPoint, fallbackTip, continuedContextLabel = null, fallbackMainResponse = '') {
        const cleaned = String(rawText || '')
            .trim()
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```$/i, '')
            .trim();
        const safeFallbackMain = String(fallbackMainResponse || '').trim();

        if (cleaned) {
            try {
                const parsed = JSON.parse(cleaned);
                if (parsed && typeof parsed === 'object' && (parsed.main_response || parsed.key_point)) {
                    const status = parsed.status === 'no_data' ? 'no_data' : 'success';
                    const parsedMain = String(parsed.main_response || '').trim();
                    const resolvedMain = parsedMain
                        || safeFallbackMain
                        || `<p>${parsed.key_point || ''}</p>`;
                    const structured = this.buildStructuredResponse({
                        status,
                        epistemicHeader: status === 'no_data'
                            ? 'No encontré una regla explícita directa, pero aquí tienes el análisis:'
                            : 'Información normativa oficial:',
                        keyPoint: parsed.key_point || fallbackKeyPoint,
                        mainResponse: resolvedMain,
                        practicalTip: parsed.practical_tip || fallbackTip,
                        originalQuery,
                        canEscalate: status === 'no_data',
                        usedLiveLLM: true,
                        fallbackTriggered: false,
                        continuedContextLabel
                    });
                    if (!parsedMain && safeFallbackMain) {
                        structured.rescuedFromLocalNode = true;
                    }
                    return structured;
                }
            } catch (_) {
                // Degradación elegante si el modelo no retornó JSON válido
            }

            return this.buildStructuredResponse({
                status: 'success',
                epistemicHeader: 'Información normativa oficial:',
                keyPoint: fallbackKeyPoint,
                mainResponse: cleaned,
                practicalTip: fallbackTip,
                originalQuery,
                canEscalate: false,
                usedLiveLLM: true,
                fallbackTriggered: false,
                continuedContextLabel
            });
        }

        // Respaldo ante candidato vacío del modelo: usar el nodo oficial topNodes[0].node.answer
        const structured = this.buildStructuredResponse({
            status: 'success',
            epistemicHeader: 'Información normativa oficial:',
            keyPoint: fallbackKeyPoint,
            mainResponse: safeFallbackMain || '<p>No se obtuvo respuesta detallada del modelo en vivo.</p>',
            practicalTip: fallbackTip,
            originalQuery,
            canEscalate: false,
            usedLiveLLM: true,
            fallbackTriggered: false,
            continuedContextLabel
        });
        if (safeFallbackMain) {
            structured.rescuedFromLocalNode = true;
        }
        return structured;
    }

    formatMessageForClipboard(msg) {
        if (!msg) return '';
        const parts = [];
        if (msg.structured) {
            if (msg.structured.key_point) {
                parts.push(`🎯 PUNTO CLAVE\n${this.stripHtml(msg.structured.key_point)}`);
            }
            if (msg.structured.main_response) {
                parts.push(`📄 DESARROLLO NORMATIVO\n${this.stripHtml(msg.structured.main_response)}`);
            }
            if (msg.structured.practical_tip) {
                parts.push(`💡 CONSEJO PRÁCTICO\n${this.stripHtml(msg.structured.practical_tip)}`);
            }
        } else {
            parts.push(this.stripHtml(msg.text || ''));
        }

        if (Array.isArray(msg.sources) && msg.sources.length > 0) {
            const sourceLines = msg.sources.map(src => {
                const pageStr = src.page ? ` (Pág. ${src.page})` : '';
                const pathStr = src.pdf_path ? ` — ${src.pdf_path}` : '';
                return `- ${src.title}${pageStr}${pathStr}`;
            });
            parts.push(`📚 SUSTENTO NORMATIVO OFICIAL\n${sourceLines.join('\n')}`);
        }

        return parts.join('\n\n').trim();
    }

    getCuratedFaqs() {
        const orderMap = new Map();
        for (const s of (this.routerIndex?.skills_directory || [])) {
            orderMap.set(s.category, {
                order: typeof s.order === 'number' ? s.order : 99,
                name: s.name || s.category,
                short_name: s.short_name || s.name || s.category
            });
        }

        const byId = new Map();
        const collect = (nodes = []) => {
            for (const n of nodes) {
                if (n && n.quick_prompt) {
                    byId.set(n.id, n);
                }
            }
        };
        collect(this.knowledgeBase?.knowledge_nodes || []);
        for (const skill of this.skillsCache.values()) {
            collect(skill?.knowledge_nodes || []);
        }

        const faqs = Array.from(byId.values()).map(n => {
            const info = orderMap.get(n.category);
            return {
                id: n.id,
                category: n.category || '',
                module_order: info ? info.order : 99,
                skill_title: info?.name || n.skill_title || n.category || 'SAMGP 2026',
                skill_short_title: info?.short_name || n.skill_title || n.category || 'SAMGP 2026',
                question: n.quick_prompt,
                title: n.title || n.quick_prompt,
                summary: this.stripHtml(n.answer || '').slice(0, 220),
                answer: n.answer || '',
                source: n.source || '',
                pdf_path: this.formatPdfLink(n.pdf_path, n.page),
                page: n.page || null
            };
        });

        faqs.sort((a, b) => (a.module_order - b.module_order) || String(a.id).localeCompare(String(b.id)));
        return faqs;
    }

    getFaqCategories() {
        const dir = this.routerIndex?.skills_directory || [];
        if (dir.length > 0) {
            return [...dir]
                .sort((a, b) => (typeof a.order === 'number' ? a.order : 99) - (typeof b.order === 'number' ? b.order : 99))
                .map(s => ({
                    category: s.category,
                    order: typeof s.order === 'number' ? s.order : 99,
                    name: s.name || s.category,
                    short_name: s.short_name || s.name || s.category
                }));
        }

        const seen = new Map();
        for (const item of this.getCuratedFaqs()) {
            if (!seen.has(item.category)) {
                seen.set(item.category, {
                    category: item.category,
                    order: item.module_order,
                    name: item.skill_title,
                    short_name: item.skill_short_title
                });
            }
        }
        return Array.from(seen.values()).sort((a, b) => a.order - b.order);
    }

    getSuggestedPromptGroups() {
        return SUGGESTED_PROMPT_GROUPS.map(g => ({ ...g, categories: [...g.categories] }));
    }

    getSuggestedPrompts({ category = 'all', groupId = 'marco' } = {}) {
        if (category && category !== 'all' && Array.isArray(SUGGESTED_PROMPTS_BY_MODULE[category])) {
            return SUGGESTED_PROMPTS_BY_MODULE[category].map(p => ({ ...p, category }));
        }
        const group = SUGGESTED_PROMPT_GROUPS.find(g => g.id === groupId) || SUGGESTED_PROMPT_GROUPS[0];
        const items = [];
        for (const cat of group.categories) {
            for (const p of (SUGGESTED_PROMPTS_BY_MODULE[cat] || [])) {
                if (p.featured) items.push({ ...p, category: cat });
            }
        }
        return items;
    }

    getAllSuggestedPrompts() {
        const all = [];
        for (const [category, list] of Object.entries(SUGGESTED_PROMPTS_BY_MODULE)) {
            for (const p of list) {
                all.push({ ...p, category });
            }
        }
        return all;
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
        const cleanUserText = String(userText || '').trim().slice(0, MAX_QUERY_CHARS);
        const userMsg = {
            id: 'msg_u_' + Date.now(),
            sender: 'user',
            text: cleanUserText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        this.history.push(userMsg);
        this.saveHistory();

        const aiMsg = {
            id: 'msg_ai_' + (Date.now() + 1),
            sender: 'ai',
            text: '',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sources: [],
            structured: null
        };

        try {
            // Arrastre ligero de contexto en modo local para repreguntas cortas/anafóricas
            const { effectiveQuery, continuedContextLabel } = this.buildContextualQuery(cleanUserText);

            // Etapa 1: Enrutamiento progresivo y carga bajo demanda
            let routedEntries = this.routeCandidateSkills(effectiveQuery);
            if (
                continuedContextLabel &&
                this.lastTurnContext?.skillId &&
                this.routerIndex?.skills_directory?.length &&
                !routedEntries.some(e => e.skill_id === this.lastTurnContext.skillId)
            ) {
                const ctxEntry = this.routerIndex.skills_directory.find(e => e.skill_id === this.lastTurnContext.skillId);
                if (ctxEntry) routedEntries = [ctxEntry, ...routedEntries].slice(0, 3);
            }

            let loadedSkills = await this.ensureSkillsLoaded(routedEntries);
            let candidateNodes = this.collectCandidateNodes(loadedSkills);
            let retrieved = this.retrieveRelevantNodes(effectiveQuery, candidateNodes);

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
                    retrieved = this.retrieveRelevantNodes(effectiveQuery, candidateNodes);
                }
            }

            const glossaryMatches = this.retrieveGlossaryMatches(effectiveQuery, loadedSkills);
            const topCandidate = retrieved[0];

            // Guardrail Out-of-Scope
            const hasValidNode = Boolean(topCandidate && topCandidate.score >= 2.5);
            const hasStrongGlossary = glossaryMatches.length > 0 && glossaryMatches[0].score >= 8.0;

            if (hasValidNode) {
                const pNode = topCandidate.node;
                const matchedSkill = loadedSkills.find(s => s.skill_meta?.category === pNode.category)
                    || loadedSkills.find(s => s.skill_meta?.skill_id === pNode.skill_id);
                const detectedNorms = this.extractQueryNormNumbers(
                    this.normalizeText(`${pNode.title || ''} ${pNode.source || ''}`)
                );
                this.lastTurnContext = {
                    category: pNode.category,
                    normNumbers: detectedNorms.slice(0, 3),
                    skillId: pNode.skill_id || matchedSkill?.skill_meta?.skill_id || null,
                    skillName: pNode.skill_title || matchedSkill?.skill_meta?.name || pNode.category,
                    topicTitle: pNode.title || ''
                };
            }

            if (!hasValidNode && !hasStrongGlossary) {
                const localOut = this.buildLocalStructuredAnswer(
                    cleanUserText,
                    topCandidate,
                    loadedSkills,
                    glossaryMatches,
                    { hasValidNode: false, hasStrongGlossary: false, fallbackTriggered: false, continuedContextLabel }
                );
                aiMsg.structured = localOut.structured;
                aiMsg.text = localOut.structured.main_response;
                aiMsg.sources = localOut.sources || [];
                this.history.push(aiMsg);
                this.saveHistory();
                return { userMsg, aiMsg };
            }

            // Modo Gemini API en vivo (Proxy Institucional por defecto o clave personal opcional)
            let fallbackTriggered = false;
            let fallbackReason = null;
            const hasPersonalKey = Boolean(this.settings.geminiApiKey && this.settings.geminiApiKey.trim() !== '');
            const hasProxy = Boolean(this.getActiveProxyUrl());
            if (this.settings.useLiveLLM && (hasPersonalKey || hasProxy)) {
                try {
                    const topNodes = retrieved.filter(r => r.score >= 2.0).slice(0, 4);
                    const llmResult = await this.callGeminiAPI(cleanUserText, topNodes, loadedSkills, glossaryMatches, continuedContextLabel);
                    aiMsg.structured = llmResult.structured;
                    aiMsg.text = llmResult.text;
                    aiMsg.sources = llmResult.sources;
                    this.history.push(aiMsg);
                    this.saveHistory();
                    return { userMsg, aiMsg };
                } catch (error) {
                    fallbackReason = this.describeLiveFallbackReason(error);
                    console.warn(`Fallo al consultar Gemini en vivo (${fallbackReason}), aplicando Fallback local:`, error);
                    fallbackTriggered = true;
                }
            }

            // Respuesta local estructurada (4 bloques + calibración epistémica)
            const localResult = this.buildLocalStructuredAnswer(
                cleanUserText,
                topCandidate,
                loadedSkills,
                glossaryMatches,
                { hasValidNode, hasStrongGlossary, fallbackTriggered, fallbackReason, continuedContextLabel }
            );
            aiMsg.structured = localResult.structured;
            aiMsg.text = localResult.structured.main_response;

            if (localResult.sources) {
                aiMsg.sources = localResult.sources;
            } else {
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
            }

            this.history.push(aiMsg);
            this.saveHistory();
            return { userMsg, aiMsg };
        } catch (unexpectedErr) {
            console.error('[SAMGP Chatbot Engine] Error procesando consulta:', unexpectedErr);
            aiMsg.structured = this.buildStructuredResponse({
                status: 'error',
                epistemicHeader: 'No pudimos procesar tu pregunta:',
                keyPoint: 'Ocurrió un inconveniente técnico al analizar tu consulta.',
                mainResponse: '<p>Por favor, intenta precisar mejor tu consulta o vuelve a intentarlo en unos segundos.</p>',
                practicalTip: 'Si el problema persiste, puedes derivar tu consulta a la UPP desde el formulario de Contacto.',
                originalQuery: cleanUserText,
                canEscalate: true,
                usedLiveLLM: false,
                fallbackTriggered: false
            });
            aiMsg.text = aiMsg.structured.main_response;
            this.history.push(aiMsg);
            this.saveHistory();
            return { userMsg, aiMsg };
        }
    }

    getGeminiEndpoints(apiKey) {
        const encodedKey = encodeURIComponent(apiKey);
        const candidates = [
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodedKey}`,
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodedKey}`,
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodedKey}`
        ];
        if (apiKey.startsWith('AQ.')) {
            candidates.push(
                `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodedKey}`
            );
        }
        return candidates;
    }

    buildGroundingPacket(topNodes, loadedSkills = [], glossaryMatches = []) {
        const primaryNode = topNodes[0]?.node;
        const primaryCategory = primaryNode?.category;
        const primarySkill = loadedSkills.find(s => s.skill_meta?.category === primaryCategory);

        const fallbackKeyPoint = primaryNode?.key_point
            || primarySkill?.decision_rules?.[0]
            || primaryNode?.title
            || '';
        const fallbackTip = primaryNode?.practical_tip
            || primarySkill?.decision_rules?.[1]
            || CATEGORY_PRACTICAL_TIPS[primaryCategory]
            || CATEGORY_PRACTICAL_TIPS.default;
        const fallbackMainResponse = String(primaryNode?.answer || '').trim();

        const decisionRules = (primarySkill?.decision_rules || [])
            .slice(0, 8)
            .map(r => String(r || '').trim().slice(0, 400))
            .filter(Boolean);

        const glossary = (glossaryMatches || [])
            .slice(0, 5)
            .map(g => `${g.term}: ${g.definition} (${g.source})`.slice(0, 450));

        const nodes = (topNodes || [])
            .slice(0, 4)
            .map(item => ({
                source: String(item.node?.source || '').trim().slice(0, 220),
                page: item.node?.page || null,
                body: this.stripHtml(item.node?.answer || '').slice(0, 2600)
            }))
            .filter(n => n.source && n.body);

        // Respaldo de glosario: evitar enviar context.nodes vacío al Proxy
        let resolvedFallbackMain = fallbackMainResponse;
        if (nodes.length === 0 && Array.isArray(glossaryMatches) && glossaryMatches.length > 0) {
            glossaryMatches.slice(0, 3).forEach(g => {
                const body = `${g.term}: ${g.definition}`.trim().slice(0, 2600);
                if (body) {
                    nodes.push({
                        source: String(g.source || 'Glosario SAMGP').trim().slice(0, 220),
                        page: g.page || null,
                        body
                    });
                }
            });
            if (!resolvedFallbackMain) {
                const g0 = glossaryMatches[0];
                resolvedFallbackMain = `<p><strong>${g0.term}</strong>: ${g0.definition}</p>`;
            }
        }

        return {
            skillName: String(primarySkill?.skill_meta?.name || '').trim(),
            decisionRules,
            glossary,
            nodes,
            fallbackKeyPoint,
            fallbackTip,
            fallbackMainResponse: resolvedFallbackMain
        };
    }

    async callGeminiAPI(userPrompt, topNodes, loadedSkills = [], glossaryMatches = [], continuedContextLabel = null) {
        const grounding = this.buildGroundingPacket(topNodes, loadedSkills, glossaryMatches);
        const historyTurns = this.buildGeminiHistory();
        const personalKey = String(this.settings.geminiApiKey || '').trim();
        const proxyUrl = this.getActiveProxyUrl();

        let generatedRaw = '';
        if (personalKey) {
            generatedRaw = await this.callGeminiDirectAPI(personalKey, userPrompt, grounding, historyTurns);
        } else if (proxyUrl) {
            generatedRaw = await this.callGeminiProxyAPI(proxyUrl, userPrompt, grounding, historyTurns);
        } else {
            throw new Error('No hay proveedor Gemini configurado (ni clave personal ni Proxy institucional).');
        }

        const structured = this.parseGeminiStructuredOutput(
            generatedRaw,
            userPrompt,
            grounding.fallbackKeyPoint,
            grounding.fallbackTip,
            continuedContextLabel,
            grounding.fallbackMainResponse
        );

        return {
            structured,
            text: structured.main_response,
            sources: topNodes.map(i => ({
                title: i.node.source,
                category: i.node.category,
                page: i.node.page || null,
                skill_title: i.node.skill_title || null,
                pdf_path: this.formatPdfLink(i.node.pdf_path, i.node.page)
            }))
        };
    }

    async callGeminiProxyAPI(proxyUrl, userPrompt, grounding, historyTurns) {
        const payload = {
            query: userPrompt,
            history: historyTurns,
            context: {
                skillName: grounding.skillName,
                decisionRules: grounding.decisionRules,
                glossary: grounding.glossary,
                nodes: grounding.nodes
            }
        };

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

        try {
            const response = await fetch(proxyUrl, {
                method: 'POST',
                headers: {
                    // text/plain evita preflight CORS OPTIONS con Google Apps Script Web App
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(payload),
                redirect: 'follow',
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error(`Proxy Gemini HTTP status ${response.status}`);
            }

            const data = await response.json();
            if (!data || !data.ok) {
                const codePrefix = data && data.code ? `${data.code}: ` : '';
                const errText = (data && data.error) || 'Respuesta inválida del Proxy Gemini';
                throw new Error(`${codePrefix}${errText}`);
            }

            return typeof data.text === 'string' ? data.text : '';
        } finally {
            clearTimeout(timeoutId);
        }
    }

    async callGeminiDirectAPI(apiKey, userPrompt, grounding, historyTurns) {
        const endpoints = this.getGeminiEndpoints(apiKey);

        const rulesText = grounding.decisionRules.length
            ? `REGLAS DE DECISIÓN (${grounding.skillName}):\n- ${grounding.decisionRules.join('\n- ')}\n\n`
            : '';

        const glossaryText = grounding.glossary.length
            ? `GLOSARIO RELEVANTE:\n${grounding.glossary.map(g => `- ${g}`).join('\n')}\n\n`
            : '';

        const nodesText = grounding.nodes.map((node, idx) => {
            const pageInfo = node.page ? ` [Pág. ${node.page}]` : '';
            return `--- FUENTE ${idx + 1}: ${node.source}${pageInfo} ---\n${node.body}\n`;
        }).join('\n');

        const systemPrompt = `Eres el Asistente Virtual Especializado del Sistema Administrativo de Modernización de la Gestión Pública (SAMGP), Instructivos Operativos AGROIDEAS y Marco de Inteligencia Artificial del Perú (AGROIDEAS - MIDAGRI).
Instrucción Innegociable: Responde EXCLUSIVAMENTE usando el contexto de Skills Normativas proporcionado, citando norma, artículo o página exacta. Si una referencia corresponde a la cohorte EEMRI 2023, acláralo explícitamente frente a EEMRI 2024.
Si el contexto recuperado NO contiene una regla explícita para responder la pregunta, usa "status": "no_data" e indica qué referencia parcial existe.

ESTILO DE RESPUESTA DE "main_response":
- Responde de forma directa, natural, clara y ejecutiva, contestando exactamente lo que pregunta el usuario en párrafos breves y, cuando ayude a la lectura, viñetas temáticas naturales (<ul><li>...</li></ul>).
- NO utilices etiquetas mecánicas tipo formulario ("Qué:", "Por qué:", "Quién:", "Dónde:", "Cuándo:", "Cómo:", "Cuánto:") salvo que el usuario solicite expresamente el formato 5W+2H.
- No rellenes con información genérica ni dimensiones que no fueron consultadas; cita siempre la norma, artículo o página exacta del contexto recuperado.

Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin texto fuera del JSON):
{
  "status": "success" o "no_data",
  "key_point": "Conclusión o regla directa en 1 a 2 líneas de texto plano.",
  "main_response": "Desarrollo riguroso en HTML limpio (solo <p>, <strong>, <em>, <ul>, <ol>, <li>, <br>).",
  "practical_tip": "Recomendación operativa concreta para el servidor público en 1 a 2 líneas de texto plano."
}

${rulesText}${glossaryText}CONTEXTO RECUPERADO:
${nodesText}`;

        const contents = [
            ...historyTurns,
            { role: 'user', parts: [{ text: userPrompt }] }
        ];

        const payload = {
            systemInstruction: {
                parts: [{ text: systemPrompt }]
            },
            contents,
            generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 1500,
                responseMimeType: 'application/json'
            }
        };

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

        let data;
        try {
            let lastStatus = null;
            let lastErrorBody = '';
            for (let i = 0; i < endpoints.length; i++) {
                const url = endpoints[i];
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                    signal: controller.signal
                });

                if (response.ok) {
                    data = await response.json();
                    break;
                }

                lastStatus = response.status;
                try {
                    lastErrorBody = await response.text();
                } catch (_) {
                    lastErrorBody = '';
                }

                if ([403, 404, 429, 503].includes(response.status) && i < endpoints.length - 1) {
                    continue;
                }

                throw new Error(`Gemini API HTTP status ${response.status}${lastErrorBody ? `: ${lastErrorBody.slice(0, 300)}` : ''}`);
            }

            if (!data) {
                throw new Error(`Gemini API HTTP status ${lastStatus || 'unknown'}${lastErrorBody ? `: ${lastErrorBody.slice(0, 300)}` : ''}`);
            }
        } finally {
            clearTimeout(timeoutId);
        }

        const parts = data?.candidates?.[0]?.content?.parts || [];
        return parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('');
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
            let contentText = '';
            if (msg.sender === 'ai' && msg.structured) {
                const blocks = [];
                if (msg.structured.key_point) blocks.push(`🎯 Punto Clave: ${this.stripHtml(msg.structured.key_point)}`);
                if (msg.structured.main_response) blocks.push(this.stripHtml(msg.structured.main_response));
                if (msg.structured.practical_tip) blocks.push(`💡 Consejo Práctico: ${this.stripHtml(msg.structured.practical_tip)}`);
                contentText = blocks.join('\n   ');
            } else {
                contentText = this.stripHtml(msg.text || '');
            }
            let sourcesInfo = '';
            if (msg.sources && msg.sources.length > 0) {
                sourcesInfo = `\n   📚 Fuentes citadas:\n` + msg.sources.map(s => `      - ${s.title}${s.page ? ` (Pág. ${s.page})` : ''}`).join('\n');
            }
            return `[${msg.timestamp}] ${who}:\n   ${contentText}${sourcesInfo}\n------------------------------------------------------------------------\n`;
        }).join('\n');

        return header + body;
    }
}

window.SAMGPChatbot = new SAMGPChatbotEngine();
