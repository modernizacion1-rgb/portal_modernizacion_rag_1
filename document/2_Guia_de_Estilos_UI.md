# Guía de Estilos UI e Identidad Visual - AGROIDEAS

## Resumen de UI (User Interface) y Filosofía de Diseño
El Portal Web de Gestión y Modernización adopta una estética **Modern Government / Tech Executive**, combinando la sobriedad y formalidad institucional del Estado peruano (MIDAGRI - AGROIDEAS) con tendencias visuales modernas de alta usabilidad: efecto espejo (*Glassmorphism*), elevación de sombras multinivel, bordes de curvatura orgánica y tipografía sin serifa de alta legibilidad en pantallas digitales.

---

## 1. Framework y Metodología (Tailwind CSS)
El sitio utiliza **Tailwind CSS** (vía CDN oficial `https://cdn.tailwindcss.com` en las 16 páginas) como motor principal de diseño declarativo:
- **Agilidad Maquetadora:** Permite construir layouts complejos y adaptativos aplicando clases directamente en las etiquetas HTML.
- **Consistencia Visual:** Normaliza las escalas de espaciado (`p-6`, `my-12`, `gap-8`), radios de borde (`rounded-2xl`, `rounded-3xl`, `rounded-[3rem]`) y sombras (`shadow-sm`, `shadow-xl`, `shadow-2xl`).
- **Desacoplamiento Estructural:** Evita la colisión de estilos en cascada y facilita la creación de nuevos micro-componentes por parte de desarrolladores o agentes IA sin inflar el tamaño de hojas CSS externas.

> [!IMPORTANT]
> **Cobertura real de la paleta:** Las **16 páginas** del portal definen ahora en su `<head>` la configuración `tailwind.config` con la paleta institucional "Impulsa Agroideas" (incluida `chatbot.html`, migrada desde `pcm-red`/`agro-blue` y protegida con **DOMPurify** para salidas HTML). En `js/components.js` el **header** emplea temporalmente clases `blue-*` de la línea gráfica anterior (el **footer** ya usa `bg-primary`), y `js/content-loader.js` inyecta `text-blue-600`/`text-blue-400` en las grillas de fases y roles.

---

## 2. Sistema de Variables Institucionales (`css/modern-styles.css`)
Los colores clave del branding institucional han sido definidos como variables CSS raíz (`:root`) dentro de `css/modern-styles.css`, siguiendo la línea gráfica **"Impulsa Agroideas"** (Verde Principal, Verde Activo y Acento Amarillo), y extendidos en la configuración local de Tailwind en el `<head>` de cada documento:

```css
:root {
    --color-primary: #1A5336;   /* Verde Principal (Oscuro) / Solidez institucional */
    --color-secondary: #53A548; /* Verde Activo (Claro) / Botones, iconos e interactividad */
    --color-accent: #F1C40F;    /* Acento Amarillo/Dorado / Resaltado crítico y etiquetas */
    --color-bg-light: #F4F6F5;  /* Fondo secundario claro */
    --color-text-main: #333333; /* Texto de párrafos y lectura prolongada */
    --color-text-inverse: #FFFFFF;
}
```

En la configuración de Tailwind (`tailwind.config` inline en el `<head>` de las 16 páginas), estos tokens se mapean como `primary: '#1A5336'`, `secondary: '#53A548'`, `accent: '#F1C40F'` y `bglight: '#F4F6F5'`, junto con las fuentes `sans` (Inter) y `heading` (Montserrat), garantizando contraste WCAG AAA para accesibilidad web.

### Tipografía Institucional
- **Títulos y Encabezados (H1–H6):** **Montserrat** (Bold / ExtraBold), para peso e impacto institucional moderno.
- **Cuerpo de Texto y Párrafos:** **Inter** (Regular / Medium), para lectura cómoda en documentos y descripciones.
- Ambas fuentes se importan vía `@import` de Google Fonts al inicio de `css/modern-styles.css` (los `<head>` de las páginas no las referencian directamente). **Excepción actual:** `microcurso.html` no enlaza `css/modern-styles.css`, por lo que actualmente renderiza con la fuente sans-serif del sistema pese a declarar `Inter`/`Montserrat` en su `tailwind.config`.

---

## 3. Componentes Visuales y Patrones Estandarizados

### A. Glassmorphism Header & Navbar
La barra de navegación fija (`<header>`) emplea un fondo semitransparente combinado con un desenfoque de fondo (`backdrop-blur-md bg-white/80 border-b border-slate-200/80`). Al realizar scroll, el script central (`js/components.js`) intensifica la opacidad y añade sombra flotante para mantener la legibilidad sobre los banners de cabecera.

