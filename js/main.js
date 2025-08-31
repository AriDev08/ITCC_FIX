import { gsap } from '../lib/gsap/esm/gsap-core.js';
import { CSSPlugin } from '../lib/gsap/esm/CSSPlugin.js';
import { ScrollTrigger } from '../lib/gsap/esm/ScrollTrigger.js';
import { ScrollSmoother } from '../lib/gsap/esm/ScrollSmoother.js';

gsap.registerPlugin(CSSPlugin, ScrollTrigger, ScrollSmoother);


let smootherInstance = null;
let heroTL = null;
let cardsTL = null;
let qnaTL = null;

let mm = gsap.matchMedia();


window.addEventListener('load', () => {

  try { ScrollTrigger.refresh(); } catch (e) { }
});


let lastScrollTop = 0;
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


const loadingScreen = document.createElement("div");
loadingScreen.id = "loading-screen";
loadingScreen.style.cssText = `
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: #171717;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;
document.body.appendChild(loadingScreen);
document.body.style.overflow = 'hidden';
document.documentElement.style.overflow = 'hidden';

const shuffleImages = [
  "assets/img/card/ATTACKERS_BACK.png",
  "assets/img/card/DEFENDERS_BACK.png",
  "assets/img/card/PLANNERS_BACK.png",
  "assets/img/card/COLLABORATOR_BACK.png"
];

const cardsStack = [];

shuffleImages.forEach((src, i) => {
  const card = document.createElement("img");
  card.src = src;
  card.style.cssText = `
    position: absolute;
    top: 395px;
    left: 760px;
    transform: translate(-50%, -50%) translateY(${(i === 2 || i === 3) ? 1 : 0}px);
    width: 489px;
    z-index: ${1000 + i};
    pointer-events: none;
    transition: transform 0.3s ease;
    border-radius: 12px;
  `;
  cardsStack.push(card);
  loadingScreen.appendChild(card);
});

let shuffleIndex = 0;
const shuffleInterval = setInterval(() => {
  shuffleIndex = (shuffleIndex + 1) % (shuffleImages.length - 1);
  cardsStack[3].src = shuffleImages[shuffleIndex];
}, 150);

setTimeout(() => {
  clearInterval(shuffleInterval);
  cardsStack[3].src = shuffleImages[3];

  if (cardsStack[3].complete) {
    finishLoading();
  } else {
    cardsStack[3].onload = finishLoading;
    cardsStack[3].onerror = finishLoading;
  }
}, 2000);

function finishLoading() {
  gsap.to(cardsStack[3], {
    duration: 1,
    ease: "power4.in",
    onComplete: () => {

      try { loadingScreen.remove(); } catch (e) { }
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.documentElement.style.touchAction = '';
      window.scrollTo(0, 0);
      try { ScrollTrigger.refresh(); } catch (e) { }

      animateIntro();
    }
  });
}


function animateIntro() {

  if (window.matchMedia("(max-width: 768px)").matches) {

    if (document.querySelector(".navbar")) {
      gsap.fromTo(".navbar", { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.25 });
    }
    if (document.querySelector(".wrapperlogo h1")) {
      gsap.fromTo(".wrapperlogo h1", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, delay: 0.05 });
    }
    if (document.querySelector(".hero p")) {
      gsap.fromTo(".hero p", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, delay: 0.1 });
    }
    return;
  }


  const card = document.querySelector(".wrappercard");
  if (!card) return;
  const images = Array.from(document.querySelectorAll(".wrappercard img"));
  if (!images.length) return;

  const cardRect = card.getBoundingClientRect();
  const cardCenterX = cardRect.left + cardRect.width / 2;
  const cardCenterY = cardRect.top + cardRect.height / 2;

  const positions = images.map((el) => {
    const rect = el.getBoundingClientRect();
    const elCenterX = rect.left + rect.width / 2;
    const elCenterY = rect.top + rect.height / 2;

    return {
      el,
      dx: cardCenterX - elCenterX,
      dy: cardCenterY - elCenterY,
    };
  });

  positions.sort((a, b) => b.dx - a.dx);

  positions.forEach((pos) => {
    gsap.set(pos.el, {
      x: pos.dx,
      y: pos.dy,
      scale: 1.5,
    });
  });

  const introTL = gsap.timeline();

  introTL
    .to(positions.map(p => p.el), {
      delay: 0.2,
      duration: 1.2,
      x: 0,
      y: 0,
      scale: 1,
      ease: "power4.out",
      stagger: 0.2
    })
    .from(".navbar", {
      opacity: 0,
      y: -30,
      duration: 1,
      ease: "power2.out"
    }, "-=0.6")
    .from(".wrapperlogo h1", {
      y: 80,
      opacity: 0,
      duration: 1.3,
      ease: "power3.out"
    }, "-=0.3")
    .from(".hero p", {
      y: 60,
      opacity: 0,
      duration: 1.2,
      ease: "power2.out"
    }, "-=1");
}


async function createSmootherFor(smoothAmount = 1.5) {

  if (smootherInstance && Math.abs((smootherInstance.vars?.smooth || 1) - smoothAmount) < 0.01) {
    console.log('ScrollSmoother: reusing existing instance (same smooth).');
    return smootherInstance;
  }


  if (smootherInstance) {
    try {
      smootherInstance.kill();
    } catch (e) {
      console.warn('ScrollSmoother: error while killing existing instance', e);
    }
    smootherInstance = null;
    try { ScrollTrigger.refresh(); } catch (e) { }
  }

  const maxRetries = 6;
  const delay = 200;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const wrapper = document.querySelector('#smooth-wrapper');
    const content = document.querySelector('#smooth-content');

    if (!wrapper || !content) {
      console.warn(`ScrollSmoother: #smooth-wrapper or #smooth-content not found (attempt ${attempt}/${maxRetries})`);
      await new Promise(res => setTimeout(res, delay));
      continue;
    }

    try {
      smootherInstance = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: smoothAmount,
        effects: true,
        normalizeScroll: true,
        invalidateOnRefresh: true
      });
      console.log('ScrollSmoother created with smooth =', smoothAmount);
      try { ScrollTrigger.refresh(); } catch (e) { }
      return smootherInstance;
    } catch (err) {
      console.warn('ScrollSmoother.create failed on attempt', attempt, err);

      if (/not a function|undefined|license/i.test(String(err))) break;
      await new Promise(res => setTimeout(res, delay));
    }
  }

  console.warn('ScrollSmoother: gagal dibuat setelah retries — fallback ke scroll native.');
  smootherInstance = null;
  return null;
}




