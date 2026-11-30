/**
 * DALMARE Atelier E-Commerce - Core Interactions & Nile Backend Integration
 * State management, luxury transitions, cart drawer, Nile API synchronization
 */

// 1. PRODUCT CATALOG & LOCAL ASSET MAPPING (Authentic Photoshoot Images)
const PRODUCTS = {
  signature: {
    id: "dalmare-signature",
    name: "DALMARE SIGNATURE",
    collection: "THE DEBUT COLLECTION",
    basePriceNGN: 300000,
    description: "The definitive cross-body silhouette. Hand-sculpted in Italy from velvet French calf suede, adorned with hand-riveted geometric studs, solid brass frogging, and the signature cursive Dalmare metal emblem.",
    details: [
      "Material: 100% French Calfskin Velvet Suede",
      "Lining: Bonded Italian Lambskin Microfiber",
      "Hardware: 24k Gold-Plated Brass & Hand-Polished Palladium",
      "Dimensions: 24.5cm W x 15cm H x 7cm D",
      "Strap: Adjustable & detachable braided suede shoulder strap (48cm - 58cm drop)",
      "Closure: Dual concealed magnetic front flap closures",
      "Interior: Dual main compartments, center zip pocket, dedicated card slot",
      "Crafted in Florence, Italy • Limited Edition Debut Run"
    ],
    variants: [
      {
        id: "yellow",
        name: "Ochre Saffron",
        colorHex: "#C6811A",
        image: "assets/images/bag-yellow.png",
        lifestyleImage: "assets/images/campaign-yellow-model.jpg",
        hardware: "24K Brushed Gold",
        stock: 9,
        tag: "As seen in Debut Campaign"
      },
      {
        id: "black",
        name: "Noir Obsidian",
        colorHex: "#111111",
        image: "assets/images/bag-black.png",
        lifestyleImage: "assets/images/campaign-black-close.jpg",
        hardware: "Polished Palladium & Chrome",
        stock: 5,
        tag: "Limited Runway Edition"
      },
      {
        id: "cognac",
        name: "Cognac Terracotta",
        colorHex: "#6D330E",
        image: "assets/images/bag-cognac.png",
        lifestyleImage: "assets/images/campaign-cognac-close.jpg",
        hardware: "Warm Antique Brass",
        stock: 12,
        tag: "Classic Atelier Tone"
      }
    ]
  }
};

// Campaign Gallery using authentic project photoshoot images
const CAMPAIGN_GALLERY = [
  {
    image: "assets/images/campaign-chandelier.jpg",
    title: "THE TRIO DEBUT",
    subtitle: "Chandelier Salon Presentation"
  },
  {
    image: "assets/images/campaign-cognac-close.jpg",
    title: "MACRO ATELIER",
    subtitle: "Cognac Suede Hand-Stitched Texture"
  },
  {
    image: "assets/images/campaign-black-close.jpg",
    title: "STUDDED FROGGING",
    subtitle: "Obsidian Black Velvet Suede"
  },
  {
    image: "assets/images/campaign-yellow-model.jpg",
    title: "OCHRE SAFFRON",
    subtitle: "Signature Portrait Study"
  },
  {
    image: "assets/images/campaign-cognac-model.jpg",
    title: "TERRACOTTA CLOSE",
    subtitle: "Ceremonial Leather Finish"
  },
  {
    image: "assets/images/campaign-trio-sitting.jpg",
    title: "SALON SEATED",
    subtitle: "The Three Colorways Together"
  }
];

// Currency Exchange Rates (Base: NGN)
const CURRENCIES = {
  NGN: { symbol: "₦", rate: 1, label: "NGN (₦)", locale: "en-NG", fractionDigits: 0 },
  USD: { symbol: "$", rate: 0.00067, label: "USD ($)", locale: "en-US", fractionDigits: 0 },
  EUR: { symbol: "€", rate: 0.00062, label: "EUR (€)", locale: "de-DE", fractionDigits: 0 },
  GBP: { symbol: "£", rate: 0.00053, label: "GBP (£)", locale: "en-GB", fractionDigits: 0 }
};

// App State
let state = {
  currentCurrency: "NGN",
  selectedVariant: PRODUCTS.signature.variants[0],
  nileStore: null,
  cart: [
    {
      productId: "dalmare-signature",
      variantId: "yellow",
      quantity: 1,
      name: "DALMARE SIGNATURE",
      variantName: "Ochre Saffron",
      colorHex: "#C6811A",
      image: "assets/images/bag-yellow.png",
      basePriceNGN: 300000
    }
  ]
};

