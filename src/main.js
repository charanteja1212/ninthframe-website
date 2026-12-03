import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CFG = Object.assign({ whatsapp: '', email: 'ninthframe.official@gmail.com' }, window.NF_CONFIG || {});
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const isDesktop = () => innerWidth >= 900;
const root = document.documentElement;

/* ---------------- Contact links (WhatsApp if a number is set, otherwise email) ---------------- */
function setupContact() {
  const wa = (CFG.whatsapp || '').replace(/\D/g, '');
  const text = encodeURIComponent("Hi Ninth Frame! I want an ad for my business.");
  const href = wa ? `https://wa.me/${wa}?text=${text}` : `mailto:${CFG.email}?subject=${encodeURIComponent('New ad project')}`;
  $$('[data-contact]').forEach((a) => {
    a.href = href;
    if (wa) { a.target = '_blank'; a.rel = 'noopener'; }
  });
  if (wa) {
    $$('.cta-wa-label').forEach((s) => (s.textContent = 'Chat on WhatsApp'));
    const f = $('.wa-float');
    f.href = href; f.hidden = false;
  }
}

/* ---------------- Split text ---------------- */
function splitText(el) {
  const mode = el.dataset.split;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi';
          if (mode === 'chars') {
            [...p].forEach((ch) => { const c = document.createElement('span'); c.className = 'c'; c.textContent = ch; wi.appendChild(c); });
          } else wi.textContent = p;
          w.appendChild(wi); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
}

