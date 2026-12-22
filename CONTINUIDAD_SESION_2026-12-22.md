# Continuidad de Sesión — Portal Modernización AGROIDEAS (Chatbot SAMGP)

**Fecha de guardado:** 22 de diciembre de 2026  
**ID de conversación:** `fcd944e7-cdd2-4cea-8925-90e2f200bf72`  
**Repositorio GitHub:** `https://github.com/modernizacion1-rgb/portal_modernizacion_rag_1.git`  
**Rama y último commit en `origin/main`:** `main` → `643f449` (*"feat: add modular chatbot UI, styling, and core engine with supporting docs"*, 22/12/2026 12:44:28)  
**Estado del árbol de trabajo:** Limpio (salvo este archivo de continuidad local).

---

## 1. Resumen Ejecutivo de los 7 Hitos Trabajados

### Hito 1 (18/12/2026) — Auditoría Técnica y Actualización Documental
Se auditó toda la estructura real del portal (`16` páginas HTML, `3` CSS, `13` scripts JS —`11` runtime + `2` utilidades Node.js—, `36` JSON en `/data` y evolución posterior a Skills progresivas v2026.9) y se actualizaron los documentos:
- `document/0_Indice_Documentacion.md`
- `document/1_Arquitectura_Estructural.md`
- `document/2_Guia_de_Estilos_UI.md`
- `document/3_Manual_Despliegue_Mantenimiento.md`
- `document/4_Arquitectura_Datos_Interaccion.md`
- `document/5_Integracion_Sistemas_Externos.md`
- `README.md`

### Hito 2 (21/12/2026) — Evaluación de IA Local Embebida (Sin API Externa)
Se evaluaron 4 alternativas para ejecutar IA sin APIs externas sobre el motor actual (`10` Skills, `2,246` nodos, `90` PDFs únicos):
- **Opción A (Recomendada — Fase 1):** Embeddings multilingües ligeros en WebAssembly (`Transformers.js`, ~118 MB cacheados en IndexedDB/Cache API) + articulador determinista (cero alucinaciones normativas, compatible con ~98% de PCs de oficina).
- **Opción B (Fase 2 opcional):** SLM generativo cuantizado en navegador (`Qwen2.5-0.5B` o `Qwen2.5-1.5B` vía WebGPU/WASM dentro de Web Worker; descarga 380 MB–1.1 GB).
- **Opción C:** Chrome Built-in AI / Gemini Nano (descartada como base por requisitos estrictos y baja disponibilidad corporativa).
- **Opción D (Referencia OTI):** Servidor interno Ollama/vLLM con modelo abierto 3B–8B (rompe *Backend-Less*, pero resuelve hardware de PCs cliente).

### Hito 3 (22/12/2026) — Análisis Comparativo de RofBot IA (SGP-PCM V. 2.0.0)
Se analizó el contexto oficial de **RofBot IA** (`rofbotia.pcm.gob.pe`) y los archivos de `.Test_Chatbot/` (`prueba_01.html` SSG y `main-INBV3HKM.js` Angular 20.3.4):
- **Fortalezas adoptables de RofBot IA:** respuesta estructurada en **4 bloques con calibración epistémica** (`success`/`no_data`/`error`), memoria multi-turno *stateless* (`MAX_HISTORY = 10`), auto-truncado (`> 1,150` chars), botón **Copiar** por burbuja, **escalamiento humano** ante `no_data`, modal buscable de FAQs, control de envío y reintento.
- **Anti-patrones descartados:** login obligatorio + reCAPTCHA v3, renderizado HTML sin sanitizar (`bypassSecurityTrustHtml`), mezcla de Bootstrap 4 + Tailwind + Angular SSR, input de una sola línea sin voz ni exportación.
- **Ventajas propias de AGROIDEAS preservadas:** acceso sin fricción, operación 100% offline/costo cero, **10 módulos** (incl. IA), citas con **página exacta (`#page=N`)**, dictado por voz y exportación `.TXT`.