### B. Tarjetas de Contenido (Cards) y Elevación Dinámica
Los módulos de los ejes estratégicos, las tarjetas de roles y los bloques informativos utilizan radios de curvatura pronunciados (`rounded-3xl` o `rounded-[2.5rem]`) combinados con bordes finos (`border border-slate-100`). Al posicionar el cursor sobre ellos, experimentan transiciones de elevación (`hover:-translate-y-1 hover:shadow-xl transition-all duration-300`).

### C. Contenedores de Video Tutorial (Sección 5 Multimedia)
Para la presentación audiovisual en las páginas de ejes (`gestion_*.html`), se ha establecido el siguiente patrón visual obligatorio:
- **Estructura HTML (`<a>` interactivo):** El reproductor se encapsula en una etiqueta `<a>` con `target="_blank" rel="noopener noreferrer"` y clases `block relative aspect-video bg-slate-900 rounded-3xl overflow-hidden group cursor-pointer border-4 border-slate-50 shadow-lg`.
- **Overlay de Reproducción:** Capa degradada (`absolute inset-0 bg-gradient-to-br from-slate-800 to-primary flex items-center justify-center`) con un botón central animado (`w-20 h-20 bg-white/10 backdrop-blur-md rounded-full text-white group-hover:scale-110 group-hover:bg-secondary transition-all duration-500`).
- **Etiqueta HD:** Distintivo superior que resalta la calidad (`span` con clases `px-3 py-1 bg-accent/20 text-accent text-[10px] font-black rounded-full uppercase`).

### D. Pestañas y Tablas Interactivas del Repositorio (`css/repositorio.css`)
En la página `repositorio.html`, la navegación documental se divide en **4 pestañas corporativas** (`normatividad`, `conocimiento`, `innovacion`, `publicaciones`):
- **Tokens locales y acordeones:** `css/repositorio.css` vincula las variables `--primary-gob`, `--secondary-gob`, `--accent-gob` y `--bg-light` a `--color-*` de `modern-styles.css`, y estandariza transiciones de despliegue de acordeones (`max-height: 0` → `20000px` con rotación de `.chevron-icon`), tarjetas `.doc-card` y botones `.btn-download`.
- **Botones de Pestaña:** Emplean tarjetas con iconos vectoriales y cambio de fondo al activarse (`tab-link min-w-[150px] p-4 rounded-xl font-bold flex flex-col items-center gap-2`).
- **Tablas DataTables, Acordeones y Mediateca:** En producción actual, **`#tablaDirectivas` (Pestaña 1)** y **los listados dinámicos de las Pestañas 3 y 4** (`3.1` FIIP, `3.2` Informes de Evaluación, `4.1` Arquitectura, `4.2` FPP con 12 macroprocesos/346 registros y `4.3` Mediateca con 57 archivos/34 unidades) se renderizan mediante controladores JS dedicados sobre JSON reales. La Pestaña 2 conserva tablas HTML estándar con cabeceras claras (`text-[10px]` / `text-[11px] uppercase font-black text-slate-500 bg-slate-50`) y botones de acción con íconos Lucide. *(Los visores ETMC y FAR-MC también cargan `css/repositorio.css` junto a `css/modern-styles.css`).*
- **Alineamiento de `contacto.html`:** El formulario institucional y sus alertas de confirmación (conectados a Google Apps Script + Sheets + Gmail) fueron alineados desde la paleta azul heredada hacia la paleta verde institucional **Impulsa Agroideas** (`primary #1A5336`, `secondary #53A548`).

### E. Interfaz del Asistente IA (`chatbot.html` / `css/chatbot.css`)
El módulo conversacional utiliza un diseño tipo consola ejecutiva de doble panel alineado al 100% con la paleta institucional **"Impulsa Agroideas"**:
- Panel lateral izquierdo con botón **"Nueva consulta"** (`#btn-new-chat`), filtros temáticos (**11 categorías normativas** `0.` a `10.` más la vista `"Todos los Temas"`, badge `#modules-count` mostrando `"11 Módulos"`) y tarjeta de respaldo documental. Barra superior con acceso al **Modal buscable de Consultas Frecuentes** (`#btn-open-faqs` / `#faq-modal`), badge de modo en vivo (**Proxy Serverless Gemini v6 — `ejecutivo-directo-v2026.13`**), ajustes del conector Gemini, exportación y limpieza de historial.
- **Anatomía visual de burbujas en 4 bloques con calibración epistémica** (adaptada de las mejores prácticas de RofBot IA): cabecera epistémica según estado (`.bot-epistemic-header.status-success` / `status-no-data` / `status-error`), bloque **🎯 Punto Clave** (`.bot-key-point`), desarrollo HTML sanitizado con **DOMPurify** y **auto-truncado** cuando el texto plano supera `1,150` caracteres (`.response-body-wrapper.is-truncated` + `.response-fade-overlay` + botón toggle `Ver respuesta completa` / `Ver menos`), bloque **💡 Consejo Práctico** (`.bot-practical-tip`), pie de fuentes con enlace directo a página exacta (`Ver PDF (Pág. N)`) y caja condicional de **Escalamiento Humano UPP** (`.bot-escalation-box`) hacia `contacto.html`.
- **Acciones por mensaje y control de entrada:** botón flotante **"Copiar"** (`.btn-copy-bubble`) en cada respuesta del asistente con confirmación visual (`Copiado`), botón **"Intentar de nuevo"** en errores, etiqueta discreta `"Continuando tema"` en repreguntas, contador accesible `#char-counter` (`0/1000`, `aria-live="polite"`), bloqueo anti-doble envío (`isProcessing`), reconocimiento de voz (`#btn-voice`, `SpeechRecognition`) y escape de HTML en mensajes de usuario.
- **Widget Flotante Global (FAB) — [DISEÑO RESERVADO / NO INSTANCIADO]:** La hoja `css/chatbot.css` define los estilos de un botón circular flotante con resplandor (`#global-chatbot-fab`, `.fab-pulse-ring`, `.fab-tooltip`) pensado para la esquina inferior derecha de todas las páginas. **Actualmente ningún script ni página lo instancia en el DOM**; es código CSS reservado para una futura versión del portal. Si se decide activarlo, debe inyectarse desde `js/components.js` para propagarse a las 15 páginas que consumen el inyector global.

