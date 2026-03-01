/* ═══════════════════════════════════════════
   CAFE 420 — JavaScript
   Scroll animations, mobile menu, interactions
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    /* ── DOM References ── */
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const heroTexts = document.querySelectorAll('.reveal-text');
    const scrollRevs = document.querySelectorAll('.scroll-reveal');
    const steamBox = document.getElementById('steam-container');
    const contactForm = document.getElementById('contact-form');

    /* ───────────────────────────────────────
       1. HERO TEXT REVEAL ON LOAD
       ─────────────────────────────────────── */
    heroTexts.forEach(el => {
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('visible'), 300 + delay);
    });

    /* ───────────────────────────────────────
       2. STICKY NAVBAR — scroll background
       ─────────────────────────────────────── */
    const handleScroll = () => {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // initial check

    /* ───────────────────────────────────────
       3. MOBILE MENU TOGGLE
       ─────────────────────────────────────── */
    // Create overlay element for mobile
    const overlay = document.createElement('div');
    overlay.className = 'mobile-overlay';
    document.body.appendChild(overlay);

    const openMenu = () => {
        navToggle.classList.add('active');
        navMenu.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    };

    navToggle.addEventListener('click', () => {
        navMenu.classList.contains('open') ? closeMenu() : openMenu();
    });

    overlay.addEventListener('click', closeMenu);

    // Close mobile menu when a nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    /* ───────────────────────────────────────
       4. ACTIVE NAV LINK ON SCROLL
       ─────────────────────────────────────── */
    const sections = document.querySelectorAll('section[id]');

    const highlightNav = () => {
        const scrollY = window.scrollY + 200;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.nav-link[data-section="${id}"]`);
            if (link) {
                if (scrollY >= top && scrollY < top + height) {
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    };

    window.addEventListener('scroll', highlightNav, { passive: true });

    /* ───────────────────────────────────────
       5. SCROLL REVEAL ANIMATION (Intersection Observer)
       ─────────────────────────────────────── */
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    // Stagger reveal for siblings
                    const delay = entry.target.dataset.revealDelay || 0;
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, delay);
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    // Add stagger delays to grouped elements
    document.querySelectorAll('.menu-grid .menu-card').forEach((card, i) => {
        card.dataset.revealDelay = i * 120;
    });
    document.querySelectorAll('.gallery-grid .gallery-item').forEach((item, i) => {
        item.dataset.revealDelay = i * 100;
    });

    scrollRevs.forEach(el => revealObserver.observe(el));

    /* ───────────────────────────────────────
       6. COUNTER ANIMATION (About stats)
       ─────────────────────────────────────── */
    const counters = document.querySelectorAll('.stat-number[data-count]');

    const counterObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.dataset.count, 10);
                    const duration = 2000;
                    const start = performance.now();

                    const tick = (now) => {
                        const elapsed = now - start;
                        const progress = Math.min(elapsed / duration, 1);
                        // Ease out cubic
                        const eased = 1 - Math.pow(1 - progress, 3);
                        el.textContent = Math.round(target * eased);
                        if (progress < 1) requestAnimationFrame(tick);
                    };

                    requestAnimationFrame(tick);
                    counterObserver.unobserve(el);
                }
            });
        },
        { threshold: 0.5 }
    );

    counters.forEach(c => counterObserver.observe(c));

    /* ───────────────────────────────────────
       7. COFFEE STEAM PARTICLES (Hero)
       ─────────────────────────────────────── */
    const createSteamParticle = () => {
        if (!steamBox) return;
        const particle = document.createElement('div');
        particle.className = 'steam-particle';

        // Random horizontal position (center-ish area)
        const x = 30 + Math.random() * 40;           // 30–70% of width
        const drift = -30 + Math.random() * 60;       // -30px to 30px
        const size = 4 + Math.random() * 6;           // 4–10px
        const dur = 4 + Math.random() * 6;            // 4–10s

        particle.style.left = `${x}%`;
        particle.style.bottom = '0';
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.setProperty('--drift', `${drift}px`);
        particle.style.animationDuration = `${dur}s`;
        particle.style.animationDelay = `${Math.random() * 2}s`;

        steamBox.appendChild(particle);

        // Clean up after animation
        setTimeout(() => particle.remove(), (dur + 2) * 1000);
    };

    // Spawn particles periodically
    setInterval(createSteamParticle, 300);
    // Initial burst
    for (let i = 0; i < 15; i++) {
        setTimeout(createSteamParticle, i * 100);
    }

    /* ───────────────────────────────────────
       8. PARALLAX EFFECT ON HERO
       ─────────────────────────────────────── */
    const hero = document.getElementById('hero');
    const heroContent = document.querySelector('.hero-content');

    window.addEventListener('scroll', () => {
        if (!hero) return;
        const scrollY = window.scrollY;
        const heroH = hero.offsetHeight;
        if (scrollY < heroH) {
            const progress = scrollY / heroH;
            hero.style.backgroundPositionY = `${progress * 30}%`;
            if (heroContent) {
                heroContent.style.transform = `translateY(${scrollY * 0.25}px)`;
                heroContent.style.opacity = 1 - progress * 1.2;
            }
        }
    }, { passive: true });

    /* ───────────────────────────────────────
       9. CONTACT FORM — basic validation + feedback
       ─────────────────────────────────────── */
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = contactForm.querySelector('#form-name');
            const email = contactForm.querySelector('#form-email');
            const message = contactForm.querySelector('#form-message');
            const btn = contactForm.querySelector('#form-submit');

            // Simple validation
            if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
                shakeButton(btn);
                return;
            }

            // Success animation
            btn.innerHTML = '<span>Sent! 🔥</span>';
            btn.style.background = '#2E7D32';
            btn.style.color = '#fff';
            btn.style.pointerEvents = 'none';

            setTimeout(() => {
                btn.innerHTML = '<span>Send Message</span><i class="ph ph-paper-plane-tilt"></i>';
                btn.style.background = '';
                btn.style.color = '';
                btn.style.pointerEvents = '';
                contactForm.reset();
            }, 3000);
        });
    }

    function shakeButton(btn) {
        btn.style.animation = 'shake 0.4s ease';
        btn.addEventListener('animationend', () => {
            btn.style.animation = '';
        }, { once: true });
    }

    // Add shake keyframes dynamically
    const shakeStyle = document.createElement('style');
    shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
  `;
    document.head.appendChild(shakeStyle);

    /* ───────────────────────────────────────
       10. SMOOTH SCROLL for anchor links
       ─────────────────────────────────────── */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offset = navbar.offsetHeight + 10;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

});
