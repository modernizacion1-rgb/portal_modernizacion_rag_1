# Arquitectura Estructural del Portal Web AGROIDEAS

## Resumen Ejecutivo
El Portal Web de Gestión y Modernización de AGROIDEAS es una plataforma estática modular de alto rendimiento basada en el paradigma de **Micro-Componentes Dinámicos Desacoplados**. Integra **16 páginas HTML** que separan de manera estricta la capa de presentación estructural (HTML5 semántico + Tailwind CSS), la estandarización global y comportamiento interactivo (`js/components.js`, `content-loader.js`, `chatbot-engine.js`, controladores del Repositorio `3.1`–`4.3`, `contacto-form.js` y visores ETMC/FAR-MC) y los datos dinámicos organizados en **53 archivos JSON** (`41` en `/data/` + `12` en `/data/skills/`).

---

## 1. El Paradigma de Componentes Dinámicos

Para evitar la redundancia de código en las 16 páginas del sitio y garantizar escalabilidad institucional sin un servidor de renderizado backend (SSR), el portal utiliza inyectores de DOM optimizados y plantillas desacopladas.

### El Motor Central: `js/components.js`
Este script se ejecuta al final del cuerpo (`<body>`) de **15 de las 16 páginas** del portal (todas excepto `microcurso.html`, que emplea un mini-header propio de navegación curricular) para realizar las siguientes operaciones globales:

- **Inyección y Sincronización del Header:** Reemplaza la etiqueta `<header>` vacía vía `outerHTML` con la barra de navegación corporativa de la **Unidad de Planeamiento y Presupuesto (UPP)**, incluyendo el logo (`images/Logo_AGROIDEAS.jpg`), el menú desplegable **"Ejes de Gestión"** (Conocimiento, Procesos, Calidad, Innovación) y los accesos a **Documentos**, **Contacto**, **Asistente IA** y **Repositorio**.
- **Inyección del Footer:** Rellena el elemento `<footer>` con los créditos institucionales, la fecha de última actualización dinámica (`#current-date-footer`, formato `DD/MM/YYYY`) y los accesos rápidos de la entidad.
- **Menú Móvil Interactivo:** Genera el botón hamburguesa en dispositivos móviles/tablets (`md:hidden`, controlado por `#mobile-menu-button` / `#mobile-menu`) y gestiona transiciones suaves de apertura y cierre.
- **Inicialización de Bibliotecas Externas:** Renderiza los íconos de **Lucide Icons** (`lucide.createIcons()`) e inicializa **AOS (Animate On Scroll)** con parámetros de rendimiento afinados (`duration: 800`, `once: true`, `offset: 100`), protegido con `typeof AOS !== 'undefined'` para las páginas que solo incluyen el CSS de AOS sin su script.
- **Efecto de Navegación "Glassmorphism":** Captura el evento de scroll de la ventana y modifica las clases del `#navbar` para aplicar opacidad, sombra y desenfoque al desplazarse hacia abajo (`bg-white/95 shadow-xl`).

> [!WARNING] 
> **Nota de estilo heredado:** El markup del **header** inyectado por `components.js` conserva clases de la línea gráfica anterior (`bg-blue-700`, `text-blue-900`, `hover:text-blue-700`, `border-blue-200`) en lugar de los tokens institucionales (`primary`, `secondary`), mientras que el **footer** ya utiliza el token institucional `bg-primary`. Asimismo, `js/content-loader.js` inyecta clases `text-blue-600` y `text-blue-400` en las grillas de fases y roles. Al editar estos scripts, prioriza la migración hacia los tokens institucionales de la paleta "Impulsa Agroideas".

---

## 2. Árbol de Directorios y Organización de Archivos

La estructura real del proyecto en el sistema de archivos obedece a la siguiente jerarquía normalizada:

