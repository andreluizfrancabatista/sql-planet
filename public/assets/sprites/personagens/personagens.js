/*
 * SQL Planet - sprites dos personagens que conversam com o jogador.
 *
 * Coloque os PNGs nesta pasta (public/assets/sprites/personagens/) com os nomes abaixo.
 * Formato: PNG com fundo transparente, corpo inteiro, pés na borda de baixo,
 * olhando para a ESQUERDA (eles ficam do lado direito da cena, de frente para o astronauta).
 * Altura sugerida: cerca de 512 px (a largura pode variar).
 *
 * Se um arquivo não existir, o jogo usa o desenho simples gerado pelo código.
 * Se algum personagem vier olhando para a direita, troque espelhar para true.
 */
window.SQLPlanetCharacterSprites = {
  aria:   { file: 'aria.png',   espelhar: false },  // computador de bordo (holograma flutuante)
  tobias: { file: 'tobias.png', espelhar: false },  // engenheiro
  oskar:  { file: 'oskar.png',  espelhar: false },  // xerife
  bip:    { file: 'bip.png',    espelhar: false },  // robô comerciante Bip-42
  nix:    { file: 'nix.png',    espelhar: false },  // comerciante das Dunas de Prata
  aurora: { file: 'aurora.png', espelhar: false },  // governante do Vale Cristal
  mira:   { file: 'mira.png',   espelhar: false }   // piloto
};
