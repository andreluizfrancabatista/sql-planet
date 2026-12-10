/*
 * SQL Planet - lista de skins do astronauta.
 *
 * Como adicionar skins:
 *   1. Coloque os PNGs nesta pasta (public/assets/sprites/skins/).
 *      Tamanho: 256 x 384 px (ou 512 x 768), fundo transparente,
 *      corpo inteiro, pés na borda de baixo, olhando para a direita.
 *   2. Deixe nesta lista uma linha para cada arquivo, com o nome exibido ao jogador.
 *
 * Linhas cujo arquivo ainda não existe são ignoradas automaticamente,
 * então pode deixar as 10 linhas mesmo que você faça menos skins.
 * A primeira skin existente da lista é a padrão.
 */
window.SQLPlanetSkins = [
  { file: 'astronauta-01.png', name: 'Skin 1' },
  { file: 'astronauta-02.png', name: 'Skin 2' },
  { file: 'astronauta-03.png', name: 'Skin 3' },
  { file: 'astronauta-04.png', name: 'Skin 4' },
  { file: 'astronauta-05.png', name: 'Skin 5' },
  { file: 'astronauta-06.png', name: 'Skin 6' },
  { file: 'astronauta-07.png', name: 'Skin 7' },
  { file: 'astronauta-08.png', name: 'Skin 8' },
  { file: 'astronauta-09.png', name: 'Skin 9' },
  { file: 'astronauta-10.png', name: 'Skin 10' }
];