```text
/portal_modernizacion-main/
│
├── css/
│   ├── modern-styles.css    # Variables globales institucionales (paleta "Impulsa Agroideas"), tipografía (Google Fonts Montserrat/Inter vía @import), glassmorphism y transiciones.
│   ├── repositorio.css      # Estilos especializados para pestañas, filtros, acordeones y tablas DataTables.
│   └── chatbot.css          # Estilos del Asistente IA (burbujas, sidebar). Incluye estilos de un FAB global (#global-chatbot-fab) actualmente reservado/no instanciado.
│
├── js/                      # 19 scripts JavaScript (17 de runtime + 2 utilidades Node.js de mantenimiento).
│   ├── components.js        # Core de inyección de componentes globales (Header, Footer, Nav móvil en 15 de 16 páginas).
│   ├── content-loader.js    # Motor de carga asíncrona de contenidos de ejes y videos HD.
│   ├── chatbot-engine.js    # Clase SAMGPChatbotEngine (v2026.13): 11 Skills progresivas + stemming + Proxy Serverless Gemini v6.
│   ├── contacto-form.js     # Controlador del formulario de contacto (Google Apps Script + prellenado desde escalamiento del chatbot).
│   ├── portafolio-innovacion.js    # Controlador de la subsección 3.1 Portafolio Institucional FIIP (13 iniciativas + Anexo 5).
│   ├── evaluaciones-innovacion.js  # Controlador de la subsección 3.2 Informes de Evaluación FIIP (3 documentos oficiales).
│   ├── arquitectura-procesos.js    # Controlador de la subsección 4.1 Arquitectura de Procesos (Mapa Nivel 0 + RDE-000050-2026-DE).
│   ├── documentos-operativos.js    # Controlador de la subsección 4.2 Fichas de Procesos y Procedimientos (12 macroprocesos, DataTables).
│   ├── mediateca-modernizacion.js  # Controlador de la subsección 4.3 Mediateca de Modernización (57 archivos / 34 unidades).
│   ├── microcurso.js        # Lógica del Aula Virtual SPA (lee parámetros URL, videos Drive, quiz y barra de progreso).
│   ├── microcurso-modal.js  # Carga de datos y apertura del modal "Índice de Módulo" en el repositorio (soporta deep-link ?openModal=).
│   ├── directivas-table.js  # Procesamiento DataTables con orden cronológico descendente de las 43 normativas institucionales (#tablaDirectivas).
│   ├── detalle_buena_practica.js # Controlador dinámico para visor de Fichas de Buena Práctica (FBP).
│   ├── detalle_ficha.js     # Controlador dinámico para visor de Fichas de Lección Aprendida (FLA).
│   ├── detalle_guia_tecnica.js   # Controlador dinámico para visor de Guías Técnicas Saber Hacer (GT-SH).
│   ├── detalle_transferencia.js  # Controlador dinámico para visor de Transferencia de Conocimiento (TCO).
│   ├── detalle_far_mc.js    # Controlador dinámico para visor de Fichas de Aprendizaje Rápido de Micro-Curso (FAR-MC, solo window.print()).
│   ├── update_html.js       # Utilidad Node.js (requiere fs) para inyectar la config. de Tailwind y migrar colores (mantenimiento one-shot).
│   └── fix_red.js           # Utilidad Node.js de corrección de colores específica para gestion_calidad.html (mantenimiento one-shot).
│
├── data/                    # 53 archivos JSON (41 en raíz + 12 en data/skills/).
│   ├── content.json         # Base de contenidos estructurados: sections (4 ejes, activo), documents (no consumido por doc_gestion.html) y repository (heredado).
│   ├── chatbot_knowledge.json # Corpus ejecutivo de arranque rápido (v2026.13): 12 categorías (all + 0..10) y 56 nodos curados con question_patterns 5W+2H.
│   ├── skills/              # 12 JSON de Revelación Progresiva: index_router.json (20.1 KB) + skill_00..10_*.json (11 Macro-Skills, 2,315 nodos, 6.04 MB).
│   ├── portafolio_innovacion.json  # Subsección 3.1: 13 Fichas FIIP (IN0001–IN0013) + enlace Anexo 5 Google Sheets.
│   ├── evaluaciones_innovacion.json # Subsección 3.2: 3 documentos oficiales (Informes 000011, 000012 y Memorándum Múltiple 000006).
│   ├── arquitectura_procesos.json  # Subsección 4.1: Mapa de Procesos Nivel 0 y RDE-000050-2026-DE.
│   ├── fichas_procesos_procedimientos.json # Subsección 4.2: 12 macroprocesos, 346 registros de procesos, 321 F. Proceso y 222 F. Procedimiento.
│   ├── mediateca_modernizacion.json # Subsección 4.3: 57 archivos / 34 unidades (4 videos, 6 infografías, 4 presentaciones GP, 20 videopódcasts).
│   ├── cursos.json          # Currícula de Micro-Cursos: 6 módulos × 3 subtemas (18 videos .mp4 reales en Google Drive, 27 preguntas).
│   ├── normativas_agroideas.json # Catálogo oficial de 43 directivas/resoluciones con campos: titulo, resolucion_aprobatoria, fecha, descripcion, enlace (gob.pe).
│   ├── simulacion-registro-fla-1-1.json # Muestra FLA: Lección aprendida San Martín (Anexo 01).
│   ├── simulacion-registro-fla-1-2.json # Muestra FLA: Lección aprendida USE (Anexo 01).
│   ├── simulacion-registro-fla-1-3.json # Muestra FLA: Lección aprendida UPDC (Anexo 01).
│   ├── simulacion-registro-fbp-2-1.json # Muestra FBP: Buena práctica Arequipa (Anexo 02).
│   ├── simulacion-registro-fbp-2-2.json # Muestra FBP: Buena práctica Arequipa v2 (Anexo 02).
│   ├── simulacion-registro-fbp-2-3.json # Muestra FBP: Buena práctica UA (Anexo 02).
│   ├── simulacion-registro-fbp-2-3..json # Duplicado exacto de respaldo FBP 2-3 (nombre con doble punto; aún enlazado así desde repositorio.html:309, pendiente de saneamiento).
│   ├── simulacion-registro-GT-SH-3-1.json # Muestra GT-SH: Guía técnica Negocios (Anexo 03).
│   ├── simulacion-registro-GT-SH-3-2.json # Muestra GT-SH: Guía técnica Negocios v2 (Anexo 03).
│   ├── simulacion-registro-GT-SH-3-3.json # Muestra GT-SH: Guía técnica Negocios v3 (Anexo 03).
│   ├── Formato-registro-TCO-4-1.json    # Muestra TCO: Acta de transferencia offboarding UR Puno (Anexo 04).
│   ├── Formato-registro-TCO-4-2.json    # Muestra TCO: Acta de transferencia offboarding URIE (Anexo 04).
│   ├── Formato-registro-TCO-4-3.json    # Muestra TCO: Acta de transferencia offboarding UPDC (Anexo 04).
│   ├── far-mc-v2.json       # Esquema JSON Schema (draft-07) "Esquema Estándar FAR-MC V2.0" (nota: las 18 fichas declaran "$schema": "./schemas/far-mc-v2.json", carpeta inexistente).
│   ├── far-mc-1-m1.json     # Fichas FAR-MC (18 en total): far-mc-{1..6}-{m1..m3|a1..d3}.json, una por subtema de los 6 módulos …
│   └── far-mc-6-d3.json     # … (far-mc-1-m1..m3, far-mc-2-a1..a3, far-mc-3-b1..b3, far-mc-4-c1..c3, far-mc-5-e1..e3, far-mc-6-d1..d3).
│
├── images/                  # Activos gráficos corporativos (Logo_AGROIDEAS.jpg).
├── document/                # Documentación técnica corporativa en Markdown (12 documentos numerados 0_ a 11_).
├── MARCO NORMATIVO SAMGP 2026/ # Repositorio normativo fuente en 11 subcarpetas (0 a 10), referenciado por pdf_path de las 11 Skills (95 PDFs en disco / 94 únicos SHA-256).
├── .gitignore               # Exclusiones de desarrollo/entorno (.agents/, tools/, .Test_Chatbot/, node_modules/, .env, temporales).
│
├── README.md                # Resumen ejecutivo y guía rápida del repositorio.
├── index.html               # Página Principal / Home del portal (con video institucional en Google Drive).
├── gestion_procesos.html    # Eje 1: Gestión por Procesos (y video explicativo en Google Drive).
├── gestion_conocimiento.html # Eje 2: Gestión del Conocimiento (y video explicativo en Google Drive).
├── gestion_calidad.html     # Eje 3: Gestión de la Calidad y Mejora Regulatoria (y video explicativo en Google Drive).
├── gestion_innovacion.html  # Eje 4: Innovación Pública y Co-creación (y video explicativo en Google Drive).
├── repositorio.html         # Repositorio Institucional (4 pestañas dinámicas, DataTables, 5 sub-acordeones de conocimiento, FIIP, FPP y Mediateca).
├── chatbot.html             # Interfaz del Asistente IA (11 módulos, DOMPurify, voz es-PE, Proxy Serverless Gemini v6).
├── microcurso.html          # Aula Virtual SPA de Micro-Cursos (plantilla dinámica única con 18 videos Drive reales; no usa components.js, modern-styles.css ni AOS).
├── doc_gestion.html         # Hub estático de Documentos de Gestión (4 tarjetas temáticas por eje con enlaces placeholder href="#"; no carga content-loader.js).
├── estructura_organica.html # Vista informativa estática de Estructura Orgánica (4 secciones con navegación lateral fija y enlace "MOP Virtual" en placeholder).
├── contacto.html            # Directorio institucional, Mesa de Partes Virtual (gob.pe) y formulario conectado a Google Apps Script + Sheets + Gmail.
├── ficha_buena_practica.html # Visor dinámico desacoplado: Ficha de Buena Práctica (FO-FBP-2026 v02 - Anexo 02).
├── ficha_leccion_aprendida.html # Visor dinámico desacoplado: Ficha de Lección Aprendida (FO-FLA-2026 v02 - Anexo 01).
├── guia_tecnica_saber_hacer.html # Visor dinámico desacoplado: Guía Técnica del Saber Hacer (FO-GTSH-2026 v02 - Anexo 03).
├── transferencia_conocimiento_organizacional.html # Visor dinámico: Transferencia de Conocimiento (FO-TCO-2026 v02 - Anexo 04).
└── ficha_microcurso.html    # Visor dinámico desacoplado: Ficha de Aprendizaje Rápido de Micro-Curso (FAR-MC V2.0, impresión directa + autoevaluación).
```

