# Instructivo Teórico-Práctico: Cómo Formular Consultas al Asistente Virtual SAMGP (AGROIDEAS)

> **Versión del motor documentada:** `2026.13` (11 Skills Normativas Progresivas, 94 PDFs únicos, 2,315 nodos, 334 `question_patterns` `5W+2H`, Proxy v6)  
> **Elaborado por:** Unidad de Planeamiento y Presupuesto (UPP) — AGROIDEAS / MIDAGRI  
> **Documentos complementarios:** [`6_Arquitectura_Componentes_Chatbot.md`](./6_Arquitectura_Componentes_Chatbot.md) y [`7_Resena_Skills_en_el_Proyecto.md`](./7_Resena_Skills_en_el_Proyecto.md).

---

## 1. Objetivo, Finalidad y Alcance Institucional

### Objetivo
Establecer pautas teóricas y prácticas para que el personal de **AGROIDEAS** formule consultas claras, precisas y verificables al **Asistente Virtual SAMGP al 2030** (`chatbot.html`), maximizando la exactitud de las respuestas y aprovechando la arquitectura real de **Skills Progresivas (`v2026.13`)**.

### Finalidad
- Reducir búsquedas fallidas, respuestas genéricas o mensajes fuera de alcance (*Out-of-Scope*).
- Facilitar la verificación inmediata de la fuente oficial mediante el botón **`Ver PDF (Pág. N)`**.
- Agilizar el sustento normativo en informes técnicos, ayudas memoria, evaluaciones y resoluciones.

### Alcance (¿A quién está dirigido?)
- **Unidades Regionales y Evaluadores de Campo:** consultas sobre Asociatividad, Gestión Empresarial, Formas Asociativas, EEMRI y Adopción de Tecnología (PNT).
- **Unidades de Línea, Soporte y Alta Dirección:** consultas sobre procesos, calidad de servicios, estructura orgánica (`ROF`/`MOP`), gestión del conocimiento e innovación pública.
- **Equipos de UPP, Modernización y TIC / Transformación Digital:** consultas sobre la Ley N° 27658, PNMGP 2030, Normas Técnicas 2025, Ley N° 31814 (IA), DS N° 115-2025-PCM, ENIA 2026-2030, ISO/IEC 42001 y metodología SIPA.

---

## 2. El "¿QUÉ preguntar?": Mapa de los 11 Módulos Habilitados y Límites *Out-of-Scope*

El Asistente Virtual responde **estrictamente** con base en los **11 módulos normativos (`0.` a `10.`)** indexados en `MARCO NORMATIVO SAMGP 2026/`. Cualquier pregunta ajena a este dominio activa el control de alcance (*Guardrail Out-of-Scope*).

