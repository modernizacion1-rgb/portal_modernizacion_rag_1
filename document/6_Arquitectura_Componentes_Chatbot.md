# Arquitectura de Componentes del Asistente Virtual (Chatbot SAMGP al 2030)

> **Versión documentada:** `2026.13` (11/11 módulos, `5W+2H` en `question_patterns` y salida ejecutiva directa / 56 nodos curados / 2,315 nodos progresivos)  
> **Enfoque:** Explicación técnica e integral de cada componente que interviene en las respuestas del Asistente Virtual (`chatbot.html`), cómo se relacionan entre sí y cómo mantener actualizado el corpus normativo.  
> **Documentos complementarios:** Para una reseña específica del paradigma y anatomía de las *Skills* en el proyecto, véase [`7_Resena_Skills_en_el_Proyecto.md`](./7_Resena_Skills_en_el_Proyecto.md). Para el **Proxy Serverless Seguro de Gemini** (`Google Apps Script + PropertiesService`), véase [`10_Proxy_Serverless_Gemini_Chatbot.md`](./10_Proxy_Serverless_Gemini_Chatbot.md).

---

## 1. Resumen Ejecutivo

El Asistente Virtual del **Sistema Administrativo de Modernización de la Gestión Pública (SAMGP) al 2030** opera bajo una arquitectura **100% estática y desacoplada (*Backend-Less*)** que se ejecuta directamente en el navegador del usuario, sin requerir un servidor Python/Node ni bases de datos externas en producción.

Para responder con precisión jurídica y mínimo consumo de memoria/tokens sobre un acervo de **95 documentos PDF (94 PDFs únicos)**, el sistema divide su funcionamiento en **5 niveles articulados**:

1. **Fuente documental física** (`MARCO NORMATIVO SAMGP 2026/`)
2. **Compilador local de desarrollo** (`tools/build_samgp_skills.py`, excluido de producción)
3. **Capa de datos declarativos JSON** (`data/chatbot_knowledge.json` y `data/skills/*.json`)
4. **Motor de inteligencia progresiva en el navegador** (`js/chatbot-engine.js`)
5. **Interfaz conversacional y accesos de sustento documental** (`chatbot.html`, `css/chatbot.css`, `js/components.js`)

---

## 2. Descripción Detallada de Cada Componente

### Nivel 1 — Fuente Documental Física (`MARCO NORMATIVO SAMGP 2026/`)

Es el repositorio fuente oficial que aloja los **95 PDFs en disco (94 PDFs únicos por SHA-256)** organizados en **11 carpetas temáticas (`0` a `10`)**:

| Módulo | Carpeta física | PDFs únicos | Contenido principal |
| :---: | :--- | :---: | :--- |
| **0** | `0. MARCO MODERNIZACION DE LA GESTION PUBLICA` | 2 | Ley N° 27658, DS N° 030-2002-PCM |
| **1** | `1 POLITICA NACIONAL DE MODERNIZACIÓN` | 5 | DS N° 103-2022-PCM, PNMGP 2030, Resumen Ejecutivo, Versión Amigable, Anexo RSGP 001-2023 |
| **2** | `2. REGLAMENTO SAMGP` | 1 | DS N° 123-2018-PCM |
| **3** | `3. NT GESTIÓN POR PROCESOS` | 17 | NT N° 002-2025-PCM/SGP, RSGP 002 y 009-2025, Guía Práctica, Anexos A–C y 1–8 |
| **4** | `4. NT GESTION DE CALIDAD DE SERVICIOS` | 4 | Norma Técnica GCS, publicación *El Peruano*, Anexos 1–2 |
| **5** | `5. NT GESTION DEL CONOCIMIENTO` | 5 | RSGP N° 001-2025-PCM/SGP, NT Gestión del Conocimiento, Alcances Web |
| **6** | `6. NT GESTION INNOVACIÓN PUBLICA` | 15 | RSGP N° 007-2025-PCM/SGP, Anexos 1–10, Toolkit, Guía de Buenas Prácticas y Lineamientos |
| **7** | `7. Normativo Organizacion Estado` | 5* | Ley N° 29158 (LOPE), DS N° 054-2018-PCM, Lineamientos 02-2020 ROF-MOP (RSGP 005-2020), OV-08-08-2025 |
| **8** | `8. Instructivos` | 23 | Asociatividad (7), Gestión Empresarial RDE 114-2026 (2), Formas Asociativas (2), EEMRI 2024 (7) + EEMRI 2023 (3), Adopción de Tecnología RDE 260-2023 (2) |
| **9** | `9. Ingeligencia Artificial` | 13 | Ley N° 31814, DS N° 115-2025-PCM + Exp. Motivos, ENIA 2026-2030 (RM N° 152-2026-PCM), ISO/IEC 42001, Marco SIPA y Guías Metodológicas/Técnicas IA (Gemini, NotebookLM, Antigravity) |
| **10** | `10. Estructura Funcional AGROIDEAS` | 4 | DL N° 1077 (vigencia permanente Ley N° 31071, incentivos Ley N° 31922), DS N° 011-2024-MIDAGRI (UPS y 5 incentivos), RM N° 0188-2025-MIDAGRI y MOP vigente (escaneado con 7 nodos ejecutivos curados: estructura, 13 procesos y 25 Unidades Regionales) |

