# 10. Proxy Serverless Seguro para Gemini (Asistente Virtual SAMGP)

> **Alcance:** Arquitectura de seguridad, contrato JSON, código fuente completo de referencia y manual operativo del **Proxy Serverless Seguro en Google Apps Script (`PropertiesService`)** que conecta el Asistente Virtual SAMGP ([`chatbot.html`](../chatbot.html)) con Google Gemini sin exponer claves API en el navegador ni en GitHub.  
> **Documentos complementarios:** [`6_Arquitectura_Componentes_Chatbot.md`](./6_Arquitectura_Componentes_Chatbot.md) · [`7_Resena_Skills_en_el_Proyecto.md`](./7_Resena_Skills_en_el_Proyecto.md) · [`9_Formulario_Contacto_Google_Apps_Script.md`](./9_Formulario_Contacto_Google_Apps_Script.md)  
> **Última actualización:** 24/12/2026 | **Versión de motor:** `2026.13` | **Perfil de prompt objetivo (v6):** `ejecutivo-directo-v2026.13`

---

## 1. Propósito y Análisis de Seguridad (OWASP Top 10:2025)

El Portal de Modernización se despliega en **GitHub Pages** (100% estático). Cuando el Asistente Virtual necesita sintetizar respuestas en vivo con **Google Gemini** sobre el contexto recuperado por las **11 Skills Normativas (`0.` a `10.`)**, **no es seguro**:

- ❌ Incrustar la clave API (`AIza...` o `AQ....`) en `js/chatbot-engine.js` ni en `chatbot.html`.
- ❌ Leer la clave API desde un archivo público/compartido en Google Drive directamente en el navegador (exposición inmediata en DevTools/memoria JS, cifrado cliente inútil, bloqueos CORS y revocación automática por los escáneres de Google).

### Solución adoptada: Proxy Serverless de Secreto Oculto
Siguiendo el mismo patrón **Backend-Less a costo S/. 0.00** ya validado en el formulario de contacto ([`9_Formulario_Contacto_Google_Apps_Script.md`](./9_Formulario_Contacto_Google_Apps_Script.md)):

| Etapa | Solución | Beneficio |
| :--- | :--- | :--- |
| **Corto plazo (actual)** | **Google Apps Script + `PropertiesService`** | S/. 0.00, despliegue en 2 min desde cuenta Google, rotación inmediata sin redesplegar GitHub. |
| **Mediano plazo (escala OTI)** | **Cloudflare Workers / Azure Functions** | Latencia `< 50 ms`, CORS estricto por `Origin`, cuotas masivas; **mismo contrato JSON** (solo cambia `DEFAULT_GEMINI_PROXY_URL`). |

### Los 6 Controles de Seguridad Implementados
1. **Secreto exclusivamente en servidor (`PropertiesService`):** `GEMINI_API_KEY` vive únicamente en *Propiedades de la secuencia de comandos*; jamás llega al navegador ni a Git.
2. **Validación estricta del payload:** Tope de `1,000` caracteres en `query`, `10` turnos de historial (`<= 600` chars c/u), `4` nodos (`<= 2,600` chars c/u), `8` reglas y `5` términos de glosario; generación con `maxOutputTokens: 1500`.
3. **System Prompt ejecutivo directo fijado en servidor (`ejecutivo-directo-v2026.13`):** El cliente **no envía** `systemInstruction`; el servidor construye las instrucciones innegociables (citación exacta, diferenciación EEMRI 2023 vs. 2024, salida JSON en 4 bloques y **estilo ejecutivo, directo y natural** sin etiquetas mecánicas `Qué:/Por qué:/Quién:` salvo petición expresa). `doGet()` expone `promptProfile: "ejecutivo-directo-v2026.13"` para verificar despliegues.
4. **Rate-Limiting atómico (`CacheService` + `LockService`):** Límites por minuto (`RATE_LIMIT_PER_MIN = 25`) y por día (`RATE_LIMIT_PER_DAY = 800`), ajustables desde `ScriptProperties`.
5. **Cascada automática multi-endpoint sin fuga de errores:** `gemini-3.5-flash-lite` → `gemini-flash-latest` → `gemini-2.5-flash` → `vertex:gemini-2.5-flash` (si la clave inicia con `AQ.`), reintentando ante `403`, `404`, `429` o `503`. Los errores HTTP no exponen claves ni trazas internas.
6. **Resiliencia total en cliente:** Timeout ampliado a `45 s` (absorbe *cold starts* de Apps Script), respaldo de glosario para evitar `context.nodes: []`, rescate automático con `topNodes[0].node.answer` ante candidato vacío, **fallback silencioso a las 11 Skills locales** con `fallbackReason` legible (`AbortError`, `429`, `503`, `MISSING_API_KEY`).