| Módulo | Área Normativa (filtro lateral) | Normas e Instrumentos Principales | ¿Qué tipo de preguntas SÍ responde? |
| :---: | :--- | :--- | :--- |
| **0** | `0. Marco y Ley 27658` | Ley N° 27658, DS N° 030-2002-PCM | Finalidad de la modernización, criterios de eficiencia y generación de Valor Público. |
| **1** | `1. Política al 2030` | DS N° 103-2022-PCM (PNMGP 2030), Anexo RSGP N° 001-2023 | Los 4 Objetivos Prioritarios (OP1–OP4), enfoques transversales y versión amigable. |
| **2** | `2. Reglamento SAMGP` | DS N° 123-2018-PCM | Rol rector de la SGP-PCM, ámbito de aplicación y articulación con CEPLAN, MEF y SERVIR. |
| **3** | `3. Gestión por Procesos` | NT N° 002-2025-PCM/SGP (RSGP 002 y 009-2025), Guía Práctica, Anexos A–C y 1–8 | Clasificación de procesos, normas sustantivas vs. sistemas administrativos/funcionales (TIC), 4 fases GxP, plazo de 180 días hábiles y roles (Dueño del Proceso). |
| **4** | `4. Calidad de Servicios` | Norma Técnica GCS y Anexos 1–2 | Estándares de canales de atención, medición de satisfacción ciudadana y gestión de reclamos. |
| **5** | `5. Gestión Conocimiento` | RSGP N° 001-2025-PCM/SGP y Alcances Web | Las 4 fases (Identificación, Captura, Organización y Transferencia), conocimiento tácito/explícito y buenas prácticas. |
| **6** | `6. Innovación Pública` | RSGP N° 007-2025-PCM/SGP, Anexos 1–10, Toolkit y Lineamientos | Ciclo de innovación, empatía, co-creación, prototipado, pilotaje y escalamiento. |
| **7** | `7. Organización Estado` | Ley N° 29158 (LOPE), DS N° 054-2018-PCM, Lineamientos 02-2020 (RSGP 005-2020), OV-08-08-2025 | Diferencia entre `ROF` y `MOP`, niveles organizacionales y diseño institucional. |
| **8** | `8. Instructivos Operativos` | Asociatividad (`RDE 008-2020`), Gestión Empresarial (`RDE 114-2026`), Formas Asociativas (`RDE 015-2020`), `EEMRI 2024` / `2023`, Adopción de Tecnología (`RDE 260-2023`) | Elegibilidad, perfil y cofinanciamiento del gerente (80%/65%/50% hasta 12 UIT/año por 3 años), requisitos de OAM (70% mujeres), gastos elegibles y escala oficial PNT (Tabla 3: <125 / 125–286 / >286 UIT) y anexos. |
| **9** | `9. Inteligencia Artificial` | Ley N° 31814, DS N° 115-2025-PCM, ENIA 2026-2030 (`RM 152-2026-PCM`), ISO/IEC 42001, Marco SIPA y Guías IA (Documentos, Web, Gemini, NotebookLM, Antigravity) | Principios y Autoridad Nacional (SGTD), roles institucionales (CGTD y oficiales), clasificación de riesgos (Uso indebido, Riesgo alto, Riesgo aceptable), ejes ENIA, SGIA, prompting y fases SIPA. |
| **10** | `10. Estructura AGROIDEAS` | DL N° 1077 (Ley N° 31071, Ley N° 31922), DS N° 011-2024-MIDAGRI, RM N° 0188-2025-MIDAGRI y MOP vigente | Naturaleza y vigencia permanente de AGROIDEAS, 5 incentivos, rol de la UPP como Unidad de Modernización, estructura interna, 13 procesos y 25 Unidades Regionales. |

> [!WARNING]
> **Consultas *Out-of-Scope* (Fuera de alcance):** El asistente **no** responderá temas cotidianos o ajenos al corpus (recetas, trámites personales externos, código genérico sin relación con las guías IA, noticias, deportes ni directivas administrativas internas que solo residan en `repositorio.html` como enlaces externos a `gob.pe`).

---

## 3. Morfología de una Consulta Efectiva (Anatomía de 4 Bloques)

Para obtener el mejor resultado desde el primer intento, construye cada pregunta combinando hasta **4 bloques lógicos**:

```mermaid
flowchart LR
    B1["1. Intencion / Interrogativo (Obligatorio)"] --> B2["2. Objeto o Concepto Clave (Obligatorio)"]
    B2 --> B3["3. Norma o Instrumento (Recomendado)"]
    B3 --> B4["4. Acotacion: Articulo / Anexo / Cohorte (Opcional)"]
```

| Bloque | Función en el motor (`js/chatbot-engine.js`) | Ejemplos de palabras útiles |
| :--- | :--- | :--- |
| **1. Intención / Interrogativo** | Orienta si buscas una definición, clasificación, requisito, fase, porcentaje o comparación. | `¿Qué es...?`, `¿Cuáles son...?`, `¿Cómo se clasifica...?`, `¿Cuál es la diferencia entre...?`, `¿Cuánto cofinancia...?` |
| **2. Objeto o Concepto Clave** *(el más importante)* | Activa el **scoring semántico con stemming** y evita que solo coincida el número de norma. | `perfil del gerente`, `gastos elegibles`, `riesgos de IA`, `Dueño del Proceso`, `OAM`, `Valor Público`, `sesgo algorítmico` |
| **3. Norma o Instrumento** | Activa el **enrutador progresivo** hacia la Skill correcta y aporta un bono único acotado de citación (`+6.0`). | `NT 002-2025`, `RDE 114-2026`, `RDE 260-2023`, `DS 115-2025-PCM`, `RM 152-2026-PCM`, `ISO 42001` |
| **4. Acotación específica** | Activa búsqueda puntual en fragmentos extraídos (`+5.0` por artículo/anexo) o cambia de cohorte histórica. | `Artículo 23`, `Anexo 2`, `EEMRI 2023`, `RDE 095-2023`, `Nivel 0` |

