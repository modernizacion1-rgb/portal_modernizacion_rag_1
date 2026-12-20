/**
 * evaluaciones-innovacion.js
 * Carga dinámica de Informes de Evaluación FIIP (Sección 3.2) y Modal de Ficha + Visor PDF embebido.
 */

let evaluacionesInnovacionCache = null;

function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function extractDriveFileId(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed.includes('drive.google.com')) return null;

    const pathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (pathMatch) return pathMatch[1];

    try {
        const parsed = new URL(trimmed);
        const queryId = parsed.searchParams.get('id');
        if (queryId && /^[a-zA-Z0-9_-]+$/.test(queryId)) return queryId;
    } catch {
        return null;
    }
    return null;
}

function resolvePdfPreviewUrl(item) {
    if (!item) return '';
    if (item.preview_url && typeof item.preview_url === 'string' && item.preview_url.trim()) {
        const previewId = extractDriveFileId(item.preview_url);
        return previewId
            ? `https://drive.google.com/file/d/${previewId}/preview`
            : item.preview_url.trim();
    }
    const driveId = extractDriveFileId(item.pdf_url);
    return driveId ? `https://drive.google.com/file/d/${driveId}/preview` : (item.pdf_url || '');
}

function resolvePdfExternalUrl(item) {
    if (!item) return '';
    if (item.pdf_url && typeof item.pdf_url === 'string' && item.pdf_url.trim()) {
        return item.pdf_url.trim();
    }
    const driveId = extractDriveFileId(item.preview_url);
    return driveId ? `https://drive.google.com/file/d/${driveId}/view?usp=sharing` : '';
}

function getBadgeClasses(tipoEstilo) {
    const mapa = {
        emerald: 'bg-emerald-50 text-primary border-emerald-200',
        teal: 'bg-teal-50 text-teal-800 border-teal-200',
        amber: 'bg-amber-50 text-amber-800 border-amber-200'
    };
    return mapa[tipoEstilo] || 'bg-slate-100 text-slate-700 border-slate-200';
}

async function fetchEvaluacionesInnovacion() {
    if (evaluacionesInnovacionCache) return evaluacionesInnovacionCache;
    const response = await fetch('data/evaluaciones_innovacion.json');
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} al cargar data/evaluaciones_innovacion.json`);
    }
    evaluacionesInnovacionCache = await response.json();
    return evaluacionesInnovacionCache;
}

function renderEvaluacionesTable(evaluaciones) {
    const tbody = document.getElementById('tablaEvaluacionesInnovacionBody');
    if (!tbody) return;

    if (!Array.isArray(evaluaciones) || evaluaciones.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="py-10 px-4 text-center text-sm text-slate-500">
                    No hay informes de evaluación registrados por el momento.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = evaluaciones.map((item) => {
        const badgeClass = getBadgeClasses(item.tipo_estilo);
        const externalUrl = resolvePdfExternalUrl(item);
        const destCount = Array.isArray(item.destinatarios) ? item.destinatarios.length : 0;
        const extraDestHint = destCount > 1
            ? `<span class="text-primary font-semibold"> &middot; Ver los ${destCount} destinatarios en detalle</span>`
            : '';

        const chipsHtml = (Array.isArray(item.referencias_chips) ? item.referencias_chips : [])
            .map((chip) => `
                <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-700 whitespace-nowrap">
                    ${escapeHTML(chip)}
                </span>
            `).join('');

        return `
            <tr class="hover:bg-slate-50/80 transition-colors align-top">
                <td class="py-4 px-4 whitespace-nowrap">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badgeClass}">
                        <span class="font-mono font-black">${escapeHTML(item.hito)}</span>
                        <span>&middot;</span>
                        <span>${escapeHTML(item.etiqueta_tipo)}</span>
                    </span>
                </td>
                <td class="py-4 px-4 min-w-[230px]">
                    <div class="font-bold text-slate-900 text-xs sm:text-sm leading-snug">${escapeHTML(item.codigo)}</div>
                    <div class="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
                        <span class="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                            <i data-lucide="file-text" class="w-3.5 h-3.5 text-red-600 shrink-0"></i>
                            ${escapeHTML(item.archivo_pdf)}
                        </span>
                        <span class="text-[11px] text-slate-400">&middot; ${escapeHTML(item.fecha)}</span>
                    </div>
                </td>
                <td class="py-4 px-4 min-w-[260px]">
                    <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${escapeHTML(item.asunto)}</p>
                    <p class="text-xs text-slate-500 mt-1.5">
                        <span class="font-semibold text-slate-600">Para:</span> ${escapeHTML(item.para_resumen)}${extraDestHint}
                    </p>
                </td>
                <td class="py-4 px-4 min-w-[180px]">
                    <div class="flex flex-wrap gap-1.5">${chipsHtml}</div>
                </td>
                <td class="py-4 px-4 whitespace-nowrap">
                    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
                        <button
                            type="button"
                            onclick="openEvaluacionInnovacionModal('${escapeHTML(item.id)}')"
                            class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-secondary transition-colors shadow-sm whitespace-nowrap"
                        >
                            <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                            <span>Ver Detalle / PDF</span>
                        </button>
                        <a
                            href="${escapeHTML(externalUrl)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900 transition-colors whitespace-nowrap"
                            title="Abrir PDF en Google Drive en una nueva pestaña"
                        >
                            <span>PDF</span>
                            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                        </a>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    if (window.lucide) {
        lucide.createIcons();
    }
}

