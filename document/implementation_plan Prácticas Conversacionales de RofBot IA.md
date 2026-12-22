# Plan de Implementación: Adopción de Mejores Prácticas Conversacionales de RofBot IA en el Chatbot SAMGP (AGROIDEAS)

## 1. Objetivo y Enfoque Arquitectónico

Incorporar al **Asistente Virtual SAMGP al 2030** de AGROIDEAS ([chatbot.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/chatbot.html) + [chatbot-engine.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/chatbot-engine.js) v2026.9) los patrones de diseño conversacional y UX de mayor impacto identificados en **RofBot IA (SGP-PCM)**:

1. **Estructura de respuesta en 4 bloques con calibración epistémica** (`success`, `partial`/`no_data`, `error`).
2. **Memoria conversacional multi-turno *stateless*** (ventana deslizante de hasta `10` mensajes para Gemini + arrastre de contexto normativo en modo local sin API).
3. **Auto-truncado inteligente** (`> 1,150` caracteres de texto plano con expansión `"Ver respuesta completa ▾"` / `"Ver menos ▴"`).
4. **Copia formateada por mensaje** (botón flotante por burbuja con texto plano estructurado listo para informes o memorandos).
5. **Escalamiento humano ante ausencia de regla explícita** integrado directamente al formulario institucional real de [contacto.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/contacto.html) + [contacto-form.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/contacto-form.js) (que ya cuenta con registro real en Google Sheets, correo automático y código de ticket vía Google Apps Script).
6. **Salvaguardas de UX, seguridad y descubrimiento:** bloqueo anti-doble envío, contador `0/1000` accesible (`aria-live`), botón `"Intentar de nuevo"` en errores, sanitización **DOMPurify** (superando el anti-patrón `bypassSecurityTrustHtml` de RofBot IA), alineamiento del `tailwind.config` legacy en `chatbot.html` y modal buscable de **Consultas Frecuentes** alimentado desde las propias 10 Skills.

> [!IMPORTANT]
> **Principios no negociables:** Se preserva el 100% de la arquitectura estática *Backend-Less / Zero-Build*, el acceso sin login ni CAPTCHA, las **10 Skills progresivas (2,246 nodos / 90 PDFs)**, los enlaces directos a página exacta (`pdf_path#page=N`), la entrada por voz y la exportación `.TXT`.

---

## 2. Evaluación de Propuestas Técnicas (Decisiones de Diseño)

### Decisión 1: Generación de la Estructura de 4 Bloques (`key_point`, `main_response`, `practical_tip`, `sources`)

| Alternativa | Pros | Contras | Decisión |
| :--- | :--- | :--- | :---: |
| **Opción A:** Reescribir los 10 JSON de Skills (`2,246` nodos) para añadir campos `key_point` y `practical_tip` manualmente | Datos estáticos precalculados | Alto esfuerzo editorial, riesgo de desincronizar el generador Python de Skills y mayor tamaño de los JSON | ❌ Descartada |
| **Opción B:** **Ensamblado estructurado dinámico en runtime** en `chatbot-engine.js` aprovechando campos ya existentes (`decision_rules`, `glossary`, `tier`, `skill_meta`) + JSON estructurado en modo Gemini | **Cero cambios en los 2,246 nodos**, compatibilidad retroactiva total con historiales guardados en `LocalStorage` y extensibilidad futura si un nodo define `key_point`/`practical_tip` explícitos | En modo local, `practical_tip` depende de las `decision_rules` / glosario del módulo (mitigable con mapa curado por categoría de 10 tips operativos) | ✅ **Elegida** |

**Contrato de mensaje enriquecido (`aiMsg.structured`):**
```javascript
{
  id: "msg_ai_...",
  sender: "ai",
  text: "<p>...</p>", // Mantiene compatibilidad con historial previo y exportChatAsText()
  timestamp: "12:15",
  sources: [{ title, category, page, skill_title, pdf_path }],
  structured: {
    status: "success" | "no_data" | "error", // Calibración epistémica
    epistemicHeader: "Información normativa oficial verificada",
    key_point: "Regla o conclusión directa (1–2 líneas)",
    main_response: "<p>Desarrollo completo en HTML sanitizado...</p>",
    practical_tip: "Recomendación operativa práctica para el servidor público",
    canEscalate: false,           // true en no_data / coincidencia parcial
    originalQuery: "consulta...", // Para reintento y prellenado de derivación
    usedLiveLLM: false,
    fallbackTriggered: false
  }
}
```

