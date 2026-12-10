/*
 * SQL Planet - motor do jogo.
 *
 * Independente da interface: roda no navegador e também no Node
 * (usado pelos testes em tests/run-missions.js).
 *
 * Ideias principais:
 *  - Cada jogador tem um banco SQLite próprio (sql.js) na memória da aba.
 *  - Missões 'select' comparam o resultado do jogador com o resultado da
 *    consulta esperada (ignorando nomes e ordem das colunas e, salvo
 *    indicação, a ordem das linhas).
 *  - Missões 'modify' comparam o banco inteiro depois do comando do jogador
 *    com o banco que resultaria do comando esperado. Se não bater, a
 *    alteração é desfeita para que o jogo nunca fique num estado impossível.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SQLPlanetEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ALLOWED = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'];
  const DDL = ['CREATE', 'DROP', 'ALTER', 'TRUNCATE', 'RENAME'];

  /* ---------- texto e análise do comando ---------- */

  function fill(text, vars) {
    if (typeof text !== 'string') return text;
    return text.replace(/\{\{(\w+)\}\}/g, (m, k) => (vars && vars[k] !== undefined ? String(vars[k]) : m));
  }

  function fillMission(mission, vars) {
    const out = {};
    for (const k of Object.keys(mission)) {
      const v = mission[k];
      if (typeof v === 'string') out[k] = fill(v, vars);
      else out[k] = v;
    }
    return out;
  }

  /** Remove comentários e substitui o conteúdo de textos entre aspas, para análise. */
  function mask(sql) {
    let out = '';
    let i = 0;
    const n = sql.length;
    while (i < n) {
      const c = sql[i];
      const d = sql[i + 1];
      if (c === '-' && d === '-') {
        while (i < n && sql[i] !== '\n') i++;
        out += ' ';
      } else if (c === '/' && d === '*') {
        i += 2;
        while (i < n && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
        i += 2;
        out += ' ';
      } else if (c === "'" || c === '"' || c === '`') {
        const q = c;
        out += q;
        i++;
        while (i < n) {
          if (sql[i] === q && sql[i + 1] === q) { i += 2; out += '__'; continue; }
          if (sql[i] === q) break;
          out += '_';
          i++;
        }
        out += q;
        i++;
      } else {
        out += c;
        i++;
      }
    }
    return out;
  }

  /**
   * Analisa o comando: verbo, se há mais de um comando, se é permitido.
   * Retorna { sql, masked, verb, error } onde error é uma chave da interface.
   */
  function analyze(raw) {
    const sql = String(raw || '').trim();
    if (!sql) return { error: 'empty' };
    let masked = mask(sql).trim();
    // remove ponto e vírgula final (um ou mais)
    while (masked.endsWith(';')) masked = masked.slice(0, -1).trimEnd();
    if (!masked.trim()) return { error: 'empty' };
    if (masked.includes(';')) return { error: 'multiple' };
    const cleanSql = sql.slice(0, sql.length).replace(/;+\s*$/, '');
    const first = (masked.match(/^\s*\(?\s*([A-Za-z]+)/) || [])[1];
    let verb = first ? first.toUpperCase() : '';
    const lower = masked.toLowerCase();
    if (verb === 'WITH') {
      if (/\brecursive\b/.test(lower) || /\b(insert|update|delete)\b/.test(lower)) return { error: 'notAllowed' };
      verb = 'SELECT';
    }
    if (DDL.includes(verb)) return { error: 'forbidden' };
    if (!ALLOWED.includes(verb)) return { error: 'notAllowed' };
    if (verb === 'INSERT' && /^\s*insert\s+or\b/.test(lower)) return { error: 'notAllowed' };
    return { sql: cleanSql, masked: lower, verb };
  }

  /* ---------- banco ---------- */

  function createDatabase(SQL, seed, bytes) {
    if (bytes) return new SQL.Database(bytes);
    const db = new SQL.Database();
    db.exec(seed);
    return db;
  }

  function cloneDatabase(SQL, db) {
    return new SQL.Database(db.export());
  }

  function runSelect(db, sql) {
    const stmt = db.prepare(sql);
    try {
      const columns = stmt.getColumnNames();
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.get());
        if (rows.length > 5000) break;
      }
      return { columns, rows };
    } finally {
      stmt.free();
    }
  }

  function runModify(db, sql) {
    db.run(sql);
    return db.getRowsModified();
  }

  function tables(db) {
    const r = runSelect(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
    return r.rows.map((x) => x[0]);
  }

  function normValue(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return Math.round(v * 10) / 10;
    if (v instanceof Uint8Array) return Array.from(v).join(',');
    return String(v);
  }

  function snapshot(db) {
    const snap = {};
    for (const t of tables(db)) {
      const r = runSelect(db, `SELECT * FROM "${t}"`);
      snap[t] = r.rows.map((row) => JSON.stringify(row.map(normValue))).sort();
    }
    return snap;
  }

  function diffSnapshots(a, b) {
    const names = new Set([...Object.keys(a), ...Object.keys(b)]);
    const diff = [];
    for (const t of names) {
      const x = a[t] || [];
      const y = b[t] || [];
      if (x.length !== y.length || x.some((v, i) => v !== y[i])) diff.push(t);
    }
    return diff;
  }

  function playerInfo(db) {
    try {
      const r = runSelect(db, "SELECT id, nome FROM habitante WHERE profissao = 'astronauta' ORDER BY id LIMIT 1");
      if (r.rows.length) return { pid: r.rows[0][0], nome: r.rows[0][1] };
    } catch (e) { /* ignora */ }
    return null;
  }

  /* ---------- comparação de resultados ---------- */

  function permutations(n) {
    const res = [];
    const a = [...Array(n).keys()];
    const permute = (k) => {
      if (k === n) { res.push(a.slice()); return; }
      for (let i = k; i < n; i++) {
        [a[k], a[i]] = [a[i], a[k]];
        permute(k + 1);
        [a[k], a[i]] = [a[i], a[k]];
      }
    };
    permute(0);
    return res;
  }

  /**
   * Compara o resultado do jogador com o esperado.
   * Retorna { ok, reason, got, exp }.
   */
  function compareResults(user, expected, orderBy) {
    const uc = user.columns.length;
    const ec = expected.columns.length;
    if (uc !== ec) return { ok: false, reason: 'cols', got: uc, exp: ec };
    if (user.rows.length !== expected.rows.length) {
      return { ok: false, reason: 'rows', got: user.rows.length, exp: expected.rows.length };
    }
    const expSorted = expected.rows.map((r) => JSON.stringify(r.map(normValue))).sort();
    const perms = uc <= 6 ? permutations(uc) : [[...Array(uc).keys()]];
    for (const p of perms) {
      const permuted = user.rows.map((r) => p.map((i) => normValue(r[i])));
      const sorted = permuted.map((r) => JSON.stringify(r)).sort();
      if (sorted.every((v, i) => v === expSorted[i])) {
        if (orderBy) {
          const vals = permuted.map((r) => r[orderBy.col]);
          for (let i = 1; i < vals.length; i++) {
            const a = vals[i - 1];
            const b = vals[i];
            if (orderBy.dir === 'desc' ? a < b : a > b) return { ok: false, reason: 'order' };
          }
        }
        return { ok: true };
      }
    }
    return { ok: false, reason: 'values' };
  }

  function checkRequirements(masked, mission) {
    for (const r of mission.require || []) {
      if (!new RegExp(r.re, 'i').test(masked)) return r.msg;
    }
    return null;
  }

  function translateError(err, ui) {
    const msg = String((err && err.message) || err);
    for (const [re, pt] of (ui && ui.sqliteErrors) || []) {
      if (re.test(msg)) return msg.replace(re, pt).replace(/^.*?(?=\S)/, '');
    }
    return msg;
  }

  /* ---------- avaliação de uma tentativa ---------- */

  /**
   * Executa o comando do jogador e avalia a missão.
   * ctx: { SQL, db, mission (já preenchida), sql, ui }
   * Retorna { status: 'ok'|'fail'|'info'|'error', message, result, changes, db }
   * `db` pode ser um novo objeto (quando a alteração é desfeita): o chamador deve usá-lo.
   */
  function evaluate(ctx) {
    const { SQL, mission, ui } = ctx;
    let db = ctx.db;
    const a = analyze(ctx.sql);
    if (a.error) return { status: 'error', message: ui[a.error], db };

    if (a.verb === 'SELECT') {
      let result;
      try {
        result = runSelect(db, a.sql);
      } catch (e) {
        return { status: 'error', message: ui.sqlError + ' ' + translateError(e, ui), db };
      }
      if (mission.type !== 'select') {
        return { status: 'info', message: ui.expectModifyGotSelect(mission.verb || 'de alteração'), result, db };
      }
      const expected = runSelect(db, mission.expected);
      const cmp = compareResults(result, expected, mission.orderBy);
      if (!cmp.ok) {
        let message = ui.valuesMismatch;
        if (cmp.reason === 'cols') message = ui.colsMismatch(cmp.got, cmp.exp);
        else if (cmp.reason === 'rows') message = ui.rowsMismatch(cmp.got, cmp.exp);
        else if (cmp.reason === 'order') message = ui.orderMismatch;
        return { status: 'fail', message, result, db };
      }
      const reqMsg = checkRequirements(a.masked, mission);
      if (reqMsg) return { status: 'fail', message: reqMsg, result, db };
      return { status: 'ok', message: ui.ok, result, db };
    }

    // INSERT / UPDATE / DELETE
    const before = db.export();
    const rollback = () => {
      try { db.close(); } catch (e) { /* ignora */ }
      return new SQL.Database(before);
    };
    let changes;
    try {
      changes = runModify(db, a.sql);
    } catch (e) {
      db = rollback();
      return { status: 'error', message: ui.sqlError + ' ' + translateError(e, ui), db };
    }

    if (mission.type === 'select') {
      db = rollback();
      return { status: 'fail', message: ui.expectSelectGotModify, changes, db };
    }
    if (mission.verb && mission.verb !== a.verb) {
      db = rollback();
      return { status: 'fail', message: ui.wrongVerb(a.verb, mission.verb), changes, db };
    }
    if (changes === 0) {
      db = rollback();
      return { status: 'fail', message: ui.noRowsChanged, changes, db };
    }

    if (mission.type === 'modify') {
      const expDb = new SQL.Database(before);
      let diff;
      try {
        runModify(expDb, mission.expected);
        diff = diffSnapshots(snapshot(db), snapshot(expDb));
      } finally {
        expDb.close();
      }
      if (diff.length) {
        db = rollback();
        return { status: 'fail', message: ui.modifyMismatch(diff.join(', ')), changes, db };
      }
    } else if (mission.type === 'custom') {
      let passed = false;
      try {
        const r = runSelect(db, mission.check);
        passed = !!(r.rows[0] && r.rows[0][0]);
      } catch (e) { passed = false; }
      if (!passed) {
        db = rollback();
        return { status: 'fail', message: ui.customMismatch, changes, db };
      }
    }

    const reqMsg = checkRequirements(a.masked, mission);
    if (reqMsg) {
      db = rollback();
      return { status: 'fail', message: reqMsg, changes, db };
    }
    return { status: 'ok', message: ui.ok, changes, db };
  }

  /** Modo livre: executa sem avaliar (em uma cópia do banco, controlada pelo chamador). */
  function runFree(db, raw, ui) {
    const a = analyze(raw);
    if (a.error) return { status: 'error', message: ui[a.error] };
    try {
      if (a.verb === 'SELECT') return { status: 'info', message: ui.sandboxDone, result: runSelect(db, a.sql) };
      const changes = runModify(db, a.sql);
      return { status: 'info', message: ui.sandboxDone, changes };
    } catch (e) {
      return { status: 'error', message: ui.sqlError + ' ' + translateError(e, ui) };
    }
  }

  /* ---------- utilidades de persistência ---------- */

  function bytesToBase64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return typeof btoa === 'function' ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64');
  }

  function base64ToBytes(b64) {
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  return {
    fill, fillMission, mask, analyze, createDatabase, cloneDatabase,
    runSelect, runModify, snapshot, diffSnapshots, playerInfo,
    compareResults, evaluate, runFree, translateError,
    bytesToBase64, base64ToBytes
  };
});