### Hito 4 (22/12/2026) — Implementación Completa de Mejores Prácticas de RofBot IA
Se diseñó, aprobó e implementó el paquete completo (ya subido en `origin/main`, commit `643f449`):
- **`js/chatbot-engine.js`:**
  - Contrato estructurado `aiMsg.structured` en 4 bloques (`epistemicHeader`, `key_point`, `main_response`, `practical_tip`, `canEscalate`, `originalQuery`, `usedLiveLLM`, `fallbackTriggered`, `continuedContextLabel`) ensamblado desde `decision_rules`, `glossary` y `CATEGORY_PRACTICAL_TIPS` (sin alterar los `2,246` nodos JSON).
  - Ventana deslizante multi-turno *stateless* (`MAX_HISTORY_TURNS = 10`, roles `user`/`model`), `systemInstruction`, timeout `AbortController` (`25 s`) y `responseMimeType: 'application/json'` con parseo defensivo (`parseGeminiStructuredOutput()`).
  - Arrastre de contexto en modo local (`lastTurnContext`, `isFollowUpQuery()`, `buildContextualQuery()`) con reseteo en `clearHistory()` y `setActiveCategory()`.
  - `formatMessageForClipboard(msg)`, `getCuratedFaqs()` (`34` FAQs en `10` categorías) y `exportChatAsText()` enriquecido con Punto Clave, Consejo Práctico y `Pág. N`.
- **`chatbot.html` y `css/chatbot.css`:**
  - `tailwind.config` migrado de `pcm-red`/`agro-blue` a la paleta oficial **"Impulsa Agroideas"** (`16/16` páginas alineadas).
  - Seguridad XSS: **DOMPurify 3.2.4** (`sanitizeBotHtml()`) y escape HTML en mensajes de usuario.
  - Burbujas en 4 bloques con cabecera epistémica, **Punto Clave**, desarrollo con **auto-truncado** (`> 1,150` chars de texto plano → `320px` + degradado + toggle `Ver respuesta completa` / `Ver menos`), **Consejo Práctico**, fuentes `#page=N`, botón **Copiar** (`Copiado`), pill de contexto continuo, banner de **Fallback Local**, **Intentar de nuevo** en errores y **Escalamiento Humano UPP** en `no_data` (nueva pestaña `contacto.html?origen=chatbot&asunto=consulta&consulta=...` con disclaimer DS N° 115-2025-PCM).
  - Control de entrada (`maxlength="1000"`, contador accesible `#char-counter`, bandera `isProcessing` anti-doble envío), botón **Nueva consulta** (`#btn-new-chat`) y **Modal buscable de Consultas Frecuentes** (`#btn-open-faqs` / `#faq-modal`).
- **`js/contacto-form.js`:**
  - Añadido `contactoPrefillFromUrl()` (invocado en `initContactoForm()`): lee `?origen=chatbot&asunto=...&consulta=...`, prellena `#asunto` y `#mensaje` (`<= 3000` chars), muestra aviso contextual, enfoca `#nombre` y limpia la URL con `history.replaceState`.
- **Documentación sincronizada:** `document/2_Guia_de_Estilos_UI.md` y `document/4_Arquitectura_Datos_Interaccion.md`.

### Hito 5 (22/12/2026) — Prueba en Vivo con Google Gemini y Resiliencia Multi-Endpoint
Durante la prueba en vivo con clave `[CLAVE_API_REDACTADA_POR_SEGURIDAD]` (nunca escrita en archivos del proyecto; pasada solo por variable de entorno temporal):
- `aiplatform.googleapis.com` respondió `403` (*Agent Platform API deshabilitada*).
- `generativelanguage.googleapis.com` **sí aceptó la clave `AQ.`**:
  - `gemini-2.5-flash` → `404` (ya no disponible para usuarios nuevos; recomienda `gemini-3.5-flash-lite`).
  - `gemini-flash-latest` → `503 UNAVAILABLE` (pico temporal de demanda).
  - **`gemini-3.5-flash-lite` → `200 OK`**.
- Se implementó `getGeminiEndpoints(apiKey)` en `js/chatbot-engine.js` con cascada automática (`gemini-3.5-flash-lite` → `gemini-flash-latest` → `aiplatform.googleapis.com` si inicia con `AQ.`) ante `403`, `404`, `429` o `503`.
- **Resultados E2E verificados:**
  - Pruebas offline (`10` módulos / `2,246` nodos): **OK**.
  - **Turno 1** (`Ley N° 27658`): `usedLiveLLM: true`, `fallbackTriggered: false`, fuente `LEY N°27658.pdf#page=1`; *nota menor:* el modelo devolvió 1 candidato vacío (`59` chars fallback `<p>No se obtuvo respuesta detallada del modelo en vivo.</p>`).
  - **Turno 2** (*"¿Y cómo se vincula eso con el valor público?"*): `usedLiveLLM: true`, contexto multi-turno confirmado, JSON estructurado completo (`675` chars).
  - **Turno 3** (*"¿Cómo clasifica los riesgos de IA el DS 115-2025-PCM?"*): `usedLiveLLM: true`, JSON estructurado completo (`984` chars), fuente `DS-N-115-2025-pcm.pdf#page=6`.

