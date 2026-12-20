# Plan de Implementación — Sección 4.3: Mediateca y Recursos Multimedia de Modernización

> **Estado:** Propuesta para revisión y aprobación antes de modificar el código fuente.  
> **Archivo objetivo principal:** [repositorio.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/repositorio.html) (Pestaña `4. Publicaciones y Procesos`, Sección `4.3`)  
> **Rama Git actual:** `feature/innovacion-informes-evaluacion` (para consolidar `3.1`, `3.2`, `4.1`, `4.2` y `4.3` y luego publicar juntos en `main`).

---

## 1. Resumen Ejecutivo y Decisiones Confirmadas

| Decisión | Acuerdo Confirmado |
| :--- | :--- |
| **Nuevo título oficial** | **`4.3 Mediateca y Recursos Multimedia de Modernización`** *(reemplaza `4.3 Biblioteca de Modernización`)* |
| **Arquitectura visual** | **Propuesta A — Híbrida Minimalista** (paleta institucional AGROIDEAS `#1A5336` / `#53A548` / `#F1C40F`; **cero** clases `indigo-*`, `purple-*` o `violet-*`) |
| **Limpieza de demo y estilos legacy** | Se elimina la fila ficticia *"Boletín Anual de Calidad Institucional"*, las clases `indigo-*` de `4.3` y el ícono `text-indigo-500` de la nota introductoria de Tab 4 |
| **Curaduría de insumos** | Se excluyen **14 archivos no publicables** (borradores Google Vids, `unnamed*.png` de Carpeta 3 y copias/duplicados) y se publican **57 archivos limpios** organizados en **34 unidades** |

### Estructura Funcional de la Sección `4.3`

1. **Banner informativo institucional** (`emerald-50/60`, borde sutil `slate-100`) explicando la organización multimedia de la modernización institucional.
2. **Barra compacta de 4 KPIs dinámicos** (`#mediatecaKpis`):
   - **57** Recursos Multimedia (`34` unidades temáticas)
   - **28** Videos (`.mp4`)
   - **25** Infografías (`.png`)
   - **4** Presentaciones (`.pptx`)
3. **4 sub-acordeones colapsables** dentro de `#accordion-mediateca` *(aprovechando que [repositorio.css](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/css/repositorio.css) usa el selector hijo directo `.accordion-item.active > .accordion-content` y `toggleAccordion()` solo colapsa hermanos directos)*:
   - **`4.3.1 Videos Introductorios de Modernización`** *(abierto por defecto)*: grilla responsiva de **4 tarjetas** `.mp4`.
   - **`4.3.2 Infografías de Modernización y Procesos`** *(colapsado)*: filtro por eje (`Todos` / `PNMGP al 2030` / `Gestión por Procesos`) + galería de **6 tarjetas** `.png` con miniatura `<img>` y *fallback* estilizado.
   - **`4.3.3 Piezas de Modernización de la Gestión Pública`** *(colapsado)*: **4 tarjetas emparejadas** con acciones duales (**Ver Video `.mp4`**, **Ver Presentación `.pptx`** y **Descargar**).
   - **`4.3.4 Serie Videopódcast de Modernización (Semanas 1 a 5)`** *(colapsado)*: tabla interactiva **DataTables 1.13.6 + Responsive** (`#tablaVideopodcast`) con buscador instantáneo, ordenamiento por código `S1-1`..`S5-4` y pills de filtro por **Semana (`S1`–`S5`)** y por **Eje temático**.
