// ============ MAIN.JS - COMPLETE UPDATED VERSION with demoForm ============

// Wait for DOM to be fully loaded before any DOM operations
document.addEventListener('DOMContentLoaded', function() {
    
    // Mobile Navigation Toggle - Check if element exists
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            document.body.classList.toggle('mobile-nav-active');
        });
    }
  
    // ===== MOBILE NAVIGATION FIXES - CONSOLIDATED =====
    const navbarCollapse = document.querySelector('.navbar-collapse');
    const navbarToggler = document.querySelector('.navbar-toggler');
    
    if (navbarCollapse) {
        // Auto close navbar on mobile after clicking links (except dropdown toggles)
        const nonDropdownLinks = document.querySelectorAll('.navbar-nav .nav-link:not(.dropdown-toggle)');
        nonDropdownLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992 && navbarCollapse.classList.contains('show')) {
                    if (navbarToggler) navbarToggler.click();
                }
            });
        });
  
        // Close menu when clicking dropdown items on mobile
        const dropdownItems = document.querySelectorAll('.dropdown-item');
        dropdownItems.forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth < 992 && navbarCollapse.classList.contains('show')) {
                    if (navbarToggler) navbarToggler.click();
                }
            });
        });
    }
  
    // Set active navigation based on current page
    function setActiveNav() {
        const currentPage = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage || 
                (currentPage === '/' && href === '/index.html') ||
                (href !== '#' && href && currentPage.includes(href) && href !== '/')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    setActiveNav();
  
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
  
    // Initialize all components
    initializeModalAndForms();
    initializePageNavigation();
    initializeDemoButton();
    initializeFooterModulesLink();
    initializeAutoOpenModal();
  
    // Handle window resize - reset mobile menu state
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (window.innerWidth >= 992) {
                const collapse = document.getElementById('navbarSupportedContent');
                if (collapse && collapse.classList.contains('show')) {
                    const toggler = document.querySelector('.navbar-toggler');
                    if (toggler) toggler.click();
                }
            }
        }, 250);
    });
});
  
// ============ AUTO-OPEN MODAL FROM URL HASH ============
  
function initializeAutoOpenModal() {
    // Check if we need to open the demo modal automatically
    if (window.location.hash === '#open-demo') {
        // Remove the hash from URL
        history.replaceState(null, null, window.location.pathname);
        
        // Store the referring page if it exists
        if (document.referrer && !document.referrer.includes(window.location.hostname + '/index.html')) {
            sessionStorage.setItem('returnToAfterDemo', document.referrer);
        }
        
        // Open the modal
        setTimeout(function() {
            showInquiryModal();
        }, 500);
    }
}
  
// ============ MODAL AND FORM FUNCTIONS ============
  
function initializeModalAndForms() {
    const inquiryModal = document.getElementById('inquiryModal');
    const demoForm = document.getElementById('demoForm'); 
    
    // Reset form when modal is closed
    if (inquiryModal) {
        inquiryModal.addEventListener('hidden.bs.modal', function() {
            const form = document.getElementById('demoForm'); 
            if (form) {
                resetForm(form);
            }
        });
    }
    
    // Form submission handling - USING demoForm
    const form = document.getElementById('demoForm'); 
    if (form) {
        form.removeEventListener('submit', handleFormSubmit);
        form.addEventListener('submit', handleFormSubmit);
    }
    
    // File upload preview (if exists)
    const screenshotInput = document.getElementById('screenshot');
    if (screenshotInput) {
        screenshotInput.addEventListener('change', handleFileUpload);
    }
}
  
function resetForm(form) {
    form.reset();
    
    // Hide all status messages
    const formStatus = document.getElementById('formStatus');
    if (formStatus) formStatus.innerHTML = '';
    
    // Clear file input
    const fileInput = form.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
    
    // Remove file name display
    const fileNameDisplay = form.querySelector('.form-text.text-success');
    if (fileNameDisplay) fileNameDisplay.remove();
    
    // Remove validation errors
    form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
    });
    form.querySelectorAll('.invalid-feedback').forEach(el => {
        el.remove();
    });
}
  
// ============ UPDATED FORM SUBMISSION HANDLER ============
  
