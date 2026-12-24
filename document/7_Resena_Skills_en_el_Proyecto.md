# Reseña Técnica: Cómo Funcionan las Skills en el Proyecto

> **Versión documentada:** `2026.9`  
> **Propósito:** Explicar de forma clara e independiente qué son las *Skills*, por qué se adoptó una arquitectura propia inspirada en la revelación progresiva (*Progressive Disclosure*), cómo se diferencian las Skills de desarrollo de las de producción y cómo se estructuran internamente.  
> **Documento complementario:** Para la arquitectura completa del motor de respuestas y la interfaz del chatbot, véase [`6_Arquitectura_Componentes_Chatbot.md`](./6_Arquitectura_Componentes_Chatbot.md).

---

## 1. ¿Qué es una *Skill* y qué problema resuelve?

Tradicionalmente, cuando se quiere que una IA responda sobre libros o normas extensas, se cae en el problema conocido como ***Context Stuffing*** (volcar documentos completos en la ventana de contexto). Eso produce tres efectos graves:

- **Costo excesivo de tokens** (se paga por leer cientos de páginas en cada pregunta).
- **Lentitud y ruido** (artículos irrelevantes compiten con la respuesta correcta).
- **Alucinaciones y pérdida de precisión** (el modelo mezcla normas o inventa detalles).

El patrón de ***Skills* con Revelación Progresiva (*Progressive Disclosure*)** —popularizado en la comunidad por herramientas como `book-to-skill`— resuelve esto compilando el conocimiento una sola vez en **dos capas**:

1. **Un índice ligero y permanente** (qué temas existen y qué reglas generales rigen cada uno).
2. **Módulos especializados bajo demanda** (capítulos, artículos, glosarios y reglas de decisión que **solo se abren cuando la pregunta los necesita**).

---

## 2. Distinción Fundamental: Las 2 Familias de *Skills* en Este Proyecto

En este repositorio conviven **dos tipos completamente distintos de Skills**. Confundirlos es común, pero cumplen roles, formatos y ciclos de vida totalmente separados:

| Criterio | 1. Skills de Ingeniería de Software (Desarrollo) | 2. Skills Normativas SAMGP (Producción) |
| :--- | :--- | :--- |
| **Ubicación** | `.agents/skills/` | `data/skills/` (+ índice ejecutivo en `data/chatbot_knowledge.json`) |
| **Formato** | Markdown (`SKILL.md` y referencias) | JSON estructurado y compacto (`index_router.json` y `skill_00..09_*.json`) |
| **¿Quién las consume?** | El asistente de programación en el entorno local (**Google Antigravity / Gemini CLI**) | El **aplicativo web en producción** (`js/chatbot-engine.js` en el navegador del ciudadano o servidor público) |
| **¿Qué contienen?** | Reglas de programación, diseño UI, arquitectura, pruebas, limpieza de código (`clean-code`, `architecture`, `frontend-design`, etc.) | Normas jurídicas y técnicas de AGROIDEAS/PCM: Ley N° 27658, PNMGP 2030, NT 2025, Instructivos Operativos y Marco de IA (Ley N° 31814 / DS N° 115-2025 / ENIA) |
| **¿Se suben a GitHub / Producción?** | **NO** (excluidas en `.gitignore` y desvinculadas con `git rm -r --cached .agents`; solo permanecen en la PC de desarrollo) | **SÍ** (son activos declarativos esenciales del aplicativo web) |

> **Nota sobre `document/`:** Los archivos Markdown de la carpeta `document/` (como este documento) tampoco son consumidos por el chatbot en tiempo de ejecución; son manuales técnicos para desarrolladores humanos, OTI y futuras auditorías del sistema.

---

## 3. Anatomía Interna de una Skill Normativa (`data/skills/skill_XX_*.json`)

Cada una de las **10 Macro-Skills** (`skill_00` a `skill_09`) replica lo mejor del modelo `book-to-skill` adaptado al navegador en **5 bloques JSON homogéneos**:

```json
{
  "skill_meta": {
    "skill_id": "skill_03_gestion_procesos",
    "order": 3,
    "category": "gestion_procesos",
    "name": "3. Gestión por Procesos (GxP)",
    "version": "2026.9",
    "sources_count": 17,
    "total_nodes": 168,
    "curated_nodes": 3,
    "extracted_nodes": 165,
    "glossary_count": 15
  },
  "decision_rules": [
    "La NT N° 002-2025-PCM/SGP deroga la NT N° 001-2018-PCM/SGP y otorga 180 días hábiles de adecuación.",
    "El ciclo oficial consta de 4 fases: Identificación, Implementación, Evaluación y Mejora."
  ],
  "glossary": [
    {
      "term": "Procesos Operativos o Misionales",
      "definition": "Procesos que elaboran los productos (bienes, servicios o regulaciones) previstos por la entidad.",
      "source": "NT N° 002-2025-PCM/SGP",
      "page": 23
    }
  ],
  "normative_sources": [
    {
      "title": "NT-N-002-2025-pcm-sgp-f-f",
      "pdf_path": "MARCO NORMATIVO SAMGP 2026/3. NT GESTIÓN POR PROCESOS/GxP_3 - NT-N-002-2025-pcm-sgp-f-f.pdf",
      "sha256": "16225c398c24",
      "extraction_mode": "text",
      "page_count": 32,
      "nodes_generated": 34
    }
  ],
  "knowledge_nodes": [
    {
      "id": "node_005",
      "tier": "curated",
      "page": 10,
      "title": "Clasificación de los Procesos en las Entidades Públicas (NT N° 002-2025-PCM/SGP)",
      "quick_prompt": "¿Cómo se clasifican los procesos según la NT N° 002-2025-PCM/SGP?",
      "pdf_path": "MARCO NORMATIVO SAMGP 2026/3. NT GESTIÓN POR PROCESOS/GxP_3 - NT-N-002-2025-pcm-sgp-f-f.pdf",
      "keywords": ["clasificacion de procesos", "normas sustantivas", "sistemas administrativos", "sistemas funcionales"],
      "answer": "<p>HTML institucional verificado...</p>"
    }
  ]
}
```

### ¿Qué función cumple cada bloque?
1. **`skill_meta` (Identidad y auditoría):** Declara qué módulo es, su versión (`2026.9`) y cuántos PDFs, nodos curados, nodos extraídos y términos de glosario contiene.
2. **`decision_rules` (La "chuleta" operativa):** Condensación de reglas críticas (plazos, topes en UIT, porcentajes de elegibilidad, clasificaciones de riesgo y entes rectores) que se inyectan directamente en el prompt cuando Gemini está activo.
3. **`glossary` (Glosario normativo):** Términos y acrónimos oficiales extraídos de las secciones de definiciones con su fuente y página.
4. **`normative_sources` (Trazabilidad documental):** Inventario verificable de cada PDF perteneciente a la Skill con su huella `sha256`, número de páginas, modo de extracción (`text`, `scanned_metadata`, `deduplicated`) y cohorte (`2023` vs `2024`).
5. **`knowledge_nodes` (El conocimiento consultable en dos niveles):**
   - **Nodos curados (`tier: "curated"` — 34 en total):** Síntesis expertas redactadas para responder con exactitud las consultas transversales más frecuentes (ej. clasificación de procesos, 4 fases GxP, OAM 70%, riesgos de IA).
   - **Nodos extraídos (`tier: "extracted"` — 2,212 en total):** Fragmentos granulares segmentados automáticamente por artículo, capítulo, fase o anexo, con enlace exacto `#page=N` al PDF original.

---

## 4. ¿Por qué una Arquitectura Propia en vez de Copiar `book-to-skill`?

| Aspecto | `book-to-skill` estándar | Arquitectura propia SAMGP (`tools/build_samgp_skills.py`) |
| :--- | :--- | :--- |
| **Escala documental** | Pensada para convertir **1 libro técnico = 1 Skill**. Con 90 PDFs se crearían 90 índices gigantes. | Jerarquía de **2 niveles**: `1` enrutador maestro + **10 Macro-Skills temáticas** que agrupan los **90 PDFs únicos**. |
| **Entorno de ejecución** | Genera Markdown para agentes de terminal/CLI. | Genera **JSON compacto** consumido nativamente por JavaScript en cualquier navegador (*Backend-Less*). |
| **Rigor jurídico** | No distingue normas vigentes de derogadas ni cohortes anuales. | Deduplicación `SHA-256`, exclusión previa de derogados, separación de cohortes (`EEMRI 2023` vs `2024`) y enlaces directos `#page=N`. |
| **Precisión en búsquedas en español** | Depende de la lectura libre del LLM CLI. | Motor determinístico propio con **stemming español**, **citación normativa acotada** (evita que códigos como `NT 002-2025` ahoguen la intención) y soporte para PDFs escaneados. |