---

## 3. Estandarización Modular de las Páginas

### A. Ejes de Gestión (`gestion_*.html`)
Las 4 páginas de ejes de modernización siguen una plantilla estructural idéntica dividida en 5 secciones delimitadas por IDs semánticos:
1. `id="definition"` (1. Definición / Marco Teórico)
2. `id="purpose"` (2. Finalidad / Cadena de Valor)
3. `id="phases"` (3. Fases o Actividades del Proceso)
4. `id="roles"` (4. Roles, Operadores y Responsabilidades)
5. `id="multimedia"` (5. Contenido Multimedia: Video Explicativo en HD 1080p con enlace hacia Google Drive)

### B. Repositorio Institucional (`repositorio.html`)
Diseñado modularmente en **4 Pestañas / Ejes Documentales**:
- **Pestaña 1 (`data-target="normatividad"`):** 1. Normatividad y Directivas, con 2 acordeones: **1.1** Lineamientos para la formulación de Directivas (enlaces externos a gob.pe y plantilla Word en Google Docs) y **1.2** Buscador y Listado Oficial de Directivas (`#tablaDirectivas`), único DataTable activo en producción, alimentado por `directivas-table.js` a partir de `data/normativas_agroideas.json` (**43 registros** con campos `titulo`, `resolucion_aprobatoria`, `fecha` en texto español, `descripcion` y `enlace` hacia portales oficiales gob.pe), con ordenamiento cronológico descendente por fecha de aprobación y exportación.
- **Pestaña 2 (`data-target="conocimiento"`):** 2. Gestión del Conocimiento, con **5 sub-acordeones**: **2.1** Fichas de Lecciones Aprendidas (FLA), **2.2** Fichas de Buenas Prácticas (FBP), **2.3** Guías Técnicas "Saber Hacer" (GT-SH), **2.4** Actas de Entrega (Offboarding / TCO) y **2.5** Micro-Cursos (cuadrícula de **6 módulos** con miniaturas desde Unsplash y modal "Índice de Módulo").
- **Pestaña 3 (`data-target="innovacion"`):** 3. Innovación Pública, con 2 acordeones **dinámicos** alimentados por JSON y Google Drive: **3.1** Portafolio Institucional de Innovación Pública (`js/portafolio-innovacion.js` + `data/portafolio_innovacion.json`, **13 fichas FIIP `IN0001`–`IN0013`** + Anexo 5 en Google Sheets) y **3.2** Informes de Evaluación FIIP (`js/evaluaciones-innovacion.js` + `data/evaluaciones_innovacion.json`, **3 documentos oficiales**: Informes `000011`, `000012` y Memorándum Múltiple `000006`).
- **Pestaña 4 (`data-target="publicaciones"`):** 4. Publicaciones y Procesos, con 3 acordeones **dinámicos** alimentados por JSON y Google Drive: **4.1** Arquitectura de Procesos (`js/arquitectura-procesos.js` + `data/arquitectura_procesos.json`, Mapa de Procesos Nivel 0 y `RDE-000050-2026-DE`, con enlace directo a 4.2), **4.2** Fichas de Procesos y Procedimientos — FPP (`js/documentos-operativos.js` + `data/fichas_procesos_procedimientos.json`, **12 macroprocesos**, **346 registros**, **321 F. Proceso** y **222 F. Procedimiento** con DataTables/filtros) y **4.3** Mediateca y Recursos Multimedia de Modernización (`js/mediateca-modernizacion.js` + `data/mediateca_modernizacion.json`, **57 archivos / 34 unidades**: 4 videos introductorios, 6 infografías, 4 presentaciones GP y 20 episodios de videopódcast).
*(Nota de Arquitectura: La pestaña de Planeamiento y Resultados fue retirada de la vista para evitar redundancia con el Hub en `doc_gestion.html`. Asimismo, el botón global "Solicitar Registro a UPP..." opera aún como placeholder `href="#"`, y `repositorio.html` ejecuta una segunda inicialización inline de `AOS.init()` adicional a la de `components.js`).*