### F. Aula Virtual de Micro-Cursos (`microcurso.html`)
El entorno de aprendizaje SPA presenta un **reproductor de video embebido conectado a los 18 archivos `.mp4` reales en Google Drive** (`data/cursos.json`), una **sección de descarga de ficha PDF** (`#btnDescargarFicha`) que deriva al visor `ficha_microcurso.html`, un **panel lateral de Check de Aprendizaje (quiz interactivo)** con opciones de radio y una **barra de progreso** superior (`#progressBar`, que inicia en `w-1/4` y avanza proporcionalmente a las preguntas marcadas). El **Modal "Índice de Módulo"** en el repositorio lista los subtemas con numeración secuencial y botones duales **"Ficha"** / **"Aula"**. Esta página es la única que no consume `js/components.js`, `css/modern-styles.css` ni AOS, ya que emplea un mini-header sticky propio de navegación curricular con botón de retorno (`#backButton`).

### G. Patrones de Componentes de Fichas Técnicas y Pedagógicas (`ficha_*.html`, `guia_*.html`, `transferencia_*.html`)
Para garantizar rigurosidad técnica y uniformidad visual con los formularios impresos oficiales (Anexos 01 al 04 de la SGP-PCM y el formato pedagógico FAR-MC V2.0), los **5 visores de conocimiento** incorporan los siguientes componentes de diseño:

1. **Hero Banner Institucional:**
   - Fondo con degradado oficial: `bg-gradient-to-r from-primary to-primary/90 text-white rounded-3xl p-6 md:p-8 shadow-lg`.
   - Badges de Metadatos y Trazabilidad: Píldoras traslúcidas (`px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-bold tracking-wider`).
   - Botón de retorno al catálogo: `inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all`.

2. **Jerarquía Estructural (Secciones Romanas y Campos Arábigos):**
   - **Títulos de Sección (I, II, III...):** Bloques destacados con numeración Romana, tipografía `font-heading font-black text-primary text-xl` y barras divisorias de acento (`w-12 h-1 bg-secondary rounded-full`).
   - **Campos de Información (1, 2, 3...):** Tarjetas con fondo blanco y bordes ligeros (`bg-white rounded-2xl p-5 border border-slate-100 shadow-sm`), donde las etiquetas emplean `text-xs font-black text-slate-400 uppercase tracking-wider` y los datos adoptan `text-sm text-slate-700 leading-relaxed`.

3. **Cajas de Alerta Técnica y "Toque del Experto":**
   - **Alerta Roja (Riesgo Crítico):** `border-l-4 border-red-500 bg-red-50/70 p-4 rounded-r-2xl text-red-900 text-sm` con icono `alert-triangle`.
   - **Atajo Lícito / Tip de Eficiencia:** `border-l-4 border-secondary bg-emerald-50/70 p-4 rounded-r-2xl text-emerald-900 text-sm` con icono `zap` o `lightbulb`.
   - **Solución a Problemas (Troubleshooting):** `border-l-4 border-blue-500 bg-blue-50/70 p-4 rounded-r-2xl text-blue-900 text-sm` con icono `wrench`.

4. **Bloque de Validación y Conformidad del ETMC:**
   - Tabla de Criterios SGP-PCM con badges de estado: `px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold`.
   - Grilla de Firmas y Validación: Tarjetas con simulación de sello institucional y firma del Equipo Técnico de Mejora Continua.

