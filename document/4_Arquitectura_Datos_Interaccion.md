# Arquitectura de Datos e Interacción Dinámica

## 1. El Paradigma de Datos Desacoplados (Backend-Less)
El portal opera bajo un enfoque modular de **datos declarativos desacoplados**. Toda la información variable y el contenido técnico susceptible a actualizaciones periódicas (ejes de gestión, videos en Drive, catálogo de **43 directivas**, **11 Macro-Skills Progresivas `v2026.13`**, **5 módulos dinámicos del Repositorio `3.1`–`4.3`**, currícula de **6 micro-cursos con 18 videos Drive**, casos ETMC y **18 fichas pedagógicas FAR-MC**) se almacena independientemente de las plantillas HTML dentro de un ecosistema de **53 archivos JSON** (`41` en `/data/` + `12` en `/data/skills/`).

---

## 2. Estructura de las Bases de Datos JSON (`/data`)

El sistema organiza sus **53 fuentes de datos** en 5 grupos especializados:

### A. Datos Generales y Catálogo Institucional
1. **`data/content.json` (Contenidos Generales y Repositorio):**
   - **`sections` (Activo):** Arreglo de 4 objetos identificados por el slug de cada eje (`"gestion-conocimiento"`, `"gestion-procesos"`, `"gestion-calidad"`, `"innovacion-publica"`). Contiene los textos de las secciones estándar (*Definición*, *Finalidad*, *Fases*, *Roles*) y los hipervínculos multimedia (`video_url` y `video_title` apuntando a Google Drive).
   - **`documents` (No consumido):** 3 tarjetas definidas para el método `loadDocuments()`, pero actualmente **ninguna página invoca este método** (`doc_gestion.html` es estático y no carga `content-loader.js`).
   - **`repository`:**
     - `innovacion_tablas` (*selectores huérfanos*): 3 arreglos (`fichas_iniciativa`, `reportes_evaluacion`, `fichas_innovacion`) preparados para `renderInnovTable()`, pero sin atributos `[data-innov-table]` presentes en `repositorio.html`.
     - `publicaciones_upp` (*selector huérfano*): 2 registros con campos `title`, `desc`, `category`, `status`, `url` preparados para `#repoTable`, tabla actualmente ausente del DOM de `repositorio.html`.
     - `directivas` (*heredado / no consumido*): subárbol en desuso explícito (la tabla de normatividad se alimenta exclusivamente de `normativas_agroideas.json`).
2. **`data/normativas_agroideas.json` (Catálogo Oficial de Directivas y Normas):**
   - **Arreglo plano de 43 registros** con los campos reales: `titulo`, `resolucion_aprobatoria`, `enlace` (URL oficial gob.pe), `fecha` (texto en español convertido internamente a ISO) y `descripcion`. Consumido por `js/directivas-table.js` para alimentar la Pestaña *1. Normatividad* (`#tablaDirectivas`) con ordenamiento cronológico descendente. *(Nota de calidad de datos: contiene 1 registro duplicado de RDE 018-2021 con fecha errónea de 2020 y 1 registro de RDE D000163-2025 con fecha/descripción de 2020 pendientes de depuración).*

### B. Motor Conversacional IA (`v2026.13` — 13 archivos)
3. **`data/chatbot_knowledge.json` (Corpus Ejecutivo de Arranque Rápido):**
   - **`metadata`:** Versión oficial **`2026.13`**, fecha de actualización y total de módulos normativos (`11`).
   - **`categories`:** **12 entradas** (`"all"` —"Todos los Temas"— más `11` módulos temáticos `0.` a `10.`).
   - **`knowledge_nodes`:** **`56` nodos ejecutivos curados** en prosa natural directa, enriquecidos con **`334` `question_patterns` (`5W+2H`)** para enrutamiento de alta precisión.