> [!WARNING]
> **Enlace pendiente de saneamiento:** La fila de Buenas Prácticas `BP-003` en la pestaña *Conocimiento* apunta actualmente a `?id=simulacion-registro-fbp-2-3..json` (nombre con doble punto y extensión). Aunque el controlador `detalle_buena_practica.js` resuelve variantes del nombre, el enlace debería normalizarse a `?id=simulacion-registro-fbp-2-3` y eliminarse el archivo duplicado en una refactorización menor.

### C. Asistente IA (`chatbot.html`)
Diseñado con una interfaz conversacional de doble panel alineada a la paleta **"Impulsa Agroideas"** (panel lateral con filtros de los **11 módulos normativos `0.` a `10.`** + `"Todos los Temas"`, badge `#modules-count` en `"11 Módulos"`, y chat principal con **DOMPurify**, dictado por voz `es-PE`, copia estructurada por burbuja y modal buscable de Consultas Frecuentes), vinculado directamente a `js/chatbot-engine.js` (`v2026.13`). Procesa consultas mediante **11 Macro-Skills Progresivas** (`data/skills/index_router.json` de `20.1 KB` + carga *lazy-fetch* de `skill_00..10_*.json`, `2,315` nodos, `334` `question_patterns` `5W+2H`) y se conecta por defecto al **Proxy Serverless Seguro v6 en Google Apps Script** (`ejecutivo-directo-v2026.13`, cascada `gemini-3.5-flash-lite` → `gemini-flash-latest` → `gemini-2.5-flash`) con fallback automático local.

