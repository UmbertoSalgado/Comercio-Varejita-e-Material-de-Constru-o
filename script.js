// Comercial Vitória — site de amostra
// 1) Status "Aberto agora" conforme o horário da loja
// 2) Destaque do dia atual na tabela de horários
// 3) Reveal on scroll (uma vez só, não desfaz ao subir)
// 4) Contadores de números
// 5) Menu mobile + topo que esconde ao rolar para baixo

(function () {
  'use strict';

  // ---------- 1 e 2) Horários: seg-sex 07:30-17:30, sáb 07:30-12:00, dom fechado ----------
  var HORARIOS = {
    0: null,                                   // domingo
    1: [7.5, 17.5], 2: [7.5, 17.5], 3: [7.5, 17.5],
    4: [7.5, 17.5], 5: [7.5, 17.5],
    6: [7.5, 12]                               // sábado
  };

  function atualizarStatus() {
    var agora = new Date();
    var dia = agora.getDay();
    var hora = agora.getHours() + agora.getMinutes() / 60;
    var hoje = HORARIOS[dia];
    var aberto = !!(hoje && hora >= hoje[0] && hora < hoje[1]);
    var texto = aberto ? 'Aberto agora' : 'Fechado no momento';

    ['status-loja', 'status-loja-2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = texto;
      el.classList.toggle('aberto', aberto);
      el.classList.toggle('fechado', !aberto);
    });

    var linha = document.querySelector('.tabela-horarios tr[data-dia="' + dia + '"]');
    if (linha) linha.classList.add('hoje');
  }

  // ---------- 3) Reveal on scroll (uma vez) ----------
  function iniciarReveal() {
    if (/[?&]fixo=1/.test(location.search)) {
      document.body.classList.add('fixo');
      return;
    }
    var alvos = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      alvos.forEach(function (el) { el.classList.add('visivel'); });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visivel');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    alvos.forEach(function (el) { obs.observe(el); });
  }

  // ---------- 4) Contadores ----------
  function animarContador(el) {
    var alvo = parseInt(el.getAttribute('data-contar'), 10);
    var prefixo = el.getAttribute('data-prefixo') || '';
    var inicio = null;
    var DURACAO = 1600;
    function passo(ts) {
      if (!inicio) inicio = ts;
      var p = Math.min((ts - inicio) / DURACAO, 1);
      var suave = 1 - Math.pow(1 - p, 3);
      var valor = Math.round(alvo * suave);
      el.textContent = prefixo + valor.toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  function iniciarContadores() {
    var els = document.querySelectorAll('[data-contar]');
    if (/[?&]fixo=1/.test(location.search)) {
      els.forEach(function (el) {
        var alvo = parseInt(el.getAttribute('data-contar'), 10);
        var prefixo = el.getAttribute('data-prefixo') || '';
        el.textContent = prefixo + alvo.toLocaleString('pt-BR');
      });
      return;
    }
    if (!('IntersectionObserver' in window)) {
      els.forEach(animarContador);
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          animarContador(e.target);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { obs.observe(el); });
  }

  // ---------- 5) Menu mobile + topo escondendo ----------
  function iniciarMenu() {
    var botao = document.getElementById('hamburguer');
    var menu = document.getElementById('menu');
    if (botao && menu) {
      botao.addEventListener('click', function () {
        var aberto = menu.classList.toggle('aberto');
        botao.classList.toggle('aberto', aberto);
        botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          menu.classList.remove('aberto');
          botao.classList.remove('aberto');
        });
      });
    }

    var topo = document.getElementById('topo');
    var ultima = window.scrollY;
    window.addEventListener('scroll', function () {
      var atual = window.scrollY;
      if (atual > ultima && atual > 140 && !menu.classList.contains('aberto')) {
        topo.classList.add('escondido');
      } else {
        topo.classList.remove('escondido');
      }
      ultima = atual;
    }, { passive: true });
  }

  atualizarStatus();
  iniciarReveal();
  iniciarContadores();

  // ---------- 6) Rolagem animada ao tocar no menu ----------
  function iniciarRolagem() {
    function ease(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        var alvo = id === '#inicio' ? document.body : document.querySelector(id);
        if (!alvo) return;
        e.preventDefault();
        var topoPos = id === '#inicio' ? 0 : alvo.getBoundingClientRect().top + window.scrollY - 76;
        var ini = window.scrollY, dist = topoPos - ini;
        var dur = Math.min(1400, Math.max(700, Math.abs(dist) * 0.6));
        var t0 = null;
        function passo(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          window.scrollTo(0, ini + dist * ease(p));
          if (p < 1) requestAnimationFrame(passo);
        }
        requestAnimationFrame(passo);
      });
    });
  }

  iniciarRolagem();
  iniciarMenu();
  setInterval(atualizarStatus, 60000);
})();