4. **`data/skills/` (12 JSON de Revelación Progresiva):**
   - `index_router.json` (`20.1 KB`): índice maestro ligero de Etapa 1.
   - `skill_00_*.json` … `skill_10_*.json` (`6.04 MB` en disco): **11 Macro-Skills** con **`2,315` nodos** (`56` curados + `2,259` extraídos literales de **`94` PDFs únicos**), `decision_rules`, `glossary` y `normative_sources`.

### B2. Subsecciones Dinámicas de Innovación Pública y Procesos (5 archivos)
- **`data/portafolio_innovacion.json` (`3.1`):** `13` Fichas FIIP (`IN0001`–`IN0013`) + enlace al Anexo 5 en Google Sheets (controlador `js/portafolio-innovacion.js`).
- **`data/evaluaciones_innovacion.json` (`3.2`):** `3` documentos oficiales (Informes `000011`, `000012` y Memorándum Múltiple `000006`; controlador `js/evaluaciones-innovacion.js`).
- **`data/arquitectura_procesos.json` (`4.1`):** Mapa de Procesos Nivel 0 y `RDE-000050-2026-DE` (controlador `js/arquitectura-procesos.js`).
- **`data/fichas_procesos_procedimientos.json` (`4.2`):** `12` macroprocesos (`E.01–E.03`, `M.01–M.03`, `S.01–S.06`), `346` registros de procesos, `321` F. Proceso y `222` F. Procedimiento (controlador `js/documentos-operativos.js`).
- **`data/mediateca_modernizacion.json` (`4.3`):** `57` archivos / `34` unidades (`4` videos introductorios, `6` infografías, `4` presentaciones GP y `20` episodios de videopódcast; controlador `js/mediateca-modernizacion.js`).

### C. Aula Virtual de Micro-Cursos y Fichas Pedagógicas FAR-MC (19 archivos)
4. **`data/cursos.json` (Currícula de Micro-Cursos):**
   - **`modulos`:** Arreglo de **6 módulos temáticos** (`modulo1` Inducción en Modernización [EJE TRANSVERSAL / SAMGP], `modulo2` Gestión por Procesos [EJE A], `modulo3` Gestión del Conocimiento [EJE B], `modulo4` Innovación [EJE C], `modulo5` Herramientas de IA [EJE TECNOLOGÍA E IA], `modulo6` Calidad de los Servicios [EJE D]) con `id`, `titulo`, `eje`, `descripcion` y `subtemas`.
   - **`subtemas`:** **3 subtemas por módulo (18 en total)** con IDs heterogéneos (`M1.1–M1.3`, `A.1–A.3`, `B.1–B.3`, `C.1–C.3`, `E.1–E.3`, `D.1–D.3`). Cada subtema contiene `id`, `titulo`, `descripcion`, `video_url` (18 enlaces reales `.mp4` en Google Drive), `pdf_url` y `preguntas`.
   - **`preguntas`:** **27 preguntas** en total (1 a 2 por subtema), cada una con `pregunta`, `opciones` (3) y `respuestaCorrecta` (índice base 0).
5. **Fichas FAR-MC (18 archivos):** `data/far-mc-{m}-{s}.json` (far-mc-1-m1..m3, far-mc-2-a1..a3, far-mc-3-b1..b3, far-mc-4-c1..c3, far-mc-5-e1..e3, far-mc-6-d1..d3), una por subtema. Cada ficha es un objeto único con 6 secciones raíz: `NavegacionYTrazabilidad`, `MetadatosFicha`, `SintesisEjecutiva`, `NucleoSaberYMarcoNormativo`, `ToqueDelExpertoYAlertasCampo` y `CierreOperativoYAutoevaluacion` (sin propiedad `Link`). *Notas de consistencia:* las 18 fichas declaran `"$schema": "./schemas/far-mc-v2.json"` (carpeta virtual inexistente; el esquema real está en `data/far-mc-v2.json`) y usan etiquetas `EJE A..EJE F` en `EjeTematico`.
6. **`data/far-mc-v2.json` (Esquema Oficial FAR-MC V2.0):** JSON Schema draft-07 (`additionalProperties: false`) que define la estructura, tipos y campos obligatorios de las fichas pedagógicas. **Archivo de especificación**, no referenciado en runtime por ningún script (usarlo para validar fichas nuevas).