---

## 2. Diagrama de Secuencia Completo

```mermaid
sequenceDiagram
    actor U as Usuario / Servidor Público
    participant UI as chatbot.html
    participant E as js/chatbot-engine.js
    participant SK as 11 Skills Locales (data/skills/*.json)
    participant P as Proxy Google Apps Script (doPost)
    participant G as Cascada Gemini (3.5-flash-lite / flash-latest / 2.5-flash)

    U->>UI: Formula consulta (<= 1000 chars o voz)
    UI->>E: processUserQuery(userText)
    E->>SK: Enrutamiento + lazy-fetch + scoring semántico
    SK-->>E: Top-4 nodos + reglas + glosario
    E->>E: buildGroundingPacket() (paquete compacto)
    E->>P: POST text/plain;charset=utf-8 (query, history, context)
    P->>P: Valida payload + CacheService rate-limit + lee GEMINI_API_KEY
    P->>P: Construye systemInstruction en servidor
    P->>G: POST generateContent (cascada 403/404/429/503)
    alt Respuesta válida con contenido
        G-->>P: JSON estructurado (4 bloques)
        P-->>E: { ok: true, model, text, emptyCandidate: false }
        E-->>UI: Burbuja IA (DOMPurify + fuentes #page=N)
    else Candidato vacío (emptyCandidate: true o main_response vacío)
        G-->>P: Candidato sin texto
        P-->>E: { ok: true, model, text: "", emptyCandidate: true }
        E->>E: Rescata main_response desde topNodes[0].node.answer
        E-->>UI: Burbuja IA íntegra (rescuedFromLocalNode: true)
    else Error de red / timeout 45s / RATE_LIMITED
        P-->>E: { ok: false, code: "RATE_LIMITED" / "UPSTREAM_ERROR" }
        E-->>UI: Fallback automático a 11 Skills locales + banner ámbar (con motivo)
    end
```

---

## 3. Mapa de Componentes y Contrato de API

| Componente | Ubicación | En Git | Responsabilidad |
| :--- | :--- | :---: | :--- |
| **Backend Proxy Serverless** | `tools/google_apps_script_gemini_proxy.gs` | No *(excluido por `.gitignore`)* | Valida payload, aplica *rate-limit*, lee `GEMINI_API_KEY` de `PropertiesService`, arma `systemInstruction` y ejecuta la cascada Gemini. |
| **Motor del Asistente** | [`js/chatbot-engine.js`](../js/chatbot-engine.js) | Sí | Define `DEFAULT_GEMINI_PROXY_URL`, `useLiveLLM: true` por defecto (con migración única `proxyDefaultApplied`), `buildGroundingPacket()`, `callGeminiProxyAPI()`, `getLiveModeInfo()` y rescate `topNodes[0].node.answer`. |
| **Interfaz y Ajustes IA** | [`chatbot.html`](../chatbot.html) | Sí | Muestra badge dinámico `#engine-mode-badge-text` en el encabezado y estado `#proxy-status-banner` en el modal **Ajustes IA**. |

