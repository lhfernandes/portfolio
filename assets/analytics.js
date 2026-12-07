// Telemetria do portfólio com Umami Cloud: sem cookies, sem dados pessoais (amigável à LGPD).
// Painel: https://cloud.umami.is. Para ativar, cole o Website ID do site em WEBSITE_ID.
// Só mede no endereço publicado (DOMAINS): testes locais e o CI não geram visitas.
// Para não contar as próprias visitas, rode uma vez no console do navegador:
//   localStorage.setItem('umami.disabled', 1)
(function () {
  var WEBSITE_ID = '1c11ca28-d4a1-483d-a32b-8b1d5dc8d291';
  var DOMAINS = ['lhfernandes.github.io'];
  var SRC = 'https://cloud.umami.is/script.js';

  var queue = [];
  function track(name, data) {
    if (window.umami && window.umami.track) { try { window.umami.track(name, data); } catch (e) {} }
    else if (queue.length < 50) queue.push([name, data]);
  }
  window.portfolioTrack = track;

  if (WEBSITE_ID && DOMAINS.indexOf(location.hostname) !== -1) {
    var s = document.createElement('script');
    s.defer = true; s.src = SRC;
    s.setAttribute('data-website-id', WEBSITE_ID);
    s.setAttribute('data-domains', DOMAINS.join(','));
    s.setAttribute('data-do-not-track', 'true');
    s.onload = function () { var q = queue; queue = []; q.forEach(function (e) { track(e[0], e[1]); }); };
    document.head.appendChild(s);
  }

  var lang = document.documentElement.lang.indexOf('pt') === 0 ? 'pt' : 'en';
  function where(el) {
    var sec = el.closest('header') ? 'menu' : el.closest('footer') ? 'rodape' : null;
    if (sec) return sec;
    var s = el.closest('section[id], section[aria-labelledby]');
    if (!s) return 'topo';
    if (s.classList.contains('hero')) return 'topo';
    return name(s);
  }
  // mesmos nomes de seção em PT e EN, para somar os dois idiomas no painel
  var ALIAS = { 'end-title': 'contato', results: 'resultados', cases: 'casos', career: 'trajetoria' };
  function sid(id) { return ALIAS[id] || id; }
  function name(el) { return sid(el.id || el.getAttribute('aria-labelledby') || 'pagina'); }

  // cliques (delegação: não depende da ordem de carregamento dos outros scripts)
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a, button');
    if (!el) return;
    var href = el.getAttribute('href') || '';
    if (/linkedin\.com/.test(href)) return track('linkedin', { local: where(el), idioma: lang });
    if (el.classList.contains('lang')) return track('idioma', { de: lang, para: lang === 'pt' ? 'en' : 'pt' });
    if (el.hasAttribute('data-copy')) return track('copiar-resumo', { local: where(el), idioma: lang });
    if (el.id === 'replay') return track('pipeline-rodar-de-novo', { idioma: lang });
    if (el.id === 'map-replay') return track('mapa-ver-de-novo', { idioma: lang });
    if (el.dataset && el.dataset.stage !== undefined && el.closest('.map-stages'))
      return track('mapa-etapa', { etapa: Number(el.dataset.stage) + 1, nome: el.textContent.replace(/^\d+/, '').trim(), idioma: lang });
    if (href.charAt(0) === '#' && el.closest('header nav')) return track('menu', { secao: sid(href.slice(1)), idioma: lang });
  });

  // tema (o botão dispara 'themechange')
  document.addEventListener('themechange', function (e) { track('tema', { tema: e.detail, idioma: lang }); });

  // primeira vez que o visitante gira o mapa 3D
  var rotated = false;
  document.addEventListener('pointerdown', function (e) {
    if (rotated || !e.target || e.target.id !== 'stack-canvas') return;
    rotated = true; track('mapa-girar', { dispositivo: e.pointerType || 'mouse', idioma: lang });
  });

  // até onde a pessoa leu: cada seção conta uma vez por visita
  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = name(en.target);
        io.unobserve(en.target);
        if (seen[id]) return;
        seen[id] = 1; track('secao-vista', { secao: id, idioma: lang });
      });
    }, { rootMargin: '0px 0px -40% 0px' });
    function observe() {
      [].forEach.call(document.querySelectorAll('main section[id], main section[aria-labelledby], main [id^="case-"]'), function (el) { io.observe(el); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observe); else observe();
  }
})();
