/**
 * documentos-operativos.js
 * Explorador filtrable y paginado de Fichas de Procesos y Procedimientos (Sección 4.2),
 * agrupado por código de proceso, con visor modal de solo lectura y descarga PDF.
 */

let docOpDataCache = null;
const docOpState = {
    clasificacion: 'all',
    macroproceso: 'all',
    nivel: 'all',
    tipoFicha: 'all',
    query: '',
    page: 1,
    pageSize: 25
};
const docOpModalState = {
    codigo: null,
    tipo: null
};

function docOpEscapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function docOpNormalizeText(str) {
    if (!str) return '';
    return String(str)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function filterDocOpProcesos(procesos, filters = {}) {
    if (!Array.isArray(procesos)) return [];
    const clasificacion = filters.clasificacion || 'all';
    const macroproceso = filters.macroproceso || 'all';
    const nivel = filters.nivel !== undefined && filters.nivel !== null ? String(filters.nivel) : 'all';
    const tipoFicha = filters.tipoFicha || 'all';
    const queryNorm = docOpNormalizeText((filters.query || '').trim());

    return procesos.filter((item) => {
        if (clasificacion !== 'all' && item.clasificacion !== clasificacion) return false;
        if (macroproceso !== 'all' && item.macroproceso !== macroproceso) return false;
        if (nivel !== 'all' && String(item.nivel) !== nivel) return false;

        if (tipoFicha === 'proceso' && !item.ficha_proceso) return false;
        if (tipoFicha === 'procedimiento' && !item.ficha_procedimiento) return false;
        if (tipoFicha === 'ambas' && (!item.ficha_proceso || !item.ficha_procedimiento)) return false;

        if (queryNorm) {
            const haystack = docOpNormalizeText([
                item.codigo || '',
                item.macroproceso || '',
                item.denominacion || '',
                item.producto_oficial || '',
                item.ficha_proceso ? item.ficha_proceso.nombre_archivo : '',
                item.ficha_procedimiento ? item.ficha_procedimiento.nombre_archivo : ''
            ].join(' '));
            if (!haystack.includes(queryNorm)) return false;
        }
        return true;
    });
}

function paginateDocOpProcesos(list, page = 1, pageSize = 25) {
    const safeList = Array.isArray(list) ? list : [];
    const safeSize = Math.max(1, Number(pageSize) || 25);
    const totalPages = Math.max(1, Math.ceil(safeList.length / safeSize));
    const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const start = (currentPage - 1) * safeSize;
    return {
        items: safeList.slice(start, start + safeSize),
        page: currentPage,
        pageSize: safeSize,
        total: safeList.length,
        totalPages,
        start: safeList.length === 0 ? 0 : start + 1,
        end: Math.min(start + safeSize, safeList.length)
    };
}

function docOpGetClasifClasses(clasificacion) {
    if (clasificacion === 'Misionales') {
        return 'bg-emerald-50 text-primary border-emerald-200';
    }
    if (clasificacion === 'Soporte') {
        return 'bg-teal-50 text-teal-800 border-teal-200';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
}

function docOpGetMacroLabelMap(data) {
    const map = {};
    if (data && Array.isArray(data.macroprocesos)) {
        data.macroprocesos.forEach((m) => {
            map[m.codigo] = m.denominacion;
        });
    }
    return map;
}

async function fetchDocOpData() {
    if (docOpDataCache) return docOpDataCache;
    const response = await fetch('data/fichas_procesos_procedimientos.json');
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} al cargar data/fichas_procesos_procedimientos.json`);
    }
    docOpDataCache = await response.json();
    return docOpDataCache;
}

function renderDocOpKpis(data) {
    const totals = (data.metadata && data.metadata.totales) || {};
    const procesos = Array.isArray(data.procesos) ? data.procesos : [];
    const ambas = procesos.filter((p) => p.ficha_proceso && p.ficha_procedimiento).length;
    const soloProc = procesos.filter((p) => p.ficha_proceso && !p.ficha_procedimiento).length;
    const soloProced = procesos.filter((p) => !p.ficha_proceso && p.ficha_procedimiento).length;

    const totalFichas = totals.total_fichas || ((totals.fichas_proceso || 0) + (totals.fichas_procedimiento || 0));

    const macroEl = document.getElementById('docOpMacroCount');
    const totalFichasEl = document.getElementById('docOpTotalFichasCount');
    const codigosSubEl = document.getElementById('docOpCodigosSub');
    const fProcEl = document.getElementById('docOpFProcCount');
    const fProcSubEl = document.getElementById('docOpFProcSub');
    const fProcedEl = document.getElementById('docOpFProcedCount');
    const fProcedSubEl = document.getElementById('docOpFProcedSub');

    if (macroEl) macroEl.textContent = String(totals.macroprocesos || 0);
    if (totalFichasEl) totalFichasEl.textContent = String(totalFichas);
    if (codigosSubEl) codigosSubEl.textContent = `${procesos.length} códigos únicos`;
    if (fProcEl) fProcEl.textContent = String(totals.fichas_proceso || 0);
    if (fProcSubEl) fProcSubEl.textContent = `${ambas} ambos · ${soloProc} solo proc.`;
    if (fProcedEl) fProcedEl.textContent = String(totals.fichas_procedimiento || 0);
    if (fProcedSubEl) fProcedSubEl.textContent = `${ambas} ambos · ${soloProced} solo proced.`;
}

function populateDocOpMacroSelect(data) {
    const select = document.getElementById('docOpMacroSelect');
    if (!select) return;

    const macros = Array.isArray(data.macroprocesos) ? data.macroprocesos : [];
    const filtered = docOpState.clasificacion === 'all'
        ? macros
        : macros.filter((m) => m.clasificacion === docOpState.clasificacion);

    if (docOpState.macroproceso !== 'all' && !filtered.some((m) => m.codigo === docOpState.macroproceso)) {
        docOpState.macroproceso = 'all';
    }

    select.innerHTML = `<option value="all">Todos los macroprocesos (${filtered.length})</option>` +
        filtered.map((m) => `
            <option value="${docOpEscapeHTML(m.codigo)}" ${m.codigo === docOpState.macroproceso ? 'selected' : ''}>
                ${docOpEscapeHTML(m.codigo)} · ${docOpEscapeHTML(m.denominacion)} (${m.total_procesos})
            </option>
        `).join('');
}

function updateDocOpClasifPills() {
    document.querySelectorAll('[data-docop-clasif]').forEach((btn) => {
        const value = btn.getAttribute('data-docop-clasif');
        const active = value === docOpState.clasificacion;
        btn.classList.remove('bg-primary', 'text-white', 'border-primary', 'bg-white', 'text-slate-600', 'border-slate-200', 'hover:bg-slate-100');
        if (active) {
            btn.classList.add('bg-primary', 'text-white', 'border-primary');
        } else {
            btn.classList.add('bg-white', 'text-slate-600', 'border-slate-200', 'hover:bg-slate-100');
        }
    });
}

function resetDocOpFilters() {
    docOpState.clasificacion = 'all';
    docOpState.macroproceso = 'all';
    docOpState.nivel = 'all';
    docOpState.tipoFicha = 'all';
    docOpState.query = '';
    docOpState.page = 1;

    const nivelSel = document.getElementById('docOpNivelSelect');
    const tipoSel = document.getElementById('docOpTipoSelect');
    const search = document.getElementById('docOpSearchInput');
    if (nivelSel) nivelSel.value = 'all';
    if (tipoSel) tipoSel.value = 'all';
    if (search) search.value = '';

    updateDocOpClasifPills();
    if (docOpDataCache) populateDocOpMacroSelect(docOpDataCache);
    renderFilteredDocOp();
}

function goToDocOpPage(newPage) {
    docOpState.page = newPage;
    renderFilteredDocOp();
}

function renderDocOpPagination(paged) {
    const container = document.getElementById('docOpPaginacion');
    if (!container) return;

    if (paged.total === 0) {
        container.innerHTML = '';
        return;
    }

    const prevDisabled = paged.page <= 1;
    const nextDisabled = paged.page >= paged.totalPages;

    container.innerHTML = `
        <p class="text-xs text-slate-500">
            Mostrando <strong class="text-slate-700">${paged.start}–${paged.end}</strong> de <strong class="text-slate-700">${paged.total}</strong> códigos catalogados
        </p>
        <div class="flex items-center gap-2">
            <button
                type="button"
                onclick="goToDocOpPage(${paged.page - 1})"
                ${prevDisabled ? 'disabled' : ''}
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${prevDisabled ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}"
            >
                <i data-lucide="chevron-left" class="w-3.5 h-3.5"></i>
                <span>Anterior</span>
            </button>
            <span class="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 whitespace-nowrap">
                Página ${paged.page} de ${paged.totalPages}
            </span>
            <button
                type="button"
                onclick="goToDocOpPage(${paged.page + 1})"
                ${nextDisabled ? 'disabled' : ''}
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${nextDisabled ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}"
            >
                <span>Siguiente</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
            </button>
        </div>
    `;
}

function renderFilteredDocOp() {
    if (!docOpDataCache) return;
    const allProcesos = Array.isArray(docOpDataCache.procesos) ? docOpDataCache.procesos : [];
    const macroLabels = docOpGetMacroLabelMap(docOpDataCache);
    const filtered = filterDocOpProcesos(allProcesos, docOpState);
    const paged = paginateDocOpProcesos(filtered, docOpState.page, docOpState.pageSize);
    docOpState.page = paged.page;

    const countEl = document.getElementById('docOpResultCount');
    if (countEl) {
        countEl.textContent = `${filtered.length} de ${allProcesos.length} códigos catalogados`;
    }

    const tbody = document.getElementById('docOpTablaBody');
    if (!tbody) return;

    if (paged.items.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="py-10 px-4 text-center">
                    <i data-lucide="search-x" class="w-9 h-9 text-slate-400 mx-auto mb-2"></i>
                    <p class="text-sm font-bold text-slate-700">No se encontraron procesos con los filtros actuales</p>
                    <p class="text-xs text-slate-500 mt-1 mb-4">Prueba limpiando el texto de búsqueda o cambiando el macroproceso.</p>
                    <button type="button" onclick="resetDocOpFilters()" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-secondary transition-colors">
                        <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                        <span>Restablecer filtros</span>
                    </button>
                </td>
            </tr>
        `;
        renderDocOpPagination(paged);
        if (window.lucide) lucide.createIcons();
        return;
    }

    tbody.innerHTML = paged.items.map((item) => {
        const clasifClass = docOpGetClasifClasses(item.clasificacion);
        const macroTitle = macroLabels[item.macroproceso] || item.macroproceso;
        const displayTitle = item.denominacion || `Proceso ${item.codigo}`;
        const productoLine = item.producto_oficial
            ? `<p class="text-[11px] text-slate-500 mt-1"><span class="font-semibold text-slate-600">Producto:</span> ${docOpEscapeHTML(item.producto_oficial)}</p>`
            : '';

        const btnProceso = item.ficha_proceso
            ? `<button
                    type="button"
                    onclick="openDocumentoOperativoModal('${docOpEscapeHTML(item.codigo)}', 'proceso')"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
                >
                    <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                    <span>F. Proceso</span>
                </button>`
            : '';

        const btnProcedimiento = item.ficha_procedimiento
            ? `<button
                    type="button"
                    onclick="openDocumentoOperativoModal('${docOpEscapeHTML(item.codigo)}', 'procedimiento')"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-500 hover:text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                    <i data-lucide="list-checks" class="w-3.5 h-3.5"></i>
                    <span>F. Procedimiento</span>
                </button>`
            : '';

        return `
            <tr class="hover:bg-slate-50/80 transition-colors align-top">
                <td class="py-4 px-4 whitespace-nowrap">
                    <div class="font-mono font-black text-xs sm:text-sm text-slate-900">${docOpEscapeHTML(item.codigo)}</div>
                    <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span class="inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold ${clasifClass}">
                            ${docOpEscapeHTML(item.clasificacion)}
                        </span>
                        <span class="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-mono font-bold">
                            N${item.nivel}
                        </span>
                    </div>
                </td>
                <td class="py-4 px-4 min-w-[280px]">
                    <div class="font-bold text-slate-800 text-xs sm:text-sm leading-snug">${docOpEscapeHTML(displayTitle)}</div>
                    <p class="text-[11px] text-primary font-semibold mt-1">${docOpEscapeHTML(item.macroproceso)} &middot; ${docOpEscapeHTML(macroTitle)}</p>
                    ${productoLine}
                </td>
                <td class="py-4 px-4 whitespace-nowrap">
                    <div class="flex flex-wrap items-center justify-end gap-2">
                        ${btnProceso}
                        ${btnProcedimiento}
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    renderDocOpPagination(paged);
    if (window.lucide) {
        lucide.createIcons();
    }
}

function renderDocOpModal(item, tipoActivo) {
    const ficha = tipoActivo === 'procedimiento' ? item.ficha_procedimiento : item.ficha_proceso;
    if (!ficha) return;

    docOpModalState.codigo = item.codigo;
    docOpModalState.tipo = tipoActivo;

    const macroLabels = docOpGetMacroLabelMap(docOpDataCache);
    const badgeEl = document.getElementById('docOpModalBadge');
    const codeEl = document.getElementById('docOpModalCode');
    const titleEl = document.getElementById('docOpModalTitle');
    const switcherEl = document.getElementById('docOpModalSwitcher');
    const metaEl = document.getElementById('docOpModalMeta');
    const iframe = document.getElementById('docOpModalIframe');
    const loadingEl = document.getElementById('docOpModalPdfLoading');
    const pdfBtn = document.getElementById('docOpModalPdfBtn');
    const openBtn = document.getElementById('docOpModalOpenBtn');

    if (badgeEl) {
        badgeEl.textContent = tipoActivo === 'procedimiento' ? 'Ficha de Procedimiento' : 'Ficha de Proceso';
    }
    if (codeEl) {
        codeEl.textContent = `${item.codigo} · Nivel ${item.nivel} · ${item.clasificacion}`;
    }
    if (titleEl) {
        titleEl.textContent = item.denominacion || `Proceso ${item.codigo}`;
    }

    if (switcherEl) {
        if (item.ficha_proceso && item.ficha_procedimiento) {
            const pActive = tipoActivo === 'proceso';
            switcherEl.classList.remove('hidden');
            switcherEl.innerHTML = `
                <button
                    type="button"
                    onclick="openDocumentoOperativoModal('${docOpEscapeHTML(item.codigo)}', 'proceso')"
                    class="px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${pActive ? 'bg-amber-400 text-slate-900' : 'bg-white/15 text-white hover:bg-white/25'}"
                >
                    Ficha de Proceso
                </button>
                <button
                    type="button"
                    onclick="openDocumentoOperativoModal('${docOpEscapeHTML(item.codigo)}', 'procedimiento')"
                    class="px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${!pActive ? 'bg-amber-400 text-slate-900' : 'bg-white/15 text-white hover:bg-white/25'}"
                >
                    Ficha de Procedimiento
                </button>
            `;
        } else {
            switcherEl.classList.add('hidden');
            switcherEl.innerHTML = '';
        }
    }

    if (metaEl) {
        const macroName = macroLabels[item.macroproceso] || item.macroproceso;
        const oldBadge = ficha.revisar_estado === 'old'
            ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 text-[10px] font-bold ml-1.5">Versión histórica (_old)</span>`
            : '';

        metaEl.innerHTML = `
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Macroproceso</span>
                <p class="text-xs font-semibold text-primary mt-0.5">${docOpEscapeHTML(item.macroproceso)} &middot; ${docOpEscapeHTML(macroName)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Archivo origen (${docOpEscapeHTML(ficha.formato)})</span>
                <p class="text-xs font-mono text-slate-700 mt-0.5 break-all">${docOpEscapeHTML(ficha.nombre_archivo)}${oldBadge}</p>
            </div>
            ${item.producto_oficial ? `
                <div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/80 sm:col-span-2">
                    <span class="text-[10px] font-black uppercase tracking-wider text-primary block">Producto Oficial Asociado</span>
                    <p class="text-xs text-slate-700 mt-0.5">${docOpEscapeHTML(item.producto_oficial)}</p>
                </div>
            ` : ''}
        `;
    }

    if (pdfBtn) {
        pdfBtn.href = ficha.pdf_export_url || ficha.view_url || '#';
    }
    if (openBtn) {
        openBtn.href = ficha.view_url || '#';
    }
    if (iframe) {
        if (loadingEl) loadingEl.classList.remove('hidden');
        iframe.title = `${tipoActivo === 'procedimiento' ? 'Ficha de Procedimiento' : 'Ficha de Proceso'} ${item.codigo}`;
        iframe.onload = () => {
            if (loadingEl) loadingEl.classList.add('hidden');
        };
        iframe.src = ficha.preview_url;
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

async function openDocumentoOperativoModal(codigo, tipo) {
    try {
        const data = await fetchDocOpData();
        const item = (data.procesos || []).find((p) => p.codigo === codigo);
        if (!item) return;

        const chosenType = (tipo === 'procedimiento' && item.ficha_procedimiento)
            ? 'procedimiento'
            : (item.ficha_proceso ? 'proceso' : 'procedimiento');

        renderDocOpModal(item, chosenType);

        const modal = document.getElementById('documentoOperativoModal');
        if (!modal) return;
        const modalPanel = modal.firstElementChild;

        if (modal.classList.contains('hidden')) {
            modal.classList.remove('hidden');
            void modal.offsetWidth;
            modal.classList.remove('opacity-0');
            if (modalPanel) modalPanel.classList.remove('scale-95');
            document.body.classList.add('overflow-hidden');
        }
    } catch (error) {
        console.error('Error abriendo el modal de ficha operativa:', error);
    }
}

function closeDocumentoOperativoModal() {
    const modal = document.getElementById('documentoOperativoModal');
    if (!modal || modal.classList.contains('hidden')) return;
    const modalPanel = modal.firstElementChild;
    const iframe = document.getElementById('docOpModalIframe');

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

function openSeccion42DocumentosOperativos() {
    const sec42 = document.getElementById('seccion-4-2-documentos');
    if (!sec42) return;
    const btn = sec42.querySelector('button');
    if (btn && !sec42.classList.contains('active') && typeof window.toggleAccordion === 'function') {
        window.toggleAccordion(btn);
    }
    setTimeout(() => {
        sec42.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
}

window.openDocumentoOperativoModal = openDocumentoOperativoModal;
window.closeDocumentoOperativoModal = closeDocumentoOperativoModal;
window.openSeccion42DocumentosOperativos = openSeccion42DocumentosOperativos;
window.resetDocOpFilters = resetDocOpFilters;
window.goToDocOpPage = goToDocOpPage;

document.addEventListener('DOMContentLoaded', async () => {
    const tbody = document.getElementById('docOpTablaBody');
    if (!tbody) return;

    try {
        const data = await fetchDocOpData();
        renderDocOpKpis(data);
        populateDocOpMacroSelect(data);
        updateDocOpClasifPills();
        renderFilteredDocOp();

        document.querySelectorAll('[data-docop-clasif]').forEach((btn) => {
            btn.addEventListener('click', () => {
                docOpState.clasificacion = btn.getAttribute('data-docop-clasif') || 'all';
                docOpState.page = 1;
                updateDocOpClasifPills();
                populateDocOpMacroSelect(data);
                renderFilteredDocOp();
            });
        });

        const macroSel = document.getElementById('docOpMacroSelect');
        if (macroSel) {
            macroSel.addEventListener('change', () => {
                docOpState.macroproceso = macroSel.value || 'all';
                docOpState.page = 1;
                renderFilteredDocOp();
            });
        }

        const nivelSel = document.getElementById('docOpNivelSelect');
        if (nivelSel) {
            nivelSel.addEventListener('change', () => {
                docOpState.nivel = nivelSel.value || 'all';
                docOpState.page = 1;
                renderFilteredDocOp();
            });
        }

        const tipoSel = document.getElementById('docOpTipoSelect');
        if (tipoSel) {
            tipoSel.addEventListener('change', () => {
                docOpState.tipoFicha = tipoSel.value || 'all';
                docOpState.page = 1;
                renderFilteredDocOp();
            });
        }

        const searchInput = document.getElementById('docOpSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                docOpState.query = searchInput.value || '';
                docOpState.page = 1;
                renderFilteredDocOp();
            });
        }
    } catch (error) {
        console.error('Error cargando catálogo de fichas FPP:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="py-8 px-4 text-center text-sm text-red-700 bg-red-50/50">
                    No se pudieron cargar las Fichas de Procesos y Procedimientos. Intenta recargar la página.
                </td>
            </tr>
        `;
    }

    const modal = document.getElementById('documentoOperativoModal');
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeDocumentoOperativoModal();
            }
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeDocumentoOperativoModal();
        }
    });
});
