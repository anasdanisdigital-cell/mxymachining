/**
 * SportZone - Main JavaScript
 * Global functionality for the sports e-commerce website
 * Handles navigation, animations, carousels, and UI interactions
 */

(function() {
  'use strict';

  // ========================================
  // Global Configuration
  // ========================================

  const CONFIG = {
    scrollThreshold: 100,
    mobileBreakpoint: 768,
    animationDuration: 300,
    toastDuration: 3000,
    cartBadgeSelector: '.cart-badge',
    wishlistKey: 'sportzone_wishlist',
    cartKey: 'sportzone_cart'
  };

  // ========================================
  // DOM Elements Cache
  // ========================================

  const elements = {
    header: document.getElementById('mainHeader') || document.querySelector('header.header'),
    navToggler: document.querySelector('.navbar-toggler'),
    navMenu: document.getElementById('navbarNav') || document.querySelector('.navbar-collapse'),
    navLinks: document.querySelectorAll('.navbar-nav .nav-link'),
    cartBadge: document.querySelector(CONFIG.cartBadgeSelector),
    cartIcon: document.querySelector('.cart-icon'),
    searchIcon: document.querySelector('.fa-search')?.parentElement,
    body: document.body
  };

  // ========================================
  // Utility Functions
  // ========================================

  /**
   * Debounce function to limit function calls
   */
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

  /**
   * Show toast notification
   */
  function showToast(message, type = 'info', duration = CONFIG.toastDuration) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      background-color: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
      color: white;
      padding: 16px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      animation: slideInUp 0.3s ease;
      font-size: 14px;
      max-width: 400px;
    `;

    elements.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideOutDown 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  /**
   * Add CSS animations if not already present
   */
  function ensureAnimations() {
    if (!document.getElementById('sportzone-animations')) {
      const style = document.createElement('style');
      style.id = 'sportzone-animations';
      style.textContent = `
        @keyframes slideInUp {
          from { transform: translateY(100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideOutDown {
          from { transform: translateY(0); opacity: 1; }
          to { transform: translateY(100px); opacity: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ========================================
  // Header Scroll Effects
  // ========================================

  function handleHeaderScroll() {
    if (window.scrollY > CONFIG.scrollThreshold) {
      elements.header?.classList.add('scrolled');
    } else {
      elements.header?.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', debounce(handleHeaderScroll, 50), { passive: true });

  // ========================================
  // Mobile Navigation Toggle
  // ========================================

  function toggleMobileMenu() {
    if (elements.navToggler) {
      elements.navToggler.classList.toggle('active');
    }
    if (elements.navMenu) {
      elements.navMenu.classList.toggle('active');
    }
    elements.body.classList.toggle('no-scroll');
  }

  function closeMobileMenu() {
    if (elements.navToggler) {
      elements.navToggler.classList.remove('active');
    }
    if (elements.navMenu) {
      elements.navMenu.classList.remove('active');
    }
    elements.body.classList.remove('no-scroll');
  }

  if (elements.navToggler) {
    elements.navToggler.addEventListener('click', toggleMobileMenu);
  }

  // Close menu when clicking nav links
  elements.navLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (elements.navMenu?.classList.contains('active')) {
      if (!elements.navMenu.contains(e.target) && !elements.navToggler?.contains(e.target)) {
        closeMobileMenu();
      }
    }
  });

  // ========================================
  // Swiper Carousel Initialization
  // ========================================

  /**
   * Initialize Swiper carousels if Swiper library is available
   */
  function initSwipers() {
    if (typeof Swiper === 'undefined') {
      console.warn('Swiper library not loaded');
      return;
    }

    // Hero Slider
    if (document.querySelector('.hero-swiper')) {
      new Swiper('.hero-swiper', {
        loop: true,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false
        },
        effect: 'fade',
        fadeEffect: {
          crossFade: true
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        }
      });
    }

    // Product Carousel
    if (document.querySelector('.products-swiper')) {
      new Swiper('.products-swiper', {
        loop: true,
        autoplay: false,
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        },
        breakpoints: {
          320: {
            slidesPerView: 2,
            spaceBetween: 15
          },
          768: {
            slidesPerView: 3,
            spaceBetween: 20
          },
          1024: {
            slidesPerView: 4,
            spaceBetween: 25
          }
        }
      });
    }

    // Category Carousel
    if (document.querySelector('.categories-swiper')) {
      new Swiper('.categories-swiper', {
        loop: true,
        autoplay: {
          delay: 4000,
          disableOnInteraction: false
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        breakpoints: {
          320: {
            slidesPerView: 2,
            spaceBetween: 15
          },
          768: {
            slidesPerView: 3,
            spaceBetween: 20
          },
          1024: {
            slidesPerView: 4,
            spaceBetween: 25
          }
        }
      });
    }

    // Gallery Carousel
    if (document.querySelector('.gallery-swiper')) {
      new Swiper('.gallery-swiper', {
        loop: true,
        autoplay: {
          delay: 3000,
          disableOnInteraction: false
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        },
        breakpoints: {
          320: {
            slidesPerView: 1,
            spaceBetween: 15
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 20
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 25
          }
        }
      });
    }

    // Testimonials Carousel
    if (document.querySelector('.testimonials-swiper')) {
      new Swiper('.testimonials-swiper', {
        loop: true,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false
        },
        pagination: {
          el: '.swiper-pagination',
          clickable: true
        },
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev'
        },
        breakpoints: {
          320: {
            slidesPerView: 1,
            spaceBetween: 15
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 20
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 25
          }
        }
      });
    }
  }

  // ========================================
  // AOS (Animate On Scroll) Initialization
  // ========================================

  function initAOS() {
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 1000,
        once: true,
        offset: 100,
        easing: 'ease-in-out'
      });
    }
  }

  // ========================================
  // Go to Top Button
  // ========================================

  function createGoToTopButton() {
    const existing = document.getElementById('goToTopBtn');
    if (existing) return;

    const button = document.createElement('button');
    button.id = 'goToTopBtn';
    button.innerHTML = '<i class="fas fa-arrow-up"></i>';
    button.setAttribute('aria-label', 'Go to top');
    button.style.cssText = `
      position: fixed;
      bottom: 30px;
      right: 30px;
      width: 50px;
      height: 50px;
      background-color: var(--color-primary);
      color: white;
      border: none;
      border-radius: 50%;
      font-size: 1.25rem;
      cursor: pointer;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 999;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    document.body.appendChild(button);

    window.addEventListener('scroll', debounce(() => {
      if (window.scrollY > 500) {
        button.style.opacity = '1';
        button.style.visibility = 'visible';
      } else {
        button.style.opacity = '0';
        button.style.visibility = 'hidden';
      }
    }, 50), { passive: true });

    button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    button.addEventListener('mouseenter', () => {
      button.style.transform = 'translateY(-5px)';
    });

    button.addEventListener('mouseleave', () => {
      button.style.transform = 'translateY(0)';
    });
  }

  // ========================================
  // Smooth Scrolling for Anchor Links
  // ========================================

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;

        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  // ========================================
  // Stats Counter Animation
  // ========================================

  function initStatsAnimation() {
    const stats = document.querySelectorAll('[data-count]');
    if (stats.length === 0) return;

    const observerOptions = {
      threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    stats.forEach(stat => observer.observe(stat));
  }

  function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'), 10);
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;

    const counter = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target.toLocaleString();
        clearInterval(counter);
      } else {
        element.textContent = Math.floor(current).toLocaleString();
      }
    }, 16);
  }

  // ========================================
  // Image Lazy Loading
  // ========================================

  function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src || img.src;
            img.classList.add('loaded');
            observer.unobserve(img);
          }
        });
      });

      lazyImages.forEach(img => imageObserver.observe(img));
    }
  }

  // ========================================
  // Parallax Effect
  // ========================================

  function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    if (parallaxElements.length === 0) return;

    window.addEventListener('scroll', debounce(() => {
      parallaxElements.forEach(element => {
        const scrollPosition = window.scrollY;
        const elementOffset = element.offsetTop;
        const elementHeight = element.offsetHeight;

        if (scrollPosition + window.innerHeight > elementOffset) {
          const offset = (scrollPosition - elementOffset) * 0.5;
          element.style.transform = `translateY(${offset}px)`;
        }
      });
    }, 30), { passive: true });
  }

  // ========================================
  // Newsletter Form Handling
  // ========================================

  function initNewsletterForm() {
    const newsletterForm = document.getElementById('newsletterForm');
    if (!newsletterForm) return;

    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      try {
        const email = newsletterForm.querySelector('input[type="email"]').value;

        if (!validateEmail(email)) {
          showToast('Please enter a valid email address', 'error');
          return;
        }

        // Simulate API call
        const button = newsletterForm.querySelector('button[type="submit"]');
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'Subscribing...';

        // In production, send to your backend
        // const response = await fetch('/api/newsletter', { ... });

        showToast('Thank you for subscribing!', 'success');
        newsletterForm.reset();

        button.disabled = false;
        button.textContent = originalText;
      } catch (error) {
        console.error('Newsletter subscription error:', error);
        showToast('An error occurred. Please try again.', 'error');
      }
    });
  }

  // ========================================
  // Product Quick View Modal
  // ========================================

  function initQuickView() {
    const quickViewButtons = document.querySelectorAll('[data-quick-view]');

    quickViewButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const productId = button.getAttribute('data-quick-view');
        openQuickViewModal(productId);
      });
    });
  }

  function openQuickViewModal(productId) {
    // Create modal if doesn't exist
    let modal = document.getElementById('quickViewModal');
    if (!modal) {
      modal = createQuickViewModal();
    }

    // Load product data (in production, fetch from API)
    const product = getProductData(productId);
    if (!product) return;

    // Populate modal with product data
    modal.querySelector('.modal-body').innerHTML = `
      <div class="row">
        <div class="col-md-6">
          <img src="${product.image}" class="img-fluid" alt="${product.name}">
        </div>
        <div class="col-md-6">
          <h3>${product.name}</h3>
          <p class="price">$${product.price.toFixed(2)}</p>
          <p class="description">${product.description}</p>
          <div class="rating">
            <i class="fas fa-star"></i> ${product.rating} (${product.reviews} reviews)
          </div>
          <button class="btn btn-primary" onclick="addToCartFromModal('${productId}')">Add to Cart</button>
        </div>
      </div>
    `;

    modal.classList.add('show');
    elements.body.classList.add('no-scroll');
  }

  function createQuickViewModal() {
    const modal = document.createElement('div');
    modal.id = 'quickViewModal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <span class="close">&times;</span>
        <div class="modal-body"></div>
      </div>
    `;

    modal.style.cssText = `
      display: none;
      position: fixed;
      z-index: 2000;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.4);
    `;

    modal.querySelector('.close').addEventListener('click', () => {
      modal.classList.remove('show');
      elements.body.classList.remove('no-scroll');
    });

    window.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
        elements.body.classList.remove('no-scroll');
      }
    });

    document.body.appendChild(modal);
    return modal;
  }

  // ========================================
  // Wishlist Functionality
  // ========================================

  function initWishlist() {
    const wishlistButtons = document.querySelectorAll('[data-wishlist]');

    wishlistButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const productId = button.getAttribute('data-wishlist');
        toggleWishlist(productId, button);
      });
    });

    // Update button states on load
    updateWishlistButtons();
  }

  function toggleWishlist(productId, button = null) {
    let wishlist = JSON.parse(localStorage.getItem(CONFIG.wishlistKey)) || [];

    if (wishlist.includes(productId)) {
      wishlist = wishlist.filter(id => id !== productId);
      showToast('Removed from wishlist', 'info');
    } else {
      wishlist.push(productId);
      showToast('Added to wishlist', 'success');
    }

    localStorage.setItem(CONFIG.wishlistKey, JSON.stringify(wishlist));

    if (button) {
      updateWishlistButton(button, wishlist.includes(productId));
    }

    updateWishlistButtons();
  }

  function updateWishlistButton(button, isWishlisted) {
    if (isWishlisted) {
      button.classList.add('wishlisted');
      button.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
      button.classList.remove('wishlisted');
      button.innerHTML = '<i class="far fa-heart"></i>';
    }
  }

  function updateWishlistButtons() {
    const wishlist = JSON.parse(localStorage.getItem(CONFIG.wishlistKey)) || [];
    const buttons = document.querySelectorAll('[data-wishlist]');

    buttons.forEach(button => {
      const productId = button.getAttribute('data-wishlist');
      updateWishlistButton(button, wishlist.includes(productId));
    });
  }

  function getWishlist() {
    return JSON.parse(localStorage.getItem(CONFIG.wishlistKey)) || [];
  }

  // ========================================
  // Cart Badge Update
  // ========================================

  function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem(CONFIG.cartKey)) || [];
    const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

    if (elements.cartBadge) {
      elements.cartBadge.textContent = count;
      if (count > 0) {
        elements.cartBadge.style.display = 'flex';
      } else {
        elements.cartBadge.style.display = 'none';
      }
    }
  }

  // ========================================
  // Toast Notifications (already defined above)
  // ========================================

  // Expose toast function globally
  window.showToast = showToast;

  // ========================================
  // Utility Functions
  // ========================================

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function getProductData(productId) {
    // This would be replaced with actual API call in production
    const products = {
      '1': {
        name: 'Premium Sports Shoes',
        price: 129.99,
        image: '/images/product-1.jpg',
        description: 'High-performance athletic shoes for running and training',
        rating: 4.5,
        reviews: 156
      }
    };
    return products[productId];
  }

  window.addToCartFromModal = function(productId) {
    addToCart(productId);
  };

  function addToCart(productId, quantity = 1) {
    let cart = JSON.parse(localStorage.getItem(CONFIG.cartKey)) || [];
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ id: productId, quantity });
    }

    localStorage.setItem(CONFIG.cartKey, JSON.stringify(cart));
    updateCartBadge();
    showToast('Added to cart!', 'success');
  }

  // ========================================
  // Window Resize Handler
  // ========================================

  const handleResize = debounce(() => {
    if (window.innerWidth > CONFIG.mobileBreakpoint) {
      closeMobileMenu();
    }
  }, 250);

  window.addEventListener('resize', handleResize);

  // ========================================
  // Initialize All Features
  // ========================================

  function init() {
    try {
      ensureAnimations();
      initAOS();
      initSwipers();
      createGoToTopButton();
      initSmoothScroll();
      initStatsAnimation();
      initLazyLoading();
      initParallax();
      initNewsletterForm();
      initQuickView();
      initWishlist();
      updateCartBadge();

      // Listen for cart updates
      window.addEventListener('storage', (e) => {
        if (e.key === CONFIG.cartKey) {
          updateCartBadge();
        }
      });

      console.log('SportZone website initialized successfully');
    } catch (error) {
      console.error('Initialization error:', error);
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

  window.SportZone = {
    toggleWishlist,
    getWishlist,
    updateCartBadge,
    addToCart,
    showToast,
    getProductData
  };

})();
