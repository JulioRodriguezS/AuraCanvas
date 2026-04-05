/**
 * DecorArte - Lógica de interacciones y calculadora
 * Arquitectura modular Vanilla JavaScript.
 */

const AppStore = (() => {
    // ==========================================
    // 1. CONFIGURACIÓN CENTRAL (Fácil de editar)
    // ==========================================
    const PRICING = {
        cuadros: {
            base: 450.00,       // Costo base de materiales
            shipping: 150.00,   // Costo de envío
            profitMargin: 1.8   // Multiplicador para precio sugerido (ej. base * 1.8 + envío)
        },
        playeras: {
            base: 180.00,
            shipping: 100.00,
            profitMargin: 2.0
        }
    };

    const SIZES_CUADROS = {
        vertical: [
            { id: "64x94", label: "64 cm base x 94 cm altura", multiplier: 1.0 }
            // Para el futuro, puedes agregar más tamaños aquí, ej:
            // { id: "70x100", label: "70 cm base x 100 cm altura", multiplier: 1.25 }
        ],
        horizontal: [
            { id: "94x64", label: "94 cm base x 64 cm altura", multiplier: 1.0 }
        ]
    };

    // Imágenes de muestra (Uso Unsplash por elegancia y placeholders)
    const IMAGES = [
        "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", // Arte abstracto moderno
        "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", // Arte minimalista
        "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", // Hojas oscuras / sobrio
        "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"  // Montañas
    ];


    // ==========================================
    // 2. ESTADO GLOBAL
    // ==========================================
    let state = {
        activeTab: 'cuadros', // 'cuadros' | 'playeras'
        selectedImage: IMAGES[0],
        cuadro: {
            orientation: 'vertical',
            sizeId: '64x94',
            sizeMultiplier: 1.0
        },
        playera: {
            sizeId: 'CH'
        }
    };


    // ==========================================
    // 3. REFERENCIAS DOM
    // ==========================================
    const DOM = {
        tabs: document.querySelectorAll('.nav-tab'),
        configs: {
            cuadros: document.getElementById('configCuadros'),
            playeras: document.getElementById('configPlayeras')
        },
        mockups: {
            cuadroContainer: document.getElementById('mockupCuadro'),
            playeraContainer: document.getElementById('mockupPlayera'),
            cuadroWrapper: document.getElementById('cuadroWrapper'),
            cuadroImg: document.getElementById('cuadroImage'),
            playeraImg: document.getElementById('playeraDesign')
        },
        gallery: document.getElementById('imageGallery'),
        upload: document.getElementById('customUpload'),
        inputs: {
            orientationBtn: document.querySelectorAll('[data-orientation]'),
            sizeSelectCuadro: document.getElementById('sizeSelectCuadro'),
            sizeBtnPlayera: document.querySelectorAll('[data-size]')
        },
        calc: {
            product: document.getElementById('calcProduct'),
            detailLabel: document.getElementById('calcDetailLabel'),
            detail: document.getElementById('calcDetail'),
            base: document.getElementById('calcBase'),
            shipping: document.getElementById('calcShipping'),
            total: document.getElementById('calcTotal')
        }
    };


    // ==========================================
    // 4. FUNCIONES DE ACTUALIZACIÓN (RENDER)
    // ==========================================

    // Formatea números a moneda MXN/USD
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency', currency: 'MXN'
        }).format(amount);
    };

    // Actualiza la galería lateral
    const renderGallery = () => {
        DOM.gallery.innerHTML = '';
        IMAGES.forEach((src, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = `thumb-wrapper ${src === state.selectedImage ? 'selected' : ''}`;

            const img = document.createElement('img');
            img.src = src;
            img.alt = `Diseño de muestra ${index + 1}`;

            wrapper.appendChild(img);
            wrapper.addEventListener('click', () => {
                state.selectedImage = src;
                renderGallery(); // Refrescar clase 'selected'
                updateMockups(); // Actualizar mockup central
            });
            DOM.gallery.appendChild(wrapper);
        });
    };

    // Actualiza el Select de Tamaños según la orientación del cuadro
    const renderCuadroSizes = () => {
        DOM.inputs.sizeSelectCuadro.innerHTML = '';
        const options = SIZES_CUADROS[state.cuadro.orientation];

        options.forEach(opt => {
            const optionEl = document.createElement('option');
            optionEl.value = opt.id;
            optionEl.textContent = opt.label;
            // Guardar múltiplo como data attribute para fácil cálculo
            optionEl.dataset.multiplier = opt.multiplier;

            // Si el estado actual cuadra, seleccionarlo. Si no reseteamos al primero
            if (opt.id === state.cuadro.sizeId) {
                optionEl.selected = true;
            }
            DOM.inputs.sizeSelectCuadro.appendChild(optionEl);
        });

        // Asegurar que el estado coincida con lo seleccionado si se cambió de orientación
        const selectedOpt = DOM.inputs.sizeSelectCuadro.options[DOM.inputs.sizeSelectCuadro.selectedIndex];
        state.cuadro.sizeId = selectedOpt.value;
        state.cuadro.sizeMultiplier = parseFloat(selectedOpt.dataset.multiplier);
    };

    // Actualiza las imágenes en los mockups centrales
    const updateMockups = () => {
        DOM.mockups.cuadroImg.src = state.selectedImage;
        DOM.mockups.playeraImg.src = state.selectedImage;

        // Ajustar orientación visual del marco del cuadro
        DOM.mockups.cuadroWrapper.className = `mockup-cuadro ${state.cuadro.orientation}`;
    };

    // Cambia entre las vistas Cuadros <--> Playeras
    const toggleView = () => {
        const isCuadro = state.activeTab === 'cuadros';

        // Configs laterales
        DOM.configs.cuadros.classList.toggle('hidden', !isCuadro);
        DOM.configs.playeras.classList.toggle('hidden', isCuadro);

        // Mockups centrales
        DOM.mockups.cuadroContainer.classList.toggle('hidden', !isCuadro);
        DOM.mockups.playeraContainer.classList.toggle('hidden', isCuadro);

        // Toggles botones en nav
        DOM.tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === state.activeTab));

        updateCalculator();
    };

    // Calcula y actualiza la sección de calculadora
    const updateCalculator = () => {
        let baseCost = 0;
        let shippingCost = 0;
        let totalSuggested = 0;

        if (state.activeTab === 'cuadros') {
            const config = PRICING.cuadros;
            baseCost = config.base * state.cuadro.sizeMultiplier;
            shippingCost = config.shipping;
            totalSuggested = (baseCost * config.profitMargin) + shippingCost;

            // Encontrar label del tamaño
            const sizeList = SIZES_CUADROS[state.cuadro.orientation];
            const activeSize = sizeList.find(s => s.id === state.cuadro.sizeId);

            DOM.calc.product.textContent = "Cuadro decorativo";
            DOM.calc.detailLabel.textContent = "Orientación / Tamaño";
            DOM.calc.detail.textContent = `${state.cuadro.orientation === 'vertical' ? 'Vertical' : 'Horizontal'} - ${activeSize ? activeSize.label : ''}`;
        } else {
            const config = PRICING.playeras;
            baseCost = config.base;
            shippingCost = config.shipping;
            totalSuggested = (baseCost * config.profitMargin) + shippingCost;

            DOM.calc.product.textContent = "Playera estampada";
            DOM.calc.detailLabel.textContent = "Talla";
            DOM.calc.detail.textContent = state.playera.sizeId;
        }

        // Render en DOM
        DOM.calc.base.textContent = formatMoney(baseCost);
        DOM.calc.shipping.textContent = formatMoney(shippingCost);
        DOM.calc.total.textContent = formatMoney(totalSuggested);
    };


    // ==========================================
    // 5. EVENT LISTENERS
    // ==========================================
    const bindEvents = () => {
        // Tab principal (Cuadros / Playeras)
        DOM.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                state.activeTab = e.target.dataset.tab;
                toggleView();
            });
        });

        // Subida de imagen local (Caché navegador)
        DOM.upload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                // FileReader convierte el archivo local a Data URL base64 sin enviarlo a servidor
                const reader = new FileReader();
                reader.onload = function (evt) {
                    const localUrl = evt.target.result;
                    // Agrega la imagen al principio de nuestro arreglo en memoria
                    IMAGES.unshift(localUrl);
                    state.selectedImage = localUrl;

                    renderGallery();
                    updateMockups();
                };
                reader.readAsDataURL(file);
            }
        });

        // Toggles Orientación Cuadro
        DOM.inputs.orientationBtn.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Actualiza UI
                DOM.inputs.orientationBtn.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Actualiza estado
                state.cuadro.orientation = btn.dataset.orientation;
                renderCuadroSizes(); // Carga tamaños correspondientes a esta orientación
                updateMockups(); // Cambia forma del marco css
                updateCalculator();
            });
        });

        // Cambio Tamaño Cuadro Select
        DOM.inputs.sizeSelectCuadro.addEventListener('change', (e) => {
            const option = e.target.options[e.target.selectedIndex];
            state.cuadro.sizeId = option.value;
            state.cuadro.sizeMultiplier = parseFloat(option.dataset.multiplier);
            updateCalculator();
        });

        // Toggles Tallas Playeras
        DOM.inputs.sizeBtnPlayera.forEach(btn => {
            btn.addEventListener('click', (e) => {
                DOM.inputs.sizeBtnPlayera.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                state.playera.sizeId = btn.dataset.size;
                updateCalculator();
            });
        });
    };


    // ==========================================
    // 6. INICIALIZADOR
    // ==========================================
    const init = () => {
        renderGallery();
        renderCuadroSizes();
        updateMockups();
        toggleView(); // Dispara la calculadora y vistas base
        bindEvents();
    };

    // Retorna solo lo necesario hacia afuera si se requiriera
    return {
        init
    };
})();

// Levantar aplicación
document.addEventListener('DOMContentLoaded', AppStore.init);