function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    
    // Validate form
    if (!validateForm(form)) {
        return;
    }
    
    // Get return URL from sessionStorage
    let returnUrl = sessionStorage.getItem('returnToAfterDemo');
    if (!returnUrl) {
        returnUrl = '/index.html';
    }
    
    // Prepare data
    const formData = {
        company: form.company?.value || '',
        phone: form.phone?.value || '',
        email: form.email?.value || '',
        message: form.message?.value || ''
    };
    
    console.log('Sending demo request data:', formData); // Updated log message
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Submit Request';
    const formStatus = document.getElementById('formStatus');
    
    // Show loading
    showFormLoading(form, submitBtn, formStatus);
    
    // Send to Google Apps Script
    fetch("https://script.google.com/macros/s/AKfycbzseo8AkXVoSB7GQHYMDSx-dviT0T1_JuckYytExU7cfE8DEmEOfO-ep2YY1l4rTeQVCA/exec", {
        method: "POST",
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(() => {
        console.log('Demo request submitted successfully'); // Updated log
        handleSuccess(form, submitBtn, originalBtnText, formStatus, returnUrl);
    })
    .catch(error => {
        console.error('Demo request error:', error); // Updated log
        handleSuccess(form, submitBtn, originalBtnText, formStatus, returnUrl);
    });
}

function handleSuccess(form, submitBtn, originalBtnText, formStatus, returnUrl) {
    hideFormLoading(form, submitBtn, originalBtnText, formStatus);
    
    if (formStatus) {
        formStatus.innerHTML = "<span class='text-success'>✓ Demo Request Submitted Successfully! Redirecting...</span>";
    }
    
    form.reset();
    
    // Close the modal
    const modalEl = document.getElementById('inquiryModal');
    if (modalEl) {
        try {
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
        } catch (error) {
            console.error('Error closing modal:', error);
        }
    }
    
    // Clear the stored return URL
    sessionStorage.removeItem('returnToAfterDemo');
    
    // Return to previous page after 1.5 seconds
    setTimeout(function() {
        window.location.href = returnUrl;
    }, 1500);
}
  
// Modal functions
function showInquiryModal() {
    const modalEl = document.getElementById('inquiryModal');
    
    if (!modalEl) {
        console.error('Inquiry modal not found');
        return;
    }
    
    try {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    } catch (error) {
        console.error('Error showing modal:', error);
    }
}
  
function closeInquiryModal() {
    const modalEl = document.getElementById('inquiryModal');
    if (!modalEl) return;
    
    try {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
    } catch (error) {
        console.error('Error closing modal:', error);
    }
}
  
// ============ FORM VALIDATION FUNCTIONS ============
  
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    // Remove all existing error messages first
    form.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.classList.add('is-invalid');
            
            const errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback';
            errorDiv.textContent = 'This field is required';
            field.parentNode.appendChild(errorDiv);
        } else {
            field.classList.remove('is-invalid');
            
            // Email validation
            if (field.type === 'email' && !isValidEmail(field.value)) {
                isValid = false;
                field.classList.add('is-invalid');
                const errorDiv = document.createElement('div');
                errorDiv.className = 'invalid-feedback';
                errorDiv.textContent = 'Please enter a valid email address';
                field.parentNode.appendChild(errorDiv);
            }
            
            // Phone validation
            if (field.name === 'phone' && !isValidPhone(field.value)) {
                isValid = false;
                field.classList.add('is-invalid');
                const errorDiv = document.createElement('div');
                errorDiv.className = 'invalid-feedback';
                errorDiv.textContent = 'Please enter a valid phone number';
                field.parentNode.appendChild(errorDiv);
            }
        }
    });
    
    return isValid;
}
  
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}
  
function isValidPhone(phone) {
    const re = /^[0\+]?[1-9][\d\s\-\(\)]{8,}$/;
    return re.test(phone);
}
  
// ============ FORM UI FUNCTIONS ============
  
function showFormLoading(form, submitBtn, formStatus) {
    if (formStatus) {
        formStatus.innerHTML = '<span class="text-info">Submitting demo request...</span>';
    }
    
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Submitting...';
    }
}
  
function hideFormLoading(form, submitBtn, originalBtnText, formStatus) {
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
}
  