**Reglas de calibración epistémica (Modo Local):**
- **`status: "success"`:** Cuando `topCandidate.score >= 6.0` (o `tier === "curated"` con `score >= 4.0`, o coincidencia fuerte de glosario `>= 8.0`). Encabezado: *"Información normativa oficial:"*.
  - `key_point`: Prioridad: `node.key_point` → primera regla relevante de `skill.decision_rules` → título estructurado del nodo + fuente.
  - `practical_tip`: Prioridad: `node.practical_tip` → segunda regla de `skill.decision_rules` (o definición de glosario asociado) → recomendación operativa por categoría (ej. verificar vigencia en el PDF enlazado y citar artículo/página exacta).
- **`status: "no_data"` (análisis parcial o fuera de alcance):**
  - *Con análisis parcial (`2.5 <= score < 6.0` en nodo `extracted`):* Encabezado *"No encontré una regla explícita exacta, pero aquí tienes la referencia más cercana:"*, muestra el extracto encontrado y activa el bloque de **Escalamiento Humano (`canEscalate: true`)**.
  - *Sin coincidencia válida (`score < 2.5`):* Encabezado *"No se encontró sustento normativo explícito en los 10 módulos SAMGP:"*, lista los 10 ámbitos cubiertos y activa el bloque de **Escalamiento Humano (`canEscalate: true`)**.
- **`status: "error"`:** Ante fallo técnico no recuperable; muestra tarjeta constructiva con botón **"Intentar de nuevo"**.

---

### Decisión 2: Memoria Multi-Turno *Stateless* (Gemini Live + Modo Local)

| Modo de Operación | Estrategia Propuesta | Detalle Técnico |
| :--- | :--- | :--- |
| **Gemini Live (`useLiveLLM: true`)** | **Ventana deslizante *stateless* (`MAX_HISTORY = 10`)** inspirada en RofBot IA | `buildGeminiHistory()` toma los últimos 10 mensajes útiles de `this.history` (excluyendo bienvenida y errores), sanitiza HTML a texto plano acotado (máx. ~600 chars por turno previo para cuidar tokens) y construye `contents[]` con `{ role: "user" \| "model", parts: [{ text }] }` + `systemInstruction` oficial y `responseMimeType: "application/json"` (con parseo defensivo y fallback a texto plano si el modelo no retorna JSON válido). |
| **Modo Local (Sin API)** | **Arrastre ligero de contexto temático (`lastTurnContext`)** | Almacena `{ category, normNumbers, skillId, topicTitle }` del último turno exitoso. Si la nueva pregunta es corta/anafórica (`semanticTokens.length <= 2` o contiene conectores de seguimiento como `"y el plazo"`, `"sus requisitos"`, `"anexos"`, `"más detalle"`, `"dame un ejemplo"`), enriquece internamente el enrutamiento con la skill/norma previa y muestra una etiqueta discreta `"Contexto continuo: [Tema]"` (reseteable con `"Nueva consulta"` o al cambiar filtro de categoría). |

---

### Decisión 3: Escalamiento Humano (*Human-in-the-loop*) sin Backend Adicional

| Alternativa | Pros | Contras | Decisión |
| :--- | :--- | :--- | :---: |
| **Opción A:** Crear un modal propio dentro de `chatbot.html` duplicando la lógica de `contacto-form.js` | Usuario no sale de `chatbot.html` | Duplica código, validación y endpoint de Google Apps Script en dos páginas | ❌ Menos mantenible |
| **Opción B:** **Reutilizar el canal real de `contacto.html` + `js/contacto-form.js` vía deep-link prellenado**, precedido por un **aviso/disclaimer de alcance** en la burbuja `no_data` | Aprovecha el sistema real de tickets ya operativo (Google Sheets + correo de confirmación + honeypot), cero código duplicado y trazabilidad unificada en UPP | Abre `contacto.html` en una nueva pestaña (`target="_blank"`) para no perder el hilo del chat | ✅ **Elegida** |

**Mecanismo exacto:**
- En burbujas con `canEscalate: true`, se muestra el bloque:
  - Pregunta: *"¿Esta información no fue suficiente? Puedes derivar tu consulta a un especialista de la UPP."*
  - Disclaimer legal (alineado al **DS N° 115-2025-PCM**): *"Las respuestas del asistente son de orientación normativa referencial y no sustituyen una opinión técnica vinculante."*
  - Acción primaria: `contacto.html?origen=chatbot&asunto=consulta&consulta={encodeURIComponent(texto)}` (`target="_blank" rel="noopener noreferrer"`).
  - En `js/contacto-form.js`: nueva función `contactoPrefillFromUrl()` que prellena `#asunto` y `#mensaje`, muestra un banner informativo discreto (*"Consulta derivada desde el Asistente Virtual SAMGP — puedes editarla antes de enviar"*) y limpia la URL con `history.replaceState`.