4. **Modal Multimedia Unificado (`#mediatecaModal`)**:
   - **Conmutador de formato** cuando la unidad es compuesta (Video `.mp4` ↔ Presentación `.pptx` en `4.3.3`; Video `.mp4` ↔ Infografía `.png` en `4.3.4`).
   - **Visor adaptativo**: `<iframe>` (`/preview`) para `.mp4` y `.pptx`; imagen de alta resolución (`thumbnail?id={ID}&sz=w1600`) con `onerror` automático a `<iframe>` (`/preview`) para `.png` (garantizando cero imágenes rotas).
   - **Controles de pie**: **Cerrar**, **Descargar** (`uc?export=download&id={ID}`) y **Abrir en Google Drive** (`file/d/{ID}/view?usp=sharing`).
   - Soporte de cierre con tecla `Escape`, clic fuera del modal (*backdrop*) y limpieza de `iframe.src` al cerrar para detener la reproducción de audio/video en segundo plano.

> [!NOTE]
> **Hallazgo documentado (faltante menor en Drive):** En la serie Videopódcast (`4.3.4`), el episodio **`S3-3`** (*Principios de la Innovación Pública*) cuenta con su video `.mp4` (`15uugnakQ9mgpOtoC1FOuAklEdFErS7hQ`), pero **no tiene infografía `.png`** cargada en la carpeta `Piezas - Infografias` (`19/20` infografías). La interfaz mostrará un badge discreto `"Solo video"`. Cuando se suba la infografía faltante a Drive, bastará con volver a ejecutar `tools/build_mediateca_catalog.mjs` para incorporarla automáticamente.

---

## 2. Inventario Auditado de Fuentes (57 Archivos Limpios en 34 Unidades)

Todas las carpetas públicas fueron auditadas con estado **`HTTP 200`**.

| Carpeta Raíz (Google Drive) | ID de Carpeta | Total Auditado | Excluidos | Publicados | Subsección |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `1_Piezas nuevas - Videos` | `1SdH4pbzXFzeNMRsbBP1NoBnbmVXCHPAd` | 5 | 1 *(Google Vids)* | **4 `.mp4`** | `4.3.1` |
| `2_Piezas Nuevas - Infografías` | `1Gux3JyBI3KbC9o-VPaStbW2TUfdE8NHQ` | 6 | 0 | **6 `.png`** | `4.3.2` |
| `3_Piezas Modernización de la GP` | `1Feo177QxsOkumE_pqXv1VDlZ2BMAwfNi` | 18 | 10 *(6 `unnamed*.png` + 4 Google Vids)* | **4 `.pptx` + 4 `.mp4`** *(8)* | `4.3.3` |
| `4_Contenido Multimedia - Videopódcast` | `1AIGzW9_TXvTzKPCGi0gCRVcNbm-Gg8jY` | 42 | 3 *(1 PNG copia + 2 MP4 copias)* | **20 `.mp4` + 19 `.png`** *(39)* | `4.3.4` |
| **TOTAL** | **4 carpetas raíz** | **71** | **14** | **57 archivos (34 unidades)** | **`4.3`** |

### Detalle de los 4 Bloques y Reglas de Curaduría

#### `4.3.1` Videos Introductorios (`Mes 1 - 1`, `id=1DHIBiw0JNOYavDxcnETheaNhH9EiwnDL`) — 4 `.mp4`
- `1yZjAN4ad21Rb1OLUFtiqRQGJ1MeKI1B4` — *Mes 1 - 1 PNMGP al 2030. El Ciudadano al Centro.mp4*
- `1wFQk5W-L5knFQ67tj6e-wSf4ZsqSh2Xs` — *Mes 1 - 2 Gestión por Procesos (GxP). De Insumos a Valor.mp4*
- `1NwWxjuXCDbo5k4Ipwpxmv-G15eZbxv4b` — *Mes 1 - 3 Gestión de Innovación Pública (GIP). Innovar para Resolver.mp4*
- `1ogEk7RY1drwlarRzNCJ5bpVUPe35Gift` — *Mes 1 - 4 Gestión del Conocimiento (GC). Nuestra Memoria Institucional.mp4*
- *Excluido (1):* `Copia de 1. Cultura de Modernización` (`docs.google.com/videos/d/1vwg5EIOPsCmn75U2HS_VShtqBkc5bvaRL055kuYipzQ/edit` — borrador editable de Google Vids).

