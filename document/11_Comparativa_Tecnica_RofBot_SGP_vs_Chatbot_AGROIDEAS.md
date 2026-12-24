# 11. Comparativa Técnica: RofBot IA (SGP–PCM) vs. Asistente Virtual SAMGP (AGROIDEAS)

> **Alcance:** Evaluación arquitectónica, funcional, de seguridad (OWASP) y de experiencia de usuario entre **RofBot IA V. 2.0.0** (desarrollado por la Secretaría de Gestión Pública y la OGTI de la PCM) y el **Asistente Virtual SAMGP `v2026.13`** del Portal de Modernización de **AGROIDEAS**.  
> **Fuentes primarias verificadas:**
> - Nota oficial PCM: https://www.gob.pe/institucion/pcm/noticias/1114614-pcm-lanza-rofbot-la-interfaz-de-mensajeria-que-contribuira-en-el-diseno-de-las-herramientas-de-gestion-del-estado *(lanzamiento 23/02/2025 vía WhatsApp `908 842 200`, evolucionado a RofBot IA Web)*.
> - Inspección técnica estática de la compilación web de RofBot IA (carpeta local excluida por `.gitignore`: `.Test_Chatbot/prueba_01.html` y `.Test_Chatbot/main-INBV3HKM.js`).
> - Código fuente en producción de AGROIDEAS: [`chatbot.html`](../chatbot.html), [`js/chatbot-engine.js`](../js/chatbot-engine.js), [`data/skills/`](../data/skills/) (`v2026.13`) y Proxy Serverless v6 (`tools/google_apps_script_gemini_proxy.gs`, documentado en [`10_Proxy_Serverless_Gemini_Chatbot.md`](./10_Proxy_Serverless_Gemini_Chatbot.md)).  
> **Última actualización:** 24/12/2026

---

## 1. Resumen Ejecutivo y Contexto Institucional

Ambas soluciones responden al mandato de la **Política Nacional de Modernización de la Gestión Pública al 2030 (DS N° 103-2022-PCM)** para acercar la normativa del Estado a servidores públicos y ciudadanía mediante interfaces conversacionales apoyadas en Inteligencia Artificial. Sin embargo, parten de **arquitecturas y alcances sustancialmente distintos**:

- **RofBot IA (SGP–PCM):** Nació el **23 de febrero de 2025** como bot de mensajería automática en **WhatsApp (`908 842 200`)** y evolucionó hacia una **aplicación web *stateful* (Angular 20.3.4 + API REST en `apirofbotia.pcm.gob.pe`)** centrada en un único eje especializado (**estructura, organización y funcionamiento del Estado: ROF, MOP, LOPE, LOM y DS N° 054-2018-PCM**), con registro obligatorio previo de ciudadanos/entidades, reCAPTCHA v3 y persistencia centralizada de consultas para estadística y derivación a especialistas de la SGP.
- **Asistente Virtual SAMGP (AGROIDEAS):** Diseñado bajo filosofía **Serverless / Backend-Less & Zero-Build (HTML5 + Tailwind CSS + Vanilla JS + Proxy Google Apps Script `PropertiesService`)**, cubre **los 11 módulos del ecosistema institucional SAMGP 2026** (`95` PDFs en disco / `94` únicos SHA-256, `2,315` nodos progresivos y `334` patrones `5W+2H`), ofrece **acceso inmediato sin login ni CAPTCHA**, sanitización **DOMPurify**, trazabilidad a **página exacta (`#page=N`)** y **resiliencia dual (Gemini en vivo + fallback automático local)**.

---

## 2. Diagrama Arquitectónico Comparativo

