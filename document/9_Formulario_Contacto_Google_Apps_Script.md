# 9. Formulario de Contacto con Google Apps Script (Backend-Less)

> **Alcance:** Documentación técnica, código fuente completo y manual operativo del flujo de envío de correos y registro auditable del formulario de [contacto.html](../contacto.html) en el **Portal de Modernización — AGROIDEAS** (MIDAGRI).  
> **Última actualización:** 20/12/2026 | **Versión:** `v1.0` | **Commit de referencia en `main`:** `b05460d`

---

## 1. Propósito y Decisión Arquitectónica

El Portal de Modernización se aloja en **GitHub Pages**, un servicio 100% estático (HTML, CSS y JavaScript sin servidor propio). Por motivos técnicos y de seguridad, un navegador web **no puede enviar correos SMTP directamente** ni debe contener contraseñas de correo en código público.

Para resolverlo a **costo S/. 0.00** y mantener la coherencia con la arquitectura *Backend-Less + Ecosistema Google* del portal, se implementó una integración directa con **Google Apps Script + Google Sheets + Gmail**.

### ¿Por qué Google Apps Script y no un proveedor externo?
| Criterio | Google Apps Script + Sheets + Gmail | Proveedores externos (Formspree / EmailJS) | `mailto:` |
| :--- | :--- | :--- | :--- |
| **Costo operativo** | **S/. 0.00** | Planes gratis limitados (50–250/mes) | S/. 0.00 |
| **Soberanía de datos (Ley N° 29733)** | **Alta:** todo reside en la cuenta Google del titular/entidad | Baja: los datos transitan por terceros externos | N/A |
| **Trazabilidad y auditoría** | **Alta:** registro automático en Google Sheets con código de ticket | Limitada | Ninguna |
| **Acuse de recibo automático** | **Sí:** correo HTML institucional al remitente | Generalmente de pago | No |
| **Respuesta directa (`Reply-To`)** | **Sí:** el botón *Responder* apunta al remitente | Variable | Sí |

### Diagrama de Secuencia del Flujo Completo

```mermaid
sequenceDiagram
    actor U as Usuario / Ciudadano
    participant H as contacto.html
    participant J as js/contacto-form.js
    participant G as Google Apps Script (Web App)
    participant S as Google Sheets (Mensajes_Contacto)
    participant M as Gmail (MailApp)

    U->>H: Completa formulario y pulsa "Enviar Mensaje"
    H->>J: Evento submit (#contactoForm)
    J->>J: Verifica honeypot (#website) y valida campos
    J->>G: POST JSON como text/plain;charset=utf-8
    G->>G: LockService + validación + sanitizeCell()
    G->>S: Inserta fila con Ticket MSG-YYYYMMDD-XXXX (Estado: Pendiente)
    G->>M: Correo 1 — Notificación interna (Reply-To: remitente)
    G->>M: Correo 2 — Confirmación automática al remitente
    G-->>J: JSON { ok: true, ticket, confirmacionEnviada }
    J-->>U: Muestra alerta verde (#contactoStatus) y limpia el formulario
```

---

## 2. Mapa de Componentes y Archivos

| Archivo / Recurso | Ubicación | En Git | Responsabilidad |
| :--- | :--- | :---: | :--- |
| **[`contacto.html`](../contacto.html)** | Raíz del portal | Sí | Interfaz visual alineada a la paleta verde institucional (`#1A5336`, `#53A548`, `#F1C40F`), campo honeypot `#website`, las 4 opciones oficiales de **Asunto** y contenedor accesible `#contactoStatus`. |
| **[`js/contacto-form.js`](../js/contacto-form.js)** | `/js/` | Sí | Controlador cliente: validación, bloqueo de bots, estado de carga, envío `POST` sin preflight CORS (`text/plain;charset=utf-8`) y manejo de alertas `success` / `warning` / `error`. |
| **`tools/google_apps_script_contacto.gs`** | `/tools/` *(local)* | No *(excluido por `.gitignore`)* | Respaldo local del backend serverless que se pega y publica como **Aplicación web** en Google Apps Script. |
| **Hoja `Mensajes_Contacto`** | Google Sheets | No *(nube Google)* | Base de registro auditable creada automáticamente por el script con cabecera verde `#1A5336`, congelamiento de fila 1 y columna `Estado` inicializada en `Pendiente`. |

---

## 3. Explicación Detallada y Código Fuente Completo

### 3.1 Capa de Presentación (`contacto.html`)

