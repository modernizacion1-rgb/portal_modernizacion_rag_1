/**
 * portafolio-innovacion.js
 * Carga dinámica del Portafolio Institucional de Innovación Pública (Sección 3.1),
 * KPIs, filtros instantáneos y modal de Ficha FIIP (Anexo 5) + Visor PDF embebido.
 */

let portafolioDataCache = null;
const portafolioState = {
    estado: 'all',
    unidad: 'all',
    query: ''
};

function portafolioEscapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function portafolioNormalizeText(str) {
    if (!str) return '';
    return String(str)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function portafolioExtractDriveId(rawUrl) {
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

function portafolioResolvePreviewUrl(item) {
    if (!item) return '';
    if (item.preview_url && typeof item.preview_url === 'string' && item.preview_url.trim()) {
        const previewId = portafolioExtractDriveId(item.preview_url);
        return previewId
            ? `https://drive.google.com/file/d/${previewId}/preview`
            : item.preview_url.trim();
    }
    const driveId = portafolioExtractDriveId(item.pdf_url);
    return driveId ? `https://drive.google.com/file/d/${driveId}/preview` : (item.pdf_url || '');
}

function portafolioResolveExternalUrl(item) {
    if (!item) return '';
    if (item.pdf_url && typeof item.pdf_url === 'string' && item.pdf_url.trim()) {
        return item.pdf_url.trim();
    }
    const driveId = portafolioExtractDriveId(item.preview_url);
    return driveId ? `https://drive.google.com/file/d/${driveId}/view?usp=sharing` : '';
}

function portafolioGetPeiCode(objetivoPei) {
    if (!objetivoPei) return 'OEI';
    const match = String(objetivoPei).match(/OEI\.\d+/i);
    return match ? match[0].toUpperCase() : 'OEI';
}

function portafolioGetPrimaryCodeLabel(item) {
    if (item.codigo_proyecto) {
        return `${item.codigo_proyecto} · Ficha ${item.codigo_ficha}`;
    }
    return `Ficha ${item.codigo_ficha}`;
}

function filterPortafolioRegistros(registros, filters = {}) {
    if (!Array.isArray(registros)) return [];
    const estado = filters.estado || 'all';
    const unidad = filters.unidad || 'all';
    const queryNorm = portafolioNormalizeText((filters.query || '').trim());

    return registros.filter((item) => {
        if (estado !== 'all' && item.estado !== estado) {
            return false;
        }
        if (unidad !== 'all') {
            const unidades = Array.isArray(item.unidades_responsables) ? item.unidades_responsables : [];
            const matchesResp = item.responsable === unidad;
            const matchesTeam = unidades.includes(unidad);
            if (!matchesResp && !matchesTeam) return false;
        }
        if (queryNorm) {
            const haystack = portafolioNormalizeText([
                item.codigo_proyecto || '',
                item.codigo_ficha || '',
                item.nombre || '',
                item.nombre_ficha || '',
                item.responsable || '',
                item.objetivo_pei || '',
                item.tipo_solucion || ''
            ].join(' '));
            if (!haystack.includes(queryNorm)) return false;
        }
        return true;
    });
}

async function fetchPortafolioInnovacion() {
    if (portafolioDataCache) return portafolioDataCache;
    const response = await fetch('data/portafolio_innovacion.json');
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} al cargar data/portafolio_innovacion.json`);
    }
    portafolioDataCache = await response.json();
    return portafolioDataCache;
}

function renderPortafolioKpis(data) {
    const registros = Array.isArray(data.registros) ? data.registros : [];
    const proyectosCount = registros.filter((r) => r.estado === 'Proyecto en ejecución').length;
    const iniciativasCount = registros.filter((r) => r.estado === 'Presentado').length;

    const totalEl = document.getElementById('portafolioTotalCount');
    const proyEl = document.getElementById('portafolioProyectosCount');
    const inicEl = document.getElementById('portafolioIniciativasCount');
    const anexoBtn = document.getElementById('btnAnexo5Sheets');

    if (totalEl) totalEl.textContent = String(registros.length);
    if (proyEl) proyEl.textContent = String(proyectosCount);
    if (inicEl) inicEl.textContent = String(iniciativasCount);
    if (anexoBtn && data.metadata && data.metadata.anexo5_url) {
        anexoBtn.href = data.metadata.anexo5_url;
    }
}

function populatePortafolioUnidades(registros) {
    const select = document.getElementById('portafolioUnidadSelect');
    if (!select) return;

    const unidadesSet = new Set();
    registros.forEach((item) => {
        if (item.responsable) unidadesSet.add(item.responsable);
    });

    const sorted = Array.from(unidadesSet).sort();
    select.innerHTML = `<option value="all">Todas las unidades (${sorted.length})</option>` +
        sorted.map((u) => `<option value="${portafolioEscapeHTML(u)}">${portafolioEscapeHTML(u)}</option>`).join('');
}

function updatePortafolioStatePills() {
    const buttons = document.querySelectorAll('[data-portafolio-estado]');
    buttons.forEach((btn) => {
        const value = btn.getAttribute('data-portafolio-estado');
        const isActive = value === portafolioState.estado;
        btn.classList.remove('bg-primary', 'text-white', 'border-primary', 'bg-white', 'text-slate-600', 'border-slate-200', 'hover:bg-slate-100');
        if (isActive) {
            btn.classList.add('bg-primary', 'text-white', 'border-primary');
        } else {
            btn.classList.add('bg-white', 'text-slate-600', 'border-slate-200', 'hover:bg-slate-100');
        }
    });
}

function resetPortafolioFilters() {
    portafolioState.estado = 'all';
    portafolioState.unidad = 'all';
    portafolioState.query = '';

    const select = document.getElementById('portafolioUnidadSelect');
    const search = document.getElementById('portafolioSearchInput');
    if (select) select.value = 'all';
    if (search) search.value = '';

    updatePortafolioStatePills();
    renderFilteredPortafolio();
}

function renderPortafolioCards(registros, totalCount) {
    const grid = document.getElementById('portafolioGrid');
    const countLabel = document.getElementById('portafolioResultCount');
    if (countLabel) {
        countLabel.textContent = `Mostrando ${registros.length} de ${totalCount} registros`;
    }
    if (!grid) return;

    if (!Array.isArray(registros) || registros.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <i data-lucide="search-x" class="w-10 h-10 text-slate-400 mx-auto mb-3"></i>
                <p class="text-sm font-bold text-slate-700">No se encontraron fichas con los filtros seleccionados</p>
                <p class="text-xs text-slate-500 mt-1 mb-4">Ajusta el estado, la unidad responsable o el texto de búsqueda.</p>
                <button type="button" onclick="resetPortafolioFilters()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-secondary transition-colors">
                    <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                    <span>Restablecer filtros</span>
                </button>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    grid.innerHTML = registros.map((item) => {
        const isProyecto = item.estado === 'Proyecto en ejecución';
        const codeLabel = portafolioGetPrimaryCodeLabel(item);
        const codeClasses = isProyecto
            ? 'bg-emerald-50 text-primary border-emerald-200'
            : 'bg-slate-100 text-slate-700 border-slate-200';
        const statusClasses = isProyecto
            ? 'bg-primary text-white'
            : 'bg-amber-100 text-amber-900 border border-amber-200';
        const statusLabel = isProyecto ? 'Proyecto en ejecución' : 'Presentado';
        const peiCode = portafolioGetPeiCode(item.objetivo_pei);
        const teamCount = Array.isArray(item.unidades_responsables) ? item.unidades_responsables.length : 1;
        const teamHint = teamCount > 1 ? ` (+${teamCount - 1})` : '';
        const externalUrl = portafolioResolveExternalUrl(item);

        return `
            <article class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all flex flex-col justify-between gap-4">
                <div class="space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="inline-flex items-center px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold ${codeClasses}">
                            ${portafolioEscapeHTML(codeLabel)}
                        </span>
                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${statusClasses}">
                            ${portafolioEscapeHTML(statusLabel)}
                        </span>
                    </div>

                    <h4 class="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                        ${portafolioEscapeHTML(item.nombre)}
                    </h4>

                    <div class="flex flex-wrap gap-1.5 text-[11px]">
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                            <i data-lucide="building-2" class="w-3 h-3 text-primary"></i>
                            ${portafolioEscapeHTML(item.responsable)}${portafolioEscapeHTML(teamHint)}
                        </span>
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            <i data-lucide="calendar" class="w-3 h-3 text-slate-400"></i>
                            ${portafolioEscapeHTML(item.fecha_inicio)}
                        </span>
                        <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 font-semibold">
                            ${portafolioEscapeHTML(peiCode)}
                        </span>
                        <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                            ${portafolioEscapeHTML(item.tipo_solucion)}
                        </span>
                    </div>
                </div>

                <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                        type="button"
                        onclick="openPortafolioInnovacionModal('${portafolioEscapeHTML(item.id)}')"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
                    >
                        <i data-lucide="file-search" class="w-3.5 h-3.5"></i>
                        <span>Ver Ficha FIIP / Detalle</span>
                    </button>
                    <a
                        href="${portafolioEscapeHTML(externalUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900 text-xs font-bold transition-colors whitespace-nowrap"
                        title="Abrir ficha PDF en Google Drive"
                    >
                        <span>PDF</span>
                        <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                    </a>
                </div>
            </article>
        `;
    }).join('');

    if (window.lucide) {
        lucide.createIcons();
    }
}

function renderFilteredPortafolio() {
    if (!portafolioDataCache) return;
    const all = Array.isArray(portafolioDataCache.registros) ? portafolioDataCache.registros : [];
    const filtered = filterPortafolioRegistros(all, portafolioState);
    renderPortafolioCards(filtered, all.length);
}

function renderPortafolioModalContent(item) {
    const isProyecto = item.estado === 'Proyecto en ejecución';
    const badgeEl = document.getElementById('portModalBadge');
    const codeEl = document.getElementById('portModalCode');
    const titleEl = document.getElementById('portModalTitle');
    const metaGrid = document.getElementById('portModalMetaGrid');
    const trazBox = document.getElementById('portModalTrazabilidad');
    const trazLinks = document.getElementById('portModalTrazabilidadLinks');
    const iframe = document.getElementById('portModalIframe');
    const loadingEl = document.getElementById('portModalPdfLoading');
    const externalLink = document.getElementById('portModalExternalLink');

    if (badgeEl) {
        badgeEl.textContent = isProyecto ? 'Proyecto en ejecución' : 'Iniciativa presentada';
    }
    if (codeEl) {
        codeEl.textContent = portafolioGetPrimaryCodeLabel(item);
    }
    if (titleEl) {
        titleEl.textContent = item.nombre;
    }

    if (metaGrid) {
        const unidades = Array.isArray(item.unidades_responsables) ? item.unidades_responsables.join(', ') : item.responsable;
        metaGrid.innerHTML = `
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Fecha de inicio</span>
                <p class="text-xs font-bold text-slate-800 mt-0.5">${portafolioEscapeHTML(item.fecha_inicio)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Unidad responsable</span>
                <p class="text-xs font-bold text-slate-800 mt-0.5">${portafolioEscapeHTML(item.responsable)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Equipo / Unidades</span>
                <p class="text-xs font-semibold text-slate-700 mt-0.5">${portafolioEscapeHTML(unidades)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Tipo de solución</span>
                <p class="text-xs font-semibold text-slate-700 mt-0.5">${portafolioEscapeHTML(item.tipo_solucion)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-2">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Fuente u origen</span>
                <p class="text-xs text-slate-700 mt-0.5">${portafolioEscapeHTML(item.fuente_origen)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-2">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Objetivo PEI</span>
                <p class="text-xs text-slate-700 mt-0.5 leading-relaxed">${portafolioEscapeHTML(item.objetivo_pei)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-2">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Actividad POI</span>
                <p class="text-xs text-slate-700 mt-0.5 leading-relaxed">${portafolioEscapeHTML(item.actividad_poi)}</p>
            </div>
            <div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/80 sm:col-span-2">
                <span class="text-[10px] font-black uppercase tracking-wider text-primary block">Situación / Descripción (Anexo 5)</span>
                <p class="text-xs text-slate-700 mt-0.5 leading-relaxed">${portafolioEscapeHTML(item.descripcion)}</p>
            </div>
        `;
    }

    if (trazBox && trazLinks) {
        const rel = item.enlaces_relacionados;
        if (rel) {
            const links = [];
            if (rel.informe_evaluacion && rel.informe_evaluacion.url) {
                links.push(`
                    <a href="${portafolioEscapeHTML(rel.informe_evaluacion.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-primary hover:bg-primary hover:text-white text-xs font-bold transition-colors">
                        <i data-lucide="file-check-2" class="w-3.5 h-3.5"></i>
                        <span>${portafolioEscapeHTML(rel.informe_evaluacion.codigo)}</span>
                        <i data-lucide="external-link" class="w-3 h-3"></i>
                    </a>
                `);
            }
            if (rel.aprobacion && rel.aprobacion.url) {
                links.push(`
                    <a href="${portafolioEscapeHTML(rel.aprobacion.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-600 hover:text-white text-xs font-bold transition-colors">
                        <i data-lucide="stamp" class="w-3.5 h-3.5"></i>
                        <span>${portafolioEscapeHTML(rel.aprobacion.codigo)}</span>
                        <i data-lucide="external-link" class="w-3 h-3"></i>
                    </a>
                `);
            }
            if (rel.carpeta_gestion) {
                links.push(`
                    <a href="${portafolioEscapeHTML(rel.carpeta_gestion)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-800 hover:text-white text-xs font-bold transition-colors">
                        <i data-lucide="folder-open" class="w-3.5 h-3.5"></i>
                        <span>Carpeta de gestión del proyecto</span>
                        <i data-lucide="external-link" class="w-3 h-3"></i>
                    </a>
                `);
            }
            trazLinks.innerHTML = links.join('');
            trazBox.classList.remove('hidden');
        } else {
            trazLinks.innerHTML = '';
            trazBox.classList.add('hidden');
        }
    }

    const previewUrl = portafolioResolvePreviewUrl(item);
    const externalUrl = portafolioResolveExternalUrl(item);

    if (externalLink) {
        externalLink.href = externalUrl || '#';
    }
    if (iframe) {
        if (loadingEl) loadingEl.classList.remove('hidden');
        iframe.title = `Vista previa: ${portafolioGetPrimaryCodeLabel(item)}`;
        iframe.onload = () => {
            if (loadingEl) loadingEl.classList.add('hidden');
        };
        iframe.src = previewUrl;
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

async function openPortafolioInnovacionModal(recordId) {
    try {
        const data = await fetchPortafolioInnovacion();
        const item = (data.registros || []).find((entry) => entry.id === recordId);
        if (!item) return;

        renderPortafolioModalContent(item);

        const modal = document.getElementById('portafolioInnovacionModal');
        if (!modal) return;
        const modalPanel = modal.firstElementChild;

        modal.classList.remove('hidden');
        void modal.offsetWidth;
        modal.classList.remove('opacity-0');
        if (modalPanel) modalPanel.classList.remove('scale-95');
        document.body.classList.add('overflow-hidden');
    } catch (error) {
        console.error('Error abriendo el modal del portafolio FIIP:', error);
    }
}

function closePortafolioInnovacionModal() {
    const modal = document.getElementById('portafolioInnovacionModal');
    if (!modal || modal.classList.contains('hidden')) return;
    const modalPanel = modal.firstElementChild;
    const iframe = document.getElementById('portModalIframe');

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

window.openPortafolioInnovacionModal = openPortafolioInnovacionModal;
window.closePortafolioInnovacionModal = closePortafolioInnovacionModal;
window.resetPortafolioFilters = resetPortafolioFilters;

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('portafolioGrid');
    if (!grid) return;

    try {
        const data = await fetchPortafolioInnovacion();
        const registros = Array.isArray(data.registros) ? data.registros : [];

        renderPortafolioKpis(data);
        populatePortafolioUnidades(registros);
        updatePortafolioStatePills();
        renderPortafolioCards(registros, registros.length);

        document.querySelectorAll('[data-portafolio-estado]').forEach((btn) => {
            btn.addEventListener('click', () => {
                portafolioState.estado = btn.getAttribute('data-portafolio-estado') || 'all';
                updatePortafolioStatePills();
                renderFilteredPortafolio();
            });
        });

        const unidadSelect = document.getElementById('portafolioUnidadSelect');
        if (unidadSelect) {
            unidadSelect.addEventListener('change', () => {
                portafolioState.unidad = unidadSelect.value || 'all';
                renderFilteredPortafolio();
            });
        }

        const searchInput = document.getElementById('portafolioSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                portafolioState.query = searchInput.value || '';
                renderFilteredPortafolio();
            });
        }
    } catch (error) {
        console.error('Error cargando portafolio FIIP:', error);
        grid.innerHTML = `
            <div class="col-span-full py-8 px-4 text-center text-sm text-red-700 bg-red-50/50 rounded-2xl border border-red-200">
                No se pudo cargar el Portafolio Institucional de Innovación Pública. Intenta recargar la página.
            </div>
        `;
    }

    const modal = document.getElementById('portafolioInnovacionModal');
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closePortafolioInnovacionModal();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closePortafolioInnovacionModal();
        }
    });
});