/* ---------------- Timecode ---------------- */
function startTimecode() {
  const els = $$('.timecode');
  const fc = $('.frame-count');
  const t0 = performance.now();
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const ms = performance.now() - t0;
    const f = Math.floor(ms / (1000 / 24));
    const s = Math.floor(ms / 1000);
    const tc = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`;
    els.forEach((e) => (e.textContent = tc));
    if (fc) fc.textContent = String(9 + f).padStart(4, '0');
    requestAnimationFrame(tick);
  };
  tick();
}

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
function setupScroll() {
  if (reduce) return;
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToTarget = (target, immediate = false) => {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { immediate, force: true, lock: true });
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
};

/* ---------------- Cursor ---------------- */
function setupCursor() {
  if (!finePointer) return;
  root.classList.add('has-cursor');
  const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
  const pos = { x: innerWidth / 2, y: innerHeight / 2 }, rp = { ...pos };
  addEventListener('pointermove', (e) => { pos.x = e.clientX; pos.y = e.clientY; }, { passive: true });
  gsap.ticker.add(() => {
    rp.x += (pos.x - rp.x) * 0.18; rp.y += (pos.y - rp.y) * 0.18;
    dot.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
    ring.style.transform = `translate3d(${rp.x}px,${rp.y}px,0)`;
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    const h = e.target.closest('a,button,.svc');
    if (t) { label.textContent = t.dataset.cursor; cur.classList.add('is-label'); cur.classList.remove('is-hover'); }
    else { cur.classList.remove('is-label'); cur.classList.toggle('is-hover', !!h); }
    cur.classList.toggle('on-light', !!e.target.closest('.services,.why'));
  });
  document.addEventListener('pointerleave', () => gsap.to(cur, { opacity: 0, duration: 0.2 }));
  document.addEventListener('pointerenter', () => gsap.to(cur, { opacity: 1, duration: 0.2 }));
}

/* ---------------- Magnetic ---------------- */
function setupMagnetic() {
  if (!finePointer || reduce) return;
  $$('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.38);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------------- Page transition (wipe) ---------------- */
let wiping = false;
function wipeTo(target) {
  if (wiping) return;
  if (reduce) { scrollToTarget(target, true); return; }
  wiping = true;
  const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' }, onComplete: () => { wiping = false; gsap.set(['.wipe-red', '.wipe-ink'], { yPercent: 100 }); } });
  tl.set('.wipe', { pointerEvents: 'auto' })
    .to('.wipe-red', { yPercent: 0, duration: 0.7 })
    .to('.wipe-ink', { yPercent: 0, duration: 0.7 }, '-=0.55')
    .fromTo('.wipe-mark', { scale: 0.4, rotate: -90, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.2')
    .add(() => { scrollToTarget(target, true); ScrollTrigger.update(); })
    .to('.wipe-mark', { scale: 0.6, opacity: 0, duration: 0.3, ease: 'power2.in' }, '+=0.1')
    .to('.wipe-ink', { yPercent: -100, duration: 0.8 })
    .to('.wipe-red', { yPercent: -100, duration: 0.8 }, '-=0.68')
    .set('.wipe', { pointerEvents: 'none' });
}

/* ---------------- Menu ---------------- */
let menuOpen = false;
function setupMenu() {
  const btn = $('.menu-btn'), menu = $('.menu'), txt = $('.menu-txt');
  const links = $$('.ml-txt'), nums = $$('.ml-num');
  gsap.set(links, { yPercent: 110 });
  const open = () => {
    menuOpen = true; root.classList.add('menu-open'); btn.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false'); txt.textContent = 'Close';
    lenis && lenis.stop();
    gsap.timeline()
      .to('.menu-bg', { clipPath: 'circle(150% at calc(100% - 70px) 40px)', duration: 1, ease: 'expo.inOut' })
      .to(links, { yPercent: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' }, '-=0.45')
      .from(nums, { opacity: 0, duration: 0.4, stagger: 0.07 }, '<')
      .from('.menu-side > *', { opacity: 0, y: 14, duration: 0.5, stagger: 0.04 }, '<0.1');
  };
  const close = (cb) => {
    menuOpen = false; btn.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); txt.textContent = 'Menu';
    gsap.timeline({ onComplete: () => { root.classList.remove('menu-open'); lenis && lenis.start(); cb && cb(); } })
      .to(links, { yPercent: -110, duration: 0.5, stagger: 0.04, ease: 'power3.in' })
      .to('.menu-bg', { clipPath: 'circle(0% at calc(100% - 70px) 40px)', duration: 0.8, ease: 'expo.inOut' }, '-=0.2')
      .set(links, { yPercent: 110 });
  };
  btn.addEventListener('click', () => (menuOpen ? close() : open()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) close(); });
  $$('[data-link]').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    if (menuOpen) close(() => wipeTo(href)); else wipeTo(href);
  }));
}

/* ---------------- Nav hide on scroll ---------------- */
function setupNav() {
  const nav = $('.nav');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 40);
      if (!menuOpen) nav.classList.toggle('is-hidden', y > last && y > 300);
      last = y;
    },
  });
}

/* ---------------- Film player ---------------- */
function setupFilms() {
  const player = $('.player'), pv = $('video', player);
  let fromRect = null;
  const rectClip = (r) => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 6px)`;
  const openFilm = (film) => {
    const media = $('.film-media', film);
    fromRect = media.getBoundingClientRect();
    $('b', player).innerHTML = film.dataset.title;
    $('small', player).textContent = film.dataset.meta;
    pv.src = film.dataset.video; pv.currentTime = 0;
    player.classList.add('is-open'); player.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
    pv.play().catch(() => {});
    gsap.fromTo(player, { clipPath: rectClip(fromRect) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: reduce ? 0.01 : 1, ease: 'expo.inOut' });
    gsap.from('.player-bar', { opacity: 0, y: -12, duration: 0.5, delay: reduce ? 0 : 0.6 });
    $('.player-close').focus({ preventScroll: true });
  };
  const closeFilm = () => {
    if (!player.classList.contains('is-open')) return;
    pv.pause();
    const r = fromRect || { top: innerHeight / 2, bottom: innerHeight / 2, left: innerWidth / 2, right: innerWidth / 2 };
    gsap.to(player, { clipPath: rectClip(r), duration: reduce ? 0.01 : 0.8, ease: 'expo.inOut', onComplete: () => {
      player.classList.remove('is-open'); player.setAttribute('aria-hidden', 'true'); pv.removeAttribute('src'); pv.load(); lenis && lenis.start();
    } });
  };
  $('.player-close').addEventListener('click', closeFilm);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFilm(); });

  $$('.film').forEach((film) => {
    const media = $('.film-media', film), v = $('video', film);
    media.addEventListener('click', () => openFilm(film));
    if (!finePointer) return;
    film.addEventListener('pointerenter', () => {
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => film.classList.add('is-playing')).catch(() => {});
    });
    film.addEventListener('pointerleave', () => { v.pause(); film.classList.remove('is-playing'); });
    // tilt
    if (!reduce) {
      const rx = gsap.quickTo(media, 'rotationY', { duration: 0.8, ease: 'power3' });
      const ry = gsap.quickTo(media, 'rotationX', { duration: 0.8, ease: 'power3' });
      gsap.set(media, { transformPerspective: 900 });
      media.addEventListener('pointermove', (e) => {
        const r = media.getBoundingClientRect();
        rx(((e.clientX - r.left) / r.width - 0.5) * 10);
        ry(-((e.clientY - r.top) / r.height - 0.5) * 10);
      });
      media.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  });
}

