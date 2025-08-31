import { gsap } from '../lib/gsap/esm/gsap-core.js';
import { CSSPlugin } from '../lib/gsap/esm/CSSPlugin.js';

(function () {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = Array.from(navMenu.querySelectorAll('a'));
    const overlay = document.getElementById('overlay');
    const logo = document.querySelector('.logo');
    let lastFocused = null;
    let isOpen = false;

    const tl = gsap.timeline({ paused: true });
    tl.to(overlay, { duration: 0.36, opacity: 1, ease: 'power2.out' }, 0)
        .to(navMenu, { duration: 0.55, x: '0%', ease: 'power3.out' }, 0)
        .to(navLinks, { duration: 0.55, opacity: 1, x: 0, stagger: 0.08, ease: 'back.out(1.4)' }, 0.12);

    function openMenu() {
        if (isOpen) return;
        lastFocused = document.activeElement;
        hamburger.setAttribute('aria-expanded', 'true');
        navMenu.setAttribute('aria-hidden', 'false');
        navLinks.forEach(a => a.setAttribute('tabindex', '0'));
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        overlay.style.pointerEvents = 'auto';
        overlay.setAttribute('aria-hidden', 'false');
        tl.play();
        const bars = hamburger.querySelectorAll('.bar');
        gsap.to(bars[0], { rotation: 45, y: 8, backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--neon') || '#00d9ff', duration: 0.28 });
        gsap.to(bars[1], { opacity: 0, duration: 0.18 });
        gsap.to(bars[2], { rotation: -45, y: -8, backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--neon') || '#00d9ff', duration: 0.28 });
        setTimeout(() => navLinks[0]?.focus(), 420);
        isOpen = true;
    }


    function closeMenu() {
        if (!isOpen) return;
        hamburger.setAttribute('aria-expanded', 'false');
        navMenu.setAttribute('aria-hidden', 'true');
        navLinks.forEach(a => a.setAttribute('tabindex', '-1'));
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        tl.reverse();
        const bars = hamburger.querySelectorAll('.bar');
        gsap.to(bars[0], { rotation: 0, y: 0, backgroundColor: 'rgba(230,242,250,0.95)', duration: 0.26 });
        gsap.to(bars[1], { opacity: 1, backgroundColor: 'rgba(230,242,250,0.95)', duration: 0.26 });
        gsap.to(bars[2], { rotation: 0, y: 0, backgroundColor: 'rgba(230,242,250,0.95)', duration: 0.26 });
        setTimeout(() => {
            overlay.style.pointerEvents = 'none';
            overlay.setAttribute('aria-hidden', 'true');
            lastFocused?.focus?.();
        }, 360);
        isOpen = false;
    }

    navLinks.forEach(a => a.setAttribute('tabindex', '-1'));
    hamburger.addEventListener('click', () => isOpen ? closeMenu() : openMenu());
    overlay.addEventListener('click', closeMenu);
    navLinks.forEach(l => l.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) closeMenu();
        if (e.key === 'Tab' && isOpen) {
            const focusable = [hamburger].concat(navLinks);
            const idx = focusable.indexOf(document.activeElement);
            if (e.shiftKey && idx === 0) { e.preventDefault(); focusable[focusable.length - 1].focus(); }
            else if (!e.shiftKey && idx === focusable.length - 1) { e.preventDefault(); focusable[0].focus(); }
        }
    });

    logo.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            logo.classList.add('keyboard-activated');
            setTimeout(() => logo.classList.remove('keyboard-activated'), 700);
        }
    });

    document.addEventListener('click', (e) => {
        if (!isOpen) return;
        if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) closeMenu();
    });

    window.addEventListener('resize', () => {
        if (!isOpen) {
            overlay.style.opacity = '0';
            overlay.style.pointerEvents = 'none';
            overlay.setAttribute('aria-hidden', 'true');
        }
    });

    if (typeof gsap === 'undefined') {
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
        overlay.setAttribute('aria-hidden', 'true');
    }
})();