function renderEvaluacionModalContent(item) {
    const badgeEl = document.getElementById('evalModalBadge');
    const titleEl = document.getElementById('evalModalTitle');
    const filenameEl = document.getElementById('evalModalFilename');
    const deEl = document.getElementById('evalModalDe');
    const asuntoEl = document.getElementById('evalModalAsunto');
    const destContainer = document.getElementById('evalModalDestinatarios');
    const refsContainer = document.getElementById('evalModalReferencias');
    const iframe = document.getElementById('evalModalIframe');
    const loadingEl = document.getElementById('evalModalPdfLoading');
    const externalLink = document.getElementById('evalModalExternalLink');

    if (badgeEl) {
        badgeEl.textContent = `${item.hito} · ${item.etiqueta_tipo}`;
    }
    if (titleEl) {
        titleEl.textContent = item.codigo;
    }
    if (filenameEl) {
        filenameEl.textContent = `${item.archivo_pdf} · ${item.fecha}`;
    }
    if (deEl) {
        deEl.textContent = item.de || '--';
    }
    if (asuntoEl) {
        asuntoEl.textContent = item.asunto || '--';
    }

    if (destContainer) {
        const destinatarios = Array.isArray(item.destinatarios) ? item.destinatarios : [];
        const gridClass = destinatarios.length > 1
            ? 'grid grid-cols-1 md:grid-cols-2 gap-2'
            : 'grid grid-cols-1 gap-2';
        destContainer.className = gridClass;
        destContainer.innerHTML = destinatarios.map((d) => `
            <div class="p-3 bg-white rounded-xl border border-slate-200 text-xs">
                <p class="font-bold text-slate-900 leading-snug">${escapeHTML(d.nombre)}</p>
                <p class="text-slate-500 mt-0.5 leading-snug">${escapeHTML(d.cargo)}</p>
            </div>
        `).join('');
    }

    if (refsContainer) {
        const refs = Array.isArray(item.referencias) ? item.referencias : [];
        refsContainer.innerHTML = refs.map((ref) => `
            <li class="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                <i data-lucide="corner-down-right" class="w-3.5 h-3.5 text-secondary shrink-0 mt-0.5"></i>
                <span>${escapeHTML(ref)}</span>
            </li>
        `).join('');
    }

    const previewUrl = resolvePdfPreviewUrl(item);
    const externalUrl = resolvePdfExternalUrl(item);

    if (externalLink) {
        externalLink.href = externalUrl || '#';
    }

    if (iframe) {
        if (loadingEl) loadingEl.classList.remove('hidden');
        iframe.title = `Vista previa: ${item.archivo_pdf}`;
        iframe.onload = () => {
            if (loadingEl) loadingEl.classList.add('hidden');
        };
        iframe.src = previewUrl;
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

async function openEvaluacionInnovacionModal(evalId) {
    try {
        const data = await fetchEvaluacionesInnovacion();
        const item = (data.evaluaciones || []).find((entry) => entry.id === evalId);
        if (!item) return;

        renderEvaluacionModalContent(item);

        const modal = document.getElementById('evaluacionInnovacionModal');
        if (!modal) return;
        const modalPanel = modal.firstElementChild;

        modal.classList.remove('hidden');
        void modal.offsetWidth;
        modal.classList.remove('opacity-0');
        if (modalPanel) modalPanel.classList.remove('scale-95');
        document.body.classList.add('overflow-hidden');
    } catch (error) {
        console.error('Error abriendo el modal de evaluación FIIP:', error);
    }
}

function closeEvaluacionInnovacionModal() {
    const modal = document.getElementById('evaluacionInnovacionModal');
    if (!modal || modal.classList.contains('hidden')) return;
    const modalPanel = modal.firstElementChild;
    const iframe = document.getElementById('evalModalIframe');

    modal.classList.add('opacity-0');
    if (modalPanel) modalPanel.classList.add('scale-95');
    document.body.classList.remove('overflow-hidden');

    setTimeout(() => {
        modal.classList.add('hidden');
        if (iframe) {
            iframe.onload = null;
            iframe.src = '';
        }
    }, 250);
}

window.openEvaluacionInnovacionModal = openEvaluacionInnovacionModal;
window.closeEvaluacionInnovacionModal = closeEvaluacionInnovacionModal;

document.addEventListener('DOMContentLoaded', async () => {
    const tbody = document.getElementById('tablaEvaluacionesInnovacionBody');
    if (!tbody) return;

    try {
        const data = await fetchEvaluacionesInnovacion();
        renderEvaluacionesTable(data.evaluaciones || []);
    } catch (error) {
        console.error('Error cargando informes de evaluación FIIP:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="py-8 px-4 text-center text-sm text-red-700 bg-red-50/50">
                    No se pudieron cargar los informes de evaluación. Intenta recargar la página.
                </td>
            </tr>
        `;
    }

    const modal = document.getElementById('evaluacionInnovacionModal');
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeEvaluacionInnovacionModal();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeEvaluacionInnovacionModal();
        }
    });
});
