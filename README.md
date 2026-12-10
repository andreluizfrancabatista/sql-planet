# SQL Planet

Jogo educacional para aprender SQL, inspirado no [SQL Island](https://sql-island.informatik.uni-kl.de/).
O jogador é um astronauta cuja nave caiu no planeta Kalyx. Para voltar para casa, precisa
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

## Estrutura

```
public/                     arquivos servidos (o jogo inteiro)
  index.html
  css/style.css
  js/engine.js              motor: execução, validação, desfazer (roda também no Node)
  js/game.js                interface
  js/scenes.js              cenários e retratos em SVG
  js/content/pt-BR/         conteúdo do idioma: seed.js (banco), missions.js (roteiro), ui.js (textos)
  assets/sprites/           sprite do astronauta
  vendor/sqljs/             sql.js 1.17.0 (MIT)
  fonts/                    Chakra Petch, Atkinson Hyperlegible, JetBrains Mono (SIL OFL)
tests/run-missions.js       joga o roteiro completo e testa erros comuns
deploy/nginx-host-snippet.conf
Dockerfile, nginx.conf, docker-compose.yml
```

## Sprite do astronauta

O jogo procura `public/assets/sprites/astronauta.png`. Enquanto ele não existir, aparece o placeholder
`astronauta-placeholder.svg`.

- **Tamanho:** 256 × 384 px (proporção 2:3). Se quiser mais nitidez em telas de alta densidade, use 512 × 768 px.
- **Formato:** PNG com fundo transparente.
- **Enquadramento:** corpo inteiro, pés encostados na borda de baixo, olhando para a direita
  (os personagens com quem ele fala aparecem do lado direito da cena).

Basta salvar o arquivo com esse nome e fazer o deploy; nenhum código precisa mudar.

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
  `game_complete`, `restart`) como `CustomEvent('sqlplanet')` em `window` e via `window.SQLPlanetHooks.onEvent`.
  Um módulo futuro pode enviá-los a uma API (com nome e código de turma) sem mudar o motor.
