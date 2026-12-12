# SQL Planet

Um jogo para aprender SQL jogando. A nave de um astronauta cai no planeta Kalyx e, para voltar para casa,
ele precisa conversar com os habitantes, negociar, investigar e resgatar uma piloto. Ele faz tudo isso
escrevendo comandos SQL no banco de dados do planeta.

**Jogar:** https://andrebatista.dev.br/sql-planet/

Funciona no navegador, sem instalação e sem cadastro. Basta passar o link para a turma.

---

## O que o jogo é, e o que não é

**O SQL Planet é:**

- uma introdução prática e guiada à escrita de consultas (DQL) e à manipulação de dados (DML) em SQL;
- pensado para quem está começando: cada comando novo é apresentado na hora em que a história precisa dele;
- um ambiente seguro para errar, porque comandos que estragariam o banco são desfeitos automaticamente;
- um complemento às suas aulas, para uma ou duas aulas práticas, para o laboratório ou para atividade extraclasse.

**O SQL Planet não é:**

- um curso completo de Banco de Dados: não trata de modelagem, normalização, criação de tabelas (DDL),
  chaves e restrições, índices, transações, visões ou procedimentos;
- uma cobertura completa de SQL: subconsultas, `LEFT`/`RIGHT JOIN`, `UNION` e funções de texto e data ficam de fora;
- um substituto do professor: o jogo dá dicas e mostra soluções, mas não explica o porquê com a profundidade de uma aula;
- uma ferramenta de avaliação formal: ainda não há registro do desempenho dos alunos para o professor
  (veja [Funcionalidades futuras](#funcionalidades-futuras));
- um SGBD real: o jogo usa SQLite dentro do navegador, e alguns detalhes de sintaxe podem variar em
  MySQL, PostgreSQL ou SQL Server (por exemplo, `LIMIT` é `TOP` no SQL Server).

---

## Para quem e quanto tempo

- **Público:** estudantes de cursos técnicos, tecnólogos e graduações em Computação, em disciplinas
  introdutórias de Banco de Dados. Não exige conhecimento prévio de SQL.
- **Duração:** de 1 a 2 horas para as 41 missões, dependendo da turma.
- **Equipamento:** qualquer computador com navegador atualizado. Funciona no celular, mas digitar SQL
  é bem mais confortável com teclado.
- **Idioma:** português.

---

## Conteúdo

São 41 missões divididas em 7 capítulos. Cada capítulo introduz poucos conceitos e os retoma nos seguintes.

| Capítulo | Missões | Conceitos |
|---|---|---|
| 1. A queda | 1 a 6 | `SELECT *`, escolha de colunas, `DISTINCT`, `WHERE`, `AND` |
| 2. Vale Cristal | 7 a 12 | `IS NULL`, `INSERT`, `UPDATE` |
| 3. Negócios | 13 a 19 | `OR` com parênteses, `IN`, contas no `SET`, `LIKE`, `ORDER BY`, `LIMIT`, comparações (`>`, `<`, `<>` etc.) |
| 4. O relatório | 20 a 27 | `COUNT`, `SUM`, `AVG`, `MAX`, `MIN`, `GROUP BY`, `HAVING` |
| 5. Peças e pilotos | 28 a 34 | `JOIN ... ON`, nomes qualificados (`tabela.coluna`), `JOIN` com `GROUP BY` |
| 6. O resgate | 35 a 38 | `DELETE`, `UPDATE` de várias colunas |
| 7. Decolagem | 39 a 41 | revisão: `DELETE` com `LIKE`, `UPDATE` com `IN`, consulta final |

### O banco de dados do planeta

As tabelas já existem quando o jogo começa. O aluno só consulta e altera os dados.

```
colonia   (id, nome, lider_id)
habitante (id, nome, colonia_id, especie, profissao, creditos, status)
item      (nome, proprietario_id)
```

- `habitante.colonia_id` referencia `colonia.id`;
- `colonia.lider_id` referencia `habitante.id`;
- `item.proprietario_id` referencia `habitante.id` (e é `NULL` quando o item não tem dono).

Os **valores** gravados não têm acentos (`'amigavel'`, `'medico'`), para evitar que erros de digitação
atrapalhem o aprendizado. Os textos da história têm acentuação normal.

Logo no início, o próprio aluno se cadastra na tabela `habitante` com um `INSERT`, e a partir daí passa a
ser dono de itens, ganhar e gastar créditos e aparecer nos resultados das consultas.

---

## Como o jogo corrige as respostas

- **Consultas (SELECT):** o jogo compara o resultado do aluno com o resultado esperado, e não o texto do
  comando. Por isso aceita formas equivalentes: apelidos (`AS`), outra ordem de colunas, `IN` no lugar de
  vários `OR`, `INNER JOIN` ou `JOIN` etc. A ordem das linhas só conta quando a missão pede ordenação.
- **Alterações (INSERT, UPDATE, DELETE):** o jogo compara o banco inteiro depois do comando com o estado
  esperado. Se não bater, a alteração é **desfeita** e o aluno tenta de novo. Assim, um `UPDATE` ou um
  `DELETE` sem `WHERE` vira uma lição, e não um jogo quebrado.
- **Conceito exigido:** algumas missões exigem o recurso que estão ensinando. A missão de `GROUP BY`, por
  exemplo, não aceita outra solução que chegue ao mesmo resultado sem agrupar.
- **Mensagens de erro:** os erros do banco aparecem traduzidos e explicados ("a coluna X não existe",
  "erro de sintaxe perto de...", "há 5 valores para 6 colunas"), e o jogo indica quando sobram ou faltam
  linhas ou colunas no resultado.
- Comandos de DDL (`CREATE`, `DROP`, `ALTER`) são recusados com uma explicação.

---

## Recursos para o aluno

- **Dica**, sempre disponível em cada missão.
- **Ver solução**, liberada depois de 3 tentativas sem sucesso.
- **Caderno de bordo**, que reúne a explicação de cada conceito já aprendido, para revisão.
- **Painel do banco de dados**, com tabelas e colunas sempre visíveis; um clique escreve o nome no terminal.
- **Modo livre**, para experimentar qualquer comando numa cópia do banco, sem afetar o jogo.
- **Progresso salvo** no navegador: o aluno pode fechar e continuar depois, **no mesmo computador e navegador**.
- **Recomeçar**, para apagar o progresso e jogar desde o início.
- **Skins**: o aluno escolhe a aparência do astronauta.
- Ao final, uma tela com o tempo de jogo e o número de comandos executados.

---

## Sugestões de uso em aula

- **Antes da teoria:** deixe a turma jogar o capítulo 1 e use as dúvidas que surgirem para abrir a aula sobre `SELECT` e `WHERE`.
- **Depois da teoria:** use o jogo como lista de exercícios contextualizada, um ou dois capítulos por aula.
- **Em duplas:** um aluno digita e o outro lê a missão e consulta o painel do banco. Revezem a cada capítulo.
- **Pausas para discussão** que costumam render:
  - por que `= NULL` não funciona e `IS NULL` funciona (missão 7);
  - o que aconteceria com um `UPDATE` sem `WHERE` (missões 10 e 11);
  - por que o `OR` sem parênteses traz habitantes hostis (missão 13);
  - a diferença entre `WHERE` e `HAVING` (missão 26);
  - por que é preciso escrever `habitante.nome` e `colonia.nome` num `JOIN` (missão 31);
  - por que comprar o cristal exige dois comandos: tirar os créditos e transferir o item (missões 28 e 29).
- **Modo livre como desafio:** depois de terminar, peça perguntas novas sobre o planeta. Por exemplo:
  "quantos itens cada habitante tem?", "qual colônia tem mais humanos?", "quem é dono de itens com 'cristal' no nome?".
- **Comprovação:** enquanto não há painel do professor, peça uma captura da tela final (tempo e comandos executados).

### Cuidados

- O progresso fica no navegador. Em computadores de laboratório compartilhados, outro aluno verá o jogo
  salvo; oriente a usar **Recomeçar** ao iniciar. Numa janela anônima, o progresso se perde ao fechá-la.
- O botão **Ver solução** existe para não deixar ninguém travado. Vale combinar com a turma quando usá-lo,
  e pedir que o aluno explique a solução que consultou.

---

## Privacidade

O jogo não tem cadastro e não pede e-mail, senha ou documento. O nome que o aluno digita, o progresso e os comandos
ficam só no navegador dele. Estatísticas de uso anônimas só são enviadas se o aluno clicar em "Permitir estatísticas",
e o nome e os comandos SQL nunca são enviados. O jogo não usa cookies, anúncios nem rastreadores de terceiros.
Os detalhes ficam em Menu > Privacidade, no próprio jogo, onde também é possível baixar ou apagar os dados do navegador.
Veja também a [Política de Privacidade](https://andrebatista.dev.br/sql-planet/privacidade.html) e os
[Termos de Uso](https://andrebatista.dev.br/sql-planet/termos.html).

---

## Funcionalidades futuras

- **Painel do professor:** criar turmas com um código de acesso, acompanhar em que missão cada aluno está,
  ver as missões em que a turma mais erra e exportar um relatório de desempenho.
- **Versão em inglês**, com seletor de idioma, para uso em cursos e parcerias internacionais.

---

## Sobre o projeto

O SQL Planet é resultado de um projeto de pesquisa realizado no **Instituto Federal do Triângulo Mineiro (IFTM),
campus Ituiutaba**, com apoio financeiro por meio do **Edital 014/2018**.

**Prêmio**

- **Trabalho Destaque** no IX Seminário de Iniciação Científica e Inovação Tecnológica do IFTM (IX SIN), 2019.
  [Lista de trabalhos destaque (PDF)](https://iftm.edu.br/sin/2019/download/lista_alunos_destaques_ix_sin_iftm.pdf),
  página 3, Sessão III - PIBITI IFTM.

**Publicação**

- *SQL Planet: jogo online para ensino de linguagem SQL*, de André Luiz França Batista, Aurélio Pajuaba Nehme Filho,
  Daniel Ramos Pimentel e Rodrigo Grassi Martins (IFTM, campus Ituiutaba). Artigo curto apresentado na trilha de
  Educação do XVIII SBGames (Simpósio Brasileiro de Jogos e Entretenimento Digital), Rio de Janeiro, 2019.
  [Artigo (PDF)](https://www.sbgames.org/sbgames2019/files/papers/EducacaoShort/197137.pdf)

**Certificado de Registro de Programa de Computador**

- INPI (Instituto Nacional de Propriedade Intelectual). Processo Nº: BR512023001059-6. Título: SQL Planet - jogo web para ensino de Banco de Dados. Data de publicação: 01/12/2022.

### Como citar

**ABNT (NBR 6023):**

BATISTA, André Luiz França; NEHME FILHO, Aurélio Pajuaba; PIMENTEL, Daniel Ramos; MARTINS, Rodrigo Grassi.
SQL Planet: jogo online para ensino de linguagem SQL. *In*: SIMPÓSIO BRASILEIRO DE JOGOS E ENTRETENIMENTO
DIGITAL, 18., 2019, Rio de Janeiro. **Proceedings of SBGames 2019**. Porto Alegre: Sociedade Brasileira de
Computação, 2019. p. 1220-1223. ISSN 2179-2259. Disponível em:
https://www.sbgames.org/sbgames2019/files/papers/EducacaoShort/197137.pdf.

**BibTeX:**

```bibtex
@inproceedings{batista2019sqlplanet,
  author    = {Batista, André Luiz França and Nehme Filho, Aurélio Pajuaba and Pimentel, Daniel Ramos and Martins, Rodrigo Grassi},
  title     = {{SQL Planet}: jogo online para ensino de linguagem {SQL}},
  booktitle = {Proceedings of SBGames 2019 - XVIII Simpósio Brasileiro de Jogos e Entretenimento Digital (Education Track - Short Papers)},
  address   = {Rio de Janeiro, RJ},
  publisher = {Sociedade Brasileira de Computação},
  pages     = {1220--1223},
  year      = {2019},
  issn      = {2179-2259},
  url       = {https://www.sbgames.org/sbgames2019/files/papers/EducacaoShort/197137.pdf}
}
```

---

## Créditos

<sub>As ilustrações dos personagens, as skins do astronauta, a nave, os objetos dos cenários e o planeta foram geradas com
inteligência artificial (ChatGPT) e editadas para o jogo. O céu, as montanhas e o chão são desenhos vetoriais feitos em código.
O banco de dados do jogo usa o [sql.js](https://github.com/sql-js/sql.js) (SQLite para navegadores).
Fontes: Chakra Petch, Atkinson Hyperlegible e JetBrains Mono (SIL Open Font License).</sub>

## Licença

O código do SQL Planet está sob a licença [MIT](LICENSE). O conteúdo (história, missões, textos e imagens) está sob a
licença [Creative Commons Atribuição-NãoComercial 4.0 (CC BY-NC 4.0)](LICENSE-CONTEUDO.md): você pode usar e adaptar
em aulas e materiais didáticos, dando o crédito ("SQL Planet, de André Luiz França Batista") e sem fins comerciais.

Contato: andre.iftm@gmail.com