**Ejemplo ensamblado:**
> *`[¿Cuáles son]` + `[los gastos elegibles y no elegibles]` + `[del PNT / RDE 260-2023]` + `[para compra de maquinaria]`?*

---

## 4. Sintaxis y Reglas de Oro del Motor (`v2026.13`)

El motor de búsqueda local aplica normalización sin tildes (`NFD`), **enrutamiento por Skills**, **citación normativa acotada** y **stemming en español**. Seguir estas 6 reglas maximiza la precisión:

1. **Formula consultas atómicas (1 sola intención por mensaje en Modo Local):** En vez de agrupar tres temas distintos (*"explícame la Ley 27658, los objetivos 2030 y el perfil del gerente"*), realiza **una pregunta por cada tema** para recibir la cita PDF exacta (`#page=N`) de cada fuente.
2. **Prioriza sustantivos y conceptos técnicos del dominio:** El motor ya iguala variaciones morfológicas (por ejemplo: `clasifican` ↔ `clasificación`, `misionales` ↔ `misional`, `sustantivas` ↔ `sustantiva`, `funcionales` ↔ `funcional`). Evita relleno conversacional innecesario (*"hola amigo, por favor dime rápido si..."*).
3. **Usa las siglas oficiales reconocidas por el motor:** El tokenizador conserva acrónimos clave de 2 o más letras para mejorar el enrutamiento:
   - **Normas y rectoría:** `NT`, `DS`, `RM`, `RDE`, `RSGP`, `SGP`, `SGTD`, `CGTD`, `OA`, `UA`, `OP`.
   - **Instrumentos y materias:** `IA`, `SAMGP`, `PNMGP`, `GxP`, `GCS`, `ROF`, `MOP`, `OAM`, `PNT`, `EEMRI`, `UIT`, `ENIA`, `SGIA`, `CNIDIA`, `SIPA`.
4. **Indica `Artículo N` o `Anexo N` cuando necesites el texto literal puntual:** En preguntas generales el motor prioriza los **56 nodos ejecutivos curados** (`× 1.35`). Cuando escribes explícitamente `Artículo 23` o `Anexo 4`, el motor prioriza el **fragmento extraído literal** (`+5.0`) y enlaza directamente a la página donde aparece.
5. **Control de cohortes en EEMRI (`2024` vs. `2023`):**
   - Si consultas por **`EEMRI`** sin mencionar año, el sistema **prioriza automáticamente la convocatoria `EEMRI 2024`** (`RDE 007`, `008` y `013-2024`).
   - Para consultar la cohorte histórica `2023`, incluye explícitamente **`2023`** o el número de resolución (**`RDE 095-2023`**, **`RDE 202-2023`**, **`RDE 224-2023`**).
6. **Pautas para dictado por voz (`es-PE`):** Haz clic en el ícono de micrófono y dicta frases cortas y claras pronunciando los números de norma sin pausas largas (ej. *"clasificación de riesgos de IA según decreto supremo 115 2025 PCM"*). Si el navegador escribe `emri` o `pnmg`, funciona igual porque el enrutador tolera variantes comunes.

---

## 5. El "¿CÓMO preguntar?" según el Modo Activo y la Interfaz

### Paso A — Usa el filtro lateral (`ÁREAS NORMATIVAS`) cuando ya conoces el eje
- Por defecto está en **`Todos los Temas`** (el enrutador selecciona automáticamente las 3 Skills más relevantes).
- Si vas a realizar varias preguntas seguidas sobre un mismo eje (por ejemplo, **`8. Instructivos Operativos`** o **`9. Inteligencia Artificial`**), **haz clic en ese módulo en el panel izquierdo**: así aceleras la respuesta y eliminas cualquier posible cruce con otros módulos.