Características clave incorporadas:
- **Identidad visual unificada:** Se reemplazaron los tonos azules previos por la paleta oficial AGROIDEAS (`primary #1A5336`, `secondary #53A548`, `accent #F1C40F`) tanto en el banner superior como en las tarjetas laterales, anillos de enfoque (`focus:ring-secondary/40 focus:border-primary`) y botón de envío.
- **Validación controlada por JS (`novalidate`):** Permite mostrar mensajes de error unificados y elegantes en `#contactoStatus` en lugar de los globos nativos dispares de cada navegador.
- **Honeypot anti-bots (`#website`):** Campo oculto con `tabindex="-1"`, `autocomplete="off"` y `aria-hidden="true"`. Los usuarios reales nunca lo ven ni llenan; los bots automatizados que rellenan todos los `<input>` quedan filtrados silenciosamente.
- **4 opciones oficiales de `Asunto`:** `consulta` (*Consulta General*), `soporte` (*Soporte Técnico*), `planes` (*Incentivos / Planes de Negocio*) y `otros` (*Otros*).
- **Accesibilidad:** El contenedor `#contactoStatus` usa `role="status"` y `aria-live="polite"` para anunciar el resultado a lectores de pantalla.

#### Código HTML del bloque del formulario (`contacto.html`, líneas 114–186)

```html
                <!-- Contact Form Section -->
                <div class="lg:col-span-2">
                    <div class="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-sm border border-slate-100" data-aos="fade-up">
                        <h2 class="text-2xl font-extrabold text-slate-900 mb-8">Envíanos un Mensaje</h2>
                        
                        <form id="contactoForm" action="#" method="POST" novalidate class="space-y-6">
                            <!-- Honeypot anti-bots -->
                            <input type="text" id="website" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden">

                            <div class="grid md:grid-cols-2 gap-6">
                                <div class="space-y-2">
                                    <label for="nombre" class="text-xs font-bold text-slate-400 uppercase ml-1">Nombre Completo</label>
                                    <input type="text" id="nombre" name="nombre" required placeholder="Ej: Juan Pérez" 
                                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-primary transition-all font-medium">
                                </div>
                                <div class="space-y-2">
                                    <label for="email" class="text-xs font-bold text-slate-400 uppercase ml-1">Correo Electrónico</label>
                                    <input type="email" id="email" name="email" required placeholder="juan@ejemplo.com"
                                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-primary transition-all font-medium">
                                </div>
                            </div>

                            <div class="grid md:grid-cols-2 gap-6">
                                <div class="space-y-2">
                                    <label for="telefono" class="text-xs font-bold text-slate-400 uppercase ml-1">Teléfono / WhatsApp</label>
                                    <input type="tel" id="telefono" name="telefono" placeholder="+51 900 000 000"
                                        class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-primary transition-all font-medium">
                                </div>
                                <div class="space-y-2">
                                    <label for="asunto" class="text-xs font-bold text-slate-400 uppercase ml-1">Asunto</label>
                                    <div class="relative">
                                        <select id="asunto" name="asunto" class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-primary transition-all font-medium appearance-none">
                                            <option value="consulta">Consulta General</option>
                                            <option value="soporte">Soporte Técnico</option>
                                            <option value="planes">Incentivos / Planes de Negocio</option>
                                            <option value="otros">Otros</option>
                                        </select>
                                        <i data-lucide="chevron-down" class="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                                    </div>
                                </div>
                            </div>

                            <div class="space-y-2">
                                <label for="mensaje" class="text-xs font-bold text-slate-400 uppercase ml-1">Mensaje</label>
                                <textarea id="mensaje" name="mensaje" rows="5" required placeholder="Déjanos tus comentarios aquí..."
                                    class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-primary transition-all font-medium resize-none"></textarea>
                            </div>

                            <div id="contactoStatus" role="status" aria-live="polite" class="hidden rounded-2xl p-4 text-sm border"></div>

                            <div class="pt-4">
                                <button id="contactoSubmitBtn" type="submit" class="w-full bg-primary hover:bg-secondary text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed">
                                    <i data-lucide="send" class="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
                                    <span>Enviar Mensaje</span>
                                </button>
                                <p class="text-[10px] text-slate-400 mt-4 text-center">Al enviar el formulario, aceptas nuestra política de tratamiento de datos personales y recibirás un correo automático de confirmación.</p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <!-- Global Footer -->
    <footer></footer>

    <!-- Scripts -->
    <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
    <script src="js/components.js"></script>
    <script src="js/contacto-form.js"></script>
</body>
</html>
```

---

### 3.2 Controlador Cliente (`js/contacto-form.js`)

