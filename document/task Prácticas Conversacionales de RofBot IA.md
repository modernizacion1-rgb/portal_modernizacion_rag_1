# Lista de Tareas: Adopción de Mejores Prácticas de RofBot IA en Chatbot SAMGP

## Fase 1: Motor Conversacional (`js/chatbot-engine.js`)
- [ ] **T1.1 — Contrato estructurado en 4 bloques y calibración epistémica:** Implementar `buildStructuredResponse()` y `buildLocalStructuredAnswer()` con estados `success` / `no_data` / `error`, extrayendo `key_point` y `practical_tip` desde `decision_rules`, `glossary` y mapa de consejos por categoría (`CATEGORY_PRACTICAL_TIPS`).
- [ ] **T1.2 — Memoria multi-turno *stateless* (Gemini Live):** Implementar `buildGeminiHistory()` con ventana deslizante `MAX_HISTORY_TURNS = 10` (`role: "user" | "model"`), `systemInstruction`, timeout (`AbortController`, 25 s) y salida JSON estructurada (`responseMimeType: "application/json"`) con parseo defensivo.
- [ ] **T1.3 — Arrastre de contexto en modo local (anáfora ligera):** Registrar `lastTurnContext` (`category`, `normNumbers`, `skillId`, `topicTitle`) para resolver repreguntas cortas sin API, con reseteo en `clearHistory()` y `setActiveCategory()`.
- [ ] **T1.4 — Utilidades de copia y FAQs:** Añadir `formatMessageForClipboard(msg)` (texto plano formateado con secciones y fuentes) y `getCuratedFaqs()` para exponer los nodos curados de las 10 Skills al modal de Consultas Frecuentes.

## Fase 2: Interfaz, UX y Seguridad (`chatbot.html` + `css/chatbot.css`)
- [ ] **T2.1 — Paleta oficial y seguridad XSS:** Migrar `tailwind.config` de `chatbot.html` a los tokens *"Impulsa Agroideas"* (`primary`, `secondary`, `accent`, `bglight`, `Inter`/`Montserrat`) e incorporar **DOMPurify** con helper `sanitizeBotHtml()`.
- [ ] **T2.2 — Renderizado de burbuja en 4 bloques:** Actualizar `appendMessageBubble()` para mostrar cabecera epistémica, bloque **🎯 Punto Clave**, cuerpo principal, bloque **💡 Consejo Práctico**, pie **📚 Sustento Normativo (PDF#page)** y bloque de **Escalamiento Humano UPP** en `no_data`, manteniendo retrocompatibilidad con historiales previos en `LocalStorage`.
- [ ] **T2.3 — Auto-truncado inteligente y copia por mensaje:** Aplicar colapso a `320px` con degradado y botón `Ver respuesta completa ▾` / `Ver menos ▴` cuando el texto plano supere `1,150` caracteres, e incorporar botón flotante **"Copiar"** en cada burbuja del asistente con feedback `"Copiado ✓"`.
- [ ] **T2.4 — Blindaje de entrada y recuperación de errores:** Implementar bandera `isProcessing` anti-doble envío, límite `maxlength="1000"` con contador accesible `#char-counter` (`0/1000`), y botón **"Intentar de nuevo"** en burbujas de error.
- [ ] **T2.5 — Modal buscable de Consultas Frecuentes:** Añadir botón y modal `#faq-modal` con filtro instantáneo por pregunta/respuesta y acción directa *"Consultar en chat"*.
- [ ] **T2.6 — Estilos CSS dedicados:** Agregar estilos en `css/chatbot.css` para `.bot-key-point`, `.bot-practical-tip`, `.bot-escalation-box`, `.response-truncated`, `.response-fade-overlay` y `.btn-copy-bubble`.

## Fase 3: Integración de Escalamiento Humano (`js/contacto-form.js`)
- [ ] **T3.1 — Prellenado por deep-link desde el chatbot:** Implementar `contactoPrefillFromUrl()` en `initContactoForm()` para leer `?origen=chatbot&asunto=...&consulta=...`, prellenar `#asunto` y `#mensaje`, mostrar aviso contextual no intrusivo y limpiar la URL con `history.replaceState`.

## Fase 4: Verificación y Calidad
- [ ] **T4.1 — Pruebas de flujo local (sin API):** Validar respuestas `success` (4 bloques + PDF#page), repreguntas con arrastre de contexto, auto-truncado (> 1,150 chars), copia al portapapeles, modal FAQ y `no_data` → derivación prellenada a `contacto.html`.
- [ ] **T4.2 — Pruebas de Gemini Live y resiliencia:** Validar envío de ventana multi-turno (`<= 10`), sanitización DOMPurify, fallback ámbar ante error y botón `"Intentar de nuevo"`.
- [ ] **T4.3 — Pruebas de regresión y UI responsiva:** Confirmar retrocompatibilidad de `LocalStorage`, bloqueo anti-doble envío, contador `0/1000` y visualización correcta en escritorio y móvil.

## Fase 5: Alineamiento Documental
- [ ] **T5.1 — Actualizar documentación técnica:** Sincronizar `document/2_Guia_de_Estilos_UI.md` y `document/4_Arquitectura_Datos_Interaccion.md` con las mejoras implementadas en el Chatbot SAMGP y `contacto-form.js`.
