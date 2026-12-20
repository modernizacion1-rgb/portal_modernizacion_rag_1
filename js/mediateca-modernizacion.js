/**
 * mediateca-modernizacion.js
 * Controlador de la Sección 4.3 — Mediateca y Recursos Multimedia de Modernización.
 * Gestiona KPIs, 4 sub-acordeones (videos introductorios, infografías con filtro,
 * presentaciones emparejadas .pptx/.mp4 y serie Videopódcast S1–S5 en DataTables),
 * más el Modal Multimedia Unificado (#mediatecaModal) con conmutador de formato,
 * fallback de miniaturas/infografías y limpieza segura de medios al cerrar.
 */

let mediatecaDataCache = null;
const mediatecaItemIndex = new Map();
let mediatecaInfografiaEje = 'all';
const mediatecaVpState = {
    semana: 'all',
    eje: 'all'
};
let mediatecaDataTable = null;
let mediatecaSearchHookRegistered = false;
const mediatecaModalState = {
    itemId: null,
    mode: null
};

function mediatecaEscapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function mediatecaEjeBadgeClass(eje) {
    if (eje === 'PNMGP al 2030') return 'bg-emerald-50 text-primary border-emerald-200';
    if (eje === 'Gestión por Procesos') return 'bg-teal-50 text-teal-800 border-teal-200';
    if (eje === 'Innovación Pública') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
}

function mediatecaFilterInfografias(items, eje = 'all') {
    if (!Array.isArray(items)) return [];
    if (!eje || eje === 'all') return items;
    return items.filter((item) => item.eje === eje);
}

function mediatecaMatchesVideopodcastFilter(ep, state = {}) {
    if (!ep) return false;
    const semana = state.semana !== undefined && state.semana !== null ? String(state.semana) : 'all';
    const eje = state.eje || 'all';
    if (semana !== 'all' && String(ep.semana) !== semana) return false;
    if (eje !== 'all' && ep.eje !== eje) return false;
    return true;
}

function mediatecaIndexCatalog(data) {
    mediatecaItemIndex.clear();
    if (!data) return;

    (data.videos_introductorios || []).forEach((item) => {
        mediatecaItemIndex.set(item.id, { ...item, _section: '4.3.1', _kind: 'video-intro' });
    });
    (data.infografias_nuevas || []).forEach((item) => {
        mediatecaItemIndex.set(item.id, { ...item, _section: '4.3.2', _kind: 'infografia-nueva' });
    });
    (data.presentaciones_gp || []).forEach((item) => {
        mediatecaItemIndex.set(item.id, { ...item, _section: '4.3.3', _kind: 'presentacion-gp' });
    });
    (data.videopodcast_serie || []).forEach((item) => {
        mediatecaItemIndex.set(item.id, { ...item, _section: '4.3.4', _kind: 'videopodcast' });
    });
}

function mediatecaRenderKpis(totales) {
    if (!totales) return;
    const totalEl = document.getElementById('mediatecaTotalCount');
    const unidadesEl = document.getElementById('mediatecaUnidadesSub');
    const videosEl = document.getElementById('mediatecaVideosCount');
    const infEl = document.getElementById('mediatecaInfografiasCount');
    const presEl = document.getElementById('mediatecaPresentacionesCount');

    if (totalEl) totalEl.textContent = String(totales.total_archivos ?? 0);
    if (unidadesEl) unidadesEl.textContent = `${totales.total_unidades ?? 0} unidades temáticas`;
    if (videosEl) videosEl.textContent = String(totales.videos ?? 0);
    if (infEl) infEl.textContent = String(totales.infografias ?? 0);
    if (presEl) presEl.textContent = String(totales.presentaciones ?? 0);
}

function mediatecaHandleThumbError(imgEl, type) {
    if (!imgEl) return;
    imgEl.onerror = null;
    imgEl.classList.add('hidden');
    const parent = imgEl.parentElement;
    if (!parent) return;
    const fallback = parent.querySelector('[data-mediateca-thumb-fallback]');
    if (fallback) {
        fallback.classList.remove('hidden');
        if (type === 'video' && typeof lucide !== 'undefined') lucide.createIcons();
    }
}

