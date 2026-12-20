# Plan de Implementación: Integración de Videos de Micro-Cursos (Módulos 1 al 6)

> **Alcance:** Emparejar los **18 videos `.mp4`** alojados en Google Drive con sus respectivos módulos y secciones en el Portal de Modernización AGROIDEAS, y habilitar la reproducción real embebida en el área de visualización de [microcurso.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/microcurso.html).  
> **Tipo de Proyecto:** WEB (Estático HTML5 + Tailwind CSS + Vanilla JS + JSON).

---

## 1. Diagnóstico y Hallazgos de la Revisión del Proyecto

Tras auditar los archivos HTML, JavaScript y JSON del repositorio, se determinaron **4 hallazgos críticos**:

1. **Fuente única de verdad de los videos (`data/cursos.json`):**
   - El archivo [cursos.json](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/data/cursos.json) contiene exactamente los **6 módulos** (`modulo1` a `modulo6`) con **3 subtemas** cada uno (**18 subtemas** en total), y actualmente todos tienen el enlace de marcador de posición `https://www.youtube.com/embed/dQw4w9WgXcQ` en el campo `video_url`.
   - Los 18 archivos de fichas `data/far-mc-*.json` **no deben modificarse**: su esquema oficial [far-mc-v2.json](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/data/far-mc-v2.json) fija `"additionalProperties": false` y no incluye campo de video; además, [ficha_microcurso.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/ficha_microcurso.html) ya enlaza directamente hacia `microcurso.html?modulo=...&subtema=...` mediante [detalle_far_mc.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/detalle_far_mc.js).
   - El archivo [content.json](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/data/content.json) pertenece únicamente a los 4 ejes generales (`gestion-conocimiento`, `gestion-procesos`, `gestion-calidad`, `innovacion-publica`) y **no** se ve afectado.