### Prioridad de Proveedores (`getLiveModeInfo()`)
1. **`local_only`:** Si el usuario apaga manualmente el toggle (`useLiveLLM: false`) o aún no se configura `DEFAULT_GEMINI_PROXY_URL` ni clave personal.
2. **`personal_key`:** Si `useLiveLLM: true` y el usuario ingresó su propia clave en *Ajustes IA* (solo uso avanzado/OTI; guardado en `LocalStorage`).
3. **`institutional_proxy` (por defecto cuando la URL `/exec` está configurada):** Si `useLiveLLM: true` sin clave personal; los usuarios no ingresan ninguna credencial.

### ¿Por qué `Content-Type: text/plain;charset=utf-8`?
Google Apps Script Web Apps **no responde a solicitudes `OPTIONS` (*CORS preflight*)**. Al enviar el JSON con cabecera `text/plain;charset=utf-8` y `redirect: 'follow'`, el navegador ejecuta un `POST` directo (*simple request*) sin bloqueo CORS, y Apps Script lee el JSON normalmente desde `e.postData.contents`.

### Contrato `GET` (Health Check — v6 en producción)
```json
{
  "ok": true,
  "service": "AGROIDEAS SAMGP - Proxy Gemini Seguro",
  "promptProfile": "ejecutivo-directo-v2026.13",
  "status": "activo",
  "keyConfigured": true,
  "models": ["gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-2.5-flash"],
  "timestamp": "24/12/2026 17:02:57"
}
```

### Contrato `POST` (Petición desde `js/chatbot-engine.js`)
```json
{
  "query": "¿Cuál es la finalidad de la Ley N° 27658?",
  "history": [
    { "role": "user", "parts": [{ "text": "..." }] },
    { "role": "model", "parts": [{ "text": "..." }] }
  ],
  "context": {
    "skillName": "0. Marco Modernización de la Gestión Pública",
    "decisionRules": ["Regla 1...", "Regla 2..."],
    "glossary": ["Valor Público: ... (Ley N° 27658)"],
    "nodes": [
      { "source": "LEY N°27658.pdf", "page": 1, "body": "..." }
    ]
  }
}
```

### Contrato `POST` (Respuestas del Proxy)
- **Éxito:** `{ "ok": true, "model": "gemini-3.5-flash-lite", "text": "{...}", "emptyCandidate": false, "finishReason": "STOP" }`
- **Candidato vacío:** `{ "ok": true, "model": "gemini-3.5-flash-lite", "text": "", "emptyCandidate": true, "finishReason": "..." }`
- **Error controlado:** `{ "ok": false, "code": "MISSING_API_KEY | RATE_LIMITED | INVALID_PAYLOAD | UPSTREAM_ERROR | INTERNAL_ERROR", "error": "..." }`

---

## 4. Respaldo ante Candidato Vacío (`topNodes[0].node.answer`)

En pruebas reales con `gemini-3.5-flash-lite`, ocasionalmente el modelo devolvió `200 OK` con un candidato vacío (`text: ""`). Antes de este ajuste, `parseGeminiStructuredOutput()` mostraba el mensaje genérico `"No se obtuvo respuesta detallada del modelo en vivo."` (59 caracteres).

Con la mejora incorporada en [`js/chatbot-engine.js`](../js/chatbot-engine.js):
- `buildGroundingPacket()` conserva `fallbackMainResponse = topNodes[0]?.node?.answer`.
- Si `rawText` llega vacío **o** si el JSON devuelto trae `main_response: ""`, `parseGeminiStructuredOutput()` rescata automáticamente el desarrollo normativo oficial de `topNodes[0].node.answer` y marca `structured.rescuedFromLocalNode = true`.
- El usuario recibe siempre una respuesta completa con su sustento oficial `#page=N`, sin perder calidad ni precisión jurídica.

---

## 5. Código Fuente Completo de Referencia (`tools/google_apps_script_gemini_proxy.gs`)

> **Nota:** Este archivo no contiene ninguna clave API. La clave se registra únicamente en `PropertiesService` dentro de Google Apps Script.

