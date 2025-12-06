/**
 * SportZone - Products Page JavaScript
 * Handles product filtering, sorting, pagination, and cart operations
 */

(function() {
  'use strict';

  // ========================================
  // Configuration
  // ========================================

  const CONFIG = {
    productsPerPage: 12,
    cartKey: 'sportzone_cart',
    wishlistKey: 'sportzone_wishlist',
    animationDuration: 300
  };

  // ========================================
  // State Management
  // ========================================

  let productState = {
    allProducts: [],
    filteredProducts: [],
    currentPage: 1,
    viewMode: 'grid', // 'grid' or 'list'
    filters: {
      categories: [],
      brands: [],
      priceMin: 0,
      priceMax: 500,
      rating: 0
    },
    sortBy: 'popularity'
  };

  // ========================================
  // DOM Elements
  // ========================================

  const elements = {
    productGrid: document.querySelector('.product-grid') || document.querySelector('.products-list'),
    categoryFilters: document.querySelectorAll('input[name="category"]'),
    brandFilters: document.querySelectorAll('input[name="brand"]'),
    ratingFilters: document.querySelectorAll('input[name="rating"]'),
    priceMinInput: document.querySelector('input[name="price-min"]'),
    priceMaxInput: document.querySelector('input[name="price-max"]'),
    sortSelect: document.querySelector('select[name="sort"]'),
    viewToggle: document.querySelectorAll('[data-view-toggle]'),
    clearFiltersBtn: document.querySelector('[data-clear-filters]'),
    pagination: document.querySelector('.pagination'),
    noResultsMessage: document.querySelector('.no-results-message'),
    resultsCount: document.querySelector('[data-results-count]'),
    loadingSpinner: document.querySelector('.loading-spinner')
  };

  // ========================================
  // Utility Functions
  // ========================================

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  function showLoading(show = true) {
    if (elements.loadingSpinner) {
      if (show) {
        elements.loadingSpinner.style.display = 'flex';
      } else {
        elements.loadingSpinner.style.display = 'none';
      }
    }
  }

  // ========================================
  // Load Products
  // ========================================

  async function loadProducts() {
    try {
      showLoading(true);

      // In production, fetch from API
      // const response = await fetch('/api/products');
      // productState.allProducts = await response.json();

      // Mock data for demonstration
      productState.allProducts = generateMockProducts(50);

      applyFilters();
      renderProducts();

      showLoading(false);
    } catch (error) {
      console.error('Error loading products:', error);
      showLoading(false);
      if (window.showToast) {
        window.showToast('Error loading products', 'error');
      }
    }
  }

  function generateMockProducts(count) {
    const categories = ['Running', 'Basketball', 'Training', 'Casual'];
    const brands = ['Nike', 'Adidas', 'Puma', 'Reebok', 'New Balance'];
    const products = [];

    for (let i = 1; i <= count; i++) {
      products.push({
        id: i.toString(),
        name: `Product ${i}`,
        price: Math.floor(Math.random() * 300) + 30,
        originalPrice: Math.floor(Math.random() * 400) + 50,
        category: categories[Math.floor(Math.random() * categories.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        rating: (Math.random() * 2 + 3).toFixed(1),
        reviews: Math.floor(Math.random() * 300),
        image: `https://via.placeholder.com/300x300?text=Product+${i}`,
        onSale: Math.random() > 0.7,
        inStock: Math.random() > 0.2
      });
    }

    return products;
  }

  // ========================================
  // Filter Functions
  // ========================================

  function applyFilters() {
    let filtered = [...productState.allProducts];

    // Apply category filter
    if (productState.filters.categories.length > 0) {
      filtered = filtered.filter(product =>
        productState.filters.categories.includes(product.category)
      );
    }

    // Apply brand filter
    if (productState.filters.brands.length > 0) {
      filtered = filtered.filter(product =>
        productState.filters.brands.includes(product.brand)
      );
    }

    // Apply price filter
    filtered = filtered.filter(product =>
      product.price >= productState.filters.priceMin &&
      product.price <= productState.filters.priceMax
    );

    // Apply rating filter
    if (productState.filters.rating > 0) {
      filtered = filtered.filter(product =>
        parseFloat(product.rating) >= productState.filters.rating
      );
    }

    // Apply sorting
    filtered = sortProducts(filtered);

    productState.filteredProducts = filtered;
    productState.currentPage = 1;

    updateResultsCount();
    renderProducts();
    renderPagination();
  }

  function sortProducts(products) {
    const sorted = [...products];

    switch (productState.sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
      case 'newest':
        return sorted.sort((a, b) => b.id - a.id);
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'popularity':
      default:
        return sorted.sort((a, b) => b.reviews - a.reviews);
    }
  }

  function updateResultsCount() {
    if (elements.resultsCount) {
      const total = productState.filteredProducts.length;
      elements.resultsCount.textContent = `Showing ${total} products`;
    }
  }

  // ========================================
  // Render Products
  // ========================================

  function renderProducts() {
    if (!elements.productGrid) return;

    showLoading(true);

    const startIndex = (productState.currentPage - 1) * CONFIG.productsPerPage;
    const endIndex = startIndex + CONFIG.productsPerPage;
    const pageProducts = productState.filteredProducts.slice(startIndex, endIndex);

    if (pageProducts.length === 0) {
      if (elements.noResultsMessage) {
        elements.noResultsMessage.style.display = 'block';
      }
      elements.productGrid.innerHTML = '';
      showLoading(false);
      return;
    }

    if (elements.noResultsMessage) {
      elements.noResultsMessage.style.display = 'none';
    }

    elements.productGrid.innerHTML = pageProducts.map(product =>
      createProductCard(product)
    ).join('');

    // Attach event listeners to newly created elements
    attachProductCardListeners();

    // Trigger animations
    if (typeof AOS !== 'undefined') {
      AOS.refresh();
    }

    showLoading(false);
  }

  function createProductCard(product) {
    const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

    return `
      <div class="product-card" data-product-id="${product.id}" data-aos="fade-up">
        <div class="product-image-wrapper">
          <img src="${product.image}" alt="${product.name}" class="product-image" loading="lazy">
          ${product.onSale ? `<span class="sale-badge">-${discountPercent}%</span>` : ''}
          ${!product.inStock ? `<span class="out-of-stock-overlay">Out of Stock</span>` : ''}
          <div class="product-overlay">
            <button class="btn-icon btn-quick-view" data-quick-view="${product.id}" title="Quick View">
              <i class="fas fa-eye"></i>
            </button>
            <button class="btn-icon btn-wishlist" data-wishlist="${product.id}" title="Add to Wishlist">
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-rating">
            <span class="stars">
              ${renderStars(parseFloat(product.rating))}
            </span>
            <span class="rating-text">${product.rating} (${product.reviews})</span>
          </div>
          <div class="product-price">
            <span class="current-price">$${product.price.toFixed(2)}</span>
            ${product.originalPrice > product.price ? `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : ''}
          </div>
          <button class="btn btn-primary btn-add-to-cart" data-add-to-cart="${product.id}" ${!product.inStock ? 'disabled' : ''}>
            ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    `;
  }

  function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let stars = '';

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars += '<i class="fas fa-star"></i>';
      } else if (i === fullStars && hasHalfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
      } else {
        stars += '<i class="far fa-star"></i>';
      }
    }

    return stars;
  }

  // ========================================
  // Pagination
  // ========================================

  function renderPagination() {
    if (!elements.pagination) return;

    const totalPages = Math.ceil(productState.filteredProducts.length / CONFIG.productsPerPage);

    if (totalPages <= 1) {
      elements.pagination.innerHTML = '';
      return;
    }

    let html = '<ul class="pagination-list">';

    // Previous button
    if (productState.currentPage > 1) {
      html += `<li><a href="#" data-page="prev">Previous</a></li>`;
    }

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
      if (i === productState.currentPage) {
        html += `<li><span class="current-page">${i}</span></li>`;
      } else if (
        (i >= productState.currentPage - 2 && i <= productState.currentPage + 2) ||
        i === 1 ||
        i === totalPages
      ) {
        html += `<li><a href="#" data-page="${i}">${i}</a></li>`;
      } else if (i === productState.currentPage - 3 || i === productState.currentPage + 3) {
        html += `<li><span>...</span></li>`;
      }
    }

    // Next button
    if (productState.currentPage < totalPages) {
      html += `<li><a href="#" data-page="next">Next</a></li>`;
    }

    html += '</ul>';
    elements.pagination.innerHTML = html;

    // Attach pagination listeners
    elements.pagination.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.getAttribute('data-page');

        if (page === 'prev') {
          if (productState.currentPage > 1) productState.currentPage--;
        } else if (page === 'next') {
          if (productState.currentPage < totalPages) productState.currentPage++;
        } else {
          productState.currentPage = parseInt(page, 10);
        }

        renderProducts();
        renderPagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // ========================================
  // Event Listeners Setup
  // ========================================

  function attachProductCardListeners() {
    // Add to Cart
    document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const productId = btn.getAttribute('data-add-to-cart');
        addToCart(productId);
      });
    });

    // Quick View
    document.querySelectorAll('[data-quick-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const productId = btn.getAttribute('data-quick-view');
        if (window.SportZone?.getProductData) {
          const product = productState.allProducts.find(p => p.id === productId);
          // Opening quick view modal if available
          if (window.openQuickViewModal) {
            window.openQuickViewModal(productId);
          }
        }
      });
    });

    // Wishlist
    document.querySelectorAll('[data-wishlist]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const productId = btn.getAttribute('data-wishlist');
        if (window.SportZone?.toggleWishlist) {
          window.SportZone.toggleWishlist(productId, btn);
        }
      });
    });
  }

  // ========================================
  // Filter Event Listeners
  // ========================================

  function setupFilterListeners() {
    // Category filters
    elements.categoryFilters.forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const category = e.target.value;

        if (e.target.checked) {
          if (!productState.filters.categories.includes(category)) {
            productState.filters.categories.push(category);
          }
        } else {
          productState.filters.categories = productState.filters.categories.filter(c => c !== category);
        }

        applyFilters();
      });
    });

    // Brand filters
    elements.brandFilters.forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const brand = e.target.value;

        if (e.target.checked) {
          if (!productState.filters.brands.includes(brand)) {
            productState.filters.brands.push(brand);
          }
        } else {
          productState.filters.brands = productState.filters.brands.filter(b => b !== brand);
        }

        applyFilters();
      });
    });

    // Rating filters
    elements.ratingFilters.forEach(radio => {
      radio.addEventListener('change', (e) => {
        productState.filters.rating = parseInt(e.target.value, 10);
        applyFilters();
      });
    });

    // Price range
    if (elements.priceMinInput) {
      elements.priceMinInput.addEventListener('change', debounce((e) => {
        productState.filters.priceMin = parseInt(e.target.value, 10);
        applyFilters();
      }, 500));
    }

    if (elements.priceMaxInput) {
      elements.priceMaxInput.addEventListener('change', debounce((e) => {
        productState.filters.priceMax = parseInt(e.target.value, 10);
        applyFilters();
      }, 500));
    }

    // Sort
    if (elements.sortSelect) {
      elements.sortSelect.addEventListener('change', (e) => {
        productState.sortBy = e.target.value;
        applyFilters();
      });
    }

    // Clear filters
    if (elements.clearFiltersBtn) {
      elements.clearFiltersBtn.addEventListener('click', (e) => {
        e.preventDefault();
        clearFilters();
      });
    }

    // View toggle
    elements.viewToggle.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const view = btn.getAttribute('data-view-toggle');
        productState.viewMode = view;

        elements.viewToggle.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (elements.productGrid) {
          elements.productGrid.className = `product-${view}`;
        }

        renderProducts();
      });
    });
  }

  function clearFilters() {
    // Reset filter state
    productState.filters = {
      categories: [],
      brands: [],
      priceMin: 0,
      priceMax: 500,
      rating: 0
    };
    productState.sortBy = 'popularity';

    // Uncheck all checkboxes and radios
    document.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(input => {
      input.checked = false;
    });

    // Reset price inputs
    if (elements.priceMinInput) elements.priceMinInput.value = 0;
    if (elements.priceMaxInput) elements.priceMaxInput.value = 500;

    // Reset sort select
    if (elements.sortSelect) elements.sortSelect.value = 'popularity';

    applyFilters();

    if (window.showToast) {
      window.showToast('Filters cleared', 'info');
    }
  }

  // ========================================
  // Cart Functions
  // ========================================

  function addToCart(productId, quantity = 1) {
    const product = productState.allProducts.find(p => p.id === productId);
    if (!product || !product.inStock) {
      if (window.showToast) {
        window.showToast('Product is not available', 'error');
      }
      return;
    }

    let cart = JSON.parse(localStorage.getItem(CONFIG.cartKey)) || [];
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        id: productId,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity
      });
    }

    localStorage.setItem(CONFIG.cartKey, JSON.stringify(cart));

    // Update cart badge
    if (window.SportZone?.updateCartBadge) {
      window.SportZone.updateCartBadge();
    }

    if (window.showToast) {
      window.showToast(`${product.name} added to cart!`, 'success');
    }
  }

  // ========================================
  // Initialize
  // ========================================

  function init() {
    try {
      loadProducts();
      setupFilterListeners();
      console.log('Products page initialized');
    } catch (error) {
      console.error('Products page initialization error:', error);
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

  window.ProductsPage = {
    addToCart,
    applyFilters,
    clearFilters,
    loadProducts
  };

})();