### D. Muestras Documentales de Instrumentos ETMC (13 archivos / 12 casos)
Archivos de datos de simulación que alimentan los 4 visores ETMC dinámicos. **Los 13 archivos utilizan una estructura raíz de arreglo de 1 elemento (`[ { ... } ]`)** e incluyen la propiedad oficial `"Link"` (en la raíz y en el bloque de metadatos) con URL real de Google Drive hacia el documento formal en PDF:
7. **Grupo Fichas de Lecciones Aprendidas - FLA (Anexo 01):**
   - `data/simulacion-registro-fla-1-1.json` (`LA-UR_SAN_MARTIN-004-2026`)
   - `data/simulacion-registro-fla-1-2.json` (`LA-USE-003-2026`; *pendiente de depurar texto cruzado en `ProcedimientoSolucion`*)
   - `data/simulacion-registro-fla-1-3.json` (`LA-UPDC-001-2026`; *usa clave `ProblemaOdesviacion`, tolerada por `detalle_ficha.js`*)
8. **Grupo Fichas de Buenas Prácticas - FBP (Anexo 02):**
   - `data/simulacion-registro-fbp-2-1.json` (`BP-UR_AREQUIPA-001-2026`)
   - `data/simulacion-registro-fbp-2-2.json` (`BP-UR_AREQUIPA-001-2026` en JSON; `repositorio.html` lo etiqueta como `BP-UR_AREQUIPA-002-2026`)
   - `data/simulacion-registro-fbp-2-3.json` (`BP-UA-002-2026`)
   - `data/simulacion-registro-fbp-2-3..json` (duplicado byte a byte del anterior, con nombre de doble punto; aún enlazado así desde el acordeón 2.2 de `repositorio.html`, pendiente de saneamiento)
9. **Grupo Guías Técnicas de Saber Hacer - GT-SH (Anexo 03):**
   - `data/simulacion-registro-GT-SH-3-1.json` (`GT-SH-NEG-001-2026 / V.01`)
   - `data/simulacion-registro-GT-SH-3-2.json` (`GT-SH-NEG-001-2026 / V.01` en JSON; `repositorio.html` lo etiqueta como `GT-SH-NEG-002-2026`)
   - `data/simulacion-registro-GT-SH-3-3.json` (`GT-SH-NEG-001-2026 / V.01` en JSON; `repositorio.html` lo etiqueta como `GT-SH-NEG-003-2026`)
10. **Grupo Actas de Transferencia de Conocimiento - TCO (Anexo 04):**
    - `data/Formato-registro-TCO-4-1.json` (`EC-UR_PUNO-001-2026`, offboarding UR Puno)
    - `data/Formato-registro-TCO-4-2.json` (`EC-URIE-002-2026`, offboarding URIE)
    - `data/Formato-registro-TCO-4-3.json` (`EC-UPDC-003-2026` en JSON; `repositorio.html` lo etiqueta como `EC-UPP-003-2026`)

---

## 3. Ciclo de Vida del Renderizado y Cargadores (`js/`)

El flujo de procesamiento de contenidos entre el sistema de archivos y el navegador sigue este orden jerárquico:

```mermaid
sequenceDiagram
    participant B as Navegador (DOM HTML)
    participant C as components.js (Global UI)
    participant L as content-loader.js / directivas-table.js
    participant D as detalle_*.js (5 Visores)
    participant J as data/*.json (53 Fuentes de Datos)

    Note over B: El usuario abre una página (ej. repositorio.html o ficha_*.html)
    B->>C: Ejecuta inyección de componentes globales (15 de 16 páginas)
    C->>B: Renderiza <header> (vía outerHTML), <footer>, Lucide Icons y AOS (guardado por typeof)
    alt Página de Ejes o Repositorio
        B->>L: Inicializa carga de secciones (ejes) o DataTables (#tablaDirectivas)
        L->>J: fetch('data/content.json') o fetch('data/normativas_agroideas.json')
        J-->>L: Devuelve colecciones de datos
        L->>B: Inyecta textos/videos en ejes y filas en #tablaDirectivas ordenadas por fecha
    else Visor Dinámico ETMC / FAR-MC (?id=...)
        B->>D: Lee parámetro de URL: const id = getQueryParam('id')
        D->>J: fetch('data/' + id + '.json') (con variantes de nombre en detalle_buena_practica.js)
        J-->>D: Devuelve estructura del instrumento oficial o ficha pedagógica
        D->>B: Rellena secciones (Romanas I-V, I-VI o I-VII según visor) y campos
        D->>B: Configura #btn-imprimir-pdf (window.open(Link) en ETMC / window.print() en FAR-MC)
    end
```

---

## 4. Motores de Carga Dinámica

### A. Cargador General (`js/content-loader.js`)
1. **Identificación de Página y Fetch Directo:** Lee el atributo semántico `data-page-id` en el `<body>` (presente en las 4 páginas de ejes y en `repositorio.html`) y ejecuta `fetch('data/content.json')` en cada carga (la lectura previa de `LocalStorage` bajo `agro_content_data` está comentada).
2. **Inyección en Secciones (Activo en `gestion_*.html`):** Rellena `#definition p`, `#purpose p`, las grillas `#phases .grid` y `#roles .grid` (nota: inyecta clases heredadas `text-blue-600` y `text-blue-400`), y el bloque `#multimedia` con `video_url` y `video_title`, reinicializando Lucide Icons.
3. **Vinculación de Videos:** Si detecta `"video_url"` distinto de `"#"`, actualiza `#multimedia a` con `target="_blank"` hacia Google Drive.
4. **Métodos con Selectores Actualmente Huérfanos:**
   - En `repositorio.html` (`body[data-page-id="repositorio"]`), las pestañas 3 y 4 ahora se alimentan dinámicamente desde sus propios controladores y archivos JSON (`portafolio_innovacion.json`, `evaluaciones_innovacion.json`, `arquitectura_procesos.json`, `fichas_procesos_procedimientos.json` y `mediateca_modernizacion.json`), por lo que los métodos heredados `renderInnovTable()` y `publicaciones_upp` de `content-loader.js` quedan sin selectores activos.
   - `loadDocuments(containerId)` está implementado para `content.json > documents`, pero `doc_gestion.html` no importa `content-loader.js`.
   - El subárbol `repository.directivas` de `content.json` fue deshabilitado explícitamente en el loader (reemplazado por `directivas-table.js`).

### B. Motor de Normativas (`js/directivas-table.js`)
- Consume de forma asíncrona `data/normativas_agroideas.json` (**43 registros**) sobre la tabla `#tablaDirectivas`.
- Construye las columnas `titulo` (24%), `resolucion_aprobatoria` (18%, píldora `font-mono`), `fecha` (13%, con conversión `fechaTextoAISO()` del texto español —tolerando `setiembre`/`septiembre`— a ISO para sorteo), `descripcion` (35%) y `enlace` (10%, botón `"Ver norma"`, no ordenable/buscable).
- Aplica ordenamiento cronológico descendente (`order: [[2, 'desc']]`), paginación (`pageLength: 10`, `lengthMenu` 10/15/20/30/50), layout flex personalizado en `dom` e i18n completo en español.
- Expone **4 botones de exportación** (DataTables Buttons + JSZip + pdfMake): **copy, excel (`.xlsx`), pdf (A4 landscape) y print**, excluyendo la columna de enlace (`exportOptions.columns: [0, 1, 2, 3]`).