> [!NOTE]
> **Widget flotante reservado:** `chatbot.html` ya completó su migración a la paleta institucional y sanitización DOMPurify. Su hoja `css/chatbot.css` conserva los estilos de un widget flotante global (`#global-chatbot-fab`), actualmente **no instanciado** por ningún script (reservado para una futura versión).

### D. Aula Virtual de Micro-Cursos (`microcurso.html`)
Plantilla **SPA (Single Page Application)** única. Mediante parámetros de URL (`?modulo=modulo1&subtema=M1.1`), `js/microcurso.js` lee `data/cursos.json` y renderiza dinámicamente el título, el **reproductor embebido de los 18 videos `.mp4` reales alojados en Google Drive** (3 subtemas por cada uno de los 6 módulos), el botón hacia el visor FAR-MC y el cuestionario interactivo del subtema seleccionado, incluyendo una **barra de progreso** (`#progressBar`) que avanza al marcar respuestas y habilita `#btnFinalizar` (actualmente mide completitud de respuestas sin evaluar aún `respuestaCorrecta` ni ejecutar un manejador de cierre al pulsar `#btnFinalizar`). El acceso se origina desde el **Modal "Índice de Módulo"** (`js/microcurso-modal.js`) en la pestaña *2. Gestión del Conocimiento* del repositorio, que ofrece por cada subtema dos botones: **"Ficha"** (abre el visor FAR-MC `ficha_microcurso.html?id=...`) y **"Aula"** (abre la SPA `microcurso.html?modulo=...&subtema=...`).