### Hito 6 (22/12/2026) — Publicación en GitHub
Confirmado que los 9 archivos modificados ya estaban subidos a `origin/main` en el commit `643f449` (`git ls-remote origin refs/heads/main`).

### Hito 7 (22/12/2026) — Informe de Seguridad: Acceso Remoto a Clave API (Google Drive vs. Proxy Serverless)
- **Conclusión de seguridad (OWASP Top 10:2025 A02/A04/A06/A09):** **NO es seguro** leer una clave API desde Google Drive directamente en el navegador (exposición inmediata en DevTools/memoria JS, cifrado cliente inútil, bloqueo CORS y riesgo de revocación automática).
- **Alternativa segura recomendada:** **Proxy Serverless de Secreto Oculto** (la clave vive solo en el servidor; el cliente sigue ejecutando los algoritmos de las 10 Skills y envía únicamente el paquete compacto de contexto):
  - **Corto plazo (inmediata, \$0):** **Google Apps Script + `PropertiesService`** (mismo patrón ya probado en `js/contacto-form.js` con `Content-Type: text/plain;charset=utf-8`).
  - **Mediano plazo (producción masiva):** **Cloudflare Workers** (\$0 hasta 100k req/día, < 50 ms, CORS estricto) o **Azure Functions (OTI)**.
- **6 controles obligatorios:** cuotas/alertas de presupuesto, validación estricta del payload (`<= 1,000` chars, `<= 10` turnos), *system prompt* fijado en servidor, *rate-limiting*, rotación periódica sin redesplegar frontend y fallback automático a las 10 Skills locales.

---

## 2. Punto Exacto para Retomar desde Casa (Próximos Pasos)

1. **Decidir e implementar el Proxy Serverless Seguro** para activar Gemini en la nube por defecto combinándolo con los algoritmos locales de las 10 Skills:
   - *Opción 2:* Web App en **Google Apps Script** (`.gs` con `PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY')`, siguiendo el patrón de `contacto-form.js`).
   - *Opción 3:* **Cloudflare Workers** o **Azure Functions (OTI)** con *Environment Secrets* y CORS estricto.
2. **Ajuste menor pendiente en `js/chatbot-engine.js`:** En `parseGeminiStructuredOutput()`, cuando Gemini devuelva un candidato vacío (como ocurrió en el Turno 1 de la prueba en vivo), respaldar `main_response` con `topNodes[0].node.answer` en lugar del mensaje genérico de 59 caracteres.
3. **Verificación visual en navegador:** Abrir `chatbot.html` con servidor local (`python -m http.server 8000` o *Live Server*) para validar visualmente el modal de FAQs, auto-truncado, botón Copiar y derivación a `contacto.html`.
4. **Seguridad (Recordatorio):** Eliminar o rotar en Google AI Studio / Google Cloud Console la clave API de prueba que fue compartida en el chat anterior.
5. **Limpieza Git opcional:** Si no deseas versionar este archivo en GitHub, bórralo o agrégalo a `.gitignore` antes del próximo `git push`.

---

## 3. Prompt Listo para Reanudar la Sesión

Copia y pega este texto cuando retomes desde casa:

> Retomemos desde el archivo `CONTINUIDAD_SESION_2026-12-22.md`. Ya están subidas a `origin/main` (commit `643f449`) las mejoras de RofBot IA en el Chatbot SAMGP y la cascada `gemini-3.5-flash-lite`. Ahora quiero que diseñemos e implementemos el **Proxy Serverless Seguro** usando **[Google Apps Script + PropertiesService / Cloudflare Workers]** para habilitar Gemini por defecto sin exponer la clave API, e incluir también el respaldo `topNodes[0].node.answer` si el modelo devuelve candidato vacío.