// Load Cart from LocalStorage if available
try {
  const savedCart = localStorage.getItem("dalmare_cart");
  if (savedCart) {
    state.cart = JSON.parse(savedCart);
  }
} catch (e) {
  console.warn("Storage access restricted");
}

function saveCart() {
  try {
    localStorage.setItem("dalmare_cart", JSON.stringify(state.cart));
  } catch (e) {}
}

// 2. CURRENCY FORMATTER
function formatPrice(amountNGN, currencyKey = state.currentCurrency) {
  const curr = CURRENCIES[currencyKey] || CURRENCIES.NGN;
  const converted = Math.round(amountNGN * curr.rate);
  return `${curr.symbol}${converted.toLocaleString(curr.locale)}`;
}

// 3. UI UPDATERS
function updateVariantDisplay(variant) {
  state.selectedVariant = variant;

  // Update Section 2 active bag indicator
  document.querySelectorAll(".bag-item-card").forEach((card) => {
    const varId = card.getAttribute("data-variant");
    if (varId === variant.id) {
      card.classList.add("active-bag");
      card.style.transform = "translateY(-8px) scale(1.04)";
    } else {
      card.classList.remove("active-bag");
      card.style.transform = "translateY(0) scale(1)";
    }
  });

  // Update Variant Name badge & specs if present
  const variantNameEl = document.getElementById("active-variant-name");
  if (variantNameEl) {
    variantNameEl.textContent = variant.name.toUpperCase();
  }

  const variantStockEl = document.getElementById("active-variant-stock");
  if (variantStockEl) {
    variantStockEl.textContent = `${variant.stock} PIECES AVAILABLE`;
  }
}

function updatePricesInDOM() {
  document.querySelectorAll("[data-price-ngn]").forEach((el) => {
    const ngn = parseFloat(el.getAttribute("data-price-ngn"));
    el.textContent = formatPrice(ngn);
  });
}

function renderCart() {
  const cartContainer = document.getElementById("cart-items-list");
  const cartBadge = document.getElementById("cart-badge-count");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const cartEmpty = document.getElementById("cart-empty-state");
  const cartFooter = document.getElementById("cart-footer");

  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalNGN = state.cart.reduce((sum, item) => sum + item.basePriceNGN * item.quantity, 0);

  if (cartBadge) {
    cartBadge.textContent = totalCount;
    cartBadge.style.display = totalCount > 0 ? "flex" : "none";
  }

  if (cartSubtotal) {
    cartSubtotal.textContent = formatPrice(totalNGN);
  }

  if (!cartContainer) return;

  if (state.cart.length === 0) {
    if (cartEmpty) cartEmpty.style.display = "block";
    if (cartFooter) cartFooter.style.display = "none";
    cartContainer.innerHTML = "";
    return;
  }

  if (cartEmpty) cartEmpty.style.display = "none";
  if (cartFooter) cartFooter.style.display = "block";

  cartContainer.innerHTML = state.cart
    .map(
      (item, idx) => `
    <div class="flex gap-4 py-4 border-b border-stone-200/80 items-center">
      <div class="w-20 h-20 bg-[#F6F1ED] p-2 flex items-center justify-center flex-shrink-0 border border-stone-200">
        <img src="${item.image}" alt="${item.name}" class="max-h-full max-w-full object-contain" />
      </div>
      <div class="flex-1 min-w-0">
        <h4 class="font-serif text-base tracking-wide text-stone-900 truncate">${item.name}</h4>
        <p class="text-[10px] tracking-widest text-stone-500 uppercase mt-0.5">${item.variantName}</p>
        <p class="text-xs font-medium tracking-wider text-stone-800 mt-1">${formatPrice(item.basePriceNGN)}</p>
        <div class="flex items-center gap-3 mt-2">
          <button onclick="decrementCartItem(${idx})" class="w-6 h-6 border border-stone-300 text-stone-600 hover:border-stone-900 flex items-center justify-center text-xs transition-colors">-</button>
          <span class="text-xs font-mono">${item.quantity}</span>
          <button onclick="incrementCartItem(${idx})" class="w-6 h-6 border border-stone-300 text-stone-600 hover:border-stone-900 flex items-center justify-center text-xs transition-colors">+</button>
        </div>
      </div>
      <button onclick="removeCartItem(${idx})" class="text-stone-400 hover:text-stone-900 p-2 text-xs uppercase tracking-widest transition-colors" title="Remove">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
    </div>
  `
    )
    .join("");
}

