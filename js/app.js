let currentImageIndexes = {};
        let compareCars = new Set();

        let catalogueSort = 'random';
        let compareOnlyDifferences = false;

        function syncHeroSearch() {
            delete document.body.dataset.selectedBrand;
            filterCars();
        }

        function clearQuickFilterState() {
            document.querySelectorAll('.quick-filter').forEach(button => button.setAttribute('aria-pressed', 'false'));
        }

        function updateFilterState() {
            const values = {
                body: document.getElementById('body-filter').value,
                seats: document.getElementById('seats-filter').value,
                trunk: Number(document.getElementById('trunk-filter').value),
                range: Number(document.getElementById('range-filter').value),
                price: Number(document.getElementById('price-filter').value)
            };
            const count = Number(Boolean(values.body)) + Number(Boolean(values.seats)) + Number(values.trunk > 0) + Number(values.range > 0) + Number(values.price < 90000) + Number(Boolean(document.getElementById('catalogue-category')?.value)) + Number(Boolean(document.getElementById('catalogue-status')?.value));
            const badge = document.getElementById('active-filter-count');
            badge.hidden = count === 0;
            badge.textContent = count;
            clearQuickFilterState();
            document.querySelectorAll('.quick-filter').forEach(button => {
                const key = button.dataset.quick;
                const active = key === 'all' ? count === 0 && !document.getElementById('hero-search').value.trim()
                    : key === '30000' ? values.price === 30000
                    : key === '500' ? values.range === 500
                    : key === '7' ? values.seats === '7'
                    : key === 'suv' ? values.body === 'suv'
                    : key === 'utilitario' ? values.body === 'utilitario'
                    : key === 'trunk500' ? values.trunk === 500
                    : key === '400' && values.range === 400;
                button.setAttribute('aria-pressed', String(active));
            });
        }

        function applyQuickFilter(type, value, button) {
            const field = document.getElementById(`${type === 'body' ? 'body' : type}-filter`);
            if (!field) return;
            const same = button?.getAttribute('aria-pressed') === 'true';
            field.value = same ? (type === 'price' ? 90000 : type === 'range' || type === 'trunk' ? 0 : '') : String(value);
            filterCars();
        }

        function setCatalogueView(view) {
            document.querySelector('.catalogue-controls').hidden = false;
            document.getElementById('catalogue-results').hidden = false;
            document.getElementById('vehicle-sales').hidden = true;
            document.getElementById('sales-view-btn').setAttribute('aria-pressed', 'false');
            const previous = document.body.dataset.catalogueView;
            if (view === 'ranking' && previous !== 'ranking') catalogueSort = document.getElementById('sort-filter').value;
            document.body.dataset.catalogueView = view;
            document.getElementById('page-title').innerHTML = view === 'ranking' ? 'RANKING DE COCHES ELÉCTRICOS' : '<span class="catalogue-title-desktop">EXPLORA LOS COCHES ELÉCTRICOS</span><span class="catalogue-title-mobile">COCHES ELÉCTRICOS</span>';
            document.getElementById('catalogue-view-btn').setAttribute('aria-pressed', String(view === 'catalogue'));
            document.getElementById('ranking-view-btn').setAttribute('aria-pressed', String(view === 'ranking'));
            document.getElementById('ranking-panel').hidden = view !== 'ranking';
            if (view === 'catalogue') document.getElementById('sort-filter').value = catalogueSort;
            updateRankingMetric();
        }

        function updateRankingMetric() {
            const metric = document.getElementById('ranking-metric').value;
            const explanations = {
                priceAsc: 'Orden por precio de acceso, sin ayudas. Compara versiones equivalentes antes de decidir.',
                rangeDesc: 'Orden por autonomía máxima WLTP de cada modelo. No equivale a autonomía real en autopista y puede corresponder a la versión más cara.',
                trunkDesc: 'Orden por capacidad del maletero trasero. No suma el frunk; comprueba el espacio con todas las plazas en uso.',
                powerDesc: 'Orden por la potencia máxima anunciada en CV de cada modelo. Puede corresponder a una versión superior.',
                accelerationAsc: 'Orden por el menor tiempo anunciado de 0 a 100 km/h. Puede corresponder a la versión más potente; solo se incluyen modelos con un tiempo válido de 0 a 100 km/h.',
                chargingDesc: 'Orden por potencia máxima de carga rápida en corriente continua (kW). Solo se incluyen modelos con potencia DC/CC conocida.'
            };
            document.getElementById('ranking-explanation').textContent = explanations[metric] + ' Se muestran los modelos con fotos que cumplen tus filtros; los descatalogados están identificados.';
            filterCars();
        }


        function toggleCompare(carId, event) {
            if (event) event.stopPropagation();
            if (compareCars.has(carId)) {
                compareCars.delete(carId);
            } else {
                if (compareCars.size >= 4) {
                    showCompareMessage('Puedes comparar un máximo de 4 vehículos.');
                    return;
                }
                compareCars.add(carId);
            }
            filterCars();
            renderCompareBar();
        }

        function toggleDetailCompare(carId, button, event) {
            toggleCompare(carId, event);
            const selected = compareCars.has(carId);
            document.querySelectorAll('#modal-content .detail-compare').forEach(detailButton => {
                detailButton.setAttribute('aria-pressed', String(selected));
                detailButton.innerHTML = `<i class="fa-solid ${selected ? 'fa-check' : 'fa-code-compare'}" aria-hidden="true"></i> ${selected ? 'Añadido al comparador' : 'Añadir al comparador'}`;
            });
        }

        function showCompareMessage(message) {
            const old = document.getElementById('compare-toast');
            if (old) old.remove();
            const toast = document.createElement('div');
            toast.id = 'compare-toast';
            toast.className = 'fixed left-1/2 -translate-x-1/2 bottom-28 sm:bottom-24 z-[80] bg-slate-950 text-white px-4 py-3 rounded-xl shadow-2xl text-xs font-bold';
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 2200);
        }

        function removeFromCompare(carId, event) {
            if (event) event.stopPropagation();
            compareCars.delete(carId);
            filterCars();
            renderCompareBar();
            if (!document.getElementById('compare-modal').classList.contains('hidden')) {
                if (compareCars.size < 2) closeCompareModal();
                else renderCompareModal();
            }
        }

        function clearCompare() {
            compareCars.clear();
            filterCars();
            renderCompareBar();
            closeCompareModal();
        }

        function renderCompareBar() {
            const bar = document.getElementById('compare-bar');
            const chips = document.getElementById('compare-chips');
            const count = document.getElementById('compare-count');
            const button = document.getElementById('compare-open-button');
            if (!bar || !chips || !count || !button) return;
            const selected = [...compareCars].map(id => carsData.find(car => car.id === id)).filter(Boolean);
            document.body.classList.toggle('has-compare-bar', selected.length > 0);
            if (!selected.length) {
                bar.classList.add('hidden');
                return;
            }
            bar.classList.remove('hidden');
            count.textContent = `${selected.length} de 4 vehículos`;
            button.disabled = selected.length < 2;
            button.textContent = selected.length < 2 ? 'Selecciona otro' : `Comparar ${selected.length} vehículos`;
            chips.innerHTML = selected.map(car => `
                <div class="compare-car-chip shrink-0 inline-flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl pl-2 pr-1.5 py-1.5">
                    <img src="${car.images?.[0] || ''}" alt="" class="w-8 h-8 rounded-lg object-cover bg-slate-700">
                    <span class="text-[10px] sm:text-xs font-bold text-white truncate">${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}</span>
                    <button onclick="removeFromCompare(${car.id},event)" class="w-6 h-6 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 shrink-0" aria-label="Quitar ${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>`).join('');
        }

        function compareVehicleWeight(car, trim) {
            const trimWeights = car.trims?.map(version => version.weightKg);
            const values = trim
                ? [trim.weightKg ?? car.weightKg]
                : trimWeights?.length && trimWeights.every(value => Number.isFinite(value) && value > 0)
                    ? trimWeights
                    : [car.weightKg];
            const weights = values.filter(value => Number.isFinite(value) && value > 0);
            if (!weights.length) return '—';

            const min = Math.min(...weights);
            const max = Math.max(...weights);
            const format = value => value.toLocaleString('es-ES', {useGrouping: 'always'});
            return format(min) + (max > min ? '–' + format(max) : '') + ' kg';
        }

        // Cargo volume data may be numeric litres or already formatted text.
        function formatCargoVolume(value) {
            if (value == null || value === '') return '';
            return typeof value === 'number' && Number.isFinite(value)
                ? value.toLocaleString('es-ES', {useGrouping: 'always'}) + ' L'
                : String(value);
        }

        function getCompareSelection(car, trimIndex) {
            if (trimIndex === 'range' || trimIndex === undefined || trimIndex === null) {
                return {
                    price: car.priceText || '—', range: car.rangeText || '—',
                    battery: car.batteryText || '—', batteryType: car.batteryType || '—',
                    power: car.powerText || '—', accel: car.acceleration || '—',
                    trunk: formatCargoVolume(car.cargoVolumeLitres) || (car.trunk != null ? `${car.trunk} L` : '—'),
                    seats: car.seats != null ? `${car.seats}` : '—',
                    charging: compactCompareCharging(car.chargingInfo?.dcMax || car.charging || '—'),
                    dimensions: car.dimensions || '—', weight: compareVehicleWeight(car),
                    warrantyVehicle: car.warranty?.vehicle || 'Pendiente de verificar',
                    warrantyBattery: car.warranty?.battery || 'Pendiente de verificar',
                    warrantyCapacity: car.warranty?.capacity || 'No especificado'
                };
            }
            const trim = car.trims?.[Number(trimIndex)];
            if (!trim) return getCompareSelection(car, 'range');
            return {
                price: trim.price || '—', range: trim.range || '—',
                battery: trim.battery || '—', batteryType: trim.batteryType || car.batteryType || '—',
                power: trim.power || '—', accel: trim.accel || '—',
                trunk: formatCargoVolume(trim.cargoVolumeLitres) || formatCargoVolume(car.cargoVolumeLitres) || ((trim.trunk ?? car.trunk) != null ? `${trim.trunk ?? car.trunk} L` : '—'),
                seats: car.seats != null ? `${car.seats}` : '—',
                charging: compactCompareCharging(trim.charging || car.chargingInfo?.dcMax || car.charging || '—'),
                dimensions: car.dimensions || '—', weight: compareVehicleWeight(car, trim),
                warrantyVehicle: car.warranty?.vehicle || 'Pendiente de verificar',
                warrantyBattery: car.warranty?.battery || 'Pendiente de verificar',
                warrantyCapacity: car.warranty?.capacity || 'No especificado'
            };
        }

        function compareSelectOptions(car, selectedValue) {
            const options = [`<option value="range" ${selectedValue === 'range' ? 'selected' : ''}>Gama completa</option>`];
            (car.trims || []).forEach((trim, index) => {
                options.push(`<option value="${index}" ${String(selectedValue) === String(index) ? 'selected' : ''}>${trim.name}</option>`);
            });
            return options.join('');
        }

        function openCompareModal() {
            if (compareCars.size < 2) {
                showCompareMessage('Selecciona al menos 2 vehículos.');
                return;
            }
            renderCompareModal();
            document.getElementById('compare-modal').classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }

        function closeCompareModal() {
            const modal = document.getElementById('compare-modal');
            if (modal) modal.classList.add('hidden');
            const carModal = document.getElementById('car-modal');
            if (!carModal || carModal.classList.contains('hidden')) document.body.style.overflow = '';
        }

        function updateCompareVersion(carId, value) {
            const select = document.getElementById(`compare-version-${carId}`);
            if (select) select.dataset.selected = value;
            renderCompareModal();
        }

        function compareMetricNumbers(value) {
            if (value === null || value === undefined) return [];
            const normalized = String(value)
                .replace(/\./g, '')
                .replace(',', '.');
            const matches = normalized.match(/\d+(?:\.\d+)?/g);
            return matches ? matches.map(Number) : [];
        }

        function compareMetricValue(data, key) {
            const nums = compareMetricNumbers(data[key]);
            if (!nums.length) return null;

            if (key === 'price') return Math.min(...nums);
            if (key === 'range') return Math.max(...nums);
            if (key === 'trunk') return Math.max(...nums);

            return null;
        }

        function compactCompareCharging(value) {
            if (!value) return '—';
            const raw = String(value).trim();

            const rangeMatch = raw.match(/(\d+(?:[.,]\d+)?)\s*(?:-|–|a)\s*(\d+(?:[.,]\d+)?)\s*kW/i);
            if (rangeMatch) return `${rangeMatch[1]}–${rangeMatch[2]} kW`;

            const singleMatch = raw.match(/(\d+(?:[.,]\d+)?)\s*kW/i);
            if (singleMatch) return `${singleMatch[1]} kW`;

            return raw;
        }

        function toggleCompareDifferences(value) {
            compareOnlyDifferences = Boolean(value);
            renderCompareModal();
        }

        function comparableText(value) {
            return String(value ?? '—').replace(/\s+/g,' ').replace(/\s*(?:–|-)\s*/g,'–').trim().toLocaleLowerCase('es-ES');
        }

        function renderCompareModal() {
            const modal = document.getElementById('compare-modal-content');
            if (!modal) return;
            const previousScroll = modal.querySelector('.compare-modal-scroll');
            const scrollPosition = previousScroll ? [previousScroll.scrollLeft, previousScroll.scrollTop] : [0,0];
            const selectedCars = [...compareCars].map(id => carsData.find(car => car.id === id)).filter(Boolean);
            if (selectedCars.length < 2) { closeCompareModal(); return; }

            const selections = selectedCars.map(car => {
                const existing = document.getElementById(`compare-version-${car.id}`);
                const value = existing?.dataset.selected ?? existing?.value ?? 'range';
                return { car, value, data: getCompareSelection(car, value) };
            });

            const hasCargoVan = selections.some(({ car }) => car.cargoVolumeLitres);
            const bestCompareValues = {};
            (hasCargoVan ? ['price', 'range'] : ['price', 'range', 'trunk']).forEach(key => {
                const values = selections
                    .map(({ data }) => compareMetricValue(data, key))
                    .filter(value => value !== null && Number.isFinite(value));

                if (values.length) {
                    bestCompareValues[key] = key === 'price'
                        ? Math.min(...values)
                        : Math.max(...values);
                }
            });

            const rows = [
                ['Precio', 'price', 'fa-tag'], ['Autonomía WLTP', 'range', 'fa-road'],
                ['Batería', 'battery', 'fa-battery-full'], ['Química', 'batteryType', 'fa-flask'],
                ['Potencia', 'power', 'fa-bolt'], ['0-100 km/h', 'accel', 'fa-gauge-high'],
                [hasCargoVan ? 'Maletero / carga' : 'Maletero', 'trunk', 'fa-suitcase'], ['Plazas', 'seats', 'fa-user-group'],
                ['Carga rápida', 'charging', 'fa-bolt-lightning'], ['Dimensiones', 'dimensions', 'fa-ruler-combined'],
                ['Peso en vacío', 'weight', 'fa-weight-hanging'],
                ['Garantía del vehículo', 'warrantyVehicle', 'fa-shield-halved'], ['Garantía de batería', 'warrantyBattery', 'fa-battery-full'],
                ['Capacidad garantizada', 'warrantyCapacity', 'fa-percent']
            ];
            const visibleRows = compareOnlyDifferences ? rows.filter(([,key]) => new Set(selections.map(({data}) => comparableText(data[key]))).size > 1) : rows;
            const mobileCompare = window.innerWidth < 640;
            const compareLabelWidth = mobileCompare ? 112 : 132;
            const compareCarWidth = mobileCompare ? 178 : (selectedCars.length === 4 ? 195 : 210);
            const minWidth = compareLabelWidth + selectedCars.length * compareCarWidth;

            modal.innerHTML = `
                <div class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-7 py-4 flex items-center justify-between">
                    <div><span class="text-[10px] text-blue-600 font-extrabold uppercase tracking-[0.16em]">electricos.eu</span><h2 class="text-xl sm:text-2xl font-black mt-0.5">Comparar vehículos</h2></div>
                    <button onclick="closeCompareModal()" aria-label="Cerrar comparador" class="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="compare-intro px-4 sm:px-7 pt-4"><p class="text-xs sm:text-sm text-slate-500">Compara la gama completa o elige una versión concreta de cada modelo. <span class="sm:hidden font-semibold text-blue-600">Desliza horizontalmente para ver los demás coches.</span></p><label class="compare-difference-control"><input type="checkbox" ${compareOnlyDifferences ? 'checked' : ''} onchange="toggleCompareDifferences(this.checked)"> Solo diferencias</label></div>
                <div class="compare-modal-scroll overflow-auto pb-3 mt-3" tabindex="0" aria-label="Tabla comparativa, desplaza para ver los vehículos y sus datos">
                    <div style="min-width:${minWidth}px" class="px-4 sm:px-7">
                        <div class="grid gap-0" style="grid-template-columns:${compareLabelWidth}px repeat(${selectedCars.length}, minmax(${compareCarWidth}px,1fr));">
                            <div class="compare-sticky-label compare-sticky-corner border-b border-slate-200" aria-hidden="true"></div>
                            ${selections.map(({car,value}) => `
                                <div class="compare-vehicle-heading border-b border-l border-slate-200 p-3 bg-white">
                                    <div class="compare-heading-photo relative rounded-lg overflow-hidden bg-slate-100">
                                        <img src="${car.images?.[0] || ''}" alt="${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}" class="w-full h-full object-cover">
                                        <button onclick="removeFromCompare(${car.id},event)" class="absolute top-2 right-2 w-7 h-7 bg-black/60 text-white rounded-full"><i class="fa-solid fa-xmark text-xs"></i></button>
                                    </div>
                                    <div class="mt-2"><div class="text-[9px] text-blue-600 font-extrabold uppercase tracking-wider">${car.brand.toLocaleUpperCase('es-ES')}</div><div class="font-black text-sm leading-tight mt-0.5">${car.model.toLocaleUpperCase('es-ES')}</div></div>
                                    <select id="compare-version-${car.id}" data-selected="${value}" onchange="updateCompareVersion(${car.id},this.value)" class="w-full mt-2 bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-[10px] font-bold focus:outline-none focus:border-blue-500">${compareSelectOptions(car,value)}</select>
                                </div>`).join('')}
                            ${visibleRows.length ? visibleRows.map(([label,key,icon]) => `
                                <div class="contents">
                                    <div class="compare-sticky-label border-b border-slate-200 p-3 flex items-center gap-2 text-[10px] font-extrabold uppercase text-slate-500"><i class="fa-solid ${icon} text-blue-600 w-3"></i><span>${label}</span></div>
                                    ${selections.map(({data}) => {
                                        const metric = compareMetricValue(data, key);
                                        const isBest = metric !== null && bestCompareValues[key] === metric;
                                        return `<div class="border-b border-l border-slate-200 p-3 sm:p-4 bg-white text-xs sm:text-sm font-bold text-slate-800">
                                            <div class="flex flex-wrap items-center gap-1.5">
                                                <span>${data[key] || '—'}</span>
                                                ${isBest ? `<span class="inline-flex px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-600 text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wide">Mejor</span>` : ''}
                                            </div>
                                        </div>`;
                                    }).join('')}
                                </div>`).join('') : '<p class="compare-identical">No hay diferencias en los datos mostrados de las versiones seleccionadas.</p>'}
                        </div>
                    </div>
                </div>
                <div class="px-4 sm:px-7 py-5 bg-slate-50 border-t border-slate-200"><p class="text-[10px] sm:text-xs text-slate-400 leading-relaxed">“Gama completa” muestra el rango del modelo. Al seleccionar una versión, se muestran sus datos específicos cuando están disponibles.</p></div>`;
            const newScroll = modal.querySelector('.compare-modal-scroll');
            if (newScroll) { newScroll.scrollLeft = scrollPosition[0]; newScroll.scrollTop = scrollPosition[1]; }
        }

        function formatPrice(number) {
            return number.toLocaleString('es-ES') + ' €';
        }

        function toggleMobileFilters() {
            const panel = document.getElementById('filters-panel');
            panel.hidden = !panel.hidden;
            document.getElementById('filters-toggle').setAttribute('aria-expanded', String(!panel.hidden));
        }

        function changeSlide(carId, direction, event) {

            event.stopPropagation();

            const car = carsData.find(c => c.id === carId);

            if (!car) return;

            if (currentImageIndexes[carId] === undefined)
                currentImageIndexes[carId] = 0;

            currentImageIndexes[carId] += direction;

            if (currentImageIndexes[carId] >= car.images.length)
                currentImageIndexes[carId] = 0;

            if (currentImageIndexes[carId] < 0)
                currentImageIndexes[carId] = car.images.length - 1;

            const img = document.getElementById(`car-img-${carId}`);

            if (img)
                img.src = car.images[currentImageIndexes[carId]];

            const dots = document.getElementById(`dots-${carId}`);

            if (dots) dots.innerHTML = car.images.map((_,i) => `<span class="${i === currentImageIndexes[carId] ? 'current' : ''}"></span>`).join('');
        }

        // Tarjeta de autopromoción: la imagen ocupa toda la tarjeta.
        function renderAdSenseSlot(slotName = 'display') {
            return `
                <div class="w-full min-h-[130px] sm:min-h-[150px] border border-slate-200 bg-slate-50 rounded-2xl flex flex-col items-center justify-center text-center px-3 overflow-hidden">
                    <span class="text-[9px] uppercase tracking-[0.18em] text-slate-400 mb-2">Publicidad</span>
                    <ins class="adsbygoogle"
                        style="display:block;width:100%"
                        data-ad-client="ca-pub-6691239546545651"
                        data-ad-format="auto"
                        data-full-width-responsive="true"
                        data-electricos-slot="${slotName}"></ins>
                </div>`;
        }

        function activateAdSenseSlots(root = document) {
            if (!window.adsbygoogle) return;
            root.querySelectorAll('ins.adsbygoogle:not([data-adsbygoogle-status])').forEach(() => {
                try { (adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
            });
        }

        // Add the display unit's data-ad-slot value from AdSense to activate catalogue ads.
        const catalogueAdSlot = '';

        function renderAdvertiseCard() {
            return `<aside class="car-card" aria-label="Espacio publicitario" style="display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:28px 20px;gap:16px;background:#f2f6fc;border:1px dashed #9eb7d8;min-height:340px">
                <span style="font-size:11px;letter-spacing:.12em;font-weight:800;color:#64748b;text-transform:uppercase">Espacio publicitario</span>
                <i class="fa-solid fa-bullhorn" aria-hidden="true" style="font-size:35px;color:#2563eb"></i>
                <strong style="font-size:27px;line-height:1.15;color:#20313e">ANÚNCIATE AQUÍ</strong>
                <p style="font-size:14px;line-height:1.5;color:#64748b;max-width:250px">Tu marca puede estar presente en electricos.eu</p>
                <a href="mailto:electricos.eu@gmail.com?subject=Publicidad%20en%20electricos.eu" style="background:#2563eb;color:white;padding:12px 20px;border-radius:9px;font-weight:750;text-decoration:none">Contactar</a>
            </aside>`;
        }

        function renderCatalogueAdSenseSlot(position) {
            const configured = /^\d+$/.test(catalogueAdSlot);
            return `<aside class="catalogue-inline-ad" aria-label="Publicidad">
                <span class="catalogue-ad-label">Publicidad</span>
                ${configured ? `<ins class="adsbygoogle catalogue-ad-unit" style="display:block;width:100%" data-ad-client="ca-pub-6691239546545651" data-ad-slot="${catalogueAdSlot}" data-electricos-slot="catalogue-${position}"></ins>` : '<div class="catalogue-ad-unit" aria-hidden="true"></div>'}
            </aside>`;
        }

        function maxPowerCv(car) {
            const text = String(car.powerText || '');
            const cv = [...text.matchAll(/(\d[\d.,]*)\s*CV\b/gi)].map(match => Number(match[1].replace(/\./g, '').replace(',', '.')));
            if (cv.length) return Math.max(...cv);
            const kw = [...text.matchAll(/(\d[\d.,]*)\s*kW\b/gi)].map(match => Number(match[1].replace(/\./g, '').replace(',', '.')));
            return kw.length ? Math.round(Math.max(...kw) * 1.35962) : null;
        }

        // Extract only positive power values explicitly expressed in kW (not kWh).
        function kwValues(text) {
            const values = [];
            for (const match of String(text || '').matchAll(/(\d+(?:[.,]\d+)?(?:\s*[-–/]\s*\d+(?:[.,]\d+)?)*)\s*kW\b/gi)) {
                values.push(...match[1].split(/[-–/]/).map(value => Number(value.trim().replace(',', '.'))));
            }
            return values.filter(value => Number.isFinite(value) && value > 0);
        }

        function labelledDcValues(text) {
            const values = [];
            const raw = String(text || '');
            if (/^(?:sin|no|pendiente|consultar|por confirmar)\b/i.test(raw.trim())) return values;
            // Accept explicitly labelled DC/CC power. Never use AC, voltage, battery kWh or charging time.
            for (const match of raw.matchAll(/\b(?:CC|DC)\s*[:=]?\s*(\d+(?:[.,]\d+)?(?:\s*[-–/]\s*\d+(?:[.,]\d+)?)*)\s*kW\b|(\d+(?:[.,]\d+)?(?:\s*[-–/]\s*\d+(?:[.,]\d+)?)*)\s*kW\s*(?:CC|DC)\b/gi)) {
                values.push(...kwValues((match[1] || match[2]) + ' kW'));
            }
            return values;
        }

        function maxDcChargingKw(car) {
            const dc = String(car.chargingInfo?.dcMax || '').trim();
            const known = /\b(?:pendiente|no confirmad[ao]|consultar|por confirmar|estaci[oó]n|cargador)\b/i.test(dc) ? [] : kwValues(dc);
            if (known.length) return Math.max(...known);
            const fallback = [
                ...labelledDcValues(car.charging),
                ...(car.trims || []).flatMap(trim => labelledDcValues(trim.charging))
            ];
            return fallback.length ? Math.max(...fallback) : null;
        }

        function bestAcceleration(car) {
            const raw = String(car.acceleration || '').trim();
            // The ranking is strictly 0–100 km/h, not 0–45, top speed, or placeholders.
            if (/^(?:sin|no|pendiente|por confirmar|<|>|≤|≥)\b/i.test(raw) || /[<>≤≥]/.test(raw) || /\b(?:pendiente|no aplicable|por confirmar)\b/i.test(raw) || /0\s*[-–]\s*(?!100\b)\d+\s*km\/h/i.test(raw)) return null;
            const values = [];
            for (const match of raw.matchAll(/(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s*s\b/gi)) {
                values.push(Number(match[1].replace(',', '.')));
                if (match[2]) values.push(Number(match[2].replace(',', '.')));
            }
            const positive = values.filter(value => Number.isFinite(value) && value > 0);
            return positive.length ? Math.min(...positive) : null;
        }

        function renderCars(cars) {
            const grid = document.getElementById('cars-grid');
            const isRanking = document.body.dataset.catalogueView === 'ranking';
            const metric = document.getElementById('ranking-metric').value;
            const rankMetric = car => metric === 'rangeDesc' ? car.maxRangeVal : metric === 'trunkDesc' ? car.trunk : metric === 'powerDesc' ? maxPowerCv(car) : metric === 'accelerationAsc' ? bestAcceleration(car) : metric === 'chargingDesc' ? maxDcChargingKw(car) : car.priceMin;
            document.getElementById('results-count').textContent = `${cars.length} ${cars.length === 1 ? 'coche' : 'coches'}${isRanking ? ' en este ranking' : ''}`;
            if (!cars.length) {
                grid.innerHTML = `<div class="empty-results"><i class="fa-solid fa-car-side" aria-hidden="true"></i><p>No encontramos coches con estos filtros</p><button type="button" onclick="resetFilters()">Limpiar búsqueda y filtros</button></div>`;
                return;
            }
            let position = 1;
            const cardsHtml = cars.map((car, index) => {
                if (index === 0 || rankMetric(car) !== rankMetric(cars[index - 1])) position = index + 1;
                if (currentImageIndexes[car.id] === undefined) currentImageIndexes[car.id] = 0;
                const selected = compareCars.has(car.id);
                const name = `${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}`;
                const priceText = car.priceMin == null ? car.priceText : car.priceText.replace(/€/g, '').trim().replace(/\s*[-–]\s*/g, '–').replace(/\s+/g, ' ') + ' €';
                const rangeText = car.rangeText.replace(/\s*WLTP/gi, '').replace(/\s*[-–]\s*/g, '–');
                const trunk = formatCargoVolume(car.cargoVolumeLitres) || (car.trunk != null && Number.isFinite(Number(car.trunk)) && car.frunkText && /\d/.test(car.frunkText) && !/^(no|sin|pendiente)/i.test(car.frunkText.trim())
                    ? `${car.trunk} + ${car.frunkText.match(/\d+(?:\s*-\s*\d+)?/)?.[0] || ''} L`
                    : (car.trunk == null || !Number.isFinite(Number(car.trunk)) ? 'Pendiente de confirmar' : `${car.trunk} L`));
                return `<article class="car-card${car.discontinued ? ' is-discontinued' : ''}">
                    <div class="car-photo">
                        <button type="button" class="car-photo-link" onclick="openCarModal(${car.id})" aria-label="Ver ficha de ${name}"><img id="car-img-${car.id}" src="${car.images[currentImageIndexes[car.id]]}" alt="${name}" ${index < 3 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></button>
                        ${isRanking ? `<span class="car-position"><strong class="car-rank-number">#${position}</strong><span class="car-rank-label">${metric === 'priceAsc' ? 'Precio de acceso' : metric === 'rangeDesc' ? 'Autonomía WLTP' : metric === 'powerDesc' ? 'Potencia' : metric === 'accelerationAsc' ? '0–100 km/h' : metric === 'chargingDesc' ? 'Carga rápida (kW)' : 'Maletero'}</span></span>` : `<span class="car-type">${car.type}</span>`}
                        ${car.discontinued ? '<span class="car-discontinued">Descatalogado</span>' : car.upcoming ? '<span class="car-discontinued" style="background:#2456cd">Próximamente · 2027</span>' : ''}
                        ${car.images.length > 1 ? `<button type="button" class="car-arrow car-arrow-prev" onclick="changeSlide(${car.id},-1,event)" aria-label="Foto anterior de ${name}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="car-arrow car-arrow-next" onclick="changeSlide(${car.id},1,event)" aria-label="Foto siguiente de ${name}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button><div id="dots-${car.id}" class="car-dots" aria-hidden="true">${car.images.map((_,i) => `<span class="${i === currentImageIndexes[car.id] ? 'current' : ''}"></span>`).join('')}</div>` : ''}
                    </div>
                    <div class="car-content">
                        <div class="car-brand">${car.brand.toLocaleUpperCase('es-ES')}</div>
                        <h2 class="car-title"><a href="${({"316":"/coches/xpeng-p7/","315":"/coches/mercedes-eqt/","314":"/coches/mercedes-ecitan-tourer/","313":"/coches/mercedes-ecitan-furgon/","312":"/coches/invicta-electric-d2s/","311":"/coches/ligier-myli/","310":"/coches/jaguar-i-pace/","309":"/coches/mg-zs-ev/","308":"/coches/mg-mg5-electric/","307":"/coches/iveco-edaily-furgon/","306":"/coches/xev-yoyo/","305":"/coches/mobilize-duo/","304":"/coches/dfsk-ec75/","303":"/coches/aixam-e-truck-furgon-van/","302":"/coches/aixam-e-truck-plataforma/","301":"/coches/aixam-crossover-electrico/","300":"/coches/aixam-coupe-electrico/","299":"/coches/range-rover-sport-electric/","298":"/coches/range-rover-electric/","297":"/coches/aixam-e-scouty-evo/","296":"/coches/aixam-city-electrico/","295":"/coches/tesla-model-x-2021/","294":"/coches/tesla-model-s-2021/","293":"/coches/lexus-ux-300e/","292":"/coches/maxus-edeliver-9/","291":"/coches/mercedes-eqv/","290":"/coches/mercedes-eqb/","289":"/coches/mercedes-eqa/","288":"/coches/audi-sq8-sportback-e-tron/","287":"/coches/audi-sq8-e-tron/","286":"/coches/audi-q8-sportback-e-tron/","285":"/coches/audi-q8-e-tron/","284":"/coches/renault-zoe/","283":"/coches/renault-trafic-furgon-electrico/","282":"/coches/seres-5/","281":"/coches/seres-3/","280":"/coches/kia-niro-ev/","279":"/coches/lynk-co-02/","278":"/coches/nissan-interstar-furgon-electrico/","277":"/coches/bmw-ix/","276":"/coches/honda-eny1/","275":"/coches/bmw-i4/","274":"/coches/porsche-taycan-cross-turismo/","273":"/coches/porsche-taycan-sport-turismo/","272":"/coches/nissan-townstar-furgon-electrico/","271":"/coches/nissan-townstar-combi-electrico/","264":"/coches/ligier-js50/","263":"/coches/mercedes-esprinter-furgon/","262":"/coches/mercedes-evito-furgon/","261":"/coches/maxus-t90-ev/","260":"/coches/maxus-edeliver-3/","259":"/coches/skoda-enyaq-coupe/","258":"/coches/genesis-electrified-g80/","257":"/coches/genesis-electrified-gv70/","256":"/coches/genesis-gv60-magma/","255":"/coches/genesis-gv60/","254":"/coches/aixam-easy/","253":"/coches/leapmotor-b03/","252":"/coches/silence-s04/","133":"/coches/ds-n-7-e-tense/","251":"/coches/micro-microlino/","250":"/coches/farizon-sv/","249":"/coches/farizon-v7e/","248":"/coches/omoda-5-ev/","247":"/coches/bmw-ix4/","246":"/coches/bmw-ix5/","244":"/coches/porsche-cayenne-electric/","245":"/coches/porsche-cayenne-coupe-electric/","243":"/coches/porsche-taycan/","242":"/coches/mini-aceman/","241":"/coches/lotus-emeya/","240":"/coches/lotus-eletre/","239":"/coches/alpine-a390/","238":"/coches/renault-kangoo-furgon-electrico/","237":"/coches/renault-master-furgon-electrico/", "235":"/coches/renault-scenic-electrico/","236":"/coches/renault-kangoo-combi-electrico/", "233":"/coches/polestar-3/","234":"/coches/polestar-5/", "232":"/coches/mercedes-eqe/","229":"/coches/mercedes-eqe-suv/","230":"/coches/mercedes-eqs-suv/","231":"/coches/mercedes-maybach-eqs-suv/","228":"/coches/mercedes-g580-electrico/","227":"/coches/mercedes-clase-c-electrico/","226":"/coches/mercedes-amg-gt-suv/","225":"/coches/mercedes-amg-gt-4-puertas/","224":"/coches/mercedes-gla-electrico/","223":"/coches/mercedes-vle/","222":"/coches/mercedes-cla-shooting-brake/","221":"/coches/mercedes-glb-electrico/","220":"/coches/bmw-i7/","219":"/coches/bmw-i5-touring/","218":"/coches/bmw-ix2/","216":"/coches/audi-rs-e-tron-gt/","217":"/coches/audi-rs-e-tron-gt-performance/","214":"/coches/audi-e-tron-gt-quattro/","215":"/coches/audi-s-e-tron-gt/","212":"/coches/audi-q4-suv-e-tron/","213":"/coches/audi-q4-sportback-e-tron/","210":"/coches/audi-sq6-suv-e-tron/","211":"/coches/audi-sq6-sportback-e-tron/","208":"/coches/audi-q6-suv-e-tron/","209":"/coches/audi-q6-sportback-e-tron/","206":"/coches/audi-s6-sportback-e-tron/","207":"/coches/audi-s6-avant-e-tron/","204":"/coches/audi-a6-sportback-e-tron/","205":"/coches/audi-a6-avant-e-tron/","203":"/coches/skoda-peaq/","202":"/coches/cupra-raval/","199":"/coches/volkswagen-id-tiguan/","200":"/coches/volkswagen-id-cross/","201":"/coches/volkswagen-id-polo-gti/","198":"/coches/ford-e-tourneo-custom/","197":"/coches/ford-transit-city/","196":"/coches/ford-e-transit-courier/","195":"/coches/ford-e-tourneo-courier/","194":"/coches/ford-mustang-mach-e/","193":"/coches/ford-puma-gen-e/","192":"/coches/ford-capri-electrico/","191":"/coches/ford-explorer-electrico/","190":"/coches/renault-megane-e-tech-electrico/", "189":"/coches/kgm-musso-evx/", "186":"/coches/mg-mgs5-ev/","187":"/coches/mg-mgs6-ev/","188":"/coches/mg-cyberster/", "184":"/coches/gac-aion-ut/","185":"/coches/gac-aion-v/", "183":"/coches/gwm-ora-5/","180":"/coches/zeekr-7x/","181":"/coches/zeekr-7gt/","182":"/coches/zeekr-x/", "179":"/coches/zeekr-001/","178":"/coches/maxus-edeliver-5/","177":"/coches/maxus-eterron-9/","176":"/coches/voyah-dream/","175":"/coches/voyah-free/","267":"/coches/renault-grand-kangoo-electrico/","268":"/coches/cupra-tavascan/","269":"/coches/mercedes-evito-tourer/","270":"/coches/polestar-2/","266":"/coches/mercedes-eqs-berlina/","265":"/coches/dongfeng-box/","174":"/coches/dongfeng-vigo/","173":"/coches/jaecoo-5-ev/","171":"/coches/changan-deepal-s05/","172":"/coches/changan-deepal-s07/","170":"/coches/mitsubishi-eclipse-cross-ev/","168":"/coches/subaru-uncharted/","169":"/coches/subaru-e-outback/","167":"/coches/nissan-ariya/","165":"/coches/lexus-es/","166":"/coches/lexus-tz/","162":"/coches/toyota-proace-ev/","163":"/coches/toyota-proace-verso-ev/","164":"/coches/toyota-proace-max-ev/","160":"/coches/toyota-proace-city-ev/","161":"/coches/toyota-proace-city-verso-ev/","159":"/coches/toyota-hilux-bev/","158":"/coches/toyota-bz4x/","157":"/coches/kia-pv5-chassis-cab/","156":"/coches/kia-ev5/","155":"/coches/hyundai-staria-electrico/","154":"/coches/hyundai-ioniq-3/","153":"/coches/hyundai-ioniq-9/","152":"/coches/hyundai-ioniq-6-n/","151":"/coches/hyundai-ioniq-6/","150":"/coches/hyundai-ioniq-5-n/","149":"/coches/hyundai-ioniq-5/","148":"/coches/skoda-enyaq/","147":"/coches/skoda-elroq/","146":"/coches/mini-countryman/","145":"/coches/bmw-i3/","144":"/coches/bmw-i5/","143":"/coches/mercedes-cla-electrico/","142":"/coches/mercedes-glc-electrico/","141":"/coches/bmw-ix3/","140":"/coches/porsche-macan-electric/","1":"/coches/leapmotor-b03x/","2":"/coches/citroen-e-c3/","3":"/coches/renault-5-e-tech-electrico/","4":"/coches/hyundai-inster/","5":"/coches/byd-dolphin-surf/","6":"/coches/kia-ev3/","7":"/coches/volvo-ex30/","9":"/coches/tesla-model-y/","10":"/coches/xpeng-g6/","11":"/coches/peugeot-e-5008/","12":"/coches/citroen-e-c3-outdoor/","13":"/coches/tesla-model-3/","14":"/coches/leapmotor-t03/","15":"/coches/renault-twingo-e-tech-electrico/","16":"/coches/byd-dolphin/","17":"/coches/byd-atto-2/","18":"/coches/byd-atto-3/","19":"/coches/byd-atto-3-evo/","20":"/coches/byd-seal/","21":"/coches/byd-seal-u-ev/","22":"/coches/byd-sealion-7/","23":"/coches/byd-tang/","24":"/coches/byd-han/","25":"/coches/toyota-c-hr/","26":"/coches/kia-ev4-hatchback/","27":"/coches/kia-ev4-fastback/","28":"/coches/dacia-spring-2027/","29":"/coches/peugeot-e-208/","30":"/coches/volkswagen-id-polo/","31":"/coches/opel-corsa-electric/","32":"/coches/fiat-grande-panda-electrico/","33":"/coches/fiat-500e/","34":"/coches/nissan-micra/","35":"/coches/lancia-ypsilon-electrico/","36":"/coches/kia-ev6/","37":"/coches/kia-ev9/","38":"/coches/leapmotor-b05/","39":"/coches/renault-4-e-tech-electrico/","40":"/coches/skoda-epiq/","41":"/coches/mini-cooper-electric/","42":"/coches/smart-5/","43":"/coches/smart-2/","44":"/coches/smart-1/","45":"/coches/smart-3/","46":"/coches/nissan-leaf/","47":"/coches/citroen-e-berlingo/","48":"/coches/volkswagen-id-buzz/","49":"/coches/volkswagen-id-buzz-cargo/","50":"/coches/kia-pv5-passenger/","51":"/coches/kia-pv5-cargo/","52":"/coches/citroen-e-c3-aircross/","53":"/coches/geely-e2/","54":"/coches/geely-e5/","55":"/coches/kia-ev2/","56":"/coches/mg-mg4-ev/","57":"/coches/mg-mg4-urban/","58":"/coches/cupra-born/","59":"/coches/volkswagen-id-3-neo/","60":"/coches/audi-a2-e-tron/","61":"/coches/bmw-ix1/","62":"/coches/hyundai-kona-electrico/","63":"/coches/suzuki-e-vitara/","64":"/coches/ford-e-transit/","65":"/coches/ford-e-transit-custom/","66":"/coches/peugeot-e-rifter/","67":"/coches/denza-d9/","68":"/coches/kia-pv7-passenger/","69":"/coches/kia-pv7-cargo/","70":"/coches/leapmotor-b10/","71":"/coches/mazda-6e/","72":"/coches/mazda-cx-6e/","73":"/coches/subaru-solterra/","74":"/coches/lexus-rz/","75":"/coches/alpine-a290/","76":"/coches/abarth-600e/","77":"/coches/kgm-torres-evx/","78":"/coches/ds-n-8/","79":"/coches/jeep-compass-electric/","80":"/coches/polestar-4-coupe/","81":"/coches/polestar-4-suv/","82":"/coches/ds-3-e-tense/","108":"/coches/peugeot-e-3008/","109":"/coches/peugeot-e-traveller/","110":"/coches/peugeot-e-partner/","111":"/coches/peugeot-e-expert/","112":"/coches/peugeot-e-boxer/","114":"/coches/opel-astra-electric/","115":"/coches/opel-astra-sports-tourer-electric/","118":"/coches/opel-combo-electric/","119":"/coches/opel-combo-cargo-electric/","122":"/coches/opel-movano-electric/","113":"/coches/opel-mokka-electric/","117":"/coches/opel-grandland-electric/","83":"/coches/abarth-500e/","84":"/coches/abarth-500e-cabrio/","85":"/coches/xpeng-g9/","86":"/coches/xpeng-p7-plus/","87":"/coches/volvo-ex40/","88":"/coches/volvo-ec40/","89":"/coches/volvo-ex60/","90":"/coches/volvo-ex90/","91":"/coches/volvo-es90/","92":"/coches/volkswagen-id4/","93":"/coches/volkswagen-id5/","94":"/coches/volkswagen-id7/","95":"/coches/volkswagen-id7-tourer/","96":"/coches/citroen-e-c4/","97":"/coches/citroen-e-c4-x/","98":"/coches/citroen-e-c5-aircross/","99":"/coches/citroen-e-spacetourer/","100":"/coches/citroen-e-berlingo-van/","101":"/coches/citroen-e-jumpy/","102":"/coches/citroen-e-jumper/","103":"/coches/citroen-ami/","104":"/coches/peugeot-e-2008/","105":"/coches/peugeot-e-308/","106":"/coches/peugeot-e-308-sw/","107":"/coches/peugeot-e-408/","116":"/coches/opel-frontera-electric/","120":"/coches/opel-zafira-electric/","121":"/coches/opel-vivaro-electric/","123":"/coches/fiat-600e/","124":"/coches/fiat-topolino/","125":"/coches/fiat-e-doblo/","126":"/coches/fiat-e-doblo-cargo/","127":"/coches/fiat-e-ulysse/","128":"/coches/fiat-e-scudo/","129":"/coches/fiat-e-ducato/","130":"/coches/jeep-avenger-electrico/","131":"/coches/alfa-romeo-junior-elettrica/","132":"/coches/ds-n-4-e-tense/","134":"/coches/maserati-grecale-folgore/","135":"/coches/maserati-granturismo-folgore/","136":"/coches/maserati-grancabrio-folgore/","137":"/coches/leapmotor-c10/","138":"/coches/dodge-charger-daytona/","139":"/coches/denza-z9gt-awd-ev/"})[car.id] || (car.underReview ? '/comparador/?car=' + car.id : '/coches/')}" onclick="if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();openCarModal(${car.id});}">${car.model.toLocaleUpperCase('es-ES')}</a></h2>
                        ${isRanking ? `<div class="ranking-featured-value"><span>${metric === 'priceAsc' ? 'PRECIO DESDE' : metric === 'rangeDesc' ? 'AUTONOMÍA MÁXIMA' : metric === 'trunkDesc' ? 'MALETERO' : metric === 'powerDesc' ? 'POTENCIA MÁXIMA' : metric === 'chargingDesc' ? 'CARGA RÁPIDA MÁXIMA' : '0–100 KM/H'}</span><strong>${metric === 'priceAsc' ? (car.priceMin == null ? 'Sin precio' : car.priceMin.toLocaleString('es-ES') + ' €') : metric === 'rangeDesc' ? car.maxRangeVal + ' km' : metric === 'trunkDesc' ? (car.trunk == null ? 'Sin datos' : car.trunk + ' L') : metric === 'powerDesc' ? (maxPowerCv(car) == null ? 'Sin datos' : maxPowerCv(car) + ' CV') : metric === 'chargingDesc' ? (maxDcChargingKw(car) == null ? 'Sin datos' : maxDcChargingKw(car).toLocaleString('es-ES') + ' kW') : (bestAcceleration(car) == null ? 'Sin datos' : bestAcceleration(car).toLocaleString('es-ES') + ' s')}</strong></div>` : ''}
                        <div class="car-primary-specs">
                            <div><i class="fa-solid fa-tag" aria-hidden="true"></i><strong>${priceText}</strong><small>Precio sin ayudas</small></div>
                            <div><i class="fa-solid fa-road" aria-hidden="true"></i><strong>${rangeText}</strong><small>${car.rangeText.includes('WMTC') ? 'Autonomía WMTC' : 'Autonomía WLTP'}</small></div>
                        </div>
                        <div class="car-secondary-specs">
                            <div><i class="fa-solid fa-bolt" aria-hidden="true"></i><strong>${car.powerText}</strong><small>Potencia</small></div>
                            <div><i class="fa-solid fa-suitcase" aria-hidden="true"></i><strong>${trunk}</strong><small>${car.cargoVolumeLitres ? 'Volumen de carga' : 'Maletero'}${trunk.includes('+') ? ' + frunk' : ''}${/opcional/i.test(car.frunkText || '') ? ' opcional' : ''}</small></div>
                            <div><i class="fa-solid fa-user-group" aria-hidden="true"></i><strong>${car.seats}</strong><small>Plazas</small></div>
                        </div>
                        <div class="car-actions"><button type="button" class="car-open" onclick="openCarModal(${car.id})">Ver ficha <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button><button type="button" class="car-compare${selected ? ' compare-selected' : ''}" onclick="toggleCompare(${car.id},event)" aria-pressed="${selected}" aria-label="${selected ? 'Quitar' : 'Añadir'} ${name} ${selected ? 'del' : 'al'} comparador"><i class="fa-solid ${selected ? 'fa-check' : 'fa-code-compare'}" aria-hidden="true"></i> ${selected ? 'Añadido' : 'Comparar'}</button></div>
                    </div>
                </article>`;
            });
            // Keep full rows on desktop (3 columns) and tablet (2 columns).
            // Advertising cards count as grid items, not only car cards.
            const batchSize = 12;
            const items = [];
            cardsHtml.forEach((card, index) => {
                items.push(card);
                if (!isRanking && [4, 24, 44].includes(index)) items.push(renderAdvertiseCard());
            });
            grid.innerHTML = items.reduce((html, item, index) => {
                if (index % batchSize === 0) html += '<div class="catalogue-batch">';
                html += item;
                const endOfBatch = (index + 1) % batchSize === 0;
                if (endOfBatch || index === items.length - 1) html += '</div>';
                if (endOfBatch && index < items.length - 1) html += renderCatalogueAdSenseSlot(index + 1);
                return html;
            }, '');
            if (/^\d+$/.test(catalogueAdSlot)) {
                requestAnimationFrame(() => activateAdSenseSlots(grid));
            }
        }


        const sharedVehicleBases = [
            { ids: [3, 34, 39, 15], label: 'plataforma AmpR Small de Renault y Nissan' },
            { ids: [47, 66, 118, 125], label: 'base de los monovolúmenes compactos de Stellantis', examples: true },
            { ids: [100, 110, 119, 126], label: 'base de las furgonetas compactas de Stellantis', examples: true },
            { ids: [99, 109, 120, 127], label: 'base de los monovolúmenes grandes de Stellantis', examples: true },
            { ids: [101, 111, 121, 128], label: 'base de las furgonetas medianas de Stellantis', examples: true },
            { ids: [102, 112, 122, 129], label: 'base de las furgonetas grandes de Stellantis', examples: true },
            { ids: [103, 124], label: 'base técnica de los cuadriciclos eléctricos de Stellantis', examples: true },
            { ids: [52, 116, 2, 12, 32], label: 'plataforma Smart Car', closest: [52, 116] },
            { ids: [29, 31, 35, 104, 113, 82, 96, 97, 123, 76, 130, 131], label: 'familia de plataformas e-CMP', clusters: [[29, 31, 35], [104, 113, 82], [96, 97], [123, 76, 130, 131]] },
            { ids: [105, 106, 114, 115, 107, 132], label: 'plataforma EMP2', clusters: [[105, 114, 106, 115], [107, 132]] },
            { ids: [108, 11, 117, 98, 79, 78, 133], label: 'plataforma STLA Medium' },
            { ids: [33, 83, 84], label: 'base eléctrica del Fiat 500e' },
            { ids: [135, 136], label: 'base técnica Folgore del GranTurismo y el GranCabrio', examples: true }
        ];

        function sharedVehicleBaseNote(carId) {
            const base = sharedVehicleBases.find(group => group.ids.includes(carId));
            if (!base) return '';

            const priority = base.clusters?.find(cluster => cluster.includes(carId)) ?? base.closest ?? [];
            const ids = [...new Set([...priority, ...base.ids])].filter(id => id !== carId);
            const relatives = ids.map(id => carsData.find(car => car.id === id)).filter(Boolean);
            if (!relatives.length) return '';

            const names = relatives.map(car => `<a class="text-blue-700 underline underline-offset-2" href="/comparador/?car=${car.id}">${car.brand} ${car.model}</a>`);
            const models = new Intl.ListFormat('es', { type: 'conjunction' }).format(names);
            const description = base.examples
                ? 'Son alternativas directas. El equipamiento, la carrocería y el precio pueden variar según la versión.'
                : 'Comparten arquitectura. La batería, la autonomía y las medidas pueden variar según el modelo.';

            return `<p class="mt-3 text-sm text-slate-600 leading-relaxed max-w-4xl"><strong>Base compartida.</strong>
                Utiliza la ${base.label}, como ${models}. ${description}</p>`;
        }

        function jumpDetailSection(id) {
            const target = document.getElementById(id);
            if (target) target.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        }

        // Only a brief, buyer-relevant note belongs in the public footer.
        // dataStatus.status and technical sources are internal research, never display them.
        const carPublicFooterNotes = Object.freeze({
            "18": "Modelo sustituido por el ATTO 3 EVO. Consultar stock.",
            "23": "Descatalogado en España. Precio histórico.",
            "24": "Descatalogado en España. Precio histórico.",
            "43": "Homologación pendiente. Entregas previstas en 2027.",
            "65": "Autonomías provisionales según versión.",
            "67": "Versión eléctrica no disponible en España.",
            "68": "Llegada a Europa prevista para el segundo semestre de 2027.",
            "69": "Llegada a Europa prevista para el segundo semestre de 2027.",
            "93": "Consultar disponibilidad y precio de las unidades en stock.",
            "94": "Consultar disponibilidad y precio de las unidades en stock.",
            "107": "No configurable actualmente; consultar unidades en stock.",
            "135": "Autonomía pendiente de homologación.",
            "136": "Autonomía pendiente de homologación.",
            "138": "Autonomía WLTP y precio definitivo en España por confirmar.",
            "159": "Autonomía pendiente de homologación definitiva.",
            "169": "En preventa; entregas previstas en 2027.",
            "175": "Disponibilidad y precio final según concesionario.",
            "176": "Disponibilidad y precio final según concesionario.",
            "234": "Autonomía pendiente de homologación.",
            "246": "Pedidos abiertos; entregas previstas en 2027.",
            "247": "Pedidos abiertos; entregas previstas en 2027.",
            "253": "Autonomía pendiente de homologación.",
            "258": "Consultar disponibilidad de pedidos y entregas.",
            "264": "Autonomía y garantía de la batería de 6 kWh por confirmar."
        });
        function carFooterNote(car) {
            const note = car.dataStatus?.publicNote ?? carPublicFooterNotes[car.id] ?? '';
            return typeof note === 'string' && note.length <= 120 ? note.trim().replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]) : '';
        }

        function openCarModal(carId) {

            const car = carsData.find(c => c.id === carId);

            if (!car) return;

            const trimsHtml = car.trims.map(trim => `

                <div class="border border-slate-200 rounded-2xl p-5 bg-white">

                    <div>

                        <div class="text-xs text-blue-600 font-extrabold uppercase">
                            ${trim.name}
                        </div>

                        <div class="text-xl font-black mt-1">
                            ${trim.price || 'Precio por confirmar'}
                        </div>

                        <div class="text-[10px] text-slate-400">
                            IVA incluido · Sin ayudas
                        </div>

                    </div>

                    <div class="grid grid-cols-2 gap-3 mt-5 text-sm">

                        <div>
                            <span class="text-slate-400 text-xs block">
                                Batería
                            </span>

                            <strong>${trim.battery}</strong>

                            ${trim.batteryType ? `
                                <span class="ml-1 inline-flex px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[9px] font-extrabold uppercase">
                                    ${trim.batteryType}
                                </span>
                            ` : ''}
                        </div>

                        <div>
                            <span class="text-slate-400 text-xs block">Autonomía</span>
                            <strong>${trim.range}</strong>
                        </div>

                        <div>
                            <span class="text-slate-400 text-xs block">Potencia</span>
                            <strong>${trim.power}</strong>
                        </div>

                        <div>
                            <span class="text-slate-400 text-xs block">0-100 km/h</span>
                            <strong>${trim.accel}</strong>
                        </div>

                    </div>

                </div>

            `).join('');

            const colorsHtml = (car.colors || []).map(color => {
                const name = typeof color === 'string' ? color : color.name;
                const hex = typeof color === 'string' ? ({
                    'Snow White': '#F2F2EF',
                    'Mountain Grey': '#777B80',
                    'Silver Sand Black': '#242528'
                }[color] || '#CBD5E1') : color.hex;
                const border = typeof color === 'string' ? '#CBD5E1' : color.border;
                return `
                <div class="flex items-center gap-2">
                    <span class="inline-block w-6 h-6 shrink-0 rounded-full shadow-sm"
                        style="background:${typeof color === 'object' && color.secondaryHex ? `linear-gradient(135deg, ${hex || '#CBD5E1'} 0 50%, ${color.secondaryHex} 50% 100%)` : (hex || '#CBD5E1')}; border:1px solid ${border || 'rgba(15,23,42,.12)'}">
                    </span>
                    <span class="text-xs font-semibold text-slate-600">${name || ''}</span>
                </div>`;
            }).join('');

            const galleryHtml = car.images.map((img, index) => `

                <button type="button" onclick="openLightbox(${car.id}, ${index})"
                    aria-label="Ampliar fotografía ${index + 1} de ${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}"
                    class="block w-full text-left rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3] cursor-zoom-in group">
                    <img src="${img}"
                        alt="${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}"
                        class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                </button>

            `).join('');

            const videosHtml = car.videos && car.videos.length
                ? car.videos.map(video => `

                    <a href="${video.url}"
                        target="_blank"
                        rel="noopener"
                        class="group block bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-slate-300 transition">

                        <div class="relative aspect-video bg-slate-900 overflow-hidden">

                            <img src="${video.thumb || (car.images && car.images[0]) || '' }"
                                alt="${video.title}"
                                class="w-full h-full object-cover group-hover:scale-105 transition duration-500">

                            <div class="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition"></div>

                            <div class="absolute inset-0 flex items-center justify-center">

                                <div
                                    class="w-14 h-14 bg-white/95 text-red-600 rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition">

                                    <i class="fa-solid fa-play ml-1"></i>

                                </div>

                            </div>

                        </div>

                        <div class="p-4">

                            <div class="flex gap-3">

                                <div class="flex-grow">

                                    <span class="text-[10px] text-red-600 font-extrabold uppercase tracking-wider">
                                        ${/instagram\.com/i.test(video.url) ? 'Instagram' : /tiktok\.com/i.test(video.url) ? 'TikTok' : 'YouTube'}
                                    </span>

                                    <h4
                                        class="font-bold text-sm mt-1 leading-snug group-hover:text-blue-600 transition">

                                        ${video.title}

                                    </h4>

                                </div>

                                <i
                                    class="fa-solid fa-arrow-up-right-from-square text-xs text-slate-300 mt-1"></i>

                            </div>

                        </div>

                    </a>

                `).join('')
                : '';

            const positives = car.highlights.map(item => `

                <li class="flex gap-3">

                    <span class="text-blue-600 font-black text-base leading-5">+</span>

                    <span>${item}</span>

                </li>

            `).join('');

            const considerations = car.considerations.map(item => `

                <li class="flex gap-3">

                    <span class="text-slate-400 font-black text-base leading-5">−</span>

                    <span>${item}</span>

                </li>

            `).join('');

            const idealFor = car.idealFor.map(item => `

                <span class="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-full text-[11px] font-bold">
                    ${item}
                </span>

            `).join('');

            // País de origen histórico · grupo o fabricante actual.
            const brandLabels = {
                'Leapmotor': 'China · Leapmotor (alianza con Stellantis)',
                'Citroën': 'Francia · Stellantis',
                'Renault': 'Francia · Renault Group',
                'Hyundai': 'Corea del Sur · Hyundai Motor Group',
                'BYD': 'China · BYD',
                'Kia': 'Corea del Sur · Hyundai Motor Group',
                'Škoda': 'República Checa · Grupo Volkswagen (Alemania)',
                'Volvo': 'Suecia · Grupo Geely (China)',
                'Tesla': 'Estados Unidos · Tesla',
                'XPENG': 'China · XPENG',
                'Peugeot': 'Francia · Stellantis',
                'Fiat': 'Italia · Stellantis',
                'Nissan': 'Japón · Nissan',
                'Opel': 'Alemania · Stellantis',
                'Volkswagen': 'Alemania · Grupo Volkswagen',
                'Dacia': 'Rumanía · Renault Group (Francia)'
            };

            const brandInfoHtml = car.brandInfo ? `

                <section class="border-t border-slate-200 pt-8">

                    <div class="border border-slate-200 rounded-2xl p-5 sm:p-6 bg-white">

                        <div class="flex flex-col sm:flex-row sm:items-center gap-5">

                            <!-- LOGO -->

                            <div
                                class="w-full sm:w-40 ${car.brand === 'Peugeot' ? 'h-24 p-2 overflow-hidden' : 'h-20 p-4'} rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0">

                                ${car.brand === 'Tesla' && car.model === 'Model 3' ? '<a href="#" onclick="event.preventDefault(); openCarModal(9);" aria-label="Ver Tesla Model Y" class="flex w-full h-full items-center justify-center">' : ''}
                                ${car.brandInfo.logo ? `<img src="${car.brandInfo.logo}"
                                    alt="Logo ${car.brand.toLocaleUpperCase('es-ES')}"
                                    class="${car.brand === 'Peugeot' ? 'w-28 h-28 max-w-none max-h-none shrink-0' : car.brand === 'Kia' ? 'max-w-full max-h-full scale-[1.15]' : car.brand === 'CUPRA' ? 'max-w-full max-h-full scale-[1.2]' : 'max-w-full max-h-full'} object-contain">` : `<span class="text-xl font-extrabold text-slate-700">${car.brand.toLocaleUpperCase('es-ES')}</span>`}
                                ${car.brand === 'Tesla' && car.model === 'Model 3' ? '</a>' : ''}

                            </div>

                            <!-- INFO -->

                            <div class="flex-grow">

                                <span class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                                    La marca
                                </span>

                                <div class="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                    <h3 class="text-xl font-black">${car.brand.toLocaleUpperCase('es-ES')}</h3>
                                    <span class="text-xs sm:text-sm font-medium text-slate-500">${brandLabels[car.brand] || car.brandInfo.group || ''}</span>
                                </div>

                                <p class="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                                    ${car.brandInfo.note || ''}
                                </p>

                            </div>

                        </div>

                    </div>

                </section>

            ` : '';

            const modal = document.getElementById('modal-content');

            modal.innerHTML = `

                <!-- HERO CAR -->

                <section class="relative detail-hero">

                    <div class="h-[285px] sm:h-[355px] detail-hero-image">

                        <img src="${car.images[0]}"
                            alt="${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}"
                            class="w-full h-full object-cover">

                    </div>



                    ${car.discontinued ? `<span class="absolute top-5 left-5 z-10 rounded-md bg-red-700/95 px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg">Descatalogado</span>` : ""}

                    <button onclick="closeCarModal()"
                        aria-label="Cerrar ficha" class="detail-close absolute top-5 right-5 w-11 h-11 bg-black/50 hover:bg-black/80 backdrop-blur text-white rounded-full">

                        <i class="fa-solid fa-xmark"></i>

                    </button>

                    <div class="detail-identity p-6 sm:p-8">

                        <span class="bg-blue-600 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase">
                            ${car.type}
                        </span>

                        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-3">

                            <div>

                                <div class="text-sm text-slate-300 font-semibold">
                                    ${car.brand.toLocaleUpperCase('es-ES')}
                                </div>

                                <h2 class="text-4xl sm:text-5xl font-black">
                                    ${car.model.toLocaleUpperCase('es-ES')}
                                </h2>
                                ${car.launchYear ? `<p class="detail-launch">${car.upcoming ? 'Próximamente ·' : 'Lanzamiento ·'} ${car.launchYear}</p>` : ''}

                            </div>

                            <div class="sm:text-right">

                                <div class="text-xs text-slate-300">
                                    Precio gama
                                </div>

                                <div class="text-2xl sm:text-3xl font-black">
                                    ${car.priceText}
                                </div>

                                <div class="text-xs text-slate-300 mt-1">
                                    IVA incluido · Sin ayudas públicas
                                </div>
                                <button type="button" class="detail-compare detail-compare-top" onclick="toggleDetailCompare(${car.id},this,event)" aria-pressed="${compareCars.has(car.id)}"><i class="fa-solid ${compareCars.has(car.id) ? 'fa-check' : 'fa-code-compare'}" aria-hidden="true"></i> ${compareCars.has(car.id) ? 'Añadido al comparador' : 'Añadir al comparador'}</button>

                            </div>

                        </div>

                    </div>

                </section>

                <nav class="detail-jump-menu" aria-label="Navegar por la ficha">
                    <button type="button" onclick="jumpDetailSection('detail-versions')"><i class="fa-solid fa-list" aria-hidden="true"></i> Versiones</button>
                    <button type="button" onclick="jumpDetailSection('detail-specs')"><i class="fa-solid fa-gauge-high" aria-hidden="true"></i> Datos técnicos</button>
                    <button type="button" onclick="jumpDetailSection('detail-gallery')"><i class="fa-solid fa-images" aria-hidden="true"></i> Galería</button>
                    <button type="button" onclick="jumpDetailSection('detail-warranty')"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> Garantía</button>
                </nav>
                <div class="p-5 sm:p-8 space-y-12">

                    <!-- MAIN DATA -->

                    <section>

                        <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">

                            <div class="detail-range-stat col-span-2 lg:col-span-1 bg-blue-600 text-white rounded-2xl p-5">

                                <i class="fa-solid fa-road opacity-70"></i>

                                <div class="text-2xl font-black mt-2">
                                    ${car.rangeText}
                                </div>

                                <div class="text-xs opacity-80">
                                    ${car.rangeText.includes('WMTC') ? 'Autonomía WMTC' : 'Autonomía WLTP'}
                                </div>

                            </div>

                            <div class="bg-slate-50 rounded-2xl p-5">

                                <i class="fa-solid fa-battery-full text-blue-600"></i>

                                <div class="text-xl font-black mt-2">
                                    ${car.batteryText}
                                </div>

                                <div class="flex items-center gap-2 mt-1">

                                    <div class="text-xs text-slate-400">
                                        Batería
                                    </div>

                                    ${car.batteryType ? `
                                        <span
                                            class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[9px] font-extrabold uppercase tracking-wider">
                                            ${car.batteryType}
                                        </span>
                                    ` : ''}

                                </div>

                            </div>

                            <div class="bg-slate-50 rounded-2xl p-5">

                                <i class="fa-solid fa-bolt text-blue-600"></i>

                                <div class="text-lg font-black mt-2">
                                    ${car.powerText}
                                </div>

                                <div class="text-xs text-slate-400">
                                    Potencia
                                </div>

                            </div>

                            <div class="bg-slate-50 rounded-2xl p-5">

                                <i class="fa-solid fa-suitcase text-blue-600"></i>

                                <div class="text-xl font-black mt-2">
                                    ${formatCargoVolume(car.cargoVolumeLitres) || (car.trunk != null && Number.isFinite(Number(car.trunk)) && car.frunkText && /\d/.test(car.frunkText) && !/^(no|sin|no disponible|pendiente)/i.test(car.frunkText.trim())
    ? `${car.trunk} + ${car.frunkText}`
    : (car.trunk == null || !Number.isFinite(Number(car.trunk)) ? 'Pendiente de confirmar' : `${car.trunk} L`))}
                                </div>

                                <div class="text-xs text-slate-400">
                                    ${car.cargoVolumeLitres ? 'Volumen de carga' : 'Maletero'}
                                </div>

                            </div>

                            <div class="bg-slate-50 rounded-2xl p-5">

                                <i class="fa-solid fa-user-group text-blue-600"></i>

                                <div class="text-xl font-black mt-2">
                                    ${car.seats}
                                </div>

                                <div class="text-xs text-slate-400">
                                    Plazas
                                </div>

                            </div>

                        </div>

                    </section>

                    <!-- QUICK INTRO -->

                    <section>

                        <div class="flex items-center gap-2 mb-4">

                            <div class="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                <i class="fa-solid fa-stopwatch"></i>
                            </div>

                            <h3 class="text-xl font-black">
                                El ${car.model.toLocaleUpperCase('es-ES')} en 30 segundos
                            </h3>

                        </div>

                        <p class="text-slate-600 leading-relaxed max-w-4xl">
                            ${car.description}
                        </p>

                        ${sharedVehicleBaseNote(car.id)}

                        <div class="flex flex-wrap gap-2 mt-5">
                            ${idealFor}
                        </div>

                    </section>

                    <!-- VERSIONS -->

                    <section id="detail-versions" class="detail-jump-target">

                        <div class="mb-5">

                            <span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">
                                Gama
                            </span>

                            <h3 class="text-2xl font-black mt-1">
                                Versiones disponibles
                            </h3>

                            <p class="text-sm text-slate-500 mt-1">
                                Elige batería, autonomía y potencia según el uso que necesites.
                            </p>

                        </div>

                        <div class="grid md:grid-cols-2 gap-4">
                            ${trimsHtml || '<p>Versiones por confirmar.</p>'}
                        </div>

                    </section>

                    <!-- PUBLICIDAD -->
                    <section>
                        ${renderAdSenseSlot('vehicle-detail')}
                    </section>

                    <!-- TECH -->

                    <section id="detail-specs" class="detail-jump-target">

                        <div class="mb-5">

                            <span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">
                                Ficha técnica
                            </span>

                            <h3 class="text-2xl font-black mt-1">
                                Datos principales
                            </h3>

                        </div>

                        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">

                            <div class="border border-slate-200 rounded-2xl p-5">

                                <i class="fa-solid fa-ruler-combined text-blue-600 mb-3"></i>

                                <span class="text-xs text-slate-400 block">
                                    Dimensiones
                                </span>

                                <div class="font-bold mt-1">
                                    ${car.dimensions}
                                </div>

                            </div>

                            <div class="border border-slate-200 rounded-2xl p-5">

                                <i class="fa-solid fa-bolt-lightning text-blue-600 mb-3"></i>

                                <span class="text-xs text-slate-400 block">
                                    Carga rápida
                                </span>

                                <div class="font-bold mt-1">
                                    ${car.charging}
                                </div>

                            </div>

                            <div class="border border-slate-200 rounded-2xl p-5">

                                <i class="fa-solid fa-gauge-high text-blue-600 mb-3"></i>

                                <span class="text-xs text-slate-400 block">
                                    0-100 km/h
                                </span>

                                <div class="font-bold mt-1">
                                    ${car.acceleration}
                                </div>

                            </div>

                        </div>

                    </section>

                    <!-- WARRANTY -->
                    <section id="detail-warranty" class="detail-jump-target">
                        <div class="mb-5"><span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">Cobertura del fabricante</span><h3 class="text-2xl font-black mt-1">Garantía</h3></div>
                        <div class="grid sm:grid-cols-2 gap-3">
                            <div class="border border-slate-200 rounded-2xl p-5"><i class="fa-solid fa-shield-halved text-blue-600 mb-3"></i><span class="text-xs text-slate-400 block">Vehículo</span><div class="font-bold mt-1">${car.warranty?.vehicle || 'Pendiente de verificar'}</div></div>
                            <div class="border border-slate-200 rounded-2xl p-5"><i class="fa-solid fa-battery-full text-blue-600 mb-3"></i><span class="text-xs text-slate-400 block">Batería</span><div class="font-bold mt-1">${car.warranty?.battery || 'Pendiente de verificar'}</div><div class="text-xs text-slate-500 mt-2">Capacidad mínima: ${car.warranty?.capacity || 'No especificada'}</div></div>
                        </div>
                        ${car.warranty?.source ? `<a class="text-xs text-blue-600 hover:underline inline-block mt-3" href="${car.warranty.source}" target="_blank" rel="noopener noreferrer">Consultar condiciones oficiales de garantía ↗</a>` : ''}
                    </section>

                    <!-- COLORS -->

                    <section>

                        <div class="mb-5">

                            <span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">
                                Personalización
                            </span>

                            <h3 class="text-2xl font-black mt-1">
                                ${car.colorPaletteStatus === 'observed' ? 'Colores mostrados' : car.colorPaletteStatus === 'reference' ? 'Colores de referencia' : 'Colores disponibles'}
                            </h3>

                        </div>

                        <div class="flex flex-wrap gap-x-6 gap-y-4">
                            ${colorsHtml || '<p>Colores por confirmar.</p>'}
                        </div>

                    </section>

                    <!-- GALLERY -->

                    <section id="detail-gallery" class="detail-jump-target">

                        <div class="mb-5">

                            <span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">
                                Imágenes
                            </span>

                            <h3 class="text-2xl font-black mt-1">
                                Galería
                            </h3>

                        </div>

                        ${car.galleryNote ? `<p class="text-sm text-slate-500 mb-4">${car.galleryNote}</p>` : ''}
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                            ${car.photoPending ? '<p>Fotos oficiales pendientes.</p>' : galleryHtml}
                        </div>

                    </section>

                    <!-- VIDEOS -->

                    ${videosHtml ? `

                    <section>

                        <div class="mb-5">

                            <span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">
                                Vídeos
                            </span>

                            <h3 class="text-2xl font-black mt-1">
                                Vídeos del ${car.model.toLocaleUpperCase('es-ES')}
                            </h3>

                            <p class="text-sm text-slate-500 mt-1">
                                Pruebas, análisis y contenido en vídeo sobre este modelo.
                            </p>

                        </div>

                        <div class="grid md:grid-cols-2 gap-4">
                            ${videosHtml}
                        </div>

                    </section>

                    ` : ''}

                    <!-- CONCLUSION -->

                    <section class="border-t border-slate-200 pt-10">

                        <div class="mb-7">

                            <span class="text-blue-600 text-xs font-extrabold uppercase tracking-wider">
                                Conclusión electricos.eu
                            </span>

                            <h3 class="text-2xl sm:text-3xl font-black mt-1">
                                Nuestra conclusión
                            </h3>

                        </div>

                        <div class="grid md:grid-cols-2 border border-slate-200 rounded-3xl overflow-hidden bg-white">

                            <div class="p-6 sm:p-8 md:border-r border-slate-200">

                                <div class="flex items-center gap-3 mb-5">

                                    <div
                                        class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

                                        <i class="fa-solid fa-plus"></i>

                                    </div>

                                    <h4 class="font-black text-lg">
                                        Lo mejor
                                    </h4>

                                </div>

                                <ul class="space-y-4 text-sm text-slate-700">
                                    ${positives || '<li>Datos pendientes de revisión.</li>'}
                                </ul>

                            </div>

                            <div class="p-6 sm:p-8 border-t md:border-t-0 border-slate-200">

                                <div class="flex items-center gap-3 mb-5">

                                    <div
                                        class="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">

                                        <i class="fa-solid fa-minus"></i>

                                    </div>

                                    <h4 class="font-black text-lg">
                                        A tener en cuenta
                                    </h4>

                                </div>

                                <ul class="space-y-4 text-sm text-slate-700">
                                    ${considerations || '<li>Datos pendientes de revisión.</li>'}
                                </ul>

                            </div>

                        </div>

                    </section>

                    <!-- BRAND / AUTOMOTIVE GROUP -->

                    ${brandInfoHtml}

                    ${window.renderModelSaleLinks ? window.renderModelSaleLinks(car.id) : ''}

                    <section>
                        <button type="button" class="detail-compare" onclick="toggleDetailCompare(${car.id},this,event)" aria-pressed="${compareCars.has(car.id)}"><i class="fa-solid ${compareCars.has(car.id) ? 'fa-check' : 'fa-code-compare'}" aria-hidden="true"></i> ${compareCars.has(car.id) ? 'Añadido al comparador' : 'Añadir al comparador'}</button>
                    </section>
                    <!-- DATA -->

                    <section class="border-t border-slate-200 pt-7">

                        <div class="flex flex-col sm:flex-row justify-between gap-5">

                            <div>

                                ${car.dataStatus?.checkedAt ? `<p class="text-xs text-slate-500">Última comprobación: ${car.dataStatus.checkedAt}</p>` : ''}
                                ${carFooterNote(car) ? `<p class="text-xs text-slate-500 mt-1">${carFooterNote(car)}</p>` : ''}
                                ${Array.isArray(car.photoCredits) && car.photoCredits.length ? '<p class="text-xs text-slate-500 mt-2"><a class="underline" href="/creditos-fotograficos/">Créditos de imágenes</a></p>' : ''}

                            </div>

                            <a href="${car.brandUrl}"
                                target="_blank"
                                rel="noopener"
                                class="h-fit border border-slate-300 hover:border-blue-600 hover:text-blue-600 px-4 py-2.5 rounded-xl text-xs font-bold transition">

                                Web oficial

                                <i class="fa-solid fa-arrow-up-right-from-square ml-1"></i>

                            </a>

                        </div>

                    </section>

                </div>

            `;

            setTimeout(() => activateAdSenseSlots(modal), 0);

            document.getElementById('car-modal').classList.remove('hidden');

            document.body.style.overflow = 'hidden';
        }

        function closeCarModal() {
            if (!document.getElementById('photo-lightbox').classList.contains('hidden')) { closeLightbox(); return; }

            document.getElementById('car-modal').classList.add('hidden');

            document.body.style.overflow = '';
            const returnTo = new URLSearchParams(window.location.search).get('returnTo');
            // Only navigate back to Mercado when this particular ficha was opened from Mercado.
            // A saved session value can be stale and must never hijack comparator fichas.
            const destination = returnTo && returnTo.startsWith('/mercado-electrico/') && !returnTo.startsWith('//') ? returnTo : null;
            if (destination && new URLSearchParams(window.location.search).has('car')) {
                sessionStorage.removeItem('marketReturn');
                window.location.replace(destination);
                return;
            }
            // Remove stale deep-link parameters after closing a local comparator ficha.
            if (window.location.search && (new URLSearchParams(window.location.search).has('car') || new URLSearchParams(window.location.search).has('returnTo'))) {
                const clean = new URL(window.location.href);
                clean.searchParams.delete('car');
                clean.searchParams.delete('returnTo');
                window.history.replaceState(null, '', clean.pathname + clean.search + clean.hash);
            }
        }

        // Galería a pantalla completa; conserva el scroll de la ficha abierta.
        let lightboxCar = null;
        let lightboxIndex = 0;
        let lightboxZoomed = false;
        let lightboxTouchStart = null;

        function openLightbox(carId, index) {
            const car = carsData.find(c => c.id === carId);
            if (!car || !car.images || !car.images.length) return;
            lightboxCar = car;
            lightboxIndex = index;
            document.getElementById('photo-lightbox').classList.remove('hidden');
            renderLightbox();
        }

        function renderLightbox() {
            if (!lightboxCar) return;
            lightboxZoomed = false;
            const img = document.getElementById('lightbox-image');
            img.style.transform = 'scale(1)';
            img.style.transformOrigin = 'center center';
            img.src = lightboxCar.images[lightboxIndex];
            img.alt = `${lightboxCar.brand.toLocaleUpperCase('es-ES')} ${lightboxCar.model.toLocaleUpperCase('es-ES')}, foto ${lightboxIndex + 1}`;
            document.getElementById('lightbox-title').textContent = `${lightboxCar.brand.toLocaleUpperCase('es-ES')} ${lightboxCar.model.toLocaleUpperCase('es-ES')}`;
            document.getElementById('lightbox-count').textContent = `${lightboxIndex + 1} / ${lightboxCar.images.length}`;
            document.getElementById('lightbox-zoom').innerHTML = '<i class="fa-solid fa-magnifying-glass-plus"></i> Zoom';
        }

        function moveLightbox(direction) {
            if (!lightboxCar) return;
            lightboxIndex = (lightboxIndex + direction + lightboxCar.images.length) % lightboxCar.images.length;
            renderLightbox();
        }

        function toggleLightboxZoom(event) {
            if (!lightboxCar) return;
            if (event) event.stopPropagation();
            lightboxZoomed = !lightboxZoomed;
            const img = document.getElementById('lightbox-image');
            if (lightboxZoomed && event && event.clientX != null) {
                const rect = img.getBoundingClientRect();
                const x = Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100));
                const y = Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100));
                img.style.transformOrigin = `${x}% ${y}%`;
            }
            img.style.transform = lightboxZoomed ? 'scale(2)' : 'scale(1)';
            document.getElementById('lightbox-zoom').innerHTML = lightboxZoomed
                ? '<i class="fa-solid fa-magnifying-glass-minus"></i> Reducir'
                : '<i class="fa-solid fa-magnifying-glass-plus"></i> Zoom';
        }

        function closeLightbox() {
            document.getElementById('photo-lightbox').classList.add('hidden');
            lightboxCar = null;
            lightboxZoomed = false;
        }

        document.getElementById('lightbox-stage').addEventListener('touchstart', event => {
            if (event.touches.length === 1) lightboxTouchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }, { passive: true });
        document.getElementById('lightbox-stage').addEventListener('touchend', event => {
            if (!lightboxTouchStart || !lightboxCar || lightboxZoomed || !event.changedTouches.length) return;
            const dx = event.changedTouches[0].clientX - lightboxTouchStart.x;
            const dy = event.changedTouches[0].clientY - lightboxTouchStart.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) moveLightbox(dx < 0 ? 1 : -1);
            lightboxTouchStart = null;
        }, { passive: true });

        function resetFilters(runFilter = true) {

            document.getElementById('hero-search').value = '';
            delete document.body.dataset.selectedBrand;

            document.getElementById('body-filter').value = '';
            const categoryFilter = document.getElementById('catalogue-category');
            const statusFilter = document.getElementById('catalogue-status');
            if (categoryFilter) categoryFilter.value = '';
            if (statusFilter) statusFilter.value = '';

            document.getElementById('seats-filter').value = '';
            document.getElementById('trunk-filter').value = '0';

            document.getElementById('range-filter').value = 0;

            document.getElementById('price-filter').value = 90000;

            document.getElementById('sort-filter').value = 'random';

            clearQuickFilterState();

            if (runFilter) filterCars();
        }

        // Se mezcla una sola vez por carga de página. Los filtros conservan el orden.
        const randomCarOrder = new Map();
        const shuffledCarIds = carsData.map(car => car.id);
        for (let i = shuffledCarIds.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledCarIds[i], shuffledCarIds[j]] = [shuffledCarIds[j], shuffledCarIds[i]];
        }
        shuffledCarIds.forEach((id, index) => randomCarOrder.set(id, index));

        function normalizeCarSearch(value) {
            return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-ES').trim();
        }

        function carBodyCategories(type) {
            const value = normalizeCarSearch(type);
            if (/suv|crossover/.test(value)) return ['suv'];
            if (/sedan|berlina/.test(value)) return ['berlina'];
            if (/furgoneta|monovolumen/.test(value)) return ['furgoneta'];
            return [...(/utilitario|urbano/.test(value) ? ['utilitario'] : []), ...(/compacto/.test(value) ? ['compacto'] : [])];
        }

        function carMatchesSearch(car, query) {
            const aliases = {
                utilitari: 'utilitario', utilitaris: 'utilitario', utilitarios: 'utilitario', utilitaria: 'utilitario',
                urbans: 'utilitario', urbano: 'utilitario', urbanos: 'utilitario', urba: 'utilitario',
                compact: 'compacto', compactes: 'compacto', compactos: 'compacto',
                suvs: 'suv', crossover: 'suv', crossovers: 'suv',
                sedan: 'berlina', sedans: 'berlina', berline: 'berlina', berlinas: 'berlina', berlines: 'berlina',
                furgonetes: 'furgoneta', furgonetas: 'furgoneta', monovolumen: 'furgoneta', monovolumenes: 'furgoneta', monovolum: 'furgoneta', monovolums: 'furgoneta'
            };
            const name = normalizeCarSearch(`${car.brand.toLocaleUpperCase('es-ES')} ${car.model.toLocaleUpperCase('es-ES')}`);
            const categories = carBodyCategories(car.type);
            return normalizeCarSearch(query).split(/\s+/).filter(Boolean).every(token => {
                const category = aliases[token] || (['utilitario', 'compacto', 'suv', 'berlina', 'furgoneta'].includes(token) ? token : null);
                return category ? categories.includes(category) : `${name} ${normalizeCarSearch(car.type)}`.includes(token);
            });
        }

        function catalogueCategory(car) {
            return /furgoneta|pick.?up|comercial/.test(normalizeCarSearch(car.type)) || car.cargoVolumeLitres ? 'commercial' : 'passenger';
        }

        function catalogueStatus(car) {
            if (car.discontinued) return 'discontinued';
            if (car.upcoming || car.priceMin == null) return 'upcoming';
            return 'current';
        }

        function filterCars() {
            updateFilterState();

            const search =
                normalizeCarSearch(document.getElementById('hero-search').value);

            const body =
                document.getElementById('body-filter').value;

            const seats =
                document.getElementById('seats-filter').value;

            const range =
                parseInt(document.getElementById('range-filter').value);

            const price =
                parseInt(document.getElementById('price-filter').value);

            document.getElementById('range-val').innerText =
                range ? `${range} km` : '0 km';

            document.getElementById('price-val').innerText =
                price < 90000
                    ? formatPrice(price)
                    : 'Sin límite';

            const minTrunk = Number(document.getElementById('trunk-filter').value);
            const category = document.getElementById('catalogue-category')?.value || '';
            const status = document.getElementById('catalogue-status')?.value || '';
            const rankingMetric = document.body.dataset.catalogueView === 'ranking' ? document.getElementById('ranking-metric').value : null;
            const filtered = carsData.filter(car => {
                if (category && catalogueCategory(car) !== category) return false;
                if (status && catalogueStatus(car) !== status) return false;
                if (!Array.isArray(car.images) || !car.images.length) return false;
                if (document.body.dataset.catalogueView === 'ranking' && (car.upcoming || car.underReview)) return false;
                if (rankingMetric === 'accelerationAsc' && bestAcceleration(car) == null) return false;
                if (rankingMetric === 'chargingDesc' && maxDcChargingKw(car) == null) return false;

                const selectedBrand = document.body.dataset.selectedBrand;
                const brandMatch = !selectedBrand || normalizeCarSearch(car.brand) === selectedBrand;
                const searchMatch = brandMatch && carMatchesSearch(car, search);

                const bodyMatch =
                    !body || carBodyCategories(car.type).includes(body);

                const seatsMatch =
                    !seats || Math.max(...(String(car.seats).match(/\d+/g) || []).map(Number)) >= Number(seats);

                const rangeMatch =
                    range === 0 || (car.maxRangeVal != null && car.maxRangeVal >= range);

                const carPrice = car.priceMin ?? car.estimatedPrice;
                const priceMatch = price >= 90000 || (carPrice != null && carPrice <= price);

                return searchMatch &&
                    bodyMatch &&
                    seatsMatch &&
                    rangeMatch &&
                    priceMatch && Number(car.trunk) >= minTrunk;
            });

            const sort = document.body.dataset.catalogueView === 'ranking' ? document.getElementById('ranking-metric').value : document.getElementById('sort-filter').value;

            filtered.sort((a, b) => {

                if (sort === 'random')
                    return randomCarOrder.get(a.id) - randomCarOrder.get(b.id);

                if (sort === 'rangeDesc')
                    return (b.maxRangeVal ?? -1) - (a.maxRangeVal ?? -1);

                if (sort === 'trunkDesc')
                    return (b.trunk ?? -1) - (a.trunk ?? -1);

                if (sort === 'powerDesc')
                    return (maxPowerCv(b) ?? -1) - (maxPowerCv(a) ?? -1);

                if (sort === 'accelerationAsc')
                    return (bestAcceleration(a) ?? Infinity) - (bestAcceleration(b) ?? Infinity);

                if (sort === 'chargingDesc')
                    return (maxDcChargingKw(b) ?? -1) - (maxDcChargingKw(a) ?? -1);

                if (sort === 'brandAsc')
                    return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, 'es');

                return (a.priceMin ?? a.estimatedPrice ?? Infinity) - (b.priceMin ?? b.estimatedPrice ?? Infinity);
            });

            renderCars(filtered);
        }

        document.addEventListener('keydown', event => {

            if (event.key === 'Escape') {
                if (!document.getElementById('photo-lightbox').classList.contains('hidden')) { closeLightbox(); return; }
                if (!document.getElementById('compare-modal').classList.contains('hidden')) closeCompareModal();
                else closeCarModal();
            }

        });

        document.addEventListener('keydown', event => {
            if (document.getElementById('photo-lightbox').classList.contains('hidden')) return;
            if (event.key === 'ArrowRight') moveLightbox(1);
            if (event.key === 'ArrowLeft') moveLightbox(-1);
        });

        document.addEventListener('DOMContentLoaded', () => {

            const params = new URLSearchParams(window.location.search);
            const brandParam = params.get('marca');
            const queryParam = params.get('q');
            const searchInput = document.getElementById('hero-search');
            if (queryParam && searchInput) searchInput.value = queryParam.trim().slice(0,160);
            if (brandParam && searchInput) {
                const requested = normalizeCarSearch(brandParam);
                const matchingBrand = carsData.find(car => normalizeCarSearch(car.brand) === requested);
                if (matchingBrand) {
                    searchInput.value = matchingBrand.brand;
                    document.body.dataset.selectedBrand = requested;
                    if (document.body.dataset.catalogueView === 'ranking') setCatalogueView('catalogue');
                }
            }
            if (document.body.dataset.initialView === 'ranking') {
                setCatalogueView('ranking');
            }
            filterCars();
            renderCompareBar();
            const linkedCarId = new URLSearchParams(window.location.search).get('car');
            if (linkedCarId && /^[0-9]+$/.test(linkedCarId) && carsData.some(car => car.id === Number(linkedCarId))) {
                openCarModal(Number(linkedCarId));
            }

        });
