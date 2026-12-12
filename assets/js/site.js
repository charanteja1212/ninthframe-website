/* Ninth Frame Studios — site script.
   To add a video: put name.mp4 (720p, faststart) + name.jpg (poster) in /media and add one line below.
   cat: stay | travel | food | school | beauty | brand   ·   wide: true for 16:9 films   ·   isNew: shows a NEW tag */
var VIDEOS = [
  { id: 'tripva-meme',      cat: 'travel', title: 'Telugu meme ad — "Ticket book chesava?"', client: 'Tripva · Bus booking app', langs: ['Telugu', 'English subs'], dur: '0:45', isNew: true },
  { id: 'ssb-liquid-glass', cat: 'stay',   title: 'PG ad — liquid-glass look',            client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Music + text'], dur: '0:30', isNew: true },
  { id: 'nf-promo-45',      cat: 'brand',  wide: true, title: 'Studio film — 3D characters',  client: 'Ninth Frame Studios', langs: ['English'], dur: '0:45', isNew: true },
  { id: 'tripva-groupchat', cat: 'travel', title: 'Group chat se trip tak',               client: 'Tripva · Bus booking app', langs: ['Hindi', 'English captions'], dur: '0:45', isNew: true },
  { id: 'ssb-english-65',   cat: 'stay',   title: 'PG ad — "The Golden Key"',              client: 'Sri SSB Luxury PG, Hyderabad', langs: ['English'], dur: '1:05', isNew: true },
  { id: 'nf-3d-film',       cat: 'brand',  title: 'Ninth Frame — 3D brand film',           client: 'Ninth Frame Studios', langs: ['Telugu', 'English captions'], dur: '0:30', isNew: true },
  { id: 'tripva-xmas',      cat: 'travel', title: 'Christmas & New Year travel ad',        client: 'Tripva · Bus booking app', langs: ['Hindi'], dur: '0:45', isNew: true },
  { id: 'ssb-telugu-v10',   cat: 'stay',   title: 'PG ad — rooms, food & facilities',      client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Telugu'], dur: '1:00', isNew: true },
  { id: 'ssb-hindi-v2',     cat: 'stay',   title: 'PG ad — "Ab bas!"',                     client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Hindi', 'English subs'], dur: '1:00', isNew: true },
  { id: 'biryani-demo',     cat: 'food',   title: 'Biryani teaser',                        client: 'Restaurant demo', langs: ['Music + text'], dur: '0:15', badge: 'Demo', isNew: true },
  { id: 'little-ville-promo',     cat: 'school', wide: true, title: 'Preschool promo film — learning & field trips', client: 'Little Ville Preschool, Saroornagar', langs: ['Telugu', 'English subs'], dur: '1:03', isNew: true },
  { id: 'little-ville-reel',      cat: 'school', title: 'Preschool reel — the first day',          client: 'Little Ville Preschool, Saroornagar', langs: ['Telugu', 'English subs'], dur: '0:45', isNew: true },
  { id: 'little-ville-fieldtrip', cat: 'school', title: 'Field trip reel — crayon-drawing style',  client: 'Little Ville Preschool, Saroornagar', langs: ['Telugu', 'English subs'], dur: '0:45', isNew: true },
  { id: 'little-ville-compare',   cat: 'school', title: 'Why choose this preschool — 3D toy blocks', client: 'Little Ville Preschool, Saroornagar', langs: ['Telugu', 'English subs'], dur: '0:51', isNew: true },
  { id: 'tripva-hi',        cat: 'travel', title: 'Bus booking app ad — 3D route map',     client: 'Tripva · Bus booking app', langs: ['Hindi', 'English captions'], dur: '0:30', badge: 'Sample' },
  { id: 'tripva-en',        cat: 'travel', title: 'App launch ad — book in 3 taps',        client: 'Tripva · Bus booking app', langs: ['English'], dur: '0:30', badge: 'Sample' },
  { id: 'biryani-reel',     cat: 'food',   title: 'Restaurant reel — dum biryani',         client: 'Halal Dum Biryani, Addanki', langs: ['Telugu'], dur: '1:00', badge: 'Sample' },
  { id: 'biryani-ad',       cat: 'food',   wide: true, title: 'Restaurant ad film',         client: 'Halal Dum Biryani, Addanki', langs: ['Telugu'], dur: '1:00', badge: 'Sample' },
  { id: 'telugu',           cat: 'stay',   title: 'PG ad — first Telugu cut',               client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Telugu'], dur: '1:00' },
  { id: 'hindi',            cat: 'stay',   title: 'PG ad — first Hindi cut',                client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Hindi'], dur: '1:00' },
  { id: 'tamil',            cat: 'stay',   title: 'PG ad — Tamil version',                  client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Tamil'], dur: '0:52' },
  { id: 'english',          cat: 'stay',   wide: true, title: 'PG brand film',              client: 'Sri SSB Luxury PG, Hyderabad', langs: ['English'], dur: '1:11' },
  { id: 'hotel',            cat: 'stay',   wide: true, title: 'Luxury hotel showreel',      client: 'Hotels & resorts', langs: ['English'], dur: '1:00', badge: 'Sample' },
  { id: 'noire',            cat: 'beauty', wide: true, title: 'Perfume commercial — NOIRÉ', client: 'Luxury product film', langs: ['Cinematic'], dur: '0:45', badge: 'Concept' },
  { id: 'safrea',           cat: 'beauty', wide: true, title: 'Saffron skincare — SAFRÉA',  client: 'Beauty product film', langs: ['English'], dur: '0:30', badge: 'Concept' },
  { id: 'nf-insta',         cat: 'brand',  title: 'Ninth Frame — Instagram ad',             client: 'Ninth Frame Studios', langs: ['English'], dur: '0:15' },
  { id: 'nf-film',          cat: 'brand',  title: 'Ninth Frame — "Need an ad?"',            client: 'Ninth Frame Studios', langs: ['English'], dur: '0:30' }
];

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* --- film strip in hero --- */
  var strip = document.getElementById('strip');
  if (strip) {
    var tall = VIDEOS.filter(function (v) { return !v.wide; }).slice(0, 8);
    var imgs = tall.concat(tall).map(function (v) { return '<img src="media/' + v.id + '.jpg" alt="" loading="lazy">'; }).join('');
    strip.innerHTML = imgs;
  }

  /* --- reel wall --- */
  var wall = document.getElementById('wall');
  var cur = 'all';
  function counts() {
    document.querySelectorAll('#filters .chip').forEach(function (c) {
      var k = c.dataset.cat, n = VIDEOS.filter(function (v) { return k === 'all' || v.cat === k; }).length;
      c.querySelector('i').textContent = n;
    });
  }
  function render(cat) {
    cur = cat;
    wall.innerHTML = VIDEOS.map(function (v, i) {
      if (cat !== 'all' && v.cat !== cat) return '';
      return '<button class="card' + (v.wide ? ' wide' : '') + '" data-i="' + i + '" style="animation-delay:' + (i % 10) * 45 + 'ms" aria-label="Play ' + esc(v.title) + '">' +
        '<img src="media/' + v.id + '.jpg" alt="" loading="lazy">' +
        (v.isNew ? '<span class="new">NEW</span>' : (v.badge ? '<span class="badge">' + esc(v.badge) + '</span>' : '')) +
        '<span class="dur">' + esc(v.dur) + '</span><span class="vfh"></span>' +
        '<span class="pl"><svg><use href="#play"/></svg></span>' +
        '<span class="meta"><b>' + esc(v.title) + '</b><span>' + esc(v.client) + '</span>' +
        '<span class="langs">' + v.langs.map(function (l) { return '<i>' + esc(l) + '</i>'; }).join('') + '</span></span></button>';
    }).join('');
    bindPreviews();
  }

  /* hover / in-view preview: muted, one at a time */
  var live = null;
  function startPreview(card) {
    if (reduce || live === card) return;
    stopPreview();
    var v = VIDEOS[+card.dataset.i], el = document.createElement('video');
    el.muted = true; el.loop = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'auto';
    el.src = 'media/' + v.id + '.mp4#t=1';
    card.insertBefore(el, card.children[1]);
    var p = el.play(); if (p && p.then) p.then(function () { card.classList.add('playing'); }).catch(function () {});
    live = card;
  }
  function stopPreview() {
    if (!live) return;
    var el = live.querySelector('video'); if (el) { el.pause(); el.removeAttribute('src'); el.load(); el.remove(); }
    live.classList.remove('playing'); live = null;
  }
  var io = null;
  function bindPreviews() {
    if (canHover) {
      wall.querySelectorAll('.card').forEach(function (c) {
        c.addEventListener('mouseenter', function () { startPreview(c); });
        c.addEventListener('mouseleave', function () { if (live === c) stopPreview(); });
      });
    } else if ('IntersectionObserver' in window) {
      if (io) io.disconnect();
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > .85) startPreview(e.target); else if (live === e.target) stopPreview(); });
      }, { threshold: [0, .85] });
      wall.querySelectorAll('.card').forEach(function (c) { io.observe(c); });
    }
  }

  document.getElementById('filters').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    document.querySelectorAll('#filters .chip').forEach(function (x) { x.classList.toggle('is-on', x === c); x.setAttribute('aria-selected', x === c); });
    stopPreview(); render(c.dataset.cat);
  });

  /* --- player --- */
  var player = document.getElementById('player'), pv = document.getElementById('p-video');
  var hero = document.getElementById('hero-video');
  function open(v) {
    stopPreview(); if (hero) hero.pause();
    pv.src = 'media/' + v.id + '.mp4'; pv.poster = 'media/' + v.id + '.jpg';
    document.getElementById('p-title').textContent = v.title;
    document.getElementById('p-client').textContent = v.client;
    document.getElementById('p-langs').textContent = v.langs.join(' · ') + ' · ' + v.dur;
    player.classList.add('open'); player.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var p = pv.play(); if (p && p.catch) p.catch(function () {});
    player.querySelector('.player-x').focus();
  }
  function close() {
    pv.pause(); pv.removeAttribute('src'); pv.load();
    player.classList.remove('open'); player.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (hero && !reduce) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function byId(id) { for (var i = 0; i < VIDEOS.length; i++) if (VIDEOS[i].id === id) return VIDEOS[i]; }
  wall.addEventListener('click', function (e) { var c = e.target.closest('.card'); if (c) open(VIDEOS[+c.dataset.i]); });
  document.querySelectorAll('[data-open]').forEach(function (el) {
    el.addEventListener('click', function () { var v = byId(el.dataset.open); if (v) open(v); });
  });
  player.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && player.classList.contains('open')) close(); });

  /* --- hero sound --- */
  var unmute = document.getElementById('unmute');
  if (unmute && hero) {
    if (reduce) { hero.removeAttribute('autoplay'); hero.pause(); }
    unmute.addEventListener('click', function () {
      hero.muted = false; hero.currentTime = 0;
      var p = hero.play(); if (p && p.catch) p.catch(function () {});
      unmute.classList.add('off');
    });
  }

  /* --- nav: solid on scroll + frame counter --- */
  var nav = document.getElementById('nav'), tc = document.getElementById('tc');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if ('IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && tc) tc.textContent = 'FR ' + e.target.dataset.frame + ' / 09'; });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-frame]').forEach(function (s) { fo.observe(s); });

    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: .15 });
    document.querySelectorAll('.reveal, .ninth-frame').forEach(function (el) { ro.observe(el); });
  } else {
    document.querySelectorAll('.reveal, .ninth-frame').forEach(function (el) { el.classList.add('in'); });
  }

  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
  counts(); render('all');
})();