2. **Reproductor `<iframe>` actualmente deshabilitado (maqueta):**
   - En [microcurso.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/microcurso.html#L55-L67), la etiqueta `<iframe id="courseVideo">` está **comentada** y en su lugar se muestra un contenedor estático con el texto *"Área de visualización del video (Google Vids / YouTube)"*.
   - En [microcurso.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/microcurso.js#L32), el script solo imprime `subtema.video_url` como texto plano en `#videoUrlPreview` sin inyectarlo en ningún reproductor.

3. **Incompatibilidad directa de enlaces `/view?usp=sharing` en `<iframe>`:**
   - Google Drive bloquea la incrustación directa de URLs terminadas en `/view?usp=sharing` dentro de un `<iframe>` (cabecera `X-Frame-Options: SAMEORIGIN`).
   - Para reproducir archivos `.mp4` de Google Drive embebidos en el Aula Virtual, la URL de incrustación debe usar el formato oficial:
     `https://drive.google.com/file/d/{FILE_ID}/preview`
   - Como buena práctica de resiliencia (en caso de bloqueos de cookies de terceros en redes corporativas), se recomienda ofrecer además un acceso secundario **"Abrir video en Google Drive"** apuntando a `/view?usp=sharing`.

4. **Validación de unicidad e integridad de los 18 enlaces recibidos:**
   - Los **18 identificadores** de Google Drive proporcionados son **100% únicos** (sin duplicados) y presentan una correspondencia exacta 1 a 1 con los 6 módulos y 18 subtemas de `data/cursos.json`.

> [!IMPORTANT]
> **Requisito previo en Google Drive (permisos de acceso):** Para que cualquier servidor público de AGROIDEAS (Sede Central y 25 Unidades Regionales) pueda visualizar los videos sin pantallas de *"Solicitar acceso"*, los 18 archivos `.mp4` (o la carpeta contenedora `Files_Videos_MC` en Google Drive) deben estar compartidos con el permiso **"Cualquier persona con el enlace — Lector"**.

---

## 2. Matriz Completa de Emparejamiento (6 Módulos × 3 Secciones = 18 Videos)

| Módulo (`id`) | Subtema (`id`) | Título de Sección en `cursos.json` | Título del Video `.mp4` | Google Drive File ID | URL de Incrustación (`/preview`) |
|---|---|---|---|---|---|
| `modulo1` | `M1.1` | Finalidad y Principios de la Ley Marco de Modernización | De los Trámites a los Resultados | `1J_wL9bdjgYlF3HjQA1pRcUyWAYKgr2jN` | `https://drive.google.com/file/d/1J_wL9bdjgYlF3HjQA1pRcUyWAYKgr2jN/preview` |
| `modulo1` | `M1.2` | La Política Nacional de Modernización de la Gestión Pública (PNMGP al 2030) | La Cadena de Valor Público en el Campo | `1fu-jrzuSboIhDUx0stWxdCeXefCWolXP` | `https://drive.google.com/file/d/1fu-jrzuSboIhDUx0stWxdCeXefCWolXP/preview` |
| `modulo1` | `M1.3` | El Sistema Administrativo de Modernización (SAMGP) en AGROIDEAS | Gobernanza Interna y el Rol del ETMC en AGROIDEAS | `1IWK0XSYOTX2x4a74JnVWj9HoHvnLcLKD` | `https://drive.google.com/file/d/1IWK0XSYOTX2x4a74JnVWj9HoHvnLcLKD/preview` |
| `modulo2` | `A.1` | Conceptos Fundamentales y el Ciclo de la Gestión por Procesos | Rompiendo Islas: El Ciclo de Gestión por Procesos | `1vF4J_epjbtOPG8t_Dv47vU8nIWixj33v` | `https://drive.google.com/file/d/1vF4J_epjbtOPG8t_Dv47vU8nIWixj33v/preview` |
| `modulo2` | `A.2` | Interpretación del Mapa de Procesos Nivel 0 de AGROIDEAS | El Mapa de Procesos Nivel 0 — Tu Brújula en AGROIDEAS | `13k4JjtfMmk6vNhFeefNl92X3qkSRflKX` | `https://drive.google.com/file/d/13k4JjtfMmk6vNhFeefNl92X3qkSRflKX/preview` |
| `modulo2` | `A.3` | Metodología para el Llenado de la Ficha de Producto y Proceso (FPP) | Tutorial Práctico — Registro de la Ficha de Producto y Proceso (FPP) | `1yKuCirEN7jr5Vnzn6F8_YCJUNZ5xSVxt` | `https://drive.google.com/file/d/1yKuCirEN7jr5Vnzn6F8_YCJUNZ5xSVxt/preview` |
| `modulo3` | `B.1` | Introducción a la GC y la Técnica 5W+2H | De la Experiencia Individual a la Memoria de AGROIDEAS | `1-FWPyAX3gavdxJeDfWB8W7QF0mALBssM` | `https://drive.google.com/file/d/1-FWPyAX3gavdxJeDfWB8W7QF0mALBssM/preview` |
| `modulo3` | `B.2` | Cultura de Mejora: Las Fichas de Lecciones Aprendidas | Tutorial Práctico — Fichas de Lecciones Aprendidas (FLA) | `1UVlPMNxqKZqnNfWnsXxpI1O67ygIZQ9b` | `https://drive.google.com/file/d/1UVlPMNxqKZqnNfWnsXxpI1O67ygIZQ9b/preview` |
| `modulo3` | `B.3` | Protección de la Memoria: El Offboarding | Protección de la Memoria — Entrega de Cargo y Offboarding | `1mN1rZcJGYRZpqPWMZYpdfZkzKGTBafAh` | `https://drive.google.com/file/d/1mN1rZcJGYRZpqPWMZYpdfZkzKGTBafAh/preview` |
| `modulo4` | `C.1` | Formulación de la Ficha FIIP | Formulación de la Ficha FIIP (Anexo 1) | `1w-HGHfnOwPKJk1tsPFmjzLFMJaGjiLA_` | `https://drive.google.com/file/d/1w-HGHfnOwPKJk1tsPFmjzLFMJaGjiLA_/preview` |
| `modulo4` | `C.2` | El Modelo Doble Diamante Aplicado a AGROIDEAS | El Modelo Doble Diamante Aplicado a AGROIDEAS | `1c9c0lLOXTv-Fx563L8i_Zj_G_rJVwkQs` | `https://drive.google.com/file/d/1c9c0lLOXTv-Fx563L8i_Zj_G_rJVwkQs/preview` |
| `modulo4` | `C.3` | Diseño de PMV en Espacios Seguros | Diseño de PMV en Espacios Seguros | `10Ol67pVnIwab5fp1iJaj5VlwDliPM8qs` | `https://drive.google.com/file/d/10Ol67pVnIwab5fp1iJaj5VlwDliPM8qs/preview` |
| `modulo5` | `E.1` | Fundamentos de IA y 'Grounding' Normativo | Fundamentos de IA y Grounding Normativo en AGROIDEAS | `1xqlzHwV8Ezcm_wQr6Isj5H1OE-ihfhP2` | `https://drive.google.com/file/d/1xqlzHwV8Ezcm_wQr6Isj5H1OE-ihfhP2/preview` |
| `modulo5` | `E.2` | Asistencia Inteligente y Prompting | Asistencia Inteligente y Prompting Estructurado R-T-C-F | `1cp3aFsad9684xWHYn9zNbAm3YrwiFOLi` | `https://drive.google.com/file/d/1cp3aFsad9684xWHYn9zNbAm3YrwiFOLi/preview` |
| `modulo5` | `E.3` | Prototipado Agéntico y Automatización | Prototipado Agéntico y Ecosistema SIPA en AGROIDEAS | `1rWyAHhTHqJPX36VYWP8h4_ZjdoMwNSt2` | `https://drive.google.com/file/d/1rWyAHhTHqJPX36VYWP8h4_ZjdoMwNSt2/preview` |
| `modulo6` | `D.1` | Criterios de Verificación de Campo para Elegibilidad | Criterios de Verificación de Campo para Elegibilidad | `1w5elIOwfM3XkEsSWn0ZmMKyXuqz5dVdJ` | `https://drive.google.com/file/d/1w5elIOwfM3XkEsSWn0ZmMKyXuqz5dVdJ/preview` |
| `modulo6` | `D.2` | Herramientas Tecnológicas y Seguridad de Información | Herramientas Tecnológicas y Seguridad de la Información | `11b1sBM9t_TkrY1Pp24ZBPox-HVH9CL2C` | `https://drive.google.com/file/d/11b1sBM9t_TkrY1Pp24ZBPox-HVH9CL2C/preview` |
| `modulo6` | `D.3` | Estándares de Calidad y Medición de Satisfacción Ciudadana | Indicadores de Calidad y Satisfacción Ciudadana (CSAT) | `1psdaA1DuINHrXZOzJaynbzK1Syb0Z2eZ` | `https://drive.google.com/file/d/1psdaA1DuINHrXZOzJaynbzK1Syb0Z2eZ/preview` |

---

## 3. Cambios Propuestos por Archivo

### 3.1 Capa de Datos — `data/cursos.json`
- **[MODIFY]** [cursos.json](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/data/cursos.json)
  - Reemplazar las 18 ocurrencias de `"video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ"` por el enlace de Google Drive correspondiente en formato de incrustación (`https://drive.google.com/file/d/{FILE_ID}/preview`).
  - Agregar el campo `"video_titulo"` en cada uno de los 18 subtemas con la denominación oficial de la cápsula de video (para accesibilidad `title` del `<iframe>` y barra informativa del reproductor).
  - Mantener intactos todos los `id`, `titulo`, `descripcion`, `pdf_url` y `preguntas` existentes para no alterar la navegación ni las fichas FAR-MC vinculadas.

### 3.2 Capa de Vista (Aula Virtual) — `microcurso.html`
- **[MODIFY]** [microcurso.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/microcurso.html)
  - Reemplazar la maqueta estática del contenedor de video por:
    1. Un indicador limpio de carga (`#videoLoadingState`) visible únicamente mientras el reproductor termina de cargar.
    2. El `<iframe id="courseVideo">` activo (`w-full h-full absolute inset-0 border-0`, `allow="autoplay; fullscreen; picture-in-picture"`, `allowfullscreen`, `referrerpolicy="strict-origin-when-cross-origin"`).
    3. Una barra informativa compacta debajo del reproductor (dentro de la misma tarjeta visual, usando la paleta institucional verde `#1A5336` / `#53A548` y pizarra `slate`, sin colores violeta/morado) que muestre el nombre del video (`#videoTitleLabel`) y un botón secundario **"Abrir video en Google Drive"** (`#btnAbrirVideoExterno`, `target="_blank" rel="noopener noreferrer"`).

### 3.3 Capa de Controlador — `js/microcurso.js`
- **[MODIFY]** [microcurso.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/microcurso.js)
  - Incorporar dos funciones utilitarias puras y reutilizables:
    - `resolveEmbedVideoUrl(rawUrl)`: detecta cualquier enlace de Google Drive (`/file/d/{ID}/view...`, `/file/d/{ID}/preview`, `?id={ID}`) y lo normaliza siempre a `https://drive.google.com/file/d/{ID}/preview`; si en el futuro se usa YouTube o Google Vids, preserva su URL de incrustación sin romper compatibilidad.
    - `resolveExternalVideoUrl(rawUrl)`: deriva el enlace de apertura externa `https://drive.google.com/file/d/{ID}/view?usp=sharing` para el botón de respaldo.
  - Conectar el `<iframe>` (`#courseVideo`): asignar `src`, `title`, ocultar `#videoLoadingState` al dispararse el evento `load`, y mostrar un estado de aviso controlado si `subtema.video_url` estuviera vacío o inválido.
  - Actualizar `#videoTitleLabel` y `#btnAbrirVideoExterno` dinámicamente según el subtema activo.

---

## 4. Estrategia de Verificación (Phase X)

1. **Validación estructural automatizada de `data/cursos.json`:**
   - Parseo estricto JSON (cero errores de sintaxis).
   - Verificación de que existan exactamente `6` módulos, `18` subtemas, `0` ocurrencias restantes de `dQw4w9WgXcQ`, `18` URLs con formato válido `https://drive.google.com/file/d/{ID}/preview` y `18` File IDs únicos sin duplicados.
2. **Prueba unitaria de resolución de URLs (`js/microcurso.js`):**
   - Comprobar mediante ejecución en Node.js que `resolveEmbedVideoUrl` y `resolveExternalVideoUrl` resuelven correctamente los 18 registros y soportan tanto `/view?usp=sharing` como `/preview`.
3. **Verificación visual y funcional en navegador (Live Server / servidor local):**
   - Abrir el flujo completo `repositorio.html` → `2.5 Micro-Cursos` → modal de Módulo → botón `Aula` (`microcurso.html?modulo=modulo1&subtema=M1.1`, y muestreo de módulos 2 a 6).
   - Confirmar que el `<iframe>` carga el reproductor de Google Drive sin errores en consola, que el título del video coincide con el módulo/sección y que el botón *"Abrir video en Google Drive"* apunta al archivo exacto.
4. **Control de cambios Git:**
   - Trabajar en una rama dedicada (`feature/microcursos-videos-drive`) creada desde `main`, siguiendo la convención del proyecto, lista para revisión y posterior publicación en GitHub cuando lo autorices.

---

## 5. Decisión Pendiente antes de Ejecutar

1. Confirmar si los 18 archivos `.mp4` en Google Drive (carpeta `Files_Videos_MC`) ya cuentan con el permiso **"Cualquier persona con el enlace — Lector"**.
2. Confirmar si deseas conservar los títulos curriculares actuales de las secciones en el modal/ficha y mostrar la denominación descriptiva del video `.mp4` (`video_titulo`) junto al botón de respaldo *"Abrir video en Google Drive"* en [microcurso.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/microcurso.html).