### Paso B — Elige el modo adecuado según tu tarea

| Necesidad del usuario | Modo recomendado | Cómo redactar la instrucción |
| :--- | :--- | :--- |
| Consultar requisitos, plazos, porcentajes, clasificaciones, artículos exactos o descargar el PDF oficial | **Modo Local (por defecto — sin API Key)** | Pregunta **directa y atómica** de 6 a 18 palabras usando la fórmula de 4 bloques. Respuesta inmediata, determinística y 0 costo. |
| Redactar un párrafo de sustento para un informe técnico, comparar dos conceptos del mismo corpus o resumir reglas | **Modo IA Generativa en Vivo (Google Gemini)** *(en `Ajustes IA` con API Key propia)* | Agrega al final el **formato y propósito de salida** (ej. *"Resume en 3 viñetas con tono formal para un informe técnico de la UPP citando la norma y página."*). El motor enviará a Gemini únicamente las reglas de decisión, glosario y Top-4 nodos de las Skills activas. |

### Paso C — Verifica y documenta tu consulta
1. **Validación documental obligatoria:** Pulsa el botón **`Ver PDF (Pág. N)`** al pie de la respuesta para contrastar la cita exacta en el documento oficial.
2. **Sustento para informes o expedientes:** Pulsa **`Exportar`** en la barra superior para copiar o descargar la conversación completa en un archivo **`.TXT`** con encabezado institucional de la UPP.

> [!TIP]
> **Revisa los 9 chips de `Preguntas Sugeridas`:** Están vinculados directamente a nodos ejecutivos curados y muestran la redacción ideal para el motor.

---

## 6. Anti-Patrones (Errores Comunes a Evitar)

| ❌ Consulta Deficiente | ¿Por qué falla o pierde precisión en el motor? | ✅ Consulta Optimizada |
| :--- | :--- | :--- |
| *"requisitos"* | Demasiado genérica; no identifica de qué incentivo o norma se trata (`Asociatividad`, `Gerente`, `OAM`, `Formas Asociativas`). | *"¿Cuáles son los requisitos para calificar como OAM en EEMRI?"* |
| *"NT 002-2025-PCM/SGP"* | Solo contiene la cita legal sin intención semántica (`0` palabras sobre *qué* se desea saber de la norma). | *"¿Cómo se clasifican los procesos según la NT N° 002-2025-PCM/SGP?"* |
| *"¿Cuánto paga Agroideas?"* | Ambigua: puede referirse al sueldo del gerente (`RDE 114-2026`), a `EEMRI` o al cofinanciamiento en `PNT` (`RDE 260-2023`). | *"¿Cuál es el porcentaje de cofinanciamiento del PNT (RDE 260-2023) según UIT?"* |
| *"Dime la diferencia entre ROF y MOP, también los 4 objetivos del 2030 y los riesgos de IA"* | Mezcla **3 módulos distintos** en un solo mensaje; en Modo Local solo devuelve el nodo con mayor puntaje global. | Dividir en 3 preguntas cortas (una por cada tema). |
| *"¿Qué dice la RDE de mujeres del año pasado?"* | Usa referencias temporales vagas (*"el año pasado"*) en vez del año o número de resolución; dificulta el aislamiento de cohorte. | *"¿Qué establece la RDE 095-2023 de EEMRI 2023?"* |
| *"¿Qué normas prohíben usar mal una herramienta moderna?"* | Lenguaje demasiado coloquial sin conceptos del dominio (`IA`, `uso indebido`, `riesgo`, `DS 115-2025`). | *"¿Qué usos de IA están prohibidos o considerados de uso indebido según el DS N° 115-2025-PCM?"* |
| *"¿Cómo hago para renovar mi pasaporte o cocinar ceviche?"* | Fuera del dominio SAMGP 2026 (*Out-of-Scope*). | Reformular dentro de los **11 módulos institucionales (`0.` a `10.`)** habilitados. |

---

## 7. Banco de Ejemplos Prácticos por Perfil en AGROIDEAS

Todas las consultas siguientes están alineadas al corpus verificado **`v2026.13`** y listas para copiar o adaptar.

