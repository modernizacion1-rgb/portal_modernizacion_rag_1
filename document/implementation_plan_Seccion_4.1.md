# Plan de Implementación: Sección 4.1 Arquitectura de Procesos

> **Alcance:** Actualizar la sección `4.1 Arquitectura de Procesos` de [repositorio.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/repositorio.html) con el nuevo párrafo introductorio alineado a la `NT N° 002-2025-PCM/SGP` e incorporar los dos documentos oficiales: la **Resolución de Aprobación (`RDE-000050-2026-DE`)** y el **Mapa de Proceso Nivel 0**.  
> **Tipo de Proyecto:** WEB (Estático HTML5 + Tailwind CSS + Vanilla JS + JSON).

---

## 1. Diagnóstico del Estado Actual

1. **Tarjetas estáticas sin enlace (`href="#"`):** en [repositorio.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/repositorio.html#L716-L744), `4.1` presenta actualmente dos tarjetas fijas (*"Mapa de Procesos (Nivel 0)"* y *"Fichas de Productos y Procesos"*) sin documento real vinculado y con paleta heredada `indigo-50`/`indigo-600`.
2. **Párrafo introductorio incompleto:** el texto actual no referencia explícitamente la **Resolución de Aprobación vigente (`RDE-000050-2026-DE`)** ni la norma técnica rectora (`NT N° 002-2025-PCM/SGP`), y utiliza el término *"de apoyo"* en lugar de **"de soporte"** (denominación oficial en la NT 002-2025).
3. **Enlaces de Google Drive pre-verificados (`HTTP 200 OK_PUBLIC`):** ambos archivos PDF respondieron correctamente sin redirección a inicio de sesión en su endpoint `/preview`.

---

## 2. Propuesta de Nuevo Párrafo Introductorio

- **Texto actual:**
  > *"La radiografía operativa de la entidad. Documentos que estructuran nuestra cadena de valor, desde el Mapa de Procesos de nivel 0 hasta la caracterización detallada (fichas) de los procesos estratégicos, misionales y de apoyo."*
- **Texto propuesto:**
  - **Título:** `Arquitectura Institucional de Procesos (NT N° 002-2025-PCM/SGP)`
  - **Párrafo:** *"Consolida la Resolución de Aprobación vigente y el Mapa de Procesos Institucional de AGROIDEAS, estructurando la cadena de valor de la entidad desde el Mapa de Procesos Nivel 0 hasta la caracterización detallada (fichas de producto y proceso) de los procesos estratégicos, misionales y de soporte."*

---

## 3. Evaluación Comparativa de Propuestas de Vista

| Criterio | **Propuesta A (Recomendada ⭐): Sección *Data-Driven* (JSON) + Tarjetas Ejecutivas + Modal Visor PDF Embebido + Bloque FPP Escalable** | **Propuesta B: Tarjetas HTML Estáticas (enlace directo)** | **Propuesta C: Visor `<iframe>` Inline Permanente del Mapa Nivel 0** |
|---|---|---|---|
| **Consistencia con `3.1` y `3.2`** | Alta: mismo patrón `data/*.json` + `js/*.js` + modal con visor PDF `/preview` + botón externo `PDF ↗`. | Media: no ofrece vista previa dentro del portal. | Baja: patrón visual distinto y recargado. |
| **Rendimiento de carga** | Alto: el `<iframe>` solo se carga al abrir el modal. | Alto. | Bajo: carga un PDF pesado de Drive al abrir la página. |
| **Trazabilidad y escalabilidad (FPP)** | Alta: incorpora un arreglo `fichas_procesos` listo para cargar progresivamente fichas de Nivel 1 y 2 sin editar HTML. | Baja: requiere editar HTML por cada ficha nueva. | Media. |
| **Identidad visual** | Actualiza `4.1` a paleta institucional AGROIDEAS (`#1A5336` / `#53A548` / `teal` / `amber` / `slate`), eliminando `indigo-*`. | Depende de edición manual. | Depende de edición manual. |

---

## 4. Matriz de Documentos Oficiales (`4.1`)

| Orden | ID | Tipo / Etiqueta | Denominación | Archivo PDF | Drive File ID | Estado Acceso |
|---|---|---|---|---|---|---|
| `01` | `arq-01` | `Acto Resolutivo` | **RDE-000050-2026-DE** — Aprueba Mapa de Procesos Institucional | `2. RDE-000050-2026-DE APRUEBA MAPA DE PROCESOS.pdf` | `1GsvGgBacKME008ukOrWbrJRdQNEIApc_` | `HTTP 200 OK_PUBLIC` |
| `02` | `arq-02` | `Instrumento Aprobado` | **Mapa de Proceso Nivel 0** (14/01/2026) | `1. Mapa de Proceso Nivel 0 14_01_2026 FirmaFF.pdf` | `16vXpoCADLIPd52T82zkjsr3VWj31fBpP` | `HTTP 200 OK_PUBLIC` |

*(Si prefieres invertir el orden para mostrar primero el Mapa de Proceso Nivel 0 y segundo la RDE-000050-2026-DE, indícalo al aprobar).*

---

## 5. Cambios Propuestos por Archivo (Propuesta A)

### 5.1 `[NEW]` `data/arquitectura_procesos.json`
- `metadata`: `seccion`, `norma_marco` (`NT N° 002-2025-PCM/SGP`), `resolucion_vigente` (`RDE-000050-2026-DE`), `actualizado`.
- `documentos_principales`: los 2 PDFs oficiales (`arq-01` `RDE-000050-2026-DE` y `arq-02` `Mapa de Proceso Nivel 0`) con `descripcion`, `fecha`, `archivo_pdf`, `pdf_url` (`/view`) y `preview_url` (`/preview`).
- `fichas_procesos`: arreglo vacío inicialmente (`[]`), preparado para registrar progresivamente fichas de producto y proceso (FPP) clasificadas en `Estratégicos`, `Misionales` y `Soporte`.

### 5.2 `[NEW]` `js/arquitectura-procesos.js`
- Carga dinámica con caché en memoria desde `data/arquitectura_procesos.json`.
- Renderiza las 2 tarjetas principales en `#arquitecturaDocsGrid` con acciones **`Ver Detalle / PDF`** (modal) y **`PDF ↗`** (Google Drive).
- Renderiza el bloque `#arquitecturaFichasBlock`: cuando `fichas_procesos` está vacío, muestra un aviso limpio y honesto de **"Caracterización Detallada — Fichas de Producto y Proceso (FPP): En incorporación progresiva"** (eliminando el enlace muerto `href="#"`); cuando tenga registros, renderiza la grilla agrupada por tipo de proceso.
- Controla `#arquitecturaProcesoModal` (cierre con botón, clic fuera y tecla `Escape`, limpieza de `iframe.src`).

### 5.3 `[MODIFY]` [repositorio.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/repositorio.html)
- Actualizar el encabezado, el nuevo párrafo introductorio y la paleta institucional (sin `indigo-*`) en `4.1`.
- Reemplazar las 2 tarjetas con `href="#"` por `#arquitecturaDocsGrid` y `#arquitecturaFichasBlock`.
- Añadir `#arquitecturaProcesoModal` al final del `<body>` junto a `#evaluacionInnovacionModal` y `#portafolioInnovacionModal`.
- Incluir `<script src="js/arquitectura-procesos.js"></script>`.

---

## 6. Estrategia de Verificación (Phase X)

1. `node --check js/arquitectura-procesos.js` (sintaxis limpia).
2. Validación de `data/arquitectura_procesos.json` (`2` documentos principales, `2` File IDs únicos, estructura `fichas_procesos` válida).
3. Validación de `repositorio.html` (`0` enlaces `href="#"` dentro de `4.1`, `0` clases `purple`/`violet`/`indigo` en `4.1` ni en el modal, secciones `3.1` y `3.2` intactas).
4. Pruebas unitarias en Node VM (`escapeHTML`, resolución `/preview` y `/view`).
5. Verificación pública `HTTP 200` en `/preview` y `/view?usp=sharing` para ambos PDFs (`4/4`).

---

## 7. Decisiones Pendientes antes de Ejecutar

1. ¿Confirmas la **Propuesta A** (JSON + tarjetas ejecutivas + modal visor PDF embebido + enlace directo a Drive) y el orden `1° RDE-000050-2026-DE` / `2° Mapa de Proceso Nivel 0`?
2. ¿Apruebas el **nuevo párrafo introductorio** y mantener el bloque informativo **"Fichas de Producto y Proceso (FPP) — En incorporación progresiva"** debajo de los 2 documentos principales?
3. ¿Confirmas implementar `4.1` ahora y luego publicar juntas las secciones `3.1` + `3.2` + `4.1` en `main` en GitHub?
