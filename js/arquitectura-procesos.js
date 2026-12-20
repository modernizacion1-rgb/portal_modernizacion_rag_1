/**
 * arquitectura-procesos.js
 * Carga dinámica de Arquitectura de Procesos (Sección 4.1),
 * bloque escalable para Fichas de Producto y Proceso (FPP) y modal Visor PDF embebido.
 */

let arquitecturaDataCache = null;

function arquitecturaEscapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function arquitecturaExtractDriveId(rawUrl) {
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

function arquitecturaResolvePreviewUrl(item) {
    if (!item) return '';
    if (item.preview_url && typeof item.preview_url === 'string' && item.preview_url.trim()) {
        const previewId = arquitecturaExtractDriveId(item.preview_url);
        return previewId
            ? `https://drive.google.com/file/d/${previewId}/preview`
            : item.preview_url.trim();
    }
    const driveId = arquitecturaExtractDriveId(item.pdf_url);
    return driveId ? `https://drive.google.com/file/d/${driveId}/preview` : (item.pdf_url || '');
}

function arquitecturaResolveExternalUrl(item) {
    if (!item) return '';
    if (item.pdf_url && typeof item.pdf_url === 'string' && item.pdf_url.trim()) {
        return item.pdf_url.trim();
    }
    const driveId = arquitecturaExtractDriveId(item.preview_url);
    return driveId ? `https://drive.google.com/file/d/${driveId}/view?usp=sharing` : '';
}

function arquitecturaGetStyleClasses(tipoEstilo) {
    if (tipoEstilo === 'amber') {
        return {
            iconBox: 'bg-amber-50 text-amber-700 border border-amber-200',
            badge: 'bg-amber-50 text-amber-800 border-amber-200'
        };
    }
    return {
        iconBox: 'bg-emerald-50 text-primary border border-emerald-200',
        badge: 'bg-emerald-50 text-primary border-emerald-200'
    };
}

async function fetchArquitecturaProcesos() {
    if (arquitecturaDataCache) return arquitecturaDataCache;
    const response = await fetch('data/arquitectura_procesos.json');
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} al cargar data/arquitectura_procesos.json`);
    }
    arquitecturaDataCache = await response.json();
    return arquitecturaDataCache;
}

function renderArquitecturaDocs(docs) {
    const grid = document.getElementById('arquitecturaDocsGrid');
    if (!grid) return;

    if (!Array.isArray(docs) || docs.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full py-8 px-4 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
                No hay documentos de arquitectura registrados por el momento.
            </div>
        `;
        return;
    }

    grid.innerHTML = docs.map((item) => {
        const styles = arquitecturaGetStyleClasses(item.tipo_estilo);
        const externalUrl = arquitecturaResolveExternalUrl(item);
        const iconName = item.icono || 'file-text';

        return `
            <article class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all flex flex-col justify-between gap-4">
                <div class="space-y-3">
                    <div class="flex items-start justify-between gap-3">
                        <div class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${styles.iconBox}">
                            <i data-lucide="${arquitecturaEscapeHTML(iconName)}" class="w-6 h-6"></i>
                        </div>
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${styles.badge}">
                            <span class="font-mono font-black">${arquitecturaEscapeHTML(item.orden || '01')}</span>
                            <span>&middot;</span>
                            <span>${arquitecturaEscapeHTML(item.tipo_etiqueta || 'Documento')}</span>
                        </span>
                    </div>

                    <div>
                        <h4 class="font-bold text-slate-900 text-base sm:text-lg leading-snug">
                            ${arquitecturaEscapeHTML(item.nombre)}
                        </h4>
                        <p class="text-xs font-semibold text-primary mt-0.5">
                            ${arquitecturaEscapeHTML(item.subtitulo || '')}
                        </p>
                    </div>

                    <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        ${arquitecturaEscapeHTML(item.descripcion || '')}
                    </p>

                    <div class="flex flex-wrap items-center gap-2 text-[11px]">
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono max-w-full truncate" title="${arquitecturaEscapeHTML(item.archivo_pdf || '')}">
                            <i data-lucide="file-text" class="w-3.5 h-3.5 text-red-600 shrink-0"></i>
                            <span class="truncate">${arquitecturaEscapeHTML(item.archivo_pdf || '')}</span>
                        </span>
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            <i data-lucide="calendar" class="w-3 h-3 text-slate-400"></i>
                            ${arquitecturaEscapeHTML(item.fecha || '')}
                        </span>
                    </div>
                </div>

                <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                        type="button"
                        onclick="openArquitecturaProcesoModal('${arquitecturaEscapeHTML(item.id)}')"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
                    >
                        <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                        <span>Ver Detalle / PDF</span>
                    </button>
                    <a
                        href="${arquitecturaEscapeHTML(externalUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900 text-xs font-bold transition-colors whitespace-nowrap"
                        title="Abrir PDF en Google Drive en una nueva pestaña"
                    >
                        <span>PDF</span>
                        <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                    </a>
                </div>
            </article>
        `;
    }).join('');
}