### A. Unidades Regionales y Evaluadores de Campo *(Filtro sugerido: `8. Instructivos Operativos`)*
1. **Asociatividad:** *"¿Cuáles son los anexos y formatos obligatorios para postular a Asociatividad?"*
2. **Gestión Empresarial (RDE 114-2026):** *"¿Qué requisitos debe cumplir el gerente en Gestión Empresarial?"*
3. **Cofinanciamiento de Gerencia:** *"¿Cuánto aporta AGROIDEAS para el sueldo del gerente y por cuántos meses?"*
4. **Formas Asociativas:** *"¿Qué es el diagnóstico organizacional en el Instructivo de Formas Asociativas?"*
5. **EEMRI 2024 (vigente por defecto):** *"¿Cuáles son los requisitos para calificar como OAM en EEMRI?"*
6. **EEMRI 2023 (cohorte histórica):** *"¿Qué establece la RDE 095-2023 de EEMRI 2023?"*
7. **Adopción de Tecnología — Gastos:** *"¿Cuáles son los gastos elegibles y no elegibles del PNT (RDE 260-2023)?"*
8. **Adopción de Tecnología — Topes UIT:** *"¿Cuál es el porcentaje de cofinanciamiento del PNT según los tramos en UIT?"*

### B. Especialistas UPP, Planeamiento y Modernización *(Filtros sugeridos: Módulos `0` al `7`)*
1. **Marco Ley 27658:** *"¿Cuál es la finalidad de la Ley N° 27658 y qué es el Valor Público?"*
2. **PNMGP 2030:** *"¿Cuáles son los 4 objetivos prioritarios y enfoques transversales de la PNMGP al 2030?"*
3. **Reglamento SAMGP:** *"¿Cuál es el rol rector de la SGP en el DS N° 123-2018-PCM y cómo se articula con CEPLAN y MEF?"*
4. **GxP — Clasificación:** *"¿Cómo se clasifican los procesos según la NT N° 002-2025-PCM/SGP?"*
5. **GxP — Criterio normativo:** *"¿Qué procesos obedecen a los sistemas administrativos, sistemas funcionales y normas sustantivas?"*
6. **GxP — 4 Fases y plazo:** *"¿Cuáles son las 4 fases de la Gestión por Procesos según la NT 002-2025 y cuál es su plazo de adecuación?"*
7. **GxP — Gobernanza:** *"¿Cuáles son las responsabilidades del Dueño del Proceso y quién aprueba el Mapa de Procesos Institucional?"*
8. **Calidad de Servicios (GCS):** *"¿Cómo se mide la satisfacción ciudadana según la Norma Técnica de Calidad de Servicios?"*
9. **Gestión del Conocimiento:** *"¿Cuáles son las 4 fases de la Gestión del Conocimiento (RSGP N° 001-2025)?"*
10. **Innovación Pública:** *"¿Cuáles son las etapas del ciclo de innovación pública según la RSGP N° 007-2025?"*
11. **Estructura del Estado:** *"¿Cuál es la diferencia entre el ROF y el MOP según los lineamientos de organización?"*

### C. Equipos TIC, Transformación Digital y Desarrollo *(Filtro sugerido: `9. Inteligencia Artificial`)*
1. **Ley N° 31814:** *"¿Cuáles son los principios de la Ley N° 31814 y quién es la Autoridad Nacional de IA?"*
2. **Gobernanza DS 115-2025-PCM:** *"¿Qué roles institucionales establece el DS N° 115-2025-PCM para gobernar proyectos de IA?"*
3. **Clasificación de riesgos:** *"¿Cómo clasifica los riesgos de IA el Reglamento de la Ley N° 31814 (DS N° 115-2025-PCM)?"*
4. **Búsqueda por artículo exacto:** *"¿Qué establece el Artículo 23 del DS N° 115-2025-PCM sobre uso indebido de la IA?"*
5. **ENIA 2026-2030:** *"¿Cuáles son los 4 ejes estratégicos de la ENIA 2026-2030 (RM N° 152-2026-PCM)?"*
6. **Norma ISO/IEC 42001:** *"¿Para qué sirve la norma ISO 42001 y a quién aplica un SGIA?"*
7. **Prompting institucional:** *"¿Qué técnicas de ingeniería de prompts recomienda la guía de documentos con IA?"*
8. **Metodología SIPA:** *"¿Cuáles son las fases del SIPA para prototipos de aplicaciones web con IA?"*
9. **Herramientas técnicas TI:** *"¿Cómo se integran Gemini, NotebookLM y Antigravity en el flujo técnico de AGROIDEAS?"*