---

### Decisión 4: Seguridad XSS, Auto-Truncado y Copia Formateada

- **Seguridad XSS (Mejora sobre RofBot IA):** RofBot IA usa `bypassSecurityTrustHtml` sin sanitización cliente. Nosotros cargaremos **DOMPurify** (`https://cdn.jsdelivr.net/npm/dompurify@3.2.4/dist/purify.min.js`) con fallback seguro si no carga, sanitizando cualquier HTML generado por Gemini antes de insertarlo en el DOM (permitiendo solo etiquetas seguras `<p>, <strong>, <em>, <ul>, <ol>, <li>, <br>, <a>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <code>, <span>` y atributos seguros).
- **Auto-truncado por texto plano (`TRUNCATION_CHAR_LIMIT = 1150`):** Se mide `plainText.length` (no la longitud del HTML crudo) para no truncar erróneamente respuestas cortas con muchas clases CSS. Si excede `1,150` caracteres, el bloque de desarrollo se limita a `max-height: 320px` con degradado blanco inferior y botón `Ver respuesta completa ▾` / `Ver menos ▴`.
- **Copia formateada por burbuja:** Botón flotante superior derecho en cada respuesta del asistente que construye texto limpio:
  ```text
  🎯 PUNTO CLAVE
  [key_point]

  📄 DESARROLLO NORMATIVO
  [main_response sin HTML]

  💡 CONSEJO PRÁCTICO
  [practical_tip]

  📚 SUSTENTO NORMATIVO OFICIAL
  - [Título fuente] (Pág. N) — [ruta PDF]
  ```
  Con `navigator.clipboard.writeText()` + fallback `textarea` / `execCommand('copy')` y confirmación visual `"Copiado ✓"`.

---

## 3. Flujo Conversacional Propuesto

```mermaid
flowchart TD
    U[Usuario escribe / dicta consulta <= 1000 chars] --> L[Bloqueo isLoading + Typing Indicator]
    L --> CTX{¿Repregunta corta / anafórica?}
    CTX -- Sí --> M1[Inyecta contexto del turno previo]
    CTX -- No --> M2[Enrutamiento normal de 10 Skills]
    M1 --> R[Etapa 1 + 2: Lazy-Fetch Skills + Scoring Híbrido]
    M2 --> R
    R --> G{¿Gemini Live activo con API Key?}
    G -- Sí --> GEM[POST Gemini con systemInstruction + últimos 10 turnos + JSON estructurado]
    GEM -- OK --> SAN[Sanitizar HTML con DOMPurify]
    GEM -- Error / Timeout --> FB[Fallback Local + Banner Ámbar + Botón Reintentar]
    G -- No --> LOC[Ensamblador Estructurado Local: 4 Bloques + Calibración Epistémica]
    FB --> LOC
    SAN --> OUT[Renderizado Burbuja 4 Bloques]
    LOC --> OUT
    OUT --> TR{¿Texto > 1150 chars?}
    TR -- Sí --> COL[Colapsar 320px + Botón Ver más / Ver menos]
    TR -- No --> FULL[Mostrar completo]
    OUT --> CPY[Botón Copiar Respuesta Formateada]
    OUT --> ESC{¿status === no_data?}
    ESC -- Sí --> UPP[CTA Derivar a Especialista UPP -> contacto.html?origen=chatbot...]
```

---

## 4. Cambios Propuestos por Archivo

### 1. [js/chatbot-engine.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/chatbot-engine.js)
- **Nuevas constantes y estado:** `MAX_HISTORY_TURNS = 10`, `MAX_QUERY_CHARS = 1000`, `CATEGORY_PRACTICAL_TIPS` (10 consejos operativos por módulo SAMGP) y `this.lastTurnContext = null`.
- **Nuevos métodos:**
  - `isFollowUpQuery(query, semanticTokens)` y enriquecimiento contextual en `routeCandidateSkills()` / `processUserQuery()`.
  - `buildStructuredResponse({ status, keyPoint, mainResponse, practicalTip, originalQuery, canEscalate, usedLiveLLM, fallbackTriggered })`.
  - `buildLocalStructuredAnswer(userText, topCandidate, loadedSkills, glossaryMatches)` con calibración epistémica (`success` vs `no_data` parcial vs `no_data` out-of-scope).
  - `buildGeminiHistory()` para ventana deslizante de hasta `10` mensajes (`user`/`model`).
  - `parseGeminiStructuredOutput(rawText)` con soporte para JSON estructurado (`responseMimeType: "application/json"`) y degradación segura a HTML.
  - `formatMessageForClipboard(msg)` para copia estructurada por burbuja.
  - `getCuratedFaqs()` para alimentar el Modal buscable de Consultas Frecuentes desde las Skills / `chatbot_knowledge.json`.
