/**
 * SportZone - Shopping Cart Page JavaScript
 * Handles cart items management, calculations, and checkout
 */

(function() {
  'use strict';

  // ========================================
  // Configuration
  // ========================================

  const CONFIG = {
    cartKey: 'sportzone_cart',
    shippingMethods: {
      standard: { label: 'Standard Shipping (5-7 days)', cost: 10.00 },
      express: { label: 'Express Shipping (2-3 days)', cost: 25.00 },
      overnight: { label: 'Overnight Shipping', cost: 50.00 }
    },
    taxRate: 0.08,
    promoCodeDiscount: {
      'WELCOME10': 0.10,
      'SUMMER20': 0.20,
      'SAVE15': 0.15
    }
  };

  // ========================================
  // State
  // ========================================

  let cartState = {
    cart: [],
    subtotal: 0,
    shipping: 10.00,
    tax: 0,
    discount: 0,
    total: 0,
    shippingMethod: 'standard',
    appliedPromoCode: null
  };

  // ========================================
  // DOM Elements
  // ========================================

  const elements = {
    cartContainer: document.querySelector('[data-cart-items]'),
    emptyCartMessage: document.querySelector('[data-empty-cart]'),
    subtotalElement: document.querySelector('[data-subtotal]'),
    shippingElement: document.querySelector('[data-shipping]'),
    taxElement: document.querySelector('[data-tax]'),
    discountElement: document.querySelector('[data-discount]'),
    totalElement: document.querySelector('[data-total]'),
    promoCodeInput: document.querySelector('input[name="promo-code"]'),
    promoCodeBtn: document.querySelector('[data-apply-promo]'),
    promoCodeError: document.querySelector('[data-promo-error]'),
    shippingRadios: document.querySelectorAll('input[name="shipping"]'),
    checkoutBtn: document.querySelector('[data-checkout]'),
    continueShoppingBtn: document.querySelector('[data-continue-shopping]'),
    clearCartBtn: document.querySelector('[data-clear-cart]'),
    cartSummary: document.querySelector('[data-cart-summary]')
  };

  // ========================================
  // Load Cart
  // ========================================

  function loadCart() {
    cartState.cart = JSON.parse(localStorage.getItem(CONFIG.cartKey)) || [];
    renderCart();
    calculateTotals();
  }

  // ========================================
  // Render Cart Items
  // ========================================

  function renderCart() {
    if (cartState.cart.length === 0) {
      if (elements.cartContainer) {
        elements.cartContainer.innerHTML = '';
      }
      if (elements.emptyCartMessage) {
        elements.emptyCartMessage.style.display = 'block';
      }
      if (elements.cartSummary) {
        elements.cartSummary.style.display = 'none';
      }
      return;
    }

    if (elements.emptyCartMessage) {
      elements.emptyCartMessage.style.display = 'none';
    }

    if (elements.cartSummary) {
      elements.cartSummary.style.display = 'block';
    }

    if (elements.cartContainer) {
      elements.cartContainer.innerHTML = cartState.cart.map((item, index) =>
        createCartItemElement(item, index)
      ).join('');

      // Attach event listeners
      attachCartItemListeners();
    }
  }

  function createCartItemElement(item, index) {
    const itemTotal = item.price * item.quantity;

    return `
      <div class="cart-item" data-item-index="${index}">
        <div class="cart-item-image">
          <img src="${item.image || 'https://via.placeholder.com/100'}" alt="${escapeHtml(item.name)}" loading="lazy">
        </div>
        <div class="cart-item-details">
          <h3 class="cart-item-name">${escapeHtml(item.name)}</h3>
          <div class="cart-item-variants">
            ${item.size ? `<span class="variant-badge">Size: ${escapeHtml(item.size)}</span>` : ''}
            ${item.color ? `<span class="variant-badge">Color: ${escapeHtml(item.color)}</span>` : ''}
          </div>
          <p class="cart-item-price">$${item.price.toFixed(2)}</p>
        </div>
        <div class="cart-item-quantity">
          <button class="qty-btn qty-decrement" data-action="decrement" data-index="${index}">−</button>
          <input type="number" class="qty-input" value="${item.quantity}" min="1" max="99" data-index="${index}" readonly>
          <button class="qty-btn qty-increment" data-action="increment" data-index="${index}">+</button>
        </div>
        <div class="cart-item-total">
          <p class="total-price">$${itemTotal.toFixed(2)}</p>
        </div>
        <div class="cart-item-actions">
          <button class="btn-remove" data-action="remove" data-index="${index}" title="Remove item">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      </div>
    `;
  }

  function attachCartItemListeners() {
    // Quantity buttons
    document.querySelectorAll('[data-action="increment"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const index = parseInt(btn.getAttribute('data-index'), 10);
        updateQuantity(index, cartState.cart[index].quantity + 1);
      });
    });

    document.querySelectorAll('[data-action="decrement"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const index = parseInt(btn.getAttribute('data-index'), 10);
        if (cartState.cart[index].quantity > 1) {
          updateQuantity(index, cartState.cart[index].quantity - 1);
        }
      });
    });

    // Remove buttons
    document.querySelectorAll('[data-action="remove"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const index = parseInt(btn.getAttribute('data-index'), 10);
        removeItem(index);
      });
    });
  }

  // ========================================
  // Cart Operations
  // ========================================

  function updateQuantity(index, newQuantity) {
    if (newQuantity < 1) {
      removeItem(index);
      return;
    }

    if (newQuantity > 99) {
      newQuantity = 99;
    }

    cartState.cart[index].quantity = newQuantity;
    saveCart();
    renderCart();
    calculateTotals();

    if (window.showToast) {
      window.showToast('Cart updated', 'info');
    }
  }

  function removeItem(index) {
    const itemName = cartState.cart[index].name;
    cartState.cart.splice(index, 1);
    saveCart();
    renderCart();
    calculateTotals();

    if (window.showToast) {
      window.showToast(`${itemName} removed from cart`, 'info');
    }

    // Update cart badge
    if (window.SportZone?.updateCartBadge) {
      window.SportZone.updateCartBadge();
    }
  }

  function saveCart() {
    localStorage.setItem(CONFIG.cartKey, JSON.stringify(cartState.cart));

    // Update cart badge
    if (window.SportZone?.updateCartBadge) {
      window.SportZone.updateCartBadge();
    }
  }

  function clearCart() {
    if (confirm('Are you sure you want to clear your entire cart?')) {
      cartState.cart = [];
      cartState.appliedPromoCode = null;
      cartState.discount = 0;
      saveCart();
      renderCart();
      calculateTotals();

      if (window.showToast) {
        window.showToast('Cart cleared', 'info');
      }
    }
  }

  // ========================================
  // Calculations
  // ========================================

  function calculateTotals() {
    if (cartState.cart.length === 0) {
      cartState.subtotal = 0;
      cartState.tax = 0;
      cartState.total = 0;
      updateTotalDisplay();
      return;
    }

    // Calculate subtotal
    cartState.subtotal = cartState.cart.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    // Apply discount if applicable
    if (cartState.appliedPromoCode) {
      const discountRate = CONFIG.promoCodeDiscount[cartState.appliedPromoCode] || 0;
      cartState.discount = cartState.subtotal * discountRate;
    } else {
      cartState.discount = 0;
    }

    // Calculate shipping
    const shippingMethod = CONFIG.shippingMethods[cartState.shippingMethod];
    cartState.shipping = shippingMethod ? shippingMethod.cost : 0;

    // Calculate tax on subtotal minus discount
    const taxableAmount = cartState.subtotal - cartState.discount;
    cartState.tax = taxableAmount * CONFIG.taxRate;

    // Calculate total
    cartState.total = (cartState.subtotal - cartState.discount) + cartState.tax + cartState.shipping;

    updateTotalDisplay();
  }

  function updateTotalDisplay() {
    if (elements.subtotalElement) {
      elements.subtotalElement.textContent = `$${cartState.subtotal.toFixed(2)}`;
    }

    if (elements.shippingElement) {
      elements.shippingElement.textContent = `$${cartState.shipping.toFixed(2)}`;
    }

    if (elements.taxElement) {
      elements.taxElement.textContent = `$${cartState.tax.toFixed(2)}`;
    }

    if (elements.discountElement) {
      if (cartState.discount > 0) {
        elements.discountElement.parentElement.style.display = 'flex';
        elements.discountElement.textContent = `-$${cartState.discount.toFixed(2)}`;
      } else {
        elements.discountElement.parentElement.style.display = 'none';
      }
    }

    if (elements.totalElement) {
      elements.totalElement.textContent = `$${cartState.total.toFixed(2)}`;
    }
  }

  // ========================================
  // Shipping Method Selection
  // ========================================

  function initShippingMethods() {
    elements.shippingRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        if (e.target.checked) {
          cartState.shippingMethod = e.target.value;
          calculateTotals();

          if (window.showToast) {
            const method = CONFIG.shippingMethods[cartState.shippingMethod];
            window.showToast(`Shipping method changed to ${method.label}`, 'info');
          }
        }
      });
    });
  }

  // ========================================
  // Promo Code
  // ========================================

  function initPromoCode() {
    if (!elements.promoCodeBtn) return;

    elements.promoCodeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      applyPromoCode();
    });

    if (elements.promoCodeInput) {
      elements.promoCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyPromoCode();
        }
      });
    }
  }

  function applyPromoCode() {
    const code = elements.promoCodeInput?.value.toUpperCase().trim();

    if (!code) {
      showPromoError('Please enter a promo code');
      return;
    }

    if (!CONFIG.promoCodeDiscount[code]) {
      showPromoError('Invalid promo code');
      return;
    }

    cartState.appliedPromoCode = code;
    clearPromoError();
    calculateTotals();

    if (window.showToast) {
      const discountPercent = (CONFIG.promoCodeDiscount[code] * 100).toFixed(0);
      window.showToast(`Promo code applied! ${discountPercent}% discount`, 'success');
    }

    if (elements.promoCodeInput) {
      elements.promoCodeInput.disabled = true;
    }
    if (elements.promoCodeBtn) {
      elements.promoCodeBtn.disabled = true;
    }
  }

  function showPromoError(message) {
    if (elements.promoCodeError) {
      elements.promoCodeError.textContent = message;
      elements.promoCodeError.style.display = 'block';
    }
  }

  function clearPromoError() {
    if (elements.promoCodeError) {
      elements.promoCodeError.style.display = 'none';
    }
  }

  // ========================================
  // Checkout
  // ========================================

  function initCheckout() {
    if (elements.checkoutBtn) {
      elements.checkoutBtn.addEventListener('click', (e) => {
        e.preventDefault();

        if (cartState.cart.length === 0) {
          if (window.showToast) {
            window.showToast('Your cart is empty', 'error');
          }
          return;
        }

        // In production, redirect to checkout page or payment gateway
        const checkoutData = {
          items: cartState.cart,
          subtotal: cartState.subtotal,
          shipping: cartState.shipping,
          tax: cartState.tax,
          discount: cartState.discount,
          total: cartState.total,
          shippingMethod: cartState.shippingMethod,
          promoCode: cartState.appliedPromoCode
        };

        console.log('Checkout data:', checkoutData);

        if (window.showToast) {
          window.showToast('Proceeding to checkout...', 'info');
        }

        // Simulate checkout process
        setTimeout(() => {
          // window.location.href = '/checkout';
        }, 1000);
      });
    }
  }

  // ========================================
  // Continue Shopping
  // ========================================

  function initContinueShopping() {
    if (elements.continueShoppingBtn) {
      elements.continueShoppingBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = '/products.html';
      });
    }
  }

  // ========================================
  // Clear Cart
  // ========================================

  function initClearCart() {
    if (elements.clearCartBtn) {
      elements.clearCartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        clearCart();
      });
    }
  }

  // ========================================
  // Utility Functions
  // ========================================

  function escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  // ========================================
  // Initialize
  // ========================================

  function init() {
    try {
      loadCart();
      initShippingMethods();
      initPromoCode();
      initCheckout();
      initContinueShopping();
      initClearCart();

      // Listen for cart changes from other pages
      window.addEventListener('storage', (e) => {
        if (e.key === CONFIG.cartKey) {
          loadCart();
        }
      });

      console.log('Cart page initialized');
    } catch (error) {
      console.error('Cart page initialization error:', error);
    }
  }

  // ========================================
  // DOM Ready
  // ========================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ========================================
  // Expose Public API
  // ========================================

  window.CartPage = {
    loadCart,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromoCode,
    calculateTotals
  };

})();
