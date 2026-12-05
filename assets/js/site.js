/* Ninth Frame Studios — video portfolio. To add a video: put name.mp4 + name.jpg in /media and add a line below. */
var VIDEOS = [
  { id: 'tripva-hi',    cat: 'travel', tall: true,  title: 'Bus booking app ad — 3D route map', client: 'Tripva · Online bus booking', langs: ['Hindi', 'English captions'], dur: '0:30', badge: 'Sample' },
  { id: 'tripva-en',    cat: 'travel', tall: true,  title: 'App launch ad — book in 3 taps',    client: 'Tripva · Online bus booking', langs: ['English'], dur: '0:30', badge: 'Sample' },
  { id: 'biryani-reel', cat: 'food',   tall: true,  title: 'Restaurant reel — dum biryani',      client: 'Halal Dum Biryani, Addanki',  langs: ['Telugu'], dur: '1:00', badge: 'Sample' },
  { id: 'biryani-ad',   cat: 'food',   tall: false, title: 'Restaurant ad film',                 client: 'Halal Dum Biryani, Addanki',  langs: ['Telugu'], dur: '1:00', badge: 'Sample' },
  { id: 'telugu',       cat: 'stay',   tall: true,  title: 'PG ad — rooms, food & facilities',   client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Telugu'], dur: '1:00' },
  { id: 'hindi',        cat: 'stay',   tall: true,  title: 'PG ad — Hindi version',              client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Hindi'], dur: '1:00' },
  { id: 'tamil',        cat: 'stay',   tall: true,  title: 'PG ad — Tamil version',              client: 'Sri SSB Luxury PG, Hyderabad', langs: ['Tamil'], dur: '0:52' },
  { id: 'english',      cat: 'stay',   tall: false, title: 'PG brand film',                      client: 'Sri SSB Luxury PG, Hyderabad', langs: ['English'], dur: '1:11' },
  { id: 'hotel',        cat: 'stay',   tall: false, title: 'Luxury hotel showreel',              client: 'Hotels & resorts',             langs: ['English'], dur: '1:00', badge: 'Sample' },
  { id: 'noire',        cat: 'beauty', tall: false, title: 'Perfume commercial — NOIRÉ',         client: 'Luxury product film',          langs: ['Cinematic'], dur: '0:45', badge: 'Concept' },
  { id: 'safrea',       cat: 'beauty', tall: false, title: 'Saffron skincare — SAFRÉA',          client: 'Beauty product film',          langs: ['English'], dur: '0:30', badge: 'Concept' },
  { id: 'nf-insta',     cat: 'brand',  tall: true,  title: 'Ninth Frame — Instagram ad',         client: 'Ninth Frame Studios',          langs: ['English'], dur: '0:15' },
  { id: 'nf-film',      cat: 'brand',  tall: true,  title: 'Ninth Frame — brand film',           client: 'Ninth Frame Studios',          langs: ['English'], dur: '0:30' }
];

(function () {
  var grid = document.getElementById('grid');
  var modal = document.getElementById('modal');
  var player = document.getElementById('player');
  var hero = document.querySelector('.phone video');
  var unmute = document.querySelector('.unmute');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render(cat) {
    var html = '';
    VIDEOS.forEach(function (v, i) {
      if (cat !== 'all' && v.cat !== cat) return;
      html += '<button class="card ' + (v.tall ? 'tall' : 'wide') + '" data-i="' + i + '" style="animation-delay:' + (i % 8) * 40 + 'ms">' +
        '<div class="thumb"><img src="media/' + v.id + '.jpg" alt="' + esc(v.title) + '" loading="lazy">' +
        '<span class="play"><svg><use href="#play"/></svg></span>' +
        (v.badge ? '<span class="badge">' + v.badge + '</span>' : '') +
        '<span class="dur">' + v.dur + '</span></div>' +
        '<div class="info"><b>' + esc(v.title) + '</b><span>' + esc(v.client) + '</span>' +
        '<div class="langs">' + v.langs.map(function (l) { return '<i>' + esc(l) + '</i>'; }).join('') + '</div></div></button>';
    });
    grid.innerHTML = html;
  }

  document.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      document.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-selected', 'false'); });
      c.classList.add('is-on'); c.setAttribute('aria-selected', 'true');
      render(c.dataset.cat);
    });
  });

  function open(v) {
    if (hero) hero.pause();
    player.src = 'media/' + v.id + '.mp4';
    player.poster = 'media/' + v.id + '.jpg';
    document.getElementById('m-title').textContent = v.title;
    document.getElementById('m-meta').textContent = v.client + ' · ' + v.langs.join(', ');
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var p = player.play(); if (p && p.catch) p.catch(function () {});
  }
  function close() {
    player.pause(); player.removeAttribute('src'); player.load();
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (hero) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); }
  }
  grid.addEventListener('click', function (e) {
    var c = e.target.closest('.card'); if (c) open(VIDEOS[+c.dataset.i]);
  });
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

  if (unmute && hero) {
    unmute.addEventListener('click', function () {
      hero.muted = false; hero.currentTime = 0;
      var p = hero.play(); if (p && p.catch) p.catch(function () {});
      unmute.classList.add('off');
    });
  }
  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
  render('all');
})();
