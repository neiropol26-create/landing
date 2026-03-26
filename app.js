/* ═══════════════════════════════════════════════════════════════
   PREMIUM PRESENTATION — APP.JS
   Scroll animations · Parallax · Navigation dots · Progress bar
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ── Config ─────────────────────────────────────────────────── */
const SECTIONS = [
  { id: 's1', label: 'Введение' },
  { id: 's2', label: 'Аудитория' },
  { id: 's3', label: 'Защита' },
  { id: 's4', label: 'Атака' },
  { id: 's5', label: 'Сложности' },
  { id: 's6', label: 'Ценность' },
  { id: 's7', label: 'Контакт' },
];

/* ── State ──────────────────────────────────────────────────── */
let currentSection = 0;
let ticking = false;

/* ── DOM refs ───────────────────────────────────────────────── */
const progressBar = document.getElementById('progressBar');
const navDotsContainer = document.getElementById('navDots');
const sections = SECTIONS.map(s => document.getElementById(s.id));
const revealEls = document.querySelectorAll('.reveal-up');
const bgImages = document.querySelectorAll('.section__bg-img');

/* ── Build nav dots ─────────────────────────────────────────── */
const dots = SECTIONS.map((s, i) => {
  const dot = document.createElement('button');
  dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', s.label);
  dot.setAttribute('data-label', s.label);
  dot.addEventListener('click', () => scrollToSection(i));
  navDotsContainer.appendChild(dot);
  return dot;
});

/* ── Scroll to section ──────────────────────────────────────── */
function scrollToSection(index) {
  const el = sections[index];
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

window.scrollToSection = scrollToSection;

/* ── Update progress bar ────────────────────────────────────── */
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + '%';
}

/* ── Update active nav dot ──────────────────────────────────── */
function updateNavDots() {
  const scrollMid = window.scrollY + window.innerHeight * 0.5;
  let active = 0;
  sections.forEach((sec, i) => {
    if (!sec) return;
    const top = sec.offsetTop;
    const bottom = top + sec.offsetHeight;
    if (scrollMid >= top && scrollMid < bottom) active = i;
  });
  if (active !== currentSection) {
    dots[currentSection]?.classList.remove('active');
    dots[active]?.classList.add('active');
    currentSection = active;
  }
}

/* ── Reveal on scroll ───────────────────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach(el => revealObserver.observe(el));

/* ── Parallax ───────────────────────────────────────────────── */
function applyParallax() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  sections.forEach((sec, i) => {
    if (!sec) return;
    const img = bgImages[i];
    if (!img) return;

    const rect = sec.getBoundingClientRect();
    const vh = window.innerHeight;

    // Only process visible sections
    if (rect.bottom < 0 || rect.top > vh) return;

    const progress = -rect.top / (rect.height + vh);
    const shift = progress * 60; // px shift range
    img.style.transform = `translateY(${shift}px) scale(1.12)`;
  });
}

/* ── Main scroll handler ────────────────────────────────────── */
function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateProgress();
      updateNavDots();
      applyParallax();
      ticking = false;
    });
    ticking = true;
  }
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ── Init on load ───────────────────────────────────────────── */
function init() {
  updateProgress();
  updateNavDots();
  applyParallax();

  // Trigger reveal for elements already in view
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('visible');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

/* ── Touch / swipe hint (mobile) ────────────────────────────── */
(function addTouchHint() {
  const hero = document.getElementById('s1');
  if (!hero) return;
  const hint = document.createElement('div');
  hint.style.cssText = `
    position: absolute;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    font-family: 'Inter', sans-serif;
    font-size: 9px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(201,168,76,0.4);
    pointer-events: none;
    z-index: 2;
    white-space: nowrap;
  `;
  hint.textContent = 'Прокрутите вниз';
  hero.appendChild(hint);

  // Fade out after first scroll
  window.addEventListener('scroll', function fadeHint() {
    hint.style.opacity = '0';
    hint.style.transition = 'opacity 0.5s';
    window.removeEventListener('scroll', fadeHint);
  }, { passive: true, once: true });
})();

/* ── Cursor glow (desktop only) ─────────────────────────────── */
(function cursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%);
    pointer-events: none;
    z-index: 9998;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s;
    opacity: 0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0;
  let glowX = 0, glowY = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  function animateGlow() {
    glowX += (mx - glowX) * 0.08;
    glowY += (my - glowY) * 0.08;
    glow.style.left = glowX + 'px';
    glow.style.top = glowY + 'px';
    requestAnimationFrame(animateGlow);
  }
  animateGlow();
})();