#### `4.3.2` Infografías de Modernización y Procesos — 6 `.png`
- Subcarpeta `Mes 1 - 1` (`1tT2Mn9kEtO0hdyPE6IPUIG2zqrBibuc1`, **PNMGP al 2030**):
  - `1zJYNNcqFfo7_UtjHmCEEDt42qkRYAw6W` — *M1-Modernización de servicios agrícolas estatales*
  - `1A1P3TnhVn9ok6DHns_RAaaE6-jllT5ic` — *M8-Modernización para el productor agrario*
  - `1-gOwT93U6cVx77hR9TdVD4kfStiD3D6L` — *M10-Modernización para el productor agrícola*
- Subcarpeta `Mes 1 - 2` (`1vcxQ9n9P-ePK2nQXBeynW_Z2T8QPs-7G`, **Gestión por Procesos**):
  - `1cQ2fpGyaRaiss8aZ8HFGn9DrbIbvpS6U` — *M1-Transformando procesos en valor agrario*
  - `1Kd60PkPZnWPcHeVvvV9VM-lNmYeRK_Au` — *M8-Gestión por Procesos: Valor Real*
  - `1cPDBUtBEXI2vovCHO-5QEaQyRJXBae4I` — *M10-Transformación hacia el valor agrario*

#### `4.3.3` Piezas de Modernización de la Gestión Pública (`Presentaciones_y_videos`, `132c2bkbPN1Znf9XN-UTpkfd-Qnpb3D1R`) — 4 Pares (`.pptx` + `.mp4`)
Regla aplicada del usuario: *solo presentación `.pptx` y video `.mp4`*.

| Unidad | Presentación (`.pptx`) | Video (`.mp4`) |
| :--- | :--- | :--- |
| **Arquitectura del Valor Público** | `1Hcr6C6M8TRGQ-qo91Hn0-FSyvqbDwzBS` | `1u0Iqe3efO7-585cRr2cwBUXz42f4M9H5` |
| **Modernización Agraria Segura y Ágil** | `1WlC0DycEdg5Px5bp9SDjKPCxLbsyAO53` | `1m4lSmBP5Qyveu-bV31WkGsbCEIFM-kPG` |
| **Modernización Estratégica AGROIDEAS** | `1KJPtCn5nGjU294dt2gNxshGhniT2CXmk` | `1UwrSLHJ4jOHRhdc7DNzq4E82_xn2og7I` |
| **Sinergia Estratégica AGROIDEAS** | `1TzbRvaE4EctoC2kaDUY83JUWHFbrXedY` | `1AH2CWSQFJ2YX327y6RRtPvPT1PfeGBmm` |

- *Excluidos (10):* `6` archivos `unnamed*.png` en subcarpeta `Infografias` (`14wvCr64Oex9UQPj308U08Y776qSfkDbL`) + `4` borradores editables de Google Vids (`docs.google.com/videos/d/.../edit`).

#### `4.3.4` Serie Videopódcast de Modernización (`S1`–`S5` × 4 Ejes) — 20 Episodios (`20` `.mp4` + `19` `.png`)
- Emparejamiento automático por clave `S{semana}-{eje}` desde `Piezas - Videos` (`1JK1lmVJ8Ru7V7AVAHGYeF9VADwyk9-D_`) y `Piezas - Infografias` (`1dF6I-S7nWb9MBwtaVRGOUSPNepk-eQ_9`).
- Mapeo de ejes: `1 = PNMGP al 2030`, `2 = Gestión por Procesos`, `3 = Innovación Pública`, `4 = Gestión del Conocimiento`.
- Episodio `S3-3` (*Principios de la Innovación Pública*): disponible en `.mp4`, pendiente infografía `.png`.
- *Excluidos (3 duplicados):*
  - `Copia de S2 - 1 Modernización y Valor para Productores.png` (`167cg3AtqYEXxlwJ0WL802uqpB-dtYapf`)
  - `S1_-_1_PNMGP__Nuestra_Ruta_al_2030 - copia.mp4` (`1Fjcko6AU-c5hokqZDCfxYcSHiCjOx9HB`)
  - `S3_-_1_El_Modelo_de_Valor_Público (1).mp4` (`1N3UmZXLiasSsT1UeOBMJsYFvsvQDlkvW`)

