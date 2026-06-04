/* ==========================================================================
   VANGUARD ATELIER - CLIENT SPA ROUTER & INTERACTIVE MECHANICS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- STATE MANAGEMENT ---
    let cart = [];
    let currentViewMode = 'flat'; // 'flat' or '3d'
    let customSeparation = 50; // default layer separation px
    
    // --- PRODUCT DATABASE ---
    const productsDB = {
        '1': {
            id: '1',
            name: 'Helios Tech Jacket',
            sku: 'H-TECH-01',
            price: 890.00,
            img: 'assets/tech_jacket.png',
            rating: '4.9',
            description: 'Water-repellent technical shell with heavy modular straps, high neck protection, and hidden magnetic hardware. Engineered with double-layered DWR polyester fibers.',
            specs: {
                materials: '100% Recycled Technical Polyester weave with DWR double coat. Custom hardware forged in black zinc alloy.',
                fit: 'Athletic-draped oversized silhouette. Fully adjustable strap system for modular sizing variations.',
                logistics: 'Runs limited release worldwide. Dispatched inside an airtight custom polymer capsule within 48 hours.'
            }
        },
        '2': {
            id: '2',
            name: 'Atelier Knit Sweater',
            sku: 'A-KNIT-02',
            price: 550.00,
            img: 'assets/cream_knit.png',
            rating: '5.0',
            description: 'Avant-garde asymmetrical knit draped sweater crafted in a soft minimalist cream cashmere blend. Knitted in structural ribs with flatlock seam details.',
            specs: {
                materials: '80% Cashmere Wool, 20% Bio-polyester blend. Woven at low speeds for exceptional tensile strength and density.',
                fit: 'Relaxed editorial fit. Asymmetrical shoulder drape with extended sleeves and raw hem details.',
                logistics: 'Atelier special release. Custom-numbered label. Comes with branded cotton laundry protection bag.'
            }
        },
        '3': {
            id: '3',
            name: 'Orion Neon Runners',
            sku: 'O-RUN-03',
            price: 420.00,
            img: 'assets/neon_sneakers.png',
            rating: '4.8',
            description: 'High-top cyber-infused sneakers featuring structured matte black plates and responsive neon orange cushions. Designed for high impact absorption and visual weight.',
            specs: {
                materials: 'Structured polyurethane TPU outer plates. High-grip vulcanized rubber outsole. Cyber-orange neoprene inner sock.',
                fit: 'True-to-size snug midfoot lockdown. Reinforced ankle cuff protection.',
                logistics: 'Labs prototype drop. Includes authentic owner cryptography registration token card.'
            }
        }
    };

    // --- DOM ELEMENTS (GLOBAL SHELLS) ---
    const siteCanvas = document.getElementById('vanguard-site');
    const viewport = document.getElementById('viewport');
    const spotlight = document.getElementById('spotlight');
    const routerView = document.getElementById('router-view');
    const loader = document.getElementById('atelier-loader');
    const loaderProgressBar = document.getElementById('loader-progress');
    
    // Control Panel Inputs
    const btnFlat = document.getElementById('btn-flat');
    const btn3d = document.getElementById('btn-3d');
    const panel3dControls = document.querySelectorAll('.view-3d-only');
    const presetDefault = document.getElementById('preset-default');
    const presetExploded = document.getElementById('preset-exploded');
    const presetTopdown = document.getElementById('preset-topdown');
    
    const sliderLight = document.getElementById('light-intensity');
    const labelLight = document.getElementById('light-val');
    const sliderGlow = document.getElementById('neon-glow');
    const labelGlow = document.getElementById('glow-val');
    const sliderSep = document.getElementById('layer-separation');
    const labelSep = document.getElementById('sep-val');
    const btnReset = document.getElementById('btn-reset-view');
    
    // Cart Elements
    const btnCartToggle = document.getElementById('btn-cart-toggle');
    const btnCartClose = document.getElementById('btn-cart-close');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalLabel = document.getElementById('cart-total-price');
    const cartBadge = document.querySelector('.cart-count');
    const btnCheckout = document.getElementById('btn-checkout');
    
    // Notification Toast Elements
    const toast = document.getElementById('cart-toast');
    const toastItemName = document.getElementById('toast-item-name');
    let toastTimeout;

    // ==========================================================================
    // 1. CAROUSEL & CART drawer MANAGEMENT
    // ==========================================================================

    function updateCartBadge() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        cartBadge.textContent = totalQty;
        cartBadge.classList.remove('pulse');
        void cartBadge.offsetWidth;
        cartBadge.classList.add('pulse');
    }

    function renderCart() {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-message font-sans">
                    <i class="fa-solid fa-basket-shopping"></i>
                    <p>Atelier bag is currently empty.</p>
                    <span class="subtext">Select an artifact to begin custom configuration.</span>
                </div>
            `;
            cartTotalLabel.textContent = '$0.00';
            btnCheckout.disabled = true;
            btnCheckout.style.opacity = 0.5;
            return;
        }

        btnCheckout.disabled = false;
        btnCheckout.style.opacity = 1;
        cartItemsContainer.innerHTML = '';
        
        let total = 0;
        cart.forEach(item => {
            const itemSubtotal = item.price * item.qty;
            total += itemSubtotal;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item font-sans';
            itemEl.innerHTML = `
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-qty">
                        <button class="cart-qty-btn qty-minus" data-id="${item.id}"><i class="fa-solid fa-minus"></i></button>
                        <span>${item.qty}</span>
                        <button class="cart-qty-btn qty-plus" data-id="${item.id}"><i class="fa-solid fa-plus"></i></button>
                    </div>
                </div>
                <div class="cart-item-price-del">
                    <span class="cart-item-price">$${itemSubtotal.toFixed(2)}</span>
                    <button class="btn-remove-item" data-id="${item.id}" aria-label="Remove item">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartTotalLabel.textContent = `$${total.toFixed(2)}`;
    }

    function addToCart(id, name, price, img) {
        const parsedPrice = parseFloat(price);
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({
                id: id,
                name: name,
                price: parsedPrice,
                img: img,
                qty: 1
            });
        }
        
        updateCartBadge();
        renderCart();
        showToast(name);
    }

    cartItemsContainer.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        const id = target.getAttribute('data-id');
        const item = cart.find(i => i.id === id);
        if (!item) return;

        if (target.classList.contains('qty-plus')) {
            item.qty += 1;
        } else if (target.classList.contains('qty-minus')) {
            if (item.qty > 1) {
                item.qty -= 1;
            } else {
                cart = cart.filter(i => i.id !== id);
            }
        } else if (target.classList.contains('btn-remove-item')) {
            cart = cart.filter(i => i.id !== id);
        }

        updateCartBadge();
        renderCart();
    });

    function toggleCart(open = true) {
        if (open) {
            cartDrawer.classList.add('active');
            cartOverlay.classList.add('active');
        } else {
            cartDrawer.classList.remove('active');
            cartOverlay.classList.remove('active');
        }
    }

    btnCartToggle.addEventListener('click', () => toggleCart(true));
    btnCartClose.addEventListener('click', () => toggleCart(false));
    cartOverlay.addEventListener('click', () => toggleCart(false));

    function showToast(itemName) {
        toastItemName.textContent = itemName;
        toast.classList.remove('hidden');
        clearTimeout(toastTimeout);
        
        toast.style.animation = 'none';
        void toast.offsetHeight;
        toast.style.animation = null;

        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    btnCheckout.addEventListener('click', () => {
        alert("Establishing Ledger Secure Connection...\nTransaction ready for cryptographic confirmation.");
    });

    // ==========================================================================
    // 2. SPA CLIENT-SIDE ROUTER & ANIMATED LOADER
    // ==========================================================================

    // Dynamic Pages HTML Templates
    const templates = {
        home: () => `
            <!-- HERO SECTION -->
            <section class="hero-section">
                <div class="hero-bg-text">
                    <h1 class="giant-title font-syne">VANGUARD</h1>
                </div>
                <div class="hero-content">
                    <div class="hero-editorial-left floating-layer" data-depth="15">
                        <span class="hero-tag font-syne"><span class="orange-indicator"></span> AUTUMN / WINTER 26</span>
                        <h2 class="hero-heading font-serif">Echoes of <br><em>Obsidian</em></h2>
                        <p class="hero-description font-sans">
                            An avant-garde convergence of high-fashion tailoring and modular streetwear. Fabricated for high-performance protection, designed for visual disruption.
                        </p>
                        <div class="hero-cta-container">
                            <a href="#lookbook" class="btn-primary font-syne">DISCOVER LOOKBOOK <i class="fa-solid fa-arrow-right"></i></a>
                        </div>
                    </div>
                    <div class="hero-image-frame floating-layer" data-depth="10">
                        <div class="frame-border-decor"></div>
                        <div class="image-zoom-container">
                            <img src="assets/hero_editorial.png" alt="Vanguard High-Fashion Streetwear Model Editorial" class="hero-img">
                        </div>
                        <div class="frame-tag font-syne">LOOK 04 // NEO-EDITION</div>
                    </div>
                    <div class="hero-specs-card floating-layer" data-depth="35">
                        <div class="card-glass-header">
                            <span class="card-dot neon"></span>
                            <span class="card-dot"></span>
                            <span class="card-dot"></span>
                        </div>
                        <div class="card-body font-sans">
                            <h3>MATERIALS R&D</h3>
                            <ul class="specs-list">
                                <li><span>MEMBRANE:</span> DWR Obsidian Shell</li>
                                <li><span>THERMO:</span> Aerogel Layer 0.4</li>
                                <li><span>HARDWARE:</span> Magnetic Buckles</li>
                            </ul>
                            <div class="specs-status">
                                <span class="pulse-indicator"></span> SYSTEM SECURE // 100% WATERPROOF
                            </div>
                        </div>
                    </div>
                    <div class="floating-badge-card floating-layer" data-depth="25">
                        <div class="badge-icon-box"><i class="fa-solid fa-award"></i></div>
                        <div class="badge-info font-sans">
                            <h4>Premium Atelier</h4>
                            <p>Certified Limited Runway Run</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- PRODUCT GRID SECTION -->
            <section class="grid-section">
                <div class="section-intro">
                    <span class="section-tag font-syne">01 / ARCHIVE CATEGORY</span>
                    <h2 class="section-title font-serif">Selected Artifacts</h2>
                    <div class="section-divider"></div>
                </div>
                <div class="product-asym-grid">
                    <article class="product-card product-card-tall floating-layer" data-depth="12" data-href="#product/1">
                        <div class="product-image-wrapper">
                            <div class="product-card-badge neon-badge">LIMITED</div>
                            <img src="assets/tech_jacket.png" alt="Helios Tech Jacket" class="product-image">
                            <div class="product-image-overlay">
                                <button class="btn-quick-add" data-id="1" data-name="Helios Tech Jacket" data-price="890.00" data-img="assets/tech_jacket.png"><i class="fa-solid fa-plus"></i> QUICK ADD</button>
                            </div>
                        </div>
                        <div class="product-info-wrapper">
                            <div class="product-meta">
                                <span class="product-sku">SKU: H-TECH-01</span>
                                <span class="product-rating"><i class="fa-solid fa-star text-neon"></i> 4.9</span>
                            </div>
                            <h3 class="product-name font-serif">Helios Tech Jacket</h3>
                            <p class="product-details font-sans">Water-repellent technical shell with heavy modular straps, high neck protection, and hidden magnetic hardware.</p>
                            <div class="product-footer">
                                <span class="product-price font-syne">$890.00</span>
                                <button class="btn-add-to-cart font-syne" data-id="1" data-name="Helios Tech Jacket" data-price="890.00" data-img="assets/tech_jacket.png">ADD TO CART <i class="fa-solid fa-chevron-right"></i></button>
                            </div>
                        </div>
                    </article>

                    <article class="product-card product-card-overlap floating-layer" data-depth="15" data-href="#product/2">
                        <div class="product-image-wrapper">
                            <div class="product-card-badge cream-badge">ATELIER</div>
                            <img src="assets/cream_knit.png" alt="Atelier Knit Sweater" class="product-image">
                            <div class="product-image-overlay">
                                <button class="btn-quick-add" data-id="2" data-name="Atelier Knit Sweater" data-price="550.00" data-img="assets/cream_knit.png"><i class="fa-solid fa-plus"></i> QUICK ADD</button>
                            </div>
                        </div>
                        <div class="product-info-wrapper">
                            <div class="product-meta">
                                <span class="product-sku">SKU: A-KNIT-02</span>
                                <span class="product-rating"><i class="fa-solid fa-star text-neon"></i> 5.0</span>
                            </div>
                            <h3 class="product-name font-serif">Atelier Knit Sweater</h3>
                            <p class="product-details font-sans">Avant-garde asymmetrical knit draped sweater crafted in a soft minimalist cream cashmere blend.</p>
                            <div class="product-footer">
                                <span class="product-price font-syne">$550.00</span>
                                <button class="btn-add-to-cart font-syne" data-id="2" data-name="Atelier Knit Sweater" data-price="550.00" data-img="assets/cream_knit.png">ADD TO CART <i class="fa-solid fa-chevron-right"></i></button>
                            </div>
                        </div>
                    </article>

                    <article class="product-card product-card-wide floating-layer" data-depth="8" data-href="#product/3">
                        <div class="product-image-wrapper">
                            <div class="product-card-badge neon-badge">HOT</div>
                            <img src="assets/neon_sneakers.png" alt="Orion Neon Runners" class="product-image">
                            <div class="product-image-overlay">
                                <button class="btn-quick-add" data-id="3" data-name="Orion Neon Runners" data-price="420.00" data-img="assets/neon_sneakers.png"><i class="fa-solid fa-plus"></i> QUICK ADD</button>
                            </div>
                        </div>
                        <div class="product-info-wrapper">
                            <div class="product-meta">
                                <span class="product-sku">SKU: O-RUN-03</span>
                                <span class="product-rating"><i class="fa-solid fa-star text-neon"></i> 4.8</span>
                            </div>
                            <h3 class="product-name font-serif">Orion Neon Runners</h3>
                            <p class="product-details font-sans">High-top cyber-infused sneakers featuring structured matte black plates and responsive neon orange cushions.</p>
                            <div class="product-footer">
                                <span class="product-price font-syne">$420.00</span>
                                <button class="btn-add-to-cart font-syne" data-id="3" data-name="Orion Neon Runners" data-price="420.00" data-img="assets/neon_sneakers.png">ADD TO CART <i class="fa-solid fa-chevron-right"></i></button>
                            </div>
                        </div>
                    </article>
                </div>
            </section>

            <!-- philosophy shortcut -->
            <section class="philosophy-section">
                <div class="philosophy-content">
                    <div class="philosophy-text floating-layer" data-depth="10">
                        <h3 class="font-syne text-neon">VANGUARD LABS</h3>
                        <h2 class="font-serif">Modernity & Customization</h2>
                        <p class="font-sans">Every artifact we release is conceptualized and styled in our Tokyo atelier. We fuse raw industrial structures with ultra-luxe textiles.</p>
                        <div class="labs-grid">
                            <div class="lab-metric">
                                <span class="metric-num font-syne">100%</span>
                                <span class="metric-label">Recycled Synthetics</span>
                            </div>
                            <div class="lab-metric">
                                <span class="metric-num font-syne">0.1g</span>
                                <span class="metric-label">Micro-mesh Weight</span>
                            </div>
                        </div>
                    </div>
                    <div class="philosophy-card floating-layer" data-depth="22">
                        <div class="card-inset-glow"></div>
                        <span class="card-icon"><i class="fa-solid fa-shield-halved"></i></span>
                        <h4 class="font-syne">AUTHENTICITY ASSURED</h4>
                        <p class="font-sans">Each purchase embeds a cryptographic NFC chip inside the collar hem, certifying owner registration on the Vanguard Ledger.</p>
                    </div>
                </div>
            </section>
        `,
        lookbook: () => `
            <div class="lookbook-container">
                <div class="lookbook-hero">
                    <div class="lookbook-gallery-frame floating-layer" data-depth="15">
                        <img src="assets/lookbook_editorial.png" alt="Vanguard Lookbook Runway Model" class="lookbook-main-img">
                        
                        <!-- Interactive Hotspot 1 (Tech Jacket) -->
                        <div class="hotspot" style="top: 48%; left: 55%;">
                            <span class="hotspot-dot"></span>
                            <div class="hotspot-tooltip">
                                <span class="tooltip-tag">Look 04 Item</span>
                                <h4>Helios Tech Jacket</h4>
                                <div class="tooltip-footer">
                                    <span class="tooltip-price">$890.00</span>
                                    <button class="btn-tooltip-action font-syne" data-route="#product/1">VIEW <i class="fa-solid fa-arrow-right"></i></button>
                                </div>
                            </div>
                        </div>

                        <!-- Interactive Hotspot 2 (Neon Sneakers) -->
                        <div class="hotspot" style="top: 86%; left: 45%;">
                            <span class="hotspot-dot"></span>
                            <div class="hotspot-tooltip">
                                <span class="tooltip-tag">Look 04 Item</span>
                                <h4>Orion Neon Runners</h4>
                                <div class="tooltip-footer">
                                    <span class="tooltip-price">$420.00</span>
                                    <button class="btn-tooltip-action font-syne" data-route="#product/3">VIEW <i class="fa-solid fa-arrow-right"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="lookbook-text floating-layer" data-depth="10">
                        <span class="hero-tag font-syne"><span class="orange-indicator"></span> ATELIER LOOKBOOK</span>
                        <h2 class="lookbook-title font-serif">Volume IV / <br><em>Obsidian Lines</em></h2>
                        <p class="font-sans">
                            Captured in industrial spaces under monochrome strobe lighting. Our capsule investigates modular tailoring against cybernetic reflections, accenting human form with raw orange indicators.
                        </p>
                        <p class="font-sans text-neon" style="font-weight: 500; font-size: 11px;">
                            <i class="fa-solid fa-circle-exclamation"></i> HOVER AND SELECT THE GLOWING HOTSPOTS ON THE MODEL GRAPHIC TO SHOP THE Runway DIRECTLY.
                        </p>
                    </div>
                </div>

                <div class="lookbook-grid">
                    <div class="lookbook-panel-wrapper floating-layer" data-depth="8">
                        <div class="lookbook-panel">
                            <img src="assets/hero_editorial.png" alt="Runway detail 1">
                        </div>
                        <div class="lookbook-panel-desc font-sans">
                            <h4>Tokyo Atelier Look 01</h4>
                            <span>Obsidian Tech Shell / Multi-strap config</span>
                        </div>
                    </div>
                    <div class="lookbook-panel-wrapper floating-layer" data-depth="12">
                        <div class="lookbook-panel">
                            <img src="assets/product_tech_detail.png" alt="Runway detail 2">
                        </div>
                        <div class="lookbook-panel-desc font-sans">
                            <h4>Micro Spec close-up</h4>
                            <span>Aerogel insulation layer test / Waterproof weave</span>
                        </div>
                    </div>
                </div>
            </div>
        `,
        labs: () => `
            <div class="labs-container">
                <div class="labs-grid-layout">
                    <!-- Left: Tech visual metrics -->
                    <div class="labs-visual-card floating-layer" data-depth="10">
                        <div class="labs-macro-img-container">
                            <img src="assets/product_tech_detail.png" alt="Vanguard fabric structure microscopic look">
                            <div class="macro-overlay-badge">R&D WEAVE // X1000 MAGNIFY</div>
                        </div>
                        <div class="labs-visual-details font-sans">
                            <h3 class="font-syne" style="font-size: 14px; margin-bottom: 20px;">FABRIC STRUCTURAL INDEX</h3>
                            <table class="labs-metrics-table">
                                <tr>
                                    <td class="metric-label">Hydrophobic Repellency (DWR)</td>
                                    <td class="metric-val">99.8% <span class="metric-bar-bg"><span class="metric-bar-fill" style="width: 99%;"></span></span></td>
                                </tr>
                                <tr>
                                    <td class="metric-label">Tensile Tear Strength</td>
                                    <td class="metric-val">1200 N/m <span class="metric-bar-bg"><span class="metric-bar-fill" style="width: 85%;"></span></span></td>
                                </tr>
                                <tr>
                                    <td class="metric-label">Thermal Insulation Weight ratio</td>
                                    <td class="metric-val">0.96 <span class="metric-bar-bg"><span class="metric-bar-fill" style="width: 96%;"></span></span></td>
                                </tr>
                                <tr>
                                    <td class="metric-label">NFC Cryptographic Chip Frequency</td>
                                    <td class="metric-val">13.56 MHz <span class="metric-bar-bg"><span class="metric-bar-fill" style="width: 70%;"></span></span></td>
                                </tr>
                            </table>
                        </div>
                    </div>

                    <!-- Right: NFC Scan Card Terminal -->
                    <div class="labs-console-card floating-layer" data-depth="15">
                        <span class="hero-tag font-syne"><span class="orange-indicator"></span> VANGUARD SYSTEMS</span>
                        <h2 class="font-serif" style="font-size: 42px; margin-bottom: 20px;">Ledger Security</h2>
                        <p class="console-intro font-sans">
                            Every garment released features a custom micro-thin NFC chip embedded in the collar seam. This links directly to the Vanguard Cryptographic Ledger, guaranteeing owner authenticity and limited supply index.
                        </p>
                        
                        <div class="nfc-scanner-box font-sans" id="nfc-scanner">
                            <i class="fa-solid fa-nfc-symbol scanner-icon"></i>
                            <h4 id="scanner-status" style="font-size: 14px; margin-bottom: 12px;">NFC SCANNER OFFLINE</h4>
                            <button class="btn-scan" id="btn-nfc-scan">INITIALIZE LEDGER SCAN</button>
                        </div>

                        <div class="console-terminal" id="console-terminal">
                            <div class="terminal-line">&gt; Vanguard verification terminal online. Ready for scan...</div>
                        </div>
                    </div>
                </div>
            </div>
        `,
        product: (id) => {
            const product = productsDB[id];
            if (!product) return `<div class="labs-container"><h2>Product not found</h2></div>`;
            return `
                <div class="product-detail-container">
                    <div class="detail-layout">
                        <!-- Left Image gallery with customizer toggle -->
                        <div class="detail-gallery floating-layer" data-depth="12" id="detail-gallery-container">
                            <img src="${product.img}" alt="${product.name}" class="detail-main-img">
                            
                            <!-- Premium Customizer control overlay card -->
                            <div class="configurator-overlay-card font-sans">
                                <h4>ACCENT CUSTOMIZER</h4>
                                <div class="config-toggle-row">
                                    <span>Orange Neon Weave</span>
                                    <label class="switch-control">
                                        <input type="checkbox" id="toggle-neon-accent">
                                        <span class="switch-slider"></span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Right Info specs & details -->
                        <div class="detail-specs-column font-sans floating-layer" data-depth="16">
                            <span class="detail-sku">SPECIFICATION: ${product.sku}</span>
                            <h2 class="detail-name font-serif">${product.name}</h2>
                            <div class="detail-price">$${product.price.toFixed(2)}</div>
                            <p class="detail-desc">${product.description}</p>
                            
                            <!-- Size selector -->
                            <div class="size-selector-label">Select Atelier Size</div>
                            <div class="size-selector-grid">
                                <button class="size-btn active">S</button>
                                <button class="size-btn">M</button>
                                <button class="size-btn">L</button>
                                <button class="size-btn">XL</button>
                            </div>

                            <button class="btn-detail-add font-syne" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}" data-img="${product.img}">
                                CONFIGURE & ADD TO BAG <i class="fa-solid fa-chevron-right"></i>
                            </button>

                            <!-- Accordions description -->
                            <div class="detail-accordion">
                                <div class="accordion-item active">
                                    <button class="accordion-header">Materials R&D <i class="fa-solid fa-chevron-down"></i></button>
                                    <div class="accordion-content">
                                        <p>${product.specs.materials}</p>
                                    </div>
                                </div>
                                <div class="accordion-item">
                                    <button class="accordion-header">Technical Fit <i class="fa-solid fa-chevron-down"></i></button>
                                    <div class="accordion-content">
                                        <p>${product.specs.fit}</p>
                                    </div>
                                </div>
                                <div class="accordion-item">
                                    <button class="accordion-header">Atelier Logistics <i class="fa-solid fa-chevron-down"></i></button>
                                    <div class="accordion-content">
                                        <p>${product.specs.logistics}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    };

    // Simulated content load animation sequence
    function navigateToTemplate(renderFunc, onCompleteCallback) {
        // 1. Show loader and progress bar
        loader.classList.remove('hidden');
        loader.classList.remove('fade-out');
        routerView.classList.add('loading');
        loaderProgressBar.style.width = '0%';

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 25) + 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                
                // 2. Perform DOM injection once progress reaches 100%
                setTimeout(() => {
                    routerView.innerHTML = renderFunc();
                    
                    // Bind newly created element hooks
                    bindInteractiveEvents();
                    
                    // 3. Hide loader and trigger fade-in of router container
                    loader.classList.add('fade-out');
                    routerView.classList.remove('loading');
                    
                    // Reinitialize depths on newly created floating layers
                    const floatingLayers = routerView.querySelectorAll('.floating-layer');
                    floatingLayers.forEach(layer => {
                        const depth = layer.getAttribute('data-depth') || '0';
                        layer.style.setProperty('--layer-depth', depth);
                    });

                    setTimeout(() => {
                        loader.classList.add('hidden');
                    }, 400);

                    if (onCompleteCallback) onCompleteCallback();
                }, 100);
            }
            loaderProgressBar.style.width = `${progress}%`;
        }, 80);
    }

    // Handles hash router matching
    function handleRouting() {
        const hash = window.location.hash || '#collections';
        
        // Remove active class from all header nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === hash) {
                link.classList.add('active');
            }
        });

        // Toggle active lookbook link highlight for product views, etc.
        if (hash === '#collections' || hash === '#') {
            navigateToTemplate(templates.home, null);
        } else if (hash === '#lookbook') {
            navigateToTemplate(templates.lookbook, null);
        } else if (hash === '#labs') {
            navigateToTemplate(templates.labs, null);
        } else if (hash.startsWith('#product/')) {
            const id = hash.split('/')[1];
            navigateToTemplate(() => templates.product(id), null);
        } else {
            navigateToTemplate(templates.home, null);
        }

        // Auto close cart drawer on page change
        toggleCart(false);
    }

    // Bind events for router nodes
    function bindInteractiveEvents() {
        // Clicks on product cards routes to detail view
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                // Ensure we do not trigger on Quick Add button clicks
                if (e.target.closest('button')) return;
                const href = card.getAttribute('data-href');
                if (href) window.location.hash = href;
            });
        });

        // Add to cart buttons inside templates
        document.querySelectorAll('.btn-add-to-cart, .btn-quick-add, .btn-detail-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                const name = btn.getAttribute('data-name');
                const price = btn.getAttribute('data-price');
                const img = btn.getAttribute('data-img');
                addToCart(id, name, price, img);
            });
        });

        // Hotspot detail navigation inside Lookbook
        document.querySelectorAll('.btn-tooltip-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const route = btn.getAttribute('data-route');
                if (route) window.location.hash = route;
            });
        });

        // --- LABS INTERACTIVE: NFC SCANNERS ---
        const btnNfcScan = document.getElementById('btn-nfc-scan');
        if (btnNfcScan) {
            btnNfcScan.addEventListener('click', () => {
                const scanner = document.getElementById('nfc-scanner');
                const status = document.getElementById('scanner-status');
                const terminal = document.getElementById('console-terminal');
                
                scanner.className = 'nfc-scanner-box scanning font-sans';
                status.textContent = 'SCANNING FOR CHIP ACCURACY...';
                btnNfcScan.disabled = true;
                btnNfcScan.style.opacity = 0.5;

                // Log sequence simulation
                const logs = [
                    { t: 400, text: '&gt; NFC frequency matched. Sending owner key...' },
                    { t: 900, text: '&gt; Handshaking Vanguard Cryptographic Ledger...' },
                    { t: 1400, text: '&gt; Key recognized: 0xfa290800c19b0' },
                    { t: 1800, text: '&gt; Item Index: Look 04 Tech Shell (limited batch #284)' },
                    { t: 2200, text: '<span class="success">&gt; VERIFICATION SUCCESS: AUTHENTIC VANGUARD SYSTEM RECORD.</span>' }
                ];

                terminal.innerHTML = '<div class="terminal-line command">&gt; Scanning NFC seam sensor...</div>';

                logs.forEach(log => {
                    setTimeout(() => {
                        const line = document.createElement('div');
                        line.className = 'terminal-line';
                        if (log.text.includes('SUCCESS')) line.className = 'terminal-line success';
                        line.innerHTML = log.text;
                        terminal.appendChild(line);
                        terminal.scrollTop = terminal.scrollHeight;
                        
                        if (log.text.includes('SUCCESS')) {
                            scanner.className = 'nfc-scanner-box success font-sans';
                            status.textContent = 'LEDGER VERIFIED SECURE';
                            btnNfcScan.disabled = false;
                            btnNfcScan.style.opacity = 1;
                        }
                    }, log.t);
                });
            });
        }

        // --- PRODUCT DETAILS: CUSTOMIZER NEO TOGGLES ---
        const toggleNeonAccent = document.getElementById('toggle-neon-accent');
        const detailGallery = document.getElementById('detail-gallery-container');
        if (toggleNeonAccent && detailGallery) {
            toggleNeonAccent.addEventListener('change', () => {
                if (toggleNeonAccent.checked) {
                    detailGallery.classList.add('glow-neon-active');
                } else {
                    detailGallery.classList.remove('glow-neon-active');
                }
            });
        }

        // --- PRODUCT DETAILS: ACCORDION CONTROLLERS ---
        const accordions = document.querySelectorAll('.accordion-item');
        accordions.forEach(item => {
            const header = item.querySelector('.accordion-header');
            header.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                accordions.forEach(acc => acc.classList.remove('active'));
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        });

        // --- PRODUCT DETAILS: SIZES BUTTONS ---
        const sizeBtns = document.querySelectorAll('.size-btn');
        sizeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                sizeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    // Hash Router Event Listening
    window.addEventListener('hashchange', handleRouting);
    
    // Initial router matching on entry
    handleRouting();

    // ==========================================================================
    // 3. STUDIO SPOTLIGHT & CANVAS PERSPECTIVES (GLOBAL INTERACTION)
    // ==========================================================================

    siteCanvas.addEventListener('mousemove', (e) => {
        const rect = siteCanvas.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        siteCanvas.style.setProperty('--mouse-x', `${x}%`);
        siteCanvas.style.setProperty('--mouse-y', `${y}%`);
    });

    viewport.addEventListener('mousemove', (e) => {
        if (currentViewMode !== '3d') return;

        const rect = viewport.getBoundingClientRect();
        const xPercent = (e.clientX - rect.left) / rect.width;
        const yPercent = (e.clientY - rect.top) / rect.height;

        const baseRotateX = parseFloat(document.documentElement.style.getPropertyValue('--canvas-rotate-x')) || 24;
        const baseRotateY = parseFloat(document.documentElement.style.getPropertyValue('--canvas-rotate-y')) || -18;

        const tiltX = (yPercent * 8) - 4;
        const tiltY = (xPercent * 8) - 4;

        siteCanvas.style.setProperty('--canvas-rotate-x', `${baseRotateX - tiltX}deg`);
        siteCanvas.style.setProperty('--canvas-rotate-y', `${baseRotateY + tiltY}deg`);
    });

    viewport.addEventListener('mouseleave', () => {
        if (currentViewMode !== '3d') return;
        applyActivePreset();
    });

    // ==========================================================================
    // 4. CONTROL PANEL VIEW STATES
    // ==========================================================================

    function setViewMode(mode) {
        currentViewMode = mode;
        if (mode === '3d') {
            btnFlat.classList.remove('active');
            btn3d.classList.add('active');
            siteCanvas.classList.add('mode-3d');
            panel3dControls.forEach(el => el.classList.remove('hidden'));
            applyActivePreset();
        } else {
            btn3d.classList.remove('active');
            btnFlat.classList.add('active');
            siteCanvas.classList.remove('mode-3d');
            panel3dControls.forEach(el => el.classList.add('hidden'));
            
            siteCanvas.style.removeProperty('--canvas-rotate-x');
            siteCanvas.style.removeProperty('--canvas-rotate-y');
            siteCanvas.style.removeProperty('--canvas-rotate-z');
            siteCanvas.style.removeProperty('--canvas-scale');
            siteCanvas.style.removeProperty('--canvas-translate-x');
            siteCanvas.style.removeProperty('--canvas-translate-y');
            document.documentElement.style.setProperty('--depth-multiplier', '0');
        }
    }

    btnFlat.addEventListener('click', () => setViewMode('flat'));
    btn3d.addEventListener('click', () => setViewMode('3d'));

    function applyActivePreset() {
        const activePreset = document.querySelector('.preset-btn.active');
        if (!activePreset) return;

        const id = activePreset.id;
        let rotX = 24;
        let rotY = -18;
        let rotZ = 8;
        let scale = 0.85;
        let depthMult = customSeparation / 50;

        if (id === 'preset-exploded') {
            rotX = 35;
            rotY = -28;
            rotZ = 12;
            scale = 0.72;
            depthMult = (customSeparation / 50) * 1.8;
        } else if (id === 'preset-topdown') {
            rotX = 45;
            rotY = 0;
            rotZ = 0;
            scale = 0.8;
            depthMult = (customSeparation / 50) * 1.1;
        }

        siteCanvas.style.setProperty('--canvas-rotate-x', `${rotX}deg`);
        siteCanvas.style.setProperty('--canvas-rotate-y', `${rotY}deg`);
        siteCanvas.style.setProperty('--canvas-rotate-z', `${rotZ}deg`);
        siteCanvas.style.setProperty('--canvas-scale', scale);
        document.documentElement.style.setProperty('--depth-multiplier', depthMult);
    }

    const presetBtns = [presetDefault, presetExploded, presetTopdown];
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyActivePreset();
        });
    });

    sliderLight.addEventListener('input', (e) => {
        const val = e.target.value;
        labelLight.textContent = `${val}%`;
        document.documentElement.style.setProperty('--spotlight-intensity', val / 100);
    });

    sliderGlow.addEventListener('input', (e) => {
        const val = e.target.value;
        labelGlow.textContent = `${val}px`;
        document.documentElement.style.setProperty('--neon-glow-intensity', `${val}px`);
    });

    sliderSep.addEventListener('input', (e) => {
        const val = e.target.value;
        labelSep.textContent = `${val}px`;
        customSeparation = val;
        if (currentViewMode === '3d') {
            applyActivePreset();
        }
    });

    btnReset.addEventListener('click', () => {
        customSeparation = 50;
        sliderLight.value = 60;
        labelLight.textContent = '60%';
        document.documentElement.style.setProperty('--spotlight-intensity', 0.6);
        
        sliderGlow.value = 80;
        labelGlow.textContent = '80px';
        document.documentElement.style.setProperty('--neon-glow-intensity', '80px');
        
        sliderSep.value = 50;
        labelSep.textContent = '50px';
        
        presetBtns.forEach(b => b.classList.remove('active'));
        presetDefault.classList.add('active');
        
        setViewMode('flat');
    });

    // Render empty cart drawer on load
    renderCart();

});
