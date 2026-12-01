/* ==========================================================================
   GIGI VIANDAS — Lógica completa de Tienda Web App (PWA)
   Compatible 100% con GitHub Pages (Static ES6, LocalStorage, Rutas Relativas)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.GIGI_DATA;
  const STORAGE_CART = "gigi_viandas_cart_v1";
  const STORAGE_ORDERS = "gigi_viandas_orders_v1";
  const STORAGE_PREFS = "gigi_viandas_prefs_v1";

  // Estado reactivo centralizado
  const state = {
    search: "",
    category: "todos",
    dietFilters: new Set(),
    activeDayIndex: getDefaultWeekdayIndex(),
    selectedPlanProfile: "clasico",
    cart: loadJSON(STORAGE_CART, []),
    orders: loadJSON(STORAGE_ORDERS, []),
    deliveryMode: "delivery", // "delivery" | "pickup"
    deliveryZone: "centro",
    couponCode: "",
    activeDishModal: null,
    dishModalState: { prep: "estandar", side: "chef", notes: "", qty: 1 },
    checkout: {
      step: 1, // 1: datos, 2: pago, 3: confirmado
      paymentMethod: "mercadopago", // "mercadopago" | "card" | "transfer" | "cash"
      mpSubMethod: "cuenta",
      processing: false,
      customer: loadJSON(STORAGE_PREFS, {
        name: "",
        phone: "",
        address: "",
        slot: "Mañana al mediodía (12:00 a 14:00 hs)",
        notes: ""
      }),
      card: {
        number: "",
        holder: "",
        expiry: "",
        cvv: "",
        installments: "1"
      },
      cashPayWith: "",
      lastOrder: null
    },
    deferredInstallPrompt: null
  };

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* almacenamiento no disponible */
    }
  }

  function formatARS(amount) {
    return "$" + Math.round(amount).toLocaleString("es-AR");
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getDefaultWeekdayIndex() {
    const day = new Date().getDay(); // 0 dom, 1 lun ... 5 vie, 6 sab
    if (day >= 1 && day <= 5) return day - 1;
    return 0;
  }

  function iconSVG(name, size = 18) {
    const icons = {
      utensils: `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>`,
      flame: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>`,
      dumbbell: `<path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>`,
      leaf: `<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>`,
      sprout: `<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>`,
      sandwich: `<path d="M3 11v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3"/><path d="M12 19H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3.83"/><path d="m3 11 7.77-6.04a2 2 0 0 1 2.46 0L21 11H3Z"/>`,
      "wheat-off": `<path d="m2 22 10-10"/><path d="m16 8-1.17 1.17"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="m8 8-.53.53a3.5 3.5 0 0 0 0 4.94L9 15l1.53-1.53c.55-.55.88-1.25.98-1.97"/><path d="M10.91 5.26c.15-.26.34-.51.56-.73L13 3l1.53 1.53a3.5 3.5 0 0 1 .28 4.62"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/><path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/><path d="M16 16l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L8 16l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"/><path d="m2 2 20 20"/>`,
      droplet: `<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>`,
      sparkles: `<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/>`,
      "heart-pulse": `<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>`,
      plus: `<path d="M5 12h14"/><path d="M12 5v14"/>`,
      check: `<polyline points="20 6 9 17 4 12"/>`,
      trash: `<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>`,
      lock: `<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
      card: `<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>`,
      truck: `<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>`,
      store: `<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>`,
      info: `<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>`,
      copy: `<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ""}</svg>`;
  }

  function showToast(message, type = "default") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `${iconSVG(type === "success" ? "check" : "info", 16)}<span>${escapeHTML(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-8px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Cálculos del Carrito
     ------------------------------------------------------------------------ */
  function getCartTotals(paymentMethodOverride = null) {
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const hasPlan = state.cart.some((item) => item.isPlan);

    // Cupón
    let couponDiscount = 0;
    let couponLabel = "";
    const coupon = DATA.business.coupons[state.couponCode];
    if (coupon && subtotal > 0) {
      couponDiscount = Math.round(subtotal * coupon.rate);
      couponLabel = coupon.label;
    }

    // Descuento por transferencia bancaria (5% extra en checkout)
    const activePay = paymentMethodOverride || (document.getElementById("checkoutModal").classList.contains("open") ? state.checkout.paymentMethod : null);
    let transferDiscount = 0;
    if (activePay === "transfer" && subtotal > 0) {
      transferDiscount = Math.round((subtotal - couponDiscount) * DATA.business.transferDiscountRate);
    }

    // Envío
    let shipping = 0;
    let freeShippingUnlocked = false;
    if (state.deliveryMode === "delivery" && subtotal > 0) {
      if (subtotal >= DATA.business.freeShippingThreshold || hasPlan) {
        shipping = 0;
        freeShippingUnlocked = true;
      } else {
        const zone = DATA.deliveryZones.find((z) => z.id === state.deliveryZone) || DATA.deliveryZones[0];
        shipping = zone.fee;
      }
    }

    const total = Math.max(0, subtotal - couponDiscount - transferDiscount + shipping);
    const missingForFreeShip = Math.max(0, DATA.business.freeShippingThreshold - subtotal);

    return {
      subtotal,
      totalCount,
      couponDiscount,
      couponLabel,
      transferDiscount,
      shipping,
      freeShippingUnlocked,
      missingForFreeShip,
      total
    };
  }

  function addToCart(entry) {
    const key = entry.key;
    const existing = state.cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += entry.qty;
    } else {
      state.cart.push(entry);
    }
    saveJSON(STORAGE_CART, state.cart);
    syncCartBadges();
    renderCartDrawer();
    showToast(`Sumamos "${entry.title}" a tu pedido`, "success");
  }

  function updateCartQty(key, delta) {
    const idx = state.cart.findIndex((c) => c.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveJSON(STORAGE_CART, state.cart);
    syncCartBadges();
    renderCartDrawer();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((c) => c.key !== key);
    saveJSON(STORAGE_CART, state.cart);
    syncCartBadges();
    renderCartDrawer();
  }

  function syncCartBadges() {
    const { totalCount, total } = getCartTotals();
    document.getElementById("headerCartCount").textContent = totalCount;
    document.getElementById("headerCartSubtotal").textContent = formatARS(total);

    const mobileBadge = document.getElementById("mobileCartBadge");
    mobileBadge.textContent = totalCount;
    mobileBadge.classList.toggle("visible", totalCount > 0);

    const floatBar = document.getElementById("floatingCartBar");
    document.getElementById("floatingCartCount").textContent = totalCount;
    document.getElementById("floatingCartTotal").textContent = formatARS(total);
    floatBar.classList.toggle("visible", totalCount > 0);
  }

  /* ------------------------------------------------------------------------
     Render: Menú Semanal (Lunes a Viernes)
     ------------------------------------------------------------------------ */
  function renderWeeklyMenu() {
    const tabsEl = document.getElementById("weeklyDayTabs");
    const panelEl = document.getElementById("weeklyFeaturePanel");

    tabsEl.innerHTML = DATA.weeklySchedule
      .map(
        (item, idx) => `
        <button type="button" class="day-tab ${idx === state.activeDayIndex ? "active" : ""}" role="tab" aria-selected="${idx === state.activeDayIndex}" data-day-idx="${idx}">
          ${escapeHTML(item.day)}
        </button>`
      )
      .join("");

    const active = DATA.weeklySchedule[state.activeDayIndex];
    const dish = DATA.dishes.find((d) => d.id === active.dishId) || DATA.dishes[0];

    panelEl.innerHTML = `
      <div class="weekly-feature">
        <img src="${dish.image}" alt="${escapeHTML(dish.name)}" class="weekly-feature-img" loading="lazy">
        <div class="weekly-feature-meta">
          <span class="weekly-day-pill">Recomendado del ${escapeHTML(active.day)} · ${dish.weight}</span>
          <h3 class="weekly-feature-title">${escapeHTML(dish.name)}</h3>
          <p class="section-desc">${escapeHTML(dish.shortDesc)}</p>
          <span class="weekly-alt-note">${escapeHTML(active.alt)}</span>
        </div>
        <div class="weekly-feature-cta">
          <div class="weekly-price">${formatARS(dish.price)}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" data-open-dish="${dish.id}">Personalizar</button>
            <button type="button" class="btn btn-primary btn-sm" data-quick-add="${dish.id}">Sumar</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Render: Categorías, Filtros y Catálogo de Viandas
     ------------------------------------------------------------------------ */
  function renderCatalogControls() {
    const catEl = document.getElementById("categoryPills");
    catEl.innerHTML = DATA.categories
      .map(
        (cat) => `
        <button type="button" class="cat-pill ${state.category === cat.id ? "active" : ""}" data-cat="${cat.id}" role="tab" aria-selected="${state.category === cat.id}">
          ${iconSVG(cat.icon, 16)}
          <span>${escapeHTML(cat.label)}</span>
        </button>`
      )
      .join("");

    const dietEl = document.getElementById("dietFiltersRow");
    dietEl.innerHTML =
      `<span class="diet-label">Opciones especiales:</span>` +
      DATA.dietFilters
        .map(
          (f) => `
          <button type="button" class="diet-chip ${state.dietFilters.has(f.id) ? "active" : ""}" data-diet="${f.id}" aria-pressed="${state.dietFilters.has(f.id)}">
            ${state.dietFilters.has(f.id) ? "✓ " : ""}${escapeHTML(f.label)}
          </button>`
        )
        .join("");
  }

  function getFilteredDishes() {
    const q = state.search.trim().toLowerCase();
    return DATA.dishes.filter((dish) => {
      if (state.category !== "todos" && dish.category !== state.category) return false;
      for (const reqTag of state.dietFilters) {
        if (!dish.tags.includes(reqTag)) return false;
      }
      if (q) {
        const hay = `${dish.name} ${dish.shortDesc} ${dish.fullDesc} ${dish.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function tagLabel(tag) {
    const map = {
      sintacc: "Sin TACC opc.",
      sinsal: "Sin Sal opc.",
      proteico: "Alto Proteico",
      vegetariano: "Vegetariano"
    };
    return map[tag] || tag;
  }

  function renderDishesGrid() {
    const grid = document.getElementById("dishesGrid");
    const countEl = document.getElementById("catalogCount");
    const dishes = getFilteredDishes();

    countEl.textContent = `${dishes.length} ${dishes.length === 1 ? "vianda disponible" : "viandas disponibles"}`;

    if (dishes.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No encontramos viandas con ese filtro</h3>
          <p>Probá limpiando los filtros o escribiendo otro ingrediente. También armamos viandas 100% personalizadas a pedido.</p>
          <button type="button" class="btn btn-primary btn-sm" id="btnResetFilters">Ver todas las viandas</button>
        </div>`;
      return;
    }

    grid.innerHTML = dishes
      .map(
        (d) => `
      <article class="dish-card">
        <div class="dish-media" data-open-dish="${d.id}">
          <img src="${d.image}" alt="${escapeHTML(d.name)}" loading="lazy" width="800" height="600">
          ${d.badge ? `<span class="dish-badge ${d.badgeType}">${escapeHTML(d.badge)}</span>` : ""}
          <span class="dish-weight-pill">${escapeHTML(d.weight)}</span>
        </div>
        <div class="dish-body">
          <div class="dish-tags">
            ${d.tags.map((t) => `<span class="mini-tag ${t}">${escapeHTML(tagLabel(t))}</span>`).join("")}
          </div>
          <h3 class="dish-title" data-open-dish="${d.id}">${escapeHTML(d.name)}</h3>
          <p class="dish-desc">${escapeHTML(d.shortDesc)}</p>
          <div class="dish-macros">
            <span>🔥 ${d.kcal} kcal</span>
            <span>💪 ${d.protein}g prot.</span>
            <span>🍽️ ${escapeHTML(d.weight)}</span>
          </div>
          <div class="dish-footer">
            <div class="dish-price">
              ${formatARS(d.price)}
              <small>por vianda</small>
            </div>
            <div class="dish-actions">
              <button type="button" class="btn-customize" data-open-dish="${d.id}">Personalizar</button>
              <button type="button" class="btn-quick-add" data-quick-add="${d.id}" aria-label="Agregar ${escapeHTML(d.name)} al pedido" title="Agregar rápido">
                ${iconSVG("plus", 19)}
              </button>
            </div>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Render: Planes Semanales, Quincenales y Mensuales
     ------------------------------------------------------------------------ */
  function renderPlansSection() {
    const pillsEl = document.getElementById("planProfilePills");
    const gridEl = document.getElementById("plansGrid");

    const activeProfile = DATA.planProfiles.find((p) => p.id === state.selectedPlanProfile) || DATA.planProfiles[0];

    pillsEl.innerHTML = DATA.planProfiles
      .map(
        (p) => `
        <button type="button" class="profile-pill ${p.id === state.selectedPlanProfile ? "active" : ""}" data-plan-profile="${p.id}">
          ${escapeHTML(p.label)}
        </button>`
      )
      .join("");

    gridEl.innerHTML = DATA.plans
      .map(
        (plan) => `
      <article class="plan-card ${plan.featured ? "featured" : ""}">
        ${plan.badge ? `<span class="plan-ribbon">${escapeHTML(plan.badge)}</span>` : ""}
        <div class="plan-top">
          <h3 class="plan-name">${escapeHTML(plan.name)}</h3>
          <span class="plan-save">${escapeHTML(plan.savings)}</span>
        </div>
        <p class="plan-tagline">${escapeHTML(plan.tagline)}</p>

        <div class="plan-pricing">
          <div class="plan-old-price">${formatARS(plan.regularPrice)}</div>
          <div class="plan-price-row">
            <span class="plan-price">${formatARS(plan.price)}</span>
            <span class="plan-unit">/ ${escapeHTML(plan.unitLabel)}</span>
          </div>
          <div class="plan-per-meal">Te queda a ${formatARS(plan.perMeal)} cada vianda</div>
        </div>

        <div class="plan-selected-note">Modalidad: ${escapeHTML(activeProfile.label)}</div>

        <ul class="plan-perks">
          ${plan.perks.map((perk) => `<li>${iconSVG("check", 16)}<span>${escapeHTML(perk)}</span></li>`).join("")}
        </ul>

        <button type="button" class="btn ${plan.featured ? "btn-primary" : "btn-secondary"} btn-block" data-add-plan="${plan.id}">
          Elegir ${escapeHTML(plan.name)}
        </button>
      </article>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Render: Opciones Especiales
     ------------------------------------------------------------------------ */
  function renderSpecialties() {
    const grid = document.getElementById("specialtiesGrid");
    grid.innerHTML = DATA.specialties
      .map(
        (s) => `
      <article class="specialty-card">
        <div class="specialty-icon ${s.tone}">${iconSVG(s.icon, 22)}</div>
        <div>
          <h3>${escapeHTML(s.title)}</h3>
          <p>${escapeHTML(s.desc)}</p>
        </div>
      </article>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Modal: Personalizar Vianda
     ------------------------------------------------------------------------ */
  function openDishModal(dishId) {
    const dish = DATA.dishes.find((d) => d.id === dishId);
    if (!dish) return;
    state.activeDishModal = dish;
    state.dishModalState = { prep: "estandar", side: "chef", notes: "", qty: 1 };
    renderDishModal();
    openModal("dishModal");
  }

  function renderDishModal() {
    const dish = state.activeDishModal;
    if (!dish) return;
    const ms = state.dishModalState;
    const prepObj = DATA.specialPrepOptions.find((o) => o.id === ms.prep) || DATA.specialPrepOptions[0];
    const sideObj = DATA.sideOptions.find((o) => o.id === ms.side) || DATA.sideOptions[0];
    const unitPrice = dish.price + prepObj.extra + sideObj.extra;

    document.getElementById("dishModalTitle").textContent = dish.name;

    document.getElementById("dishModalBody").innerHTML = `
      <img src="${dish.image}" alt="${escapeHTML(dish.name)}" class="dish-modal-hero">
      <div class="dish-tags" style="margin-bottom:8px;">
        ${dish.tags.map((t) => `<span class="mini-tag ${t}">${escapeHTML(tagLabel(t))}</span>`).join("")}
        <span class="mini-tag">🔥 ${dish.kcal} kcal · 💪 ${dish.protein}g prot. · ${escapeHTML(dish.weight)}</span>
      </div>
      <p style="font-size:0.9rem; color:var(--ink-secondary);">${escapeHTML(dish.fullDesc)}</p>

      <div class="option-group">
        <div class="option-group-title">Preparación especial <span>Elegí 1 opción</span></div>
        <div class="option-list">
          ${DATA.specialPrepOptions
            .map(
              (opt) => `
            <label class="radio-card ${ms.prep === opt.id ? "selected" : ""}">
              <span class="radio-card-left">
                <input type="radio" name="dishPrep" value="${opt.id}" ${ms.prep === opt.id ? "checked" : ""}>
                <span class="radio-card-text">
                  <strong>${escapeHTML(opt.label)}</strong>
                  <small>${escapeHTML(opt.note)}</small>
                </span>
              </span>
              <span class="radio-extra">${opt.extra > 0 ? "+" + formatARS(opt.extra) : "Sin cargo"}</span>
            </label>`
            )
            .join("")}
        </div>
      </div>

      <div class="option-group">
        <div class="option-group-title">Guarnición / Acompañamiento <span>Sin costo adicional</span></div>
        <div class="option-list">
          ${DATA.sideOptions
            .map(
              (opt) => `
            <label class="radio-card ${ms.side === opt.id ? "selected" : ""}">
              <span class="radio-card-left">
                <input type="radio" name="dishSide" value="${opt.id}" ${ms.side === opt.id ? "checked" : ""}>
                <span class="radio-card-text">
                  <strong>${escapeHTML(opt.label)}</strong>
                </span>
              </span>
            </label>`
            )
            .join("")}
        </div>
      </div>

      <div class="option-group">
        <div class="field">
          <label for="dishNotesInput">Notas para la cocina (opcional)</label>
          <textarea id="dishNotesInput" class="textarea" placeholder="Ej: sin cebolla, salsa aparte, poca sal...">${escapeHTML(ms.notes)}</textarea>
        </div>
      </div>
    `;

    document.getElementById("dishModalFooter").innerHTML = `
      <div class="qty-stepper">
        <button type="button" class="qty-btn" id="dishQtyMinus" aria-label="Restar cantidad">−</button>
        <span class="qty-val">${ms.qty}</span>
        <button type="button" class="qty-btn" id="dishQtyPlus" aria-label="Sumar cantidad">+</button>
      </div>
      <button type="button" class="btn btn-primary" id="btnConfirmAddDish" style="flex:1;">
        Agregar al pedido · ${formatARS(unitPrice * ms.qty)}
      </button>
    `;
  }

  /* ------------------------------------------------------------------------
     Drawer: Carrito de Compras
     ------------------------------------------------------------------------ */
  function renderCartDrawer() {
    const body = document.getElementById("cartDrawerBody");
    const footer = document.getElementById("cartDrawerFooter");
    const totals = getCartTotals(null);

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="margin-top:20px;">
          <div style="font-size:2.4rem; margin-bottom:10px;">🥗</div>
          <h3>Tu pedido está vacío</h3>
          <p>Sumá viandas individuales o elegí un plan semanal, quincenal o mensual con hasta 20% OFF.</p>
          <button type="button" class="btn btn-primary btn-sm" data-close-drawer>Explorar el menú</button>
        </div>`;
      footer.innerHTML = "";
      return;
    }

    const shipPct = Math.min(100, Math.round((totals.subtotal / DATA.business.freeShippingThreshold) * 100));
    const freeShipHTML =
      state.deliveryMode === "delivery"
        ? totals.freeShippingUnlocked
          ? `<div class="free-ship-box">🎉 ¡Genial! Tenés <strong>envío GRATIS</strong> en Bariloche en este pedido.<div class="free-ship-track"><div class="free-ship-fill" style="width:100%"></div></div></div>`
          : `<div class="free-ship-box">🚚 Sumá <strong>${formatARS(totals.missingForFreeShip)}</strong> más (o elegí un Plan) para tener <strong>envío GRATIS</strong>.<div class="free-ship-track"><div class="free-ship-fill" style="width:${shipPct}%"></div></div></div>`
        : `<div class="free-ship-box">📍 Retiro sin cargo a metros de la <strong>Catedral de Bariloche</strong>.</div>`;

    const zoneSelectorHTML =
      state.deliveryMode === "delivery"
        ? `
        <div class="field">
          <label for="cartZoneSelect">Zona de entrega en Bariloche</label>
          <select id="cartZoneSelect" class="select">
            ${DATA.deliveryZones
              .map(
                (z) =>
                  `<option value="${z.id}" ${state.deliveryZone === z.id ? "selected" : ""}>${escapeHTML(z.label)} (${totals.freeShippingUnlocked ? "GRATIS" : formatARS(z.fee)})</option>`
              )
              .join("")}
          </select>
        </div>`
        : "";

    const itemsHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${escapeHTML(item.title)}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-title">${escapeHTML(item.title)}</div>
          ${item.meta ? `<div class="cart-item-meta">${escapeHTML(item.meta)}</div>` : ""}
          <div class="cart-item-bottom">
            <span class="cart-item-price">${formatARS(item.unitPrice * item.qty)}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-cart-minus="${escapeHTML(item.key)}" aria-label="Quitar uno">−</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-cart-plus="${escapeHTML(item.key)}" aria-label="Sumar uno">+</button>
              </div>
              <button type="button" class="close-btn" style="width:30px;height:30px;" data-cart-remove="${escapeHTML(item.key)}" aria-label="Eliminar">
                ${iconSVG("trash", 14)}
              </button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    body.innerHTML = `
      <div class="segmented-control" role="tablist" aria-label="Modalidad de entrega">
        <button type="button" class="segmented-btn ${state.deliveryMode === "delivery" ? "active" : ""}" data-delivery-mode="delivery">🚚 Envío a domicilio</button>
        <button type="button" class="segmented-btn ${state.deliveryMode === "pickup" ? "active" : ""}" data-delivery-mode="pickup">📍 Retiro en local</button>
      </div>
      ${freeShipHTML}
      ${zoneSelectorHTML}
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${itemsHTML}
      </div>
      <div>
        <div class="coupon-row">
          <input type="text" id="couponInput" class="coupon-input" placeholder="Cupón (probá GIGI10)" value="${escapeHTML(state.couponCode)}" aria-label="Código de cupón">
          <button type="button" class="btn btn-secondary btn-sm" id="btnApplyCoupon">${state.couponCode ? "Quitar" : "Aplicar"}</button>
        </div>
        <p class="coupon-hint" style="margin-top:6px;">Cupones demo: <strong>GIGI10</strong> (10% OFF) o <strong>BARILOCHE</strong> (15% OFF)</p>
      </div>
    `;

    footer.innerHTML = `
      <div class="summary-rows">
        <div class="summary-row"><span>Subtotal (${totals.totalCount} ${totals.totalCount === 1 ? "ítem" : "ítems"})</span><span>${formatARS(totals.subtotal)}</span></div>
        ${totals.couponDiscount > 0 ? `<div class="summary-row discount"><span>Cupón (${escapeHTML(totals.couponLabel)})</span><span>−${formatARS(totals.couponDiscount)}</span></div>` : ""}
        <div class="summary-row"><span>${state.deliveryMode === "delivery" ? "Envío a domicilio" : "Retiro en Catedral"}</span><span>${totals.shipping === 0 ? "GRATIS" : formatARS(totals.shipping)}</span></div>
        <div class="summary-row total"><span>Total estimado</span><span>${formatARS(totals.total)}</span></div>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="btnProceedCheckout">
        Continuar al pago · ${formatARS(totals.total)}
      </button>
    `;
  }

  /* ------------------------------------------------------------------------
     Modal: Checkout y Pasarela de Pago Ficticia (Demo)
     ------------------------------------------------------------------------ */
  function openCheckout() {
    if (state.cart.length === 0) return;
    closeCartDrawer();
    state.checkout.step = 1;
    state.checkout.processing = false;
    renderCheckoutModal();
    openModal("checkoutModal");
  }

  function detectCardBrand(num) {
    const clean = (num || "").replace(/\D/g, "");
    if (/^4/.test(clean)) return "VISA";
    if (/^(5[1-5]|2[2-7])/.test(clean)) return "MASTERCARD";
    if (/^3[47]/.test(clean)) return "AMEX";
    return "TARJETA";
  }

  function formatCardDisplay(num) {
    const digits = (num || "").replace(/\D/g, "").slice(0, 16);
    const padded = digits.padEnd(16, "•");
    return padded.replace(/(.{4})/g, "$1 ").trim();
  }

  function renderCheckoutModal() {
    const c = state.checkout;
    const totals = getCartTotals(c.paymentMethod);
    const titleEl = document.getElementById("checkoutModalTitle");
    const bodyEl = document.getElementById("checkoutModalBody");
    const footerEl = document.getElementById("checkoutModalFooter");

    if (c.step === 1) {
      titleEl.textContent = "1. Datos de entrega";
      bodyEl.innerHTML = `
        <div class="checkout-steps">
          <div class="checkout-step-pill active">1. Entrega</div>
          <div class="checkout-step-pill">2. Pago</div>
          <div class="checkout-step-pill">3. Confirmado</div>
        </div>

        <div class="demo-notice">
          ${iconSVG("info", 18)}
          <span><strong>Tienda en modo demostración:</strong> podés completar todo el flujo de compra y simular el pago con Mercado Pago o Tarjeta sin ningún cargo real.</span>
        </div>

        <div class="segmented-control" style="margin-bottom:14px;">
          <button type="button" class="segmented-btn ${state.deliveryMode === "delivery" ? "active" : ""}" data-checkout-delivery="delivery">🚚 Envío a domicilio</button>
          <button type="button" class="segmented-btn ${state.deliveryMode === "pickup" ? "active" : ""}" data-checkout-delivery="pickup">📍 Retiro en local</button>
        </div>

        <div class="form-grid two-col">
          <div class="field">
            <label for="chkName">Nombre y apellido *</label>
            <input type="text" id="chkName" class="input" placeholder="Ej: María Laura Gómez" value="${escapeHTML(c.customer.name)}" required>
          </div>
          <div class="field">
            <label for="chkPhone">WhatsApp / Teléfono *</label>
            <input type="tel" id="chkPhone" class="input" placeholder="Ej: 294 455-1234" value="${escapeHTML(c.customer.phone)}" required>
          </div>
        </div>

        ${
          state.deliveryMode === "delivery"
            ? `
          <div class="form-grid two-col" style="margin-top:12px;">
            <div class="field">
              <label for="chkZone">Zona de entrega</label>
              <select id="chkZone" class="select">
                ${DATA.deliveryZones
                  .map(
                    (z) =>
                      `<option value="${z.id}" ${state.deliveryZone === z.id ? "selected" : ""}>${escapeHTML(z.label)} (${totals.freeShippingUnlocked ? "GRATIS" : formatARS(z.fee)})</option>`
                  )
                  .join("")}
              </select>
            </div>
            <div class="field">
              <label for="chkAddress">Dirección exacta y piso/depto *</label>
              <input type="text" id="chkAddress" class="input" placeholder="Ej: Mitre 420, Depto 3B" value="${escapeHTML(c.customer.address)}" required>
            </div>
          </div>`
            : `
          <div class="free-ship-box" style="margin-top:12px;">
            📍 <strong>Punto de retiro:</strong> A metros de la Catedral de Bariloche (te enviamos la dirección exacta al confirmar).
          </div>`
        }

        <div class="form-grid" style="margin-top:12px;">
          <div class="field">
            <label for="chkSlot">¿Cuándo querés recibir o retirar tu pedido?</label>
            <select id="chkSlot" class="select">
              ${[
                "Hoy al mediodía (12:00 a 14:00 hs — pedidos hasta 12 hs)",
                "Mañana al mediodía (12:00 a 14:00 hs)",
                "Arrancar el próximo lunes (Planes)",
                "Coordinar horario especial por WhatsApp"
              ]
                .map((s) => `<option value="${escapeHTML(s)}" ${c.customer.slot === s ? "selected" : ""}>${escapeHTML(s)}</option>`)
                .join("")}
            </select>
          </div>
          <div class="field">
            <label for="chkNotes">Indicaciones adicionales (opcional)</label>
            <textarea id="chkNotes" class="textarea" placeholder="Ej: Tocar timbre 2A, alergia a algún ingrediente...">${escapeHTML(c.customer.notes)}</textarea>
          </div>
        </div>
      `;

      footerEl.innerHTML = `
        <button type="button" class="btn btn-secondary btn-sm" id="btnBackToCart">Volver al carrito</button>
        <button type="button" class="btn btn-primary" id="btnToStep2">Elegir medio de pago →</button>
      `;
      return;
    }

    if (c.step === 2) {
      titleEl.textContent = "2. Medio de pago";
      const payPanelHTML = renderPaymentMethodPanel(totals);
      const ctaLabel =
        c.paymentMethod === "mercadopago"
          ? `Pagar ${formatARS(totals.total)} con Mercado Pago`
          : c.paymentMethod === "card"
          ? `Pagar ${formatARS(totals.total)} con Tarjeta`
          : `Confirmar pedido · ${formatARS(totals.total)}`;
      const ctaClass = c.paymentMethod === "mercadopago" ? "btn-mp" : "btn-primary";

      bodyEl.innerHTML = `
        <div class="checkout-steps">
          <div class="checkout-step-pill done">✓ 1. Entrega</div>
          <div class="checkout-step-pill active">2. Pago</div>
          <div class="checkout-step-pill">3. Confirmado</div>
        </div>

        <div class="demo-notice">
          ${iconSVG("lock", 18)}
          <span><strong>Simulación interactiva de pago:</strong> no ingreses datos bancarios reales. Podés usar el botón de datos de prueba para probar el pago al instante.</span>
        </div>

        <div class="pay-methods-grid">
          <button type="button" class="pay-method-card mp ${c.paymentMethod === "mercadopago" ? "active" : ""}" data-pay-method="mercadopago">
            <span class="pay-logo-badge mp">MP</span>
            <span><strong>Mercado Pago</strong><small>Dinero en cuenta, QR o cuotas</small></span>
          </button>

          <button type="button" class="pay-method-card ${c.paymentMethod === "card" ? "active" : ""}" data-pay-method="card">
            <span class="pay-logo-badge card">${iconSVG("card", 20)}</span>
            <span><strong>Tarjeta Crédito / Débito</strong><small>Hasta 3 cuotas sin interés</small></span>
          </button>

          <button type="button" class="pay-method-card ${c.paymentMethod === "transfer" ? "active" : ""}" data-pay-method="transfer">
            <span class="pay-logo-badge transfer">5%</span>
            <span><strong>Transferencia Bancaria</strong><small>5% OFF extra inmediato</small></span>
          </button>

          <button type="button" class="pay-method-card ${c.paymentMethod === "cash" ? "active" : ""}" data-pay-method="cash">
            <span class="pay-logo-badge cash">$</span>
            <span><strong>Efectivo</strong><small>Abonás al recibir o retirar</small></span>
          </button>
        </div>

        <div class="pay-panel">${payPanelHTML}</div>

        <div class="summary-rows" style="margin-top:16px; margin-bottom:0; background:var(--bg); padding:14px; border-radius:14px; border:1px solid var(--border);">
          <div class="summary-row"><span>Subtotal viandas</span><span>${formatARS(totals.subtotal)}</span></div>
          ${totals.couponDiscount > 0 ? `<div class="summary-row discount"><span>Cupón aplicado</span><span>−${formatARS(totals.couponDiscount)}</span></div>` : ""}
          ${totals.transferDiscount > 0 ? `<div class="summary-row discount"><span>Descuento transferencia (5%)</span><span>−${formatARS(totals.transferDiscount)}</span></div>` : ""}
          <div class="summary-row"><span>${state.deliveryMode === "delivery" ? "Envío a domicilio" : "Retiro en local"}</span><span>${totals.shipping === 0 ? "GRATIS" : formatARS(totals.shipping)}</span></div>
          <div class="summary-row total"><span>Total a abonar</span><span>${formatARS(totals.total)}</span></div>
        </div>
      `;

      footerEl.innerHTML = `
        <button type="button" class="btn btn-secondary btn-sm" id="btnBackStep1" ${c.processing ? "disabled" : ""}>← Volver</button>
        <button type="button" class="btn ${ctaClass}" id="btnSubmitOrder" ${c.processing ? "disabled" : ""} style="flex:1;">
          ${c.processing ? `<span class="spinner"></span><span>Procesando pago seguro (Demo)...</span>` : `<span>${ctaLabel}</span>`}
        </button>
      `;
      return;
    }

    // Step 3: Confirmación exitosa
    const order = c.lastOrder;
    titleEl.textContent = "¡Pedido confirmado!";
    const waText = buildWhatsAppOrderText(order);

    bodyEl.innerHTML = `
      <div class="success-screen">
        <div class="success-check">${iconSVG("check", 34)}</div>
        <h3 style="font-family:var(--font-display); font-size:1.5rem; margin-bottom:6px;">¡Gracias por tu pedido, ${escapeHTML(order.customer.name.split(" ")[0])}!</h3>
        <p style="font-size:0.9rem; color:var(--ink-secondary);">
          Tu pedido <strong>${escapeHTML(order.id)}</strong> fue registrado con éxito en modo demostración.
        </p>

        <div class="ticket-box">
          <div class="ticket-line"><span>N° de Pedido</span><strong>${escapeHTML(order.id)}</strong></div>
          <div class="ticket-line"><span>Estado del pago</span><strong style="color:var(--sage);">${escapeHTML(order.paymentStatus)}</strong></div>
          <div class="ticket-line"><span>Medio de pago</span><strong>${escapeHTML(order.paymentLabel)}</strong></div>
          <div class="ticket-line"><span>Entrega</span><strong>${escapeHTML(order.deliveryLabel)}</strong></div>
          <div class="ticket-line"><span>Horario</span><strong>${escapeHTML(order.customer.slot)}</strong></div>
          <div class="ticket-line" style="flex-direction:column; gap:4px;">
            <span style="color:var(--ink-muted);">Detalle de viandas:</span>
            ${order.items
              .map(
                (i) =>
                  `<div style="display:flex; justify-content:space-between; font-size:0.84rem;"><span>${i.qty}x ${escapeHTML(i.title)}${i.meta ? ` (${escapeHTML(i.meta)})` : ""}</span><strong>${formatARS(i.unitPrice * i.qty)}</strong></div>`
              )
              .join("")}
          </div>
          <div class="ticket-line" style="font-size:1rem; padding-top:8px;"><span>Total abonado</span><strong>${formatARS(order.total)}</strong></div>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <a href="https://wa.me/${DATA.business.whatsappRaw}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-block">
            Enviar resumen por WhatsApp (${DATA.business.whatsappDisplay})
          </a>
          <button type="button" class="btn btn-secondary btn-block" data-close-modal="checkoutModal">Seguir explorando la tienda</button>
        </div>
      </div>
    `;
    footerEl.innerHTML = "";
  }

  function renderPaymentMethodPanel(totals) {
    const c = state.checkout;

    if (c.paymentMethod === "mercadopago") {
      return `
        <div class="mp-box">
          <div class="mp-header">
            <span class="mp-brand">
              <span style="background:#009EE3; color:#fff; width:28px; height:28px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; font-size:0.75rem;">MP</span>
              Checkout Mercado Pago (Simulado)
            </span>
            <span class="demo-chip" style="border-color:#9ADDFB; color:#007EB5;">Demo</span>
          </div>
          <p style="font-size:0.82rem; color:var(--ink-secondary); margin-bottom:12px;">
            Elegí cómo simular el pago dentro de Mercado Pago. Al confirmar verás la aprobación instantánea.
          </p>
          <div class="mp-options">
            <label class="mp-mini-pill" style="cursor:pointer;">
              <span><input type="radio" name="mpSub" value="cuenta" ${c.mpSubMethod === "cuenta" ? "checked" : ""} style="accent-color:#009EE3; margin-right:8px;">Dinero disponible en cuenta</span>
              <strong>${formatARS(totals.total)}</strong>
            </label>
            <label class="mp-mini-pill" style="cursor:pointer;">
              <span><input type="radio" name="mpSub" value="qr" ${c.mpSubMethod === "qr" ? "checked" : ""} style="accent-color:#009EE3; margin-right:8px;">Código QR desde la App MP</span>
              <strong>Instantáneo</strong>
            </label>
            <label class="mp-mini-pill" style="cursor:pointer;">
              <span><input type="radio" name="mpSub" value="cuotas" ${c.mpSubMethod === "cuotas" ? "checked" : ""} style="accent-color:#009EE3; margin-right:8px;">3 cuotas sin interés con tarjeta MP</span>
              <strong>3x ${formatARS(totals.total / 3)}</strong>
            </label>
          </div>
        </div>
      `;
    }

    if (c.paymentMethod === "card") {
      const brand = detectCardBrand(c.card.number);
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <strong style="font-size:0.88rem;">Datos de Tarjeta (Ficticios)</strong>
          <button type="button" class="btn-auto-fill" id="btnAutoFillCard">Completar tarjeta de prueba</button>
        </div>

        <div class="visual-card">
          <div class="visual-card-top">
            <div class="card-chip"></div>
            <strong id="vcBrand">${brand}</strong>
          </div>
          <div class="visual-card-number" id="vcNumber">${formatCardDisplay(c.card.number)}</div>
          <div class="visual-card-bottom">
            <span id="vcHolder">${escapeHTML(c.card.holder || "NOMBRE EN TARJETA")}</span>
            <span id="vcExpiry">${escapeHTML(c.card.expiry || "MM/AA")}</span>
          </div>
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="cardNumber">Número de tarjeta</label>
            <input type="text" id="cardNumber" class="input" inputmode="numeric" maxlength="19" placeholder="4532 1234 5678 9010" value="${escapeHTML(c.card.number)}">
          </div>
          <div class="field">
            <label for="cardHolder">Titular como figura en la tarjeta</label>
            <input type="text" id="cardHolder" class="input" placeholder="MARIA LAURA GOMEZ" value="${escapeHTML(c.card.holder)}">
          </div>
        </div>
        <div class="form-grid two-col" style="margin-top:10px;">
          <div class="field">
            <label for="cardExpiry">Vencimiento (MM/AA)</label>
            <input type="text" id="cardExpiry" class="input" inputmode="numeric" maxlength="5" placeholder="08/29" value="${escapeHTML(c.card.expiry)}">
          </div>
          <div class="field">
            <label for="cardCvv">Código de seguridad (CVV)</label>
            <input type="password" id="cardCvv" class="input" inputmode="numeric" maxlength="4" placeholder="123" value="${escapeHTML(c.card.cvv)}">
          </div>
        </div>
        <div class="field" style="margin-top:10px;">
          <label for="cardInstallments">Cuotas</label>
          <select id="cardInstallments" class="select">
            <option value="1" ${c.card.installments === "1" ? "selected" : ""}>1 pago de ${formatARS(totals.total)} (sin interés)</option>
            <option value="3" ${c.card.installments === "3" ? "selected" : ""}>3 cuotas sin interés de ${formatARS(totals.total / 3)}</option>
          </select>
        </div>
      `;
    }

    if (c.paymentMethod === "transfer") {
      return `
        <div>
          <strong style="font-size:0.94rem; color:var(--sage);">¡5% OFF aplicado por Transferencia Bancaria!</strong>
          <p style="font-size:0.84rem; color:var(--ink-secondary); margin-top:4px;">
            Transferí el total al siguiente alias y enviá el comprobante por WhatsApp al confirmar:
          </p>
          <div class="alias-copy-box">
            <div>
              <small style="display:block; font-size:0.72rem; color:var(--ink-muted);">Alias Bancario / CVU (Demo)</small>
              <code>${DATA.business.aliasDemo}</code>
            </div>
            <button type="button" class="btn btn-sage btn-sm" id="btnCopyAlias">${iconSVG("copy", 14)} Copiar</button>
          </div>
          <small style="color:var(--ink-muted);">Titular: Gigi Viandas · ${DATA.business.legal}</small>
        </div>
      `;
    }

    return `
      <div>
        <strong style="font-size:0.94rem;">Abonás en efectivo al recibir o retirar</strong>
        <p style="font-size:0.84rem; color:var(--ink-secondary); margin:4px 0 12px;">
          Si necesitás vuelto, indicalo acá así el repartidor lleva cambio exacto.
        </p>
        <div class="field">
          <label for="cashPayWith">¿Con cuánto abonás? (opcional)</label>
          <input type="text" id="cashPayWith" class="input" placeholder="Ej: Abono justo o con $20.000" value="${escapeHTML(c.cashPayWith)}">
        </div>
      </div>
    `;
  }

  function buildWhatsAppOrderText(order) {
    const lines = [
      `Hola Gigi Viandas! Acabo de realizar un pedido desde la App Web:`,
      `Pedido: ${order.id}`,
      `Nombre: ${order.customer.name}`,
      `Entrega: ${order.deliveryLabel}`,
      `Horario: ${order.customer.slot}`,
      `Medio de pago: ${order.paymentLabel} (${order.paymentStatus})`,
      ``,
      `Detalle:`,
      ...order.items.map((i) => `- ${i.qty}x ${i.title}${i.meta ? ` [${i.meta}]` : ""} (${formatARS(i.unitPrice * i.qty)})`),
      ``,
      `Total: ${formatARS(order.total)}`
    ];
    if (order.customer.notes) {
      lines.push(`Notas: ${order.customer.notes}`);
    }
    return lines.join("\n");
  }

  function finalizeSimulatedOrder() {
    const c = state.checkout;
    if (c.paymentMethod === "card") {
      const digits = (c.card.number || "").replace(/\D/g, "");
      if (digits.length < 12 || !c.card.holder.trim() || !c.card.expiry.trim()) {
        showToast("Completá los datos ficticios de tarjeta o tocá 'Completar tarjeta de prueba'", "default");
        return;
      }
    }

    c.processing = true;
    renderCheckoutModal();

    setTimeout(() => {
      const totals = getCartTotals(c.paymentMethod);
      const zone = DATA.deliveryZones.find((z) => z.id === state.deliveryZone) || DATA.deliveryZones[0];
      const payLabels = {
        mercadopago: "Mercado Pago",
        card: `Tarjeta ${detectCardBrand(c.card.number)} (${c.card.installments} cuota/s)`,
        transfer: "Transferencia Bancaria (5% OFF)",
        cash: "Efectivo al recibir"
      };
      const payStatuses = {
        mercadopago: "Aprobado (Simulación MP)",
        card: "Pago aprobado (Simulación)",
        transfer: "Pendiente de comprobante",
        cash: "Abona al recibir"
      };

      const order = {
        id: "#GV-" + Math.floor(1000 + Math.random() * 9000),
        date: new Date().toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" }),
        customer: { ...c.customer },
        deliveryMode: state.deliveryMode,
        deliveryLabel:
          state.deliveryMode === "delivery"
            ? `Envío a ${c.customer.address} (${zone.label})`
            : "Retiro a metros de la Catedral de Bariloche",
        paymentMethod: c.paymentMethod,
        paymentLabel: payLabels[c.paymentMethod],
        paymentStatus: payStatuses[c.paymentMethod],
        items: state.cart.map((i) => ({ ...i })),
        total: totals.total
      };

      state.orders.unshift(order);
      saveJSON(STORAGE_ORDERS, state.orders.slice(0, 15));
      saveJSON(STORAGE_PREFS, c.customer);

      state.cart = [];
      state.couponCode = "";
      saveJSON(STORAGE_CART, state.cart);
      syncCartBadges();
      renderCartDrawer();

      c.processing = false;
      c.lastOrder = order;
      c.step = 3;
      renderCheckoutModal();
      showToast(`¡Pedido ${order.id} confirmado!`, "success");
    }, 1150);
  }

  /* ------------------------------------------------------------------------
     Modal: Mis Pedidos (Historial)
     ------------------------------------------------------------------------ */
  function renderOrdersModal() {
    const body = document.getElementById("ordersModalBody");
    if (state.orders.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <div style="font-size:2.2rem; margin-bottom:8px;">📋</div>
          <h3>Todavía no hiciste pedidos</h3>
          <p>Cuando completes un pedido de prueba, quedará guardado acá para que puedas consultarlo o repetirlo con un toque.</p>
          <button type="button" class="btn btn-primary btn-sm" data-close-modal="ordersModal">Ir al menú</button>
        </div>`;
      return;
    }

    body.innerHTML = state.orders
      .map(
        (o, idx) => `
      <div class="order-history-card">
        <div class="order-history-top">
          <div>
            <strong>${escapeHTML(o.id)}</strong>
            <small style="display:block; color:var(--ink-muted); font-size:0.76rem;">${escapeHTML(o.date)}</small>
          </div>
          <span class="status-pill">${escapeHTML(o.paymentStatus)}</span>
        </div>
        <div style="font-size:0.84rem; color:var(--ink-secondary); margin-bottom:10px;">
          ${o.items.map((i) => `<div>• ${i.qty}x ${escapeHTML(i.title)}</div>`).join("")}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-top:1px dashed var(--border); padding-top:10px;">
          <strong>Total: ${formatARS(o.total)}</strong>
          <button type="button" class="btn btn-secondary btn-sm" data-repeat-order="${idx}">Repetir pedido</button>
        </div>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     PWA: Detección de app instalada (Android / iOS / PC) y Modal de Instalación
     ------------------------------------------------------------------------ */
  function isRunningStandalone() {
    const mqStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches;
    const iosStandalone = window.navigator.standalone === true;
    const androidTwa = document.referrer.startsWith("android-app://");
    return mqStandalone || iosStandalone || androidTwa;
  }

  function detectDevicePlatform() {
    const ua = navigator.userAgent || "";
    const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    const isIOS = /iPad|iPhone|iPod/.test(ua) || isIPadOS;
    const isAndroid = /Android/i.test(ua);
    const isInAppBrowser = /Instagram|FBAN|FBAV|Line|MicroMessenger/i.test(ua);
    const isIOSSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) && !isInAppBrowser;
    return { isIOS, isAndroid, isIOSSafari, isInAppBrowser };
  }

  function syncInstallButtonVisibility() {
    const installed = isRunningStandalone();
    document.body.classList.toggle("is-standalone", installed);
    const btn = document.getElementById("btnInstallApp");
    if (btn) {
      btn.hidden = installed;
    }
  }

  async function handleInstallClick() {
    if (isRunningStandalone()) {
      syncInstallButtonVisibility();
      return;
    }

    // En Android / Chrome / Edge: disparar instalación nativa directa si está lista
    if (state.deferredInstallPrompt) {
      try {
        const promptEvent = state.deferredInstallPrompt;
        state.deferredInstallPrompt = null;
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === "accepted") {
          syncInstallButtonVisibility();
          showToast("¡Instalando Gigi Viandas en tu dispositivo!", "success");
        }
        return;
      } catch {
        /* fallback al modal de ayuda */
      }
    }

    renderInstallModal();
    openModal("installModal");
  }

  function renderInstallModal() {
    const body = document.getElementById("installModalBody");
    const { isIOS, isIOSSafari, isInAppBrowser } = detectDevicePlatform();
    const canNativePrompt = Boolean(state.deferredInstallPrompt);

    const iosShareSvg = `<span class="ios-share-inline" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg></span>`;

    const iosBlock = `
      <div style="margin-bottom:14px;">
        <div style="font-size:0.86rem; font-weight:800; color:var(--ink); margin-bottom:8px;">🍏 Cómo instalar en iPhone / iPad (iOS)</div>
        ${
          isIOS && isInAppBrowser
            ? `<div class="demo-notice" style="margin-bottom:10px;">${iconSVG("info", 16)}<span>Abriste el enlace desde una app externa (como Instagram). Tocá <strong>⋯</strong> o el ícono de brújula para abrir esta página en <strong>Safari</strong> y poder instalarla.</span></div>`
            : isIOS && !isIOSSafari
            ? `<div class="demo-notice" style="margin-bottom:10px;">${iconSVG("info", 16)}<span>Si estás usando Chrome en iPhone, el ícono <strong>Compartir</strong> ${iosShareSvg} aparece arriba a la derecha junto a la dirección, o abrí el link en <strong>Safari</strong>.</span></div>`
            : ""
        }
        <div class="install-steps-list">
          <div class="install-step-item">
            <span class="install-step-badge">1</span>
            <span>En <strong>Safari</strong>, tocá el botón <strong>Compartir</strong> ${iosShareSvg} en la barra inferior de tu pantalla.</span>
          </div>
          <div class="install-step-item">
            <span class="install-step-badge">2</span>
            <span>Deslizá las opciones hacia abajo y tocá <strong>"Agregar a inicio"</strong> (o <em>Add to Home Screen</em>).</span>
          </div>
          <div class="install-step-item">
            <span class="install-step-badge">3</span>
            <span>Tocá <strong>"Agregar"</strong> arriba a la derecha. ¡Listo! Se abrirá en pantalla completa con el ícono de Gigi Viandas.</span>
          </div>
        </div>
      </div>
    `;

    const androidBlock = `
      <div>
        <div style="font-size:0.86rem; font-weight:800; color:var(--ink); margin-bottom:8px;">📱 Cómo instalar en Android (Chrome)</div>
        <div class="install-steps-list">
          <div class="install-step-item">
            <span class="install-step-badge">1</span>
            <span>Tocá el menú de los <strong>3 puntitos (⋮)</strong> arriba a la derecha en Chrome.</span>
          </div>
          <div class="install-step-item">
            <span class="install-step-badge">2</span>
            <span>Elegí <strong>"Instalar aplicación"</strong> o <strong>"Agregar a la pantalla principal"</strong> y confirmá.</span>
          </div>
        </div>
      </div>
    `;

    body.innerHTML = `
      <div style="text-align:center; margin-bottom:16px;">
        <img src="./assets/apple-touch-icon.png" alt="Ícono Gigi Viandas" style="width:74px; height:74px; margin:0 auto 10px; border-radius:18px; box-shadow:var(--shadow-sm); border:1px solid var(--border);">
        <h4 style="font-family:var(--font-display); font-size:1.22rem; margin-bottom:4px;">Llevá Gigi Viandas en tu pantalla</h4>
        <p style="font-size:0.86rem; color:var(--ink-secondary);">
          Abrila a pantalla completa como una app sin ocupar espacio ni pasar por la tienda.
        </p>
      </div>
      ${
        canNativePrompt
          ? `<button type="button" class="btn btn-primary btn-block" id="btnTriggerNativeInstall" style="margin-bottom:16px;">Instalar App ahora</button>`
          : ""
      }
      ${isIOS ? iosBlock + androidBlock : androidBlock + `<div style="height:14px;"></div>` + iosBlock}
    `;
  }

  /* ------------------------------------------------------------------------
     Control de Overlays, Drawer y Modales
     ------------------------------------------------------------------------ */
  function syncOverlay() {
    const drawerOpen = document.getElementById("cartDrawer").classList.contains("open");
    const modalOpen = Boolean(document.querySelector(".modal.open"));
    document.getElementById("globalOverlay").classList.toggle("open", drawerOpen || modalOpen);
    document.body.style.overflow = drawerOpen || modalOpen ? "hidden" : "";
  }

  function openCartDrawer() {
    closeAllModals();
    renderCartDrawer();
    document.getElementById("cartDrawer").classList.add("open");
    syncOverlay();
  }

  function closeCartDrawer() {
    document.getElementById("cartDrawer").classList.remove("open");
    syncOverlay();
  }

  function openModal(id) {
    closeAllModals();
    document.getElementById(id).classList.add("open");
    syncOverlay();
  }

  function closeAllModals() {
    document.querySelectorAll(".modal.open").forEach((m) => m.classList.remove("open"));
    syncOverlay();
  }

  /* ------------------------------------------------------------------------
     Eventos Globales (Delegación Limpia)
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Search
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    searchInput.addEventListener("input", () => {
      state.search = searchInput.value;
      searchClear.classList.toggle("visible", state.search.length > 0);
      renderDishesGrid();
    });
    searchClear.addEventListener("click", () => {
      state.search = "";
      searchInput.value = "";
      searchClear.classList.remove("visible");
      renderDishesGrid();
      searchInput.focus();
    });

    // Header / Mobile buttons
    document.getElementById("btnOpenCartHeader").addEventListener("click", openCartDrawer);
    document.getElementById("floatingCartBar").addEventListener("click", openCartDrawer);
    document.getElementById("btnMobileCart").addEventListener("click", openCartDrawer);
    document.getElementById("btnOpenOrders").addEventListener("click", () => {
      renderOrdersModal();
      openModal("ordersModal");
    });
    const btnInstall = document.getElementById("btnInstallApp");
    if (btnInstall) {
      btnInstall.addEventListener("click", handleInstallClick);
    }

    // Overlay click closes everything
    document.getElementById("globalOverlay").addEventListener("click", () => {
      closeCartDrawer();
      closeAllModals();
    });

    // Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCartDrawer();
        closeAllModals();
      }
    });

    // Click delegation across document
    document.addEventListener("click", (e) => {
      const target = e.target;

      // Close drawer / modal buttons
      if (target.closest("[data-close-drawer]")) {
        closeCartDrawer();
        return;
      }
      const closeModalBtn = target.closest("[data-close-modal]");
      if (closeModalBtn) {
        closeAllModals();
        return;
      }

      // Day tabs
      const dayTab = target.closest("[data-day-idx]");
      if (dayTab) {
        state.activeDayIndex = Number(dayTab.dataset.dayIdx);
        renderWeeklyMenu();
        return;
      }

      // Categories
      const catBtn = target.closest("[data-cat]");
      if (catBtn) {
        state.category = catBtn.dataset.cat;
        renderCatalogControls();
        renderDishesGrid();
        return;
      }

      // Diet filters
      const dietBtn = target.closest("[data-diet]");
      if (dietBtn) {
        const id = dietBtn.dataset.diet;
        if (state.dietFilters.has(id)) state.dietFilters.delete(id);
        else state.dietFilters.add(id);
        renderCatalogControls();
        renderDishesGrid();
        return;
      }

      // Reset filters
      if (target.closest("#btnResetFilters")) {
        state.search = "";
        state.category = "todos";
        state.dietFilters.clear();
        searchInput.value = "";
        searchClear.classList.remove("visible");
        renderCatalogControls();
        renderDishesGrid();
        return;
      }

      // Quick add dish
      const quickAdd = target.closest("[data-quick-add]");
      if (quickAdd) {
        const dish = DATA.dishes.find((d) => d.id === quickAdd.dataset.quickAdd);
        if (dish) {
          addToCart({
            key: `dish:${dish.id}:estandar:chef:`,
            id: dish.id,
            title: dish.name,
            meta: "Receta casera tradicional",
            image: dish.image,
            unitPrice: dish.price,
            qty: 1,
            isPlan: false
          });
        }
        return;
      }

      // Open dish customization modal
      const openDish = target.closest("[data-open-dish]");
      if (openDish) {
        openDishModal(openDish.dataset.openDish);
        return;
      }

      // Dish modal qty & confirm
      if (target.closest("#dishQtyMinus")) {
        state.dishModalState.qty = Math.max(1, state.dishModalState.qty - 1);
        renderDishModal();
        return;
      }
      if (target.closest("#dishQtyPlus")) {
        state.dishModalState.qty = Math.min(20, state.dishModalState.qty + 1);
        renderDishModal();
        return;
      }
      if (target.closest("#btnConfirmAddDish")) {
        const dish = state.activeDishModal;
        const ms = state.dishModalState;
        const prepObj = DATA.specialPrepOptions.find((o) => o.id === ms.prep) || DATA.specialPrepOptions[0];
        const sideObj = DATA.sideOptions.find((o) => o.id === ms.side) || DATA.sideOptions[0];
        const notes = (document.getElementById("dishNotesInput")?.value || "").trim();
        const metaParts = [prepObj.label];
        if (sideObj.id !== "chef") metaParts.push(sideObj.label);
        if (notes) metaParts.push(`Nota: "${notes}"`);

        addToCart({
          key: `dish:${dish.id}:${prepObj.id}:${sideObj.id}:${notes.toLowerCase()}`,
          id: dish.id,
          title: dish.name,
          meta: metaParts.join(" · "),
          image: dish.image,
          unitPrice: dish.price + prepObj.extra + sideObj.extra,
          qty: ms.qty,
          isPlan: false
        });
        closeAllModals();
        return;
      }

      // Plan profile selector
      const profileBtn = target.closest("[data-plan-profile]");
      if (profileBtn) {
        state.selectedPlanProfile = profileBtn.dataset.planProfile;
        renderPlansSection();
        return;
      }

      // Add plan to cart
      const addPlanBtn = target.closest("[data-add-plan]");
      if (addPlanBtn) {
        const plan = DATA.plans.find((p) => p.id === addPlanBtn.dataset.addPlan);
        const profile = DATA.planProfiles.find((p) => p.id === state.selectedPlanProfile) || DATA.planProfiles[0];
        if (plan) {
          addToCart({
            key: `plan:${plan.id}:${profile.id}`,
            id: plan.id,
            title: `${plan.name} (${plan.unitLabel})`,
            meta: `Modalidad: ${profile.label} · Envío bonificado`,
            image: "./assets/hero-viandas.jpg",
            unitPrice: plan.price,
            qty: 1,
            isPlan: true
          });
          openCartDrawer();
        }
        return;
      }

      // Cart drawer actions
      const delModeBtn = target.closest("[data-delivery-mode]");
      if (delModeBtn) {
        state.deliveryMode = delModeBtn.dataset.deliveryMode;
        syncCartBadges();
        renderCartDrawer();
        return;
      }
      const cartMinus = target.closest("[data-cart-minus]");
      if (cartMinus) {
        updateCartQty(cartMinus.dataset.cartMinus, -1);
        return;
      }
      const cartPlus = target.closest("[data-cart-plus]");
      if (cartPlus) {
        updateCartQty(cartPlus.dataset.cartPlus, 1);
        return;
      }
      const cartRemove = target.closest("[data-cart-remove]");
      if (cartRemove) {
        removeCartItem(cartRemove.dataset.cartRemove);
        return;
      }
      if (target.closest("#btnApplyCoupon")) {
        if (state.couponCode) {
          state.couponCode = "";
          showToast("Cupón quitado");
        } else {
          const code = (document.getElementById("couponInput")?.value || "").trim().toUpperCase();
          if (DATA.business.coupons[code]) {
            state.couponCode = code;
            showToast(`Cupón ${code} aplicado (${DATA.business.coupons[code].label})`, "success");
          } else {
            showToast("Cupón no válido. Probá GIGI10 o BARILOCHE");
          }
        }
        syncCartBadges();
        renderCartDrawer();
        return;
      }
      if (target.closest("#btnProceedCheckout")) {
        openCheckout();
        return;
      }

      // Checkout controls
      const chkDelBtn = target.closest("[data-checkout-delivery]");
      if (chkDelBtn) {
        captureStep1Inputs();
        state.deliveryMode = chkDelBtn.dataset.checkoutDelivery;
        syncCartBadges();
        renderCheckoutModal();
        return;
      }
      if (target.closest("#btnBackToCart")) {
        captureStep1Inputs();
        closeAllModals();
        openCartDrawer();
        return;
      }
      if (target.closest("#btnToStep2")) {
        captureStep1Inputs();
        const c = state.checkout.customer;
        if (!c.name.trim() || !c.phone.trim()) {
          showToast("Por favor completá tu nombre y WhatsApp para continuar");
          return;
        }
        if (state.deliveryMode === "delivery" && !c.address.trim()) {
          showToast("Ingresá tu dirección de entrega en Bariloche");
          return;
        }
        saveJSON(STORAGE_PREFS, c);
        state.checkout.step = 2;
        renderCheckoutModal();
        return;
      }
      if (target.closest("#btnBackStep1")) {
        state.checkout.step = 1;
        renderCheckoutModal();
        return;
      }
      const payMethodBtn = target.closest("[data-pay-method]");
      if (payMethodBtn) {
        state.checkout.paymentMethod = payMethodBtn.dataset.payMethod;
        renderCheckoutModal();
        return;
      }
      if (target.closest("#btnAutoFillCard")) {
        state.checkout.card = {
          number: "4532 8910 2234 5678",
          holder: (state.checkout.customer.name || "MARIA LAURA GOMEZ").toUpperCase(),
          expiry: "09/29",
          cvv: "842",
          installments: state.checkout.card.installments || "1"
        };
        renderCheckoutModal();
        showToast("Tarjeta de prueba completada", "success");
        return;
      }
      if (target.closest("#btnCopyAlias")) {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(DATA.business.aliasDemo).catch(() => {});
        }
        showToast(`Alias "${DATA.business.aliasDemo}" copiado`, "success");
        return;
      }
      if (target.closest("#btnSubmitOrder")) {
        finalizeSimulatedOrder();
        return;
      }

      // Repeat previous order
      const repeatBtn = target.closest("[data-repeat-order]");
      if (repeatBtn) {
        const order = state.orders[Number(repeatBtn.dataset.repeatOrder)];
        if (order) {
          order.items.forEach((item) => addToCart({ ...item }));
          closeAllModals();
          openCartDrawer();
        }
        return;
      }

      // Native PWA install button inside modal
      if (target.closest("#btnTriggerNativeInstall")) {
        closeAllModals();
        handleInstallClick();
        return;
      }
    });

    // Form change & input listeners (delegated)
    document.addEventListener("change", (e) => {
      const t = e.target;
      if (t.name === "dishPrep") {
        state.dishModalState.prep = t.value;
        state.dishModalState.notes = document.getElementById("dishNotesInput")?.value || "";
        renderDishModal();
      } else if (t.name === "dishSide") {
        state.dishModalState.side = t.value;
        state.dishModalState.notes = document.getElementById("dishNotesInput")?.value || "";
        renderDishModal();
      } else if (t.id === "cartZoneSelect" || t.id === "chkZone") {
        state.deliveryZone = t.value;
        syncCartBadges();
        if (t.id === "cartZoneSelect") renderCartDrawer();
        else {
          captureStep1Inputs();
          renderCheckoutModal();
        }
      } else if (t.name === "mpSub") {
        state.checkout.mpSubMethod = t.value;
      } else if (t.id === "cardInstallments") {
        state.checkout.card.installments = t.value;
      }
    });

    document.addEventListener("input", (e) => {
      const t = e.target;
      if (t.id === "cardNumber") {
        const digits = t.value.replace(/\D/g, "").slice(0, 16);
        const formatted = digits.replace(/(.{4})/g, "$1 ").trim();
        t.value = formatted;
        state.checkout.card.number = formatted;
        const vcNum = document.getElementById("vcNumber");
        const vcBrand = document.getElementById("vcBrand");
        if (vcNum) vcNum.textContent = formatCardDisplay(formatted);
        if (vcBrand) vcBrand.textContent = detectCardBrand(formatted);
      } else if (t.id === "cardHolder") {
        state.checkout.card.holder = t.value.toUpperCase();
        const vcH = document.getElementById("vcHolder");
        if (vcH) vcH.textContent = state.checkout.card.holder || "NOMBRE EN TARJETA";
      } else if (t.id === "cardExpiry") {
        const d = t.value.replace(/\D/g, "").slice(0, 4);
        const fmt = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
        t.value = fmt;
        state.checkout.card.expiry = fmt;
        const vcE = document.getElementById("vcExpiry");
        if (vcE) vcE.textContent = fmt || "MM/AA";
      } else if (t.id === "cardCvv") {
        state.checkout.card.cvv = t.value.replace(/\D/g, "").slice(0, 4);
        t.value = state.checkout.card.cvv;
      } else if (t.id === "cashPayWith") {
        state.checkout.cashPayWith = t.value;
      }
    });

    // PWA Install Prompt y detección automática de instalación
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      syncInstallButtonVisibility();
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      document.body.classList.add("is-standalone");
      const btn = document.getElementById("btnInstallApp");
      if (btn) btn.hidden = true;
      closeAllModals();
      showToast("¡Gigi Viandas se instaló en tu dispositivo!", "success");
    });

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    if (standaloneQuery.addEventListener) {
      standaloneQuery.addEventListener("change", syncInstallButtonVisibility);
    }

    // Scrollspy para header desktop y bottom nav móvil
    setupScrollSpy();
  }

  function captureStep1Inputs() {
    const nameEl = document.getElementById("chkName");
    if (!nameEl) return;
    state.checkout.customer = {
      name: nameEl.value,
      phone: document.getElementById("chkPhone")?.value || "",
      address: document.getElementById("chkAddress")?.value || state.checkout.customer.address || "",
      slot: document.getElementById("chkSlot")?.value || state.checkout.customer.slot,
      notes: document.getElementById("chkNotes")?.value || ""
    };
  }

  function setupScrollSpy() {
    const sections = ["inicio", "menu-dia", "catalogo", "planes", "especiales", "como-pedir"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          document.querySelectorAll(".desktop-nav .nav-link").forEach((a) => {
            a.classList.toggle("active", a.dataset.nav === id);
          });
          const mobileMap = {
            inicio: "inicio",
            "menu-dia": "inicio",
            catalogo: "catalogo",
            planes: "planes",
            especiales: "planes",
            "como-pedir": "inicio"
          };
          const mTarget = mobileMap[id] || "inicio";
          document.querySelectorAll(".mobile-bottom-nav .bottom-nav-item").forEach((el) => {
            if (el.dataset.mobileNav !== "pedido") {
              el.classList.toggle("active", el.dataset.mobileNav === mTarget);
            }
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------------ */
  function init() {
    renderWeeklyMenu();
    renderCatalogControls();
    renderDishesGrid();
    renderPlansSection();
    renderSpecialties();
    syncCartBadges();
    syncInstallButtonVisibility();
    bindEvents();
    setupServiceWorker();
  }

  function setupServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
    if (isLocal) {
      // En localhost desregistramos cualquier SW para respetar el modo sin caché de go.bat
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister());
      });
    } else if (window.location.protocol === "https:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