```mermaid
flowchart LR
    subgraph ROF["RofBot IA V.2.0.0 (SGP-PCM) — Stateful"]
        direction TB
        RU["Usuario (Login obligatorio + DNI/CE + reCAPTCHA v3)"]
        RFE["Frontend Angular 20.3.4 SSG\n(main-INBV3HKM.js ~718 KB\nTailwind + Bootstrap 4 + ngx-select)"]
        RBE["API REST PCM\napirofbotia.pcm.gob.pe/api/v1\n(JWT en localStorage)"]
        RDB[("BD Consultas & Usuarios\n(Panel Admin externo)")]
        RLLM["Motor IA / RAG en servidor\n(caja negra + 12 PDFs estáticos)"]
        RU --> RFE
        RFE -->|"1. POST /inquiries/\n2. POST /ai/chat\n3. PUT /inquiries/messages/{id}"| RBE
        RBE --> RDB
        RBE --> RLLM
    end

    subgraph AGR["Asistente SAMGP v2026.13 (AGROIDEAS) — Serverless"]
        direction TB
        AU["Servidor Público / Ciudadano\n(Acceso directo, sin login)"]
        AFE["Frontend Estático Zero-Build\n(chatbot.html + chatbot-engine.js\nTailwind + DOMPurify + Voz es-PE)"]
        ASK[("11 Macro-Skills Progresivas\nindex_router.json 20.1 KB\n94 PDFs únicos / 2,315 nodos")]
        APX["Proxy Serverless Seguro v6\nGoogle Apps Script\nPropertiesService + Rate-Limit"]
        ALLM["Cascada Google Gemini\n3.5-flash-lite → flash-latest → 2.5-flash"]
        AU --> AFE
        AFE <-->|"Lazy-Fetch + Scoring local\n(Fallback automático)"| ASK
        AFE -->|"1. POST text/plain\n(sin preflight CORS)"| APX
        APX --> ALLM
    end
```

---

## 3. Matriz Comparativa Técnica Integral (15 Dimensiones)

