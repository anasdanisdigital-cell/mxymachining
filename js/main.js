/**
 * MXY Machining - Main JavaScript
 * Handles navigation, scrolling, animations, and UI interactions
 */

(function() {
  'use strict';

  // ========================================
  // Global Variables
  // ========================================

  const header = document.getElementById('header');
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const quoteModal = document.getElementById('quoteModal');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');
  const headerCtaBtn = document.getElementById('headerCtaBtn');
  const heroQuoteBtn = document.getElementById('heroQuoteBtn');
  const tabButtons = document.querySelectorAll('.tab-button');
  const sections = document.querySelectorAll('section[id]');

  // ========================================
  // Sticky Header on Scroll
  // ========================================

  function handleHeaderScroll() {
    if (window.scrollY > 100) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  // ========================================
  // Mobile Menu Toggle
  // ========================================

  function toggleMobileMenu() {
    mobileMenuToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.classList.toggle('no-scroll');
  }

  function closeMobileMenu() {
    mobileMenuToggle.classList.remove('active');
    navMenu.classList.remove('active');
    document.body.classList.remove('no-scroll');
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
  }

  // Close mobile menu when clicking on nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow default smooth scroll behavior
      closeMobileMenu();
    });
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('active')) {
      if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
        closeMobileMenu();
      }
    }
  });

  // ========================================
  // Smooth Scroll for Navigation Links
  // ========================================

  function smoothScrollToSection(e) {
    const href = e.currentTarget.getAttribute('href');

    // Only handle internal links
    if (href.startsWith('#')) {
      e.preventDefault();

      const targetId = href.substring(1);
      const targetSection = document.getElementById(targetId);

      if (targetSection) {
        const headerHeight = header.offsetHeight;
        const targetPosition = targetSection.offsetTop - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Update active link
        updateActiveNavLink(href);
      }
    }
  }

  navLinks.forEach(link => {
    link.addEventListener('click', smoothScrollToSection);
  });

  // ========================================
  // Active Navigation Highlighting
  // ========================================

  function updateActiveNavLink(activeHref = null) {
    if (activeHref) {
      // Manual update when clicking
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === activeHref) {
          link.classList.add('active');
        }
      });
    } else {
      // Auto-update based on scroll position
      let current = '';

      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        const headerHeight = header.offsetHeight;

        if (window.scrollY >= sectionTop - headerHeight - 100) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    }
  }

  // ========================================
  // Scroll Event Listeners
  // ========================================

  let scrollTimeout;

  function handleScroll() {
    handleHeaderScroll();

    // Debounce active nav link update
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      updateActiveNavLink();
    }, 100);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Initial call
  handleHeaderScroll();
  updateActiveNavLink();

  // ========================================
  // Quote Modal Functionality
  // ========================================

  function openQuoteModal() {
    if (quoteModal) {
      quoteModal.classList.add('active');
      document.body.classList.add('no-scroll');

      // Focus first input for accessibility
      const firstInput = quoteModal.querySelector('input[type="text"]');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
      }
    }
  }

  function closeQuoteModal() {
    if (quoteModal) {
      quoteModal.classList.remove('active');
      document.body.classList.remove('no-scroll');
    }
  }

  if (headerCtaBtn) {
    headerCtaBtn.addEventListener('click', openQuoteModal);
  }

  if (heroQuoteBtn) {
    heroQuoteBtn.addEventListener('click', openQuoteModal);
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeQuoteModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', closeQuoteModal);
  }

  // Close modal with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && quoteModal.classList.contains('active')) {
      closeQuoteModal();
    }
  });

  // ========================================
  // Material Tabs Functionality
  // ========================================

  function switchTab(tabName) {
    // Update button states
    tabButtons.forEach(button => {
      button.classList.remove('active');
      if (button.getAttribute('data-tab') === tabName) {
        button.classList.add('active');
      }
    });

    // Update tab content
    const tabPanes = document.querySelectorAll('.tab-pane');
    tabPanes.forEach(pane => {
      pane.classList.remove('active');
      if (pane.id === tabName) {
        pane.classList.add('active');
      }
    });
  }

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabName = button.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // ========================================
  // Intersection Observer for Animations
  // ========================================

  function initScrollAnimations() {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Optional: Stop observing after animation
          // observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll(
      '.service-card, .value-prop, .industry-card, .testimonial-card, .blog-card, .spec-item'
    );

    animatedElements.forEach((el, index) => {
      el.classList.add('fade-in');
      // Stagger animation delay
      el.style.transitionDelay = `${index * 0.05}s`;
      observer.observe(el);
    });
  }

  // ========================================
  // Lazy Loading Images
  // ========================================

  function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;

            // Add fade-in effect
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.5s ease-in-out';

            img.addEventListener('load', () => {
              img.style.opacity = '1';
            });

            observer.unobserve(img);
          }
        });
      });

      lazyImages.forEach(img => imageObserver.observe(img));
    }
  }

  // ========================================
  // Back to Top Button (Optional Enhancement)
  // ========================================

  function createBackToTopButton() {
    // Create button element
    const backToTopBtn = document.createElement('button');
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    backToTopBtn.style.cssText = `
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
      box-shadow: var(--shadow-lg);
      z-index: 999;
    `;

    document.body.appendChild(backToTopBtn);

    // Show/hide based on scroll
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTopBtn.style.opacity = '1';
        backToTopBtn.style.visibility = 'visible';
      } else {
        backToTopBtn.style.opacity = '0';
        backToTopBtn.style.visibility = 'hidden';
      }
    }, { passive: true });

    // Scroll to top on click
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    // Hover effect
    backToTopBtn.addEventListener('mouseenter', () => {
      backToTopBtn.style.transform = 'translateY(-5px)';
    });

    backToTopBtn.addEventListener('mouseleave', () => {
      backToTopBtn.style.transform = 'translateY(0)';
    });
  }

  // ========================================
  // Performance: Debounce Function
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

  // ========================================
  // Window Resize Handler
  // ========================================

  const handleResize = debounce(() => {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > 768) {
      closeMobileMenu();
    }
  }, 250);

  window.addEventListener('resize', handleResize);

  // ========================================
  // Search Functionality (Optional)
  // ========================================

  function initSearch() {
    const searchInput = document.getElementById('searchInput');

    if (searchInput) {
      searchInput.addEventListener('input', debounce((e) => {
        const searchTerm = e.target.value.toLowerCase();

        // Search through service cards and blog cards
        const searchableCards = document.querySelectorAll(
          '.service-card, .blog-card, .industry-card'
        );

        searchableCards.forEach(card => {
          const text = card.textContent.toLowerCase();

          if (text.includes(searchTerm) || searchTerm === '') {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      }, 300));
    }
  }

  // ========================================
  // Analytics Event Tracking (Optional)
  // ========================================

  function trackEvent(category, action, label) {
    // Placeholder for analytics integration
    // Example: Google Analytics, Mixpanel, etc.
    console.log(`Event: ${category} - ${action} - ${label}`);

    // If using Google Analytics:
    // if (typeof gtag !== 'undefined') {
    //   gtag('event', action, {
    //     'event_category': category,
    //     'event_label': label
    //   });
    // }
  }

  // Track CTA clicks
  document.querySelectorAll('.btn-primary, .cta-button').forEach(button => {
    button.addEventListener('click', () => {
      trackEvent('CTA', 'Click', button.textContent.trim());
    });
  });

  // Track service card interactions
  document.querySelectorAll('.service-link').forEach(link => {
    link.addEventListener('click', () => {
      const serviceTitle = link.closest('.service-card').querySelector('.service-title').textContent;
      trackEvent('Service', 'View Details', serviceTitle);
    });
  });

  // ========================================
  // Accessibility Enhancements
  // ========================================

  function initAccessibility() {
    // Add skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#home';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
      position: absolute;
      top: -40px;
      left: 0;
      background: var(--color-primary);
      color: white;
      padding: 8px 16px;
      text-decoration: none;
      z-index: 10000;
    `;

    skipLink.addEventListener('focus', () => {
      skipLink.style.top = '0';
    });

    skipLink.addEventListener('blur', () => {
      skipLink.style.top = '-40px';
    });

    document.body.insertBefore(skipLink, document.body.firstChild);

    // Ensure proper focus management in modal
    if (quoteModal) {
      quoteModal.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          const focusableElements = quoteModal.querySelectorAll(
            'input, select, textarea, button, [href], [tabindex]:not([tabindex="-1"])'
          );
          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      });
    }
  }

  // ========================================
  // Initialize All Features
  // ========================================

  function init() {
    // Core features
    initScrollAnimations();
    initLazyLoading();
    createBackToTopButton();
    initAccessibility();
    initSearch();

    // Log initialization
    console.log('MXY Machining website initialized successfully');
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
  // Expose Public API (if needed)
  // ========================================

  window.MXYMachining = {
    openQuoteModal,
    closeQuoteModal,
    trackEvent
  };

})();
