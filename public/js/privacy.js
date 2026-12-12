/*
 * SQL Planet - escolhas de privacidade do jogador.
 *
 * As estatísticas de uso (Umami) só são enviadas depois que a pessoa escolhe
 * "Permitir". A escolha fica registrada SÓ neste navegador, com a data, a hora
 * e a versão do aviso de privacidade em vigor. Se a versão mudar, a pergunta
 * aparece de novo.
 *
 * Nenhum dado desta escolha é enviado a servidor.
 */
(function () {
  'use strict';

  // Atualize esta data sempre que o aviso de privacidade mudar de forma relevante.
  const VERSAO_AVISO = '2026-12-12';
  // Endereço da política de privacidade completa, quando for publicada (ex.: 'privacidade.html').
  const URL_POLITICA = 'privacidade.html';

  const CHAVE = 'sqlplanet.privacidade';
  // Tudo o que o jogo guarda no navegador (usado para baixar e apagar os dados).
  const CHAVES_DO_JOGO = ['sqlplanet.save.v1.pt-BR', 'sqlplanet.skin', CHAVE];

  function ler() {
    try {
      const v = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      return v && v.versao === VERSAO_AVISO ? v : null;
    } catch (e) {
      return null;
    }
  }

  function escolher(estatisticas) {
    const registro = {
      estatisticas: estatisticas ? 'permitidas' : 'recusadas',
      versao: VERSAO_AVISO,
      data: new Date().toISOString()
    };
    try { localStorage.setItem(CHAVE, JSON.stringify(registro)); } catch (e) { /* sem armazenamento */ }
    // o próprio script do Umami deixa de enviar dados quando esta chave existe
    try {
      if (estatisticas) localStorage.removeItem('umami.disabled');
      else localStorage.setItem('umami.disabled', '1');
    } catch (e) { /* ignora */ }
    window.dispatchEvent(new CustomEvent('sqlplanet-privacidade', { detail: registro }));
    return registro;
  }

  function estatisticasPermitidas() {
    const r = ler();
    return !!(r && r.estatisticas === 'permitidas');
  }

  /** Reúne num objeto tudo o que o jogo guardou neste navegador. */
  function exportar() {
    const dados = { geradoEm: new Date().toISOString(), jogo: 'SQL Planet', armazenamentoLocal: {} };
    for (const k of CHAVES_DO_JOGO) {
      try {
        const v = localStorage.getItem(k);
        if (v === null) continue;
        let valor;
        try { valor = JSON.parse(v); } catch (e) { valor = v; }
        // o banco do jogo é binário (base64); é o planeta Kalyx com as alterações do jogador
        if (valor && typeof valor === 'object' && typeof valor.db === 'string') {
          valor = Object.assign({}, valor, { db: '(banco de dados do jogo, em base64, ' + valor.db.length + ' caracteres)' });
        }
        dados.armazenamentoLocal[k] = valor;
      } catch (e) { /* ignora */ }
    }
    return dados;
  }

  /** Apaga tudo o que o jogo guardou neste navegador. */
  function apagarTudo() {
    for (const k of CHAVES_DO_JOGO.concat(['umami.disabled'])) {
      try { localStorage.removeItem(k); } catch (e) { /* ignora */ }
    }
  }

  window.SQLPlanetPrivacy = {
    VERSAO_AVISO, URL_POLITICA, ler, escolher, estatisticasPermitidas, exportar, apagarTudo
  };
})();