| # | Dimensión Técnica | RofBot IA V. 2.0.0 (SGP–PCM) | Asistente Virtual SAMGP `v2026.13` (AGROIDEAS) |
| :-: | :--- | :--- | :--- |
| **1** | **Origen y canales** | Lanzado el 23/02/2025 vía **WhatsApp (`908 842 200`)**; evolucionado a web (`V. 2.0.0`, OGTI–PCM © 2026). | Portal web estático en **GitHub Pages** (Zero-Build), integrado al Portal de Modernización, Repositorio y Micro-Cursos. |
| **2** | **Alcance normativo** | **1 eje temático:** estructura, organización y funcionamiento del Estado (ROF, MOP, DS 054-2018-PCM, Directiva 002-2021-SGP, LOPE, LOM). | **11 módulos integrales (`0.` a `10.`):** Ley 27658, PNMGP 2030, Reglamento SAMGP, Procesos, Calidad, Conocimiento, Innovación, Organización, Instructivos AGROIDEAS, IA (Ley 31814 / DS 115-2025-PCM) y MOP/Estructura AGROIDEAS. |
| **3** | **Corpus documental visible** | **12 PDFs estáticos** listados en `app-right-sidebar` (`assets/pdf/...`; incluye `Ley_26758.pdf` y archivos duplicados). | **95 PDFs en disco (94 únicos SHA-256)** compilados en **11 Macro-Skills (`2,315` nodos: `56` curados + `2,259` extraídos literales)** y **`334` `question_patterns` (`5W+2H`)**. |
| **4** | **Stack frontend** | **Angular `20.3.4`** (`ng-server-context="ssg"` con Beasties critical CSS), Signals + RxJS + Tailwind CSS + **Bootstrap `4.0.0`** CDN + `ngx-select-ex`. | **HTML5 + Tailwind CSS CDN + Vanilla JS** (`chatbot-engine.js`, cero framework, cero bundler) + Lucide Icons + DOMPurify. |
| **5** | **Peso JS / compilación** | Bundle único `main-INBV3HKM.js` de **`718 KB`**; requiere pipeline de build Angular SSG. | **`0` paso de build** (`Zero-Build`); `index_router.json` pesa **`20.1 KB`** y cada Skill se carga bajo demanda (*lazy-fetch*, `6.04 MB` total en disco). |
| **6** | **Arquitectura backend** | **Stateful tradicional:** API REST propia (`https://apirofbotia.pcm.gob.pe/api/v1`) + panel administrativo (`https://aesa.epp.itsinfinity.org/`). | **Serverless Backend-Less:** Proxy **Google Apps Script v6** (`PropertiesService` + `CacheService` + `LockService`) + Google Sheets para derivaciones. |
| **7** | **Llamadas HTTP por consulta** | **3 llamadas encadenadas:** `POST /inquiries/` → `POST /ai/chat` → `PUT /inquiries/messages/{id_detalle}`. | **1 sola llamada:** `POST` (`text/plain;charset=utf-8` sin preflight CORS) al Proxy Serverless v6; **`0` llamadas** en modo local. |
| **8** | **Persistencia y auditoría** | **Centralizada en BD** por usuario/consulta (historial recuperable entre dispositivos, panel de gestión para SGP). | **Local-First (`LocalStorage`)** en el navegador; sin base de datos central del chat (las derivaciones formales sí se registran en Google Sheets `Mensajes_Contacto` con ticket). |
| **9** | **Acceso y fricción inicial** | **Barrera obligatoria:** formulario *Persona Natural* (DNI/CE, nombres, región, email con `onpaste="return false"`) o *Persona Jurídica* + **reCAPTCHA v3**. | **Acceso inmediato (0 fricción):** sin registro, sin DNI y sin CAPTCHA; listo para consultar al abrir la página. |
| **10** | **Motor RAG/IA y fallback** | RAG/LLM en backend (no auditable desde cliente). **Sin fallback local:** ante error HTTP `0/429/401/403/422` muestra tarjeta de error. | **RAG progresivo transparente** (stemming español, citas normalizadas, `EEMRI 2023 vs. 2024`) + **cascada 3 modelos Gemini** (`3.5-flash-lite` → `flash-latest` → `2.5-flash`) + **rescate `topNodes[0].node.answer`** + **fallback automático local**. |
| **11** | **Memoria multi-turno** | **Ventana deslizante *stateless*:** `MAX_HISTORY_LENGTH = 10` (`role: user/model`, `content`). | **Dual:** ventana deslizante *stateless* (`MAX_HISTORY_TURNS = 10`) hacia Gemini + **arrastre temático ligero (`lastTurnContext`)** en modo local. |
| **12** | **Estructura de respuesta y truncado** | 4 bloques (`key_point`, `main_response`, `practical_tip`, fuentes); `TRUNCATION_CHAR_LIMIT = 1150` medido sobre **`main_response.length` (HTML crudo)**. | 4 bloques con **estilo ejecutivo directo (`ejecutivo-directo-v2026.13`)**; truncado `> 1,150` medido sobre **texto plano** (no corta respuestas cortas con etiquetas HTML). |
| **13** | **Seguridad XSS y OWASP** | ⚠️ Usa `bypassSecurityTrustHtml(i.data.main_response)` **sin sanitizador cliente**; token **JWT Bearer en `localStorage`**. | ✅ Sanitización estricta **DOMPurify**; **`GEMINI_API_KEY` aislada en `PropertiesService`**; rate-limiting atómico (`25/min`, `800/día`); *system prompt* fijado en servidor. |
| **14** | **Trazabilidad, voz y exportación** | Lista lateral de `12` PDFs sin salto a página exacta; copia al portapapeles; **sin voz** y **sin exportación `.TXT`** de la sesión. | Enlace directo a **página exacta (`pdf_path#page=N`)**; copia estructurada por burbuja; **dictado por voz (`es-PE`)**; **exportación `.TXT`** de la conversación; modal buscable de FAQs. |
| **15** | **Costo operativo (TCO)** | **Alto / institucional:** servidores API + BD + reCAPTCHA + WhatsApp Business API + mantenimiento Angular/backend OGTI. | **S/. 0.00 en hosting e infraestructura** (GitHub Pages + Google Apps Script + Google Sheets + cuotas gratuitas/institucionales de Gemini). |