mm.add("(min-width: 769px)", () => {

  createSmootherFor(1.5).catch(e => console.warn('createSmootherFor desktop err', e));


  heroTL = gsap.timeline({
    scrollTrigger: {
      trigger: ".hero",
      start: "center center",
      end: "bottom center",
      scrub: 1
    }
  });

  heroTL
    .to(".hero p", { opacity: 0 }, 0)
    .to(".wrappercard img", {
      duration: 1.2,
      ease: "expo.inOut",
      x: (i, el) => {
        const wrapper = document.querySelector(".wrappercard");
        if (!wrapper) return 0;
        const centerX = wrapper.offsetWidth / 2;
        const imageCenter = el.offsetLeft + el.offsetWidth / 2;
        return centerX - imageCenter;
      },
      scale: 0.5,
      stagger: { each: 0.15, from: "center" }
    }, 0)
    .to(".wrappercard img", {
      duration: 5,
      y: 520,
      ease: "expo.inOut"
    }, "+=0.2")
    .to(".wrapperlogo h1", {
      y: -100,
      opacity: 0,
      duration: 1
    }, "<");


  gsap.from('.about', {
    y: 150,
    opacity: 0,
    duration: 1.4,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.about',
      start: 'top 85%',
    }
  });

  gsap.from('.about-content p', {
    opacity: 0,
    y: 30,
    stagger: 0.2,
    duration: 0.8,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.about-content',
      start: 'top 85%',
    }
  });

  gsap.from('.about-logo', {
    x: 100,
    opacity: 0,
    duration: 1.2,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.about-logo',
      start: 'top 90%',
    }
  });


  const cards = gsap.utils.toArray(".card");
  const cardInners = gsap.utils.toArray(".card-inner");

  if (cards.length) {

    gsap.set(cards, {
      y: -500,
      opacity: 0,
      scale: 0.3,
      position: "absolute",
      left: "50%",
      xPercent: -50,
      zIndex: (i) => cards.length - i,
    });

    cardsTL = gsap.timeline({
      scrollTrigger: {
        trigger: ".Wrapper_Card",
        start: "top bottom",
        end: "bottom center",
        scrub: 1,
        markers: false
      }
    });

    cardsTL.to(cards, {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 1,
      stagger: 0.2,
      ease: "power2.out",
    })
      .to(cards, {
        x: (i) => (i - (cards.length - 1) / 2) * 320 - 180,
        xPercent: 0,
        duration: 1,
        stagger: 0.1,
        ease: "power2.out"
      })
      .to(cardInners, {
        rotateY: 180,
        duration: 1,
        stagger: 0.2,
        ease: "power2.inOut"
      })
      .from(".wrapper_role h1 span", {
        y: 100, opacity: 0, duration: 0.8,
        stagger: 0.15,
        ease: "power3.out"
      });
  }


  qnaTL = gsap.timeline({
    scrollTrigger: {
      trigger: ".qna",
      start: "top bottom-=100",
      end: "center center",
      markers: false,
      scrub: 1
    }
  });

  qnaTL.from(".wrapper-judul h1 span", {
    opacity: 0,
    scale: 1.5,
    filter: "blur(6px)",
    color: "#00ffff",
    stagger: { each: 0.06, from: "random" },
    ease: "expo.out",
    duration: 1.5
  })
    .fromTo(".qna-item", {
      opacity: 0, y: 80, rotateX: 45,
      transformOrigin: "top center", filter: "blur(4px)", scale: 0.9
    }, {
      opacity: 1, y: 0, rotateX: 0,
      filter: "blur(0px)", scale: 1,
      stagger: 0.2,
      ease: "back.out(1.7)",
      duration: 1
    });


  return () => {
    try { heroTL && heroTL.kill(); } catch (e) { }
    try { cardsTL && cardsTL.kill(); } catch (e) { }
    try { qnaTL && qnaTL.kill(); } catch (e) { }
    try {
      if (smootherInstance) {
        smootherInstance.kill();
        smootherInstance = null;
      }
    } catch (e) {
      console.warn('error killing smoother on desktop exit', e);
      smootherInstance = null;
    }
    ScrollTrigger.getAll().forEach(t => t.kill());
  };
});


