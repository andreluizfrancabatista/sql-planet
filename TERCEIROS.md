# Componentes de terceiros

Componentes distribuídos junto com o SQL Planet e suas licenças.

| Componente | Uso no jogo | Licença | Arquivo da licença |
|---|---|---|---|
| [sql.js](https://github.com/sql-js/sql.js) 1.17.0 (inclui o SQLite, de domínio público) | banco de dados SQLite no navegador | MIT | `public/vendor/sqljs/LICENSE` |
| Chakra Petch | fonte dos títulos e botões | SIL Open Font License 1.1 | `public/fonts/LICENSE-chakra-petch.txt` |
| Atkinson Hyperlegible | fonte do texto | SIL Open Font License 1.1 | `public/fonts/LICENSE-atkinson-hyperlegible.txt` |
| JetBrains Mono | fonte do terminal SQL | SIL Open Font License 1.1 | `public/fonts/LICENSE-jetbrains-mono.txt` |

Todos são servidos pelo próprio site: o jogo não carrega bibliotecas, fontes ou scripts de servidores de terceiros.
O único serviço externo ao jogo é o Umami (estatísticas), instalado no mesmo servidor do projeto e carregado
apenas com a permissão do jogador.

Ferramentas usadas só no desenvolvimento (não vão para o site): `sql.js` via npm, nos testes (`tests/`).

As ilustrações dos personagens, das skins, da nave e dos objetos dos cenários foram geradas com o ChatGPT.