---

## 5. Eficiencia Cuantificada en el Proyecto (`v2026.9`)

| Métrica | Valor real verificado |
| :--- | :--- |
| **Acervo físico en PDF** | `163.22 MB` (`91` PDFs en disco / `90` únicos por SHA-256) |
| **Peso total de las 10 Skills JSON compiladas** | `~5.87 MB` en disco (`4.6 KB` la más pequeña, `1.63 MB` la mayor) |
| **Carga inicial en el navegador (`LocalStorage`)** | `16.1 KB` (`index_router.json`) + `34` nodos curados (`chatbot_knowledge.json`), muy por debajo del límite de `5 MB` |
| **Módulos descargados por consulta típica** | `1` a `3` Skills en caché RAM (no se recargan en consultas sucesivas) |
| **Contexto enviado a Gemini (cuando está activo)** | `~2,500–3,500` tokens (`decision_rules` + glosario + Top-4 nodos), frente a cientos de miles de tokens de PDFs crudos (**reducción > 50×**) |

---

## 6. Inventario Actual de las 10 Macro-Skills (`v2026.9`)

| ID | Archivo en `data/skills/` | PDFs únicos | Nodos totales (curados + extraídos) | Tamaño |
| :---: | :--- | :---: | :---: | :---: |
| **M0** | `skill_00_marco_modernizacion.json` | 2 | `56` (`2 + 54`) | 126.8 KB |
| **M1** | `skill_01_politica_2030.json` | 5 | `550` (`2 + 548`) | 1,666.5 KB |
| **M2** | `skill_02_reglamento_samgp.json` | 1 | `2` (`1 + 1`) | 4.6 KB |
| **M3** | `skill_03_gestion_procesos.json` | 17 | `168` (`3 + 165`) | 447.8 KB |
| **M4** | `skill_04_gestion_calidad.json` | 4 | `42` (`1 + 41`) | 105.7 KB |
| **M5** | `skill_05_gestion_conocimiento.json` | 5 | `82` (`1 + 81`) | 203.9 KB |
| **M6** | `skill_06_innovacion_publica.json` | 15 | `231` (`1 + 230`) | 580.1 KB |
| **M7** | `skill_07_organizacion_estado.json` | 5 | `292` (`1 + 291`) | 751.8 KB |
| **M8** | `skill_08_instructivos_agroideas.json` | 23 | `255` (`14 + 241`) | 657.3 KB |
| **M9** | `skill_09_inteligencia_artificial.json` | 13 | `568` (`8 + 560`) | 1,461.9 KB |
| **Total** | **10 Skills + `index_router.json` (`16.1 KB`)** | **90** | **`2,246` (`34 + 2,212`)** | **`~5.87 MB`** |

---

## 7. Decisión Arquitectónica `v2026.13`: `5W+2H` en la Entrada (`question_patterns`) y Salida Ejecutiva Directa

En la evaluación real de respuestas del chatbot (`v2026.12` frente a `v2026.10`), se comprobó que imprimir etiquetas rígidas (`Qué: / Por qué: / Quién: / Dónde: / Cuándo: / Cómo:`) dentro del campo `answer` resulta repetitivo y confuso para el usuario. Por ello, en **`v2026.13`** se adoptó la arquitectura óptima:

- **Inmutabilidad:** los **`2,259` nodos extraídos** directamente de los PDFs permanecen intactos como sustento jurídico con sus enlaces exactos `#page=N`.
- **`5W+2H` en `question_patterns` (Entrada):** los **56 nodos curados** de las **11/11 Skills** incorporan variantes naturales de las 7 dimensiones (*Qué, Por qué/Para qué, Quién, Dónde, Cuándo, Cómo, Cuánto*) en `question_patterns` y `keywords`, activando el bono `+12.0` de enrutamiento en `js/chatbot-engine.js`.
- **Prosa ejecutiva directa en `answer` y en el prompt de Gemini (Salida):** se conserva el 100% de hechos, plazos, anexos y tablas corregidas de Ola 1 y Ola 2 (`node_004` SGTD, `node_007` 6 fases, `node_012_b` `80%/65%/50%` hasta `12 UIT/año`, `node_015_b` Tabla 3 `<125 / 125–286 / >286 UIT`), redactados de forma natural y directa. El formato `5W+2H` explícito solo se usa si el usuario lo pide literalmente.

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
