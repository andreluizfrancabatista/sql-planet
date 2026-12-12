# SQL Planet - guia de desenvolvimento

Documentação técnica: estrutura do código, sprites, testes e deploy. Para professores, veja o [README](README.md).

Jogo educacional para aprender SQL. O jogador é um astronauta cuja nave caiu no planeta Kalyx. Para voltar para casa, precisa
cumprir 41 missões em 7 capítulos, escrevendo comandos SQL no banco de dados do planeta.

Foco: **DQL** (SELECT) e **DML** (INSERT, UPDATE, DELETE). DDL não faz parte do jogo: as tabelas já existem.
Duração prevista: 1 a 2 horas.

| Capítulo | Conceitos |
|---|---|
| 1. A queda | `SELECT *`, seleção de colunas, `DISTINCT`, `WHERE`, `AND` |
| 2. Vale Cristal | `IS NULL`, `INSERT`, `UPDATE` |
| 3. Negócios | `OR` com parênteses, `IN`, contas no `SET`, `LIKE`, `ORDER BY`, `LIMIT`, comparações |
| 4. O relatório | `COUNT`, `SUM`, `AVG`, `MAX`, `MIN`, `GROUP BY`, `HAVING` |
| 5. Peças e pilotos | `JOIN ... ON`, `JOIN` com `GROUP BY` |
| 6. O resgate | `DELETE`, `UPDATE` de várias colunas |
| 7. Decolagem | revisão |

## Como funciona

- O banco de cada jogador é um **SQLite rodando no navegador** (sql.js / WebAssembly).
  Cada aba tem seu próprio banco, então vários alunos jogam ao mesmo tempo sem interferir uns nos outros,
  e o servidor só entrega arquivos estáticos.
- O progresso fica salvo no `localStorage` do navegador (o aluno pode fechar e continuar depois).
- Missões de consulta comparam o resultado do aluno com o de uma consulta esperada
  (aceitando apelidos, outra ordem de colunas e formas equivalentes, como `IN` no lugar de `OR`).
- Missões de alteração comparam o banco inteiro depois do comando com o banco esperado.
  Se não bater (por exemplo, um `UPDATE` sem `WHERE`), a alteração é desfeita automaticamente.
- Dica disponível sempre; a solução é liberada após 3 tentativas sem sucesso.
- **Modo livre**: o aluno experimenta qualquer comando numa cópia do banco, sem afetar o jogo.
- **Caderno de bordo**: reúne os conceitos já aprendidos.
- **Recomeçar**: botão na barra superior apaga o progresso e volta ao início (pede confirmação).

## Estrutura

```
public/                     arquivos servidos (o jogo inteiro)
  index.html
  css/style.css
  js/engine.js              motor: execução, validação, desfazer (roda também no Node)
  js/game.js                interface
  js/scenes.js              cenários e retratos em SVG
  js/content/pt-BR/         conteúdo do idioma: seed.js (banco), missions.js (roteiro), ui.js (textos)
  assets/sprites/           placeholder e skins do astronauta (skins/)
  vendor/sqljs/             sql.js 1.17.0 (MIT)
  fonts/                    Chakra Petch, Atkinson Hyperlegible, JetBrains Mono (SIL OFL)
tests/run-missions.js       joga o roteiro completo e testa erros comuns
deploy/nginx-host-snippet.conf
Dockerfile, nginx.conf, docker-compose.yml
```

## Skins do astronauta

O jogador escolhe a skin na tela inicial ou em Menu > Trocar a skin do astronauta. A escolha fica salva
no navegador e não se perde ao recomeçar o jogo.

- **Onde colocar:** `public/assets/sprites/skins/`
- **Nomes dos arquivos:** `astronauta-01.png` a `astronauta-10.png`
- **Lista e nomes exibidos:** `public/assets/sprites/skins/skins.js` (uma linha por skin; para mais de 10, acrescente linhas).
  Linhas cujo arquivo não existe são ignoradas, então não é preciso apagar nada se você fizer menos skins.
  A primeira skin existente é a padrão.
- **Tamanho:** 256 × 384 px (proporção 2:3); para mais nitidez, 512 × 768 px.
- **Formato:** PNG com fundo transparente, corpo inteiro, pés na borda de baixo, olhando para a direita.

Enquanto nenhuma skin existir, o jogo usa o placeholder `public/assets/sprites/astronauta-placeholder.svg`.

## Sprites dos personagens

Pasta: `public/assets/sprites/personagens/`. Arquivos: `aria.png`, `tobias.png`, `oskar.png`, `bip.png`, `nix.png`,
`aurora.png`, `mira.png`. PNG transparente, corpo inteiro, pés na borda de baixo, olhando para a esquerda,
cerca de 512 px de altura. Configuração (e opção de espelhar) em `personagens.js`, na mesma pasta.
Personagem sem arquivo continua com o desenho simples gerado pelo código.

Se um recorte vier com borda branca, pontinhos soltos ou contorno serrilhado, rode
`python3 tools/limpar-sprites.py public/assets/sprites/personagens/*.png`
(requer `pip install pillow numpy scipy`). O script sobrescreve os arquivos; os originais ficam no histórico do git.

## Imagens dos cenários (nave e objetos)

Imagens opcionais que substituem os desenhos vetoriais:

- `public/assets/sprites/nave/`: `nave-caida.png`, `nave-consertada.png`, `nave-decolando.png`
  (arquivos `-00`, `-01`, `-02` são variações; para testar uma, copie-a por cima do nome principal).
- `public/assets/sprites/cenarios/`: `vale-domos-cristais.png`, `dunas-mercado.png`, `cratera-prisao.png`, `planeta-kalyx.png`.

Cada pasta tem um LEIA-ME.md. Posições e tamanhos ficam no objeto `IMAGES` de `public/js/scenes.js`
(`box: [x, y, largura, altura]`, num cenário de 1200 x 520); a imagem é encaixada mantendo a proporção.
Os objetos ficam no centro da cena, entre o astronauta e o personagem, a faixa visível em qualquer tela.

## Privacidade

- `public/js/privacy.js`: escolha do jogador sobre as estatísticas (com data, hora e `VERSAO_AVISO`), exportar e apagar
  os dados do navegador. Ao mudar o aviso de privacidade, atualize `VERSAO_AVISO`: o jogo pergunta de novo.
- `public/js/analytics.js`: o Umami só carrega depois de "Permitir estatísticas".
- `public/privacidade.html` e `public/termos.html`: Política de Privacidade e Termos de Uso publicados.
  Ao mudar a política, atualize a data nela e `VERSAO_AVISO`.
- `docs/plano-de-resposta-a-incidentes.md` e `docs/manutencao-de-dados.md` (prazo de 12 meses): uso interno, não vão para o site.
- `LICENSE` (código, MIT), `LICENSE-CONTEUDO.md` (conteúdo, CC BY-NC 4.0) e `TERCEIROS.md` (componentes de terceiros).

## Modo de teste

Acrescente `?missao=N` ao endereço para abrir direto na missão N, com o banco no estado em que estaria
(as missões anteriores são resolvidas automaticamente). `?missao=42` abre a tela final.
Nesse modo nada é salvo no navegador e nada é enviado ao Umami.

## Sobre o projeto

O SQL Planet é resultado de um projeto de pesquisa realizado no Instituto Federal do Triângulo Mineiro (IFTM),
campus Ituiutaba, com apoio financeiro por meio do Edital 014/2018. O projeto foi premiado como Trabalho Destaque
no IX Seminário de Iniciação Científica e Inovação Tecnológica do IFTM (IX SIN), em 2019
([lista de premiados](https://iftm.edu.br/sin/2019/download/lista_alunos_destaques_ix_sin_iftm.pdf), página 3,
Sessão III - PIBITI IFTM).

Artigo apresentado no SBGames 2019:
[PDF](https://www.sbgames.org/sbgames2019/files/papers/EducacaoShort/197137.pdf).

No jogo, essas informações ficam no rodapé, na tela inicial e em Menu > Sobre o projeto.

## Estatísticas de acesso (Umami)

1. No Umami (https://stats.andrebatista.dev.br), crie um site "SQL Planet" com o domínio `andrebatista.dev.br`.
2. Copie o Website ID para `websiteId` em `public/js/analytics-config.js`.
3. Commit, push e, na VPS, `git pull && docker compose up -d --build`.

Com `websiteId` vazio, nada é enviado. Só acessos vindos de `andrebatista.dev.br` são contados.
Além das visitas, o jogo registra os eventos `jogo-iniciado`, `missao-concluida` (missão, número e capítulo),
`jogo-concluido` (minutos e comandos), `jogo-recomecado` e `skin-trocada`. Nome do jogador e comandos SQL não são enviados.

## Rodar localmente

```bash
npm install        # só para os testes
npm test           # joga as 41 missões no motor
npm run dev        # abre em http://localhost:8080
```

## Deploy na VPS (andrebatista.dev.br/sql-planet/)

1. Na VPS, clone o repositório (uma única vez) e suba o container:
   ```bash
   cd /root
   git clone https://github.com/andreluizfrancabatista/sql-planet.git
   cd sql-planet
   docker compose up -d --build
   ```
   O container escuta só em `127.0.0.1:8090`. Se essa porta já estiver em uso, troque em `docker-compose.yml`
   e no `proxy_pass` do passo 2.

2. No Nginx do host (`/etc/nginx/sites-available/andrebatista`), cole os blocos de
   `deploy/nginx-host-snippet.conf` dentro do `server` HTTPS e acrescente a exceção
   `(?!/sql-planet/)` na regex de cache da linha ~47, ao lado de `(?!/horarios-escolares/)`. Depois:
   ```bash
   nginx -t && systemctl reload nginx
   ```

3. Atualizações seguem o fluxo de sempre:
   ```bash
   cd /root/sql-planet && git pull && docker compose up -d --build
   ```

## Preparado para o futuro

- **Inglês:** crie `public/js/content/en/` com `seed.js`, `missions.js` e `ui.js` nas mesmas chaves e troque
  os `<script>` (ou adicione um seletor de idioma). O motor não depende de idioma.
- **Painel do professor:** o jogo emite eventos (`game_start`, `mission_start`, `attempt`, `mission_complete`,
  `game_complete`, `restart`, `skin_change`) como `CustomEvent('sqlplanet')` em `window` e via `window.SQLPlanetHooks.onEvent`.
  Um módulo futuro pode enviá-los a uma API (com nome e código de turma) sem mudar o motor.
