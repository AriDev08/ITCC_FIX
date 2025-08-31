import { gsap } from '../lib/gsap/esm/gsap-core.js';
import { CSSPlugin } from '../lib/gsap/esm/CSSPlugin.js';
(function () {

    function initNav() {
        const hamburger = document.getElementById('hamburger');
        if (!hamburger) return;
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

            document.body.classList.add('nav-open');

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

            document.body.classList.remove('nav-open');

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

                gsap.set(navMenu, { x: '110%' });
                document.body.classList.remove('nav-open');
            }
        });

        if (typeof gsap === 'undefined') {
            overlay.style.opacity = '0';
            overlay.style.pointerEvents = 'none';
            overlay.setAttribute('aria-hidden', 'true');
        }
    }

    function whenGsapReady(cb) {
        if (window.gsap) return cb();
        const tries = 30;
        let i = 0;
        const t = setInterval(() => {
            if (window.gsap) { clearInterval(t); cb(); }
            i++;
            if (i > tries) { clearInterval(t); cb(); }
        }, 120);
    }
    whenGsapReady(initNav);
})();



(function () {
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from((ctx || document).querySelectorAll(sel));

    const messagesEl = $('#messages');
    const input = $('#inputMsg');
    const sendBtn = $('#sendBtn');
    const channels = $$('#channelList .channel');
    const categoryBar = $('#categoryBar');
    const catSearch = $('#catSearch');
    const catAllBtn = $('#cat-all');
    const catChipsLeft = $$('.cat-chip');
    const codeArea = $('#codeArea');
    const toggleCodeBtn = $('#toggleCodeBtn');
    const codeTextarea = $('#codeTextarea');
    const codeLang = $('#codeLang');
    const clearBtn = $('#clearBtn');
    const msgCategorySelect = $('#msgCategorySelect');
    const composerWrap = document.getElementById('composerWrap');
    const chatSection = document.querySelector('.card.chat');
    const chatBody = document.getElementById('chatBody');

    let currentChannel = 'general';
    let activeCategory = 'all';
    let composerCategory = 'showcase';

    const SAMPLE = {
        general: [
            { author: 'Ari', text: 'Selamat datang di forum keamanan siber! Di sini kita diskusi best practice, alat, dan laporan insiden.', time: '09:00', me: false, category: 'announcement' },
            { author: 'denys', text: 'Ada yang ikutan workshop pentest besok? Saya bawa contoh eksploitasi XSS dan RCE untuk latihan.', time: '09:02', me: false, category: 'question' },
            { author: 'deandra', text: 'Berbagi: ringkasan hasil audit dependency pada project frontend (vulnerabilities: 3 high, 5 medium).', time: '09:12', me: false, category: 'showcase' },
        ],
        defenders: [
            { author: 'deandra', text: 'Rekomendasi: aktifkan Content Security Policy, nonaktifkan inline scripts, dan set Strict-Transport-Security.', time: '10:10', me: false, category: 'resource' },
            { author: 'Ari', text: 'Deployment checklist untuk hardening server: update paket, nonaktifkan layanan tak terpakai, konfigurasi firewall, dan setup fail2ban.', time: '10:12', me: true, category: 'resource' },
            { author: 'denys', text: 'Bagaimana best practice konfigurasi WAF untuk aplikasi single-page (API + frontend)?', time: '10:25', me: false, category: 'question' },
        ],
        planners: [
            { author: 'Admin', text: 'Reminder: kebijakan kata sandi minimal 12 karakter + MFA untuk semua akun dev.', time: '08:45', me: false, category: 'announcement' },
            { author: 'denys', text: 'Draft incident response runbook: identifikasi, containment, eradication, recovery, post-mortem. Butuh volunteer untuk simulasi.', time: '08:50', me: false, category: 'resource' },
            { author: 'Ari', text: 'Arsitektur rekomendasi: network segmentation, isolated build runners, dan monitoring berbasis EDR/IDS.', time: '09:20', me: true, category: 'resource' },
            { author: 'planner1', text: 'Timeline sprint: define, build, review, test — semua tim ikut sync Jumat 15:00.', time: '08:55', me: false, category: 'announcement' },
            { author: 'Ari', text: 'Added initial tasks to the board: incident simulation & tabletop exercise.', time: '09:05', me: true, category: 'resource' },
        ],
        attackers: [
            { author: 'attack_lead', text: 'Rencana eksploitasi lab minggu ini: fokus pada XSS, SSRF, dan privilege escalation.', time: '11:05', me: false, category: 'resource' },
            { author: 'Ari', text: 'Share: PoC untuk CVE-2024-XXXXX yang ditemukan saat audit dependency.', time: '11:12', me: true, category: 'showcase' },
            { author: 'denys', text: 'Butuh bantuan untuk setting lab virtual dengan vulnerable VMs. Siapa yang punya templates?', time: '11:20', me: false, category: 'question' },
        ]
    };

    const CATEGORIES = [
        { key: 'all', label: 'All' },
        { key: 'showcase', label: 'Showcase' },
        { key: 'question', label: 'Question' },
        { key: 'announcement', label: 'Announcement' },
        { key: 'resource', label: 'Resource' },
    ];

    function nowTime() {
        const d = new Date();
        return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
    }

    function getChatRaisePx() {
        const root = getComputedStyle(document.documentElement);
        const raw = root.getPropertyValue('--chat-raise').trim();
        const num = parseInt(raw, 10);
        return isNaN(num) ? 0 : num;
    }

    function mountCodeAreaToBodyAndPosition() {
        if (!codeArea || !composerWrap) return;
        if (codeArea.dataset.mounted === 'body') return;
        const rect = composerWrap.getBoundingClientRect();
        document.body.appendChild(codeArea);
        codeArea.dataset.mounted = 'body';
        const left = Math.max(12, Math.round(rect.left));
        const width = Math.round(rect.width);
        const bottomPx = Math.round(window.innerHeight - rect.top + 12);
        Object.assign(codeArea.style, {
            position: 'fixed',
            left: left + 'px',
            width: width + 'px',
            right: 'auto',
            bottom: bottomPx + 'px',
            zIndex: 4000,
            display: codeArea.classList.contains('active') ? 'block' : 'none'
        });
    }

    function restoreCodeAreaIntoComposer() {
        if (!codeArea || !composerWrap) return;
        if (codeArea.dataset.mounted !== 'body') return;
        codeArea.style.position = '';
        codeArea.style.left = '';
        codeArea.style.right = '';
        codeArea.style.width = '';
        codeArea.style.bottom = '';
        codeArea.style.zIndex = '';
        codeArea.style.display = '';
        delete codeArea.dataset.mounted;
        composerWrap.insertBefore(codeArea, composerWrap.firstChild);
    }

    function updateComposerHeightVar() {
        if (!composerWrap) return;
        const rect = composerWrap.getBoundingClientRect();
        const h = Math.max(56, Math.ceil(rect.height));
        document.documentElement.style.setProperty('--composer-height', h + 'px');
        const chatRaise = getChatRaisePx();
        const buffer = 20;
        let extraOverlay = 0;
        if (codeArea && codeArea.classList.contains('active') && codeArea.dataset.mounted !== 'body') {
            extraOverlay = Math.ceil(codeArea.offsetHeight || 0);
        }
        const padPx = h + chatRaise + buffer + extraOverlay;
        const cb = document.getElementById('chatBody');
        if (cb) cb.style.paddingBottom = padPx + 'px';
        const channelsEl = document.querySelector('.mobile-open .channels');
        if (channelsEl && document.body.classList.contains('mobile-open')) {
            channelsEl.style.bottom = (h + chatRaise + buffer + 12) + 'px';
        }
        setTimeout(() => scrollToBottom(false), 70);
    }

    function scrollToBottom(smooth = false) {
        const body = $('#chatBody');
        if (!body) return;
        const last = messagesEl.lastElementChild;
        if (last && typeof last.scrollIntoView === 'function') {
            try {
                last.scrollIntoView({ block: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
                body.scrollTop = body.scrollHeight - body.clientHeight;
            } catch (e) {
                body.scrollTop = body.scrollHeight - body.clientHeight;
            }
        } else {
            body.scrollTop = body.scrollHeight - body.clientHeight;
        }
    }

    function renderCategoryChips() {
        const existing = $$('#categoryBar .cat-chip.dynamic');
        existing.forEach(e => e.remove());
        const ref = $('.cat-search', categoryBar);
        CATEGORIES.forEach(cat => {
            if (cat.key === 'all') return;
            const chip = document.createElement('div');
            chip.className = 'cat-chip dynamic' + (activeCategory === cat.key ? ' active' : '');
            chip.textContent = cat.label;
            chip.dataset.cat = cat.key;
            chip.tabIndex = 0;
            categoryBar.insertBefore(chip, ref);

            chip.addEventListener('click', () => {
                triggerPulse(chip);
                setActiveCategory(cat.key);
                composerCategory = cat.key;
                if (msgCategorySelect) msgCategorySelect.value = composerCategory;
                updateCategorySelectUI();
            });

            chip.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    triggerPulse(chip);
                    setActiveCategory(cat.key);
                    composerCategory = cat.key;
                    if (msgCategorySelect) msgCategorySelect.value = composerCategory;
                    updateCategorySelectUI();
                }
            });
        });
        catAllBtn.classList.toggle('active', activeCategory === 'all');
    }

    function setActiveCategory(key) {
        activeCategory = key || 'all';
        $$('#categoryBar .cat-chip').forEach(c => c.classList.toggle('active', c.dataset.cat === activeCategory));
        catAllBtn.classList.toggle('active', activeCategory === 'all');
        catChipsLeft.forEach(c => c.classList.toggle('active', c.dataset.cat === activeCategory));
        if (activeCategory !== 'all') {
            composerCategory = activeCategory;
            if (msgCategorySelect) msgCategorySelect.value = composerCategory;
        }
        updateCategorySelectUI();
        loadChannel(currentChannel, { preserveScroll: false });
    }

    function updateCategorySelectUI() {
        if (!msgCategorySelect) return;
        const val = msgCategorySelect.value;
        msgCategorySelect.classList.toggle('active', (val === activeCategory && activeCategory !== 'all'));
    }

    function renderMessage(msg, opts = { instant: false }) {
        const el = document.createElement('div');
        el.className = 'msg ' + (msg.me ? 'out' : 'in');
        el.dataset.category = msg.category || 'uncategorized';
        const container = document.createElement('div');
        container.className = 'content';
        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.gap = '8px';
        header.style.alignItems = 'center';
        const authorEl = document.createElement('div');
        authorEl.className = 'author';
        authorEl.textContent = msg.author;
        const catLabel = document.createElement('div');
        catLabel.style.fontSize = '12px';
        catLabel.style.color = '#08303a';
        catLabel.style.marginLeft = '8px';
        catLabel.style.opacity = '.75';
        catLabel.textContent = (msg.category || '').toUpperCase();
        header.appendChild(authorEl);
        header.appendChild(catLabel);
        const textEl = document.createElement('div');
        textEl.style.marginTop = '6px';
        textEl.textContent = msg.text || '';
        container.appendChild(header);
        container.appendChild(textEl);

        if (msg.isCode) {
            const pre = document.createElement('pre');
            pre.className = 'code-block';
            const code = document.createElement('code');
            code.textContent = msg.code || '';
            pre.appendChild(code);
            container.appendChild(pre);

            const meta = document.createElement('div');
            meta.className = 'code-meta';
            const langBadge = document.createElement('div');
            langBadge.className = 'lang-badge';
            langBadge.textContent = (msg.language || 'text').toUpperCase();
            meta.appendChild(langBadge);
            container.appendChild(meta);
        }

        const bottom = document.createElement('div');
        bottom.style.marginTop = '8px';
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.dataset.cat = msg.category || '';
        tag.title = 'Filter by category';
        tag.textContent = msg.category || 'uncategorized';
        bottom.appendChild(tag);

        const metaSpan = document.createElement('span');
        metaSpan.className = 'meta';
        metaSpan.innerHTML = '<div class="time">' + (msg.time || '') + '</div>';
        bottom.appendChild(metaSpan);

        container.appendChild(bottom);

        el.appendChild(container);
        messagesEl.appendChild(el);

        const tagEl = el.querySelector('.tag');
        if (tagEl) tagEl.addEventListener('click', (e) => {
            const cat = tagEl.dataset.cat || 'all';
            if (!cat) return;
            setActiveCategory(cat);
        });

        requestAnimationFrame(() => el.classList.add('animate-in'));
        setTimeout(() => scrollToBottom(true), 40);
        input.focus();
    }

    function loadChannel(name, opts = { preserveScroll: false }) {
        currentChannel = name;
        $('#channelTitle').textContent = '# ' + name;
        $('#channelDesc').textContent = {
            general: 'Tempat diskusi umum & showcase desain',
            design: 'Bahas desain UI/UX & showcase',
            security: 'Diskusi security & best practice'
        }[name] || 'Channel';

        channels.forEach(c => c.classList.toggle('active', c.dataset.channel === name));

        messagesEl.style.opacity = 0;
        setTimeout(() => {
            const prevScroll = $('#chatBody').scrollTop;
            messagesEl.innerHTML = '';
            const list = SAMPLE[name] || [];
            const filtered = list.filter(m => (activeCategory === 'all' || (m.category === activeCategory)));
            filtered.forEach(it => renderMessage(it));
            messagesEl.style.opacity = 1;

            if (opts.preserveScroll) {
                $('#chatBody').scrollTop = prevScroll;
            } else {
                scrollToBottom();
            }
            setTimeout(() => simulateBotGreeting(name), 500);
        }, 220);
    }

    let typingTimeout = null;
    function simulateBotGreeting(channel) {
        clearTimeout(typingTimeout);
        if (Math.random() < 0.4) return;
        showTyping(true, 'Moderator');
        typingTimeout = setTimeout(() => {
            showTyping(false);
            renderMessage({ author: 'Moderator', text: `Halo semua — welcome to #${channel} 👋`, time: nowTime(), me: false, category: 'announcement' });
        }, 1100 + Math.random() * 1200);
    }

    let typingEl = null;
    function showTyping(show, who = '') {
        if (show) {
            if (!typingEl) {
                typingEl = document.createElement('div');
                typingEl.className = 'typing';
                typingEl.innerHTML = '<div style="font-size:12px;color:var(--muted);margin-right:8px">' + who + '</div><span class="dot-typing"></span><span class="dot-typing"></span><span class="dot-typing"></span>';
                messagesEl.appendChild(typingEl);
                scrollToBottom();
            }
        } else {
            if (typingEl) { typingEl.remove(); typingEl = null; }
        }
    }

    function triggerPulse(el) {
        if (!el) return;
        el.classList.remove('pulse');
        void el.offsetWidth;
        el.classList.add('pulse');
        setTimeout(() => el.classList.remove('pulse'), 420);
    }

    function sendMessage() {
        const val = input.value.trim();
        const codeVal = codeTextarea.value;
        const codeActive = codeArea.classList.contains('active') && codeVal && codeVal.trim().length > 0;
        if (!val && !codeActive) return;

        let cat = 'showcase';
        if (msgCategorySelect && msgCategorySelect.value) cat = msgCategorySelect.value;
        else if (composerCategory) cat = composerCategory;
        else if (activeCategory && activeCategory !== 'all') cat = activeCategory;

        const msg = {
            author: 'Kamu',
            text: val || (codeActive ? '(kode terlampir)' : ''),
            time: nowTime(),
            me: true,
            category: cat
        };

        if (codeActive) {
            msg.isCode = true;
            msg.code = codeVal;
            msg.language = codeLang.value || 'text';
        }

        SAMPLE[currentChannel] = SAMPLE[currentChannel] || [];
        SAMPLE[currentChannel].push(msg);
        renderMessage(msg);

        input.value = '';
        if (codeActive) {
            codeTextarea.value = '';
            toggleCode(false);
        }

        setTimeout(() => {
            relocateComposer();
            updateComposerHeightVar();
        }, 80);

        setTimeout(() => {
            showTyping(true, 'Bot');
            setTimeout(() => {
                showTyping(false);
                const reply = { author: 'Bot', text: `Pesan diterima (kategori: ${cat}). Terima kasih!`, time: nowTime(), me: false, category: 'resource' };
                SAMPLE[currentChannel].push(reply);
                renderMessage(reply);
            }, 900 + Math.random() * 1200);
        }, 400 + Math.random() * 800);
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    codeTextarea.addEventListener('keydown', function (e) {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = this.selectionStart;
            const end = this.selectionEnd;
            const val = this.value;
            this.value = val.substring(0, start) + '  ' + val.substring(end);
            this.selectionStart = this.selectionEnd = start + 2;
        }
    });

    clearBtn.addEventListener('click', () => {
        input.value = '';
        codeTextarea.value = '';
        toggleCode(false);
        input.focus();
        setTimeout(() => {
            relocateComposer();
            updateComposerHeightVar();
        }, 40);
    });

    function toggleCode(force) {
        const willOpen = (typeof force === 'boolean') ? force : !codeArea.classList.contains('active');

        if (willOpen) {
            codeArea.classList.add('active');
            codeArea.setAttribute('aria-hidden', 'false');

            if (window.innerWidth >= 769) {
                mountCodeAreaToBodyAndPosition();
            } else {
                if (codeArea.parentNode !== composerWrap) composerWrap.insertBefore(codeArea, composerWrap.firstChild);
            }

            setTimeout(() => {
                codeTextarea.focus();
                relocateComposer();
                updateComposerHeightVar();
            }, 60);
        } else {
            codeArea.classList.remove('active');
            codeArea.setAttribute('aria-hidden', 'true');
            restoreCodeAreaIntoComposer();
            setTimeout(() => {
                input.focus();
                relocateComposer();
                updateComposerHeightVar();
            }, 60);
        }
    }

    toggleCodeBtn.addEventListener('click', () => {
        triggerPulse(toggleCodeBtn);
        toggleCode();
        toggleCodeBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 220 });
    });

    function setChatPointer() {
        const chatCard = document.querySelector('.card.chat');
        if (chatCard) chatCard.style.pointerEvents = document.body.classList.contains('mobile-open') ? 'none' : '';
    }

    channels.forEach(ch => {
        ch.addEventListener('click', () => {
            loadChannel(ch.dataset.channel);
            if (window.innerWidth <= 768) {
                document.body.classList.remove('mobile-open');
                setChatPointer();
            }
        });
        ch.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); loadChannel(ch.dataset.channel); } });
    });

    $('#channelSearch').addEventListener('input', function (e) {
        const q = this.value.toLowerCase().trim();
        $$('#channelList .channel').forEach(c => {
            const name = c.querySelector('.name').textContent.toLowerCase();
            c.style.display = (!q || name.includes(q)) ? '' : 'none';
        });
    });

    catChipsLeft.forEach(chip => {
        chip.addEventListener('click', () => {
            triggerPulse(chip);
            const cat = chip.dataset.cat || 'all';
            setActiveCategory(cat);
            if (cat !== 'all') {
                composerCategory = cat;
                if (msgCategorySelect) msgCategorySelect.value = composerCategory;
                updateCategorySelectUI();
            }
        });
        chip.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                triggerPulse(chip);
                const cat = chip.dataset.cat || 'all';
                setActiveCategory(cat);
                if (cat !== 'all') {
                    composerCategory = cat;
                    if (msgCategorySelect) msgCategorySelect.value = composerCategory;
                    updateCategorySelectUI();
                }
            }
        });
    });

    catSearch.addEventListener('input', function () {
        const q = this.value.toLowerCase().trim();
        $$('#categoryBar .cat-chip').forEach(c => {
            const label = c.textContent.toLowerCase();
            if (c.id === 'cat-all') { c.style.display = ''; return; }
            c.style.display = (!q || label.includes(q)) ? '' : 'none';
        });
    });

    if (msgCategorySelect) {
        msgCategorySelect.value = composerCategory || msgCategorySelect.value;
        updateCategorySelectUI();

        msgCategorySelect.addEventListener('mousedown', function () {
            triggerPulse(msgCategorySelect);
        });

        msgCategorySelect.addEventListener('change', function () {
            composerCategory = this.value;
            updateCategorySelectUI();
            triggerPulse(msgCategorySelect);
        });

        msgCategorySelect.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
                triggerPulse(msgCategorySelect);
            }
        });
    }

    renderCategoryChips();
    setActiveCategory('all');
    loadChannel('general');
    setTimeout(() => $('#chatBody').focus(), 600);

    function relocateComposer() {
        if (!composerWrap || !chatSection) return;
        if (chatSection && composerWrap.parentNode !== chatSection) chatSection.appendChild(composerWrap);
        const chatRaise = getChatRaisePx();
        if (window.innerWidth <= 768) {
            composerWrap.style.position = 'absolute';
            composerWrap.style.left = '12px';
            composerWrap.style.right = '12px';
            composerWrap.style.bottom = (12 + chatRaise) + 'px';
            composerWrap.style.width = 'calc(100% - 48px)';
            composerWrap.style.margin = '0 auto';
            composerWrap.style.maxWidth = '480px';
            composerWrap.style.zIndex = 2200;
        } else {
            composerWrap.style.position = 'relative';
            composerWrap.style.left = '';
            composerWrap.style.right = '';
            composerWrap.style.bottom = '';
            composerWrap.style.width = '';
            composerWrap.style.margin = '';
            composerWrap.style.maxWidth = '';
            composerWrap.style.zIndex = '';
        }
        if (codeArea && codeArea.classList.contains('active') && window.innerWidth >= 769 && codeArea.dataset.mounted === 'body') {
            mountCodeAreaToBodyAndPosition();
        } else {
            if (window.innerWidth >= 769) {
                if (codeArea.parentNode !== composerWrap && codeArea.dataset.mounted !== 'body') {
                    composerWrap.insertBefore(codeArea, composerWrap.firstChild);
                }
            } else {
                if (codeArea.parentNode !== composerWrap) composerWrap.insertBefore(codeArea, composerWrap.firstChild);
            }
        }
        setTimeout(updateComposerHeightVar, 60);
    }

    function updateMobileUI() {
        if (window.innerWidth <= 768) { }
        else { document.body.classList.remove('mobile-open'); setChatPointer(); }
        relocateComposer();
    }

    window.addEventListener('resize', () => {
        updateMobileUI();
        setTimeout(updateComposerHeightVar, 120);
    });

    window.addEventListener('scroll', () => {
        if (codeArea && codeArea.classList.contains('active') && codeArea.dataset.mounted === 'body') {
            mountCodeAreaToBodyAndPosition();
        }
    }, { passive: true });

    updateMobileUI();

    setInterval(() => {
        $$('#userList .avatar').forEach((a, i) => {
            a.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 2800 + i * 120, iterations: 1 });
        });
    }, 3200);

    window.addEventListener('load', function () {
        setTimeout(() => {
            relocateComposer();
            updateComposerHeightVar();
        }, 120);
    });

})();