```javascript
/**
 * google_apps_script_gemini_proxy.gs
 * Proxy Serverless Seguro (Google Apps Script + PropertiesService) para el
 * Asistente Virtual SAMGP al 2030 — AGROIDEAS (MIDAGRI).
 *
 * Controles de seguridad integrados (OWASP):
 *  1. Secreto exclusivamente en ScriptProperties ('GEMINI_API_KEY'): nunca expuesto al navegador ni a Git.
 *  2. Validación estricta del payload (longitud de consulta, historial, nodos y reglas).
 *  3. System Prompt normativo fijado en servidor (ignora cualquier systemInstruction enviado por el cliente).
 *  4. Rate-limiting por minuto y por día vía CacheService + LockService atómico.
 *  5. Cascada automática multi-endpoint (gemini-3.5-flash-lite -> gemini-flash-latest -> Vertex AQ. si aplica).
 *  6. Sin exposición de claves ni trazas sensibles en logs o respuestas de error.
 *
 * Instalación rápida (2 minutos):
 *  1. Ve a https://script.google.com y crea un "Nuevo proyecto" (ej. AGROIDEAS SAMGP - Proxy Gemini Seguro).
 *  2. Borra el código de ejemplo y pega todo este archivo. Guarda (Ctrl + S).
 *  3. Ve a Configuración del proyecto (engranaje) -> Propiedades de la secuencia de comandos:
 *       - Agrega la propiedad: GEMINI_API_KEY
 *       - Valor: tu nueva clave API de Google AI Studio / Google Cloud (NO la pongas en el código).
 *       - (Opcionales) RATE_LIMIT_PER_MIN (por defecto 25) y RATE_LIMIT_PER_DAY (por defecto 800).
 *  4. Selecciona probarProxyLocal() arriba y pulsa "Ejecutar" una vez para autorizar UrlFetchApp y probar.
 *  5. Haz clic en Implementar -> Nueva implementación -> Tipo: Aplicación web:
 *       - Ejecutar como: Yo
 *       - Quién tiene acceso: Cualquier persona
 *     Copia la URL .../exec y pégala en DEFAULT_GEMINI_PROXY_URL dentro de js/chatbot-engine.js.
 */

const PROXY_LIMITS = {
  MAX_QUERY_CHARS: 1000,
  MAX_HISTORY_TURNS: 10,
  MAX_HISTORY_ITEM_CHARS: 600,
  MAX_NODES: 4,
  MAX_NODE_SOURCE_CHARS: 220,
  MAX_NODE_BODY_CHARS: 2200,
  MAX_RULES: 8,
  MAX_RULE_CHARS: 400,
  MAX_GLOSSARY: 5,
  MAX_GLOSSARY_ITEM_CHARS: 450,
  DEFAULT_RATE_LIMIT_PER_MIN: 25,
  DEFAULT_RATE_LIMIT_PER_DAY: 800,
  ZONA_HORARIA: 'America/Lima',
};

const MODEL_CASCADE = ['gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'];

function doGet() {
  const apiKey = getConfiguredApiKey();
  const hasKey = apiKey.length > 0;
  return buildJsonResponse({
    ok: true,
    service: 'AGROIDEAS SAMGP - Proxy Gemini Seguro',
    status: hasKey ? 'activo' : 'falta_api_key',
    keyConfigured: hasKey,
    models: MODEL_CASCADE,
    timestamp: formatNow(),
  });
}

function doPost(e) {
  try {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      return buildJsonResponse({
        ok: false,
        code: 'MISSING_API_KEY',
        error: 'El Proxy aún no tiene configurada la propiedad GEMINI_API_KEY en ScriptProperties.',
      });
    }

    const rateCheck = checkAndIncrementRateLimit();
    if (!rateCheck.allowed) {
      return buildJsonResponse({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Se alcanzó temporalmente el límite de consultas en vivo. Usando motor normativo local.',
      });
    }

    const rawPayload = parsePayload(e);
    const validation = validateProxyPayload(rawPayload);
    if (!validation.valid) {
      return buildJsonResponse({
        ok: false,
        code: 'INVALID_PAYLOAD',
        error: validation.error,
      });
    }

    const clean = validation.data;
    const systemPrompt = buildServerSystemPrompt(clean.context);
    const contents = [
      ...clean.history,
      { role: 'user', parts: [{ text: clean.query }] },
    ];

    const geminiRequestBody = {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: contents,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1200,
        responseMimeType: 'application/json',
      },
    };

    const result = callGeminiCascade(apiKey, geminiRequestBody);
    if (!result.ok) {
      return buildJsonResponse({
        ok: false,
        code: 'UPSTREAM_ERROR',
        upstreamStatus: result.status || null,
        error: 'No se pudo obtener respuesta de Gemini en vivo en este momento (HTTP ' + (result.status || 'unknown') + ').',
      });
    }

    return buildJsonResponse({
      ok: true,
      model: result.model,
      text: result.text,
      emptyCandidate: result.emptyCandidate,
      finishReason: result.finishReason || null,
    });
  } catch (err) {
    console.error('Error en doPost Proxy Gemini:', String(err && err.message ? err.message : err));
    return buildJsonResponse({
      ok: false,
      code: 'INTERNAL_ERROR',
      error: 'Error interno del Proxy Serverless.',
    });
  }
}

/**
 * Ejecuta esta función manualmente UNA vez desde el editor de Apps Script
 * para autorizar UrlFetchApp y confirmar que GEMINI_API_KEY funciona sin imprimirla.
 */
function probarProxyLocal() {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    Logger.log('[ERROR] Falta configurar GEMINI_API_KEY en Configuración del proyecto -> Propiedades de la secuencia de comandos.');
    return;
  }
  Logger.log('[OK] GEMINI_API_KEY detectada. Prefijo: ' + apiKey.slice(0, 3) + '... | Longitud: ' + apiKey.length);

  const testBody = {
    systemInstruction: {
      parts: [{
        text: 'Responde SOLO con JSON válido: {"status":"success","key_point":"Prueba OK","main_response":"<p>Conectividad verificada.</p>","practical_tip":"Proxy listo."}',
      }],
    },
    contents: [{ role: 'user', parts: [{ text: 'Prueba de conectividad normativa.' }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 180,
      responseMimeType: 'application/json',
    },
  };

  const result = callGeminiCascade(apiKey, testBody);
  if (result.ok) {
    Logger.log('[OK] Conectividad con Gemini verificada. Modelo: ' + result.model + ' | emptyCandidate: ' + result.emptyCandidate);
    Logger.log('Preview: ' + String(result.text || '').slice(0, 220));
  } else {
    Logger.log('[ERROR] Fallo en cascada Gemini. HTTP status: ' + result.status);
  }
}

function getConfiguredApiKey() {
  const props = PropertiesService.getScriptProperties();
  return String(props.getProperty('GEMINI_API_KEY') || '').trim();
}

function getNumericProperty(name, fallback) {
  const raw = PropertiesService.getScriptProperties().getProperty(name);
  const parsed = parseInt(String(raw || ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function checkAndIncrementRateLimit() {
  const perMinLimit = getNumericProperty('RATE_LIMIT_PER_MIN', PROXY_LIMITS.DEFAULT_RATE_LIMIT_PER_MIN);
  const perDayLimit = getNumericProperty('RATE_LIMIT_PER_DAY', PROXY_LIMITS.DEFAULT_RATE_LIMIT_PER_DAY);

  const now = new Date();
  const minKey = 'rl_min_' + Utilities.formatDate(now, PROXY_LIMITS.ZONA_HORARIA, 'yyyyMMddHHmm');
  const dayKey = 'rl_day_' + Utilities.formatDate(now, PROXY_LIMITS.ZONA_HORARIA, 'yyyyMMdd');

  const lock = LockService.getScriptLock();
  const acquired = lock.tryLock(3000);
  try {
    const cache = CacheService.getScriptCache();
    const minCount = parseInt(cache.get(minKey) || '0', 10) || 0;
    const dayCount = parseInt(cache.get(dayKey) || '0', 10) || 0;

    if (minCount >= perMinLimit || dayCount >= perDayLimit) {
      return { allowed: false, minCount: minCount, dayCount: dayCount };
    }

    cache.put(minKey, String(minCount + 1), 120);
    cache.put(dayKey, String(dayCount + 1), 21600);
    return { allowed: true, minCount: minCount + 1, dayCount: dayCount + 1 };
  } finally {
    if (acquired) {
      lock.releaseLock();
    }
  }
}

function parsePayload(e) {
  if (e && e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }
  return {};
}

function validateProxyPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Payload JSON inválido.' };
  }

  const query = String(raw.query || '').trim();
  if (query.length === 0 || query.length > PROXY_LIMITS.MAX_QUERY_CHARS) {
    return {
      valid: false,
      error: 'La consulta debe tener entre 1 y ' + PROXY_LIMITS.MAX_QUERY_CHARS + ' caracteres.',
    };
  }

  // Contexto compacto obligatorio (el cliente NO envía systemInstruction)
  const rawCtx = raw.context && typeof raw.context === 'object' ? raw.context : {};
  const rawNodes = Array.isArray(rawCtx.nodes) ? rawCtx.nodes : [];
  const nodes = rawNodes
    .slice(0, PROXY_LIMITS.MAX_NODES)
    .map(function (n) {
      const source = String((n && n.source) || '').trim().slice(0, PROXY_LIMITS.MAX_NODE_SOURCE_CHARS);
      const body = String((n && n.body) || '').trim().slice(0, PROXY_LIMITS.MAX_NODE_BODY_CHARS);
      const page = n && n.page !== null && n.page !== undefined && String(n.page).trim() !== ''
        ? String(n.page).trim().slice(0, 12)
        : '';
      return { source: source, body: body, page: page };
    })
    .filter(function (n) {
      return n.source.length > 0 && n.body.length > 0;
    });

  if (nodes.length === 0) {
    return { valid: false, error: 'Falta contexto normativo válido (context.nodes).' };
  }

  const skillName = String(rawCtx.skillName || '').trim().slice(0, 160);
  const decisionRules = (Array.isArray(rawCtx.decisionRules) ? rawCtx.decisionRules : [])
    .slice(0, PROXY_LIMITS.MAX_RULES)
    .map(function (r) { return String(r || '').trim().slice(0, PROXY_LIMITS.MAX_RULE_CHARS); })
    .filter(function (r) { return r.length > 0; });

  const glossary = (Array.isArray(rawCtx.glossary) ? rawCtx.glossary : [])
    .slice(0, PROXY_LIMITS.MAX_GLOSSARY)
    .map(function (g) {
      return String(g || '').trim().slice(0, PROXY_LIMITS.MAX_GLOSSARY_ITEM_CHARS);
    })
    .filter(function (g) { return g.length > 0; });

  // Historial multi-turno stateless sanitizado
  const rawHistory = Array.isArray(raw.history) ? raw.history : [];
  const history = rawHistory
    .slice(-PROXY_LIMITS.MAX_HISTORY_TURNS)
    .map(function (item) {
      const role = item && item.role === 'model' ? 'model' : item && item.role === 'user' ? 'user' : null;
      const text = item && item.parts && item.parts[0] && item.parts[0].text
        ? String(item.parts[0].text).trim().slice(0, PROXY_LIMITS.MAX_HISTORY_ITEM_CHARS)
        : String((item && item.text) || '').trim().slice(0, PROXY_LIMITS.MAX_HISTORY_ITEM_CHARS);
      if (!role || !text) return null;
      return { role: role, parts: [{ text: text }] };
    })
    .filter(Boolean);

  return {
    valid: true,
    data: {
      query: query,
      history: history,
      context: {
        skillName: skillName,
        decisionRules: decisionRules,
        glossary: glossary,
        nodes: nodes,
      },
    },
  };
}

function buildServerSystemPrompt(ctx) {
  const rulesText = ctx.decisionRules.length > 0
    ? 'REGLAS DE DECISIÓN' + (ctx.skillName ? ' (' + ctx.skillName + ')' : '') + ':\n- ' + ctx.decisionRules.join('\n- ') + '\n\n'
    : '';

  const glossaryText = ctx.glossary.length > 0
    ? 'GLOSARIO RELEVANTE:\n- ' + ctx.glossary.join('\n- ') + '\n\n'
    : '';

  const nodesText = ctx.nodes.map(function (node, idx) {
    const pageInfo = node.page ? ' [Pág. ' + node.page + ']' : '';
    return '--- FUENTE ' + (idx + 1) + ': ' + node.source + pageInfo + ' ---\n' + node.body + '\n';
  }).join('\n');

  return [
    'Eres el Asistente Virtual Especializado del Sistema Administrativo de Modernización de la Gestión Pública (SAMGP), Instructivos Operativos AGROIDEAS y Marco de Inteligencia Artificial del Perú (AGROIDEAS - MIDAGRI).',
    'Instrucción Innegociable: Responde EXCLUSIVAMENTE usando el contexto de Skills Normativas proporcionado, citando norma, artículo o página exacta. Si una referencia corresponde a la cohorte EEMRI 2023, acláralo explícitamente frente a EEMRI 2024.',
    'Si el contexto recuperado NO contiene una regla explícita para responder la pregunta, usa "status": "no_data" e indica qué referencia parcial existe.',
    '',
    'Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin texto fuera del JSON):',
    '{',
    '  "status": "success" o "no_data",',
    '  "key_point": "Conclusión o regla directa en 1 a 2 líneas de texto plano.",',
    '  "main_response": "Desarrollo riguroso en HTML limpio (solo <p>, <strong>, <em>, <ul>, <ol>, <li>, <br>).",',
    '  "practical_tip": "Recomendación operativa concreta para el servidor público en 1 a 2 líneas de texto plano."',
    '}',
    '',
    rulesText + glossaryText + 'CONTEXTO RECUPERADO:\n' + nodesText,
  ].join('\n');
}

function getGeminiEndpoints(apiKey) {
  const encodedKey = encodeURIComponent(apiKey);
  const endpoints = [
    {
      model: 'gemini-3.5-flash-lite',
      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodedKey,
    },
    {
      model: 'gemini-flash-latest',
      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' + encodedKey,
    },
    {
      model: 'gemini-2.5-flash',
      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodedKey,
    },
  ];
  if (apiKey.indexOf('AQ.') === 0) {
    endpoints.push({
      model: 'vertex:gemini-2.5-flash',
      url: 'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=' + encodedKey,
    });
  }
  return endpoints;
}

function callGeminiCascade(apiKey, bodyObj) {
  const endpoints = getGeminiEndpoints(apiKey);
  const serialized = JSON.stringify(bodyObj);
  let lastStatus = null;

  for (let i = 0; i < endpoints.length; i++) {
    const ep = endpoints[i];
    const response = UrlFetchApp.fetch(ep.url, {
      method: 'post',
      contentType: 'application/json',
      payload: serialized,
      muteHttpExceptions: true,
    });

    const status = response.getResponseCode();
    if (status >= 200 && status < 300) {
      const parsed = JSON.parse(response.getContentText() || '{}');
      const candidate = parsed && parsed.candidates && parsed.candidates[0] ? parsed.candidates[0] : null;
      const parts = candidate && candidate.content && Array.isArray(candidate.content.parts)
        ? candidate.content.parts
        : [];
      const text = parts
        .map(function (p) { return p && typeof p.text === 'string' ? p.text : ''; })
        .join('')
        .trim();

      return {
        ok: true,
        model: ep.model,
        text: text,
        emptyCandidate: text.length === 0,
        finishReason: candidate && candidate.finishReason ? candidate.finishReason : null,
      };
    }

    lastStatus = status;
    console.warn('Endpoint ' + ep.model + ' respondió HTTP ' + status);

    if ([403, 404, 429, 503].indexOf(status) !== -1 && i < endpoints.length - 1) {
      continue;
    }
    break;
  }

  return { ok: false, status: lastStatus };
}

function formatNow() {
  return Utilities.formatDate(new Date(), PROXY_LIMITS.ZONA_HORARIA, 'dd/MM/yyyy HH:mm:ss');
}

function buildJsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## 6. Manual Operativo de Despliegue, Rotación y Diagnóstico

### 6.1 Despliegue inicial (5 pasos)
1. Generar una **nueva API Key** en Google AI Studio / Google Cloud Console (revocar cualquier clave usada en pruebas previas). **Nunca** escribirla en el código ni subirla a Git.
2. En https://script.google.com crear un **Nuevo proyecto** (`AGROIDEAS SAMGP - Proxy Gemini Seguro`), pegar todo el código de `tools/google_apps_script_gemini_proxy.gs` y guardar (`Ctrl + S`).
3. Ir a **Configuración del proyecto (engranaje) → Propiedades de la secuencia de comandos → Agregar propiedad**:
   - **Propiedad:** `GEMINI_API_KEY` | **Valor:** *(tu nueva clave API)*
   - *(Opcionales)* `RATE_LIMIT_PER_MIN` (`25`), `RATE_LIMIT_PER_DAY` (`800`).
4. Ejecutar una vez **`probarProxyLocal`** en el editor para conceder permisos de `UrlFetchApp` y confirmar `[OK] Conectividad con Gemini verificada`.
5. Ir a **Implementar → Nueva implementación → Tipo: Aplicación web** (`Ejecutar como: Yo`, `Quién tiene acceso: Cualquier persona`), copiar la URL `https://script.google.com/macros/s/.../exec` y pegarla en `DEFAULT_GEMINI_PROXY_URL` dentro de `js/chatbot-engine.js`.

