# Lista de Tareas: Integración de Videos en Micro-Cursos (Módulos 1 al 6)

## Fase 1: Análisis y Mapeo del Proyecto
- [x] Auditar arquitectura de micro-cursos (`repositorio.html`, `microcurso.html`, `ficha_microcurso.html`, `js/microcurso.js`, `js/microcurso-modal.js`, `js/detalle_far_mc.js`).
- [x] Verificar fuentes JSON (`data/cursos.json`, `data/far-mc-*.json`, `data/far-mc-v2.json`, `data/content.json`) y confirmar que `data/cursos.json` es la fuente única de `video_url`.
- [x] Validar correspondencia 1 a 1 y unicidad de los 18 enlaces de Google Drive (6 módulos × 3 secciones).
- [x] Generar artefactos `implementation_plan.md` y `task.md` para aprobación previa.

## Fase 2: Preparación de Rama y Actualización de Datos (`data/cursos.json`)
- [ ] **T1 (Git):** Crear rama dedicada `feature/microcursos-videos-drive` desde `main` (`@devops-engineer` / `@clean-code`).  
  *Verify:* `git branch --show-current` devuelve `feature/microcursos-videos-drive`.
- [ ] **T2 (Datos M1–M3):** Actualizar `video_url` (`/preview`) y `video_titulo` en `data/cursos.json` para Módulo 1 (`M1.1`, `M1.2`, `M1.3`), Módulo 2 (`A.1`, `A.2`, `A.3`) y Módulo 3 (`B.1`, `B.2`, `B.3`).  
  *Verify:* 9 enlaces verificados contra matriz oficial.
- [ ] **T3 (Datos M4–M6):** Actualizar `video_url` (`/preview`) y `video_titulo` en `data/cursos.json` para Módulo 4 (`C.1`, `C.2`, `C.3`), Módulo 5 (`E.1`, `E.2`, `E.3`) y Módulo 6 (`D.1`, `D.2`, `D.3`).  
  *Verify:* 18/18 enlaces únicos sin ningún `dQw4w9WgXcQ` restante.

## Fase 3: Habilitación del Reproductor Embebido (Frontend)
- [ ] **T4 (Vista `microcurso.html`):** Activar `<iframe id="courseVideo">` dentro del área de visualización, mantener indicador de carga y añadir barra inferior con título del video (`#videoTitleLabel`) y botón de respaldo **"Abrir video en Google Drive"** (`#btnAbrirVideoExterno`) (`@frontend-specialist` / `@frontend-design`).  
  *Verify:* HTML válido, responsivo `aspect-video` y alineado a paleta institucional AGROIDEAS (`#1A5336` / `#53A548`).
- [ ] **T5 (Controlador `js/microcurso.js`):** Implementar `resolveEmbedVideoUrl()` y `resolveExternalVideoUrl()`, enlazar `iframe.src`, `iframe.title`, evento `onload` y estado de error controlado (`@frontend-specialist` / `@clean-code`).  
  *Verify:* Carga limpia de URLs `/preview` y derivación automática de enlaces `/view?usp=sharing`.

## Fase 4: Verificación y Pruebas (Phase X)
- [ ] **T6 (Validación JSON & Lógica):** Ejecutar script de verificación en Node.js para comprobar sintaxis JSON, conteo `6 módulos × 3 secciones = 18 videos`, 18 IDs únicos de Drive y correcto mapeo de URLs embed/externas (`@test-engineer` / `@verify-changes`).  
  *Verify:* `18/18 PASS` sin errores.
- [ ] **T7 (Prueba Visual / E2E):** Validar la reproducción en vivo en `microcurso.html` para los módulos y verificar navegación bidireccional desde `repositorio.html` y `ficha_microcurso.html`.  
  *Verify:* El reproductor embebido de Google Drive renderiza el video correspondiente sin errores en consola.
- [ ] **T8 (Publicación opcional):** Confirmar con el usuario si desea realizar commit, merge a `main` y push a GitHub.
