# Manual de Despliegue y Mantenimiento - Portal Web AGROIDEAS

## Requisitos de Ejecución y Filosofía Arquitectónica
El Portal Web de Modernización de la Gestión Pública de AGROIDEAS es una plataforma **Estática de Alta Disponibilidad (Serverless Ready & Backend-Less)**. Ha sido diseñada expresamente para no requerir motores de bases de datos relacionales (MySQL, PostgreSQL, Oracle) ni servidores de lenguajes de backend tradicionales (PHP, Java/Tomcat, Python, ASP.NET) para su funcionamiento principal.

### Dependencias Externas (Inyectadas vía CDN en el `<head>`, CSS o al final del `<body>`):
- **Tailwind CSS (`https://cdn.tailwindcss.com`):** Para estilización rápida y diseño responsivo en las 16 páginas.
- **Google Fonts (`Inter` y `Montserrat`):** Importadas vía `@import` desde `css/modern-styles.css` (15 de 16 páginas; `microcurso.html` no enlaza dicha hoja).
- **Lucide Icons (`https://unpkg.com/lucide@latest`):** Para iconografía vectorial institucional en las 16 páginas.
- **AOS Library (`https://unpkg.com/aos@2.3.1/dist/...`):** CSS en 15 páginas (todas menos `microcurso.html`) y JS en 14 páginas (todas menos `microcurso.html` y `chatbot.html`).
- **jQuery & DataTables (`code.jquery.com`, `cdn.datatables.net`, `cdnjs.cloudflare.com`):** Cargados únicamente en `repositorio.html` (incluye Buttons, Responsive, JSZip y pdfMake/vfs_fonts para exportación).
- **Activos gráficos externos (entornos con proxy/firewall):** `repositorio.html` (miniaturas de los 6 micro-cursos) y `estructura_organica.html` consumen imágenes desde `images.unsplash.com`; `doc_gestion.html` y `estructura_organica.html` emplean una textura de fondo desde `www.transparenttextures.com`.

---

## 1. Despliegue en Entorno de Desarrollo (Local o Pruebas)

Para previsualizar el sitio web en una computadora de trabajo, realizar modificaciones estéticas o auditar el contenido:

1. **Clonado del Repositorio:** Clona el código fuente desde el repositorio institucional Git (o extrae el archivo `.zip` con el directorio raíz `portal_modernizacion-main`).
2. **Conectividad a Internet:** Asegúrate de tener conexión activa a internet, ya que las bibliotecas de diseño e íconos se cargan en tiempo real desde los CDNs oficiales.
3. **Ejecución Local:** 
   - Puedes hacer doble clic en el archivo **`index.html`** para abrirlo directamente en el navegador (Chrome, Edge o Firefox).
   - *Recomendado para desarrolladores:* Utiliza la extensión **Live Server** de Visual Studio Code o el servidor integrado de Python (`python -m http.server 8000`) para simular peticiones HTTP reales y evitar bloqueos por protocolos locales de seguridad CORS (`file://`) al cargar los archivos JSON.
4. **Cero Compilación:** El portal no requiere ejecutar comandos de compilación como `npm install`, `npm run build` o `webpack`. El código fuente en HTML, JS y CSS es el mismo que se despliega en producción.

---

## 2. Despliegue en Servidores de Producción (Web / Intranet)

Debido a su diseño modular estático, el portal puede publicarse de forma inmediata sobre cualquier servidor web moderno o portal corporativo existente:

### A. Hosting Tradicional o Servidores Institucionales (Apache / Nginx / IIS)
- **Apache / cPanel / Plesk:** Copia el contenido completo de la carpeta raíz (las 16 páginas `.html`, carpetas `/css`, `/js`, `/data`, `/images` y, si deseas habilitar los enlaces locales `pdf_path` del Asistente IA, la carpeta `MARCO NORMATIVO SAMGP 2026/`) directamente en el directorio público (`public_html` o `www`).
- **Microsoft IIS (Windows Server On-Premise):** Crea un nuevo sitio web en el Administrador de IIS apuntando al directorio físico del proyecto. Asegúrate de verificar en los Tipos MIME (*MIME Types*) que la extensión `.json` esté configurada como `application/json` para permitir la lectura correcta de los **53 archivos JSON** (`41` en `/data/` + `12` en `/data/skills/`).
- **Nginx:** Define el `root` del server block apuntando a la carpeta del proyecto e incluye el manejo de índices (`index index.html;`).

