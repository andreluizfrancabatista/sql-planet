/*
 * SQL Planet - envio de estatísticas ao Umami.
 *
 * Além das visitas (contadas automaticamente pelo script do Umami), registra
 * eventos do jogo a partir do CustomEvent 'sqlplanet' emitido pelo game.js.
 * Não envia o nome do jogador nem os comandos SQL digitados.
 *
 * Eventos no painel do Umami (aba "Events"):
 *   jogo-iniciado                      novo jogo começou
 *   missao-concluida  { missao, numero, capitulo }
 *   jogo-concluido    { minutos, comandos }
 *   jogo-recomecado
 *   skin-trocada      { skin }
 */
(function () {
  'use strict';

  const cfg = window.SQLPlanetAnalyticsConfig || {};
  if (!cfg.websiteId) return;

  const s = document.createElement('script');
  s.defer = true;
  s.src = cfg.scriptUrl;
  s.setAttribute('data-website-id', cfg.websiteId);
  if (cfg.domains) s.setAttribute('data-domains', cfg.domains);
  document.head.appendChild(s);

  const pending = [];
  function track(name, data) {
    if (window.umami && typeof window.umami.track === 'function') {
      try { window.umami.track(name, data); } catch (e) { /* ignora */ }
    } else if (pending.length < 50) {
      pending.push([name, data]);
    }
  }
  s.addEventListener('load', () => {
    while (pending.length) {
      const [name, data] = pending.shift();
      track(name, data);
    }
  });

  const content = window.SQLPlanetContent && window.SQLPlanetContent['pt-BR'];

  window.addEventListener('sqlplanet', (e) => {
    const { type, data } = e.detail || {};
    switch (type) {
      case 'game_start':
        track('jogo-iniciado');
        break;
      case 'mission_complete': {
        const m = content && content.missions[data.index];
        track('missao-concluida', {
          missao: data.mission,
          numero: data.index + 1,
          capitulo: m ? content.chapters[m.chapter].title : ''
        });
        break;
      }
      case 'game_complete':
        track('jogo-concluido', { minutos: Math.round((data.playMs || 0) / 60000), comandos: data.attempts || 0 });
        break;
      case 'restart':
        track('jogo-recomecado');
        break;
      case 'skin_change':
        track('skin-trocada', { skin: data.skin });
        break;
      default:
        break;
    }
  });
})();