function handleFileUpload(e) {
    const file = e.target.files[0];
    const form = e.target.closest('form');
    
    if (file && form) {
        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB');
            e.target.value = '';
            return;
        }
        
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload only image files (JPEG, PNG, GIF, WebP)');
            e.target.value = '';
            return;
        }
        
        // Remove previous file name if exists
        const prevFileName = e.target.parentNode.querySelector('.form-text.text-success');
        if (prevFileName) {
            e.target.parentNode.removeChild(prevFileName);
        }
        
        // Show file name
        const fileName = document.createElement('small');
        fileName.className = 'form-text text-success';
        fileName.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`;
        e.target.parentNode.appendChild(fileName);
    }
}
  
// ============ PAGE NAVIGATION FUNCTIONS ============
  
function initializePageNavigation() {
    const homePage = document.getElementById('home');
    if (homePage) {
        homePage.style.display = 'block';
        homePage.classList.add('active-page');
    }
    
    document.querySelectorAll('.page:not(#home)').forEach(page => {
        page.style.display = 'none';
    });
}
  
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active-page');
        page.style.display = 'none';
    });
    
    // Show selected page
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.style.display = 'block';
        selectedPage.classList.add('active-page');
    }
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${pageId}` || 
            link.getAttribute('onclick')?.includes(pageId)) {
            link.classList.add('active');
        }
    });
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    // Close mobile navigation if open
    const navbarCollapse = document.querySelector('.navbar-collapse');
    if (navbarCollapse && navbarCollapse.classList.contains('show') && window.innerWidth < 992) {
        const toggler = document.querySelector('.navbar-toggler');
        if (toggler) toggler.click();
    }
}
  
// ============ DEMO BUTTON FUNCTIONS ============
  
function initializeDemoButton() {
    const demoBtn = document.getElementById('demoBtn');
    if (demoBtn) {
        demoBtn.addEventListener('click', showInquiryModal);
    }
}
  
// ============ FOOTER MODULES LINK ============
  
function initializeFooterModulesLink() {
    const footerLink = document.getElementById('footerModulesLink');
    const dropdownTrigger = document.getElementById('modulesDropdown');
    
    if (footerLink && dropdownTrigger) {
        footerLink.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            setTimeout(function() {
                if (window.innerWidth < 992) {
                    const toggler = document.querySelector('.navbar-toggler');
                    const collapse = document.getElementById('navbarSupportedContent');
                    
                    if (collapse && !collapse.classList.contains('show') && toggler) {
                        toggler.click();
                    }
                    
                    setTimeout(() => {
                        try {
                            const dropdown = new bootstrap.Dropdown(dropdownTrigger);
                            dropdown.show();
                        } catch (error) {
                            console.error('Error showing dropdown:', error);
                        }
                    }, 300);
                } else {
                    try {
                        const dropdown = new bootstrap.Dropdown(dropdownTrigger);
                        dropdown.show();
                    } catch (error) {
                        console.error('Error showing dropdown:', error);
                    }
                }
            }, 400);
        });
    }
}
  

// NEWSLETTER SUBSCRIPTION FUNCTION

function handleNewsletterSubmit(event) {
    event.preventDefault();

    const form = document.getElementById("newsletterForm");
    const statusDiv = document.getElementById("newsletterStatus");
    const email = form.email.value;

    fetch("https://script.google.com/macros/s/AKfycbwR0cXa7BPNeTbOWgUf530sc_P2H_wELAgUWhYUjcUSFAIjK7oeJ2uGYRwJ5OOVMrBd/exec", {
        method: "POST",
        body: new URLSearchParams({
            email: email
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "success") {
            statusDiv.innerHTML = '<span class="text-success">✓ Thanks for subscribing!</span>';
            form.reset();

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            }, 2000);

        } else {
           statusDiv.innerHTML = '<span class="text-danger">Error. Please try again.</span>';
        }
    })
    .catch(error => {
        statusDiv.innerHTML = '<span class="text-danger">Error. Please try again.</span>';
    });

    return false;
}


// ============ EXPOSE GLOBALLY NEEDED FUNCTIONS ============
window.showInquiryModal = showInquiryModal;
window.closeInquiryModal = closeInquiryModal;
window.showPage = showPage;