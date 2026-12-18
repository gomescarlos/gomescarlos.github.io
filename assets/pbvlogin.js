(function(){
  var root = document.getElementById('lgin');
  if (!root) return;
  var app = root.querySelector('.lg-app');

  /* escala */
  function ajustar(){ root.style.setProperty('--lg-s', (root.clientWidth/1440).toFixed(4)); }
  ajustar();
  if (window.ResizeObserver) new ResizeObserver(ajustar).observe(root);
  else window.addEventListener('resize', ajustar);

  var reduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cur  = root.querySelector('.lg-cur');
  var tap  = root.querySelector('.lg-tap');
  var toast= root.querySelector('.lg-toast');
  var ov   = root.querySelector('.lg-ov');
  var modal= root.querySelector('.lg-modal');

  var EMAIL = 'mariads@paranabanco.com.br';
  var SENHA = 'Pb@Venda2026';

  function tela(nome){
    root.querySelectorAll('.lg-s').forEach(function(s){ s.classList.toggle('on', s.dataset.s === nome); });
  }
  function campo(sel, foco){
    var f = root.querySelector(sel);
    root.querySelectorAll('.lg-fld').forEach(function(x){ x.classList.remove('focus'); });
    if (foco && f) f.classList.add('focus');
    return f;
  }
  function pos(sel){
    var el = root.querySelector(sel);
    if (!el) return null;
    var a = app.getBoundingClientRect(), b = el.getBoundingClientRect(), k = a.width/1440;
    return { x: (b.left - a.left)/k + (b.width/k)/2, y: (b.top - a.top)/k + (b.height/k)/2 };
  }
  function mover(sel, dx, dy){
    var p = pos(sel); if (!p) return;
    cur.style.opacity = '1';
    cur.style.transform = 'translate(' + (p.x + (dx||0)) + 'px,' + (p.y + (dy||0)) + 'px)';
  }
  function clicar(){
    var m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(cur.style.transform || '');
    if (!m) return;
    tap.style.transform = 'translate(' + m[1] + 'px,' + m[2] + 'px)';
    tap.classList.remove('go'); void tap.offsetWidth; tap.classList.add('go');
  }

  var regras = {
    oito:  function(v){ return v.length >= 8; },
    maius: function(v){ return /[A-Z]/.test(v); },
    minus: function(v){ return /[a-z]/.test(v); },
    num:   function(v){ return /[0-9]/.test(v); },
    esp:   function(v){ return /[^A-Za-z0-9]/.test(v); }
  };
  function avaliar(v){
    Object.keys(regras).forEach(function(k){
      var el = root.querySelector('[data-r="' + k + '"]');
      if (el) el.classList.toggle('ok', regras[k](v));
    });
  }

  var timers = [];
  function em(ms, fn){ timers.push(setTimeout(fn, ms)); }

  function digitar(inicio, sel, texto, passo, pontos, aoDigitar){
    for (var i = 1; i <= texto.length; i++) (function(i){
      em(inicio + i*passo, function(){
        var alvo = root.querySelector(sel);
        if (alvo) alvo.textContent = pontos ? Array(i+1).join('\u2022') : texto.slice(0, i);
        if (aoDigitar) aoDigitar(texto.slice(0, i));
      });
    })(i);
    return inicio + texto.length*passo;
  }

  function limpar(){
    timers.forEach(clearTimeout); timers = [];
    tela('login');
    root.querySelectorAll('.lg-fld').forEach(function(x){ x.classList.remove('focus'); });
    root.querySelector('[data-t="email"]').textContent = '';
    root.querySelector('[data-t="s1"]').textContent = '';
    root.querySelector('[data-t="s2"]').textContent = '';
    avaliar('');
    root.querySelector('[data-r="match"]').classList.remove('ok');
    root.querySelector('[data-r="match"]').lastChild.textContent = ' As senhas devem coincidir';
    root.querySelector('.lg-nova-btn').classList.add('off');
    toast.classList.remove('on'); ov.classList.remove('on'); modal.classList.remove('on');
    cur.style.transition = 'none';
    cur.style.opacity = '0';
    cur.style.transform = 'translate(1130px,700px)';
    void cur.offsetWidth;
    cur.style.transition = '';
  }

  function rodar(){
    limpar();
    var t = 600;
    em(t, function(){ mover('.lg-esqueci', 22, 0); });                    t += 1250;
    em(t, clicar);                                                 t += 420;
    em(t, function(){ tela('rec'); });                             t += 420;
    em(t, function(){ mover('[data-f="email"]', -86, 1); });               t += 1000;
    em(t, function(){ clicar(); campo('[data-f="email"]', true); });t += 380;
    t = digitar(t, '[data-t="email"]', EMAIL, 52, false);           t += 520;
    em(t, function(){ mover('.lg-enviar', 34, 0); campo(null,false); });   t += 1000;
    em(t, clicar);                                                  t += 380;
    em(t, function(){ toast.classList.add('on'); });                t += 1900;
    em(t, function(){ toast.classList.remove('on'); tela('nova'); });t += 560;
    em(t, function(){ mover('[data-f="s1"]', -74, 1); });                   t += 1000;
    em(t, function(){ clicar(); campo('[data-f="s1"]', true); });   t += 380;
    t = digitar(t, '[data-t="s1"]', SENHA, 105, true, avaliar);     t += 520;
    em(t, function(){ mover('[data-f="s2"]', -40, 1); });                   t += 950;
    em(t, function(){ clicar(); campo('[data-f="s2"]', true); });   t += 380;
    t = digitar(t, '[data-t="s2"]', SENHA, 105, true);              t += 240;
    em(t, function(){
      var m = root.querySelector('[data-r="match"]');
      m.classList.add('ok'); m.lastChild.textContent = ' As senhas coincidem';
      root.querySelector('.lg-nova-btn').classList.remove('off');
    });                                                             t += 640;
    em(t, function(){ mover('.lg-nova-btn', -28, 0); campo(null,false); }); t += 1000;
    em(t, clicar);                                                  t += 420;
    em(t, function(){ ov.classList.add('on'); modal.classList.add('on'); cur.style.opacity='0'; });
    t += 3100;
    em(t, rodar);
  }

  function estatico(){
    tela('nova');
    root.querySelector('[data-t="s1"]').textContent = '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';
    root.querySelector('[data-t="s2"]').textContent = '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022';
    avaliar(SENHA);
    var m = root.querySelector('[data-r="match"]');
    m.classList.add('ok'); m.lastChild.textContent = ' As senhas coincidem';
    root.querySelector('.lg-nova-btn').classList.remove('off');
  }

  if (reduzido) { estatico(); return; }

  var ligado = false;
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (e.isIntersecting && !ligado) { ligado = true; rodar(); }
      else if (!e.isIntersecting && ligado) { ligado = false; timers.forEach(clearTimeout); timers = []; }
    });
  }, { threshold: 0.3 });
  io.observe(root);
})();