/* ---------------- Services hover preview ---------------- */
function setupServices() {
  if (!finePointer) return;
  const prev = $('.svc-preview'), img = $('img', prev);
  const xTo = gsap.quickTo(prev, 'x', { duration: 0.6, ease: 'power3' });
  const yTo = gsap.quickTo(prev, 'y', { duration: 0.6, ease: 'power3' });
  const list = $('.svc-list');
  list.addEventListener('pointermove', (e) => { xTo(e.clientX + 30); yTo(e.clientY - 170); });
  $$('.svc').forEach((row) => row.addEventListener('pointerenter', () => {
    img.src = row.dataset.img;
    gsap.to(prev, { autoAlpha: 1, scale: 1, rotate: gsap.utils.random(-6, 6), duration: 0.5, ease: 'expo.out' });
  }));
  list.addEventListener('pointerleave', () => gsap.to(prev, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: 'power3.in' }));
}

/* ---------------- Marquee (scroll-velocity driven) ---------------- */
function setupMarquee() {
  $$('.mq-row').forEach((row, i) => {
    const inner = $('.mq-inner', row);
    // duplicate content to fill width
    const html = inner.innerHTML; inner.innerHTML = html + html + html;
    let x = 0, dir = i % 2 ? 1 : -1;
    const base = reduce ? 0 : 0.6;
    gsap.ticker.add(() => {
      const w = inner.scrollWidth / 3;
      const v = lenis ? lenis.velocity : 0;
      if (Math.abs(v) > 0.5) dir = Math.sign(v) * (i % 2 ? 1 : -1);
      x += (base + Math.min(Math.abs(v) * 0.35, 18)) * dir;
      if (x <= -w) x += w; if (x > 0) x -= w;
      inner.style.transform = `translate3d(${x}px,0,0) skewX(${gsap.utils.clamp(-8, 8, -v * 0.25)}deg)`;
    });
  });
}