- **Actualización de `callGeminiAPI()`:** Incorporar `systemInstruction`, historial multi-turno (`contents`), `AbortController` con timeout de 25 s y `generationConfig` con salida JSON estructurada.
- **Actualización de `clearHistory()` y `setActiveCategory()`:** Reiniciar `this.lastTurnContext = null`.

### 2. [chatbot.html](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/chatbot.html)
- **Alineamiento visual y seguridad en `<head>`:**
  - Actualizar `tailwind.config` de `pcm-red`/`agro-blue` a la paleta oficial **"Impulsa Agroideas"** (`primary: '#1A5336'`, `secondary: '#53A548'`, `accent: '#F1C40F'`, `bglight: '#F4F6F5'`, `Inter`/`Montserrat`).
  - Incluir CDN de **DOMPurify** (`dompurify.min.js`) con helper defensivo `sanitizeBotHtml(html)`.
- **Mejoras en la interfaz y barra superior / sidebar:**
  - Botón **"Consultas Frecuentes"** (abre nuevo `#faq-modal` con buscador en tiempo real sobre pregunta y respuesta, y botón *"Consultar en chat"*).
  - Botón **"Nueva consulta"** en el sidebar / cabecera que limpia el contexto conversacional activo.
- **Renderizado enriquecido de burbujas (`appendMessageBubble`):**
  - Retrocompatible con mensajes antiguos en `LocalStorage` (sin `structured`).
  - Encabezado epistémico (`success` en verde institucional, `no_data` en ámbar, `error` en rojo).
  - Tarjeta **🎯 Punto Clave** (`border-l-4 border-primary bg-emerald-50/70`).
  - Contenedor de desarrollo con **auto-truncado** (`> 1,150` chars de texto plano, `max-h-[320px]`, degradado inferior y botón toggle `Ver respuesta completa ▾` / `Ver menos ▴`).
  - Tarjeta **💡 Consejo Práctico** (`border-l-4 border-accent bg-amber-50/70`).
  - Pie **📚 Sustento Normativo Oficial** (conservando enlace directo `Ver PDF (Pág. N)`).
  - Bloque condicional de **Escalamiento Humano UPP** (en `canEscalate: true`) con *disclaimer* legal y botón hacia `contacto.html?origen=chatbot&asunto=consulta&consulta=...`.
  - Botón flotante **"Copiar"** por cada burbuja del bot con feedback visual.
  - Botón **"Intentar de nuevo"** (`retryLastMessage()`) en burbujas con `status === "error"`.
- **Blindaje del formulario de entrada:**
  - Flag `isProcessing` que deshabilita `#chat-input`, `#btn-send`, `#btn-voice` y los chips mientras se procesa una consulta.
  - Atributo `maxlength="1000"` y contador en vivo `#char-counter` (`0/1000`, `aria-live="polite"`, ámbar `>= 900`, rojo `=== 1000`).

### 3. [css/chatbot.css](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/css/chatbot.css)
- Estilos dedicados para:
  - `.bot-key-point`, `.bot-practical-tip`, `.bot-escalation-box`.
  - `.response-truncated` (`max-height: 320px; overflow: hidden; position: relative;`) y `.response-fade-overlay` (degradado blanco inferior).
  - `.btn-copy-bubble` (botón discreto en esquina superior derecha de la burbuja con estado `.copied`).

### 4. [js/contacto-form.js](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/js/contacto-form.js)
- Añadir `contactoPrefillFromUrl()` invocado desde `initContactoForm()`:
  - Lee `URLSearchParams`: `origen`, `asunto`, `consulta`.
  - Valida que `asunto` exista en `CONTACTO_ASUNTO_LABELS` (default `'consulta'`), recorta `consulta` a `<= 2800` caracteres y rellena `#asunto` y `#mensaje`.
  - Si `origen === 'chatbot'`, muestra un aviso informativo (`contactoShowStatus('warning', 'Consulta derivada desde el Asistente Virtual SAMGP', 'Revisa o complementa tu consulta y completa tus datos para recibir respuesta de la UPP.')`) y limpia el query string con `window.history.replaceState`.

