# Lista de Tareas: Sección 4.1 Arquitectura de Procesos

## Fase 1: Diagnóstico y Planificación
- [x] Auditar la sección `4.1 Arquitectura de Procesos` en `repositorio.html` (líneas 716–744).
- [x] Verificar acceso público `HTTP 200 OK_PUBLIC` de los 2 PDFs en Google Drive (`/preview`).
- [x] Redactar propuesta de nuevo párrafo introductorio alineado a `NT N° 002-2025-PCM/SGP`.
- [x] Generar artefactos `implementation_plan.md` y `task.md` para revisión previa.

## Fase 2: Capa de Datos (`data/arquitectura_procesos.json`)
- [ ] **T1 (Datos `4.1`):** Crear `data/arquitectura_procesos.json` con metadatos (`NT N° 002-2025-PCM/SGP`, `RDE-000050-2026-DE`), los 2 documentos oficiales (`RDE-000050-2026-DE` y `Mapa de Proceso Nivel 0`) y el arreglo escalable `fichas_procesos` (`[]`).  
  *Verify:* JSON válido, `2` File IDs únicos y enlaces `/view` + `/preview`.

## Fase 3: Controlador y Vista (Frontend)
- [ ] **T2 (Controlador `js/arquitectura-procesos.js`):** Implementar carga dinámica con caché, renderizado de tarjetas principales (`Ver Detalle / PDF` + `PDF ↗`), bloque condicional para fichas FPP en incorporación progresiva y modal `#arquitecturaProcesoModal` con visor PDF embebido (`/preview`).  
  *Verify:* `node --check js/arquitectura-procesos.js` sin errores y cero clases `purple`/`violet`/`indigo`.
- [ ] **T3 (Vista `repositorio.html`):** Actualizar el párrafo introductorio y paleta institucional de `4.1`, reemplazar las 2 tarjetas con `href="#"` por `#arquitecturaDocsGrid` + `#arquitecturaFichasBlock`, añadir `#arquitecturaProcesoModal` y cargar `js/arquitectura-procesos.js`.  
  *Verify:* `0` enlaces `href="#"` en `4.1`, `0` clases `indigo-*` en `4.1` y secciones `3.1`/`3.2` intactas.

## Fase 4: Verificación y Publicación (Phase X)
- [ ] **T4 (Pruebas automatizadas + HTTP 200 Drive):** Ejecutar script de verificación en Node.js comprobando JSON, HTML, helpers en VM y estado `HTTP 200` de `/preview` y `/view` para ambos PDFs (`4/4`).  
  *Verify:* `4/4 responded HTTP 200` (`OK_PUBLIC`).
- [ ] **T5 (Revisión visual en Live Server):** Probar pestaña `4. Publicaciones y Procesos` → `4.1 Arquitectura de Procesos` (modal PDF de RDE y Mapa Nivel 0, enlaces externos y diseño responsivo).  
  *Verify:* sin errores en consola.
- [ ] **T6 (Publicación en GitHub):** Previa confirmación del usuario, realizar commit, merge *fast-forward* a `main` y `push origin main` (`3.1` + `3.2` + `4.1`).