### B. Plataformas Cloud Modernas (GitHub Pages / Vercel / Netlify / Azure Static Web Apps)
- Sube o conecta la rama `main` del repositorio de Git. La plataforma detectará el `index.html` automáticamente y publicará el portal en segundos sobre una red de distribución global (CDN) con certificados SSL/HTTPS automáticos.

---

## 3. Protocolos Oficiales de Mantenimiento y Actualización de Contenido

> [!IMPORTANT]
> **Regla de Oro del Mantenimiento:** Los archivos HTML (`*.html`) se consideran **plantillas estructurales**. Para modificar textos, videos explicativos, directivas de tabla o la lógica del menú, **NO edites manualmente cada página HTML por separado**. Utiliza los puntos centralizados que se detallan a continuación.

### A. Modificación de la Navegación Global y Créditos (`js/components.js`)
Si la Unidad de Planeamiento y Presupuesto (UPP) requiere añadir un nuevo enlace al menú superior, renombrar un eje estratégico o actualizar el número de contacto en el pie de página:
1. Abre el archivo **`js/components.js`** en tu editor de código.
2. El archivo define un objeto literal `components` con dos propiedades principales de markup HTML: `components.header` (barra de navegación y menú móvil) y `components.footer` (créditos y accesos rápidos). La inyección se realiza en el evento `DOMContentLoaded` reemplazando los elementos `<header>` y `<footer>` vacíos vía `outerHTML`.
3. Para cambiar el encabezado o menú superior, modifica la cadena HTML de `components.header`.
4. Para cambiar los créditos institucionales o enlaces rápidos del pie de página, modifica el bloque `components.footer`.
5. Al guardar el archivo en el servidor, el cambio se replicará al instante y de manera homogénea en las **15 páginas del portal** que consumen el inyector (todas excepto `microcurso.html`, que usa un mini-header propio).

### B. Actualización de Secciones y Videos Tutoriales (`data/content.json`)
Para cambiar el texto de un eje de gestión, agregar un paso en una fase, o reemplazar la URL del video tutorial de un eje:
1. Abre el archivo **`data/content.json`**.
2. Localiza el objeto correspondiente dentro de `"sections"` (`"gestion-conocimiento"`, `"gestion-procesos"`, `"gestion-calidad"` o `"innovacion-publica"` — los 4 ejes ya tienen sus enlaces de Google Drive declarados).
3. Para modificar el enlace del video de Google Drive en cualquiera de los ejes (Sección 5), ubica las claves:
   ```json
   "video_url": "https://drive.google.com/file/d/1nGhc-Aos3I6JXX2WGfRUqsDQZAe6v-k_/view?usp=sharing",
   "video_title": "Tutorial: Gestión por Procesos"
   ```
4. Reemplaza el enlace `"video_url"` por el nuevo link compartible de Google Drive y actualiza también el atributo `href` en el HTML del eje para mantener consistencia sin JS. Al cargar la página, `js/content-loader.js` sobreescribe dinámicamente `#definition`, `#purpose`, `#phases`, `#roles` y `#multimedia` con el contenido de `data/content.json` (nota: el video institucional de `index.html` reside directamente en el HTML y no en `content.json`).

### C. Gestión del Repositorio Institucional (`repositorio.html`)
La página del repositorio cuenta con **4 Pestañas / Ejes Documentales**:
1. `normatividad` (Normatividad y Directivas) → Acordeón 1.1 con enlaces estáticos (gob.pe + plantilla Word en Google Docs) y Acordeón 1.2 (`#tablaDirectivas`), único DataTable activo en producción, gestionado por `js/directivas-table.js` sobre `data/normativas_agroideas.json` (ver sección G).
2. `conocimiento` (Gestión del Conocimiento) → 5 sub-acordeones con registros ETMC (filas HTML enlazadas a los visores) y la cuadrícula de 6 micro-cursos.
3. `innovacion` (Innovación Pública) → 2 acordeones **dinámicos** alimentados desde JSON y Google Drive: **3.1** Portafolio FIIP (`data/portafolio_innovacion.json` + `js/portafolio-innovacion.js`, `13` iniciativas `IN0001`–`IN0013` + Anexo 5 Google Sheets) y **3.2** Informes de Evaluación FIIP (`data/evaluaciones_innovacion.json` + `js/evaluaciones-innovacion.js`, `3` documentos oficiales).
4. `publicaciones` (Publicaciones y Procesos) → 3 acordeones **dinámicos** alimentados desde JSON y Google Drive: **4.1** Arquitectura de Procesos (`data/arquitectura_procesos.json` + `js/arquitectura-procesos.js`, Mapa Nivel 0 + `RDE-000050-2026-DE`), **4.2** Fichas de Procesos y Procedimientos — FPP (`data/fichas_procesos_procedimientos.json` + `js/documentos-operativos.js`, `12` macroprocesos / `346` registros / `321` F. Proceso / `222` F. Procedimiento) y **4.3** Mediateca de Modernización (`data/mediateca_modernizacion.json` + `js/mediateca-modernizacion.js`, `57` archivos / `34` unidades).

