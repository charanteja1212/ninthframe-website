import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const CFG = Object.assign({ whatsapp: '', email: 'ninthframe.official@gmail.com' }, window.NF_CONFIG || {});
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'expo.out';

/* ---------- Contact: WhatsApp when a number is set, otherwise email ---------- */
function setupContact() {
  const wa = (CFG.whatsapp || '').replace(/\D/g, '');
  const text = encodeURIComponent('Hi Ninth Frame! I want an ad for my business.');
  const href = wa ? `https://wa.me/${wa}?text=${text}` : `mailto:${CFG.email}?subject=${encodeURIComponent('New ad project')}`;
  $$('[data-contact]').forEach((a) => { a.href = href; if (wa) { a.target = '_blank'; a.rel = 'noopener'; } });
  if (wa) {
    $$('.cta-wa-label').forEach((s) => (s.textContent = 'Chat on WhatsApp'));
    const f = $('.wa-float'); f.href = href; f.hidden = false;
  }
}

/* ---------- Text splitting ---------- */
function wrapLines(el) {
  const inner = document.createElement('span');
  inner.className = 'line-inner';
  while (el.firstChild) inner.appendChild(el.firstChild);
  el.appendChild(inner);
}
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p;
          w.appendChild(wi); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
}

/* ---------- Smooth scroll ---------- */
let lenis = null;
function setupScroll() {
  if (reduce) return;
  lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
function goTo(hash) {
  const el = hash === '#top' ? 0 : $(hash);
  if (el === null) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  else if (el === 0) scrollTo({ top: 0 }); else el.scrollIntoView();
}

/* ---------- Nav ---------- */
let menuOpen = false;
function setupNav() {
  const nav = $('.nav');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => {
      const y = s.scroll();
      nav.classList.toggle('is-scrolled', y > 24);
      if (!menuOpen) nav.classList.toggle('is-hidden', y > last && y > 480);
      last = y;
    },
  });
  // active link
  const links = $$('.nav-links a');
  ['#work', '#services', '#process', '#contact'].forEach((id) => {
    ScrollTrigger.create({ trigger: id, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => {
      links.forEach((l) => l.classList.toggle('is-active', s.isActive && l.getAttribute('href') === id));
    } });
  });

  const btn = $('.menu-btn'), menu = $('.menu'), txt = $('.menu-txt');
  const items = $$('.menu-links span'), smalls = $$('.menu-links small');
  const open = () => {
    menuOpen = true; root.classList.add('menu-open'); btn.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false'); txt.textContent = 'Close';
    lenis && lenis.stop();
    gsap.set(menu, { visibility: 'visible' });
    gsap.timeline()
      .to(menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.inOut' })
      .fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.06, ease: EASE }, '-=0.35')
      .fromTo(smalls, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.06 }, '<')
      .fromTo('.menu-foot', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, '<0.2');
  };
  const close = (cb) => {
    menuOpen = false; btn.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); txt.textContent = 'Menu';
    gsap.timeline({ onComplete: () => { root.classList.remove('menu-open'); gsap.set(menu, { visibility: 'hidden' }); lenis && lenis.start(); cb && cb(); } })
      .to(items, { yPercent: -110, duration: 0.45, stagger: 0.03, ease: 'power3.in' })
      .to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut' }, '-=0.15');
  };
  btn.addEventListener('click', () => (menuOpen ? close() : open()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) close(); });
  $$('[data-link]').forEach((a) => a.addEventListener('click', (e) => {
    const h = a.getAttribute('href');
    if (!h || !h.startsWith('#')) return;
    e.preventDefault();
    if (menuOpen) close(() => goTo(h)); else goTo(h);
  }));
}

/* ---------- Background colour per section ---------- */
function setupBackgrounds() {
  const map = [['.hero', '#F7F7F4'], ['.about', '#F7F7F4'], ['.work', '#FFFFFF'], ['.services', '#F7F7F4'], ['.process', '#FFFFFF'], ['.band', '#FFFFFF'], ['.why', '#F7F7F4'], ['.cta', '#FFFFFF']];
  map.forEach(([sel, col]) => ScrollTrigger.create({
    trigger: sel, start: 'top 55%', end: 'bottom 55%',
    onEnter: () => (document.body.style.backgroundColor = col),
    onEnterBack: () => (document.body.style.backgroundColor = col),
  }));
}