Detalle técnico fundamental:
- **¿Por qué se usa `'Content-Type': 'text/plain;charset=utf-8'` en lugar de `'application/json'`?**  
  Los navegadores consideran `application/json` como una petición *no simple* y envían primero una solicitud `OPTIONS` (*CORS preflight*). Google Apps Script Web Apps **no responde a solicitudes `OPTIONS`**, lo que bloquearía el envío. Al enviarlo como `text/plain;charset=utf-8`, el navegador realiza un `POST` directo (*simple request*) y Apps Script igualmente lee y parsea el JSON sin problemas desde `e.postData.contents`.
- **`redirect: 'follow'`:** Google Apps Script responde con un redirect `302` hacia `script.googleusercontent.com` para entregar el JSON final; `fetch` lo sigue automáticamente.
- **Protección XSS:** Todos los textos renderizados en `#contactoStatus` pasan por `contactoEscapeHTML()`.
- **Prevención de doble envío:** `contactoSetLoading(true)` deshabilita `#contactoSubmitBtn` y muestra un spinner mientras dura la petición.

#### Código fuente completo (`js/contacto-form.js`)

```javascript
/**
 * contacto-form.js
 * Controlador del formulario de contacto (contacto.html) conectado a Google Apps Script
 * (Google Sheets + notificación interna + correo automático de confirmación al remitente).
 */

// Pega aquí la URL de implementación de tu Web App de Google Apps Script (termina en /exec)
let CONTACTO_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbz2JwSeF6ZW3YGJlHypa30le-Y6YSFWNXfgO25snrTyn2HEU_P5eqz_lfSSAx5gY3iP/exec';

const CONTACTO_ASUNTO_LABELS = {
    consulta: 'Consulta General',
    soporte: 'Soporte Técnico',
    planes: 'Incentivos / Planes de Negocio',
    otros: 'Otros'
};

const CONTACTO_STATUS_STYLES = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    error: 'bg-red-50 border-red-200 text-red-900'
};

function contactoEscapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function contactoValidatePayload(payload) {
    const data = payload || {};
    const nombre = String(data.nombre || '').trim();
    const email = String(data.email || '').trim();
    const telefono = String(data.telefono || '').trim();
    const asunto = String(data.asunto || 'consulta').trim();
    const mensaje = String(data.mensaje || '').trim();

    if (nombre.length < 3) {
        return { valid: false, field: 'nombre', message: 'Ingresa tu nombre completo (mínimo 3 caracteres).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return { valid: false, field: 'email', message: 'Ingresa un correo electrónico válido.' };
    }
    if (!Object.prototype.hasOwnProperty.call(CONTACTO_ASUNTO_LABELS, asunto)) {
        return { valid: false, field: 'asunto', message: 'Selecciona un asunto válido.' };
    }
    if (mensaje.length < 10) {
        return { valid: false, field: 'mensaje', message: 'Escribe un mensaje de al menos 10 caracteres.' };
    }
    if (mensaje.length > 3000) {
        return { valid: false, field: 'mensaje', message: 'El mensaje no puede superar los 3000 caracteres.' };
    }

    return {
        valid: true,
        data: {
            nombre,
            email,
            telefono,
            asunto,
            asuntoLabel: CONTACTO_ASUNTO_LABELS[asunto],
            mensaje,
            website: String(data.website || '').trim()
        }
    };
}

function contactoShowStatus(type, title, detail) {
    const statusEl = document.getElementById('contactoStatus');
    if (!statusEl) return;

    const palette = CONTACTO_STATUS_STYLES[type] || CONTACTO_STATUS_STYLES.error;
    const iconName = type === 'success' ? 'check-circle-2' : type === 'warning' ? 'alert-triangle' : 'alert-circle';

    statusEl.className = `rounded-2xl p-4 text-sm border flex items-start gap-3 ${palette}`;
    statusEl.innerHTML = `
        <i data-lucide="${iconName}" class="w-5 h-5 shrink-0 mt-0.5"></i>
        <div class="space-y-1">
            <p class="font-bold leading-snug">${contactoEscapeHTML(title)}</p>
            ${detail ? `<p class="text-xs leading-relaxed opacity-90">${contactoEscapeHTML(detail)}</p>` : ''}
        </div>
    `;
    statusEl.classList.remove('hidden');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function contactoHideStatus() {
    const statusEl = document.getElementById('contactoStatus');
    if (!statusEl) return;
    statusEl.classList.add('hidden');
    statusEl.innerHTML = '';
}

function contactoSetLoading(isLoading) {
    const btn = document.getElementById('contactoSubmitBtn');
    if (!btn) return;
    btn.disabled = Boolean(isLoading);

    if (isLoading) {
        btn.innerHTML = `
            <span class="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
            <span>Enviando mensaje...</span>
        `;
    } else {
        btn.innerHTML = `
            <i data-lucide="send" class="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"></i>
            <span>Enviar Mensaje</span>
        `;
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }
}

function contactoReadForm(form) {
    const getValue = (id) => {
        const el = form.querySelector(`#${id}`) || document.getElementById(id);
        return el ? el.value : '';
    };
    return {
        nombre: getValue('nombre'),
        email: getValue('email'),
        telefono: getValue('telefono'),
        asunto: getValue('asunto'),
        mensaje: getValue('mensaje'),
        website: getValue('website')
    };
}