### C. Controladores de Visores Desacoplados (`js/detalle_*.js`)
- **`js/detalle_ficha.js` (FLA):** Mapea las **5 secciones (I–V) y 17 campos** del Anexo 01 (tolerando `ProblemaDesviacion || ProblemaOdesviacion`) y genera la tabla de criterios SGP-PCM.
- **`js/detalle_buena_practica.js` (FBP):** Mapea **5 secciones (I–V) y 12 campos** del Anexo 02, formatea negritas/viñetas en la experiencia, convierte URLs detectadas por regex en botones de evidencia e incluye fallback de variantes de nombre de archivo (`.json` / `..json`, por lo que resuelve el enlace heredado `simulacion-registro-fbp-2-3..json`).
- **`js/detalle_guia_tecnica.js` (GT-SH):** Procesa **6 secciones (I–VI) y 21 campos** del Anexo 03 (tolerando `ToqueExpertoTácito || ToqueExpertoTacito`), destacando alertas rojas, atajos y contingencias. **Asume estrictamente raíz de tipo arreglo (`dataArray[0]`).**
- **`js/detalle_transferencia.js` (TCO):** Procesa **7 secciones (I–VII) y 15 campos** del Anexo 04 (datos generales, conocimiento crítico/tácito, tablas de casuística, marco normativo, red de coordinación y formalización).
- **`js/detalle_far_mc.js` (FAR-MC):** Carga la ficha pedagógica del micro-curso (objeto único con las 6 claves raíz del esquema `far-mc-v2.json`), renderiza **5 secciones Romanas (I–V)** con un **quiz interactivo de autoevaluación de 3 opciones** y retroalimentación normativa (`#sustento-container`), configura el botón `#btn-ir-aula` (`microcurso.html?modulo=...&subtema=...`) y vincula `#btn-imprimir-pdf` directamente a `window.print()`.
- **Manejo de raíz del JSON:** `detalle_ficha.js`, `detalle_buena_practica.js` y `detalle_transferencia.js` soportan raíz objeto o arreglo (`[0]`); `detalle_guia_tecnica.js` exige arreglo raíz (`[0]`); `detalle_far_mc.js` espera un objeto único.
- **Comportamiento común `#btn-imprimir-pdf` (visores ETMC):**
  ```javascript
  const btnPdf = document.getElementById('btn-imprimir-pdf');
  if (btnPdf) {
      btnPdf.onclick = (e) => {
          e.preventDefault();
          const linkPdf = data.Link || (meta && meta.Link);
          if (linkPdf) {
              window.open(linkPdf, '_blank', 'noopener,noreferrer');
          } else {
              window.print();
          }
      };
  }
  ```
- **Comportamiento en el visor FAR-MC:** el botón de impresión invoca directamente `window.print()` vía `btnPdf.onclick` (sin consultar la propiedad `Link`).

---

## 5. Arquitectura del Asistente IA (`js/chatbot-engine.js`)

El Asistente IA (clase `SAMGPChatbotEngine`, instancia global `window.SAMGPChatbot`) opera bajo una arquitectura de **Revelación Progresiva de Skills Normativas en 2 etapas** (`v2026.13`, **11/11 Skills con `5W+2H` en `question_patterns` y salida ejecutiva directa**), inspirada en el principio de *progressive disclosure* para ahorrar `LocalStorage` y reducir los tokens enviados a Gemini:

1. **Etapa 1 — Enrutador Ligero (`data/skills/index_router.json` + `data/chatbot_knowledge.json`):** Al iniciar, el navegador carga únicamente el índice maestro de enrutamiento (**11 módulos/skills**) y los **56 nodos ejecutivos curados** (redactados en prosa ejecutiva natural y enriquecidos con `question_patterns` `5W+2H`).
2. **Etapa 2 — Carga Bajo Demanda (*Lazy-Fetch* de `data/skills/skill_00..10_*.json`):** Ante cada consulta, el motor puntúa el enrutador, descarga y cachea en memoria únicamente las Skills relevantes (**94 PDFs únicos indexados / 1 duplicado SHA-256 omitido / 2,315 nodos progresivos sin truncamiento de páginas + reglas de decisión + glosario**) y realiza scoring semántico con stemming en español (separando tokens de citación normativa con tope `+6.0` de la intención semántica, priorizando `quick_prompt` y `question_patterns`, normalización Unicode NFD, acrónimos clave `ia`, `nt`, `ds`, `rm`, `op`, `oa`, `ua`, aislamiento de cohorte **EEMRI 2023 vs. EEMRI 2024** y guardrail out-of-scope con score `< 2.5`).
3. **Contrato Estructurado en 4 Bloques y Calibración Epistémica (`aiMsg.structured`):** Inspirado en los patrones conversacionales de RofBot IA (SGP-PCM), cada respuesta se entrega como `{ status: 'success' | 'no_data' | 'error', epistemicHeader, key_point, main_response, practical_tip, canEscalate, originalQuery, usedLiveLLM, fallbackTriggered, continuedContextLabel }`, manteniendo `aiMsg.text` para retrocompatibilidad con historiales previos en `LocalStorage`. En modo local, `key_point` y `practical_tip` se ensamblan dinámicamente desde `decision_rules`, `glossary` y `CATEGORY_PRACTICAL_TIPS` (sin alterar los `2,259` nodos extraídos). En modo Gemini en vivo (`useLiveLLM: true` por defecto con migración única `proxyDefaultApplied`), el motor enruta preferentemente hacia el **Proxy Institucional Seguro v6 en Google Apps Script + `PropertiesService`** (`DEFAULT_GEMINI_PROXY_URL`, `POST text/plain;charset=utf-8` sin preflight CORS ni exposición de clave API, perfil **`ejecutivo-directo-v2026.13`**; detalle completo y código en [`10_Proxy_Serverless_Gemini_Chatbot.md`](./10_Proxy_Serverless_Gemini_Chatbot.md)), o de forma opcional hacia el endpoint directo si el usuario ingresa una clave personal. Ambos canales usan cascada **`gemini-3.5-flash-lite` → `gemini-flash-latest` → `gemini-2.5-flash`** (y `aiplatform.googleapis.com` si la clave `AQ.` pertenece a Vertex AI Express), temperatura `0.2`, `MAX_NODE_BODY_CHARS: 2600`, `maxOutputTokens: 1500`, `AbortController` `45 s`, **ventana deslizante multi-turno *stateless*** (`MAX_HISTORY_TURNS = 10`), `responseMimeType: 'application/json'`, **rescate automático `topNodes[0].node.answer`** si el modelo devuelve candidato vacío (`rescuedFromLocalNode: true`) y sanitización **DOMPurify** en `chatbot.html`. En modo local, `lastTurnContext` permite resolver repreguntas cortas o anafóricas manteniendo el tema/norma previa.
4. **Escalamiento Humano e Integración con `js/contacto-form.js`:** Cuando `status === 'no_data'` (ausencia de regla explícita o referencia parcial `extracted` con score `< 6.0`), la burbuja habilita un disclaimer legal (DS N° 115-2025-PCM) y el enlace **"Derivar consulta a la UPP"** (`contacto.html?origen=chatbot&asunto=consulta&consulta=...` en nueva pestaña). En `contacto.html`, `contactoPrefillFromUrl()` prellena `#asunto` y `#mensaje`, muestra un banner informativo y limpia la URL con `history.replaceState`.

```mermaid
graph TD
    A[Entrada del Usuario <= 1000 chars / Voz] --> B[Contexto Continuo lastTurnContext + Enrutador index_router.json]
    B --> C[Lazy-Fetch de Skills Candidatas skill_00..10_*.json]
    C --> D[Scoring NFD + Acrónimos + Cohorte EEMRI + Glosario]
    D --> E{¿Score >= 2.5 o Glosario >= 8.0?}
    E -- "Sí" --> F[Ensamblado 4 Bloques: success / no_data parcial + PDF #page=N]
    E -- "No (Out of Scope)" --> G[no_data: Guardrail 11 Módulos + Escalamiento UPP]
    F --> H[Sanitización DOMPurify + Auto-truncado >1150 chars + Botón Copiar]
    G --> H
    H --> I[Persistencia en LocalStorage (samgp_chat_history)]
    F -. "Conector Gemini por defecto (useLiveLLM)" .-> J[Proxy Apps Script v6 -> gemini-3.5-flash-lite / flash-latest / 2.5-flash]
    J -. "Candidato vacío -> rescata topNodes[0].node.answer" .-> H
    J --> H
    J -. "Fallo / Timeout 45s (banner ámbar)" .-> F
```