mm.add("(max-width: 768px)", () => {

  createSmootherFor(0.55).catch(e => console.warn('createSmootherFor mobile err', e));


  ScrollTrigger.getAll().forEach(t => t.kill());


  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
  document.documentElement.style.touchAction = 'auto';
  document.documentElement.style.webkitOverflowScrolling = 'touch';


  const cards = gsap.utils.toArray(".card");
  cards.forEach(c => {

    c.style.position = '';
    c.style.left = '';
    c.style.top = '';
    c.style.zIndex = '';

  });


  try {
    ScrollTrigger.create({
      trigger: '.about',
      start: 'top 92%',
      onEnter: () => gsap.to('.about', { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }),
      onEnterBack: () => gsap.to('.about', { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }),
      onLeave: () => gsap.to('.about', { y: 40, opacity: 0, duration: 0.4, ease: 'power2.in' }),
      onLeaveBack: () => gsap.to('.about', { y: 40, opacity: 0, duration: 0.4, ease: 'power2.in' })
    });
  } catch (e) {

  }

  try {
    ScrollTrigger.create({
      trigger: '.about-content',
      start: 'top 92%',
      onEnter: () => gsap.to('.about-content p', { y: 0, opacity: 1, stagger: 0.08, duration: 0.45, ease: 'power2.out' }),
      onEnterBack: () => gsap.to('.about-content p', { y: 0, opacity: 1, stagger: 0.08, duration: 0.45, ease: 'power2.out' }),
      onLeave: () => gsap.to('.about-content p', { y: 15, opacity: 0, duration: 0.3, ease: 'power2.in' }),
      onLeaveBack: () => gsap.to('.about-content p', { y: 15, opacity: 0, duration: 0.3, ease: 'power2.in' })
    });
  } catch (e) { }


  const mobileCardTriggers = [];
  const cardEls = gsap.utils.toArray(".card");
  cardEls.forEach(card => {
    const inner = card.querySelector('.card-inner');
    if (!inner) return;


    gsap.set(inner, { rotateY: 0, transformOrigin: 'center center', overwrite: false });

    try {
      const t = ScrollTrigger.create({
        trigger: card,
        start: 'top 85%',
        end: 'bottom 40%',
        onEnter: () => gsap.to(inner, { duration: 0.55, rotateY: 180, ease: 'power2.out', overwrite: true }),
        onEnterBack: () => gsap.to(inner, { duration: 0.55, rotateY: 180, ease: 'power2.out', overwrite: true }),




        onLeaveBack: () => gsap.to(inner, { duration: 0.45, rotateY: 0, ease: 'power2.in', overwrite: true }),

      });
      mobileCardTriggers.push(t);
    } catch (e) {

    }
  });


  if (cards.length) {
    try {
      ScrollTrigger.create({
        trigger: ".Wrapper_Card",
        start: "top 95%",
        onEnter: () => gsap.to(cards, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power2.out" }),
        onLeaveBack: () => gsap.to(cards, { opacity: 0, y: 20, duration: 0.3, ease: "power2.in" })
      });
    } catch (e) { }
  }


  if (document.querySelector(".navbar")) {
    gsap.from(".navbar", { opacity: 0, y: -8, duration: 0.25 });
  }
  if (document.querySelector(".wrapperlogo h1")) {
    gsap.from(".wrapperlogo h1", { opacity: 0, y: 6, duration: 0.35, delay: 0.05 });
  }
  if (document.querySelector(".hero p")) {
    gsap.from(".hero p", { opacity: 0, y: 6, duration: 0.35, delay: 0.1 });
  }


  try { heroTL && heroTL.kill(); } catch (e) { }
  heroTL = gsap.timeline({
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "+=160",
      scrub: true,

    }
  });

  heroTL.to(".wrappercard img", {
    y: 120,
    opacity: 0,
    scale: 0.98,
    duration: 0.6,
    stagger: { each: 0.04, from: "center" }
  }, 0)
    .to(".hero p", {
      y: 16,
      opacity: 0,
      duration: 0.4
    }, 0);


  return () => {
    try { heroTL && heroTL.kill(); } catch (e) { }

    ScrollTrigger.getAll().forEach(t => t.kill());

    try {
      if (smootherInstance) {
        smootherInstance.kill();
        smootherInstance = null;
      }
    } catch (e) {
      console.warn('error killing smoother on mobile exit', e);
      smootherInstance = null;
    }
  };
});