---

## 4. Análisis Técnico Detallado por Capa

### 4.1. Capa Frontend y Experiencia de Usuario
- **RofBot IA** emplea una arquitectura empresarial basada en **Angular 20.3.4** con `10` componentes (`app-login-page`, `app-consultant-form`, `app-consultation-page`, `app-left-sidebar`, `app-chat-area`, `app-right-sidebar`, `app-modal`, etc.). Destaca el pre-renderizado crítico con Beasties (`data-beasties-container`), aunque mezcla **Tailwind CSS** y **Bootstrap `4.0.0`** en la misma vista, lo que eleva la complejidad CSS y produce un bundle JavaScript de **`718 KB`**.
- **AGROIDEAS** opta por **Vanilla JS sin compilación**: el archivo `js/chatbot-engine.js` se ejecuta directamente en el navegador, la navegación inicia instantáneamente y el enrutador `index_router.json` (`20.1 KB`) evita descargar los `6.04 MB` completos de Skills salvo cuando el tema se consulta. Además integra **entrada por voz (`Web Speech API`, `es-PE`)**, **exportación `.TXT`**, **contador accesible (`aria-live="polite"`)** y **bloqueo anti-doble envío (`isProcessing`)**.

### 4.2. Capa Backend y Ciclo de Vida de la Consulta
En `.Test_Chatbot/main-INBV3HKM.js` se observa que **cada pregunta en RofBot IA dispara una cadena secuencial de 3 peticiones HTTP**:
1. `POST /api/v1/inquiries/` — crea el registro de consulta y obtiene `id_detalle`.
2. `POST /api/v1/ai/chat` — envía `{ question, history }` (últimos 10 turnos) y espera la respuesta del modelo.
3. `PUT /api/v1/inquiries/messages/{id_detalle}` — persiste `s_respuesta` serializada en la base de datos.

En contraste, el **Asistente Virtual SAMGP** ejecuta:
1. Recuperación determinística local en el navegador (**`0 ms` de red** si la Skill ya está en caché de memoria) seleccionando los `Top-4` nodos + `decision_rules` + `glossary`.
2. **Una sola llamada `POST`** (`text/plain;charset=utf-8` para evitar *CORS preflight* `OPTIONS` en Apps Script) al **Proxy Serverless v6**, con timeout de `45 s`, `MAX_NODE_BODY_CHARS: 2600` y `maxOutputTokens: 1500`.
3. Si el proxy o Gemini fallan (red, cuota `429`, `503` o candidato vacío), el sistema **no interrumpe al usuario**: rescata `topNodes[0].node.answer` o degrada silenciosamente a las **11 Skills locales**.

> [!NOTE]
> **Trade-off principal:** El diseño *stateful* de RofBot IA permite a la SGP contar con **analítica histórica centralizada, sesiones multi-dispositivo y panel de administración**, mientras que el diseño *Serverless Local-First* de AGROIDEAS maximiza **disponibilidad, privacidad sin recolección de DNI/correo, velocidad de despliegue y costo S/. 0.00**.

### 4.3. Motor de Conocimiento y Control de Calidad Normativa
- **RofBot IA** mantiene los `12` PDFs estáticos en `assets/pdf/` únicamente como enlaces de lectura en la barra derecha (se detectó incluso un nombre con errata `Ley_26758.pdf` en lugar de `Ley_27658.pdf` y archivos duplicados entre `Lineamientos_02-2020-SGP` y `RSGP_N__005-2020`). El proceso interno de recuperación e indexación en servidor no es transparente ni auditable desde el cliente.
- **AGROIDEAS** implementa **Macro-Skills Progresivas versionadas (`v2026.13`)**: cada respuesta separa la capa de **nodos curados (`56`, verificados contra texto oficial)** de los **nodos extraídos literales (`2,259`, inmutables por PDF)**. Asimismo, el sistema **aísla cohortes históricas** (`EEMRI 2023` vs. `EEMRI 2024`), separa la puntuación de citaciones normativas de la intención semántica y traslada la metodología **`5W+2H` a los `334` `question_patterns` de entrada** (en lugar de forzar formularios robóticos `Qué:/Por qué:/Quién:` en la respuesta).