- **Indexación/Caché Local:** `samgp_knowledge_base` (corpus ejecutivo ligero `v2026.13`, 56 nodos curados), `samgp_skills_router_v2026_13` (enrutador maestro), `samgp_chat_history` y `samgp_chatbot_settings` (`useLiveLLM`, `geminiApiKey`, `activeCategory`, `proxyDefaultApplied`). Las 11 Skills completas se cachean en memoria (`Map`) bajo demanda.
- **Compilador Local (Solo Desarrollo, excluido en `.gitignore`):** `tools/build_samgp_skills.py` procesa los **95 PDFs en disco** de `MARCO NORMATIVO SAMGP 2026/` (**94 únicos por SHA-256**, 1 duplicado `LEY N°27658.pdf`, 11 escaneados), incluyendo el **Módulo 9: Inteligencia Artificial** y el **Módulo 10: Estructura Funcional AGROIDEAS** (DL N° 1077, DS N° 011-2024-MIDAGRI, RM N° 0188-2025-MIDAGRI y MOP vigente con 7 nodos curados).
- **Guardrail Fuera de Alcance y Derivación:** Delimita formalmente el ámbito a los **11 módulos SAMGP 2026 (`0.` a `10.`)** y ofrece derivación prellenada al formulario institucional (`contacto.html`).
- **Consultas Frecuentes y Copia Formateada:** `getCuratedFaqs()` alimenta el modal buscable `#faq-modal` con preguntas curadas de las **11 Skills** (acción *"Consultar en chat"*); `formatMessageForClipboard(msg)` genera texto plano estructurado por burbuja (`🎯 PUNTO CLAVE`, desarrollo, `💡 CONSEJO PRÁCTICO` y fuentes con página).
- **Reconocimiento de Voz y Exportación:** Dictado implementado en `chatbot.html` (`#btn-voice`, `SpeechRecognition`); `exportChatAsText()` genera un informe `.TXT` con encabezado UPP incluyendo Punto Clave, Consejo Práctico y citas `#page=N`.

---

## 6. Interfaz y Flujo de las Tablas DataTables (`repositorio.html`)

- **Estructura en 4 Pestañas (`normatividad`, `conocimiento`, `innovacion`, `publicaciones`):** Cada pestaña cuenta con su propia organización documental. Específicamente, **`conocimiento`** despliega una jerarquía de **5 sub-acordeones** con tablas HTML estandarizadas: 2.1 Fichas de Lecciones Aprendidas (FLA), 2.2 Fichas de Buenas Prácticas (FBP), 2.3 Guías Técnicas 5W+2H (GT-SH), 2.4 Actas de Entrega Offboarding (TCO) y 2.5 cuadrícula de **6 Módulos de Micro-Cursos** de autoaprendizaje con modal "Índice de Módulo" y botones duales Ficha/Aula por subtema.
- **Estado real de DataTables:** En el DOM vigente de `repositorio.html`, **solo `#tablaDirectivas`** (Pestaña 1.2, 43 normativas gestionadas por `directivas-table.js`, con botones copy / Excel / PDF landscape / print y layout flex personalizado) **opera con DataTables activo**. Aunque `repositorio.html` define `window.initRepoTable()` para `#repoTable` (con `dom: 'Bfrtip'`), dicha tabla no existe actualmente en el HTML de la Pestaña 4; tanto la Pestaña 3 (*Innovación*) como la Pestaña 4 (*Publicaciones*) muestran tablas y tarjetas HTML estáticas.
- **Búsqueda Instantánea y Ordenamiento Cronológico:** En `#tablaDirectivas`, el buscador filtra en milisegundos por título, resolución, descripción o año, inicializado con orden cronológico descendente (`order: [[2, 'desc']]`) sobre la fecha convertida a ISO.
- **Recalculo Responsivo:** Al cambiar de pestaña o expandir el acordeón 1.2 se invoca `columns.adjust().responsive.recalc()` para evitar desbordes.