document.querySelectorAll(".autoBlur").forEach((el) => {

  try {
    ScrollTrigger.create({
      trigger: el,
      start: "top 50%",
      end: "bottom 50%",
      onEnter: () => setActive(el),
      onEnterBack: () => setActive(el),
      onLeave: () => unsetActive(el),
      onLeaveBack: () => unsetActive(el)
    });
  } catch (e) {

  }
});

function setActive(activeEl) {
  document.querySelectorAll(".autoBlur").forEach(el => el.classList.remove("active"));
  activeEl.classList.add("active");
}
function unsetActive(el) {
  el.classList.remove("active");
}

const binaryContainer = document.getElementById('binaryContainer');
const binary = binaryContainer ? document.getElementById('binaryText') : null;
const overlay = binaryContainer ? binaryContainer.querySelector('.overlay') : null;
const rightList = binaryContainer ? binaryContainer.querySelector('.list') : null;
let interval;

function generateBinaryFull() {
  if (!binaryContainer) return '';
  const height = binaryContainer.clientHeight;
  const width = binaryContainer.clientWidth;
  const lineHeight = 13;
  const charWidth = 6;
  const numRows = Math.max(3, Math.floor(height / lineHeight));
  const numCols = Math.max(10, Math.floor(width / charWidth));

  let output = '';
  for (let i = 0; i < numRows; i++) {
    let line = '';
    for (let j = 0; j < numCols; j++) {
      line += Math.random() < 0.5 ? '0' : '1';
    }
    output += line + '\n';
  }
  return output;
}

if (binaryContainer) {
  binaryContainer.addEventListener('mouseenter', () => {
    if (!binary) return;
    gsap.to([overlay, binary, rightList], { opacity: 1, duration: 0.5 });
    interval = setInterval(() => {
      if (binary) binary.textContent = generateBinaryFull();
    }, 120);
  });

  binaryContainer.addEventListener('mouseleave', () => {
    gsap.to([overlay, binary, rightList], { opacity: 0, duration: 0.5 });
    clearInterval(interval);
  });
}


const middle = document.getElementById('middleContainer');
const zigzag = document.getElementById('zigzagGrid');
const chartBoxes = zigzag ? zigzag.querySelectorAll('.chart-box') : [];
const middleList = middle ? middle.querySelector('.list') : null;

