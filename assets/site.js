(function(){
  var header = document.querySelector('.site-header');
  var toggle = document.getElementById('navToggle');
  var nav    = document.getElementById('navMenu');

  /* Header fixo: estado "colado" após o primeiro scroll */
  var onScroll = function(){ header.classList.toggle('is-stuck', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});

  /* Menu mobile */
  var setOpen = function(open){
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', function(){ setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function(e){ if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', function(e){
    if (!header.contains(e.target)) setOpen(false);
  });
  window.addEventListener('resize', function(){ if (window.innerWidth > 860) setOpen(false); });

  /* Cards de projeto ainda sem página de case: não navegam */
  document.querySelectorAll('a[data-soon]').forEach(function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); });
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Revelação no scroll: dissolve + leve subida ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('is-in');
        /* limpa as classes no fim da animação para não atrasar o hover */
        var delay = parseFloat(getComputedStyle(el).transitionDelay) || 0;
        setTimeout(function(){ el.classList.remove('reveal','is-in'); }, 820 + delay * 1000);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealables.forEach(function(el){ io.observe(el); });

    /* Rede de segurança: a margem negativa de 8% pode deixar os últimos
       elementos da página fora da área observada. Ao chegar no fim, revela
       o que ainda estiver pendente. */
    var atEnd = function(){
      var doc = document.documentElement;
      if (doc.scrollHeight - window.scrollY - window.innerHeight > 4) return;
      document.querySelectorAll('.reveal:not(.is-in)').forEach(function(el){
        io.unobserve(el);
        el.classList.add('is-in');
        setTimeout(function(){ el.classList.remove('reveal', 'is-in'); }, 820);
      });
    };
    window.addEventListener('scroll', atEnd, { passive: true });
    window.addEventListener('resize', atEnd);
  } else {
    revealables.forEach(function(el){ el.classList.remove('reveal'); });
  }

  /* ---------- Carrossel de fotos: troca automática a cada 3s ---------- */
  var slides = document.querySelectorAll('.contact-photo img');
  var dots   = document.querySelectorAll('.dots button');
  var frame  = document.querySelector('.contact-photo');
  if (slides.length > 1) {
    var i = 0, timer = null, paused = false;
    var show = function(n){
      i = (n + slides.length) % slides.length;
      slides.forEach(function(img, k){ img.classList.toggle('is-active', k === i); });
      dots.forEach(function(d, k){
        if (k === i) d.setAttribute('aria-current','true'); else d.removeAttribute('aria-current');
      });
    };
    var start = function(){
      if (reduce || timer) return;
      timer = setInterval(function(){ if (!paused && !document.hidden) show(i + 1); }, 5000);
    };
    dots.forEach(function(d, k){
      d.addEventListener('click', function(){
        show(k);
        clearInterval(timer); timer = null; start();   /* reinicia a contagem */
      });
    });
    frame.addEventListener('mouseenter', function(){ paused = true; });
    frame.addEventListener('mouseleave', function(){ paused = false; });
    frame.addEventListener('focusin',  function(){ paused = true; });
    frame.addEventListener('focusout', function(){ paused = false; });

    /* ---- arrastar para o lado troca a foto (toque e mouse) ---- */
    var drag = null;
    var reset = function(){ clearInterval(timer); timer = null; start(); };
    frame.addEventListener('pointerdown', function(ev){
      if (ev.target.closest('.dots')) return;
      drag = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, moved: false };
      paused = true;
      frame.classList.add('is-dragging');
    });
    frame.addEventListener('pointermove', function(ev){
      if (!drag || ev.pointerId !== drag.id) return;
      if (Math.abs(ev.clientX - drag.x) > 10) drag.moved = true;
    });
    var endDrag = function(ev){
      if (!drag || (ev.pointerId !== undefined && ev.pointerId !== drag.id)) return;
      var dx = (ev.clientX || drag.x) - drag.x;
      var dy = (ev.clientY || drag.y) - drag.y;
      frame.classList.remove('is-dragging');
      paused = false;
      if (drag.moved && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        show(i + (dx < 0 ? 1 : -1));
        reset();
      }
      drag = null;
    };
    frame.addEventListener('pointerup', endDrag);
    frame.addEventListener('pointercancel', endDrag);
    frame.addEventListener('pointerleave', endDrag);
    frame.addEventListener('dragstart', function(ev){ ev.preventDefault(); });

    start();
  }

  /* ---------- Copiar email / telefone com feedback no botão ---------- */
  var copyText = function(text){
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function(resolve, reject){
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly','');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  };

  document.querySelectorAll('.pill.copy').forEach(function(btn){
    var lbl  = btn.querySelector('.lbl');
    var idle = lbl.textContent;
    var done = btn.getAttribute('data-done');
    var busy = false;

    /* mede a largura que o botão terá com outro texto, sem piscar */
    var widthWith = function(text){
      var prev = lbl.textContent, w0 = btn.style.width;
      btn.style.width = 'auto';
      lbl.textContent = text;
      var w = btn.getBoundingClientRect().width;
      lbl.textContent = prev;
      btn.style.width = w0;
      return w;
    };

    var swap = function(text, copied){
      lbl.style.opacity = '0';
      lbl.style.transform = 'translateY(-4px)';
      btn.style.width = widthWith(text) + 'px';
      setTimeout(function(){
        lbl.textContent = text;
        btn.classList.toggle('is-copied', copied);
        lbl.style.opacity = '1';
        lbl.style.transform = 'none';
      }, 180);
    };

    btn.addEventListener('click', function(){
      if (busy) return;
      busy = true;
      copyText(btn.getAttribute('data-copy')).then(function(){
        btn.style.width = btn.getBoundingClientRect().width + 'px';
        swap(done, true);
        setTimeout(function(){
          swap(idle, false);
          setTimeout(function(){ btn.style.width = ''; busy = false; }, 420);
        }, 1700);
      }).catch(function(){
        busy = false;
        window.location.href = btn.getAttribute('data-copy').indexOf('@') > -1
          ? 'mailto:' + btn.getAttribute('data-copy')
          : 'https://wa.me/' + btn.getAttribute('data-copy').replace(/\D/g,'');
      });
    });
  });

  /* ---------- data da última atualização ---------- */
  (function(){
    var alvo = document.getElementById('atualizado');
    if (!alvo) return;

    var paginas = ['index.html','case-agente-ia-no-chatbot.html','case-seguro-prestamista.html',
      'case-cartao-sofisa.html','case-hepta-design-system.html','case-acr-fleet.html',
      'case-design-system-pb.html','case-pb-venda-mais.html'];

    function mostrar(d){
      if (!d || isNaN(d.getTime())) return;
      var p = function(n){ return (n < 10 ? '0' : '') + n; };
      alvo.textContent = p(d.getDate()) + '/' + p(d.getMonth()+1) + '/' + String(d.getFullYear()).slice(2);
      alvo.setAttribute('datetime', d.toISOString().slice(0,10));
    }

    var propria = new Date(document.lastModified);
    mostrar(propria);

    if (location.protocol === 'file:' || !window.fetch) return;
    var maior = propria;
    Promise.all(paginas.map(function(p){
      return fetch(p, { method: 'HEAD', cache: 'no-cache' })
        .then(function(r){ return r.ok ? r.headers.get('last-modified') : null; })
        .catch(function(){ return null; });
    })).then(function(cabs){
      cabs.forEach(function(c){
        if (!c) return;
        var d = new Date(c);
        if (!isNaN(d.getTime()) && (!maior || isNaN(maior.getTime()) || d > maior)) maior = d;
      });
      mostrar(maior);
    });
  })();

})();