> [!NOTE]
> **Aislamiento de recursos en `microcurso.html`:** Además de no cargar `js/components.js` ni AOS, `microcurso.html` tampoco enlaza `css/modern-styles.css`, por lo que las fuentes Google Fonts (`Inter`/`Montserrat`) no se importan en esta vista.

El catálogo es de **6 módulos × 3 subtemas = 18 fichas pedagógicas** (IDs heterogéneos: `M1.1–M1.3`, `A.1–A.3`, `B.1–B.3`, `C.1–C.3`, `E.1–E.3`, `D.1–D.3`), mapeados al archivo `far-mc-{modulo}-{sub}.json` correspondiente por la función `resolverFarMcId()` (replicada en `microcurso.js` y `microcurso-modal.js`).

### E. Visores Dinámicos Desacoplados (Instrumentos ETMC y Fichas Pedagógicas FAR-MC)
El portal implementa **5 visores especializados**. Los 4 primeros corresponden directamente a los instrumentos oficiales estandarizados del Equipo Técnico de Mejora Continua (ETMC), regulados bajo lineamientos SGP-PCM; el quinto es el visor pedagógico de las Fichas de Aprendizaje Rápido de Micro-Curso (FAR-MC):
- **`ficha_leccion_aprendida.html` (`FO-FLA-2026 v02` - Anexo 01):** Controlado por `js/detalle_ficha.js`, renderiza **5 secciones en números Romanos (I a V)** y **17 campos** numerados en Arábigos.
- **`ficha_buena_practica.html` (`FO-FBP-2026 v02` - Anexo 02):** Controlado por `js/detalle_buena_practica.js`, renderiza **5 secciones Romanas (I a V)** y **12 campos** (identificación, diagnóstico, desarrollo/solución con formato enriquecido, evidencias con extracción de URLs y validación/calificación).
- **`guia_tecnica_saber_hacer.html` (`FO-GTSH-2026 v02` - Anexo 03):** Controlado por `js/detalle_guia_tecnica.js`, renderiza **6 secciones Romanas (I a VI)** y **21 campos**, incluyendo el paso a paso técnico (5W+2H), recursos requeridos y la sección *"Toque del Experto"* (alertas de riesgo, atajos lícitos y troubleshooting).
- **`transferencia_conocimiento_organizacional.html` (`FO-TCO-2026 v02` - Anexo 04):** Controlado por `js/detalle_transferencia.js`, renderiza **7 secciones Romanas (I a VII)** y **15 campos** para actas de relevo y entrega de puesto (offboarding), conocimiento crítico/tácito, marco normativo, red de coordinación y cierre.
- **`ficha_microcurso.html` (`FAR-MC V2.0`):** Controlado por `js/detalle_far_mc.js`, renderiza las 18 **Fichas de Aprendizaje Rápido de Micro-Curso** definidas por el esquema `data/far-mc-v2.json` (JSON Schema draft-07) en **5 secciones Romanas (I a V)** alimentadas por las 6 claves raíz (`NavegacionYTrazabilidad`, `MetadatosFicha`, `SintesisEjecutiva`, `NucleoSaberYMarcoNormativo`, `ToqueDelExpertoYAlertasCampo`, `CierreOperativoYAutoevaluacion`), e incorpora un **quiz interactivo de autoevaluación** con sustento normativo y el botón `#btn-ir-aula` hacia `microcurso.html`.