if (middle) {
  middle.addEventListener('mouseenter', () => {
    gsap.to([zigzag, middleList], { opacity: 1, duration: 0.5 });
    const distance = 60;

    [0, 1].forEach(i => {
      const angle = 320 * Math.PI / 180;
      const box = chartBoxes[i];
      if (!box) return;
      gsap.fromTo(box, {
        opacity: 0,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance
      }, {
        opacity: 1,
        x: 0, y: 0, duration: 0.6, ease: "power3.out"
      });
    });

    [2, 3].forEach(i => {
      const angle = 140 * Math.PI / 180;
      const box = chartBoxes[i];
      if (!box) return;
      gsap.fromTo(box, {
        opacity: 0,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance
      }, {
        opacity: 1,
        x: 0, y: 0, duration: 0.6, ease: "power3.out"
      });
    });
  });

  middle.addEventListener('mouseleave', () => {
    gsap.to([zigzag, middleList], { opacity: 0, duration: 0.3 });
    chartBoxes.forEach(box => gsap.to(box, {
      opacity: 0, scale: 0.9, duration: 0.3, ease: "power2.in"
    }));
  });
}

const leftContainer = document.getElementById('leftContainer');
const floatImages = leftContainer ? leftContainer.querySelectorAll('.image-float img') : [];
const leftList = leftContainer ? leftContainer.querySelector('.list') : null;
let imageFloatTween;

if (leftContainer) {
  leftContainer.addEventListener('mouseenter', () => {
    imageFloatTween?.kill();
    gsap.to(leftList, { opacity: 1, duration: 0.5 });
    imageFloatTween = gsap.to(floatImages, {
      opacity: 1,
      y: 0,
      x: (i) => (i === 0 || i === 2) ? 50 : -50,
      duration: 0.6,
      stagger: 0.25,
      ease: "power2.out"
    });
  });

  leftContainer.addEventListener('mouseleave', () => {
    imageFloatTween?.kill();
    gsap.to(leftList, { opacity: 0, duration: 0.3 });
    gsap.to(floatImages, {
      opacity: 0,
      y: 30,
      x: 0,
      duration: 0.3,
      ease: "power2.in"
    });
  });
}


(function () {
  const onlyOneOpen = true;

  function isTouchDevice() {
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const items = Array.from(document.querySelectorAll('.qna-item'));
    if (!items.length) return;

    if (isTouchDevice()) document.body.classList.add('has-touch');

    items.forEach(item => {
      const answer = item.querySelector('.answer');
      const toggleArea = item.querySelector('.question-row') || item.querySelector('.question') || item;
      if (!answer || !toggleArea) return;

      toggleArea.setAttribute('tabindex', '0');
      toggleArea.setAttribute('role', 'button');
      toggleArea.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');

      if (item.classList.contains('active')) {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      } else {
        answer.style.maxHeight = null;
      }

      function openItem() {
        item.classList.add('active');
        answer.style.display = 'block';

        answer.style.maxHeight = answer.scrollHeight + 'px';
        toggleArea.setAttribute('aria-expanded', 'true');
      }

      function closeItem() {

        answer.style.maxHeight = '0px';
        item.classList.remove('active');
        toggleArea.setAttribute('aria-expanded', 'false');
        setTimeout(() => {
          if (!item.classList.contains('active')) {
            answer.style.maxHeight = null;
          }
        }, 420);
      }

      function toggleHandler(e) {

        e.preventDefault && e.preventDefault();

        const isOpen = item.classList.contains('active');

        if (onlyOneOpen) {
          items.forEach(it => {
            if (it !== item) {
              const a = it.querySelector('.answer');
              if (a) {
                it.classList.remove('active');
                a.style.maxHeight = '0px';
                setTimeout(() => {
                  if (!it.classList.contains('active')) a.style.maxHeight = null;
                }, 420);
                const ta = it.querySelector('.question-row') || it.querySelector('.question') || it;
                if (ta) ta.setAttribute('aria-expanded', 'false');
              }
            }
          });
        }

        if (isOpen) closeItem();
        else openItem();


        setTimeout(() => {
          try {
            const rect = item.getBoundingClientRect();
            const topSafe = 16;
            const bottomSafe = (window.innerHeight || document.documentElement.clientHeight) - 16;
            if (rect.top < topSafe || rect.bottom > bottomSafe) {
              item.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          } catch (err) { }
        }, 260);
      }

      function keyHandler(ev) {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
          ev.preventDefault();
          toggleHandler(ev);
        }
      }

      toggleArea.addEventListener('click', toggleHandler, { passive: false });
      toggleArea.addEventListener('keydown', keyHandler);
    });


    let resizeTimeout;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        items.forEach(it => {
          const ans = it.querySelector('.answer');
          if (!ans) return;
          if (it.classList.contains('active')) {
            ans.style.maxHeight = ans.scrollHeight + 'px';
          } else {
            ans.style.maxHeight = null;
          }
        });
      }, 120);
    });
  });
})();