async function contactoSubmitHandler(event) {
    if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
    }

    const form = document.getElementById('contactoForm');
    if (!form) return;

    contactoHideStatus();
    const raw = contactoReadForm(form);

    // Honeypot anti-bots: no llamar al endpoint si está relleno
    if (String(raw.website || '').trim() !== '') {
        if (typeof form.reset === 'function') form.reset();
        contactoShowStatus('success', 'Mensaje enviado correctamente', 'Gracias por comunicarte con AGROIDEAS.');
        return;
    }

    const validation = contactoValidatePayload(raw);
    if (!validation.valid) {
        contactoShowStatus('error', 'Revisa los datos del formulario', validation.message);
        const invalidEl = document.getElementById(validation.field);
        if (invalidEl && typeof invalidEl.focus === 'function') invalidEl.focus();
        return;
    }

    if (!CONTACTO_WEBAPP_URL) {
        contactoShowStatus(
            'warning',
            'Falta conectar la URL de Google Apps Script',
            'Publica tools/google_apps_script_contacto.gs como Aplicación web y pega su URL .../exec en CONTACTO_WEBAPP_URL (js/contacto-form.js).'
        );
        return;
    }

    contactoSetLoading(true);
    try {
        const response = await fetch(CONTACTO_WEBAPP_URL, {
            method: 'POST',
            headers: {
                // text/plain evita preflight CORS OPTIONS con Google Apps Script Web App
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(validation.data),
            redirect: 'follow'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        if (!result || !result.ok) {
            contactoShowStatus(
                'error',
                'No se pudo enviar tu mensaje',
                (result && result.error) || 'Verifica tus datos e inténtalo nuevamente.'
            );
            return;
        }

        if (typeof form.reset === 'function') form.reset();

        const ticketText = result.ticket ? `Código de seguimiento: ${result.ticket}. ` : '';
        const confirmText = result.confirmacionEnviada === false
            ? 'Tu mensaje fue registrado, pero no pudimos enviar la copia de confirmación a tu correo.'
            : `Enviamos una copia de confirmación a ${validation.data.email}.`;

        contactoShowStatus('success', '¡Mensaje enviado correctamente!', `${ticketText}${confirmText}`);
    } catch (err) {
        console.error('Error al enviar formulario de contacto:', err);
        contactoShowStatus(
            'error',
            'Error de conexión al enviar el mensaje',
            'Inténtalo nuevamente en unos momentos o escríbenos directamente a contacto@agroideas.gob.pe.'
        );
    } finally {
        contactoSetLoading(false);
    }
}

function contactoSetEndpointUrl(url) {
    CONTACTO_WEBAPP_URL = String(url || '').trim();
}

function initContactoForm() {
    const form = document.getElementById('contactoForm');
    if (!form) return;
    form.addEventListener('submit', contactoSubmitHandler);
}

window.contactoValidatePayload = contactoValidatePayload;
window.contactoSetEndpointUrl = contactoSetEndpointUrl;
window.contactoSubmitHandler = contactoSubmitHandler;

document.addEventListener('DOMContentLoaded', initContactoForm);
```

---

### 3.3 Backend Serverless (`tools/google_apps_script_contacto.gs`)

Aspectos clave de seguridad y operación:
- **`doGet()` (Health Check):** Permite abrir la URL `/exec` directamente en el navegador para confirmar que el servicio está activo (`status: "activo"`).
- **Concurrencia segura (`LockService.getScriptLock()`):** Evita colisiones si dos usuarios envían el formulario exactamente al mismo milisegundo al escribir filas en Google Sheets.
- **Anti *Formula Injection* (`sanitizeCell()`):** Si algún campo empieza con `=`, `+`, `-` o `@`, antepone un apóstrofe (`'`) para que Google Sheets lo trate siempre como texto plano y nunca ejecute fórmulas maliciosas.
- **Validación en servidor:** Revalida longitud, formato de correo y que `asunto` sea uno de los 4 códigos permitidos (nunca confía únicamente en la validación del navegador).
- **Aislamiento de errores en la confirmación:** El correo de notificación interna se ejecuta primero; el correo automático al remitente se envuelve en `try/catch` independiente para que, aunque el correo del usuario rebote o falle, la consulta **siga quedando registrada** y notificada al equipo.

#### Código fuente completo (`tools/google_apps_script_contacto.gs`)

```javascript
/**
 * google_apps_script_contacto.gs
 * Backend serverless gratuito (Google Apps Script) para el formulario de contacto.html
 * del Portal de Modernización — AGROIDEAS.
 *
 * Funcionalidades:
 *  1. Registra cada mensaje en una pestaña de Google Sheets ("Mensajes_Contacto") con ticket único.
 *  2. Envía correo de notificación interno al buzón configurado (con Reply-To al remitente).
 *  3. Envía correo automático de confirmación al remitente (con ticket y enlace a Mesa de Partes Virtual).
 *  4. Incluye protección anti-bots (honeypot "website") y sanitización contra inyección de fórmulas.
 *
 * Instalación rápida:
 *  1. Crea una Hoja de cálculo en Google Drive.
 *  2. Ve a Extensiones -> Apps Script y pega todo este contenido.
 *  3. Ajusta CONFIG.DESTINATARIO_INTERNO si deseas otro buzón receptor.
 *  4. Ejecuta una vez probarEnvioLocal() para otorgar permisos de Sheets y Gmail.
 *  5. Ve a Implementar -> Nueva implementación -> Aplicación web:
 *       - Ejecutar como: Yo
 *       - Quién tiene acceso: Cualquier persona
 *     Copia la URL .../exec y pégala en CONTACTO_WEBAPP_URL dentro de js/contacto-form.js.
 */

const CONFIG = {
  // Cambia este correo por el buzón real donde deseas recibir las consultas
  DESTINATARIO_INTERNO: 'contacto@agroideas.gob.pe',
  CC_INTERNO: '', // Opcional: correo en copia (separado por comas si hay varios)
  NOMBRE_HOJA: 'Mensajes_Contacto',
  REMITENTE_NOMBRE: 'Portal de Modernización — AGROIDEAS',
  ZONA_HORARIA: 'America/Lima',
  MESA_PARTES_URL: 'https://www.gob.pe/institucion/agroideas/contacto-y-numeros-de-emergencias',
};

const ASUNTO_LABELS = {
  consulta: 'Consulta General',
  soporte: 'Soporte Técnico',
  planes: 'Incentivos / Planes de Negocio',
  otros: 'Otros',
};

const SHEET_HEADERS = [
  'Fecha y Hora',
  'Ticket',
  'Nombre Completo',
  'Correo Electrónico',
  'Teléfono / WhatsApp',
  'Asunto',
  'Mensaje',
  'Estado',
];

function doGet() {
  return buildJsonResponse({
    ok: true,
    service: 'AGROIDEAS Portal Modernización - Contacto',
    status: 'activo',
    timestamp: formatNow(),
  });
}

function doPost(e) {
  try {
    const payload = parsePayload(e);

    // Honeypot anti-bots: si viene lleno, responder éxito silencioso sin registrar ni enviar correos
    if (String(payload.website || '').trim() !== '') {
      return buildJsonResponse({ ok: true, ignored: true });
    }

    const validation = validatePayload(payload);
    if (!validation.valid) {
      return buildJsonResponse({
        ok: false,
        error: validation.message,
      });
    }

    const clean = validation.data;
    const nowText = formatNow();
    const ticket = generateTicket();

    appendToSheet(nowText, ticket, clean);
    sendInternalNotification(nowText, ticket, clean);

    let confirmacionEnviada = false;
    try {
      sendSenderConfirmation(nowText, ticket, clean);
      confirmacionEnviada = true;
    } catch (confirmErr) {
      console.error('No se pudo enviar confirmación al remitente:', confirmErr);
    }

    return buildJsonResponse({
      ok: true,
      ticket: ticket,
      confirmacionEnviada: confirmacionEnviada,
      message: 'Mensaje registrado y notificado correctamente.',
    });
  } catch (err) {
    console.error('Error en doPost:', err);
    return buildJsonResponse({
      ok: false,
      error: 'Ocurrió un error interno al procesar el mensaje. Intenta nuevamente en unos minutos.',
    });
  }
}

/**
 * Ejecuta esta función manualmente UNA sola vez desde el editor de Apps Script
 * para autorizar permisos de Google Sheets y envío de correos.
 */
function probarEnvioLocal() {
  const sheet = ensureSheet();
  Logger.log('Hoja lista: ' + sheet.getName());
  Logger.log('Cuota restante de correos hoy: ' + MailApp.getRemainingDailyQuota());
}

function parsePayload(e) {
  if (e && e.postData && e.postData.contents) {
    try {
      return JSON.parse(e.postData.contents);
    } catch (_err) {
      // Fallback a e.parameter si no llegó JSON
    }
  }
  return (e && e.parameter) ? e.parameter : {};
}

function validatePayload(raw) {
  const nombre = String(raw.nombre || '').trim();
  const email = String(raw.email || '').trim().toLowerCase();
  const telefono = String(raw.telefono || '').trim();
  const asunto = String(raw.asunto || 'consulta').trim().toLowerCase();
  const mensaje = String(raw.mensaje || '').trim();

  if (nombre.length < 3 || nombre.length > 150) {
    return { valid: false, message: 'Ingresa un nombre completo válido (mínimo 3 caracteres).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 180) {
    return { valid: false, message: 'Ingresa un correo electrónico válido.' };
  }
  if (!Object.prototype.hasOwnProperty.call(ASUNTO_LABELS, asunto)) {
    return { valid: false, message: 'Selecciona un asunto válido.' };
  }
  if (mensaje.length < 10 || mensaje.length > 3000) {
    return { valid: false, message: 'El mensaje debe tener entre 10 y 3000 caracteres.' };
  }

  return {
    valid: true,
    data: {
      nombre: nombre,
      email: email,
      telefono: telefono.slice(0, 40) || 'No indicado',
      asunto: asunto,
      asuntoLabel: ASUNTO_LABELS[asunto],
      mensaje: mensaje,
    },
  };
}

function ensureSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.NOMBRE_HOJA);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.NOMBRE_HOJA);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SHEET_HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, SHEET_HEADERS.length);
    headerRange
      .setBackground('#1A5336')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setHorizontalAlignment('left');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, SHEET_HEADERS.length);
  }

  return sheet;
}

function sanitizeCell(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function appendToSheet(nowText, ticket, data) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = ensureSheet();
    sheet.appendRow([
      sanitizeCell(nowText),
      sanitizeCell(ticket),
      sanitizeCell(data.nombre),
      sanitizeCell(data.email),
      sanitizeCell(data.telefono),
      sanitizeCell(data.asuntoLabel),
      sanitizeCell(data.mensaje),
      'Pendiente',
    ]);
  } finally {
    lock.releaseLock();
  }
}

function sendInternalNotification(nowText, ticket, data) {
  const subject = `[Portal AGROIDEAS] ${data.asuntoLabel} — ${ticket} (${data.nombre})`;
  const plainBody = [
    'Nuevo mensaje recibido desde el formulario de contacto del Portal de Modernización.',
    '',
    `Ticket: ${ticket}`,
    `Fecha y hora: ${nowText}`,
    `Nombre: ${data.nombre}`,
    `Correo: ${data.email}`,
    `Teléfono / WhatsApp: ${data.telefono}`,
    `Asunto: ${data.asuntoLabel}`,
    '',
    'Mensaje:',
    data.mensaje,
    '',
    '---',
    'Puedes responder directamente a este correo para contactar al remitente.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#ffffff;">
      <div style="background:#1A5336;color:#ffffff;padding:20px 24px;border-bottom:4px solid #53A548;">
        <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#d1fae5;font-weight:bold;">AGROIDEAS · Portal de Modernización</p>
        <h2 style="margin:6px 0 0;font-size:20px;">Nuevo Mensaje de Contacto</h2>
      </div>
      <div style="padding:24px;color:#1e293b;font-size:14px;line-height:1.5;">
        <p style="margin:0 0 16px;">Se ha registrado una nueva consulta con el ticket <strong style="color:#1A5336;">${escapeHtml(ticket)}</strong> (${escapeHtml(nowText)}).</p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:13px;">
          <tr><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;font-weight:bold;color:#475569;width:160px;">Nombre completo</td><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;">${escapeHtml(data.nombre)}</td></tr>
          <tr><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;font-weight:bold;color:#475569;">Correo electrónico</td><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;"><a href="mailto:${escapeHtml(data.email)}" style="color:#1A5336;">${escapeHtml(data.email)}</a></td></tr>
          <tr><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;font-weight:bold;color:#475569;">Teléfono / WhatsApp</td><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;">${escapeHtml(data.telefono)}</td></tr>
          <tr><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;font-weight:bold;color:#475569;">Asunto</td><td style="padding:8px 10px;border-bottom:1px solid #f1f5f9;"><strong>${escapeHtml(data.asuntoLabel)}</strong></td></tr>
        </table>
        <div style="background:#f4f6f5;border-left:4px solid #53A548;border-radius:8px;padding:14px 16px;">
          <p style="margin:0 0 6px;font-size:11px;font-weight:bold;color:#475569;text-transform:uppercase;">Mensaje</p>
          <p style="margin:0;white-space:pre-wrap;color:#0f172a;">${escapeHtml(data.mensaje)}</p>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#64748b;">Puedes responder directamente a este correo para escribirle a <strong>${escapeHtml(data.nombre)}</strong>.</p>
      </div>
    </div>
  `;

  const options = {
    to: CONFIG.DESTINATARIO_INTERNO,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: CONFIG.REMITENTE_NOMBRE,
    replyTo: data.email,
  };
  if (CONFIG.CC_INTERNO) {
    options.cc = CONFIG.CC_INTERNO;
  }

  MailApp.sendEmail(options);
}

function sendSenderConfirmation(nowText, ticket, data) {
  const subject = `Confirmación de recepción — ${ticket} | AGROIDEAS`;
  const plainBody = [
    `Hola ${data.nombre},`,
    '',
    'Gracias por comunicarte con el Portal de Modernización de AGROIDEAS.',
    'Hemos recibido tu mensaje correctamente y nuestro equipo lo revisará a la brevedad.',
    '',
    `Código de seguimiento: ${ticket}`,
    `Fecha y hora: ${nowText}`,
    `Asunto: ${data.asuntoLabel}`,
    '',
    'Tu mensaje registrado:',
    data.mensaje,
    '',
    `Si requieres ingresar documentación formal, puedes usar la Mesa de Partes Virtual: ${CONFIG.MESA_PARTES_URL}`,
    '',
    'Atentamente,',
    'Unidad de Planeamiento y Presupuesto — AGROIDEAS',
  ].join('\n');

  const htmlBody = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#ffffff;">
      <div style="background:#1A5336;color:#ffffff;padding:20px 24px;border-bottom:4px solid #F1C40F;">
        <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#d1fae5;font-weight:bold;">AGROIDEAS — MIDAGRI</p>
        <h2 style="margin:6px 0 0;font-size:20px;">Hemos recibido tu mensaje</h2>
      </div>
      <div style="padding:24px;color:#1e293b;font-size:14px;line-height:1.6;">
        <p style="margin:0 0 12px;">Hola <strong>${escapeHtml(data.nombre)}</strong>,</p>
        <p style="margin:0 0 16px;">Gracias por escribirnos a través del <strong>Portal de Modernización de AGROIDEAS</strong>. Tu consulta fue registrada con los siguientes datos:</p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:14px 16px;margin-bottom:18px;">
          <p style="margin:0 0 4px;"><strong>Código de seguimiento:</strong> <span style="color:#1A5336;font-family:monospace;font-size:15px;">${escapeHtml(ticket)}</span></p>
          <p style="margin:0 0 4px;"><strong>Fecha y hora:</strong> ${escapeHtml(nowText)}</p>
          <p style="margin:0;"><strong>Asunto:</strong> ${escapeHtml(data.asuntoLabel)}</p>
        </div>
        <div style="background:#f8fafc;border-left:4px solid #53A548;border-radius:8px;padding:12px 16px;margin-bottom:18px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#64748b;text-transform:uppercase;">Resumen de tu mensaje</p>
          <p style="margin:0;white-space:pre-wrap;font-size:13px;color:#334155;">${escapeHtml(data.mensaje)}</p>
        </div>
        <p style="margin:0 0 18px;font-size:13px;color:#475569;">Para trámites o presentación formal de documentos, recuerda que también está disponible la <a href="${escapeHtml(CONFIG.MESA_PARTES_URL)}" style="color:#1A5336;font-weight:bold;">Mesa de Partes Virtual</a>.</p>
        <p style="margin:0;font-size:12px;color:#64748b;border-top:1px solid #f1f5f9;padding-top:14px;">Atentamente,<br><strong style="color:#1A5336;">Unidad de Planeamiento y Presupuesto — AGROIDEAS</strong><br>Av. Benavides 2188, Miraflores, Lima · (01) 414-3000</p>
      </div>
    </div>
  `;

  MailApp.sendEmail({
    to: data.email,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: CONFIG.REMITENTE_NOMBRE,
    replyTo: CONFIG.DESTINATARIO_INTERNO,
  });
}

function formatNow() {
  return Utilities.formatDate(new Date(), CONFIG.ZONA_HORARIA, 'dd/MM/yyyy HH:mm:ss');
}

function generateTicket() {
  const datePart = Utilities.formatDate(new Date(), CONFIG.ZONA_HORARIA, 'yyyyMMdd');
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MSG-${datePart}-${randomPart}`;
}

function escapeHtml(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildJsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## 4. Manual Operativo de Despliegue y Mantenimiento

### 4.1 Despliegue inicial (5 pasos)
1. Crear una **Hoja de cálculo de Google** nueva en Google Drive (p. ej. `Contacto Portal AGROIDEAS`).
2. Abrir **Extensiones → Apps Script**, borrar el código por defecto y pegar el contenido completo de `tools/google_apps_script_contacto.gs`.
3. Ajustar `CONFIG.DESTINATARIO_INTERNO` (por defecto `'contacto@agroideas.gob.pe'`) y guardar (`Ctrl + S`).
4. Seleccionar la función **`probarEnvioLocal`** y hacer clic en **Ejecutar** una sola vez para autorizar permisos de Google Sheets y Gmail.
5. Hacer clic en **Implementar → Nueva implementación → Tipo: Aplicación web**:
   - **Ejecutar como:** `Yo`
   - **Quién tiene acceso:** `Cualquier persona`
   - Copiar la URL resultante (`https://script.google.com/macros/s/.../exec`) y pegarla en `CONTACTO_WEBAPP_URL` dentro de `js/contacto-form.js`.

### 4.2 Dónde consultar los mensajes y correos
- **Registro en Google Sheets:** Abrir la pestaña inferior **`Mensajes_Contacto`** (no `Hoja 1`, que permanece vacía; puede eliminarse para que la hoja abra directamente en el registro). Columnas: `Fecha y Hora`, `Ticket`, `Nombre Completo`, `Correo Electrónico`, `Teléfono / WhatsApp`, `Asunto`, `Mensaje` y `Estado`.
- **Correo de notificación interna:** Llega al buzón indicado en `CONFIG.DESTINATARIO_INTERNO`. También queda copia en la carpeta **Enviados** de la cuenta Google propietaria del Apps Script.
- **Correo automático de confirmación:** Llega directamente al correo ingresado por el usuario en el formulario, con su código `MSG-YYYYMMDD-XXXX`.

### 4.3 Cómo cambiar el correo receptor o editar el script SIN cambiar la URL
1. Abrir la Hoja de cálculo → **Extensiones → Apps Script**.
2. Editar `CONFIG.DESTINATARIO_INTERNO` (o cualquier texto de la plantilla) y guardar (`Ctrl + S`).
3. Ir a **Implementar → Administrar implementaciones**.
4. Hacer clic en el ícono de **lápiz (Editar)** de la implementación activa.
5. En **Versión**, seleccionar **`Nueva versión`** y pulsar **Implementar**.
6. La URL `/exec` **permanece idéntica**; no es necesario editar `js/contacto-form.js` ni volver a publicar en GitHub.

### 4.4 Cuotas y solución de incidencias frecuentes
- **Cuota diaria de `MailApp`:** ~100 destinatarios/día en cuentas Gmail personales y ~1,500/día en Google Workspace institucional. (Cada envío del formulario consume 2 correos: 1 interno + 1 confirmación al remitente.)

| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| Aviso amarillo *"Falta conectar la URL..."* | `CONTACTO_WEBAPP_URL` está vacío en `js/contacto-form.js`. | Pegar la URL `/exec` de la implementación web. |
| No aparece la fila en `Hoja 1` | El script crea y escribe en la pestaña **`Mensajes_Contacto`**. | Cambiar a la pestaña `Mensajes_Contacto` en la parte inferior de Google Sheets. |
| Error `401` / `403` o pantalla de login Google | La implementación no permite acceso público. | Editar la implementación y seleccionar **Quién tiene acceso: Cualquier persona**. |
| Los cambios en el `.gs` no se reflejan | Solo se guardó con `Ctrl + S` sin crear nueva versión. | **Administrar implementaciones → Editar → Versión: Nueva versión → Implementar**. |
| No llega la confirmación al usuario | Bandeja de spam/no deseados o cuota diaria agotada. | Revisar **Correo no deseado** y ejecutar `probarEnvioLocal()` para consultar `MailApp.getRemainingDailyQuota()`. |

---

*Unidad de Planeamiento y Presupuesto (UPP) — AGROIDEAS | Modernización del Estado 2026*