/* ---------- Film player ---------- */
function setupPlayer() {
  const player = $('.player'), pv = $('video', player), bg = $('.player-bg', player), bar = $('.player-bar', player);
  let lastFocus = null;
  const open = (film) => {
    lastFocus = document.activeElement;
    $('b', player).innerHTML = film.dataset.title;
    $('small', player).textContent = film.dataset.meta;
    pv.src = film.dataset.video; pv.currentTime = 0;
    player.classList.add('is-open'); player.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
    const d = reduce ? 0.01 : 1;
    gsap.timeline()
      .to(bg, { opacity: 1, duration: 0.6 * d, ease: 'power2.out' })
      .fromTo(pv, { opacity: 0, scale: 0.94, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1 * d, ease: EASE }, 0.15 * d)
      .fromTo(bar, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.6 * d }, 0.3 * d);
    pv.play().catch(() => {});
    $('.player-close').focus({ preventScroll: true });
  };
  const close = () => {
    if (!player.classList.contains('is-open')) return;
    pv.pause();
    const d = reduce ? 0.01 : 1;
    gsap.timeline({ onComplete: () => { player.classList.remove('is-open'); player.setAttribute('aria-hidden', 'true'); pv.removeAttribute('src'); pv.load(); lenis && lenis.start(); lastFocus && lastFocus.focus({ preventScroll: true }); } })
      .to([pv, bar], { opacity: 0, y: 16, duration: 0.4 * d, ease: 'power2.in' })
      .to(bg, { opacity: 0, duration: 0.5 * d }, '-=0.15');
  };
  $('.player-close').addEventListener('click', close);
  bg.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  return open;
}

/* ---------- Portfolio ---------- */
function setupFilms(openPlayer) {
  $$('.film').forEach((film) => {
    const media = $('.film-media', film), v = $('video', film), pill = $('.film-pill', film);
    media.addEventListener('click', () => openPlayer(film));
    if (!fine) return;
    const xTo = gsap.quickTo(pill, 'left', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(pill, 'top', { duration: 0.5, ease: 'power3' });
    media.addEventListener('pointerenter', (e) => {
      const r = media.getBoundingClientRect();
      gsap.set(pill, { left: e.clientX - r.left, top: e.clientY - r.top });
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => film.classList.add('is-playing')).catch(() => {});
    });
    media.addEventListener('pointermove', (e) => { const r = media.getBoundingClientRect(); xTo(e.clientX - r.left); yTo(e.clientY - r.top); });
    media.addEventListener('pointerleave', () => { v.pause(); film.classList.remove('is-playing'); });
  });
  $$('[data-open-film]').forEach((b) => b.addEventListener('click', () => {
    const film = $(`.film[data-film="${b.dataset.openFilm}"]`); if (film) openPlayer(film);
  }));
}

/* ---------- Language band ---------- */
function setupBand() {
  const inner = $('.band-inner');
  const html = inner.innerHTML; inner.innerHTML = html + html + html;
  let x = 0;
  gsap.ticker.add(() => {
    const w = inner.scrollWidth / 3;
    const v = lenis ? Math.abs(lenis.velocity) : 0;
    x -= (reduce ? 0 : 0.45) + Math.min(v * 0.12, 6);
    if (x <= -w) x += w;
    inner.style.transform = `translate3d(${x}px,0,0)`;
  });
}

/* ---------- Subtle magnetic buttons ---------- */
function setupMagnetic() {
  if (!fine || reduce) return;
  $$('.btn, .reel-play').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.14); yTo((e.clientY - r.top - r.height / 2) * 0.22); });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------- Scroll reveals ---------- */