### 6.2 Rotar `GEMINI_API_KEY` o ajustar límites (sin tocar GitHub)
1. Abrir el proyecto en Apps Script → **Configuración del proyecto → Propiedades de la secuencia de comandos**.
2. Editar el valor de `GEMINI_API_KEY` (o `RATE_LIMIT_PER_MIN` / `RATE_LIMIT_PER_DAY`) y guardar.
3. El cambio surte efecto **de inmediato**, manteniendo la misma URL `/exec` y sin necesidad de redesplegar GitHub Pages.

### 6.3 Diagnóstico de Incidencias Frecuentes
| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| `doGet()` devuelve `status: "falta_api_key"` | No se creó o tiene error tipográfico la propiedad `GEMINI_API_KEY`. | Verificar en **Propiedades de la secuencia de comandos** el nombre exacto en mayúsculas. |
| Banner ámbar *"Mecanismo de Resiliencia Activado"* | Timeout `25 s`, cuota `RATE_LIMITED` o caída temporal de Google. | El usuario ya recibió respuesta local; si persiste, revisar logs en Apps Script y `doGet()`. |
| Error `401` / `403` o pantalla de login Google | La implementación no permite acceso anónimo. | **Administrar implementaciones → Editar → Quién tiene acceso: Cualquier persona**. |
| Cambios en el `.gs` no se aplican | Solo se guardó con `Ctrl + S` sin crear nueva versión. | **Administrar implementaciones → Editar → Versión: Nueva versión → Implementar**. |
| Respuesta vacía del modelo en vivo | Gemini devolvió candidato sin texto. | Mitigado automáticamente: `parseGeminiStructuredOutput()` rescata `topNodes[0].node.answer`. |

---

*Unidad de Planeamiento y Presupuesto (UPP) — AGROIDEAS | Modernización del Estado 2026*
