/*
 * SQL Planet - configuração do Umami (estatísticas de acesso).
 *
 * 1. No painel do Umami (https://stats.andrebatista.dev.br), crie um site
 *    "SQL Planet" com o domínio andrebatista.dev.br.
 * 2. Copie o "Website ID" e cole abaixo, em websiteId.
 *
 * Com websiteId vazio, nada é carregado nem enviado.
 */
window.SQLPlanetAnalyticsConfig = {
  websiteId: 'd9e61df5-4aae-4a79-a11f-de43d908ef7a',
  scriptUrl: 'https://stats.andrebatista.dev.br/script.js',
  // só conta acessos vindos deste domínio (testes locais não entram nas estatísticas)
  domains: 'andrebatista.dev.br'
};
