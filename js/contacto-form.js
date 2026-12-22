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

function contactoPrefillFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const origen = String(params.get('origen') || '').trim().toLowerCase();
    const asunto = String(params.get('asunto') || '').trim().toLowerCase();
    const consulta = String(params.get('consulta') || '').trim();

    if (!origen && !asunto && !consulta) return;

    const asuntoEl = document.getElementById('asunto');
    if (asuntoEl && asunto && Object.prototype.hasOwnProperty.call(CONTACTO_ASUNTO_LABELS, asunto)) {
        asuntoEl.value = asunto;
    }

    const mensajeEl = document.getElementById('mensaje');
    if (mensajeEl && consulta) {
        const clamped = consulta.slice(0, 2600);
        const prefix = origen === 'chatbot'
            ? `Consulta derivada desde el Asistente Virtual SAMGP:\n"${clamped}"\n\nDetalle adicional: `
            : clamped;
        mensajeEl.value = prefix.slice(0, 3000);
    }

    if (origen === 'chatbot') {
        contactoShowStatus(
            'warning',
            'Consulta derivada desde el Asistente Virtual SAMGP',
            'Hemos prellenado tu consulta en el formulario. Completa tus datos y envíala para que un especialista de la UPP te atienda.'
        );
        const nombreEl = document.getElementById('nombre');
        if (nombreEl && typeof nombreEl.focus === 'function') nombreEl.focus();
    }

    if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

function initContactoForm() {
    const form = document.getElementById('contactoForm');
    if (!form) return;
    form.addEventListener('submit', contactoSubmitHandler);
    contactoPrefillFromUrl();
}

window.contactoValidatePayload = contactoValidatePayload;
window.contactoSetEndpointUrl = contactoSetEndpointUrl;
window.contactoSubmitHandler = contactoSubmitHandler;
window.contactoPrefillFromUrl = contactoPrefillFromUrl;

document.addEventListener('DOMContentLoaded', initContactoForm);
