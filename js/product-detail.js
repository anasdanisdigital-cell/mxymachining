/**
 * SportZone - Product Detail Page JavaScript
 * Handles product image zoom, thumbnails, variants, reviews, and related products
 */

(function() {
  'use strict';

  // ========================================
  // Configuration
  // ========================================

  const CONFIG = {
    cartKey: 'sportzone_cart',
    reviewsKey: 'sportzone_reviews',
    maxReviewLength: 500,
    maxTitleLength: 100
  };

  // ========================================
  // State
  // ========================================

  let productState = {
    selectedSize: null,
    selectedColor: null,
    quantity: 1,
    selectedRating: 0
  };

  // ========================================
  // DOM Elements
  // ========================================

  const elements = {
    mainImage: document.querySelector('[data-main-image]'),
    thumbnails: document.querySelectorAll('[data-thumbnail]'),
    sizeButtons: document.querySelectorAll('[data-size]'),
    colorButtons: document.querySelectorAll('[data-color]'),
    quantityInput: document.querySelector('input[name="quantity"]'),
    quantityDecrement: document.querySelector('[data-quantity-decrement]'),
    quantityIncrement: document.querySelector('[data-quantity-increment]'),
    addToCartBtn: document.querySelector('[data-add-to-cart]'),
    addToWishlistBtn: document.querySelector('[data-add-to-wishlist]'),
    reviewForm: document.getElementById('reviewForm'),
    reviewsList: document.querySelector('[data-reviews-list]'),
    ratingStars: document.querySelectorAll('[data-rating-star]'),
    relatedProductsCarousel: document.querySelector('[data-related-products]'),
    imageLightbox: null
  };

  // ========================================
  // Image Zoom Functionality
  // ========================================

  function initImageZoom() {
    if (!elements.mainImage) return;

    elements.mainImage.addEventListener('click', () => {
      openImageLightbox(elements.mainImage.src);
    });

    // Add hover zoom effect
    const imageWrapper = elements.mainImage?.parentElement;
    if (imageWrapper) {
      imageWrapper.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 768) return; // Disable on mobile

        const rect = imageWrapper.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        elements.mainImage.style.transformOrigin = `${x}% ${y}%`;
        elements.mainImage.style.transform = 'scale(1.5)';
      });

      imageWrapper.addEventListener('mouseleave', () => {
        elements.mainImage.style.transform = 'scale(1)';
      });
    }
  }

  function openImageLightbox(src) {
    const lightbox = document.createElement('div');
    lightbox.className = 'image-lightbox';
    lightbox.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 3000;
      cursor: zoom-out;
    `;

    const img = document.createElement('img');
    img.src = src;
    img.style.cssText = `
      max-width: 90%;
      max-height: 90%;
      object-fit: contain;
    `;

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';
    closeBtn.style.cssText = `
      position: absolute;
      top: 20px;
      right: 20px;
      background: white;
      border: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      font-size: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    lightbox.appendChild(img);
    lightbox.appendChild(closeBtn);
    document.body.appendChild(lightbox);

    function closeLightbox() {
      lightbox.remove();
    }

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  // ========================================
  // Thumbnail Gallery
  // ========================================

  function initThumbnailGallery() {
    elements.thumbnails.forEach(thumbnail => {
      thumbnail.addEventListener('click', (e) => {
        e.preventDefault();
        const imageSrc = thumbnail.getAttribute('data-thumbnail');

        if (!imageSrc) return;

        // Update main image
        if (elements.mainImage) {
          elements.mainImage.src = imageSrc;
          elements.mainImage.style.opacity = '0.7';
          setTimeout(() => {
            elements.mainImage.style.opacity = '1';
          }, 200);
        }

        // Update active thumbnail
        elements.thumbnails.forEach(t => t.classList.remove('active'));
        thumbnail.classList.add('active');
      });
    });
  }

  // ========================================
  // Size Selection
  // ========================================

  function initSizeSelection() {
    elements.sizeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();

        if (btn.hasAttribute('disabled')) {
          if (window.showToast) {
            window.showToast('This size is out of stock', 'info');
          }
          return;
        }

        // Update selection
        elements.sizeButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        productState.selectedSize = btn.getAttribute('data-size');
      });
    });
  }

  // ========================================
  // Color Selection
  // ========================================

  function initColorSelection() {
    elements.colorButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();

        // Update selection
        elements.colorButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        productState.selectedColor = btn.getAttribute('data-color');

        // Update main image if color has specific image
        const colorImage = btn.getAttribute('data-image');
        if (colorImage && elements.mainImage) {
          elements.mainImage.src = colorImage;
        }
      });
    });
  }

  // ========================================
  // Quantity Control
  // ========================================

  function initQuantityControl() {
    if (elements.quantityDecrement) {
      elements.quantityDecrement.addEventListener('click', (e) => {
        e.preventDefault();
        decrementQuantity();
      });
    }

    if (elements.quantityIncrement) {
      elements.quantityIncrement.addEventListener('click', (e) => {
        e.preventDefault();
        incrementQuantity();
      });
    }

    if (elements.quantityInput) {
      elements.quantityInput.addEventListener('change', (e) => {
        let value = parseInt(e.target.value, 10);

        if (isNaN(value) || value < 1) {
          value = 1;
        } else if (value > 99) {
          value = 99;
        }

        productState.quantity = value;
        elements.quantityInput.value = value;
      });

      // Handle manual input
      elements.quantityInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
      });
    }
  }

  function incrementQuantity() {
    if (productState.quantity < 99) {
      productState.quantity++;
      updateQuantityInput();
    }
  }

  function decrementQuantity() {
    if (productState.quantity > 1) {
      productState.quantity--;
      updateQuantityInput();
    }
  }

  function updateQuantityInput() {
    if (elements.quantityInput) {
      elements.quantityInput.value = productState.quantity;
    }
  }

  // ========================================
  // Add to Cart
  // ========================================

  function initAddToCart() {
    if (elements.addToCartBtn) {
      elements.addToCartBtn.addEventListener('click', (e) => {
        e.preventDefault();

        const productId = elements.addToCartBtn.getAttribute('data-product-id');
        const productName = document.querySelector('[data-product-name]')?.textContent;

        // Validate selections
        if (elements.sizeButtons.length > 0 && !productState.selectedSize) {
          if (window.showToast) {
            window.showToast('Please select a size', 'error');
          }
          return;
        }

        if (elements.colorButtons.length > 0 && !productState.selectedColor) {
          if (window.showToast) {
            window.showToast('Please select a color', 'error');
          }
          return;
        }

        addToCart(productId, productName);
      });
    }
  }

  function addToCart(productId, productName) {
    let cart = JSON.parse(localStorage.getItem(CONFIG.cartKey)) || [];

    const cartItem = {
      id: productId,
      name: productName,
      quantity: productState.quantity,
      size: productState.selectedSize,
      color: productState.selectedColor,
      price: parseFloat(document.querySelector('[data-product-price]')?.textContent || 0),
      image: elements.mainImage?.src
    };

    const existingItem = cart.find(item =>
      item.id === productId &&
      item.size === productState.selectedSize &&
      item.color === productState.selectedColor
    );

    if (existingItem) {
      existingItem.quantity += productState.quantity;
    } else {
      cart.push(cartItem);
    }

    localStorage.setItem(CONFIG.cartKey, JSON.stringify(cart));

    // Update cart badge
    if (window.SportZone?.updateCartBadge) {
      window.SportZone.updateCartBadge();
    }

    if (window.showToast) {
      window.showToast(`${productName} added to cart!`, 'success');
    }

    // Reset quantity
    productState.quantity = 1;
    updateQuantityInput();
  }

  // ========================================
  // Wishlist
  // ========================================

  function initWishlist() {
    if (elements.addToWishlistBtn) {
      elements.addToWishlistBtn.addEventListener('click', (e) => {
        e.preventDefault();

        const productId = elements.addToWishlistBtn.getAttribute('data-product-id');

        if (window.SportZone?.toggleWishlist) {
          window.SportZone.toggleWishlist(productId, elements.addToWishlistBtn);
        }
      });
    }
  }

  // ========================================
  // Reviews
  // ========================================

  function initReviews() {
    initStarRating();
    initReviewForm();
    loadReviews();
  }

  function initStarRating() {
    elements.ratingStars.forEach(star => {
      star.addEventListener('click', (e) => {
        e.preventDefault();
        const rating = star.getAttribute('data-rating-star');
        productState.selectedRating = parseInt(rating, 10);

        // Update visual state
        elements.ratingStars.forEach(s => {
          const starRating = parseInt(s.getAttribute('data-rating-star'), 10);
          if (starRating <= productState.selectedRating) {
            s.classList.add('active');
          } else {
            s.classList.remove('active');
          }
        });
      });

      // Hover effect
      star.addEventListener('mouseenter', (e) => {
        const rating = parseInt(star.getAttribute('data-rating-star'), 10);
        elements.ratingStars.forEach(s => {
          const starRating = parseInt(s.getAttribute('data-rating-star'), 10);
          if (starRating <= rating) {
            s.style.color = '#fbbf24';
          } else {
            s.style.color = '#d1d5db';
          }
        });
      });

      star.addEventListener('mouseleave', () => {
        elements.ratingStars.forEach(s => {
          const starRating = parseInt(s.getAttribute('data-rating-star'), 10);
          if (starRating <= productState.selectedRating) {
            s.style.color = '#fbbf24';
          } else {
            s.style.color = '#d1d5db';
          }
        });
      });
    });
  }

  function initReviewForm() {
    if (!elements.reviewForm) return;

    elements.reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (productState.selectedRating === 0) {
        if (window.showToast) {
          window.showToast('Please select a rating', 'error');
        }
        return;
      }

      const titleInput = elements.reviewForm.querySelector('input[name="title"]');
      const contentInput = elements.reviewForm.querySelector('textarea[name="content"]');

      const title = titleInput?.value.trim();
      const content = contentInput?.value.trim();

      if (!title) {
        if (window.showToast) {
          window.showToast('Please enter a review title', 'error');
        }
        return;
      }

      if (!content) {
        if (window.showToast) {
          window.showToast('Please enter a review', 'error');
        }
        return;
      }

      if (title.length > CONFIG.maxTitleLength) {
        if (window.showToast) {
          window.showToast(`Title must be ${CONFIG.maxTitleLength} characters or less`, 'error');
        }
        return;
      }

      if (content.length > CONFIG.maxReviewLength) {
        if (window.showToast) {
          window.showToast(`Review must be ${CONFIG.maxReviewLength} characters or less`, 'error');
        }
        return;
      }

      submitReview(title, content, productState.selectedRating);
    });
  }

  function submitReview(title, content, rating) {
    const productId = document.querySelector('[data-product-id]')?.getAttribute('data-product-id');

    const review = {
      id: Date.now(),
      productId,
      title,
      content,
      rating,
      author: 'Anonymous',
      date: new Date().toLocaleDateString(),
      helpful: 0
    };

    let reviews = JSON.parse(localStorage.getItem(CONFIG.reviewsKey)) || [];
    reviews.unshift(review);

    localStorage.setItem(CONFIG.reviewsKey, JSON.stringify(reviews));

    // Clear form
    elements.reviewForm.reset();
    productState.selectedRating = 0;
    elements.ratingStars.forEach(s => s.classList.remove('active'));

    loadReviews();

    if (window.showToast) {
      window.showToast('Thank you for your review!', 'success');
    }
  }

  function loadReviews() {
    if (!elements.reviewsList) return;

    const productId = document.querySelector('[data-product-id]')?.getAttribute('data-product-id');
    const allReviews = JSON.parse(localStorage.getItem(CONFIG.reviewsKey)) || [];
    const reviews = allReviews.filter(r => r.productId === productId).slice(0, 5);

    if (reviews.length === 0) {
      elements.reviewsList.innerHTML = '<p>No reviews yet. Be the first to review this product!</p>';
      return;
    }

    elements.reviewsList.innerHTML = reviews.map(review =>
      createReviewElement(review)
    ).join('');

    // Attach helpful button listeners
    document.querySelectorAll('[data-review-helpful]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const reviewId = btn.getAttribute('data-review-helpful');
        markHelpful(reviewId);
      });
    });
  }

  function createReviewElement(review) {
    const stars = '<i class="fas fa-star"></i>'.repeat(review.rating) +
                 '<i class="far fa-star"></i>'.repeat(5 - review.rating);

    return `
      <div class="review-item">
        <div class="review-header">
          <div class="review-rating">${stars}</div>
          <h4 class="review-title">${escapeHtml(review.title)}</h4>
        </div>
        <div class="review-meta">
          <span class="review-author">${escapeHtml(review.author)}</span>
          <span class="review-date">${review.date}</span>
        </div>
        <p class="review-content">${escapeHtml(review.content)}</p>
        <button class="btn-helpful" data-review-helpful="${review.id}">
          <i class="far fa-thumbs-up"></i> Helpful (${review.helpful})
        </button>
      </div>
    `;
  }

  function markHelpful(reviewId) {
    let reviews = JSON.parse(localStorage.getItem(CONFIG.reviewsKey)) || [];
    const review = reviews.find(r => r.id == reviewId);

    if (review) {
      review.helpful++;
      localStorage.setItem(CONFIG.reviewsKey, JSON.stringify(reviews));
      loadReviews();

      if (window.showToast) {
        window.showToast('Thank you for your feedback!', 'info');
      }
    }
  }

  // ========================================
  // Related Products
  // ========================================

  function initRelatedProducts() {
    if (!elements.relatedProductsCarousel) return;

    // In production, fetch related products from API
    // For now, this would be populated by the HTML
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
      initImageZoom();
      initThumbnailGallery();
      initSizeSelection();
      initColorSelection();
      initQuantityControl();
      initAddToCart();
      initWishlist();
      initReviews();
      initRelatedProducts();

      console.log('Product detail page initialized');
    } catch (error) {
      console.error('Product detail page initialization error:', error);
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

})();