> [!NOTE]
> **Nota sobre `data/content.json`:** `js/content-loader.js` sigue siendo el origen activo para los **4 ejes de gestión (`gestion_*.html`)**. Los subárboles `repository.innovacion_tablas`, `repository.publicaciones_upp`, `repository.directivas` y `documents` de `content.json` quedan como legado no consumido tras la migración de las pestañas 1, 3 y 4 a sus propios JSON especializados.

### D. Actualización del Corpus y Skills del Asistente IA (`v2026.13` + Proxy v6)
El Chatbot SAMGP (`chatbot.html`) utiliza **11 Macro-Skills Progresivas (`0.` a `10.`)** compiladas desde `MARCO NORMATIVO SAMGP 2026/` (`95` PDFs en disco / `94` únicos SHA-256 → `2,315` nodos: `56` curados + `2,259` extraídos literales):
1. Agrega, reemplaza o retira PDFs en `MARCO NORMATIVO SAMGP 2026/`.
2. Ejecuta el compilador local (en `tools/`, excluido de Git por `.gitignore`):
   ```powershell
   uv run --with pymupdf python tools/build_samgp_skills.py
   ```
   Esto regenera `data/skills/index_router.json` (`20.1 KB`), las `11` Skills `data/skills/skill_00..10_*.json` (`6.04 MB`) y `data/chatbot_knowledge.json` (`56` nodos curados con `question_patterns` `5W+2H`).
3. **Sincronización de versión de caché:** Al publicar cambios del corpus, incrementa simultáneamente `VERSION` en `tools/build_samgp_skills.py` y `CURRENT_VERSION` / `ROUTER_CACHE_KEY` en `js/chatbot-engine.js` (actualmente **`2026.13`**).
4. **Proxy Serverless Seguro v6 (Google Apps Script):** La clave `GEMINI_API_KEY` reside únicamente en `PropertiesService` del servidor Apps Script (`tools/google_apps_script_gemini_proxy.gs`), nunca en Git ni en el navegador. El perfil activo es `ejecutivo-directo-v2026.13` con cascada `gemini-3.5-flash-lite` → `gemini-flash-latest` → `gemini-2.5-flash` (véase [`10_Proxy_Serverless_Gemini_Chatbot.md`](./10_Proxy_Serverless_Gemini_Chatbot.md)).

### E. Actualización de los Micro-Cursos (`data/cursos.json`)
El Aula Virtual (`microcurso.html`) es una plantilla SPA única; **no se crean páginas HTML por curso**:
1. Abre el archivo **`data/cursos.json`**.
2. Localiza el módulo a modificar dentro del arreglo `"modulos"` (**6 módulos**: `modulo1` Inducción en Modernización, `modulo2` Gestión por Procesos, `modulo3` Gestión del Conocimiento, `modulo4` Innovación, `modulo5` Herramientas de IA, `modulo6` Calidad de los Servicios), cada uno con su arreglo `"subtemas"` (**3 subtemas por módulo: 18 en total**, con IDs `M1.x`, `A.x`, `B.x`, `C.x`, `E.x`, `D.x` según el eje).
3. Actualiza los campos `titulo`, `descripcion`, `video_url`, `pdf_url` o el arreglo `preguntas` (actualmente **27 preguntas** en total, 1 a 2 por subtema, con 3 `opciones` y `respuestaCorrecta`). *Estado actual:* los **18 videos `.mp4`** ya apuntan a enlaces reales en Google Drive y se reproducen embebidos en `microcurso.html`.
4. Al guardar, `js/microcurso.js` y `js/microcurso-modal.js` reflejarán los cambios automáticamente en el modal del repositorio y en el Aula Virtual.
5. **Ficha pedagógica asociada (FAR-MC):** Cada subtema dispone de una ficha `data/far-mc-{modulo}-{sub}.json` (18 archivos) que se abre con el botón **"Ficha"** del modal (`ficha_microcurso.html?id=...`) y desde `#btnDescargarFicha` en el aula. La correspondencia módulo/subtema → archivo se calcula en la función `resolverFarMcId()`, **replicada en ambos archivos** (`js/microcurso-modal.js` y `js/microcurso.js`). Si agregas un subtema nuevo, crea su ficha FAR-MC validándola contra **`data/far-mc-v2.json`** (JSON Schema draft-07; nota: las fichas existentes declaran `"$schema": "./schemas/far-mc-v2.json"`, carpeta que no existe en disco) y actualiza `resolverFarMcId()` en ambos scripts si el nuevo ID no sigue el patrón automático.