### 5. Documentación Técnica (Fase final tras validar código)
- Actualizar [document/4_Arquitectura_Datos_Interaccion.md](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/document/4_Arquitectura_Datos_Interaccion.md) y [document/2_Guia_de_Estilos_UI.md](file:///e:/AGROIDEAS%20GxP%20-%20Gestion%20Conocimiento/DOCUMENTOS%20DE%20GESTI%C3%93N/8.%20PROPUESTA%20DE%20REPOSITORIO%20CENTRAL/portal_modernizacion-main/document/2_Guia_de_Estilos_UI.md) para reflejar el nuevo contrato de 4 bloques, el historial multi-turno, DOMPurify y el escalamiento a `contacto.html`.

---

## 5. Plan de Verificación

### A. Verificación Funcional (Navegador / Servidor Local)
1. **Respuesta en 4 bloques (`success`):** Consultar *"¿Cuál es la finalidad de la Ley N° 27658?"* → Verificar cabecera oficial, bloque 🎯 Punto Clave, desarrollo, bloque 💡 Consejo Práctico y botón `Ver PDF (Pág. 1)`.
2. **Calibración epistémica + Escalamiento (`no_data`):** Consultar un tema fuera de alcance (ej. *"¿Cómo solicito vacaciones en el régimen 728?"*) → Verificar encabezado de ausencia de regla explícita, disclaimer legal y clic en **"Derivar consulta a la UPP"** → Confirmar apertura de `contacto.html` con `#asunto="consulta"`, `#mensaje` prellenado y banner de origen.
3. **Auto-truncado:** Consultar un artículo extenso (ej. *"Artículo 3 del DS 030-2002-PCM"*) → Verificar colapso a `320px` con degradado y alternancia `"Ver respuesta completa ▾"` / `"Ver menos ▴"`.
4. **Copia formateada:** Pulsar botón **"Copiar"** en una burbuja → Pegar en editor y verificar formato limpio (`🎯 PUNTO CLAVE`, cuerpo sin etiquetas HTML, `💡 CONSEJO PRÁCTICO` y `📚 SUSTENTO`).
5. **Memoria multi-turno:**
   - *Modo Local:* Preguntar *"¿Cómo funciona el cofinanciamiento en Gestión Empresarial?"* y luego *"¿y cuál es el plazo máximo?"* → Confirmar que mantiene el contexto de Gestión Empresarial (`RDE 114-2026`).
   - *Modo Gemini Live:* Verificar en DevTools (`Network`) que el payload enviado a `generativelanguage.googleapis.com` incluye `systemInstruction`, arreglo `contents` con turnos previos (`role: user/model`, máx. 10) y respuesta JSON parseada y sanitizada con DOMPurify.
6. **Blindaje UX & Error Recovery:**
   - Escribir 920 y 1000 caracteres → Verificar cambio de color del contador `#char-counter`.
   - Intentar doble `Enter` rápido → Confirmar bloqueo mientras `isProcessing === true`.
   - Simular API key inválida en modo Gemini → Confirmar fallback ámbar + funcionalidad del botón **"Intentar de nuevo"**.
7. **Modal Consultas Frecuentes:** Abrir modal, filtrar por `"ROF"` o `"IA"` y pulsar *"Consultar en chat"* → Confirmar envío directo al chat.
8. **Retrocompatibilidad `LocalStorage`:** Verificar que mensajes guardados previamente sin `msg.structured` siguen renderizando sin errores de consola.

---

## 6. Confirmaciones Previas antes de Implementar

Antes de pasar a la fase de código, confirma tus preferencias sobre estos 2 detalles de alcance:
1. **Alcance del paquete:** ¿Deseas implementar el paquete completo (los 5 patrones core de RofBot IA + Modal buscable de FAQs + migración de `tailwind.config` + DOMPurify), o prefieres dejar el Modal de FAQs para una segunda iteración?
2. **Flujo de escalamiento a `contacto.html`:** ¿Te parece adecuado abrir `contacto.html` en una **nueva pestaña** prellenada (para que el usuario conserve su conversación abierta en el chatbot), o prefieres un formulario compacto incrustado dentro de un modal en `chatbot.html`?