---

## 7. Flujo SPA de los Micro-Cursos (`microcurso.js` + `microcurso-modal.js`)

```mermaid
sequenceDiagram
    participant R as repositorio.html
    participant M as microcurso-modal.js
    participant C as cursos.json
    participant F as ficha_microcurso.html / detalle_far_mc.js
    participant A as microcurso.html
    participant J as microcurso.js

    R->>M: Clic en tarjeta de Módulo (1-6)
    M->>C: fetch('data/cursos.json') (con caché en cursosDataCache)
    C-->>M: Devuelve módulo y sus 3 subtemas
    M->>R: Abre Modal "Índice de Módulo" (#microCursoModal) con subtemas
    alt Botón "Ficha" (visor pedagógico)
        R->>F: ficha_microcurso.html?id=far-mc-{m}-{s}
        F->>F: fetch('data/far-mc-{id}.json') y renderiza FAR-MC (autoevaluación + window.print() + #btn-ir-aula)
    else Botón "Aula" (SPA interactiva)
        R->>A: microcurso.html?modulo=X&subtema=Y
        A->>J: Lee parámetros de URL (modulo, subtema)
        J->>C: fetch('data/cursos.json')
        C-->>J: Devuelve subtema (título, video_url, preguntas)
        J->>A: Renderiza placeholder de video, botón #btnDescargarFicha (-> visor FAR-MC) y quiz
        J->>A: Actualiza barra de progreso (#progressBar) al marcar respuestas y habilita #btnFinalizar
    end
```

- **`microcurso-modal.js`:** Carga y cachea la data (`cursosDataCache`) en el modal de la pantalla principal y gestiona la apertura/cierre con transición de 300 ms. Soporta `repositorio.html?openModal=moduloX` para deep-linking directo (hace clic en la pestaña *Conocimiento*, expande el acordeón 2.5 y limpia la URL con `history.replaceState`).
- **`microcurso.js`:** Lee los parámetros de URL (`?modulo=...&subtema=...`; si faltan muestra `alert("Faltan parámetros de curso.")`), inyecta los datos del subtema (`#moduloEjeLabel`, `#moduloTituloLabel`, `#subtemaIdBadge`, `#subtemaTitulo`, `#subtemaDesc`) y renderiza el cuestionario con radios. *Estado actual:* el **contenedor de video** opera como placeholder visual (`#videoUrlPreview`, con `<iframe id="courseVideo">` comentado y `video_url`/`pdf_url` de demostración en `cursos.json`); el quiz avanza `#progressBar` y habilita `#btnFinalizar` al responder todas las preguntas, pero aún **no valida `respuestaCorrecta` ni enlaza un evento `click` en `#btnFinalizar`**. Configura `#backButton` hacia `repositorio.html?openModal={modulo}` y `#btnDescargarFicha` hacia `ficha_microcurso.html?id={farMcId}` (ignorando `subtema.pdf_url`).
- **`resolverFarMcId(moduleId, subtemaId)`:** Función duplicada verbatim en ambos scripts (`microcurso.js` y `microcurso-modal.js`) que mapea las 18 combinaciones módulo/subtema al archivo `far-mc-{m}-{s}.json` (módulo 1 → `1-m*`, módulo 2 → `2-a*`, módulo 3 → `3-b*`, módulo 4 → `4-c*`, módulo 5 → `5-e*`, módulo 6 → `6-d*`), con fallback dinámico.

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