### F. Mantenimiento y Registro de Nuevos Instrumentos ETMC (FLA, FBP, GT-SH, TCO)
Los 4 instrumentos del Equipo Técnico de Mejora Continua operan como visores dinámicos desacoplados (`ficha_*.html`, `guia_*.html`, `transferencia_*.html`). Para registrar un nuevo caso o actualizar uno existente:
1. **Crear o editar el archivo JSON en `/data`:**
   - Para Lecciones Aprendidas: `data/simulacion-registro-fla-{numero}.json`.
   - Para Buenas Prácticas: `data/simulacion-registro-fbp-{numero}.json`.
   - Para Guías Técnicas: `data/simulacion-registro-GT-SH-{numero}.json`.
   - Para Actas de Transferencia: `data/Formato-registro-TCO-{numero}.json`.
   - **Estructura raíz recomendada:** Todos los 13 archivos actuales utilizan un arreglo de 1 elemento (`[ { ... } ]`). Mantén este formato especialmente en **GT-SH**, ya que `js/detalle_guia_tecnica.js` accede directamente a `dataArray[0]` (los otros 3 controladores ETMC aceptan tanto objeto como arreglo).
2. **Incorporar el enlace oficial a Google Drive:**
   Asegúrate de incluir la propiedad `"Link"` en la raíz del objeto JSON y dentro del bloque de metadatos con el enlace compartible del PDF oficial en Google Drive:
   ```json
   "Link": "https://drive.google.com/file/d/.../view?usp=sharing"
   ```
   Esto habilita que el botón oficial `#btn-imprimir-pdf` abra directamente el documento PDF oficial en una nueva pestaña.
3. **Vincular en el Acordeón del Repositorio (`repositorio.html`):**
   Abre `repositorio.html` y en el sub-acordeón correspondiente de la Pestaña *2. Gestión del Conocimiento*, agrega una fila en la tabla enlazando al visor correspondiente con el parámetro del ID:
   - `<a href="ficha_leccion_aprendida.html?id=simulacion-registro-fla-1-4">...</a>`
   - `<a href="ficha_buena_practica.html?id=simulacion-registro-fbp-2-4">...</a>`
   - `<a href="guia_tecnica_saber_hacer.html?id=simulacion-registro-GT-SH-3-4">...</a>`
   - `<a href="transferencia_conocimiento_organizacional.html?id=Formato-registro-TCO-4-4">...</a>`

> [!CAUTION]
> **Nombres de archivo y saneamiento pendiente en muestras ETMC:** El parámetro `?id=` debe coincidir **exactamente** con el nombre del archivo JSON (sin la extensión `.json`). En los datos de simulación actuales persisten los siguientes pendientes de depuración: (a) la fila `BP-003` enlaza a `simulacion-registro-fbp-2-3..json` (archivo duplicado con doble punto); (b) `fbp-2-2` y `GT-SH-3-2`/`3-3` repiten el código interno del primer caso en su JSON; (c) `Formato-registro-TCO-4-3.json` declara el código `EC-UPDC-003-2026` mientras `repositorio.html` muestra `[EC-UPP-003-2026]`; y (d) `simulacion-registro-fla-1-2.json` contiene un texto cruzado en `ProcedimientoSolucion`. Evita replicar estas anomalías al cargar registros reales.

### G. Mantenimiento del Catálogo de Normativas Institucionales (`data/normativas_agroideas.json`)
La tabla de directivas y normas institucionales de la Pestaña *1. Normatividad* (`#tablaDirectivas`) se gestiona a través de `data/normativas_agroideas.json`, un **arreglo plano de 43 registros**:
1. Abre el archivo **`data/normativas_agroideas.json`**.
2. Agrega una nueva entrada en el arreglo principal respetando los **campos reales del esquema**:
   ```json
   {
       "titulo": "Administración y control del Fondo de Caja Chica (Versión 2025)",
       "resolucion_aprobatoria": "RESOLUCIÓN DE DIRECTORIO N° 019-2025-AGROIDEAS",
       "enlace": "https://www.gob.pe/institucion/agroideas/normas-legales/...",
       "fecha": "13 de julio de 2025",
       "descripcion": "Establece los lineamientos para la correcta administración del fondo."
   }
   ```
   - **`fecha`:** Se registra en **texto en español** (ej. `"13 de julio de 2025"`, tolerando las variantes `setiembre`/`septiembre`); el motor `directivas-table.js` la convierte internamente a ISO para el ordenamiento cronológico descendente.
   - **`enlace`:** URL del documento oficial publicado en los portales del Estado (`gob.pe`).
