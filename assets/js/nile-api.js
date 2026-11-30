/**
 * NILE E-COMMERCE STOREFRONT API CLIENT
 * Official integration for DALMARE (https://dalmare.nile.ng)
 * Docs: https://app.nile.ng/docs
 */

const NILE_CONFIG = {
  apiKey: "pk_live_zFBQA6lNxSs9_0j1q25wut4jC6xFVaTRrE8MC1NK9ek",
  baseUrl: "https://api.nile.ng/storefront/v1",
  storeUrl: "dalmare",
  hostedDomain: "https://dalmare.nile.ng",
  merchantPhone: "+2348146891037",
  merchantWhatsApp: "2348146891037",
  merchantEmail: "Dalmarecom@gmail.com",
  storeName: "DALMARE",
  currency: "NGN",
  country: "Nigeria"
};

class NileStorefrontClient {
  constructor(config = NILE_CONFIG) {
    this.config = config;
    this.cartId = this.getStoredCartId();
    this.storeData = null;
  }

  getStoredCartId() {
    try {
      return localStorage.getItem("nile_cart_id") || null;
    } catch (e) {
      return null;
    }
  }

  setStoredCartId(id) {
    this.cartId = id;
    try {
      localStorage.setItem("nile_cart_id", id);
    } catch (e) {}
  }

  getHeaders() {
    const headers = {
      "Accept": "application/json",
      "x-api-key": this.config.apiKey
    };
    if (this.cartId) {
      headers["x-anonymous-cart-id"] = this.cartId;
    }
    return headers;
  }

  async request(path, options = {}) {
    const url = `${this.config.baseUrl}${path}`;
    const headers = { ...this.getHeaders(), ...(options.headers || {}) };
    if (options.body !== undefined) {
      headers["Content-Type"] = headers["Content-Type"] || "application/json";
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      // Capture new cart ID from headers if present
      const returnedCartId = response.headers.get("x-anonymous-cart-id");
      if (returnedCartId) {
        this.setStoredCartId(returnedCartId);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn(`[Nile API] Request to ${path} encountered:`, error.message);
      return { success: false, error: error.message };
    }
  }

  // 1. Store Metadata & Status
  async getStore() {
    const res = await this.request("/store");
    if (res.success && res.responseObject) {
      this.storeData = res.responseObject;
    }
    return res;
  }

  async getStatus() {
    return await this.request("/status");
  }

  // 2. Catalog & Products
  async getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    const path = `/products${query ? "?" + query : ""}`;
    return await this.request(path);
  }

  async getProduct(uuid) {
    return await this.request(`/products/${uuid}`);
  }

  async getCategories() {
    return await this.request("/categories");
  }

  // 3. Server-side Cart Management
  async getCart() {
    const res = await this.request("/cart");
    if (res.success && res.responseObject && res.responseObject.cartId) {
      this.setStoredCartId(res.responseObject.cartId);
    }
    return res;
  }

  async addItemToCart({ productId, quantity = 1, isVariant = false, variantId = null, customizationData = null }) {
    const body = {
      productId,
      quantity,
      isVariant,
      ...(variantId ? { variantId } : {}),
      ...(customizationData ? { customizationData } : {})
    };

    const res = await this.request("/cart/items", {
      method: "POST",
      body: JSON.stringify(body)
    });

    if (res.success && res.responseObject && res.responseObject.cartId) {
      this.setStoredCartId(res.responseObject.cartId);
    }
    return res;
  }

  async removeItemFromCart(productId) {
    return await this.request(`/cart/items/${productId}`, {
      method: "DELETE"
    });
  }

  async clearCart() {
    return await this.request("/cart/items", {
      method: "DELETE"
    });
  }

  // 4. Order Checkout & Payment
  async createCheckout(orderData) {
    const cartRes = await this.getCart();
    if (!cartRes?.success || !this.cartId) {
      return {
        success: false,
        error: cartRes?.error || cartRes?.message || "Could not create a Nile cart."
      };
    }

    const payload = {
      customerFullName: orderData.name,
      customerEmail: orderData.email,
      customerPhone: orderData.phone,
      customerCity: orderData.city || "Lagos",
      customerState: orderData.state || "Lagos",
      customerCountry: orderData.country || "NG",
      cartId: this.cartId,
      currency: "NGN",
      salesChannel: "Headless",
      shippingFee: Number(orderData.shippingFee || 0),
      shippingAddress: orderData.address || "Victoria Island, Lagos",
      shippingZoneName: orderData.shippingZoneName || "",
      subtotalAmount: Number(orderData.subtotalAmount || 0),
      grandTotal: Number(orderData.grandTotal || 0),
      items: orderData.items || []
    };

    return await this.request("/checkout", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  async startPayment(orderId) {
    return await this.request(`/checkout/${orderId}/payment`, {
      method: "POST",
      body: JSON.stringify({ orderId: Number(orderId) })
    });
  }

  // 5. WhatsApp Direct Checkout (Official Nile Merchant integration)
  getWhatsAppCheckoutUrl(cart, customer = {}) {
    const subtotalNGN = cart.reduce((sum, item) => sum + (item.basePriceNGN || 300000) * item.quantity, 0);
    const shippingFee = Number(customer.shippingFee || 0);
    const totalNGN = Number(customer.grandTotal || (subtotalNGN + shippingFee));
    const formattedTotal = "₦" + totalNGN.toLocaleString("en-NG");

    let message = `*DALMARE LUXURY ATELIER — NEW ORDER INQUIRY*\n`;
    message += `_Via the DALMARE online boutique_\n\n`;
    message += `*CLIENT DETAILS:*\n`;
    if (customer.name) message += `• Name: ${customer.name}\n`;
    if (customer.email) message += `• Email: ${customer.email}\n`;
    if (customer.phone) message += `• Phone: ${customer.phone}\n`;
    if (customer.address) message += `• Delivery Address: ${customer.address}\n`;
    if (customer.state) message += `• State: ${customer.state}\n`;
    if (customer.orderId) message += `• DALMARE Order Reference: ${customer.orderId}\n`;
    message += "\n";

    message += `*ORDER ITEMS:*\n`;
    cart.forEach((item, i) => {
      message += `${i + 1}. *${item.name}* (${item.variantName || "Signature"})\n`;
      message += `   Qty: ${item.quantity} × ₦${(item.basePriceNGN || 300000).toLocaleString("en-NG")}\n`;
    });

    message += `\n*SHIPPING:* ${shippingFee > 0 ? "₦" + shippingFee.toLocaleString("en-NG") : "Complimentary Insured Delivery"}\n`;
    message += `\n*TOTAL AMOUNT:* ${formattedTotal}\n`;
    message += `*AUTHENTICITY:* Includes Serialized NFC Guarantee & Signature Box\n\n`;
    message += `Please confirm availability and dispatch schedule.`;

    const encoded = encodeURIComponent(message);
    return `https://wa.me/${this.config.merchantWhatsApp}?text=${encoded}`;
  }
}

// Global Nile API instance
window.nileClient = new NileStorefrontClient();