function setupReveals() {
  const once = (trigger, start = 'top 86%') => ({ trigger, start, once: true });

  // words rising (section headings)
  $$('[data-reveal-words]').forEach((el) => gsap.from($$('.wi', el), { yPercent: 110, duration: 1.2, stagger: 0.035, ease: EASE, scrollTrigger: once(el) }));
  // lines rising (outside hero)
  $$('[data-reveal]').forEach((el) => { if (!el.closest('.hero')) gsap.from($('.line-inner', el), { yPercent: 105, duration: 1.3, ease: EASE, scrollTrigger: once(el, 'top 90%') }); });
  // fades
  $$('[data-fade]').forEach((el) => { if (!el.closest('.hero')) gsap.from(el, { y: 28, opacity: 0, duration: 1.1, ease: EASE, scrollTrigger: once(el, 'top 90%') }); });
  // labels
  $$('.label').forEach((el) => { if (!el.closest('.footer')) gsap.from(el, { opacity: 0, y: 10, duration: 0.9, ease: EASE, scrollTrigger: once(el, 'top 92%') }); });

  // About: words light up while reading
  gsap.to($$('.about-text .wi'), { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '.about-text', start: 'top 80%', end: 'bottom 50%', scrub: 0.6 } });
  gsap.from('.langs li', { y: 24, opacity: 0, duration: 1, stagger: 0.08, ease: EASE, scrollTrigger: once('.langs', 'top 90%') });

  // Hero reel parallax
  gsap.fromTo('.hero-video', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.hero-reel', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Portfolio: clip reveal + gentle parallax inside
  $$('.film').forEach((film) => {
    const media = $('.film-media', film), inner = $('.film-inner', film), info = $('.film-info, .feature-info', film);
    gsap.fromTo(media, { clipPath: 'inset(16% 0% 0% 0% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: once(film, 'top 88%') });
    gsap.from(inner, { scale: 1.18, duration: 1.8, ease: EASE, scrollTrigger: once(film, 'top 88%') });
    gsap.fromTo(inner, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: film, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(info.children, { y: 18, opacity: 0, duration: 1, stagger: 0.06, ease: EASE, scrollTrigger: once(info, 'top 95%') });
  });

  // Services rows
  $$('.svc').forEach((row) => gsap.from(row.children, { y: 30, opacity: 0, duration: 1.1, stagger: 0.06, ease: EASE, scrollTrigger: once(row, 'top 90%') }));

  // Process timeline
  const steps = $$('.step');
  gsap.to('.steps-line i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 55%', scrub: 0.6,
    onUpdate: (s) => steps.forEach((st, i) => st.classList.toggle('is-on', s.progress >= i / steps.length + 0.02)) } });
  gsap.from(steps, { y: 36, opacity: 0, duration: 1.1, stagger: 0.1, ease: EASE, scrollTrigger: once('.steps', 'top 85%') });
  ScrollTrigger.matchMedia({ '(max-width: 1100px)': () => { steps.forEach((st) => ScrollTrigger.create({ trigger: st, start: 'top 70%', onEnter: () => st.classList.add('is-on') })); } });

  // Why columns
  gsap.from('.why-col', { y: 50, opacity: 0, duration: 1.2, stagger: 0.12, ease: EASE, scrollTrigger: once('.why-cols', 'top 85%') });

  // CTA mark
  gsap.from('.cm-n', { rotate: -180, scale: 0.4, opacity: 0, duration: 1.4, ease: EASE, scrollTrigger: once('.cta-mark', 'top 90%') });
  gsap.from('.cm-b', { scale: 1.5, opacity: 0, duration: 1.2, ease: EASE, scrollTrigger: once('.cta-mark', 'top 90%') });

  // Footer wordmark
  gsap.from('.footer-word > *', { yPercent: 100, opacity: 0, duration: 1.3, stagger: 0.08, ease: EASE, scrollTrigger: once('.footer-word', 'top 96%') });
}

/* ---------- Intro ---------- */
function intro() {
  const tl = gsap.timeline({ defaults: { ease: EASE }, onStart: () => root.classList.remove('is-intro') });
  tl.fromTo('.nav', { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 1 }, 0)
    .fromTo('.hero-top', { opacity: 0 }, { opacity: 1, duration: 1 }, 0.1)
    .set(['.hero-title', '.hero-reel'], { opacity: 1 }, 0)
    .fromTo('.hero [data-reveal] .line-inner', { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.5, stagger: 0.12 }, 0.15)
    .fromTo('.hero [data-fade]', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.55)
    .fromTo('.hero-reel', { clipPath: 'inset(14% 8% 0% 8% round 14px)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', y: 0, duration: 1.8, ease: 'expo.inOut' }, 0.35)
    .fromTo('.hero-video', { scale: 1.2 }, { scale: 1, duration: 2.2 }, 0.35);
  if (reduce) tl.progress(1);
}

/* ---------- Boot ---------- */
function boot() {
  setupContact();
  $$('[data-reveal]').forEach(wrapLines);
  $$('[data-reveal-words], [data-words]').forEach(splitWords);
  setupScroll();
  setupNav();
  setupBackgrounds();
  const openPlayer = setupPlayer();
  setupFilms(openPlayer);
  setupBand();
  setupMagnetic();
  setupReveals();
  const v = $('.hero-video'); v && v.play().catch(() => {});
  const go = () => { intro(); ScrollTrigger.refresh(); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(go);
  addEventListener('load', () => ScrollTrigger.refresh());
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