function mediatecaRenderVideos(videos) {
    const grid = document.getElementById('mediatecaVideosGrid');
    if (!grid) return;

    if (!Array.isArray(videos) || videos.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-8 text-center text-sm text-slate-400 italic bg-white rounded-2xl border border-slate-200">No hay videos introductorios disponibles.</div>`;
        return;
    }

    grid.innerHTML = videos.map((item) => {
        const badgeClass = mediatecaEjeBadgeClass(item.eje);
        const idAttr = mediatecaEscapeHTML(item.id);
        const title = mediatecaEscapeHTML(item.titulo);
        const eje = mediatecaEscapeHTML(item.eje);
        const codigo = mediatecaEscapeHTML(item.codigo);
        const thumbUrl = mediatecaEscapeHTML(item.video.thumbnail_url);
        const downloadUrl = mediatecaEscapeHTML(item.video.download_url);

        return `
            <article class="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-secondary transition-all flex flex-col">
                <button type="button" onclick="openMediatecaModal('${idAttr}', 'video')" class="relative aspect-video w-full bg-gradient-to-br from-primary to-emerald-900 overflow-hidden focus:outline-none">
                    <img
                        src="${thumbUrl}"
                        alt="${title}"
                        loading="lazy"
                        onerror="mediatecaHandleThumbError(this, 'video')"
                        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    >
                    <div data-mediateca-thumb-fallback class="hidden absolute inset-0 bg-gradient-to-br from-primary via-emerald-800 to-slate-900 flex flex-col items-center justify-center text-white/90 gap-1.5">
                        <i data-lucide="clapperboard" class="w-9 h-9 text-amber-300"></i>
                        <span class="text-[11px] font-bold uppercase tracking-widest">Video MP4</span>
                    </div>
                    <div class="absolute inset-0 bg-slate-900/25 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center">
                        <span class="w-12 h-12 rounded-full bg-white/95 text-primary shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                            <i data-lucide="play" class="w-5 h-5 fill-current ml-0.5"></i>
                        </span>
                    </div>
                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-900/75 text-white backdrop-blur-sm">
                        ${codigo}
                    </span>
                </button>
                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div class="space-y-2">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}">
                            ${eje}
                        </span>
                        <h5 class="font-bold text-slate-800 text-sm leading-snug">
                            ${title}
                        </h5>
                    </div>
                    <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button type="button" onclick="openMediatecaModal('${idAttr}', 'video')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors">
                            <i data-lucide="play-circle" class="w-3.5 h-3.5"></i>
                            <span>Reproducir</span>
                        </button>
                        <a href="${downloadUrl}" target="_blank" rel="noopener noreferrer" title="Descargar video MP4" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-primary hover:text-primary text-slate-600 text-xs font-semibold transition-colors">
                            <i data-lucide="download" class="w-3.5 h-3.5"></i>
                            <span>MP4</span>
                        </a>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function mediatecaUpdateInfografiaPills() {
    document.querySelectorAll('[data-mediateca-inf-eje]').forEach((btn) => {
        const value = btn.getAttribute('data-mediateca-inf-eje');
        const active = value === mediatecaInfografiaEje;
        btn.classList.toggle('bg-primary', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-primary', active);
        btn.classList.toggle('bg-white', !active);
        btn.classList.toggle('text-slate-600', !active);
        btn.classList.toggle('border-slate-200', !active);
    });
}

function mediatecaRenderInfografias() {
    const grid = document.getElementById('mediatecaInfografiasGrid');
    const countEl = document.getElementById('mediatecaInfCount');
    if (!grid || !mediatecaDataCache) return;

    const allItems = mediatecaDataCache.infografias_nuevas || [];
    const filtered = mediatecaFilterInfografias(allItems, mediatecaInfografiaEje);
    if (countEl) {
        countEl.textContent = `${filtered.length} de ${allItems.length} infografías`;
    }
    mediatecaUpdateInfografiaPills();

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-8 text-center text-sm text-slate-400 italic bg-white rounded-2xl border border-slate-200">No hay infografías para el eje seleccionado.</div>`;
        return;
    }

    grid.innerHTML = filtered.map((item) => {
        const badgeClass = mediatecaEjeBadgeClass(item.eje);
        const idAttr = mediatecaEscapeHTML(item.id);
        const title = mediatecaEscapeHTML(item.titulo);
        const eje = mediatecaEscapeHTML(item.eje);
        const codigo = mediatecaEscapeHTML(item.codigo);
        const thumbUrl = mediatecaEscapeHTML(item.infografia.thumbnail_url);
        const downloadUrl = mediatecaEscapeHTML(item.infografia.download_url);

        return `
            <article class="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-secondary transition-all flex flex-col">
                <button type="button" onclick="openMediatecaModal('${idAttr}', 'infografia')" class="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden focus:outline-none">
                    <img
                        src="${thumbUrl}"
                        alt="${title}"
                        loading="lazy"
                        onerror="mediatecaHandleThumbError(this, 'image')"
                        class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    >
                    <div data-mediateca-thumb-fallback class="hidden absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 flex flex-col items-center justify-center text-primary gap-1.5">
                        <i data-lucide="image" class="w-8 h-8"></i>
                        <span class="text-[11px] font-bold uppercase tracking-widest">Infografía PNG</span>
                    </div>
                    <span class="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/90 text-slate-700 border border-slate-200 shadow-sm">
                        ${codigo}
                    </span>
                </button>
                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div class="space-y-1.5">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}">
                            ${eje}
                        </span>
                        <h5 class="font-bold text-slate-800 text-sm leading-snug">
                            ${title}
                        </h5>
                    </div>
                    <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <button type="button" onclick="openMediatecaModal('${idAttr}', 'infografia')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-primary hover:text-white text-primary text-xs font-bold transition-colors">
                            <i data-lucide="zoom-in" class="w-3.5 h-3.5"></i>
                            <span>Ver infografía</span>
                        </button>
                        <a href="${downloadUrl}" target="_blank" rel="noopener noreferrer" title="Descargar infografía PNG" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-primary hover:text-primary text-slate-600 text-xs font-semibold transition-colors">
                            <i data-lucide="download" class="w-3.5 h-3.5"></i>
                            <span>PNG</span>
                        </a>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function mediatecaRenderPresentaciones(items) {
    const grid = document.getElementById('mediatecaPresentacionesGrid');
    if (!grid) return;

    if (!Array.isArray(items) || items.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-8 text-center text-sm text-slate-400 italic bg-white rounded-2xl border border-slate-200">No hay presentaciones disponibles.</div>`;
        return;
    }

    grid.innerHTML = items.map((item) => {
        const idAttr = mediatecaEscapeHTML(item.id);
        const codigo = mediatecaEscapeHTML(item.codigo);
        const title = mediatecaEscapeHTML(item.titulo);
        const pptxDownload = mediatecaEscapeHTML(item.presentacion.download_url);

        return `
            <article class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-secondary transition-all flex flex-col justify-between gap-4">
                <div class="space-y-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            ${codigo}
                        </span>
                        <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            PPTX + MP4
                        </span>
                    </div>
                    <h5 class="font-bold text-slate-800 text-base leading-snug">
                        ${title}
                    </h5>
                    <p class="text-xs text-slate-500 leading-relaxed">
                        Paquete ejecutivo sincronizado: presentación editable en PowerPoint y versión narrada en video MP4.
                    </p>
                </div>
                <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                    <button type="button" onclick="openMediatecaModal('${idAttr}', 'video')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors">
                        <i data-lucide="play-circle" class="w-3.5 h-3.5"></i>
                        <span>Ver Video (.mp4)</span>
                    </button>
                    <button type="button" onclick="openMediatecaModal('${idAttr}', 'presentacion')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 hover:bg-amber-500 hover:text-white text-amber-900 text-xs font-bold transition-colors">
                        <i data-lucide="presentation" class="w-3.5 h-3.5"></i>
                        <span>Ver Presentación (.pptx)</span>
                    </button>
                    <a href="${pptxDownload}" target="_blank" rel="noopener noreferrer" title="Descargar presentación PPTX" class="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-primary hover:text-primary text-slate-600 text-xs font-semibold transition-colors">
                        <i data-lucide="download" class="w-3.5 h-3.5"></i>
                        <span>PPTX</span>
                    </a>
                </div>
            </article>
        `;
    }).join('');
}

function mediatecaUpdateVpPills() {
    document.querySelectorAll('[data-mediateca-vp-semana]').forEach((btn) => {
        const active = btn.getAttribute('data-mediateca-vp-semana') === String(mediatecaVpState.semana);
        btn.classList.toggle('bg-primary', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-primary', active);
        btn.classList.toggle('bg-white', !active);
        btn.classList.toggle('text-slate-600', !active);
        btn.classList.toggle('border-slate-200', !active);
    });
    document.querySelectorAll('[data-mediateca-vp-eje]').forEach((btn) => {
        const active = btn.getAttribute('data-mediateca-vp-eje') === String(mediatecaVpState.eje);
        btn.classList.toggle('bg-teal-800', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-teal-800', active);
        btn.classList.toggle('bg-white', !active);
        btn.classList.toggle('text-slate-600', !active);
        btn.classList.toggle('border-slate-200', !active);
    });
}

function mediatecaInitVideopodcastTable(episodios) {
    const tbody = document.getElementById('tablaVideopodcastBody');
    const tableEl = document.getElementById('tablaVideopodcast');
    if (!tbody || !tableEl) return;

    tbody.innerHTML = (episodios || []).map((ep) => {
        const idAttr = mediatecaEscapeHTML(ep.id);
        const codigo = mediatecaEscapeHTML(ep.codigo);
        const semanaLabel = mediatecaEscapeHTML(ep.semana_label);
        const eje = mediatecaEscapeHTML(ep.eje);
        const badgeClass = mediatecaEjeBadgeClass(ep.eje);
        const titulo = mediatecaEscapeHTML(ep.titulo);
        const hasInfografia = Boolean(ep.infografia);

        const infAction = hasInfografia
            ? `<button type="button" onclick="openMediatecaModal('${idAttr}', 'infografia')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-primary hover:text-white text-primary text-xs font-bold transition-colors whitespace-nowrap">
                    <i data-lucide="image" class="w-3.5 h-3.5"></i>
                    <span>Infografía</span>
               </button>`
            : `<span class="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-semibold whitespace-nowrap">
                    Solo video
               </span>`;

        return `
            <tr data-ep-id="${idAttr}" class="hover:bg-slate-50/80 transition-colors">
                <td class="py-3 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">${codigo}</td>
                <td class="py-3 px-3 text-xs font-semibold text-slate-600 whitespace-nowrap">${semanaLabel}</td>
                <td class="py-3 px-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}">
                        ${eje}
                    </span>
                </td>
                <td class="py-3 px-3 font-semibold text-slate-800 leading-snug">${titulo}</td>
                <td class="py-3 px-3 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-1.5 justify-end">
                        <button type="button" onclick="openMediatecaModal('${idAttr}', 'video')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary hover:bg-secondary text-white text-xs font-bold transition-colors whitespace-nowrap">
                            <i data-lucide="play-circle" class="w-3.5 h-3.5"></i>
                            <span>Video</span>
                        </button>
                        ${infAction}
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    if (typeof $ !== 'undefined' && $.fn && $.fn.DataTable) {
        if (!mediatecaSearchHookRegistered && $.fn.dataTable && $.fn.dataTable.ext && Array.isArray($.fn.dataTable.ext.search)) {
            $.fn.dataTable.ext.search.push((settings, _searchData, dataIndex) => {
                if (!settings || !settings.nTable || settings.nTable.id !== 'tablaVideopodcast') {
                    return true;
                }
                const list = mediatecaDataCache && Array.isArray(mediatecaDataCache.videopodcast_serie)
                    ? mediatecaDataCache.videopodcast_serie
                    : [];
                const ep = list[dataIndex];
                return mediatecaMatchesVideopodcastFilter(ep, mediatecaVpState);
            });
            mediatecaSearchHookRegistered = true;
        }

        if ($.fn.DataTable.isDataTable('#tablaVideopodcast')) {
            $('#tablaVideopodcast').DataTable().destroy();
        }

        mediatecaDataTable = $('#tablaVideopodcast').DataTable({
            responsive: true,
            autoWidth: false,
            pageLength: 10,
            lengthMenu: [[10, 20, -1], [10, 20, 'Todos']],
            order: [[0, 'asc']],
            columnDefs: [{ orderable: false, targets: 4 }],
            language: {
                search: '_INPUT_',
                searchPlaceholder: 'Buscar episodio, tema o semana...',
                lengthMenu: 'Mostrar _MENU_ episodios',
                info: 'Mostrando _START_ a _END_ de _TOTAL_ episodios',
                infoEmpty: 'Sin episodios para mostrar',
                infoFiltered: '(filtrado de _MAX_ episodios)',
                zeroRecords: 'No se encontraron episodios con los filtros aplicados.',
                paginate: {
                    first: 'Primero',
                    last: 'Último',
                    next: 'Siguiente',
                    previous: 'Anterior'
                }
            },
            drawCallback: () => {
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        });
    }

    mediatecaUpdateVpPills();
}

function mediatecaGetAvailableModes(item) {
    const modes = [];
    if (item && item.video) modes.push({ key: 'video', label: 'Video (.mp4)', icon: 'play-circle' });
    if (item && item.presentacion) modes.push({ key: 'presentacion', label: 'Presentación (.pptx)', icon: 'presentation' });
    if (item && item.infografia) modes.push({ key: 'infografia', label: 'Infografía (.png)', icon: 'image' });
    return modes;
}

function mediatecaApplyModalMedia(item, mode) {
    const asset = item[mode];
    if (!asset) return;

    const loadingEl = document.getElementById('mediatecaModalLoading');
    const iframeEl = document.getElementById('mediatecaModalIframe');
    const imgWrapEl = document.getElementById('mediatecaModalImgWrap');
    const imgEl = document.getElementById('mediatecaModalImg');
    const downloadBtn = document.getElementById('mediatecaModalDownloadBtn');
    const openBtn = document.getElementById('mediatecaModalOpenBtn');
    const subtitleEl = document.getElementById('mediatecaModalSubtitle');

    if (subtitleEl) {
        if (mode === 'infografia' && item.titulo_infografia && item.titulo_infografia !== item.titulo) {
            subtitleEl.textContent = `Infografía: ${item.titulo_infografia}`;
        } else {
            subtitleEl.textContent = asset.nombre_archivo || '';
        }
    }

    if (downloadBtn) downloadBtn.href = asset.download_url || '#';
    if (openBtn) openBtn.href = asset.view_url || '#';

    if (loadingEl) loadingEl.classList.remove('hidden');

    if (mode === 'infografia' && imgWrapEl && imgEl) {
        if (iframeEl) {
            iframeEl.onload = null;
            iframeEl.src = '';
            iframeEl.classList.add('hidden');
        }
        imgWrapEl.classList.remove('hidden');
        imgEl.alt = item.titulo_infografia || item.titulo || 'Infografía';
        imgEl.onload = () => {
            if (loadingEl) loadingEl.classList.add('hidden');
        };
        imgEl.onerror = () => {
            // Fallback garantizado al visor embebido de Drive si thumbnail falla
            imgEl.onerror = null;
            imgEl.onload = null;
            imgEl.src = '';
            imgWrapEl.classList.add('hidden');
            if (iframeEl) {
                iframeEl.classList.remove('hidden');
                iframeEl.onload = () => {
                    if (loadingEl) loadingEl.classList.add('hidden');
                };
                iframeEl.src = asset.preview_url;
            } else if (loadingEl) {
                loadingEl.classList.add('hidden');
            }
        };
        imgEl.src = asset.full_image_url || asset.thumbnail_url || '';
    } else if (iframeEl) {
        if (imgWrapEl) imgWrapEl.classList.add('hidden');
        if (imgEl) {
            imgEl.onload = null;
            imgEl.onerror = null;
            imgEl.src = '';
        }
        iframeEl.classList.remove('hidden');
        iframeEl.onload = () => {
            if (loadingEl) loadingEl.classList.add('hidden');
        };
        iframeEl.src = asset.preview_url;
    }

    // Actualizar switcher si existe más de un modo
    const switcherEl = document.getElementById('mediatecaModalSwitcher');
    const modes = mediatecaGetAvailableModes(item);
    if (switcherEl) {
        if (modes.length > 1) {
            switcherEl.classList.remove('hidden');
            switcherEl.innerHTML = modes.map((m) => {
                const active = m.key === mode;
                const cls = active
                    ? 'bg-white text-primary border-white shadow-sm'
                    : 'bg-white/10 text-white border-white/25 hover:bg-white/20';
                return `
                    <button type="button" onclick="switchMediatecaModalMode('${m.key}')" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${cls}">
                        <i data-lucide="${m.icon}" class="w-3.5 h-3.5"></i>
                        <span>${mediatecaEscapeHTML(m.label)}</span>
                    </button>
                `;
            }).join('');
        } else {
            switcherEl.classList.add('hidden');
            switcherEl.innerHTML = '';
        }
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function openMediatecaModal(itemId, initialMode) {
    const item = mediatecaItemIndex.get(itemId);
    const modal = document.getElementById('mediatecaModal');
    if (!item || !modal) return;

    const modes = mediatecaGetAvailableModes(item);
    const resolvedMode = modes.some((m) => m.key === initialMode)
        ? initialMode
        : (modes[0] ? modes[0].key : null);
    if (!resolvedMode) return;

    mediatecaModalState.itemId = itemId;
    mediatecaModalState.mode = resolvedMode;

    const badgeEl = document.getElementById('mediatecaModalBadge');
    const codeEl = document.getElementById('mediatecaModalCode');
    const titleEl = document.getElementById('mediatecaModalTitle');

    if (badgeEl) badgeEl.textContent = item.eje || item.categoria || `Sección ${item._section || '4.3'}`;
    if (codeEl) codeEl.textContent = item.semana_label ? `${item.codigo} · ${item.semana_label}` : (item.codigo || '');
    if (titleEl) titleEl.textContent = item.titulo || 'Recurso Multimedia';

    mediatecaApplyModalMedia(item, resolvedMode);

    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        const card = modal.firstElementChild;
        if (card) card.classList.remove('scale-95');
    });
}

function switchMediatecaModalMode(mode) {
    if (!mediatecaModalState.itemId) return;
    const item = mediatecaItemIndex.get(mediatecaModalState.itemId);
    if (!item || !item[mode]) return;
    mediatecaModalState.mode = mode;
    mediatecaApplyModalMedia(item, mode);
}

function closeMediatecaModal() {
    const modal = document.getElementById('mediatecaModal');
    if (!modal) return;

    const iframeEl = document.getElementById('mediatecaModalIframe');
    const imgEl = document.getElementById('mediatecaModalImg');
    const imgWrapEl = document.getElementById('mediatecaModalImgWrap');
    const loadingEl = document.getElementById('mediatecaModalLoading');

    if (iframeEl) {
        iframeEl.onload = null;
        iframeEl.src = '';
    }
    if (imgEl) {
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = '';
    }
    if (imgWrapEl) imgWrapEl.classList.add('hidden');
    if (loadingEl) loadingEl.classList.add('hidden');

    mediatecaModalState.itemId = null;
    mediatecaModalState.mode = null;

    modal.classList.add('opacity-0');
    const card = modal.firstElementChild;
    if (card) card.classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 200);
}

function recalcMediatecaTable() {
    if (mediatecaDataTable && typeof $ !== 'undefined' && $.fn && $.fn.DataTable && $.fn.DataTable.isDataTable('#tablaVideopodcast')) {
        mediatecaDataTable.columns.adjust().responsive.recalc();
    }
}

function mediatecaBindEvents() {
    document.querySelectorAll('[data-mediateca-inf-eje]').forEach((btn) => {
        btn.addEventListener('click', () => {
            mediatecaInfografiaEje = btn.getAttribute('data-mediateca-inf-eje') || 'all';
            mediatecaRenderInfografias();
        });
    });

    document.querySelectorAll('[data-mediateca-vp-semana]').forEach((btn) => {
        btn.addEventListener('click', () => {
            mediatecaVpState.semana = btn.getAttribute('data-mediateca-vp-semana') || 'all';
            mediatecaUpdateVpPills();
            if (mediatecaDataTable) {
                mediatecaDataTable.draw();
            } else if (mediatecaDataCache) {
                // Fallback si DataTables no cargó
                const filtered = (mediatecaDataCache.videopodcast_serie || []).filter((ep) => mediatecaMatchesVideopodcastFilter(ep, mediatecaVpState));
                document.querySelectorAll('#tablaVideopodcastBody tr').forEach((tr) => {
                    const id = tr.getAttribute('data-ep-id');
                    tr.classList.toggle('hidden', !filtered.some((ep) => ep.id === id));
                });
            }
        });
    });

    document.querySelectorAll('[data-mediateca-vp-eje]').forEach((btn) => {
        btn.addEventListener('click', () => {
            mediatecaVpState.eje = btn.getAttribute('data-mediateca-vp-eje') || 'all';
            mediatecaUpdateVpPills();
            if (mediatecaDataTable) {
                mediatecaDataTable.draw();
            } else if (mediatecaDataCache) {
                const filtered = (mediatecaDataCache.videopodcast_serie || []).filter((ep) => mediatecaMatchesVideopodcastFilter(ep, mediatecaVpState));
                document.querySelectorAll('#tablaVideopodcastBody tr').forEach((tr) => {
                    const id = tr.getAttribute('data-ep-id');
                    tr.classList.toggle('hidden', !filtered.some((ep) => ep.id === id));
                });
            }
        });
    });

    const modal = document.getElementById('mediatecaModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeMediatecaModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mediatecaModalState.itemId) {
            closeMediatecaModal();
        }
    });
}

async function loadMediatecaModernizacion() {
    const videosGrid = document.getElementById('mediatecaVideosGrid');
    if (!videosGrid) return;

    mediatecaBindEvents();

    try {
        const res = await fetch('data/mediateca_modernizacion.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        mediatecaDataCache = data;
        mediatecaIndexCatalog(data);

        mediatecaRenderKpis(data.metadata && data.metadata.totales ? data.metadata.totales : {});
        mediatecaRenderVideos(data.videos_introductorios || []);
        mediatecaRenderInfografias();
        mediatecaRenderPresentaciones(data.presentaciones_gp || []);
        mediatecaInitVideopodcastTable(data.videopodcast_serie || []);

        if (typeof lucide !== 'undefined') lucide.createIcons();
    } catch (err) {
        console.error('Error al cargar la Mediateca de Modernización (4.3):', err);
        videosGrid.innerHTML = `<div class="col-span-full py-8 text-center text-sm text-red-700 bg-red-50 rounded-2xl border border-red-200">No se pudo cargar el catálogo de la Mediateca (<code>data/mediateca_modernizacion.json</code>).</div>`;
    }
}

window.openMediatecaModal = openMediatecaModal;
window.switchMediatecaModalMode = switchMediatecaModalMode;
window.closeMediatecaModal = closeMediatecaModal;
window.recalcMediatecaTable = recalcMediatecaTable;
window.mediatecaHandleThumbError = mediatecaHandleThumbError;

document.addEventListener('DOMContentLoaded', loadMediatecaModernizacion);