---

## 3. Cambios Propuestos por Archivo

### `[NEW]` `tools/build_mediateca_catalog.mjs`
*(Compilador local offline; ignorado por `.gitignore`, no se sube a GitHub Pages)*
- Escanea recursivamente las 4 carpetas públicas vía `https://drive.google.com/embeddedfolderview?id={ID}#list`.
- Aplica las reglas explícitas de curaduría y deduplicación:
  - Excluye enlaces `docs.google.com/videos/` (borradores editables Google Vids).
  - Excluye la subcarpeta `Infografias/` (`unnamed*.png`) dentro de Carpeta 3.
  - Excluye duplicados con patrones `Copia de `, `- copia`, ` (1)` cuando existe la versión original.
- Normaliza títulos legibles en español (limpiando `_`, doble `__`, sufijos `- ok`, `(2)`, `.pptx.mp4`, preservando signos `¿...?` y acentos).
- Empareja automáticamente los **4 pares** (`.pptx` + `.mp4`) de `4.3.3` y los **20 episodios** (`S1-1` a `S5-4`) de `4.3.4`.
- Genera `data/mediateca_modernizacion.json` determinísticamente (ordenado por semana y eje) e imprime un reporte de auditoría con conteos y alertas (como `S3-3` sin infografía).

### `[NEW]` `data/mediateca_modernizacion.json`
*(Catálogo estático de producción consumido por GitHub Pages sin backend ni CORS)*
- Esquema principal:
  - `metadata`: `titulo`, `ultima_actualizacion`, `totales` (`{ total_archivos: 57, total_unidades: 34, videos: 28, infografias: 25, presentaciones: 4, episodios_videopodcast: 20, episodios_con_infografia: 19, excluidos_curaduria: 14 }`) y `carpetas_fuente`.
  - `videos_introductorios` (`4` ítems).
  - `infografias_nuevas` (`6` ítems).
  - `presentaciones_gp` (`4` pares `.pptx` + `.mp4`).
  - `videopodcast_serie` (`20` episodios `S1-1`..`S5-4`).
- Cada archivo expone `{ id, nombre_archivo, formato, preview_url, view_url, download_url, thumbnail_url }`.

### `[NEW]` `js/mediateca-modernizacion.js`
*(Controlador desacoplado con prefijo único `mediateca*` para evitar colisiones)*
- Carga `data/mediateca_modernizacion.js` → `data/mediateca_modernizacion.json` con `fetch` y manejo elegante de estados de carga/error.
- Renderiza:
  - `#mediatecaKpis` con los 4 indicadores principales.
  - `#mediatecaVideosGrid` (`4.3.1`): tarjetas limpias con botón **Reproducir Video**.
  - `#mediatecaInfografiasGrid` (`4.3.2`): galería con pills de eje (`Todos` / `PNMGP al 2030` / `Gestión por Procesos`) y miniatura `https://drive.google.com/thumbnail?id={ID}&sz=w800` (`loading="lazy"`) con `onerror` hacia placeholder institucional estilizado (cero íconos rotos).
  - `#mediatecaPresentacionesGrid` (`4.3.3`): tarjetas emparejadas con botones **Ver Video `.mp4`**, **Ver Presentación `.pptx`** y acceso de descarga.
  - `#tablaVideopodcast` (`4.3.4`): inicializada con **DataTables 1.13.6 + Responsive**, idioma español, buscador instantáneo, ordenamiento por código `S1-1`..`S5-4`, y pills de filtro por **Semana (`S1`–`S5`)** y **Eje temático** usando un filtro acotado en `$.fn.dataTable.ext.search` (que afecta únicamente a `#tablaVideopodcast`).
