/**
 * SportZone - Search Page JavaScript
 * Handles search functionality, filtering, and result display
 */

(function() {
  'use strict';

  // ========================================
  // Configuration
  // ========================================

  const CONFIG = {
    minSearchLength: 2,
    resultsPerPage: 12,
    cartKey: 'sportzone_cart',
    debounceDelay: 300
  };

  // ========================================
  // State
  // ========================================

  let searchState = {
    searchQuery: '',
    results: [],
    filteredResults: [],
    currentPage: 1,
    allProducts: [],
    filters: {
      category: '',
      minPrice: 0,
      maxPrice: 500,
      rating: 0
    }
  };

  // ========================================
  // DOM Elements
  // ========================================

  const elements = {
    searchInput: document.querySelector('input[name="search"]') || document.querySelector('[data-search-input]'),
    searchBtn: document.querySelector('[data-search-btn]'),
    resultsContainer: document.querySelector('[data-search-results]'),
    resultsCount: document.querySelector('[data-results-count]'),
    noResultsMessage: document.querySelector('[data-no-results]'),
    loadingSpinner: document.querySelector('[data-loading]'),
    categoryFilter: document.querySelector('select[name="category"]'),
    priceMinInput: document.querySelector('input[name="price-min"]'),
    priceMaxInput: document.querySelector('input[name="price-max"]'),
    ratingFilter: document.querySelector('select[name="rating"]'),
    sortSelect: document.querySelector('select[name="sort"]'),
    pagination: document.querySelector('[data-pagination]'),
    clearFiltersBtn: document.querySelector('[data-clear-filters]'),
    suggestionsContainer: document.querySelector('[data-search-suggestions]')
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
      elements.loadingSpinner.style.display = show ? 'flex' : 'none';
    }
  }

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

  function highlightText(text, query) {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  // ========================================
  // Load Products
  // ========================================

  async function loadProducts() {
    try {
      // In production, fetch from API
      // const response = await fetch('/api/products');
      // searchState.allProducts = await response.json();

      // Mock data for demonstration
      searchState.allProducts = generateMockProducts(100);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }

  function generateMockProducts(count) {
    const categories = ['Running', 'Basketball', 'Training', 'Casual', 'Swimming'];
    const brands = ['Nike', 'Adidas', 'Puma', 'Reebok', 'New Balance'];
    const products = [];

    for (let i = 1; i <= count; i++) {
      products.push({
        id: i.toString(),
        name: `Product ${i} ${['Shoes', 'Jersey', 'Shorts', 'Socks', 'Hat'][i % 5]}`,
        price: Math.floor(Math.random() * 300) + 30,
        category: categories[Math.floor(Math.random() * categories.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        rating: (Math.random() * 2 + 3).toFixed(1),
        reviews: Math.floor(Math.random() * 300),
        image: `https://via.placeholder.com/300x300?text=Product+${i}`,
        description: `High-quality athletic product for sports enthusiasts`
      });
    }

    return products;
  }

  // ========================================
  // Search Functionality
  // ========================================

  function performSearch(query) {
    searchState.searchQuery = query.trim();

    if (searchState.searchQuery.length < CONFIG.minSearchLength) {
      searchState.results = [];
      searchState.filteredResults = [];
      renderResults();
      return;
    }

    // Search in products
    searchState.results = searchState.allProducts.filter(product => {
      const searchText = `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase();
      return searchText.includes(searchState.searchQuery.toLowerCase());
    });

    applyFilters();
  }

  function showSearchSuggestions(query) {
    if (!elements.suggestionsContainer || query.length < CONFIG.minSearchLength) {
      return;
    }

    const suggestions = searchState.allProducts
      .filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 5)
      .map(product => product.name);

    if (suggestions.length === 0) {
      elements.suggestionsContainer.innerHTML = '';
      return;
    }

    elements.suggestionsContainer.innerHTML = suggestions
      .map(suggestion =>
        `<div class="suggestion-item" data-suggestion="${escapeHtml(suggestion)}">${escapeHtml(suggestion)}</div>`
      )
      .join('');

    // Attach suggestion listeners
    document.querySelectorAll('.suggestion-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const suggestion = e.target.getAttribute('data-suggestion');
        if (elements.searchInput) {
          elements.searchInput.value = suggestion;
          performSearch(suggestion);
          elements.suggestionsContainer.innerHTML = '';
        }
      });
    });
  }

  // ========================================
  // Filter Functions
  // ========================================

  function applyFilters() {
    let filtered = [...searchState.results];

    // Apply category filter
    if (searchState.filters.category) {
      filtered = filtered.filter(product =>
        product.category === searchState.filters.category
      );
    }

    // Apply price filter
    filtered = filtered.filter(product =>
      product.price >= searchState.filters.minPrice &&
      product.price <= searchState.filters.maxPrice
    );

    // Apply rating filter
    if (searchState.filters.rating > 0) {
      filtered = filtered.filter(product =>
        parseFloat(product.rating) >= searchState.filters.rating
      );
    }

    // Apply sorting
    filtered = sortResults(filtered);

    searchState.filteredResults = filtered;
    searchState.currentPage = 1;

    renderResults();
    renderPagination();
  }

  function sortResults(results) {
    const sorted = [...results];
    const sortBy = document.querySelector('select[name="sort"]')?.value || 'relevance';

    switch (sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
      case 'newest':
        return sorted.sort((a, b) => b.id - a.id);
      case 'relevance':
      default:
        return sorted;
    }
  }

  // ========================================
  // Render Results
  // ========================================

  function renderResults() {
    if (!elements.resultsContainer) return;

    if (searchState.filteredResults.length === 0) {
      elements.resultsContainer.innerHTML = '';
      if (elements.noResultsMessage) {
        elements.noResultsMessage.style.display = 'block';
      }
      updateResultsCount(0);
      return;
    }

    if (elements.noResultsMessage) {
      elements.noResultsMessage.style.display = 'none';
    }

    const startIndex = (searchState.currentPage - 1) * CONFIG.resultsPerPage;
    const endIndex = startIndex + CONFIG.resultsPerPage;
    const pageResults = searchState.filteredResults.slice(startIndex, endIndex);

    elements.resultsContainer.innerHTML = pageResults.map(product =>
      createResultCard(product)
    ).join('');

    updateResultsCount(searchState.filteredResults.length);
    attachResultListeners();
  }

  function createResultCard(product) {
    const highlightedName = highlightText(product.name, searchState.searchQuery);

    return `
      <div class="search-result-card">
        <div class="result-image">
          <img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy">
        </div>
        <div class="result-info">
          <span class="result-brand">${escapeHtml(product.brand)}</span>
          <h3 class="result-name">${highlightedName}</h3>
          <div class="result-rating">
            <span class="stars">${renderStars(parseFloat(product.rating))}</span>
            <span class="rating-text">${product.rating} (${product.reviews})</span>
          </div>
          <p class="result-description">${escapeHtml(product.description)}</p>
          <div class="result-footer">
            <span class="result-price">$${product.price.toFixed(2)}</span>
            <button class="btn btn-primary btn-add-to-cart" data-add-to-cart="${product.id}">
              Add to Cart
            </button>
          </div>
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

  function updateResultsCount(count) {
    if (elements.resultsCount) {
      if (count === 0) {
        elements.resultsCount.textContent = 'No results found';
      } else if (count === 1) {
        elements.resultsCount.textContent = '1 result found';
      } else {
        elements.resultsCount.textContent = `${count} results found`;
      }
    }
  }

  // ========================================
  // Pagination
  // ========================================

  function renderPagination() {
    if (!elements.pagination) return;

    const totalPages = Math.ceil(searchState.filteredResults.length / CONFIG.resultsPerPage);

    if (totalPages <= 1) {
      elements.pagination.innerHTML = '';
      return;
    }

    let html = '<ul class="pagination-list">';

    if (searchState.currentPage > 1) {
      html += `<li><a href="#" data-page="prev">Previous</a></li>`;
    }

    for (let i = 1; i <= totalPages; i++) {
      if (i === searchState.currentPage) {
        html += `<li><span class="current-page">${i}</span></li>`;
      } else if (
        (i >= searchState.currentPage - 2 && i <= searchState.currentPage + 2) ||
        i === 1 ||
        i === totalPages
      ) {
        html += `<li><a href="#" data-page="${i}">${i}</a></li>`;
      } else if (i === searchState.currentPage - 3 || i === searchState.currentPage + 3) {
        html += `<li><span>...</span></li>`;
      }
    }

    if (searchState.currentPage < totalPages) {
      html += `<li><a href="#" data-page="next">Next</a></li>`;
    }

    html += '</ul>';
    elements.pagination.innerHTML = html;

    // Attach pagination listeners
    document.querySelectorAll('[data-pagination] a').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.getAttribute('data-page');

        if (page === 'prev') {
          if (searchState.currentPage > 1) searchState.currentPage--;
        } else if (page === 'next') {
          if (searchState.currentPage < totalPages) searchState.currentPage++;
        } else {
          searchState.currentPage = parseInt(page, 10);
        }

        renderResults();
        renderPagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // ========================================
  // Event Listeners
  // ========================================

  function attachResultListeners() {
    document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const productId = btn.getAttribute('data-add-to-cart');
        addToCart(productId);
      });
    });
  }

  function setupSearchListeners() {
    if (elements.searchInput) {
      elements.searchInput.addEventListener('input', debounce((e) => {
        showSearchSuggestions(e.target.value);
        performSearch(e.target.value);
      }, CONFIG.debounceDelay));
    }

    if (elements.searchBtn) {
      elements.searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        performSearch(elements.searchInput?.value || '');
      });
    }

    if (elements.categoryFilter) {
      elements.categoryFilter.addEventListener('change', (e) => {
        searchState.filters.category = e.target.value;
        applyFilters();
      });
    }

    if (elements.priceMinInput) {
      elements.priceMinInput.addEventListener('change', debounce((e) => {
        searchState.filters.minPrice = parseInt(e.target.value, 10) || 0;
        applyFilters();
      }, CONFIG.debounceDelay));
    }

    if (elements.priceMaxInput) {
      elements.priceMaxInput.addEventListener('change', debounce((e) => {
        searchState.filters.maxPrice = parseInt(e.target.value, 10) || 500;
        applyFilters();
      }, CONFIG.debounceDelay));
    }

    if (elements.ratingFilter) {
      elements.ratingFilter.addEventListener('change', (e) => {
        searchState.filters.rating = parseInt(e.target.value, 10) || 0;
        applyFilters();
      });
    }

    if (elements.sortSelect) {
      elements.sortSelect.addEventListener('change', (e) => {
        applyFilters();
      });
    }

    if (elements.clearFiltersBtn) {
      elements.clearFiltersBtn.addEventListener('click', (e) => {
        e.preventDefault();
        clearFilters();
      });
    }
  }

  function clearFilters() {
    searchState.filters = {
      category: '',
      minPrice: 0,
      maxPrice: 500,
      rating: 0
    };

    if (elements.categoryFilter) elements.categoryFilter.value = '';
    if (elements.priceMinInput) elements.priceMinInput.value = 0;
    if (elements.priceMaxInput) elements.priceMaxInput.value = 500;
    if (elements.ratingFilter) elements.ratingFilter.value = 0;

    applyFilters();

    if (window.showToast) {
      window.showToast('Filters cleared', 'info');
    }
  }

  // ========================================
  // Cart Functions
  // ========================================

  function addToCart(productId, quantity = 1) {
    const product = searchState.allProducts.find(p => p.id === productId);
    if (!product) return;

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

    if (window.SportZone?.updateCartBadge) {
      window.SportZone.updateCartBadge();
    }

    if (window.showToast) {
      window.showToast(`${product.name} added to cart!`, 'success');
    }
  }

  // ========================================
  // Get URL Parameters
  // ========================================

  function getSearchQuery() {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  }

  // ========================================
  // Initialize
  // ========================================

  function init() {
    try {
      loadProducts();
      setupSearchListeners();

      // Perform initial search if query parameter exists
      const initialQuery = getSearchQuery();
      if (initialQuery) {
        if (elements.searchInput) {
          elements.searchInput.value = initialQuery;
        }
        performSearch(initialQuery);
      }

      console.log('Search page initialized');
    } catch (error) {
      console.error('Search page initialization error:', error);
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

  window.SearchPage = {
    performSearch,
    addToCart,
    applyFilters,
    clearFilters
  };

})();