/* ---------------- Scroll animations ---------------- */
function setupScrollAnimations(three) {
  const mm = gsap.matchMedia();

  // Manifesto words light up
  const mWords = $$('.manifesto-text .wi');
  gsap.to(mWords, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.manifesto-text', start: 'top 78%', end: 'bottom 45%', scrub: true } });
  gsap.from('.manifesto-langs span', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.manifesto-langs', start: 'top 90%' } });

  // Section titles rise
  $$('.work-title, .svc-title, .process-title, .why-title').forEach((t) => {
    gsap.from($$('.wi', t), { yPercent: 110, duration: 1.1, stagger: 0.04, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
  });
  $$('.label').forEach((l) => gsap.from(l, { opacity: 0, x: -16, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 92%' } }));

  // Services rows
  $$('.svc').forEach((row) => gsap.from(row.children, { y: 40, opacity: 0, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 90%' } }));
  // Why rows
  $$('.why-row').forEach((row) => gsap.from(row, { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 90%' } }));

  // CTA
  gsap.from('.cta-title .c', { yPercent: 115, duration: 1.2, stagger: 0.03, ease: 'expo.out', scrollTrigger: { trigger: '.cta-title', start: 'top 85%' } });
  gsap.from(['.cta-kicker', '.cta-copy', '.cta-actions'], { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.cta-inner', start: 'top 75%' } });

  // Footer word
  gsap.from('.footer-word > *', { yPercent: 100, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.footer-word', start: 'top 95%' } });

  // Hero parallax out
  gsap.to('.hero-content', { yPercent: -18, opacity: 0.0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.vf', { scale: 1.08, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

  mm.add('(min-width: 900px)', () => {
    // Work horizontal scroll
    const track = $('.work-track');
    const dist = () => track.scrollWidth - innerWidth;
    const hTween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.work', start: 'top top', end: () => '+=' + dist() * 1.1, pin: '.work-pin', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    const now = $('.wp-now');
    gsap.to('.wp-bar i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top top', end: () => '+=' + dist() * 1.1, scrub: true, onUpdate: (s) => { now.textContent = String(Math.min(4, 1 + Math.floor(s.progress * 4))).padStart(2, '0'); } } });
    $$('.film').forEach((f) => {
      gsap.fromTo($$('.film-media img, .film-media video', f), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(f, { opacity: 0.2, scale: 0.92, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: hTween, start: 'left 95%', end: 'left 55%', scrub: true } });
    });

    // Process film strip
    const strip = $('.strip');
    const sDist = () => strip.scrollWidth - innerWidth * 0.85;
    const frames = $$('.frame');
    gsap.fromTo(strip, { x: () => innerWidth * 0.25 }, { x: () => -sDist(), ease: 'none', scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + innerHeight * 2, pin: '.process-pin', scrub: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { const idx = Math.min(frames.length - 1, Math.floor(s.progress * frames.length)); frames.forEach((fr, i) => fr.classList.toggle('is-active', i === idx)); } } });
    gsap.to('.strip-holes', { backgroundPositionX: '+=480px', ease: 'none', scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + innerHeight * 2, scrub: true } });
  });
  mm.add('(max-width: 899px)', () => {
    $$('.film').forEach((f) => gsap.from(f, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 90%' } }));
    $$('.frame').forEach((fr) => ScrollTrigger.create({ trigger: fr, start: 'top 60%', end: 'bottom 40%', toggleClass: 'is-active' }));
    $$('.frame').forEach((fr) => gsap.from(fr, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: fr, start: 'top 90%' } }));
  });

  // 3D scene scroll states
  if (three) {
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => (three.state.hero = s.progress) });
    ScrollTrigger.create({ trigger: '.cta', start: 'top bottom', end: 'bottom bottom', scrub: true, onUpdate: (s) => (three.state.cta = s.progress) });
  }
}

/* ---------------- Three.js scene ---------------- */
function createNineGeometry() {
  // Brand "9" outline in SVG units (viewBox 200), converted to y-up around the loop centre (100,72)
  const P = (x, y) => new THREE.Vector2(x - 100, -(y - 72));
  const R = 46, r = 19;
  const A = P(146, 74.7), B = P(102.7, 169.4), C = P(77, 158.6), D = P(103.8, 100);
  // intersection of the tail's left edge (C->D) with the outer circle
  const dir = D.clone().sub(C);
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; const p = C.clone().addScaledVector(dir, m); if (p.length() > R) lo = m; else hi = m; }
  const E = C.clone().addScaledVector(dir, (lo + hi) / 2);
  const angE = Math.atan2(E.y, E.x), angA = Math.atan2(A.y, A.x);
  const shape = new THREE.Shape();
  shape.moveTo(E.x, E.y);
  shape.absarc(0, 0, R, angE, angA - Math.PI * 2, true);
  shape.lineTo(B.x, B.y);
  shape.lineTo(C.x, C.y);
  shape.lineTo(E.x, E.y);
  const hole = new THREE.Path();
  hole.absarc(0, 0, r, 0, Math.PI * 2, false);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 20, bevelEnabled: true, bevelThickness: 5, bevelSize: 3.2, bevelSegments: 8, curveSegments: 72 });
  geo.center();
  return geo;
}

function setupThree() {
  const canvas = $('#gl');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { root.classList.add('no-gl'); return null; }
  if (!renderer.getContext()) { root.classList.add('no-gl'); return null; }

  const mobile = innerWidth < 900;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.8));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // Lights
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0xff3020, 60, 30); rim.position.set(-4, 2, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, 18, 30); fill.position.set(3, -3, 4); scene.add(fill);

  // The 9
  const world = new THREE.Group(); scene.add(world);
  const nineGroup = new THREE.Group(); world.add(nineGroup);
  const nineMat = new THREE.MeshPhysicalMaterial({ color: 0xe3170a, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color(0xff6a4a) });
  const nine = new THREE.Mesh(createNineGeometry(), nineMat);
  nine.scale.setScalar(0.021);
  nineGroup.add(nine);

  // Focus brackets around the 9 (thin bars)
  const bracketMat = new THREE.MeshBasicMaterial({ color: 0xf2f0ea, transparent: true, opacity: 0.85 });
  const brackets = new THREE.Group();
  const bw = 1.45, bh = 2.05, len = 0.36, th = 0.03;
  [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(len, th), bracketMat); h.position.set(sx * (bw - len / 2), sy * bh, 0);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(th, len), bracketMat); v.position.set(sx * bw, sy * (bh - len / 2), 0);
    brackets.add(h, v);
  });
  brackets.position.z = 0.6;
  nineGroup.add(brackets);

  // Film frames orbiting
  const loader = new THREE.TextureLoader();
  const frameData = [
    { src: 'media/hindi.jpg', w: 0.95, h: 1.69 },
    { src: 'media/english.jpg', w: 1.9, h: 1.07 },
    { src: 'media/tamil.jpg', w: 0.95, h: 1.69 },
    { src: 'media/telugu.jpg', w: 0.95, h: 1.69 },
  ];
  const ring = new THREE.Group(); world.add(ring);
  const frames = frameData.map((d, i) => {
    const g = new THREE.Group();
    const tex = loader.load(d.src); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1, side: THREE.DoubleSide });
    const border = new THREE.MeshBasicMaterial({ color: 0xf2f0ea, transparent: true, opacity: 1, side: THREE.DoubleSide });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(d.w + 0.08, d.h + 0.08), border); back.position.z = -0.005;
    const img = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat);
    g.add(back, img);
    g.userData = { angle: (i / frameData.length) * Math.PI * 2 + 0.4, mats: [mat, border], bob: Math.random() * 10 };
    ring.add(g);
    return g;
  });

  // Dust particles
  const count = mobile ? 380 : 900;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const cRed = new THREE.Color(0xff3b2a), cW = new THREE.Color(0xf2f0ea);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 22; pos[i * 3 + 1] = (Math.random() - 0.5) * 13; pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    const c = Math.random() < 0.18 ? cRed : cW; col.set([c.r, c.g, c.b], i * 3);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.028, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const dust = new THREE.Points(pGeo, pMat); scene.add(dust);

  // State
  const state = { hero: 0, cta: 0, intro: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / innerWidth) * 2 - 1; mouse.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

  const layout = () => {
    const w = innerWidth, h = innerHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  addEventListener('resize', layout);

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const t0 = performance.now();
  let visible = true;

  const render = () => {
    const t = (performance.now() - t0) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const wide = camera.aspect > 1.15;
    const hp = state.hero, cp = state.cta, ip = state.intro;

    // canvas opacity: hero fades out, CTA fades back in
    const heroVis = 1 - smooth(0.62, 0.98, hp);
    const ctaVis = smooth(0.25, 0.75, cp);
    const vis = Math.max(heroVis, ctaVis);
    canvas.style.opacity = vis.toFixed(3);
    visible = vis > 0.001;
    if (!visible) return;

    const inCta = ctaVis > heroVis;
    // base position
    const heroX = wide ? 2.05 : 0, heroY = wide ? 0.62 : 1.05;
    const ctaX = wide ? 3.15 : 0, ctaY = wide ? 0.1 : 1.75;
    const baseX = inCta ? ctaX : heroX, baseY = inCta ? ctaY : heroY;
    const sc = (wide ? 1 : 0.72) * (0.55 + 0.45 * ip) * (inCta ? (wide ? 0.92 : 0.7) : 1);

    nineGroup.position.set(baseX, baseY + Math.sin(t * 0.8) * 0.06, 0);
    nineGroup.scale.setScalar(sc);
    const spin = (1 - ip) * -2.4;
    nine.rotation.y = Math.sin(t * 0.45) * 0.38 + mouse.x * 0.55 + spin + (inCta ? t * 0.35 : hp * Math.PI * 1.15);
    nine.rotation.x = Math.sin(t * 0.33) * 0.08 + mouse.y * 0.32;
    nine.rotation.z = Math.sin(t * 0.25) * 0.04;
    brackets.rotation.y = mouse.x * 0.18; brackets.rotation.x = mouse.y * 0.12;
    brackets.scale.setScalar(1 + Math.sin(t * 1.6) * 0.012 + (1 - ip) * 0.35);
    bracketMat.opacity = 0.85 * ip;

    // camera dolly into the loop of the 9 while scrolling out of the hero
    const dolly = inCta ? 0 : Math.pow(smooth(0.05, 0.95, hp), 1.6);
    camera.position.x = mouse.x * 0.35 + baseX * dolly * 0.95;
    camera.position.y = -mouse.y * 0.22 + (baseY + 0.58 * sc) * dolly;
    camera.position.z = 10 - dolly * 8.6;
    camera.lookAt(baseX * dolly, baseY * dolly + 0.58 * sc * dolly, 0);

    // orbiting frames
    const ringR = (wide ? 3.3 : 2.4) + hp * 3;
    ring.position.set(baseX, baseY, 0);
    frames.forEach((g, i) => {
      const a = g.userData.angle + t * 0.16;
      g.position.set(Math.cos(a) * ringR, Math.sin(a * 1.0 + i) * 0.35 + 0.25 + Math.sin(t + g.userData.bob) * 0.08, Math.sin(a) * ringR * 0.75);
      g.lookAt(camera.position);
      g.scale.setScalar((wide ? 0.85 : 0.6) * ip);
      const op = (inCta ? 0 : 1) * ip * (1 - smooth(0.1, 0.5, hp));
      g.userData.mats.forEach((m) => (m.opacity = op));
      g.visible = op > 0.01;
    });
    ring.rotation.x = 0.18 + mouse.y * 0.1;

    dust.rotation.y = t * 0.02 + mouse.x * 0.05;
    dust.position.y = Math.sin(t * 0.2) * 0.2 + hp * 2;
    rim.position.x = -4 + Math.sin(t * 0.7) * 2;

    renderer.render(scene, camera);
  };
  gsap.ticker.add(render);
  layout();
  return { state };
}

/* ---------------- Loader + intro ---------------- */
function runLoader() {
  return new Promise((resolve) => {
    const num = $('.leader-num'), count = $('.loader-count'), sweep = $('.leader-sweep');
    const imgs = ['media/hindi.jpg', 'media/tamil.jpg', 'media/telugu.jpg', 'media/english.jpg'];
    const loads = imgs.map((s) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = s; }));
    const ready = Promise.all([...loads, document.fonts ? document.fonts.ready : Promise.resolve()]);
    const p = { v: 0 };
    const minTime = reduce ? 0.2 : 2.4;
    gsap.to(p, { v: 100, duration: minTime, ease: 'power1.inOut', onUpdate: () => {
      const v = p.v;
      count.textContent = String(Math.round(v)).padStart(3, '0');
      num.textContent = String(Math.max(1, 3 - Math.floor(v / 33.4)));
      sweep.style.setProperty('--sw', ((v % 33.4) / 33.4 * 360).toFixed(1) + 'deg');
    }, onComplete: () => ready.then(() => {
      gsap.timeline({ onComplete: resolve })
        .to('.loader-inner', { scale: 0.9, opacity: 0, duration: 0.5, ease: 'power3.in' })
        .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.1')
        .set('.loader', { display: 'none' });
    }) });
  });
}