*\*En la carpeta `7.` existe una copia binaria idéntica de `LEY N°27658.pdf`, ya contabilizada en el módulo `0.` y deduplicada automáticamente por SHA-256.*

**Doble rol de este nivel:**
- En **tiempo de compilación (offline)**, provee el texto fuente al compilador Python.
- En **tiempo de ejecución (web)**, sirve los archivos PDF reales cuando el usuario pulsa el botón **`Ver PDF (Pág. N)`** dentro de la respuesta del chatbot. Las rutas se preservan exactamente como existen en disco para evitar errores `404`.

---

### Nivel 2 — Compilador Local de Desarrollo (`tools/build_samgp_skills.py`)

Es una herramienta de ingeniería escrita en **Python + PyMuPDF (`fitz`)** que se ejecuta únicamente en la computadora de desarrollo (la carpeta `tools/` está excluida del repositorio mediante `.gitignore`). **No corre en el servidor web ni en el navegador del ciudadano.**

Sus 7 funciones principales son:

1. **Extracción página por página:** Lee cada PDF preservando el número exacto de página (`1`-indexed) para habilitar enlaces profundos `#page=N`.
2. **Limpieza de ruido legal/editorial:** Elimina cabeceras repetidas (*El Peruano*, *NORMAS LEGALES*), URLs de validación SGD y saltos de guion partidos.
3. **Deduplicación por huella criptográfica (`SHA-256`):** Evita indexar dos veces el mismo archivo aunque exista en carpetas distintas (`LEY N°27658.pdf`).
4. **Catalogación de PDFs escaneados (`11` archivos):** Si un PDF es imagen sin capa de texto (`< 120` caracteres alfanuméricos), crea un nodo catalográfico con metadatos y enlace directo al PDF oficial para que no quede invisible. En el Módulo 10, los 2 PDFs escaneados del MOP vigente (`DG-RM-0188-2025-midagri.pdf` y `DG-MOP-AGROIDEAS.pdf`) se complementan además con **7 nodos ejecutivos curados** (`node_021`–`node_027`).
5. **Aislamiento de cohorte (`EEMRI 2023` vs `EEMRI 2024`):** Etiqueta los documentos de `EMRI 2023` con `cohort: "2023"` y `is_historical_cohort: true` (con aviso ámbar en el cuerpo HTML) para que no se mezclen con la convocatoria más reciente (`EMRI 2024`).
6. **Segmentación jurídico-técnica sin truncamiento:** Divide por títulos, capítulos, artículos, fases y anexos. Para documentos de `60+` páginas aplica coalescencia inteligente (`target: 2,800` / `max: 3,600` caracteres) y serialización JSON compacta para mantener archivos livianos (`< 2 MB`) sin recortar páginas intermedias.
7. **Validación de integridad y fusión de nodos curados:** Integra los **56 nodos ejecutivos curados** (alta síntesis normativa con `334` `question_patterns` `5W+2H`), genera los **11 archivos Skill**, el **enrutador maestro** y valida en disco que las **95/95 rutas PDF** existan realmente.