// 4. CART ACTIONS
window.addToCart = function (variantId = null) {
  // Prefer the active Nile product if loaded
  const p = activeNileProduct;
  if (p) {
    const pid = p.uuid;
    const existing = state.cart.find((item) => item.productId === pid);
    if (existing) {
      existing.quantity += 1;
    } else {
      const imgUrl = getNileProductImage(p);
      state.cart.push({
        productId: pid,
        variantId: pid,
        quantity: 1,
        name: p.name,
        variantName: p.name,
        colorHex: "#C6811A",
        image: imgUrl,
        basePriceNGN: p.price
      });
    }
    saveCart();
    renderCart();
    showToast(`Added ${p.name} to your Bag.`);
    openDrawer("cart-drawer");
    return;
  }

  // Fallback: local static product
  const variant = variantId
    ? PRODUCTS.signature.variants.find((v) => v.id === variantId)
    : state.selectedVariant;

  const existing = state.cart.find(
    (item) => item.productId === PRODUCTS.signature.id && item.variantId === variant.id
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      productId: PRODUCTS.signature.id,
      variantId: variant.id,
      quantity: 1,
      name: PRODUCTS.signature.name,
      variantName: variant.name,
      colorHex: variant.colorHex,
      image: variant.image,
      basePriceNGN: PRODUCTS.signature.basePriceNGN
    });
  }

  saveCart();
  renderCart();
  showToast(`Added DALMARE Signature (${variant.name}) to your Bag.`);
  openDrawer("cart-drawer");
};

window.incrementCartItem = function (index) {
  if (state.cart[index]) {
    state.cart[index].quantity += 1;
    saveCart();
    renderCart();
  }
};

window.decrementCartItem = function (index) {
  if (state.cart[index]) {
    if (state.cart[index].quantity > 1) {
      state.cart[index].quantity -= 1;
    } else {
      state.cart.splice(index, 1);
    }
    saveCart();
    renderCart();
  }
};

window.removeCartItem = function (index) {
  if (state.cart[index]) {
    state.cart.splice(index, 1);
    saveCart();
    renderCart();
    showToast("Item removed from bag.");
  }
};

// 5. TOAST NOTIFICATIONS
let toastTimeout;
window.showToast = function (message) {
  const toast = document.getElementById("toast-notification");
  const msgEl = document.getElementById("toast-message");
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
};

// 6. DRAWERS & MODALS
window.openDrawer = function (id) {
  const backdrop = document.getElementById("drawer-backdrop");
  const drawer = document.getElementById(id);
  if (backdrop && drawer) {
    backdrop.classList.add("open");
    drawer.classList.add("open");
    document.body.style.overflow = "hidden";
  }
};

window.closeDrawers = function () {
  const backdrop = document.getElementById("drawer-backdrop");
  if (backdrop) backdrop.classList.remove("open");

  document.querySelectorAll(".drawer-panel, .drawer-left-panel").forEach((panel) => {
    panel.classList.remove("open");
  });
  document.body.style.overflow = "";
};