**Mecanismo Común de los Visores Desacoplados:**
1. **Deep-linking:** Todos reciben el parámetro de consulta `?id={nombre_archivo}` (ej. `?id=simulacion-registro-fla-1-1` o `?id=far-mc-1-m1`).
2. **Consumo Asíncrono:** El script lee `data/{id}.json`, valida la estructura de datos y puebla semánticamente los nodos del DOM. En cuanto al nodo raíz JSON: `detalle_ficha.js`, `detalle_buena_practica.js` y `detalle_transferencia.js` soportan raíz objeto o arreglo (`[0]`); **`detalle_guia_tecnica.js` espera estrictamente un arreglo raíz (`[0]`)**; y `detalle_far_mc.js` espera un objeto único.
3. **Acción del Botón Oficial (`#btn-imprimir-pdf`):**
   - **Visores ETMC (FLA, FBP, GT-SH, TCO):** Si el JSON contiene la propiedad `"Link"` (en la raíz o dentro de metadatos/datos generales), el botón abre el documento PDF oficial en una nueva pestaña (`window.open(linkPdf, '_blank', 'noopener,noreferrer')`). En ausencia de enlace, ejecuta `window.print()` como contingencia local.
   - **Visor Pedagógico FAR-MC:** Utiliza exclusivamente `window.print()` con estilos `@media print` propios (inline en `ficha_microcurso.html`), ya que las fichas FAR-MC están diseñadas para impresión directa y no consumen la propiedad `"Link"`.

---

## 4. Beneficios de la Arquitectura para Humanos y Agentes IA

1. **Cero Mantenimiento Duplicado:** Modificar un ítem del menú de navegación requiere editar únicamente `js/components.js`, propagándose de forma instantánea a las **15 páginas** del portal que consumen el inyector global.
2. **Desacoplamiento de Contenido y Casos:** Agentes de IA o redactores pueden agregar una nueva lección aprendida, buena práctica, guía técnica, acta de transferencia o ficha de micro-curso simplemente subiendo un archivo JSON a `/data/` y agregando una fila en el acordeón correspondiente de `repositorio.html`, sin tener que crear ni maquetar nuevos archivos HTML.
3. **Alto Rendimiento y Carga Asíncrona:** Al ejecutarse con scripts diferidos (`defer` o al final del `<body>`), el navegador renderiza el contenido HTML y estilos Tailwind de manera inmediata, alcanzando puntuaciones óptimas en métricas de *Core Web Vitals*.
4. **Interoperabilidad y Proyección:** La arquitectura basada en archivos JSON homogéneos permite que en una fase posterior los motores locales (`content-loader.js`, `directivas-table.js`, `detalle_*.js`) sustituyan las rutas locales por llamadas a APIs REST institucionales o SharePoint Lists con mínimas modificaciones de código.

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