3. El script **`js/directivas-table.js`** procesará la entrada en el DataTables correspondiente, aplicando ordenamiento cronológico descendente y generando el botón de acceso "Ver norma".

> [!WARNING]
> **No uses campos heredados y revisa calidad de datos:** Los campos `numero`, `nombre`, `anio`, `fecha_aprobacion`, `categoria` y `enlace_drive` **no existen** en el esquema actual del archivo. El loader no los reconoce y la fila quedaría vacía o generaría errores de visualización. Asimismo, en una próxima curación del catálogo conviene depurar dos inconsistencias detectadas en los 43 registros actuales: un registro duplicado de la RDE N.° 018-2021-MIDAGRI-PCC (#26 con fecha errónea de 2020) y la RDE N.° D000163-2025 (#30 con fecha y descripción copiadas de una directiva de 2020).

### H. Gestión de `.gitignore` y Despliegue de Scripts Google Apps Script
- **Exclusiones obligatorias (`.gitignore`):** `.agents/` (skills de desarrollo), `tools/` (compilador Python y fuentes `.gs` locales), `.Test_Chatbot/` (material de análisis comparativo), `node_modules/`, `.env` y temporales de sistema operativo **no se suben a GitHub**.
- **Actualización de Web Apps en Apps Script (`contacto.gs` y `gemini_proxy.gs`):** Al editar cualquiera de los dos scripts en la nube, usa siempre **Implementar → Gestionar implementaciones → Editar (lápiz) → Versión: `Versión nueva` → Implementar** para conservar exactamente la misma URL `/exec` consumida por `js/contacto-form.js` y `js/chatbot-engine.js`.

---

## 4. Solución de Problemas Frecuentes (Troubleshooting)

- **El menú, el footer o los datos JSON no cargan en Chrome al abrir directamente los archivos (`file:///`):**  
  *Causa:* Las políticas de seguridad del navegador bloquean peticiones asíncronas `fetch()` cuando se usa el protocolo local `file://`.  
  *Solución:* Abre el portal utilizando un servidor web local (extensión Live Server de VS Code o ejecutando en terminal `python -m http.server 8000`).
- **Los archivos JSON no cargan en un servidor Windows IIS:**  
  *Causa:* Falta de registro del tipo MIME en IIS para la extensión `.json`.  
  *Solución:* En el Administrador de IIS, selecciona el sitio, ingresa a "Tipos MIME" (*MIME Types*) y añade la extensión `.json` con el tipo de contenido `application/json`.
- **Los cambios en `data/content.json` (`publicaciones_upp`, `innovacion_tablas` o `documents`) no aparecen en el Repositorio ni en `doc_gestion.html`:**  
  *Causa:* En el estado actual del HTML, `repositorio.html` no contiene los selectores `#repoTable` ni `[data-innov-table]` (las pestañas 3 y 4 son estáticas), y `doc_gestion.html` no carga `js/content-loader.js`.  
  *Solución:* Edita el HTML estático correspondiente o reconecta los selectores en la plantilla HTML para que `content-loader.js` vuelva a renderizarlos dinámicamente.
- **Error al abrir un visor ETMC (pantalla en blanco o datos no encontrados):**  
  *Causa:* El parámetro `?id={nombre}` en la URL no coincide con el nombre exacto del archivo `.json` en la carpeta `data/`, el JSON contiene errores de sintaxis, o (en el caso de `guia_tecnica_saber_hacer.html`) el JSON raíz es un objeto plano en lugar de un arreglo `[ { ... } ]`.  
  *Solución:* Comprueba el nombre exacto en `data/`, valida la sintaxis JSON y mantén la estructura de arreglo de 1 elemento para los instrumentos ETMC.
- **Rendimiento de las tablas DataTables en navegadores antiguos:**  
  *Solución:* Mantener la paginación habilitada (`pageLength: 10` o `25`) para evitar sobrecargar el DOM con renderizado masivo innecesario.

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
