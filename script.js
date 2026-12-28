document.addEventListener('DOMContentLoaded', () => {
    // Header Scroll Effect
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Stats Counter Animation
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    const animateCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = (count + inc).toFixed(count < 10 ? 2 : 0);
                    setTimeout(updateCount, 1);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    // Intersection Observer for Reveal & Counters
    const observerOptions = {
        threshold: 0.2
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.classList.contains('stats-bar')) {
                    animateCounters();
                }
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Watch sections and cards
    document.querySelectorAll('section, .project-card, .service-box').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = 'all 0.8s cubic-bezier(0.165, 0.84, 0.44, 1)';
        revealObserver.observe(el);
    });

    // Global visible class
    const style = document.createElement('style');
    style.innerHTML = `
        .visible {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(style);

    // Mobile Menu Toggle (Simplified)
    const menuToggle = document.getElementById('mobile-menu');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            alert('Menu functionality: In a production site, this would open a premium mobile navigation overlay.');
        });
    }

    // Toast Notification System
    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `custom-toast toast-${type}`;
        toast.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);
        
        // Add styling dynamically if not in css
        if (!document.getElementById('toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.innerHTML = `
                .custom-toast {
                    position: fixed;
                    bottom: 30px;
                    right: 30px;
                    background: rgba(30, 30, 40, 0.95);
                    backdrop-filter: blur(10px);
                    color: white;
                    padding: 16px 24px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                    border: 1px solid rgba(255,255,255,0.1);
                    transform: translateY(100px);
                    opacity: 0;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    z-index: 99999;
                    font-family: 'Inter', sans-serif;
                    font-size: 14px;
                    max-width: 350px;
                }
                .custom-toast.show {
                    transform: translateY(0);
                    opacity: 1;
                }
                .toast-success i { color: #10B981; }
                .toast-error i { color: #EF4444; }
                .toast-warning i { color: #F59E0B; }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => toast.classList.add('show'), 50);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 5000);
    };

    // Contact Form Submission with Supabase Integration
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('contact-name').value;
            const phone = document.getElementById('contact-phone').value;
            const service = document.getElementById('contact-service').value;
            const description = document.getElementById('contact-description').value;

            const btn = contactForm.querySelector('button');
            const originalText = btn.innerText;
            
            btn.innerText = 'Sending Inquiry...';
            btn.disabled = true;

            // Check if Google Sheet URL is configured
            const googleSheetUrl = localStorage.getItem('google_sheet_url') || window.GOOGLE_SHEET_URL || 'https://script.google.com/macros/s/AKfycbwahPXbmluj8bc8vPEyqfA80nxw2M8YBaJcO4_M9LrvQ2y4z0_TSz1dEVlA_ly5_Qe8/exec';
            
            let dbSuccess = false;
            
            if (googleSheetUrl) {
                try {
                    const response = await fetch(googleSheetUrl, {
                        method: 'POST',
                        mode: 'cors',
                        headers: {
                            'Content-Type': 'text/plain'
                        },
                        body: JSON.stringify({ name, phone, service, description })
                    });
                    
                    const result = await response.json();
                    if (result && result.result === 'success') {
                        dbSuccess = true;
                    } else {
                        console.error('Google Sheet insert error:', result);
                        showToast('Error saving to Google Sheet: ' + (result.error || 'unknown'), 'error');
                    }
                } catch (err) {
                    console.error('Error connecting to Google Sheet:', err);
                    showToast('Connection failed: ' + err.message, 'error');
                }
            } else {
                console.warn('Google Sheet URL not configured. Using local fallback simulation.');
            }

            setTimeout(() => {
                if (dbSuccess) {
                    showToast('Thank you! Inquiry submitted successfully. Mr. SuryaPratap Singh or our team will contact you within 24 hours.', 'success');
                    contactForm.reset();
                } else if (!googleSheetUrl) {
                    // Fallback visual feedback if DB is not set up
                    showToast('Inquiry received! Setup Google Sheet Web App URL in Admin Panel to save live inquiries.', 'warning');
                    contactForm.reset();
                }
                btn.innerText = originalText;
                btn.disabled = false;
            }, 1000);
        });
    }
});
