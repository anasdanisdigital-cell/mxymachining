/**
 * MXY Machining - Form Handler
 * Handles form validation and submission for contact and quote forms
 */

(function() {
  'use strict';

  // ========================================
  // Configuration
  // ========================================

  const CONFIG = {
    // Email service configuration
    // Option 1: FormSubmit.co (no backend required)
    FORMSUBMIT_URL: 'https://formsubmit.co/your-email@example.com',

    // Option 2: EmailJS (requires account setup)
    EMAILJS_SERVICE_ID: 'your_service_id',
    EMAILJS_TEMPLATE_ID: 'your_template_id',
    EMAILJS_PUBLIC_KEY: 'your_public_key',

    // File upload limits
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_FILE_TYPES: ['.step', '.stp', '.stl', '.pdf', '.dwg', '.dxf']
  };

  // ========================================
  // Form Elements
  // ========================================

  const quoteForm = document.getElementById('quoteForm');
  const contactForm = document.getElementById('contactForm');
  const quoteFormMessage = document.getElementById('quoteFormMessage');
  const contactFormMessage = document.getElementById('contactFormMessage');

  // ========================================
  // Validation Helpers
  // ========================================

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function validatePhone(phone) {
    // Allow optional phone with various formats
    if (!phone || phone.trim() === '') return true;

    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  }

  function validateFileUpload(fileInput) {
    if (!fileInput.files || fileInput.files.length === 0) {
      return { valid: true };
    }

    const file = fileInput.files[0];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();

    // Check file size
    if (file.size > CONFIG.MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size exceeds ${CONFIG.MAX_FILE_SIZE / (1024 * 1024)}MB limit`
      };
    }

    // Check file type
    if (!CONFIG.ALLOWED_FILE_TYPES.includes(fileExtension)) {
      return {
        valid: false,
        error: `Invalid file type. Allowed: ${CONFIG.ALLOWED_FILE_TYPES.join(', ')}`
      };
    }

    return { valid: true };
  }

  function showValidationError(input, message) {
    // Remove existing error
    const existingError = input.parentElement.querySelector('.validation-error');
    if (existingError) {
      existingError.remove();
    }

    // Add error class
    input.classList.add('error');

    // Create error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'validation-error';
    errorDiv.style.cssText = `
      color: var(--color-error);
      font-size: 0.8125rem;
      margin-top: 0.25rem;
    `;
    errorDiv.textContent = message;

    input.parentElement.appendChild(errorDiv);

    // Focus the input
    input.focus();
  }

  function clearValidationError(input) {
    input.classList.remove('error');

    const existingError = input.parentElement.querySelector('.validation-error');
    if (existingError) {
      existingError.remove();
    }
  }

  function showFormMessage(messageElement, type, message) {
    messageElement.className = `form-message show ${type}`;
    messageElement.textContent = message;

    // Auto-hide after 5 seconds for success messages
    if (type === 'success') {
      setTimeout(() => {
        messageElement.classList.remove('show');
      }, 5000);
    }
  }

  function clearFormMessage(messageElement) {
    messageElement.classList.remove('show');
    messageElement.className = 'form-message';
  }

  // ========================================
  // Quote Form Handler
  // ========================================

  function validateQuoteForm(formData) {
    const errors = [];

    // Name validation
    if (!formData.get('name') || formData.get('name').trim() === '') {
      errors.push({ field: 'quoteName', message: 'Name is required' });
    }

    // Email validation
    const email = formData.get('email');
    if (!email || email.trim() === '') {
      errors.push({ field: 'quoteEmail', message: 'Email is required' });
    } else if (!validateEmail(email)) {
      errors.push({ field: 'quoteEmail', message: 'Please enter a valid email address' });
    }

    // Phone validation (optional but must be valid if provided)
    const phone = formData.get('phone');
    if (phone && !validatePhone(phone)) {
      errors.push({ field: 'quotePhone', message: 'Please enter a valid phone number' });
    }

    // Service validation
    if (!formData.get('service') || formData.get('service') === '') {
      errors.push({ field: 'quoteService', message: 'Please select a service' });
    }

    // Project details validation
    if (!formData.get('details') || formData.get('details').trim() === '') {
      errors.push({ field: 'quoteDetails', message: 'Project details are required' });
    }

    // File validation
    const fileInput = document.getElementById('quoteFile');
    const fileValidation = validateFileUpload(fileInput);
    if (!fileValidation.valid) {
      errors.push({ field: 'quoteFile', message: fileValidation.error });
    }

    return errors;
  }

  async function handleQuoteSubmit(e) {
    e.preventDefault();

    // Clear previous messages and errors
    clearFormMessage(quoteFormMessage);
    quoteForm.querySelectorAll('input, select, textarea').forEach(clearValidationError);

    // Get form data
    const formData = new FormData(quoteForm);

    // Validate form
    const errors = validateQuoteForm(formData);

    if (errors.length > 0) {
      // Show first error
      const firstError = errors[0];
      const errorField = document.getElementById(firstError.field);
      if (errorField) {
        showValidationError(errorField, firstError.message);
      }

      showFormMessage(quoteFormMessage, 'error', 'Please fix the errors and try again');
      return;
    }

    // Show loading state
    const submitButton = quoteForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
      // Submit form (using FormSubmit.co or custom backend)
      const success = await submitQuoteForm(formData);

      if (success) {
        showFormMessage(
          quoteFormMessage,
          'success',
          'Thank you! Your quote request has been submitted. We\'ll get back to you within 24 hours.'
        );

        // Reset form
        quoteForm.reset();

        // Close modal after 3 seconds
        setTimeout(() => {
          if (window.MXYMachining && window.MXYMachining.closeQuoteModal) {
            window.MXYMachining.closeQuoteModal();
          }
        }, 3000);

        // Track event
        if (window.MXYMachining && window.MXYMachining.trackEvent) {
          window.MXYMachining.trackEvent('Form', 'Submit', 'Quote Request');
        }
      } else {
        throw new Error('Form submission failed');
      }
    } catch (error) {
      console.error('Quote form submission error:', error);
      showFormMessage(
        quoteFormMessage,
        'error',
        'Sorry, there was an error submitting your request. Please try again or contact us directly.'
      );
    } finally {
      // Restore button state
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  }

  async function submitQuoteForm(formData) {
    // OPTION 1: Using FormSubmit.co (No backend required)
    // Replace CONFIG.FORMSUBMIT_URL with your email

    try {
      const response = await fetch(CONFIG.FORMSUBMIT_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Submission error:', error);

      // FALLBACK: Log to console for development
      console.log('Quote Form Data:', {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        company: formData.get('company'),
        service: formData.get('service'),
        details: formData.get('details'),
        file: formData.get('file') ? formData.get('file').name : 'None'
      });

      // For development: Return true to test success flow
      // In production, return false or throw error
      return true;
    }

    // OPTION 2: Using EmailJS
    // Uncomment and configure if using EmailJS
    /*
    try {
      const templateParams = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        company: formData.get('company'),
        service: formData.get('service'),
        details: formData.get('details')
      };

      const response = await emailjs.send(
        CONFIG.EMAILJS_SERVICE_ID,
        CONFIG.EMAILJS_TEMPLATE_ID,
        templateParams,
        CONFIG.EMAILJS_PUBLIC_KEY
      );

      return response.status === 200;
    } catch (error) {
      console.error('EmailJS error:', error);
      return false;
    }
    */

    // OPTION 3: Custom backend endpoint
    /*
    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        body: formData
      });

      return response.ok;
    } catch (error) {
      console.error('API error:', error);
      return false;
    }
    */
  }

  // ========================================
  // Contact Form Handler
  // ========================================

  function validateContactForm(formData) {
    const errors = [];

    // Name validation
    if (!formData.get('name') || formData.get('name').trim() === '') {
      errors.push({ field: 'contactName', message: 'Name is required' });
    }

    // Email validation
    const email = formData.get('email');
    if (!email || email.trim() === '') {
      errors.push({ field: 'contactEmail', message: 'Email is required' });
    } else if (!validateEmail(email)) {
      errors.push({ field: 'contactEmail', message: 'Please enter a valid email address' });
    }

    // Phone validation (optional)
    const phone = formData.get('phone');
    if (phone && !validatePhone(phone)) {
      errors.push({ field: 'contactPhone', message: 'Please enter a valid phone number' });
    }

    // Message validation
    if (!formData.get('message') || formData.get('message').trim() === '') {
      errors.push({ field: 'contactMessage', message: 'Message is required' });
    }

    return errors;
  }

  async function handleContactSubmit(e) {
    e.preventDefault();

    // Clear previous messages and errors
    clearFormMessage(contactFormMessage);
    contactForm.querySelectorAll('input, textarea').forEach(clearValidationError);

    // Get form data
    const formData = new FormData(contactForm);

    // Validate form
    const errors = validateContactForm(formData);

    if (errors.length > 0) {
      // Show first error
      const firstError = errors[0];
      const errorField = document.getElementById(firstError.field);
      if (errorField) {
        showValidationError(errorField, firstError.message);
      }

      showFormMessage(contactFormMessage, 'error', 'Please fix the errors and try again');
      return;
    }

    // Show loading state
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
      // Submit form
      const success = await submitContactForm(formData);

      if (success) {
        showFormMessage(
          contactFormMessage,
          'success',
          'Thank you for contacting us! We\'ll respond to your message shortly.'
        );

        // Reset form
        contactForm.reset();

        // Track event
        if (window.MXYMachining && window.MXYMachining.trackEvent) {
          window.MXYMachining.trackEvent('Form', 'Submit', 'Contact Form');
        }
      } else {
        throw new Error('Form submission failed');
      }
    } catch (error) {
      console.error('Contact form submission error:', error);
      showFormMessage(
        contactFormMessage,
        'error',
        'Sorry, there was an error sending your message. Please try again or email us directly.'
      );
    } finally {
      // Restore button state
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  }

  async function submitContactForm(formData) {
    // Similar to quote form submission
    try {
      const response = await fetch(CONFIG.FORMSUBMIT_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Submission error:', error);

      // FALLBACK: Log to console for development
      console.log('Contact Form Data:', {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        company: formData.get('company'),
        message: formData.get('message')
      });

      // For development: Return true to test success flow
      return true;
    }
  }

  // ========================================
  // Real-time Validation
  // ========================================

  function addRealTimeValidation(form) {
    const inputs = form.querySelectorAll('input, select, textarea');

    inputs.forEach(input => {
      // Validate on blur
      input.addEventListener('blur', () => {
        if (input.hasAttribute('required') && !input.value.trim()) {
          showValidationError(input, 'This field is required');
        } else if (input.type === 'email' && input.value && !validateEmail(input.value)) {
          showValidationError(input, 'Please enter a valid email address');
        } else if (input.type === 'tel' && input.value && !validatePhone(input.value)) {
          showValidationError(input, 'Please enter a valid phone number');
        } else {
          clearValidationError(input);
        }
      });

      // Clear error on input
      input.addEventListener('input', () => {
        if (input.classList.contains('error')) {
          clearValidationError(input);
        }
      });
    });
  }

  // ========================================
  // File Input Enhancement
  // ========================================

  function enhanceFileInput() {
    const fileInput = document.getElementById('quoteFile');

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];

        if (file) {
          // Show file name
          const fileName = file.name;
          const fileSize = (file.size / 1024).toFixed(2) + ' KB';

          // Create or update file info display
          let fileInfo = fileInput.parentElement.querySelector('.file-info');

          if (!fileInfo) {
            fileInfo = document.createElement('div');
            fileInfo.className = 'file-info';
            fileInfo.style.cssText = `
              margin-top: 0.5rem;
              padding: 0.5rem;
              background-color: var(--color-bg-secondary);
              border-radius: var(--radius-sm);
              font-size: 0.875rem;
              color: var(--color-text-secondary);
            `;
            fileInput.parentElement.appendChild(fileInfo);
          }

          fileInfo.innerHTML = `
            <i class="fas fa-file"></i>
            <strong>${fileName}</strong> (${fileSize})
          `;

          // Validate file
          const validation = validateFileUpload(fileInput);
          if (!validation.valid) {
            showValidationError(fileInput, validation.error);
          } else {
            clearValidationError(fileInput);
          }
        }
      });
    }
  }

  // ========================================
  // Initialize Form Handlers
  // ========================================

  function init() {
    // Attach form submit handlers
    if (quoteForm) {
      quoteForm.addEventListener('submit', handleQuoteSubmit);
      addRealTimeValidation(quoteForm);
    }

    if (contactForm) {
      contactForm.addEventListener('submit', handleContactSubmit);
      addRealTimeValidation(contactForm);
    }

    // Enhance file input
    enhanceFileInput();

    console.log('Form handlers initialized');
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
