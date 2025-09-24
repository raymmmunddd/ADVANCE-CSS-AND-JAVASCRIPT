// DOM Elements
const elements = {
    themeToggle: document.getElementById('themeToggle'),
    mobileMenuToggle: document.getElementById('mobileMenuToggle'),
    navLinks: document.getElementById('navLinks'),
    dynamicGreeting: document.getElementById('dynamicGreeting'),
    contactForm: document.getElementById('contactForm'),
    scrollProgress: document.querySelector('.scroll-progress'),
    navbar: document.getElementById('navbar')
};

// Theme Management
const theme = {
    init() {
        const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateIcon(savedTheme);
    },
    
    updateIcon(theme) {
        const icon = elements.themeToggle?.querySelector('i');
        if (icon) icon.className = `fas fa-${theme === 'light' ? 'moon' : 'sun'}`;
    },
    
    toggle() {
        const current = document.documentElement.getAttribute('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('portfolio-theme', newTheme);
        this.updateIcon(newTheme);
    }
};

// Dynamic Greeting
function setGreeting() {
    if (!elements.dynamicGreeting) return;
    
    const hour = new Date().getHours();
    let greeting;
    if (hour >= 5 && hour < 12) {
        greeting = "Good Morning!";
    } else if (hour >= 12 && hour < 17) {
        greeting = "Good Afternoon!";
    } else if (hour >= 17 && hour < 22) {
        greeting = "Good Evening!";
    } else {
        greeting = "Good Night!";
    }
    
    elements.dynamicGreeting.innerHTML = greeting;
}

// Mobile
const mobileMenu = {
    toggle() {
        elements.mobileMenuToggle?.classList.toggle('active');
        elements.navLinks?.classList.toggle('active');
        document.body.style.overflow = elements.navLinks?.classList.contains('active') ? 'hidden' : '';
    },
    
    close() {
        elements.mobileMenuToggle?.classList.remove('active');
        elements.navLinks?.classList.remove('active');
        document.body.style.overflow = '';
    }
};

// Form Validation
const validation = {
    rules: {
        name: { required: true, minLength: 2, message: 'Name must be at least 2 characters' },
        email: { 
            required: true, 
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, 
            message: 'Please enter a valid email address' 
        },
        message: { required: true, minLength: 10, message: 'Message must be at least 10 characters' }
    },
    
    validateField(name, value) {
        const rule = this.rules[name];
        if (!rule) return { isValid: true };
        
        if (rule.required && !value.trim()) {
            return { isValid: false, message: `${name.charAt(0).toUpperCase() + name.slice(1)} is required` };
        }
        
        if (rule.minLength && value.trim().length < rule.minLength) {
            return { isValid: false, message: rule.message };
        }
        
        if (rule.pattern && !rule.pattern.test(value.trim())) {
            return { isValid: false, message: rule.message };
        }
        
        return { isValid: true };
    },
    
    showError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const errorEl = document.getElementById(fieldName + 'Error');
        
        field?.classList.add('error');
        if (errorEl) errorEl.textContent = message;
    },
    
    clearError(fieldName) {
        const field = document.getElementById(fieldName);
        const errorEl = document.getElementById(fieldName + 'Error');
        
        field?.classList.remove('error');
        if (errorEl) errorEl.textContent = '';
    },
    
    validateForm() {
        const formData = new FormData(elements.contactForm);
        let isValid = true;
        
        Object.keys(this.rules).forEach(field => this.clearError(field));
        
        for (const [name, value] of formData.entries()) {
            const result = this.validateField(name, value);
            if (!result.isValid) {
                this.showError(name, result.message);
                isValid = false;
            }
        }
        
        return isValid;
    }
};

// Form Submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validation.validateForm()) return;
    
    const submitBtn = elements.contactForm.querySelector('.submit-button');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        elements.contactForm.reset();
        showSuccessMessage('Thank you! Your message has been sent successfully.');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        Object.keys(validation.rules).forEach(field => validation.clearError(field));
    }, 2000);
}

// Success Message
function showSuccessMessage(message) {
    let successDiv = document.querySelector('.success-message');
    if (!successDiv) {
        successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        elements.contactForm.insertBefore(successDiv, elements.contactForm.firstChild);
    }
    
    successDiv.textContent = message;
    successDiv.classList.add('show');
    setTimeout(() => successDiv.classList.remove('show'), 5000);
}

// Scroll Effects
function updateScrollProgress() {
    const scrollPercent = (window.pageYOffset / (document.body.scrollHeight - window.innerHeight)) * 100;
    if (elements.scrollProgress) elements.scrollProgress.style.width = scrollPercent + '%';
}

function handleNavbarScroll() {
    if (!elements.navbar) return;
    
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const bgColor = isLight ? 'rgba(248, 249, 255' : 'rgba(15, 15, 35';
    const opacity = window.scrollY > 100 ? '0.98)' : '0.95)';
    
    elements.navbar.style.background = bgColor + ', ' + opacity;
}

// Navigation
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                mobileMenu.close();
            }
        });
    });
    
    const updateActiveLink = () => {
        let currentSection = '';
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 100 && rect.bottom >= 100) {
                currentSection = section.id;
            }
        });
        
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
        });
    };
    
    window.addEventListener('scroll', updateActiveLink);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    theme.init();
    setGreeting();
    initNavigation();
    
    elements.themeToggle?.addEventListener('click', theme.toggle);
    elements.mobileMenuToggle?.addEventListener('click', mobileMenu.toggle);
    elements.contactForm?.addEventListener('submit', handleFormSubmit);
    
    elements.contactForm?.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('input', () => validation.clearError(input.name));
        input.addEventListener('blur', () => {
            const result = validation.validateField(input.name, input.value);
            if (!result.isValid) validation.showError(input.name, result.message);
        });
    });
    
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-container') && elements.navLinks?.classList.contains('active')) {
            mobileMenu.close();
        }
    });
    
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        if (!scrollTimeout) {
            scrollTimeout = setTimeout(() => {
                updateScrollProgress();
                handleNavbarScroll();
                scrollTimeout = null;
            }, 16);
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') mobileMenu.close();
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            theme.toggle();
        }
    });
    
    setInterval(setGreeting, 60000);
    
    window.addEventListener('resize', () => {
        if (window.innerWidth > 968) mobileMenu.close();
    });
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('animate');
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    document.querySelectorAll('.container').forEach(container => observer.observe(container));
});