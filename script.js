/* ═══════════════════════════════════════════════════════
   Mohamed Elbauomy — Executive 3D Portfolio Engine (v3)
   Interactive Three.js Architectural Scene + 3D Tilt/Glare
   ═══════════════════════════════════════════════════════ */
(function () {
    'use strict';

    /* ── Scroll Progress, Header & Active Section ──────── */
    const progressBar = document.getElementById('scrollProgress');
    const header = document.getElementById('header');
    const backToTop = document.getElementById('backToTop');
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setActiveNav(id) {
        navLinks.forEach((link) => {
            const match = id && link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', Boolean(match));
            if (match) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function onScroll() {
        const scrollTop = window.scrollY;
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar) {
            progressBar.style.width = (docH > 0 ? Math.min((scrollTop / docH) * 100, 100) : 0) + '%';
        }
        if (header) header.classList.toggle('scrolled', scrollTop > 20);
        if (backToTop) backToTop.classList.toggle('show', scrollTop > 520);

        if (docH > 0 && scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 40) {
            const lastSec = sections[sections.length - 1];
            if (lastSec) setActiveNav(lastSec.id);
            return;
        }

        const pos = scrollTop + 130;
        let currentId = '';
        for (const sec of sections) {
            if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
                currentId = sec.id;
                break;
            }
        }
        setActiveNav(currentId === 'home' ? '' : currentId);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ── Mobile Navigation ─────────────────────────────── */
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    function closeMenu() {
        if (!hamburger || !navMenu || !navMenu.classList.contains('active')) return;
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Open menu');
        navMenu.classList.remove('active');
        document.body.classList.remove('no-scroll');
    }

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const open = navMenu.classList.toggle('active');
            hamburger.classList.toggle('active', open);
            hamburger.setAttribute('aria-expanded', String(open));
            hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            document.body.classList.toggle('no-scroll', open);
        });

        navLinks.forEach((link) => link.addEventListener('click', closeMenu));
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active') && !hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                closeMenu();
            }
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) closeMenu();
        });
    }

    /* ── Theme Toggle (Syncs with Meta & 3D Scene) ─────── */
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    function readStoredTheme() {
        try {
            const stored = localStorage.getItem('theme');
            if (stored === 'light' || stored === 'dark') return stored;
        } catch (_) { }
        return document.documentElement.getAttribute('data-theme') || 'dark';
    }

    function applyTheme(theme, persist) {
        document.documentElement.setAttribute('data-theme', theme);
        if (colorSchemeMeta) colorSchemeMeta.content = theme;
        if (themeColorMeta) themeColorMeta.content = theme === 'light' ? '#F3F6FB' : '#05070C';
        if (themeIcon) themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }
        if (persist) {
            try {
                localStorage.setItem('theme', theme);
            } catch (_) { }
        }
        if (typeof window.__sync3DTheme === 'function') {
            window.__sync3DTheme(theme);
        }
    }

    applyTheme(readStoredTheme(), false);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            applyTheme(current === 'dark' ? 'light' : 'dark', true);
        });
    }

    window.addEventListener('storage', (e) => {
        if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
            applyTheme(e.newValue, false);
        }
    });

    /* ── Subtle Role Rotator ───────────────────────────── */
    const rotator = document.getElementById('roleRotator');
    if (rotator && !reducedMotion) {
        const phrases = [
            'Manual & Exploratory QA',
            'Mobile & Web Testing',
            'API Testing with Postman',
            'Dashboard & E-Commerce QA'
        ];
        let idx = 0;
        setInterval(() => {
            if (document.hidden) return;
            rotator.style.opacity = '0';
            setTimeout(() => {
                idx = (idx + 1) % phrases.length;
                rotator.textContent = phrases[idx];
                rotator.style.opacity = '1';
            }, 260);
        }, 3200);
    }

    /* ── Scroll Reveal & Animated Counters ─────────────── */
    const revealEls = document.querySelectorAll('[data-reveal]');
    revealEls.forEach((el) => {
        if (el.dataset.delay) {
            el.style.setProperty('--reveal-delay', el.dataset.delay + 'ms');
        }
    });

    function markRevealed(el) {
        el.classList.add('revealed');
        const delayMs = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('reveal-done'), delayMs + 650);
    }

    if ('IntersectionObserver' in window && !reducedMotion) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    markRevealed(entry.target);
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        revealEls.forEach((el) => revealObserver.observe(el));

        const counters = document.querySelectorAll('.stat-num');
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.count, 10);
                if (Number.isNaN(target)) return;
                const start = performance.now();
                const duration = 950;
                (function tick(now) {
                    const p = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - p, 3);
                    el.textContent = Math.round(target * eased);
                    if (p < 1) requestAnimationFrame(tick);
                })(start);
                counterObserver.unobserve(el);
            });
        }, { threshold: 0.5 });
        counters.forEach((c) => counterObserver.observe(c));
    } else {
        revealEls.forEach((el) => {
            el.classList.add('revealed', 'reveal-done');
        });
    }

    /* ── Interactive 3D Perspective Tilt + Specular Glare ─ */
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (supportsHover && !reducedMotion) {
        document.querySelectorAll('[data-tilt-3d]').forEach((card) => {
            const maxTilt = parseFloat(card.dataset.tiltMax) || 6;

            card.addEventListener('mouseenter', () => {
                card.classList.add('is-tilting');
            });

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                const px = (e.clientX - rect.left) / rect.width;
                const py = (e.clientY - rect.top) / rect.height;
                const rotY = (px - 0.5) * (maxTilt * 2);
                const rotX = (0.5 - py) * (maxTilt * 2);

                card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
                card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
                card.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-3px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('is-tilting');
                card.style.transform = '';
            });
        });
    }

    /* ── Project Category Filters ──────────────────────── */
    const projectFilterBtns = document.querySelectorAll('[data-filter]');
    const projectCards = document.querySelectorAll('#projectsGrid .project-card');

    projectFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            projectFilterBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', String(active));
            });

            projectCards.forEach((card) => {
                const cats = (card.dataset.category || '').split(' ');
                const match = filter === 'all' || cats.includes(filter);
                card.classList.toggle('is-hidden', !match);
                if (match) card.classList.add('revealed', 'reveal-done');
            });
        });
    });

    /* ── Certificate Filters & Native <dialog> Lightbox ── */
    const certFilterBtns = document.querySelectorAll('[data-cert-filter]');
    const certCards = Array.from(document.querySelectorAll('#certificatesGrid .cert-card'));

    const lightbox = document.getElementById('certificateLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxIssuer = document.getElementById('lightboxIssuer');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let visibleCerts = certCards.slice();
    let currentCertIdx = 0;

    certFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.certFilter;
            certFilterBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', String(active));
            });
            certCards.forEach((card) => {
                const match = filter === 'all' || card.dataset.certCat === filter;
                card.classList.toggle('is-hidden', !match);
                if (match) card.classList.add('revealed', 'reveal-done');
            });
            visibleCerts = certCards.filter((c) => !c.classList.contains('is-hidden'));
        });
    });

    function renderLightbox() {
        const card = visibleCerts[currentCertIdx];
        if (!card || !lightboxImg) return;
        lightboxImg.src = card.dataset.src;
        lightboxImg.alt = card.dataset.title || '';
        if (lightboxTitle) lightboxTitle.textContent = card.dataset.title || '';
        if (lightboxIssuer) lightboxIssuer.textContent = card.dataset.issuer || '';
        if (lightboxCounter) lightboxCounter.textContent = `${currentCertIdx + 1} / ${visibleCerts.length}`;
        const disableNav = visibleCerts.length <= 1;
        if (lightboxPrev) lightboxPrev.disabled = disableNav;
        if (lightboxNext) lightboxNext.disabled = disableNav;
    }

    function openLightbox(card) {
        if (!lightbox) return;
        visibleCerts = certCards.filter((c) => !c.classList.contains('is-hidden'));
        if (!visibleCerts.length) return;
        currentCertIdx = Math.max(0, visibleCerts.indexOf(card));
        renderLightbox();
        if (!lightbox.open) {
            lightbox.showModal();
        }
    }

    function closeLightbox() {
        if (lightbox && lightbox.open) {
            lightbox.close();
        }
    }

    certCards.forEach((card) => card.addEventListener('click', () => openLightbox(card)));

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => {
            if (visibleCerts.length <= 1) return;
            currentCertIdx = (currentCertIdx - 1 + visibleCerts.length) % visibleCerts.length;
            renderLightbox();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => {
            if (visibleCerts.length <= 1) return;
            currentCertIdx = (currentCertIdx + 1) % visibleCerts.length;
            renderLightbox();
        });
    }

    document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
        el.addEventListener('click', closeLightbox);
    });

    // Fallback for browsers without native <dialog closedby="any"> support (e.g. Safari)
    if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e, dialog) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        lightbox.addEventListener('pointerdown', (e) => {
            pressedOutside = outside(e, lightbox);
        });
        lightbox.addEventListener('pointerup', (e) => {
            if (pressedOutside && outside(e, lightbox)) closeLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMenu();
        } else if (lightbox && lightbox.open) {
            if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
            if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
        }
    });

    /* ── CV Immediate Download Feedback ────────────────── */
    document.querySelectorAll('[data-cv-download]').forEach((link) => {
        link.addEventListener('click', () => {
            const icon = link.querySelector('i');
            if (!icon || link.dataset.downloading) return;
            const prevClass = icon.className;
            link.dataset.downloading = 'true';
            icon.className = 'fas fa-check';
            setTimeout(() => {
                icon.className = prevClass;
                delete link.dataset.downloading;
            }, 1800);
        });
    });

    /* ── Copy Email & Contact Form ─────────────────────── */
    const copyBtn = document.getElementById('copyEmailBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const text = copyBtn.dataset.copy;
            try {
                await navigator.clipboard.writeText(text);
                copyBtn.classList.add('copied');
                copyBtn.innerHTML = '<i class="fas fa-check"></i>';
                setTimeout(() => {
                    copyBtn.classList.remove('copied');
                    copyBtn.innerHTML = '<i class="far fa-copy"></i>';
                }, 2000);
            } catch (_) {
                window.location.href = 'mailto:' + text;
            }
        });
    }

    const form = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('formSubmitBtn');

    if (form && formStatus && submitBtn) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('formName').value.trim();
            const email = document.getElementById('formEmail').value.trim();
            const subject = document.getElementById('formSubject').value.trim() || 'New Portfolio Inquiry';
            const message = document.getElementById('formMessage').value.trim();
            const honey = form.querySelector('input[name="_honey"]')?.value || '';

            if (honey) return;

            if (!name || !email || !message) {
                formStatus.className = 'form-status show error';
                formStatus.textContent = 'Please complete your name, email, and message.';
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                formStatus.className = 'form-status show error';
                formStatus.textContent = 'Please enter a valid email address.';
                return;
            }

            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Sending...</span><i class="fas fa-circle-notch fa-spin"></i>';
            formStatus.className = 'form-status';

            try {
                const response = await fetch('https://formsubmit.co/ajax/mohamedelbauomy616@gmail.com', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        _replyto: email,
                        _subject: `[Portfolio] ${subject}`,
                        _template: 'table',
                        _captcha: 'false',
                        message: message
                    })
                });

                const data = await response.json();
                if (response.ok && (data.success === 'true' || data.success === true)) {
                    formStatus.className = 'form-status show success';
                    formStatus.textContent = 'Message sent! Thank you — I will get back to you soon.';
                    form.reset();
                } else {
                    throw new Error(data.message || 'Submission failed');
                }
            } catch (_) {
                formStatus.className = 'form-status show error';
                formStatus.textContent = 'Could not send right now. Please email mohamedelbauomy616@gmail.com or message me on WhatsApp.';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        });
    }

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ── Three.js Architectural 3D Hero Scene ──────────── */
    (function initHero3D() {
        const canvas = document.getElementById('hero3dCanvas');
        if (!canvas || typeof THREE === 'undefined' || reducedMotion) return;

        const hero = document.getElementById('home');
        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(50, hero.clientWidth / hero.clientHeight, 0.1, 300);
        camera.position.set(0, 6, 46);

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
        } catch (_) {
            return;
        }
        renderer.setSize(hero.clientWidth, hero.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // 1. Subtle 3D Architectural Perspective Wave Grid (floor plane)
        const gridGeo = new THREE.PlaneGeometry(130, 80, 38, 24);
        gridGeo.rotateX(-Math.PI / 2.25);
        const gridBaseY = Float32Array.from(
            { length: gridGeo.attributes.position.count },
            (_, i) => gridGeo.attributes.position.getY(i)
        );
        const gridMat = new THREE.MeshBasicMaterial({
            color: 0x3b82f6,
            wireframe: true,
            transparent: true,
            opacity: 0.12
        });
        const gridMesh = new THREE.Mesh(gridGeo, gridMat);
        gridMesh.position.set(0, -16, -12);
        scene.add(gridMesh);

        // 2. Sculptural Precision 3D Gyroscope / Geodesic Assembly (right-background)
        const assembly = new THREE.Group();
        assembly.position.set(16, 2, -10);
        scene.add(assembly);

        const coreMat = new THREE.MeshBasicMaterial({
            color: 0x3b82f6,
            wireframe: true,
            transparent: true,
            opacity: 0.22
        });
        const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(8.5, 2), coreMat);
        assembly.add(coreMesh);

        const ring1Mat = new THREE.MeshBasicMaterial({
            color: 0x06b6d4,
            transparent: true,
            opacity: 0.35
        });
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(13.2, 0.07, 12, 96), ring1Mat);
        ring1.rotation.x = Math.PI / 3;
        assembly.add(ring1);

        const ring2Mat = new THREE.MeshBasicMaterial({
            color: 0x10b981,
            transparent: true,
            opacity: 0.32
        });
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.06, 12, 96), ring2Mat);
        ring2.rotation.y = Math.PI / 4;
        ring2.rotation.x = -Math.PI / 5;
        assembly.add(ring2);

        // Orbiting verification nodes
        const nodesGroup = new THREE.Group();
        assembly.add(nodesGroup);
        const nodeGeo = new THREE.SphereGeometry(0.32, 16, 16);
        const nodeColors = [0x10b981, 0x06b6d4, 0x3b82f6, 0x10b981, 0x06b6d4, 0x3b82f6];
        nodeColors.forEach((col, i) => {
            const angle = (i / nodeColors.length) * Math.PI * 2;
            const radius = i % 2 === 0 ? 13.2 : 16.2;
            const dot = new THREE.Mesh(
                nodeGeo,
                new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })
            );
            dot.position.set(Math.cos(angle) * radius, Math.sin(angle) * (radius * 0.45), Math.sin(angle) * 5);
            nodesGroup.add(dot);
        });

        // 3. Restrained Ambient Depth Dust (precision stars)
        const count = window.innerWidth < 768 ? 160 : 320;
        const posArr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            posArr[i * 3] = (Math.random() - 0.5) * 110;
            posArr[i * 3 + 1] = (Math.random() - 0.5) * 60;
            posArr[i * 3 + 2] = (Math.random() - 0.5) * 55 - 8;
        }
        const pointsGeo = new THREE.BufferGeometry();
        pointsGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        const pointsMat = new THREE.PointsMaterial({
            color: 0x60a5fa,
            size: 0.28,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        });
        const stars = new THREE.Points(pointsGeo, pointsMat);
        scene.add(stars);

        // Theme sync
        window.__sync3DTheme = function (theme) {
            const dark = theme === 'dark';
            gridMat.opacity = dark ? 0.12 : 0.08;
            coreMat.opacity = dark ? 0.22 : 0.14;
            ring1Mat.opacity = dark ? 0.35 : 0.22;
            ring2Mat.opacity = dark ? 0.32 : 0.2;
            pointsMat.opacity = dark ? 0.45 : 0.25;
        };
        window.__sync3DTheme(document.documentElement.getAttribute('data-theme') || 'dark');

        // Smooth pointer parallax
        let mx = 0, my = 0;
        document.addEventListener('mousemove', (e) => {
            mx = (e.clientX / window.innerWidth - 0.5) * 2;
            my = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        const clock = new THREE.Clock();
        let rafId = null;
        let isHeroVisible = true;

        function animate() {
            rafId = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            // Gentle architectural wave on 3D floor grid
            const pos = gridGeo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const z = pos.getZ(i);
                pos.setY(i, gridBaseY[i] + Math.sin(x * 0.08 + t * 0.8) * 0.9 + Math.cos(z * 0.09 + t * 0.6) * 0.7);
            }
            pos.needsUpdate = true;

            coreMesh.rotation.y = t * 0.14;
            coreMesh.rotation.x = t * 0.08;
            ring1.rotation.z = t * 0.18;
            ring2.rotation.z = -t * 0.14;
            nodesGroup.rotation.y = t * 0.22;
            stars.rotation.y = t * 0.015;

            camera.position.x += (mx * 4.5 - camera.position.x) * 0.035;
            camera.position.y += (6 - my * 2.5 - camera.position.y) * 0.035;
            camera.lookAt(0, 0, -4);

            renderer.render(scene, camera);
        }

        function syncRenderLoop() {
            const shouldRun = isHeroVisible && !document.hidden;
            if (shouldRun && !rafId) {
                animate();
            } else if (!shouldRun && rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        syncRenderLoop();

        // Pause rendering when hero is scrolled out of view or tab is hidden
        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    isHeroVisible = entry.isIntersecting;
                    syncRenderLoop();
                });
            }, { threshold: 0.02 });
            obs.observe(hero);
        }

        document.addEventListener('visibilitychange', syncRenderLoop);

        window.addEventListener('resize', () => {
            const w = hero.clientWidth;
            const h = hero.clientHeight;
            if (!w || !h) return;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        });
    })();
})();
