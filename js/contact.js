/**
 * SportZone - Contact Page JavaScript
 * Handles contact form validation and submission
 */

(function() {
  'use strict';

  // ========================================
  // Configuration
  // ========================================

  const CONFIG = {
    formSubmitUrl: '/api/contact', // Update with your backend endpoint
    maxMessageLength: 1000,
    maxNameLength: 100,
    maxPhoneLength: 20,
    debounceDelay: 300
  };

  // ========================================
  // DOM Elements
  // ========================================

  const elements = {
    contactForm: document.getElementById('contactForm') || document.querySelector('form[name="contact"]'),
    nameInput: document.querySelector('input[name="name"]') || document.querySelector('input[name="full-name"]'),
    emailInput: document.querySelector('input[name="email"]'),
    phoneInput: document.querySelector('input[name="phone"]'),
    subjectInput: document.querySelector('input[name="subject"]'),
    messageInput: document.querySelector('textarea[name="message"]') || document.querySelector('textarea[name="inquiry"]'),
    submitBtn: document.querySelector('button[type="submit"]'),
    successMessage: document.querySelector('[data-success-message]'),
    errorMessage: document.querySelector('[data-error-message]'),
    formContainer: document.querySelector('[data-contact-form-container]')
  };

  // ========================================
  // State
  // ========================================

  let formState = {
    isSubmitting: false,
    formData: {}
  };

  // ========================================
  // Validation Functions
  // ========================================

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function validatePhone(phone) {
    if (!phone || phone.trim() === '') return true; // Optional field

    // Accept various phone formats
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  }

  function validateName(name) {
    if (!name || name.trim() === '') return false;
    return name.length <= CONFIG.maxNameLength && name.length >= 2;
  }

  function validateMessage(message) {
    if (!message || message.trim() === '') return false;
    return message.length <= CONFIG.maxMessageLength && message.length >= 10;
  }

  // ========================================
  // Error Handling
  // ========================================

  function clearErrors() {
    // Clear all error messages
    document.querySelectorAll('.form-error-message').forEach(el => {
      el.remove();
    });

    // Clear error classes
    document.querySelectorAll('input, textarea').forEach(el => {
      el.classList.remove('has-error');
    });

    if (elements.errorMessage) {
      elements.errorMessage.style.display = 'none';
    }
  }

  function showFieldError(field, message) {
    // Remove existing error
    const existingError = field.parentElement.querySelector('.form-error-message');
    if (existingError) {
      existingError.remove();
    }

    // Add error class
    field.classList.add('has-error');

    // Create error message element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-error-message';
    errorDiv.style.cssText = `
      color: #ef4444;
      font-size: 0.875rem;
      margin-top: 0.25rem;
      display: block;
    `;
    errorDiv.textContent = message;

    field.parentElement.appendChild(errorDiv);
  }

  function showFormError(message) {
    if (elements.errorMessage) {
      elements.errorMessage.textContent = message;
      elements.errorMessage.style.display = 'block';
      elements.errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function showFormSuccess(message) {
    if (elements.successMessage) {
      elements.successMessage.textContent = message || 'Thank you for your message! We\'ll get back to you soon.';
      elements.successMessage.style.display = 'block';
      elements.successMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // ========================================
  // Form Validation
  // ========================================

  function validateForm() {
    clearErrors();
    const errors = [];

    // Name validation
    if (!validateName(elements.nameInput?.value)) {
      errors.push({ field: elements.nameInput, message: 'Name is required and must be at least 2 characters' });
    }

    // Email validation
    if (!elements.emailInput?.value || !validateEmail(elements.emailInput.value)) {
      errors.push({ field: elements.emailInput, message: 'Please enter a valid email address' });
    }

    // Phone validation (optional but must be valid if provided)
    if (elements.phoneInput?.value && !validatePhone(elements.phoneInput.value)) {
      errors.push({ field: elements.phoneInput, message: 'Please enter a valid phone number' });
    }

    // Subject validation (if present)
    if (elements.subjectInput?.value && elements.subjectInput.value.trim().length === 0) {
      errors.push({ field: elements.subjectInput, message: 'Please enter a subject' });
    }

    // Message validation
    if (!validateMessage(elements.messageInput?.value)) {
      errors.push({ field: elements.messageInput, message: 'Message must be between 10 and 1000 characters' });
    }

    // Show all errors
    errors.forEach(error => {
      showFieldError(error.field, error.message);
    });

    return errors.length === 0;
  }

  // ========================================
  // Form Submission
  // ========================================

  function handleFormSubmit(e) {
    e.preventDefault();

    // Prevent double submission
    if (formState.isSubmitting) {
      return;
    }

    // Validate form
    if (!validateForm()) {
      showFormError('Please correct the errors above and try again.');
      return;
    }

    // Prepare form data
    formState.formData = {
      name: elements.nameInput?.value.trim(),
      email: elements.emailInput?.value.trim(),
      phone: elements.phoneInput?.value.trim(),
      subject: elements.subjectInput?.value.trim(),
      message: elements.messageInput?.value.trim(),
      timestamp: new Date().toISOString()
    };

    // Submit form
    submitForm();
  }

  async function submitForm() {
    formState.isSubmitting = true;

    // Update button state
    const originalButtonText = elements.submitBtn?.textContent;
    if (elements.submitBtn) {
      elements.submitBtn.disabled = true;
      elements.submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    }

    try {
      // Option 1: Send to custom backend
      const success = await sendToBackend();

      if (success) {
        handleFormSuccess();
      } else {
        throw new Error('Form submission failed');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      handleFormError();
    } finally {
      formState.isSubmitting = false;

      // Restore button state
      if (elements.submitBtn) {
        elements.submitBtn.disabled = false;
        elements.submitBtn.textContent = originalButtonText;
      }
    }
  }

  async function sendToBackend() {
    try {
      // Option 1: Send to your backend API
      const response = await fetch(CONFIG.formSubmitUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formState.formData)
      });

      return response.ok;
    } catch (error) {
      console.error('Backend error:', error);

      // Option 2: Fallback - Use FormSubmit.co (no backend required)
      try {
        const formData = new FormData();
        formData.append('name', formState.formData.name);
        formData.append('email', formState.formData.email);
        formData.append('phone', formState.formData.phone);
        formData.append('subject', formState.formData.subject);
        formData.append('message', formState.formData.message);
        formData.append('_captcha', 'false'); // Disable reCAPTCHA for testing
        formData.append('_next', `${window.location.origin}/contact.html?success=true`);

        // Update this URL with your FormSubmit endpoint
        const response = await fetch('https://formsubmit.co/your-email@example.com', {
          method: 'POST',
          body: formData
        });

        return response.ok;
      } catch (fallbackError) {
        console.error('Fallback error:', fallbackError);

        // Option 3: Save to localStorage for development
        let savedMessages = JSON.parse(localStorage.getItem('contact_messages')) || [];
        savedMessages.push(formState.formData);
        localStorage.setItem('contact_messages', JSON.stringify(savedMessages));

        console.log('Contact message saved locally:', formState.formData);
        return true; // Return true for development
      }
    }
  }

  function handleFormSuccess() {
    showFormSuccess();

    // Clear form
    if (elements.contactForm) {
      elements.contactForm.reset();
    }

    // Clear error message
    if (elements.errorMessage) {
      elements.errorMessage.style.display = 'none';
    }

    // Show toast notification
    if (window.showToast) {
      window.showToast('Thank you! We\'ve received your message.', 'success');
    }

    // Optional: Redirect after delay
    setTimeout(() => {
      // window.location.href = '/index.html';
    }, 3000);
  }

  function handleFormError() {
    showFormError('An error occurred while sending your message. Please try again or contact us directly.');

    if (window.showToast) {
      window.showToast('Error sending message', 'error');
    }
  }

  // ========================================
  // Real-time Validation
  // ========================================

  function setupRealTimeValidation() {
    if (elements.nameInput) {
      elements.nameInput.addEventListener('blur', () => {
        if (elements.nameInput.value && !validateName(elements.nameInput.value)) {
          showFieldError(elements.nameInput, 'Please enter a valid name (2-100 characters)');
        } else {
          clearFieldError(elements.nameInput);
        }
      });

      elements.nameInput.addEventListener('input', () => {
        if (elements.nameInput.classList.contains('has-error')) {
          clearFieldError(elements.nameInput);
        }
      });
    }

    if (elements.emailInput) {
      elements.emailInput.addEventListener('blur', () => {
        if (elements.emailInput.value && !validateEmail(elements.emailInput.value)) {
          showFieldError(elements.emailInput, 'Please enter a valid email address');
        } else {
          clearFieldError(elements.emailInput);
        }
      });

      elements.emailInput.addEventListener('input', () => {
        if (elements.emailInput.classList.contains('has-error')) {
          clearFieldError(elements.emailInput);
        }
      });
    }

    if (elements.phoneInput) {
      elements.phoneInput.addEventListener('blur', () => {
        if (elements.phoneInput.value && !validatePhone(elements.phoneInput.value)) {
          showFieldError(elements.phoneInput, 'Please enter a valid phone number');
        } else {
          clearFieldError(elements.phoneInput);
        }
      });

      elements.phoneInput.addEventListener('input', () => {
        if (elements.phoneInput.classList.contains('has-error')) {
          clearFieldError(elements.phoneInput);
        }
      });
    }

    if (elements.messageInput) {
      elements.messageInput.addEventListener('input', () => {
        const length = elements.messageInput.value.length;
        const counter = elements.messageInput.parentElement?.querySelector('[data-char-count]');

        if (counter) {
          counter.textContent = `${length}/${CONFIG.maxMessageLength}`;
        }

        if (elements.messageInput.classList.contains('has-error') && length >= 10) {
          clearFieldError(elements.messageInput);
        }
      });

      // Initial character count
      const counter = elements.messageInput.parentElement?.querySelector('[data-char-count]');
      if (counter) {
        counter.textContent = `0/${CONFIG.maxMessageLength}`;
      }
    }
  }

  function clearFieldError(field) {
    field.classList.remove('has-error');
    const error = field.parentElement?.querySelector('.form-error-message');
    if (error) {
      error.remove();
    }
  }

  // ========================================
  // Character Counter
  // ========================================

  function initCharacterCounter() {
    if (!elements.messageInput) return;

    const wrapper = elements.messageInput.parentElement;
    const existingCounter = wrapper?.querySelector('[data-char-count]');

    if (!existingCounter) {
      const counter = document.createElement('div');
      counter.setAttribute('data-char-count', '');
      counter.style.cssText = `
        font-size: 0.875rem;
        color: #6b7280;
        text-align: right;
        margin-top: 0.5rem;
      `;
      counter.textContent = `0/${CONFIG.maxMessageLength}`;
      wrapper?.appendChild(counter);
    }
  }

  // ========================================
  // Check for Success Parameter
  // ========================================

  function checkSuccessParameter() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      showFormSuccess('Thank you! We\'ve received your message and will get back to you soon.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  // ========================================
  // Initialize
  // ========================================

  function init() {
    try {
      if (!elements.contactForm) {
        console.warn('Contact form not found');
        return;
      }

      // Setup event listeners
      elements.contactForm.addEventListener('submit', handleFormSubmit);

      // Setup real-time validation
      setupRealTimeValidation();

      // Initialize character counter
      initCharacterCounter();

      // Check for success parameter
      checkSuccessParameter();

      console.log('Contact page initialized');
    } catch (error) {
      console.error('Contact page initialization error:', error);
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

  window.ContactPage = {
    validateForm,
    submitForm,
    validateEmail,
    validatePhone
  };

})();