---

### Nivel 3 — Capa de Datos Declarativos en Producción (`data/`)

Es la base de conocimiento estática que el servidor web entrega al navegador mediante peticiones `fetch()`:

| Archivo | Rol en el sistema | Contenido y tamaño |
| :--- | :--- | :--- |
| **`data/skills/index_router.json`** | Enrutador maestro ligero (Etapa 1) | Metadatos (`version: "2026.13"`), 12 categorías (`all` + `0..10`), palabras clave de enrutamiento, códigos normativos y vista previa de reglas. |
| **`data/chatbot_knowledge.json`** | Corpus ejecutivo de arranque rápido | **56 nodos curados** de alta síntesis (prosa ejecutiva directa + `question_patterns` `5W+2H` en los 11 módulos). |
| **`data/skills/skill_00_*.json` … `skill_10_*.json`** | 11 Skills modulares compactas (Etapa 2) | **2,315 nodos progresivos** (56 curados + 2,259 extraídos literales intactos), `decision_rules`, `glossary` y `normative_sources`. |

---

### Nivel 4 — Motor de Inteligencia Progresiva (`js/chatbot-engine.js`)

Implementado en la clase **`SAMGPChatbotEngine`** y expuesto globalmente como **`window.SAMGPChatbot`**. Es el cerebro que recibe la consulta, decide qué cargar, puntúa los candidatos y construye la respuesta.

#### A. Gestión de Estado y Almacenamiento
- **`LocalStorage` versionado (`CURRENT_VERSION = "2026.13"`):** Almacena únicamente los datos ligeros:
  - `samgp_knowledge_base` (56 nodos ejecutivos)
  - `samgp_skills_router_v2026_13` (eliminando automáticamente claves obsoletas como `v2026_8`..`v2026_12`)
  - `samgp_chat_history` (conversación persistente del usuario)
  - `samgp_chatbot_settings` (`useLiveLLM`, `geminiApiKey`, `activeCategory`)
- **Protección de cuota (`safeSetStorage`):** Captura `QuotaExceededError` sin romper la interfaz.
- **Caché en memoria RAM (`this.skillsCache = new Map()`):** Guarda cada Skill JSON descargada durante la sesión para que la segunda pregunta sobre el mismo módulo responda instantáneamente sin volver a pedir el archivo.

#### B. Etapa 1 — Enrutamiento Progresivo (`routeCandidateSkills` + `ensureSkillsLoaded`)
1. Si el usuario filtró un módulo en el panel izquierdo (`activeCategory !== 'all'`), descarga **únicamente esa Skill**.
2. Si está en **`Todos los Temas` (`all`)**, puntúa los **11 descriptores** de `index_router.json` (códigos de norma, palabras clave de enrutamiento, título y resumen) y descarga bajo demanda (*lazy-fetch*) solo el **Top-3 de Skills candidatas**.
3. **Fallback de exhaustividad:** Si tras evaluar las candidatas el mejor puntaje es `< 3.5`, descarga las Skills restantes para garantizar cobertura total sobre términos poco frecuentes.

#### C. Etapa 2 — Scoring Semántico con Stemming (`retrieveRelevantNodes` y `retrieveGlossaryMatches`)
La puntuación de cada nodo combina 6 señales diseñadas para evitar falsos positivos en consultas legales:

| Señal | Regla / Peso | Propósito |
| :--- | :--- | :--- |
| **1. `quick_prompt`** | `+20.0` (exacto/subcadena) | Garantiza precisión inmediata cuando el usuario pulsa un chip sugerido. |
| **2. `question_patterns`** | `+12.0` (1 vez por nodo) | Coincidencia literal o por `>= 75%` de raíces semánticas (`semanticStems`). |
| **3. Citación normativa acotada** | `+6.0` **máximo único** | Separa palabras de citación (`NT`, `DS`, `PCM`, `SGP`, números de norma) para que repetir un código legal no ahogue la intención real de la pregunta. |
| **4. Stemming español (`stemToken`)** | Título `+3.2`, Keywords `+2.5`, Fuente `+1.5`, Cuerpo `+1.0`, Frases `+6.5` | Empareja variantes morfológicas (ej. `clasifican` ↔ `clasificación`, `misionales` ↔ `misional`, `sustantivas` ↔ `sustantiva`). Preserva acrónimos cortos clave (`ia`, `nt`, `ds`, `rm`, `op`, `oa`, `ua`). |
| **5. Cobertura / Penalización** | `× 1.25` (100% de intención) / `× 0.25` (0 palabras semánticas) | Premia nodos que responden toda la pregunta y penaliza fragmentos que solo mencionan el número de norma. |
| **6. Tipo de nodo y cohorte** | Curado `× 1.35` (general) / Artículo `+5.0` (específico) / `EEMRI 2023`: `× 1.4` si piden `2023`, `× 0.45` por defecto | Entrega síntesis ejecutivas para preguntas generales, artículos exactos cuando se pide `Artículo N` / `Anexo N`, y aísla convocatorias históricas. |

- **Glosario complementario (`retrieveGlossaryMatches`):** Si ningún nodo supera el umbral pero una definición exacta del glosario puntúa `>= 8.0`, responde directamente con la definición oficial.
- **Guardrail *Out-of-Scope*:** Si ningún nodo alcanza `score >= 2.5` (ni glosario `>= 8.0`), responde delimitando los **11 módulos SAMGP 2026 (`0.` a `10.`)** y evita inventar información.

#### D. Generación Dual y Resiliencia (`processUserQuery` y `callGeminiAPI`)
- **Modo Gemini vía Proxy Institucional Seguro (por defecto cuando `DEFAULT_GEMINI_PROXY_URL` está configurada):** Ejecuta `buildGroundingPacket()` con solo las **`decision_rules`**, el **glosario relevante** y el **Top-4 de nodos** (`<= 2,600` chars c/u) más la ventana deslizante de hasta `10` turnos, enviándolos vía `POST text/plain;charset=utf-8` (evita preflight CORS) al **Proxy en Google Apps Script + `PropertiesService`** ([`10_Proxy_Serverless_Gemini_Chatbot.md`](./10_Proxy_Serverless_Gemini_Chatbot.md)). El servidor oculta `GEMINI_API_KEY`, fija `systemInstruction` con **estilo ejecutivo directo y natural** (`ejecutivo-directo-v2026.13`, `maxOutputTokens: 1500`; sin etiquetas tipo formulario salvo que el usuario lo pida) y aplica la cascada `gemini-3.5-flash-lite` → `gemini-flash-latest` → `gemini-2.5-flash` (o Vertex `AQ.` si aplica). Si el modelo devuelve un candidato vacío, `parseGeminiStructuredOutput()` rescata automáticamente `topNodes[0].node.answer` (`rescuedFromLocalNode: true`).
- **Modo Local / Fallback Automático:** 100% determinístico, sin conexión externa y sin costo por token. Se activa si el usuario desactiva `useLiveLLM` en *Ajustes IA*, si aún no se configura la URL del Proxy o ante cualquier fallo/timeout de red (en cuyo caso muestra banner ámbar). Devuelve la respuesta estructurada en 4 bloques sanitizada con **DOMPurify**, más una segunda fuente si supera el `60%` del puntaje del primero.
- **Modo Clave API Personal (opcional avanzado):** Si el usuario ingresa su propia clave en *Ajustes IA*, `callGeminiDirectAPI()` consulta directamente la cascada Gemini guardando la clave únicamente en su `LocalStorage`.

---

### Nivel 5 — Interfaz de Usuario y Controles (`chatbot.html`, `css/chatbot.css`, `js/components.js`)