5. **Botón Oficial de Impresión / PDF (`#btn-imprimir-pdf`) y Acción Secundaria FAR-MC:**
   - Estilo institucional: `inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold text-sm rounded-xl hover:bg-secondary hover:shadow-lg transition-all duration-300 shadow-sm`.
   - Acción dinámica por tipo de visor:
     - **Visores ETMC (FLA, FBP, GT-SH, TCO):** invocan el enlace de Google Drive del documento oficial vía `window.open(linkPdf, '_blank', 'noopener,noreferrer')`, con fallback a `window.print()`.
     - **Visor pedagógico FAR-MC (`ficha_microcurso.html`):** ejecuta únicamente `window.print()` con estilos `@media print` inline (que ocultan `header, footer, .no-print`), pues está diseñado para generación/impresión directa de la ficha y no consume la propiedad `"Link"` de Google Drive. Incorpora además el botón complementario `#btn-ir-aula` ("Ir al Aula Virtual (Video / Test)") que enlaza directamente a `microcurso.html`.

### H. Tabla de Normatividad Institucional (`directivas-table.js`)
- Renderiza las **43 directivas y resoluciones institucionales** contenidas en `data/normativas_agroideas.json` sobre la tabla `#tablaDirectivas` (pestaña *1. Normatividad* del repositorio).
- Columnas: `titulo` (24%), `resolucion_aprobatoria` (18%, renderizada como píldora monoespaciada `bg-slate-100 font-mono`), `fecha` convertida a ISO para ordenamiento (13%), `descripcion` (35%) y `enlace` (10%, botón `"Ver norma"` en estilo `bg-emerald-50 text-emerald-800 hover:bg-primary hover:text-white` con ícono `external-link`, no ordenable ni buscable).
- Ordenamiento cronológico **descendente** predeterminado por fecha de aprobación (`order: [[2, 'desc']]`), paginación de 10 registros (`lengthMenu` 10/15/20/30/50), layout flex personalizado en `dom`, comportamiento responsivo y **4 botones de exportación**: copiar, Excel (`.xlsx`), PDF (horizontal A4) e imprimir, excluyendo la columna de enlace (`columns: [0, 1, 2, 3]`).

---

## 4. Sistema de Iconografía y Animaciones

### A. Lucide Icons
Migrado en un 100% al estándar vectorial minimalista **Lucide Icons** (`https://unpkg.com/lucide@latest`) en las 16 páginas. Los íconos se inyectan como atributos semánticos `<i data-lucide="nombre-icono" class="w-5 h-5"></i>` y son procesados dinámicamente tras cada carga, render de DataTables o conmutación de pestaña.

### B. Animaciones al hacer Scroll (AOS)
La biblioteca **AOS** gestiona la aparición progresiva de elementos en pantalla:
- **Cobertura real:** El CSS de AOS está presente en **15 de las 16 páginas** (todas excepto `microcurso.html`), y el **script AOS JS se carga en 14 páginas** (`chatbot.html` incluye únicamente el CSS; `microcurso.html` no incluye ni CSS ni JS). El inyector global (`js/components.js`) protege la inicialización con `typeof AOS !== 'undefined'` para evitar errores.
- **Configuración global (`js/components.js`):** `{ duration: 800, once: true, offset: 100 }` (sin propiedad `easing` sobreescrita; utiliza el valor por defecto de AOS). *Nota:* `repositorio.html` incluye además una segunda llamada inline `AOS.init({ duration: 800, once: true, offset: 50 })`.
- Efectos recomendados según contexto:
  - `data-aos="fade-up"`: Para tarjetas, tablas y bloques de sección principal.
  - `data-aos="fade-right"`: Para títulos de cabecera y banners laterales.
  - `data-aos="zoom-in"`: Para modales, íconos de hitos y contenedores multimedia.

---

## 5. Directrices de Diseño Responsivo (Mobile-First)

El portal está optimizado para funcionar sin degradación visual desde smartphones (320px) hasta monitores Ultra-Wide (4K):
- **Escritorio (`lg:` y `xl:`):** Grids de 2 a 3 columnas (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`), menú superior horizontal persistente y tablas con despliegue horizontal extendido.
- **Tablets y Móviles (`< md`):** Colapso automático de grillas a 1 sola columna vertical (`grid-cols-1`), menú superior reemplazado por botón hamburguesa con cajón retráctil, y contenedores de tablas con desbordamiento horizontal controlado (`overflow-x-auto`) para permitir desplazamiento táctil sin romper el contenedor padre.

> [!TIP]
> **Regla para Agentes IA:** Al generar nuevos botones de llamada a la acción principal (CTA), utiliza invariablemente el patrón institucional de Tailwind: `inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold shadow-md hover:bg-secondary hover:shadow-lg hover:scale-[1.02] transition-all duration-300`.

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