- Modal unificado `openMediatecaModal(itemKey, initialMode)` / `closeMediatecaModal()`:
  - Conmutador dinámico entre formatos disponibles (`Video .mp4` ↔ `Presentación .pptx` o `Infografía .png`).
  - Visor adaptativo (`<iframe>` `/preview` para `.mp4`/`.pptx`; `<img>` `sz=w1600` con `onerror` automático a `<iframe>` `/preview` para `.png`).
  - Spinner de carga, cierre con `Escape` y clic en *backdrop*, limpieza de `iframe.src` al cerrar.
  - Botones de pie: **Cerrar**, **Descargar** y **Abrir en Google Drive**.
- Expone `window.recalcMediatecaTable()` para recalcular columnas responsivas al abrir Tab 4 o desplegar `4.3` / `4.3.4`.

### `[MODIFY]` [repositorio.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/repositorio.html)
- Cambiar `text-indigo-500` → `text-primary` en la nota informativa del Tab 4 (`#publicaciones`, línea 701).
- Reemplazar el bloque `<!-- 4.3 Biblioteca -->` (líneas 851–882) por `<!-- 4.3 Mediateca y Recursos Multimedia de Modernización -->` (`id="seccion-4-3-mediateca"`), sin placeholder ni clases `indigo-*`, incluyendo banner, `#mediatecaKpis` y `#accordion-mediateca` (`4.3.1`–`4.3.4` + `<table id="tablaVideopodcast">`).
- Añadir `<!-- MODAL MEDIATECA Y RECURSOS MULTIMEDIA (4.3) -->` (`#mediatecaModal`) junto a los modales existentes.
- Incluir `<script src="js/mediateca-modernizacion.js"></script>` al final del `<body>`.
- Actualizar los listeners de `.tab-link` y `toggleAccordion(button)` para invocar `window.recalcMediatecaTable()` cuando se muestre `#publicaciones` o se despliegue `4.3` / `4.3.4`.

---

## 4. Plan de Verificación (Phase X)

1. **Compilación de catálogo:** Ejecutar `node tools/build_mediateca_catalog.mjs` y confirmar conteos exactos (`57` archivos: `28` `.mp4`, `25` `.png`, `4` `.pptx`; `34` unidades; `14` excluidos; `0` Google Vids; `0` duplicados; alerta controlada para `S3-3`).
2. **Validación sintáctica:** Ejecutar `node --check tools/build_mediateca_catalog.mjs` y `node --check js/mediateca-modernizacion.js`.
3. **Pruebas unitarias en Node VM:** Verificar renderizado de los 4 bloques, filtros de infografías, lógica de filtro Semana/Eje de `#tablaVideopodcast`, conmutador del modal `#mediatecaModal`, limpieza de `iframe.src` al cerrar y badge `"Solo video"` en `S3-3`.
4. **Auditoría estática de UI y paleta:** Confirmar `0` clases `purple-`/`violet-`/`indigo-` en la sección `4.3` y en `js/mediateca-modernizacion.js`, y `0` referencias a *"Boletín Anual de Calidad Institucional"*.
5. **Verificación de conectividad `HTTP 200`:** Comprobar respuestas `HTTP 200` sobre enlaces `preview_url` / `view_url` en Google Drive (cerrando cada stream con `await res.body?.cancel()`).
6. **Revisión visual del usuario:** Validar renderizado real y modal en Live Server (`http://127.0.0.1:5500/repositorio.html`) antes de consolidar y publicar juntas las secciones `3.1`, `3.2`, `4.1`, `4.2` y `4.3` en `origin/main` de GitHub.