function renderArquitecturaFichas(fichas) {
    const container = document.getElementById('arquitecturaFichasBlock');
    if (!container) return;

    if (!Array.isArray(fichas) || fichas.length === 0) {
        container.innerHTML = `
            <div class="bg-white rounded-2xl border border-emerald-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
                <div class="flex items-start gap-3.5">
                    <div class="w-11 h-11 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 flex items-center justify-center shrink-0">
                        <i data-lucide="files" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <div class="flex flex-wrap items-center gap-2 mb-1">
                            <h4 class="font-bold text-slate-800 text-sm">Fichas de Producto y Proceso (FPP) y Procedimientos</h4>
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-primary border border-emerald-200">
                                Publicadas en Sección 4.2
                            </span>
                        </div>
                        <p class="text-xs text-slate-500 leading-relaxed">
                            Consulta las fichas desagregadas de los 12 macroprocesos Nivel 0 clasificadas en Estratégicos, Misionales y de Soporte (NT N° 002-2025-PCM/SGP).
                        </p>
                        <div class="flex flex-wrap gap-1.5 mt-2.5">
                            <span class="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700">Estratégicos</span>
                            <span class="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-primary">Misionales</span>
                            <span class="px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-[10px] font-semibold text-teal-800">Soporte</span>
                        </div>
                    </div>
                </div>
                <button
                    type="button"
                    onclick="if (typeof openSeccion42DocumentosOperativos === 'function') openSeccion42DocumentosOperativos();"
                    class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors shadow-sm shrink-0 whitespace-nowrap"
                >
                    <i data-lucide="arrow-down-circle" class="w-4 h-4"></i>
                    <span>Explorar Fichas en Sección 4.2</span>
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="space-y-3">
            <h4 class="text-xs font-black uppercase tracking-wider text-slate-500">Fichas de Producto y Proceso (FPP)</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${fichas.map((item) => {
                    const externalUrl = arquitecturaResolveExternalUrl(item);
                    return `
                        <div class="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3">
                            <div class="min-w-0">
                                <span class="inline-block px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold mb-1">
                                    ${arquitecturaEscapeHTML(item.tipo_proceso || 'Proceso')}
                                </span>
                                <h5 class="font-bold text-slate-800 text-sm leading-snug">${arquitecturaEscapeHTML(item.nombre)}</h5>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <button type="button" onclick="openArquitecturaProcesoModal('${arquitecturaEscapeHTML(item.id)}')" class="px-2.5 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-secondary transition-colors">
                                    Ver
                                </button>
                                <a href="${arquitecturaEscapeHTML(externalUrl)}" target="_blank" rel="noopener noreferrer" class="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-900 transition-colors" title="Abrir PDF en Google Drive">
                                    <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                                </a>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

function renderArquitecturaModalContent(item) {
    const badgeEl = document.getElementById('arqModalBadge');
    const titleEl = document.getElementById('arqModalTitle');
    const subtitleEl = document.getElementById('arqModalSubtitle');
    const metaGrid = document.getElementById('arqModalMetaGrid');
    const iframe = document.getElementById('arqModalIframe');
    const loadingEl = document.getElementById('arqModalPdfLoading');
    const externalLink = document.getElementById('arqModalExternalLink');

    if (badgeEl) {
        badgeEl.textContent = `${item.orden || ''} · ${item.tipo_etiqueta || item.tipo_proceso || 'Documento Oficial'}`.replace(/^\s*·\s*/, '');
    }
    if (titleEl) {
        titleEl.textContent = item.nombre || 'Documento';
    }
    if (subtitleEl) {
        subtitleEl.textContent = item.subtitulo || item.archivo_pdf || '';
    }
    if (metaGrid) {
        metaGrid.innerHTML = `
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Archivo PDF</span>
                <p class="text-xs font-mono text-slate-800 mt-0.5 break-all">${arquitecturaEscapeHTML(item.archivo_pdf || '--')}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Fecha / Vigencia</span>
                <p class="text-xs font-bold text-slate-800 mt-0.5">${arquitecturaEscapeHTML(item.fecha || '--')}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-2">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Marco Normativo</span>
                <p class="text-xs font-semibold text-primary mt-0.5">${arquitecturaEscapeHTML(item.norma_referencia || 'NT N° 002-2025-PCM/SGP')}</p>
            </div>
            <div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/80 sm:col-span-2">
                <span class="text-[10px] font-black uppercase tracking-wider text-primary block">Descripción</span>
                <p class="text-xs text-slate-700 mt-0.5 leading-relaxed">${arquitecturaEscapeHTML(item.descripcion || '--')}</p>
            </div>
        `;
    }

    const previewUrl = arquitecturaResolvePreviewUrl(item);
    const externalUrl = arquitecturaResolveExternalUrl(item);

    if (externalLink) {
        externalLink.href = externalUrl || '#';
    }
    if (iframe) {
        if (loadingEl) loadingEl.classList.remove('hidden');
        iframe.title = `Vista previa: ${item.nombre || item.archivo_pdf || 'Documento'}`;
        iframe.onload = () => {
            if (loadingEl) loadingEl.classList.add('hidden');
        };
        iframe.src = previewUrl;
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

async function openArquitecturaProcesoModal(docId) {
    try {
        const data = await fetchArquitecturaProcesos();
        const allItems = [
            ...(Array.isArray(data.documentos_principales) ? data.documentos_principales : []),
            ...(Array.isArray(data.fichas_procesos) ? data.fichas_procesos : [])
        ];
        const item = allItems.find((entry) => entry.id === docId);
        if (!item) return;

        renderArquitecturaModalContent(item);

        const modal = document.getElementById('arquitecturaProcesoModal');
        if (!modal) return;
        const modalPanel = modal.firstElementChild;

        modal.classList.remove('hidden');
        void modal.offsetWidth;
        modal.classList.remove('opacity-0');
        if (modalPanel) modalPanel.classList.remove('scale-95');
        document.body.classList.add('overflow-hidden');
    } catch (error) {
        console.error('Error abriendo el modal de Arquitectura de Procesos:', error);
    }
}

function closeArquitecturaProcesoModal() {
    const modal = document.getElementById('arquitecturaProcesoModal');
    if (!modal || modal.classList.contains('hidden')) return;
    const modalPanel = modal.firstElementChild;
    const iframe = document.getElementById('arqModalIframe');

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

window.openArquitecturaProcesoModal = openArquitecturaProcesoModal;
window.closeArquitecturaProcesoModal = closeArquitecturaProcesoModal;

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('arquitecturaDocsGrid');
    if (!grid) return;

    try {
        const data = await fetchArquitecturaProcesos();
        renderArquitecturaDocs(data.documentos_principales || []);
        renderArquitecturaFichas(data.fichas_procesos || []);
        if (window.lucide) {
            lucide.createIcons();
        }
    } catch (error) {
        console.error('Error cargando Arquitectura de Procesos:', error);
        grid.innerHTML = `
            <div class="col-span-full py-8 px-4 text-center text-sm text-red-700 bg-red-50/50 rounded-2xl border border-red-200">
                No se pudieron cargar los documentos de Arquitectura de Procesos. Intenta recargar la página.
            </div>
        `;
    }

    const modal = document.getElementById('arquitecturaProcesoModal');
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeArquitecturaProcesoModal();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeArquitecturaProcesoModal();
        }
    });
});