---

## 8. Preguntas bajo `5W+2H` y Respuestas Ejecutivas Directas (`v2026.13`)

A partir de la versión **`v2026.13`**, las **11/11 Skills Normativas** reconocen consultas formuladas desde cualquiera de las 7 dimensiones **`5W+2H`** (*Qué, Por qué/Para qué, Quién, Dónde, Cuándo, Cómo, Cuánto*) gracias al enriquecimiento de `question_patterns`, pero el Asistente Virtual responde **siempre en estilo ejecutivo, directo y natural** (párrafos claros y viñetas temáticas, sin etiquetas mecánicas tipo formulario salvo que pidas explícitamente formato `5W+2H`).

| Tipo de consulta | Cómo detectarlo en tu pregunta | Estilo de respuesta esperado | Ejemplo listo para usar |
| :--- | :--- | :--- | :--- |
| **Conceptual / puntual** | *"¿Qué es...?"*, *"¿Cuál es la finalidad...?"*, *"¿Cuáles son los tipos...?"* | **Ejecutivo directo**, conciso y con cita exacta `#page=N`. | *"¿Cuál es la finalidad de la Ley N° 27658?"* |
| **Operativa / implementación (`5W+2H`)** | *"¿Cómo implementar/ejecutar...?"*, *"¿Quién aprueba/lidera...?"*, *"¿Qué anexos, plazos o criterios...?"* | **Prosa ejecutiva directa** con párrafos y viñetas temáticas naturales (*solo usa etiquetas `Qué:/Por qué:/Quién:` si el usuario pide formato `5W+2H` explícito*). | *"¿Cómo presentar, evaluar y ejecutar un proyecto de Innovación Pública (NT N° 003-2025)?"* |

**Ejemplos operativos `5W+2H` habilitados en Ola 1:**
- **M3 Procesos:** *"¿Cómo implementar y actualizar la Gestión por Procesos (NT N° 002-2025)?"*
- **M4 Calidad:** *"¿Cómo implementar la Evaluación y Mejora de Calidad de Servicios (NT N° 001-2022)?"*
- **M5 Conocimiento:** *"¿Cómo implementar las 6 fases de Gestión del Conocimiento (NT N° 001-2025)?"*
- **M6 Innovación:** *"¿Cuál es el plazo y puntaje de evaluación de una Ficha de Iniciativa de Innovación Pública (FIIP)?"*
- **M10 AGROIDEAS:** *"¿Cómo se articula el SAMGP en la estructura funcional de AGROIDEAS (MOP RM N° 0188-2025)?"*

**Ejemplos operativos `5W+2H` habilitados en Ola 2:**
- **M0 Marco General:** *"¿Cómo se aplica la Ley N° 27658 y qué plazos fija el DS N° 030-2002-PCM?"*
- **M1 PNMGP 2030:** *"¿Cómo implementar y hacer seguimiento a la PNMGP al 2030 (DS N° 103-2022-PCM)?"*
- **M2 Reglamento SAMGP:** *"¿Cómo se implementa y articula el SAMGP en una entidad pública?"*
- **M7 Organización Estado:** *"¿Cómo elaborar y aprobar un ROF o MOP y determinar niveles organizacionales (DS N° 054-2018 y OTV 2025)?"*
- **M8 Instructivos (GE y PNT):** *"¿Cómo tramitar paso a paso el incentivo de Gestión Empresarial (RDE N° 114-2026)?"* · *"¿Cuál es el proceso y escala de cofinanciamiento del PNT — Adopción de Tecnología (RDE N° 260-2023)?"*
- **M9 Inteligencia Artificial:** *"¿Cuál es el cronograma obligatorio y pasos para implementar la IA en entidades públicas (DS N° 115-2025-PCM)?"*

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