function heroIntro(three) {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero-title .c', { yPercent: 120, rotate: 8, duration: 1.4, stagger: 0.022 }, 0)
    .from('.hero-eyebrow', { opacity: 0, y: 14, duration: 1 }, 0.2)
    .from(['.hero-lead', '.hero-ctas'], { opacity: 0, y: 26, duration: 1.2, stagger: 0.1 }, 0.5)
    .from('.vf-c', { scale: 2.2, opacity: 0, duration: 1.4, stagger: 0.05 }, 0)
    .from(['.vf-meta', '.vf-iso', '.vf-cross'], { opacity: 0, duration: 1, stagger: 0.05 }, 0.5)
    .from('.scroll-cue', { opacity: 0, duration: 1 }, 1);
  if (three) tl.to(three.state, { intro: 1, duration: 2.4, ease: 'expo.out' }, 0);
  return tl;
}

/* ---------------- Boot ---------------- */
function boot() {
  setupContact();
  $$('[data-split]').forEach(splitText);
  startTimecode();
  setupScroll();
  lenis && lenis.stop();
  const three = setupThree();
  if (three) three.state.intro = 0;
  setupCursor();
  setupMagnetic();
  setupMenu();
  setupNav();
  setupFilms();
  setupServices();
  setupMarquee();
  setupScrollAnimations(three);
  // initial hidden states for intro
  runLoader().then(() => {
    root.classList.remove('is-loading');
    lenis && lenis.start();
    heroIntro(three);
    ScrollTrigger.refresh();
  });
  addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