| Archivo | Responsabilidad en la experiencia del usuario |
| :--- | :--- |
| **`js/components.js`** | Inyecta el `<header>` y `<footer>` institucionales comunes del portal, incluyendo el botón global hacia `chatbot.html`. |
| **`chatbot.html`** | Renderiza el panel lateral con los **11 módulos normativos (`0.` a `10.`)** (`#category-filter-list`), los chips de preguntas sugeridas (`#quick-prompts-container`), la caja de entrada con autoajuste, el **dictado por voz** (`Web Speech API`, `es-PE`), las burbujas sanitizadas con **DOMPurify**, tarjetas de sustento legal y botón **`Ver PDF (Pág. N)`** (`ruta.pdf#page=N`), el **modal buscable de Consultas Frecuentes**, el **modal de ajustes IA** (`useLiveLLM` + Proxy v6 / API Key local) y el **modal de exportación a `.TXT`** (`exportChatAsText()`). |
| **`css/chatbot.css`** | Define la apariencia visual: burbujas diferenciadas (usuario / asistente), barras de scroll estilizadas, animación de espera (`typing-dots`), chips interactivos, tarjetas `citation-badge` y modales *glassmorphism*, mapeando variables a la paleta institucional *"Impulsa Agroideas"*. |

---

## 3. Cómo se Relacionan los Componentes (Diagramas)

### A. Arquitectura General (Compilación Offline vs. Ejecución en Navegador)

```mermaid
flowchart TD
    subgraph OFFLINE["Fase 1: Compilacion Local (Solo Desarrollo - ignorado en .gitignore)"]
        PDFS["MARCO NORMATIVO SAMGP 2026 (95 PDFs / 94 unicos)"] --> BUILD["tools/build_samgp_skills.py (Python + PyMuPDF)"]
        BUILD --> VAL["Validacion SHA-256 + Integridad de 95 Rutas PDF"]
    end

    subgraph DATA["Fase 2: Capa de Datos en Produccion (data/)"]
        VAL --> ROUTER["data/skills/index_router.json (20.1 KB)"]
        VAL --> KB["data/chatbot_knowledge.json (56 nodos curados)"]
        VAL --> SKILLS["data/skills/skill_00..10_*.json (2,315 nodos)"]
    end

    subgraph BROWSER["Fase 3: Ejecucion en Navegador (Backend-Less)"]
        COMP["js/components.js (Header y Footer)"] --> UI["chatbot.html + css/chatbot.css"]
        UI <--> ENGINE["js/chatbot-engine.js (SAMGPChatbotEngine)"]
        ENGINE <--> LS["LocalStorage (Version 2026.13 + Historial)"]
        ROUTER --> ENGINE
        KB --> ENGINE
        SKILLS -. "Lazy-fetch bajo demanda" .-> ENGINE
        ENGINE -. "POST text/plain (sin API Key)" .-> PROXY["Proxy Apps Script v6 (PropertiesService)"]
        PROXY -. "Cascada 3.5-flash-lite / flash-latest / 2.5-flash" .-> GEMINI["Google Gemini API"]
        UI --> PDFVIEW["Visor PDF del Navegador (ruta.pdf#page=N)"]
        PDFVIEW -. "Abre archivo fisico" .-> PDFS
    end
```

### B. Secuencia de Vida de una Consulta del Usuario

