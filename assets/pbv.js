/* PB Venda + — animação protegida por senha.
   O arquivo .enc é cifrado com AES-GCM; a chave vem da senha por PBKDF2.
   Sem a senha não há vídeo nenhum no código da página, só bytes cifrados. */
(function () {
  'use strict';

  /* ---- barras da evolução dos testes ---- */
  var ev = document.querySelector('.ev');
  if (ev) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); o.unobserve(e.target); }
        });
      }, { threshold: 0.3 }).observe(ev);
    } else {
      ev.classList.add('is-in');
    }
  }

  /* ---- animação ---- */
  var lock = document.getElementById('lock');
  if (!lock) return;
  var form = lock.querySelector('.lock-form');
  var input = lock.querySelector('input');
  var botao = lock.querySelector('button');
  var msg = lock.querySelector('.lock-msg');
  var video = lock.querySelector('video');
  var fonte = lock.dataset.src;

  function aviso(txt, ok) {
    msg.textContent = txt;
    msg.classList.toggle('ok', !!ok);
  }

  async function abrir(senha) {
    if (!window.crypto || !crypto.subtle) {
      aviso('A animação precisa de uma conexão segura. Abra a página publicada em https.');
      return;
    }
    aviso('Abrindo…', true);
    botao.disabled = true;
    try {
      var b64 = (await (await fetch(fonte)).text()).trim();
      var bin = atob(b64);
      var u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      var buf = u8.buffer;
      var iteracoes = new DataView(buf).getUint32(4);
      var salt = u8.slice(8, 24), iv = u8.slice(24, 36), corpo = u8.slice(36);
      var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
      var chave = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: salt, iterations: iteracoes, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      var claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, chave, corpo);
      video.src = URL.createObjectURL(new Blob([claro], { type: 'video/mp4' }));
      video.load();
      await video.play().catch(function () {});
      lock.classList.add('is-open');
      aviso('', true);
    } catch (e) {
      aviso('Senha incorreta.');
    }
    botao.disabled = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var s = input.value.trim();
    if (!s) { aviso('Digite a senha.'); return; }
    abrir(s);
  });
})();