### 4.4. Análisis de Seguridad (OWASP Top 10:2025)

| Vector de Riesgo | Evaluación en RofBot IA (SGP–PCM) | Evaluación en AGROIDEAS (`v2026.13`) |
| :--- | :--- | :--- |
| **XSS (Inyección HTML)** | **⚠️ Riesgo Medio–Alto:** Usa `this.sanitizer.bypassSecurityTrustHtml(i.data.main_response)` directamente sobre la salida del backend/LLM (y también en `ngx-select`). Si un *prompt injection* introduce HTML malicioso en la respuesta, se renderiza sin filtrar. | **✅ Mitigado:** Toda salida HTML del LLM y del modo local pasa por **DOMPurify** con lista blanca de etiquetas antes de insertarse en el DOM; mensajes del usuario se escapan como texto plano. |
| **Exposición de secretos / tokens** | **⚠️ Riesgo Bajo–Medio:** Almacena el **JWT Bearer en `localStorage`** (accesible por cualquier script en caso de XSS). La `recaptchaSiteKey` es pública por diseño. | **✅ Mitigado:** La `GEMINI_API_KEY` reside **exclusivamente en `PropertiesService`** del servidor Google Apps Script; nunca viaja al navegador ni a Git. |
| **Prompt Injection / Deriva de rol** | Controlado en backend (no verificable desde el frontend). | **✅ Mitigado:** El cliente **no envía `systemInstruction`**; el Proxy v6 lo fija en servidor (`ejecutivo-directo-v2026.13`) con tope estricto de `query` (`1,000` chars) y nodos. |
| **Abuso / DoS / Cuotas** | **✅ Fuerte:** Google reCAPTCHA v3 + respuestas `429` en `/consultants/`, `/ai/chat` y `/notifications/send-to-specialist`. | **✅ Adecuado para escala institucional:** Rate-limiting atómico con `CacheService` + `LockService` (`25 req/min`, `800 req/día`) + `AbortController` (`45 s`). |
| **Privacidad de datos personales (Ley N° 29733)** | **Exige datos sensibles (DNI/CE, nombres, email, región)** al ingreso bajo fines estadísticos. | **Minimización por diseño (*Privacy by Design*):** el chat no solicita DNI, correo ni registro; solo el formulario voluntario de contacto/escalamiento recopila datos de contacto. |

---

## 5. Prácticas Adoptadas de RofBot IA y Mejoras Aplicadas en AGROIDEAS

Durante la evolución de `v2026.9` a `v2026.13`, el equipo de AGROIDEAS evaluó el código de RofBot IA y **adoptó selectivamente sus mejores patrones conversacionales, corrigiendo sus brechas técnicas**:

| Patrón identificado en RofBot IA | Adopción / Mejora implementada en AGROIDEAS |
| :--- | :--- |
| **Respuesta estructurada en 4 bloques** (`key_point`, `main_response`, `practical_tip`, fuentes) | Implementada en `aiMsg.structured` tanto en modo local como en Gemini Live, **refinada en `v2026.13`** a prosa ejecutiva directa (sin etiquetas mecánicas `Qué:/Por qué:/Quién:`). |
| **Calibración epistémica** (`success` / `no_data` / `error`) | Replicada con encabezados diferenciados y **bandera `canEscalate`**, añadiendo rescate automático `topNodes[0].node.answer` ante candidato vacío. |
| **Memoria multi-turno *stateless* (`MAX = 10`)** | Implementada en `buildGeminiHistory()` (`MAX_HISTORY_TURNS = 10`) y **complementada** con `lastTurnContext` para repreguntas en modo local sin API. |
| **Auto-truncado a `1,150` caracteres** | **Corregido:** AGROIDEAS mide `1,150` caracteres sobre **texto plano** (no sobre `main_response.length` HTML crudo), evitando truncar respuestas breves con etiquetas `<ul>/<li>`. |
| **Modal de Consultas Frecuentes (`GET /faqs/`)** | Implementado como **`#faq-modal` buscable en tiempo real** alimentado dinámicamente desde las **11 Skills** (`getCuratedFaqs()`), sin dependencia de backend. |
| **Derivación a especialista (`/notifications/send-to-specialist`)** | Resuelto **sin duplicar código ni backend**: deep-link prellenado a [`contacto.html`](../contacto.html) (`?origen=chatbot&asunto=consulta&consulta=...`) respaldado por Google Sheets y correo de confirmación con ticket. |
| **Renderizado HTML** (`bypassSecurityTrustHtml`) | **Reemplazado por `DOMPurify`** para neutralizar XSS proveniente de respuestas LLM. |

---

## 6. Fortalezas y Brechas de Cada Plataforma

### ¿Dónde sobresale RofBot IA (SGP–PCM)?
1. **Multicanalidad ciudadana (WhatsApp + Web):** El canal WhatsApp (`908 842 200`) facilita adopción masiva desde dispositivos móviles sin abrir navegador.
2. **Trazabilidad y analítica centralizada:** Al persistir cada consulta en base de datos, la SGP puede medir brechas normativas reales por región, tipo de entidad y tema (panel administrativo `OGTI`).
3. **Protección anti-bot empresarial:** reCAPTCHA v3 y autenticación por token reducen automatizaciones abusivas en un portal nacional abierto.

### ¿Dónde sobresale el Asistente SAMGP (AGROIDEAS)?
1. **Cobertura temática 11× más amplia:** No solo cubre ROF/MOP, sino todo el ciclo SAMGP 2026, instructivos operativos de AGROIDEAS, marco de IA y estructura interna (MOP `RM N° 0188-2025-MIDAGRI`).
2. **Trazabilidad documental auditable (`#page=N`):** Cada afirmación enlaza directamente al documento oficial y página exacta, y separa explícitamente las cohortes `EEMRI 2023` vs. `EEMRI 2024`.
3. **Disponibilidad continua y S/. 0.00:** Funciona incluso si Gemini cae o alcanza cuota (fallback local determinístico), sin servidores ni bases de datos que administrar.
4. **Higiene de seguridad superior en cliente:** Sin `bypassSecurityTrustHtml`, sin `localStorage` JWT y sin recolección obligatoria de DNI.

---

## 7. Hoja de Ruta Recomendada para OTI AGROIDEAS

1. **Corto plazo (Opcional — Telemetría sin fricción):** Registrar métricas **anónimas y agregadas** (módulo consultado, `status: success/no_data`, sin DNI ni texto sensible) mediante un evento ligero hacia Apps Script/GA4 para identificar vacíos normativos manteniendo cero fricción de acceso.
2. **Mediano plazo (Escala OTI):** Si el tráfico concurrente supera las cuotas de Apps Script (`25 req/min`, `800 req/día`), migrar `tools/google_apps_script_gemini_proxy.gs` a **Cloudflare Workers o Azure Functions** conservando **exactamente el mismo contrato JSON** (solo cambia `DEFAULT_GEMINI_PROXY_URL` en [`js/chatbot-engine.js`](../js/chatbot-engine.js)).
3. **Largo plazo (Omnicanalidad):** Evaluar un conector **WhatsApp Business / Microsoft Teams Bot** reutilizando las mismas **11 Macro-Skills JSON** como base de conocimiento única (*Single Source of Truth*) para las Unidades Regionales en campo.

---

*Unidad de Planeamiento y Presupuesto (UPP) - AGROIDEAS | Modernización del Estado 2026*
