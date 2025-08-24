/**
 * Herdling.art - Main JavaScript File
 * Handles mobile navigation, SEO optimizations, and user interactions
 */

(function() {
    'use strict';

    // Mobile Navigation Toggle
    const mobileNav = {
        init() {
            this.menuToggle = document.querySelector('.menu-toggle');
            this.nav = document.querySelector('.nav');
            this.bindEvents();
        },

        bindEvents() {
            if (this.menuToggle && this.nav) {
                this.menuToggle.addEventListener('click', () => this.toggleMenu());
                
                // Close menu when clicking outside
                document.addEventListener('click', (e) => {
                    if (!e.target.closest('.header') && this.nav.classList.contains('nav--open')) {
                        this.closeMenu();
                    }
                });

                // Close menu on escape key
                document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape' && this.nav.classList.contains('nav--open')) {
                        this.closeMenu();
                    }
                });

                // Close menu when clicking nav links
                const navLinks = this.nav.querySelectorAll('.nav__link');
                navLinks.forEach(link => {
                    link.addEventListener('click', () => this.closeMenu());
                });
            }
        },

        toggleMenu() {
            this.nav.classList.toggle('nav--open');
            this.menuToggle.setAttribute('aria-expanded', 
                this.nav.classList.contains('nav--open') ? 'true' : 'false'
            );
        },

        closeMenu() {
            this.nav.classList.remove('nav--open');
            this.menuToggle.setAttribute('aria-expanded', 'false');
        }
    };

    // Smooth Scroll for Internal Links
    const smoothScroll = {
        init() {
            const links = document.querySelectorAll('a[href^="#"]');
            links.forEach(link => {
                link.addEventListener('click', this.handleClick.bind(this));
            });
        },

        handleClick(e) {
            const href = e.target.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

                // Update URL without triggering scroll
                if (history.pushState) {
                    history.pushState(null, null, href);
                }
            }
        }
    };

    // Lazy Loading for Images
    const lazyLoading = {
        init() {
            if ('IntersectionObserver' in window) {
                this.imageObserver = new IntersectionObserver(this.onIntersection.bind(this));
                this.images = document.querySelectorAll('img[data-src]');
                this.images.forEach(img => this.imageObserver.observe(img));
            } else {
                // Fallback for older browsers
                this.loadAllImages();
            }
        },

        onIntersection(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    img.classList.add('loaded');
                    this.imageObserver.unobserve(img);
                }
            });
        },

        loadAllImages() {
            const images = document.querySelectorAll('img[data-src]');
            images.forEach(img => {
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                img.classList.add('loaded');
            });
        }
    };

    // SEO and Analytics Helpers
    const seoHelpers = {
        init() {
            this.updatePageMeta();
            this.trackPageView();
            this.handleOutboundLinks();
        },

        updatePageMeta() {
            // Update canonical URL
            const canonical = document.querySelector('link[rel="canonical"]');
            if (canonical && !canonical.href) {
                canonical.href = window.location.href;
            }

            // Update Open Graph URL
            const ogUrl = document.querySelector('meta[property="og:url"]');
            if (ogUrl && !ogUrl.content) {
                ogUrl.content = window.location.href;
            }
        },

        trackPageView() {
            // Placeholder for Google Analytics or other tracking
            if (typeof gtag !== 'undefined') {
                gtag('config', 'GA_TRACKING_ID', {
                    page_title: document.title,
                    page_location: window.location.href
                });
            }
        },

        handleOutboundLinks() {
            const externalLinks = document.querySelectorAll('a[href^="http"]:not([href*="' + location.hostname + '"])');
            externalLinks.forEach(link => {
                link.setAttribute('rel', 'noopener noreferrer');
                link.setAttribute('target', '_blank');
            });
        }
    };

    // Keyboard Navigation Enhancement
    const keyboardNav = {
        init() {
            this.handleTabNavigation();
        },

        handleTabNavigation() {
            // Show focus indicators only when using keyboard
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    document.body.classList.add('using-keyboard');
                }
            });

            document.addEventListener('mousedown', () => {
                document.body.classList.remove('using-keyboard');
            });
        }
    };

    // Form Validation and Enhancement
    const formHelpers = {
        init() {
            const forms = document.querySelectorAll('form');
            forms.forEach(form => this.enhanceForm(form));
        },

        enhanceForm(form) {
            // Add novalidate to handle validation ourselves
            form.setAttribute('novalidate', '');
            
            // Handle form submission
            form.addEventListener('submit', (e) => {
                if (!this.validateForm(form)) {
                    e.preventDefault();
                }
            });

            // Real-time validation
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.addEventListener('blur', () => this.validateField(input));
            });
        },

        validateForm(form) {
            let isValid = true;
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                if (!this.validateField(input)) {
                    isValid = false;
                }
            });

            return isValid;
        },

        validateField(field) {
            const value = field.value.trim();
            const type = field.type;
            let isValid = true;
            let message = '';

            // Required field validation
            if (field.hasAttribute('required') && !value) {
                isValid = false;
                message = 'This field is required.';
            }

            // Email validation
            if (type === 'email' && value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    isValid = false;
                    message = 'Please enter a valid email address.';
                }
            }

            this.showFieldError(field, isValid, message);
            return isValid;
        },

        showFieldError(field, isValid, message) {
            field.classList.toggle('invalid', !isValid);
            field.classList.toggle('valid', isValid);

            // Remove existing error message
            const existingError = field.parentNode.querySelector('.field-error');
            if (existingError) {
                existingError.remove();
            }

            // Add error message if needed
            if (!isValid && message) {
                const errorEl = document.createElement('div');
                errorEl.className = 'field-error';
                errorEl.textContent = message;
                field.parentNode.appendChild(errorEl);
            }
        }
    };

    // Performance Monitoring
    const performance = {
        init() {
            this.measurePageLoad();
            this.measureCoreWebVitals();
        },

        measurePageLoad() {
            window.addEventListener('load', () => {
                const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
                
                // Send to analytics if available
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'timing_complete', {
                        name: 'load',
                        value: loadTime
                    });
                }
            });
        },

        measureCoreWebVitals() {
            // Measure Largest Contentful Paint (LCP)
            if ('PerformanceObserver' in window) {
                new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'web_vitals', {
                            name: 'LCP',
                            value: Math.round(lastEntry.startTime)
                        });
                    }
                }).observe({ type: 'largest-contentful-paint', buffered: true });

                // Measure First Input Delay (FID)
                new PerformanceObserver((list) => {
                    const firstInput = list.getEntries()[0];
                    const fid = firstInput.processingStart - firstInput.startTime;
                    
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'web_vitals', {
                            name: 'FID',
                            value: Math.round(fid)
                        });
                    }
                }).observe({ type: 'first-input', buffered: true });
            }
        }
    };

    // Search Functionality
    const search = {
        init() {
            const searchInput = document.querySelector('#search-input');
            if (searchInput) {
                searchInput.addEventListener('input', this.handleSearch.bind(this));
            }
        },

        handleSearch(e) {
            const query = e.target.value.toLowerCase();
            
            if (query.length < 2) {
                this.hideSearchResults();
                return;
            }

            // Simple client-side search (can be replaced with server-side search)
            this.performSearch(query);
        },

        performSearch(query) {
            // This is a placeholder - implement your search logic
            const searchableElements = document.querySelectorAll('[data-searchable]');
            const results = [];

            searchableElements.forEach(element => {
                const content = element.textContent.toLowerCase();
                if (content.includes(query)) {
                    results.push({
                        title: element.dataset.title || element.textContent.substring(0, 50),
                        url: element.dataset.url || '#',
                        excerpt: this.getExcerpt(element.textContent, query)
                    });
                }
            });

            this.displaySearchResults(results);
        },

        getExcerpt(text, query) {
            const index = text.toLowerCase().indexOf(query);
            const start = Math.max(0, index - 50);
            const end = Math.min(text.length, index + query.length + 50);
            return text.substring(start, end);
        },

        displaySearchResults(results) {
            // Implement search results display
            console.log('Search results:', results);
        },

        hideSearchResults() {
            // Hide search results
        }
    };

    // Accessibility Enhancements
    const a11y = {
        init() {
            this.addSkipLinks();
            this.enhanceButtons();
            this.manageTabIndex();
        },

        addSkipLinks() {
            // Skip links are already in HTML, just ensure they work
            const skipLinks = document.querySelectorAll('.skip-link');
            skipLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = document.querySelector(link.getAttribute('href'));
                    if (target) {
                        target.focus();
                    }
                });
            });
        },

        enhanceButtons() {
            // Ensure all interactive elements are accessible
            const buttons = document.querySelectorAll('button, [role="button"]');
            buttons.forEach(button => {
                if (!button.hasAttribute('aria-label') && !button.textContent.trim()) {
                    console.warn('Button without accessible name:', button);
                }
            });
        },

        manageTabIndex() {
            // Ensure proper tab order
            const focusableElements = document.querySelectorAll(
                'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
            );
            
            // Add focus indicators for keyboard users
            focusableElements.forEach(element => {
                element.addEventListener('focus', () => {
                    if (document.body.classList.contains('using-keyboard')) {
                        element.style.outline = '2px solid var(--primary)';
                        element.style.outlineOffset = '2px';
                    }
                });

                element.addEventListener('blur', () => {
                    element.style.outline = '';
                    element.style.outlineOffset = '';
                });
            });
        }
    };

    // Cookie Consent (for GDPR compliance)
    const cookieConsent = {
        init() {
            if (!this.hasConsent()) {
                this.showConsentBanner();
            }
        },

        hasConsent() {
            return localStorage.getItem('cookieConsent') === 'true';
        },

        showConsentBanner() {
            const banner = document.createElement('div');
            banner.className = 'cookie-banner';
            banner.innerHTML = `
                <div class="container">
                    <p>This website uses cookies to improve your experience and for analytics. 
                    <a href="/cookie-policy">Learn more</a></p>
                    <button class="btn btn--secondary" onclick="herdling.acceptCookies()">Accept</button>
                </div>
            `;
            document.body.appendChild(banner);
        },

        acceptCookies() {
            localStorage.setItem('cookieConsent', 'true');
            const banner = document.querySelector('.cookie-banner');
            if (banner) {
                banner.remove();
            }
        }
    };

    // Initialize all modules
    const herdling = {
        init() {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', this.initModules.bind(this));
            } else {
                this.initModules();
            }
        },

        initModules() {
            try {
                mobileNav.init();
                smoothScroll.init();
                lazyLoading.init();
                seoHelpers.init();
                keyboardNav.init();
                formHelpers.init();
                performance.init();
                search.init();
                a11y.init();
                cookieConsent.init();
                
                console.log('Herdling.art initialized successfully');
            } catch (error) {
                console.error('Error initializing Herdling.art:', error);
            }
        },

        // Expose some methods globally
        acceptCookies: () => cookieConsent.acceptCookies()
    };

    // Make herdling available globally
    window.herdling = herdling;

    // Initialize the application
    herdling.init();

})();