window.openQuickView = function () {
  const modal = document.getElementById("quickview-modal");
  const variant = state.selectedVariant;

  const modalImg = document.getElementById("modal-product-img");
  const modalTitle = document.getElementById("modal-product-title");
  const modalPrice = document.getElementById("modal-product-price");
  const modalVariant = document.getElementById("modal-product-variant");
  const modalLifestyle = document.getElementById("modal-lifestyle-img");

  if (modalImg) modalImg.src = variant.image;
  if (modalTitle) modalTitle.textContent = PRODUCTS.signature.name;
  if (modalPrice) modalPrice.textContent = formatPrice(PRODUCTS.signature.basePriceNGN);
  if (modalVariant) modalVariant.textContent = `${variant.name} • ${variant.hardware}`;
  if (modalLifestyle && variant.lifestyleImage) modalLifestyle.src = variant.lifestyleImage;

  if (modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
};

window.closeQuickView = function () {
  const modal = document.getElementById("quickview-modal");
  if (modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
};

// 7. NILE CHECKOUT MODAL & ACTIONS
function populateTransferInstructions(order, shippingFee, total) {
  const bankName = document.getElementById("transfer-account-bank");
  const accountName = document.getElementById("transfer-account-name");
  const accountNumber = document.getElementById("transfer-account-number");
  const orderNumber = document.getElementById("transfer-order-number");
  const transferPanel = document.getElementById("transfer-payment-panel");
  const receiptInput = document.getElementById("transfer-receipt-file");
  const deliveryNote = document.getElementById("checkout-shipping-note");
  const submitButton = document.getElementById("btn-submit-order");

  if (bankName) bankName.textContent = "Moniepoint MFB";
  if (accountName) accountName.textContent = "Dalmare Elegance Designs Businesses";
  if (accountNumber) accountNumber.textContent = "3009551631";
  if (orderNumber) orderNumber.textContent = String(order.id);
  if (transferPanel) transferPanel.classList.remove("hidden");
  if (receiptInput) {
    receiptInput.disabled = false;
    receiptInput.required = true;
  }
  document.querySelectorAll('input[name="payment_method"]').forEach((option) => {
    option.disabled = true;
  });
  if (deliveryNote) {
    deliveryNote.textContent = `Shipping: ${formatPrice(shippingFee)}. Transfer ${formatPrice(total)} and upload your receipt to complete your order.`;
  }
  if (submitButton) {
    submitButton.disabled = false;
    submitButton.textContent = "UPLOAD RECEIPT & COMPLETE ORDER";
  }
}

window.openCheckoutModal = function () {
  closeDrawers();
  if (!window.pendingNileOrder) {
    try {
      const savedPendingOrder = JSON.parse(sessionStorage.getItem("dalmare_pending_transfer_order") || "null");
      if (savedPendingOrder?.order?.id) {
        window.pendingNileOrder = savedPendingOrder.order;
        window.pendingTransferItems = savedPendingOrder.items || [];
        window.pendingTransferShippingFee = Number(savedPendingOrder.shippingFee || 0);
        window.pendingTransferTotal = Number(savedPendingOrder.total || 0);
      }
    } catch {}
  }
  window.pendingTransferOrderReady = Boolean(window.pendingNileOrder);
  const modal = document.getElementById("checkout-modal");
  const checkoutSummary = document.getElementById("checkout-order-summary");
  const checkoutTotal = document.getElementById("checkout-total-price");

  const summaryItems = window.pendingTransferOrderReady ? window.pendingTransferItems : state.cart;
  const totalNGN = window.pendingTransferOrderReady
    ? window.pendingTransferTotal
    : state.cart.reduce((sum, item) => sum + item.basePriceNGN * item.quantity, 0);

  if (checkoutTotal) {
    checkoutTotal.textContent = formatPrice(totalNGN);
  }

  if (checkoutSummary) {
    checkoutSummary.innerHTML = summaryItems
      .map(
        (item) => `
      <div class="flex justify-between items-center text-xs py-1.5 border-b border-stone-100">
        <span class="text-stone-700">${item.name} (${item.variantName}) × ${item.quantity}</span>
        <span class="font-medium text-stone-900 font-mono">${formatPrice(item.basePriceNGN * item.quantity)}</span>
      </div>
    `
      )
      .join("");
    if (window.pendingTransferOrderReady) {
      checkoutSummary.insertAdjacentHTML("beforeend", `
        <div data-shipping-row class="flex justify-between items-center text-xs py-2 mt-1 border-t border-stone-200">
          <span class="text-stone-700">Shipping</span>
          <span class="font-medium text-stone-900 font-mono">${formatPrice(window.pendingTransferShippingFee)}</span>
        </div>
      `);
    }
  }

  if (window.pendingTransferOrderReady) {
    populateTransferInstructions(
      window.pendingNileOrder,
      window.pendingTransferShippingFee,
      window.pendingTransferTotal
    );
  }

  if (modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
};

window.closeCheckoutModal = function () {
  const modal = document.getElementById("checkout-modal");
  if (modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
};

window.handleCheckoutSubmit = async function (e) {
  e.preventDefault();
  const form = e.target;
  const name = form.elements.namedItem("customer_name").value.trim();
  const email = form.elements.namedItem("customer_email").value.trim();
  const phone = form.elements.namedItem("customer_phone").value.trim();
  const address = form.elements.namedItem("customer_address").value.trim();
  const stateVal = form.elements.namedItem("customer_state").value;
  const paymentMethod = form.querySelector('input[name="payment_method"]:checked')?.value || "bank_transfer";
  const submitButton = document.getElementById("btn-submit-order");
  const originalButtonText = submitButton?.textContent;
  const receiptInput = form.elements.namedItem("transfer-receipt-file");
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = window.pendingTransferOrderReady
      ? "UPLOADING RECEIPT…"
      : "CREATING YOUR ORDER…";
  }

  try {
    if (window.pendingTransferOrderReady) {
      const receipt = receiptInput?.files?.[0];
      if (!receipt) throw new Error("Choose your transfer receipt to complete the order.");
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
      if (!allowedTypes.includes(receipt.type)) {
        throw new Error("Upload a JPG, PNG, WebP, or PDF receipt.");
      }
      if (receipt.size > 4 * 1024 * 1024) {
        throw new Error("The receipt must be 4 MB or smaller.");
      }

      const response = await fetch(`/api/receipt-upload?orderId=${encodeURIComponent(window.pendingNileOrder.id)}`, {
        method: "POST",
        headers: { "Content-Type": receipt.type },
        body: receipt
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "We could not upload your receipt. Please try again.");
      }

      try {
        sessionStorage.removeItem("dalmare_pending_transfer_order");
        localStorage.setItem("dalmare_cart", "[]");
      } catch {}
      const confirmationUrl = new URL("/order-confirmation.html", window.location.origin);
      confirmationUrl.searchParams.set("orderId", String(window.pendingNileOrder.id));
      window.location.assign(confirmationUrl.toString());
      return;
    }

    const store = await window.nileClient.getStore();
    if (!store?.success || !store.responseObject) {
      throw new Error("Could not load checkout settings. Please refresh and try again.");
    }
    const shippingSettings = store.responseObject.settings?.shipping || {};
    const normalizeShippingValue = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    const countryMatches = (zone) => {
      const zoneCountry = normalizeShippingValue(zone.country);
      return !zoneCountry || ["nigeria", "ng"].includes(zoneCountry);
    };

    let products = [
      ...nileProducts,
      ...(activeNileProduct && !nileProducts.some((p) => p.uuid === activeNileProduct.uuid)
        ? [activeNileProduct]
        : [])
    ];
    if (!products.length) {
      const catalog = await window.nileClient.getProducts({ limit: 12 });
      if (!catalog?.success) {
        throw new Error(
          catalog?.error?.message ||
          catalog?.error ||
          catalog?.message ||
          "Could not load the live product catalog. Please refresh and try again."
        );
      }
      products = catalog.responseObject?.products || [];
      nileProducts = products;
      activeNileProduct = products[0] || null;
    }
    const items = state.cart.map((item) => {
      const product = products.find((p) =>
        p.uuid === item.nileUuid ||
        p.uuid === item.productId ||
        p.name === item.name ||
        p.name.replace(/\s+[—-]\s+.*$/, "") === item.name
      ) || (products.length === 1 && item.name.toUpperCase().includes("DALMARE SIGNATURE")
        ? products[0]
        : null);

      if (!product?.uuid) {
        throw new Error(`Could not match "${item.name}" to a live product. Refresh the page and try again.`);
      }

      return {
        productId: product.uuid,
        productName: product.name,
        productPrice: Number(item.basePriceNGN || product.discountedPrice || product.price),
        quantity: Number(item.quantity)
      };
    });

    if (!items.length || items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) {
      throw new Error("Your bag is empty or has an invalid quantity.");
    }

    const subtotalAmount = items.reduce((sum, item) => sum + item.productPrice * item.quantity, 0);
    const zones = Array.isArray(shippingSettings.zones) ? shippingSettings.zones : [];
    const selectedZone = zones.find((zone) =>
      countryMatches(zone) && normalizeShippingValue(zone.state) === normalizeShippingValue(stateVal)
    ) || zones.find((zone) =>
      countryMatches(zone) && !zone.state && /everywhere|nationwide|allnigeria/.test(normalizeShippingValue(zone.name))
    );
    if (shippingSettings.feeActive && !selectedZone) {
      throw new Error(`No shipping rate is configured for ${stateVal}. Please contact the store before placing this order.`);
    }
    const freeShippingThreshold = Number(shippingSettings.freeShippingThreshold || 0);
    let shippingFee = shippingSettings.feeActive ? Number(selectedZone?.fee || 0) : 0;
    if (freeShippingThreshold > 0 && subtotalAmount >= freeShippingThreshold) shippingFee = 0;

    if (!window.pendingNileOrder) {
      const checkout = await window.nileClient.createCheckout({
        name,
        email,
        phone,
        address,
        state: stateVal,
        city: stateVal === "Lagos" ? "Lagos" : stateVal,
        country: "NG",
        shippingFee,
        shippingZoneName: selectedZone?.name || "",
        subtotalAmount,
        grandTotal: subtotalAmount + shippingFee,
        items
      });
      if (!checkout?.success || !checkout.responseObject?.id) {
        throw new Error(
          checkout?.error?.message ||
          checkout?.error ||
          checkout?.message ||
          "We could not create your order. Please try again."
        );
      }
      window.pendingNileOrder = checkout.responseObject;
    }
    const nileOrder = window.pendingNileOrder;

    const confirmedShippingFee = Number(nileOrder.shippingFee);
    if (!Number.isFinite(confirmedShippingFee) || confirmedShippingFee !== shippingFee) {
      throw new Error("The shipping fee was not applied to this order. Please reopen checkout or contact us.");
    }
    const serverTotal = Number(nileOrder.grandTotal ?? nileOrder.amountDue);
    if (!Number.isFinite(serverTotal) || serverTotal <= 0) {
      throw new Error("We could not confirm the order total. Please contact the store before transferring.");
    }

    if (paymentMethod === "whatsapp") {
      const whatsappUrl = window.nileClient.getWhatsAppCheckoutUrl(state.cart, {
        name,
        email,
        phone,
        address,
        state: stateVal,
        orderId: nileOrder.id,
        shippingFee,
        grandTotal: serverTotal
      });
      window.location.assign(whatsappUrl);
      return;
    }

    window.pendingTransferItems = state.cart.map((item) => ({
      name: item.name,
      variantName: item.variantName,
      quantity: item.quantity,
      basePriceNGN: item.basePriceNGN
    }));
    window.pendingTransferShippingFee = shippingFee;
    window.pendingTransferTotal = serverTotal;
    try {
      sessionStorage.setItem("dalmare_pending_transfer_order", JSON.stringify({
        order: { id: nileOrder.id },
        items: window.pendingTransferItems,
        shippingFee,
        total: serverTotal
      }));
    } catch {}
    const checkoutSummary = document.getElementById("checkout-order-summary");
    const checkoutTotal = document.getElementById("checkout-total-price");
    if (checkoutSummary) {
      checkoutSummary.querySelector("[data-shipping-row]")?.remove();
      checkoutSummary.insertAdjacentHTML("beforeend", `
        <div data-shipping-row class="flex justify-between items-center text-xs py-2 mt-1 border-t border-stone-200">
          <span class="text-stone-700">Shipping</span>
          <span class="font-medium text-stone-900 font-mono">${formatPrice(shippingFee)}</span>
        </div>
      `);
    }
    if (checkoutTotal && Number.isFinite(serverTotal)) {
      checkoutTotal.textContent = formatPrice(serverTotal);
    }

    const deliveryNote = document.getElementById("checkout-shipping-note");
    if (deliveryNote) {
      deliveryNote.textContent = `Shipping: ${formatPrice(shippingFee)}. Review the total and confirm to see transfer details.`;
    }

    window.pendingTransferOrderReady = true;
    populateTransferInstructions(nileOrder, shippingFee, serverTotal);
  } catch (error) {
    showToast(String(error?.message || "Could not complete your order. Please try again."));
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = window.pendingTransferOrderReady
        ? "UPLOAD RECEIPT & COMPLETE ORDER"
        : originalButtonText || "CREATE ORDER & SHOW TRANSFER DETAILS";
    }
  }
};

// 8. NILE STORE SYNCHRONIZATION + PRODUCT RENDERING
async function syncNileBackend() {
  try {
    const storeRes = await window.nileClient.getStore();
    if (storeRes && storeRes.success && storeRes.responseObject) {
      state.nileStore = storeRes.responseObject;
      const store = storeRes.responseObject;
      document.querySelectorAll(".nile-store-name").forEach((el) => (el.textContent = store.name || "DALMARE"));
      document.querySelectorAll(".nile-store-phone").forEach((el) => (el.textContent = store.contact?.phone || "+2348146891037"));
      document.querySelectorAll(".nile-store-email").forEach((el) => {
        el.textContent = "Dalmarecom@gmail.com";
        if (el.tagName === "A") el.setAttribute("href", "mailto:Dalmarecom@gmail.com");
      });
    }
  } catch (err) {
    console.warn("Could not sync with Nile API:", err);
  }

  // Load & render live Nile products in the signature section
  await loadNileProducts();
  await loadNileCollectionProducts();
}

// Local fallback images keyed by rough name matching
const LOCAL_FALLBACK_IMAGES = {
  sol:    "assets/images/bag-yellow.png",
  yellow: "assets/images/bag-yellow.png",
  ochre:  "assets/images/bag-yellow.png",
  noir:   "assets/images/bag-black.png",
  black:  "assets/images/bag-black.png",
  cognac: "assets/images/bag-cognac.png",
  brown:  "assets/images/bag-cognac.png",
  default:"assets/images/bag-yellow.png"
};

function getLocalFallback(name = "") {
  const lower = name.toLowerCase();
  for (const [key, path] of Object.entries(LOCAL_FALLBACK_IMAGES)) {
    if (key !== "default" && lower.includes(key)) return path;
  }
  return LOCAL_FALLBACK_IMAGES.default;
}

function getNileProductImage(product) {
  const imageValue = product?.imageUrl || product?.imageUrls;
  if (Array.isArray(imageValue)) return imageValue[0] || getLocalFallback(product?.name);
  if (typeof imageValue === "string") {
    try {
      const parsed = JSON.parse(imageValue);
      if (Array.isArray(parsed)) return parsed[0] || getLocalFallback(product?.name);
      if (typeof parsed === "string") return parsed;
    } catch {}
    return imageValue || getLocalFallback(product?.name);
  }
  return getLocalFallback(product?.name);
}

// Active Nile product state
let nileProducts = [];
let activeNileProduct = null;

function formatNGN(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

async function loadNileProducts() {
  const grid = document.getElementById("nile-products-grid");
  const loading = document.getElementById("products-loading");
  if (!grid) return;

  try {
    const res = await window.nileClient.getProducts({ limit: 12 });
    const products = res?.responseObject?.products || [];

    if (!products.length) {
      // No live products yet — keep existing static markup if present, just hide loading
      if (loading) loading.style.display = "none";
      return;
    }

    nileProducts = products;
    activeNileProduct = products[0];
    const isSingleProduct = products.length === 1;
    grid.classList.toggle("grid-cols-2", !isSingleProduct);
    grid.classList.toggle("grid-cols-1", isSingleProduct);
    grid.classList.toggle("md:grid-cols-3", !isSingleProduct);
    grid.classList.toggle("max-w-4xl", !isSingleProduct);
    grid.classList.toggle("max-w-md", isSingleProduct);

    // Render product cards
    grid.innerHTML = products.map((p, i) => {
      const imgUrl = getNileProductImage(p);

      const stock = p.stock || 0;
      const isFirst = i === 0;
      return `
        <div
          class="nile-product-card ${isFirst ? "active-bag" : ""} group flex flex-col items-center p-4 cursor-pointer transition-all duration-300"
          data-product-uuid="${p.uuid}"
          data-product-idx="${i}"
          onclick="selectNileProduct(${i})"
          role="button" tabindex="0"
        >
          <div class="relative w-full aspect-[4/5] flex items-center justify-center overflow-hidden">
            <img
              src="${imgUrl}"
              alt="${p.name}"
              class="w-full h-full nile-product-image transition-transform duration-300"
              onerror="this.src='${getLocalFallback(p.name)}'"
            />
            ${p.isSoldOut ? `<span class="absolute top-2 left-2 bg-stone-900 text-white text-[9px] tracking-widest uppercase px-2 py-0.5 rounded">Sold Out</span>` : ""}
          </div>
          <p class="text-[10px] tracking-ultra text-stone-500 uppercase mt-3 font-medium text-center">${p.name}</p>
          <p class="text-[10px] text-stone-400 mt-0.5">${formatNGN(p.price)}</p>
        </div>`;
    }).join("");

    // Show first product info
    renderActiveNileProduct(0);

  } catch (err) {
    console.warn("Could not load Nile products:", err);
    if (loading) loading.style.display = "none";
  }
}

function escapeCatalogText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

async function loadNileCollectionProducts() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;

  const count = document.getElementById("catalog-product-count");
  try {
    const response = await window.nileClient.getProducts({ limit: 100 });
    if (!response?.success) {
      throw new Error(response?.error?.message || response?.error || response?.message || "Could not load the Nile catalog.");
    }

    const products = response.responseObject?.products || [];
    nileProducts = products;
    if (count) count.textContent = `${products.length} ${products.length === 1 ? "PRODUCT" : "PRODUCTS"}`;

    if (!products.length) {
      grid.innerHTML = '<p class="col-span-2 md:col-span-3 text-center py-16 text-xs tracking-widest uppercase text-stone-400">No products are currently available.</p>';
      return;
    }

    grid.innerHTML = products.map((product, index) => {
      const name = escapeCatalogText(product.name || "DALMARE PRODUCT");
      const image = escapeCatalogText(getNileProductImage(product));
      const productUrl = `product.html?id=${encodeURIComponent(product.uuid || "")}`;
      const safeProductUrl = escapeCatalogText(productUrl);
      const price = Number(product.discountedPrice ?? product.price);
      const priceLabel = Number.isFinite(price) ? formatNGN(price) : "PRICE ON REQUEST";
      const hasStock = product.stock !== undefined && product.stock !== null && Number.isFinite(Number(product.stock));
      const stock = hasStock ? Number(product.stock) : null;
      const soldOut = product.isSoldOut === true || (hasStock && stock <= 0);
      const availability = soldOut ? "SOLD OUT" : hasStock ? `${stock} ${stock === 1 ? "PIECE" : "PIECES"} AVAILABLE` : "AVAILABLE";
      const availabilityClass = soldOut ? "text-stone-500" : "text-emerald-700";

      return `
        <article class="catalog-card group bg-white rounded border border-stone-200/80 p-3 md:p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-300">
          <div>
            <a href="${safeProductUrl}" class="block aspect-square overflow-hidden rounded bg-[#FAF7F4] mb-4 md:mb-6 p-2 md:p-4 flex items-center justify-center">
              <img src="${image}" alt="${name}" loading="lazy" class="w-full h-full object-contain" onerror="this.src='${escapeCatalogText(getLocalFallback(product.name))}'" />
            </a>
            <div class="flex flex-wrap justify-between items-baseline gap-x-2 mb-1">
              <span class="text-[9px] md:text-[10px] tracking-ultra text-dalmare-gold font-semibold uppercase">DALMARE ATELIER</span>
              <span class="text-[9px] text-emerald-700 font-mono font-medium ${availabilityClass}">${availability}</span>
            </div>
            <h2 class="font-serif text-lg md:text-2xl text-stone-900 mb-1"><a href="${safeProductUrl}" class="hover:underline">${name}</a></h2>
            <p class="text-base font-sans tracking-widest text-stone-950 font-medium mb-5">${priceLabel}</p>
          </div>
          <div class="flex gap-2">
            <a href="${safeProductUrl}" class="btn-luxury-dark flex-1 py-3 text-[10px] tracking-luxury text-center">VIEW PIECE</a>
            <button onclick="addNileProductToCart(${index})" class="btn-luxury-solid px-3 md:px-5 py-3 text-[10px] tracking-luxury" ${soldOut ? "disabled aria-disabled=\"true\"" : ""}>+ BAG</button>
          </div>
        </article>`;
    }).join("");
  } catch (error) {
    console.warn("Could not load the live Nile collection:", error);
    if (count) count.textContent = "LIVE CATALOG UNAVAILABLE";
    grid.innerHTML = '<p class="col-span-2 md:col-span-3 text-center py-16 text-xs tracking-widest uppercase text-stone-500">We could not load the live collection. Please refresh to try again.</p>';
  }
}

window.addNileProductToCart = function (index) {
  const product = nileProducts[index];
  if (!product) return;
  activeNileProduct = product;
  window.addToCart();
};

window.selectNileProduct = function(idx) {
  // Deactivate all cards
  document.querySelectorAll(".nile-product-card").forEach((c) => c.classList.remove("active-bag"));
  // Activate selected
  const cards = document.querySelectorAll(".nile-product-card");
  if (cards[idx]) cards[idx].classList.add("active-bag");
  renderActiveNileProduct(idx);
};

function renderActiveNileProduct(idx) {
  const p = nileProducts[idx];
  if (!p) return;
  activeNileProduct = p;

  const stock = p.stock || 0;
  const priceEl = document.getElementById("active-product-price");
  const linkEl  = document.getElementById("active-product-link");

  if (priceEl) {
    priceEl.textContent = formatNGN(p.price);
    priceEl.setAttribute("data-price-ngn", p.price);
  }
  if (linkEl) linkEl.href = `product.html?id=${p.uuid}`;

  // Update the cart active product reference
  state.selectedVariant = {
    id: p.uuid,
    name: p.name,
    colorHex: "#C6811A",
    image: getNileProductImage(p),
    stock: p.stock || 0,
    nileUuid: p.uuid,
    basePriceNGN: p.price
  };

  // Sync the global PRODUCTS.signature for addToCart compatibility
  PRODUCTS.signature.variants[0] = {
    ...PRODUCTS.signature.variants[0],
    id: p.uuid,
    name: p.name,
    nileUuid: p.uuid,
    stock: p.stock,
    basePriceNGN: p.price,
    image: state.selectedVariant.image
  };
  PRODUCTS.signature.name = p.name;
  PRODUCTS.signature.basePriceNGN = p.price;
}

// 9. INITIALIZATION ON DOM LOAD
document.addEventListener("DOMContentLoaded", () => {
  // Navigation scroll behavior
  const nav = document.getElementById("main-nav");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  });

  // Currency select handler
  const currencySelect = document.getElementById("currency-selector");
  if (currencySelect) {
    currencySelect.value = state.currentCurrency;
    currencySelect.addEventListener("change", (e) => {
      state.currentCurrency = e.target.value;
      updatePricesInDOM();
      renderCart();
      showToast(`Currency updated to ${state.currentCurrency}`);
    });
  }

  // Bag cards interactive selection
  document.querySelectorAll(".bag-item-card").forEach((card) => {
    card.addEventListener("click", () => {
      const variantId = card.getAttribute("data-variant");
      const variant = PRODUCTS.signature.variants.find((v) => v.id === variantId);
      if (variant) {
        updateVariantDisplay(variant);
      }
    });
  });

  // Set default variant
  updateVariantDisplay(PRODUCTS.signature.variants[0]);
  updatePricesInDOM();
  renderCart();

  // Scroll Reveal Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll(".reveal-on-scroll").forEach((el) => observer.observe(el));

  // Sync with Nile Backend
  syncNileBackend();

});
