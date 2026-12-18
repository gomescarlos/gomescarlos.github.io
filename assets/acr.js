/* ACR Fleet — linha do tempo da animação do dashboard.
   Roda sozinha, em loop, e pausa quando sai da tela. */
(function () {
  'use strict';
  var stage = document.getElementById('acrStage');
  if (!stage) return;

  var app    = stage.querySelector('.acr-app');
  var cursor = stage.querySelector('.acr-cursor');
  var pages  = {};
  stage.querySelectorAll('.acr-page').forEach(function (p) { pages[p.dataset.id] = p; });
  var navs = {};
  stage.querySelectorAll('[data-nav]').forEach(function (n) { navs[n.dataset.nav] = n; });
  var titles = {};
  stage.querySelectorAll('[data-t]').forEach(function (t) { titles[t.dataset.t] = t; });

  /* ---- escala: o app é desenhado em 1440x828 e encolhe para o container ---- */
  var fit = function () {
    stage.style.setProperty('--acr-s', (stage.clientWidth / 1440).toFixed(5));
  };
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  else window.addEventListener('resize', fit);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- ações ---- */
  function point(el) {
    var r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    var k = 1440 / (s.width || 1);
    cursor.classList.add('on');
    cursor.style.setProperty('--x', ((r.left - s.left + r.width * 0.5) * k - 4) + 'px');
    cursor.style.setProperty('--y', ((r.top - s.top + r.height * 0.52) * k - 3) + 'px');
  }
  function tap(el) {
    cursor.classList.remove('tap');
    void cursor.offsetWidth;
    cursor.classList.add('tap');
    if (el.classList.contains('acr-icobtn')) {
      el.classList.add('press');
      setTimeout(function () { el.classList.remove('press'); }, 230);
    }
  }
  function replay(page) {
    page.classList.remove('anim');
    void page.offsetWidth;
    page.classList.add('anim');
  }
  function show(id) {
    var other = id === 'prod' ? 'chk' : 'prod';
    pages[other].hidden = true;
    pages[id].hidden = false;
    replay(pages[id]);
    navs.prod.classList.toggle('on', id === 'prod');
    navs.chk.classList.toggle('on', id === 'chk');
    titles.prod.style.opacity = id === 'prod' ? 1 : 0;
    titles.prod.style.transform = id === 'prod' ? 'none' : 'translateY(-8px)';
    titles.chk.style.opacity = id === 'chk' ? 1 : 0;
    titles.chk.style.transform = id === 'chk' ? 'none' : 'translateY(8px)';
    app.dataset.page = id;
  }
  function theme(mode) {
    app.dataset.theme = mode;
    stage.classList.toggle('is-dark', mode === 'dark');
  }

  /* ---- roteiro ---- */
  var script = [
    [0,     function () { theme('light'); show('prod'); cursor.classList.remove('on'); }],
    [3000,  function () { point(navs.chk); }],
    [4000,  function () { tap(navs.chk); show('chk'); }],
    [7400,  function () { point(navs.theme); }],
    [8300,  function () { tap(navs.theme); theme('dark'); }],
    [10800, function () { point(navs.prod); }],
    [11700, function () { tap(navs.prod); show('prod'); }],
    [15100, function () { point(navs.theme); }],
    [16000, function () { tap(navs.theme); theme('light'); }],
    [18400, function () { cursor.classList.remove('on'); }]
  ];
  var LOOP = 19600;

  var timers = [], running = false;
  function cycle() {
    script.forEach(function (step) {
      timers.push(setTimeout(step[1], step[0]));
    });
    timers.push(setTimeout(cycle, LOOP));
  }
  function start() {
    if (running) return;
    running = true;
    cycle();
  }
  function stop() {
    running = false;
    timers.forEach(clearTimeout);
    timers = [];
  }

  if (reduce) { theme('light'); show('prod'); return; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }, { threshold: 0.25 }).observe(stage);
  } else {
    start();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
  });
})();