```mermaid
sequenceDiagram
    actor U as Usuario
    participant UI as chatbot.html
    participant E as SAMGPChatbotEngine
    participant R as index_router.json
    participant S as skill_XX_*.json
    participant P as Proxy Apps Script v6 (PropertiesService)
    participant G as Gemini API (Cascada)

    U->>UI: Escribe, dicta o pulsa un chip de consulta
    UI->>E: processUserQuery(userText)
    E->>R: Etapa 1 - Puntua los 11 modulos candidatos
    R-->>E: Retorna Top-3 skills (o filtro activo)
    E->>S: ensureSkillsLoaded (lazy-fetch si no esta en cache RAM)
    S-->>E: decision_rules + glossary + knowledge_nodes
    E->>E: Etapa 2 - Scoring (quick_prompt, citacion acotada, stemming, cohorte)
    alt Score < 2.5 y sin glosario fuerte
        E-->>UI: Respuesta Guardrail Out-of-Scope (11 modulos) + derivacion UPP
    else Modo Gemini activo con Proxy Institucional v6
        E->>P: POST text/plain contexto compacto (Reglas + Glosario + Top-4 nodos)
        P->>G: Cascada gemini-3.5-flash-lite -> flash-latest -> 2.5-flash
        G-->>P: JSON estructurado 4 bloques (ejecutivo directo) o candidato vacio
        P-->>E: Respuesta (si vacio -> rescata topNodes[0].node.answer; si fallo -> fallback local)
        E-->>UI: Burbuja IA (DOMPurify) + tarjetas de sustento (#page=N)
    else Modo Local offline
        E-->>UI: Respuesta 4 bloques del mejor nodo + cita exacta (#page=N)
    end
    UI->>U: Muestra respuesta y boton "Ver PDF (Pag. N)"
```

---

## 4. Trazabilidad Real Paso a Paso (Ejemplo Práctico)

Cuando el usuario pulsa el chip **`"¿Cómo se clasifican los procesos según la NT N° 002-2025-PCM/SGP?"`**:

1. **`chatbot.html`** captura el atributo `data-query` y llama a `window.SAMGPChatbot.processUserQuery(query)`.
2. **Etapa 1 (`routeCandidateSkills`)** detecta las señales `procesos` y `nt 002-2025` en `index_router.json` y prioriza `skill_03_gestion_procesos.json`.
3. **`ensureSkillsLoaded`** descarga `data/skills/skill_03_gestion_procesos.json` (`447.8 KB`, `168` nodos) y la almacena en `this.skillsCache`.
4. **Etapa 2 (`retrieveRelevantNodes`)**:
   - Separa los tokens de citación (`nt`, `002`, `2025`, `pcm`, `sgp`) con un **tope único de `+6.0`**.
   - Aplica `stemToken("clasifican")` → `"clasific"` (que coincide con `"clasificación"` en `node_005`).
   - Reconoce la coincidencia exacta en `quick_prompt` (`+20.0`) y `question_patterns` (`+12.0`).
   - **`node_005`** supera ampliamente a los `165` fragmentos extraídos y entrega la clasificación por **tipo** (*Misionales / normas sustantivas*, *Estratégicos* y *Soporte / Sistemas Administrativos y Funcionales como TIC*) y por **nivel de desagregación** (*Nivel 0 a Nivel n*).
5. **`formatPdfLink`** construye el enlace `MARCO NORMATIVO SAMGP 2026/3. NT GESTIÓN POR PROCESOS/GxP_3 - NT-N-002-2025-pcm-sgp-f-f.pdf#page=10`.
6. **`chatbot.html`** renderiza la burbuja de respuesta junto con el botón **`Ver PDF (Pág. 10)`**, guarda la interacción en `samgp_chat_history` y habilita la exportación en `.TXT`.

---

## 5. Mantenimiento y Actualización del Corpus

Cuando se agregue, reemplace o elimine un PDF dentro de `MARCO NORMATIVO SAMGP 2026/`:

1. **Recompilar las 11 Skills y validar rutas PDF:**
   ```powershell
   uv run --with pymupdf python tools/build_samgp_skills.py
   ```
2. **Ejecutar la batería de verificación automatizada** (los 9 chips de `chatbot.html`, consultas naturales, cohortes EEMRI y *Out-of-Scope*):
   ```powershell
   node tools/verify_chatbot_engine.mjs
   ```
3. **Subir únicamente los archivos de producción** (`data/`, `js/`, `chatbot.html`, `document/`, etc.). La carpeta `tools/` y `.agents/` permanecen ignoradas automáticamente por `.gitignore`.

*(Si se actualiza la versión `VERSION` en el compilador y `CURRENT_VERSION` en `js/chatbot-engine.js`, los navegadores de los usuarios refrescarán su caché de `LocalStorage` de forma automática).*

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
