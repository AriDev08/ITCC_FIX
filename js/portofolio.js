import { gsap } from '../lib/gsap/esm/gsap-core.js';
import { CSSPlugin } from '../lib/gsap/esm/CSSPlugin.js';

(function () {

    const items = [

        { title: 'Project A', category: 'hacking', date: '2025-08-04', clickCount: 5, user: 'Ari Dev', img: 'assets/img/portofolio/projek.webp', avatar: 'assets/img/portofolio/profile/ari.JPEG' },
        { title: 'Project B', category: 'attackers', date: '2025-08-03', clickCount: 8, user: 'denys', img: 'assets/img/portofolio/projek2.webp', avatar: 'assets/img/portofolio/profile/denys.jpg' },
        { title: 'Project C', category: 'defenders', date: '2025-08-02', clickCount: 2, user: 'deandra', img: 'assets/img/portofolio/projek3.webp', avatar: 'assets/img/portofolio/profile/deandra.jpg' },
        { title: 'Project D', category: 'planners', date: '2025-08-01', clickCount: 4, user: 'Ari Dev', img: 'assets/img/portofolio/projek4.webp', avatar: 'assets/img/portofolio/profile/ari.JPEG' },
        { title: 'Project E', category: 'collaborator', date: '2025-07-30', clickCount: 7, user: 'deandra', img: 'assets/img/portofolio/projek5.webp', avatar: 'assets/img/portofolio/profile/deandra.jpg' },
        { title: 'Project F', category: 'attackers', date: '2025-07-28', clickCount: 3, user: 'deandra', img: 'assets/img/portofolio/projek6.webp', avatar: 'assets/img/portofolio/profile/deandra.jpg' }
    ];

    const gallery = document.getElementById('gallery');
    const filterBtns = document.querySelectorAll('[data-filter]');
    const searchInput = document.getElementById('searchInput');
    const filterRow = document.getElementById('filterRow');
    const submitBtn = document.getElementById('submitBtn');

    function renderGallery(list) {
        gallery.innerHTML = '';
        if (!list.length) { gallery.innerHTML = '<div style="color:var(--muted);padding:24px;text-align:center">No results</div>'; return; }
        list.forEach(item => {
            const card = document.createElement('article');
            card.className = 'g-card';
            card.innerHTML = `\n          <img class="g-thumb" src="${item.img}" alt="${item.title}">\n          <div class="g-body">\n            <div class="g-cat">${item.category}</div>\n            <div class="g-title">${item.title}</div>\n            <div class="g-user"><img class="small-avatar" src="${item.avatar || 'https://i.pravatar.cc/40?u=' + encodeURIComponent(item.user)}" alt="${item.user}">${item.user} · ${item.date}</div>\n          </div>`;
            card.addEventListener('click', () => { item.clickCount++; card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.02)' }, { transform: 'scale(1)' }], { duration: 180 }); });
            gallery.appendChild(card);
        });
    }

    function renderProfiles() {
        gallery.innerHTML = '';

        const map = items.reduce((acc, i) => {
            if (!acc[i.user]) acc[i.user] = { count: 0, avatar: i.avatar || `https://i.pravatar.cc/150?u=${encodeURIComponent(i.user)}` };
            acc[i.user].count++;
            return acc;
        }, {});

        const profiles = Object.entries(map).map(([user, data]) => ({ user, count: data.count, img: data.avatar }));
        profiles.sort((a, b) => b.count - a.count);

        const preferredOrder = ['Ari Dev', 'denys', 'deandra'];
        profiles.sort((a, b) => {
            const ia = preferredOrder.indexOf(a.user);
            const ib = preferredOrder.indexOf(b.user);
            if (ia !== -1 || ib !== -1) {
                return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            }
            return 0;
        });

        const grid = document.createElement('div'); grid.className = 'profile-grid';
        profiles.forEach(p => {
            const pc = document.createElement('div'); pc.className = 'profile-card';
            pc.innerHTML = `<img src="${p.img}" alt="${p.user}"><h4 style="margin:6px 0 4px;color:var(--neon);">${p.user}</h4><div style="color:var(--muted);font-size:13px">Projects: ${p.count}</div>`;
            grid.appendChild(pc);
        });
        gallery.appendChild(grid);
    }

    function applyFilter(filter, value = null) {
        document.querySelectorAll('.filter-btn').forEach(el => el.classList.remove('active'));
        let result = [];
        switch (filter) {
            case 'latest': result = [...items].sort((a, b) => new Date(b.date) - new Date(a.date)); document.querySelector('[data-filter="latest"]').classList.add('active'); break;
            case 'topPicks': result = [...items].sort((a, b) => b.clickCount - a.clickCount); document.querySelector('[data-filter="topPicks"]').classList.add('active'); break;
            case 'category': result = items.filter(i => i.category === value).sort((a, b) => new Date(b.date) - new Date(a.date)); document.querySelectorAll('[data-cat]').forEach(f => { if (f.dataset.cat === value) f.classList.add('active'); }); break;
            case 'profiles': renderProfiles(); document.querySelector('[data-filter="profiles"]').classList.add('active'); return;
            case 'all': result = items.slice(); document.querySelector('[data-filter="all"]').classList.add('active'); break;
            default: result = items.slice();
        }
        const keyword = searchInput.value.trim().toLowerCase();
        if (keyword) result = result.filter(i => i.title.toLowerCase().includes(keyword) || i.user.toLowerCase().includes(keyword));
        renderGallery(result);
    }

    filterBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

    filterRow.querySelectorAll('[data-cat]').forEach(btn => btn.addEventListener('click', () => {
        const cat = btn.dataset.cat || 'all';
        filterRow.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('active', x === btn));
        if (cat === 'all') applyFilter('all'); else applyFilter('category', cat);
    }));

    searchInput.addEventListener('input', () => {
        const active = document.querySelector('.filter-btn.active');
        const filter = active ? active.dataset.filter : 'latest';
        applyFilter(filter);
    });


    if (submitBtn) {
        submitBtn.addEventListener('click', (e) => {

            window.location.href = 'submit.html';
        });
    }

    applyFilter('latest');

})();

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
