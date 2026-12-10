/*
 * Testa o roteiro completo: executa a solução de cada missão em sequência
 * e verifica que todas são aceitas. Também confere que erros comuns são
 * recusados e desfeitos.
 *
 * Uso:  npm install && npm test
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const initSqlJs = require('sql.js');
const Engine = require('../public/js/engine.js');

const root = path.join(__dirname, '..', 'public', 'js', 'content', 'pt-BR');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ['seed.js', 'ui.js', 'missions.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
}
const C = sandbox.window.SQLPlanetContent['pt-BR'];

let failures = 0;
const fail = (msg) => { failures++; console.error('  FALHOU: ' + msg); };

(async () => {
  const SQL = await initSqlJs();
  let db = Engine.createDatabase(SQL, C.seed);
  const nome = 'Teste';
  const negatives = {
    m01: ['SELECT * FROM habitante', 'DROP TABLE colonia', 'SELECT 1; SELECT 2'],
    m04: ['SELECT profissao FROM habitante GROUP BY profissao'],
    m05: ["SELECT * FROM habitante WHERE profissao = 'Engenheiro'"],
    m07: ['SELECT * FROM item WHERE proprietario_id = NULL'],
    m10: ['UPDATE item SET proprietario_id = {{pid}}', "DELETE FROM item WHERE nome = 'chave de plasma'"],
    m13: ["SELECT * FROM habitante WHERE status = 'amigavel' AND profissao = 'comerciante' OR profissao = 'minerador'"],
    m15: ['UPDATE habitante SET creditos = 300 WHERE id = {{pid}}'],
    m17: ['SELECT nome, creditos FROM habitante ORDER BY creditos'],
    m36: ['DELETE FROM habitante', "DELETE FROM habitante WHERE colonia_id = 2"]
  };
  const positivesExtra = {
    m03: ['SELECT profissao, nome FROM habitante;'],
    m13: ["SELECT * FROM habitante WHERE status = 'amigavel' AND profissao IN ('comerciante', 'minerador')"],
    m31: ["SELECT h.nome AS piloto, c.nome AS colonia FROM habitante h INNER JOIN colonia c ON c.id = h.colonia_id WHERE h.profissao = 'piloto'"]
  };

  for (const m of C.missions) {
    const info = Engine.playerInfo(db) || { pid: 20, nome };
    const vars = { nome, pid: info.pid };
    const mission = Engine.fillMission(m, vars);
    process.stdout.write(`${m.id} `);

    for (const bad of negatives[m.id] || []) {
      const before = Engine.snapshot(db);
      const r = Engine.evaluate({ SQL, db, mission, sql: Engine.fill(bad, vars), ui: C.ui });
      db = r.db;
      if (r.status === 'ok') fail(`${m.id}: comando errado foi aceito: ${bad}`);
      if (Engine.diffSnapshots(before, Engine.snapshot(db)).length) fail(`${m.id}: comando errado alterou o banco: ${bad}`);
    }
    for (const good of positivesExtra[m.id] || []) {
      const r = Engine.evaluate({ SQL, db, mission, sql: good, ui: C.ui });
      db = r.db;
      if (r.status !== 'ok') fail(`${m.id}: variação correta recusada (${r.message}): ${good}`);
    }

    const r = Engine.evaluate({ SQL, db, mission, sql: mission.solution, ui: C.ui });
    db = r.db;
    if (r.status !== 'ok') {
      fail(`${m.id}: solução recusada: ${r.message}\n    ${mission.solution}`);
      break;
    }
    if (r.result && r.result.rows.length === 0) fail(`${m.id}: a solução não retorna linhas`);
    if (process.env.VERBOSE && r.result) console.log('\n   ', JSON.stringify(r.result.rows));
  }

  const final = Engine.runSelect(db, "SELECT nome, status, colonia_id FROM habitante WHERE profissao IN ('piloto','astronauta')");
  console.log('\nTripulação final:', JSON.stringify(final.rows));
  console.log(failures ? `\n${failures} falha(s).` : `\nTodas as ${C.missions.length} missões passaram.`);
  process.exit(failures ? 1 : 0);
})();
