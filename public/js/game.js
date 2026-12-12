/*
 * SQL Planet - interface do jogo.
 *
 * Ganchos para o futuro painel do professor:
 *   Todo evento relevante é emitido com emit(tipo, dados):
 *     - como CustomEvent 'sqlplanet' em window (event.detail = { type, data })
 *     - e, se existir, window.SQLPlanetHooks.onEvent(type, data)
 *   Tipos: game_start, mission_start, attempt, mission_complete, game_complete, restart, skin_change.
 *   Um módulo futuro pode escutar esses eventos e enviá-los a um servidor.
 */
(function () {
  'use strict';

  const LOCALE = 'pt-BR';
  const C = window.SQLPlanetContent[LOCALE];
  const UI = C.ui;
  const E = window.SQLPlanetEngine;
  const S = window.SQLPlanetScenes;
  const SAVE_KEY = 'sqlplanet.save.v1.' + LOCALE;
  const SOLUTION_AFTER = 3; // tentativas sem sucesso até liberar a solução

  const $ = (id) => document.getElementById(id);

  const state = {
    SQL: null,
    db: null,
    index: 0,
    playerName: '',
    playMs: 0,
    sessionStart: Date.now(),
    active: false,          // há um jogo em andamento (não grava nada enquanto está na tela inicial)
    attempts: 0,
    missionFails: 0,
    completed: false,       // missão atual já cumprida (aguardando "Continuar")
    finished: false,
    sandboxDb: null,
    history: [],
    histPos: -1,
    currentScene: null
  };

  /* ---------- eventos ---------- */

  function emit(type, data) {
    if (state.test) return; // modo de teste não gera estatísticas
    const detail = Object.assign({ locale: LOCALE, at: new Date().toISOString() }, data || {});
    try { window.dispatchEvent(new CustomEvent('sqlplanet', { detail: { type, data: detail } })); } catch (e) { /* ignora */ }
    try {
      if (window.SQLPlanetHooks && typeof window.SQLPlanetHooks.onEvent === 'function') window.SQLPlanetHooks.onEvent(type, detail);
    } catch (e) { /* ignora */ }
  }

  /* ---------- persistência (localStorage pode falhar: modo privado etc.) ---------- */

  function save() {
    if (state.test) return; // modo de teste não mexe no jogo salvo
    try {
      const data = {
        v: 1,
        index: state.index,
        completed: state.completed,
        finished: state.finished,
        playerName: state.playerName,
        playMs: currentPlayMs(),
        attempts: state.attempts,
        missionFails: state.missionFails,
        history: state.history.slice(-50),
        db: E.bytesToBase64(state.db.export())
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) { /* sem persistência: o jogo continua normalmente */ }
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.v !== 1 || !data.db) return null;
      return data;
    } catch (e) { return null; }
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignora */ }
  }

  function currentPlayMs() {
    return state.playMs + (Date.now() - state.sessionStart);
  }

  /* ---------- utilidades ---------- */

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function vars() {
    const info = E.playerInfo(state.db);
    return { nome: info ? info.nome : state.playerName, pid: info ? info.pid : 20 };
  }

  function mission() {
    return E.fillMission(C.missions[state.index], vars());
  }

  function formatTime(ms) {
    const min = Math.round(ms / 60000);
    if (min < 60) return `${min} min`;
    return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
  }

  /* ---------- cena ---------- */

  function setScene(key) {
    if (state.currentScene === key) return;
    state.currentScene = key;
    const holder = $('scene-bg');
    const old = holder.querySelector('svg');
    holder.insertAdjacentHTML('beforeend', S.sceneSVG(key));
    if (old) {
      old.classList.add('leaving');
      setTimeout(() => old.remove(), 650);
    }
  }

  /* Sprites dos personagens: usa o PNG se existir; senão, o desenho em SVG. */
  const CHAR_DIR = 'assets/sprites/personagens/';
  const charSprites = window.SQLPlanetCharacterSprites || {};
  const charStatus = {}; // key -> 'ok' | 'missing' | Promise

  function loadCharSprite(key) {
    const cfg = charSprites[key];
    if (!cfg) return Promise.resolve(false);
    if (charStatus[key] === 'ok') return Promise.resolve(true);
    if (charStatus[key] === 'missing') return Promise.resolve(false);
    if (charStatus[key]) return charStatus[key];
    charStatus[key] = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { charStatus[key] = 'ok'; resolve(true); };
      img.onerror = () => { charStatus[key] = 'missing'; resolve(false); };
      img.src = CHAR_DIR + cfg.file;
    });
    return charStatus[key];
  }

  let speakerToken = 0;
  function setSpeaker(key) {
    const ch = C.characters[key] || C.characters.narrador;
    $('speaker-name').textContent = ch.name;
    $('speaker-role').textContent = ch.role ? `(${ch.role})` : '';
    const npc = $('npc');
    const box = $('npc-portrait');
    if (!ch.species) {
      npc.hidden = true;
      return;
    }
    const token = ++speakerToken;
    npc.setAttribute('aria-label', ch.name);
    npc.classList.toggle('npc-ia', ch.species === 'ia');
    loadCharSprite(key).then((ok) => {
      if (token !== speakerToken) return; // outro personagem já assumiu a cena
      const cfg = charSprites[key];
      npc.classList.toggle('npc-sprite', ok);
      if (ok) {
        box.innerHTML = `<img src="${CHAR_DIR + cfg.file}" alt="" class="${cfg.espelhar ? 'flip' : ''}">`;
      } else {
        box.innerHTML = S.portraitSVG(ch.name, ch.species);
      }
      npc.hidden = false;
    });
    // pré-carrega o próximo personagem, para a troca ser instantânea
    const next = C.missions[state.index + 1];
    if (next) loadCharSprite(next.speaker);
  }

  /* ---------- trajetória (progresso) ---------- */

  function renderTrajectory() {
    const ol = $('trajectory-dots');
    ol.innerHTML = '';
    let lastChapter = -1;
    C.missions.forEach((m, i) => {
      const li = document.createElement('li');
      if (i < state.index || (i === state.index && state.completed) || state.finished) li.className = 'done';
      else if (i === state.index) li.className = 'current';
      if (m.chapter !== lastChapter && i > 0) li.classList.add('chapter-start');
      lastChapter = m.chapter;
      ol.appendChild(li);
    });
    const m = C.missions[Math.min(state.index, C.missions.length - 1)];
    const ch = C.chapters[m.chapter];
    $('chapter-label').textContent = `${UI.chapter} ${m.chapter + 1}: ${ch.title}`;
    $('mission-label').textContent = `${UI.mission} ${Math.min(state.index + 1, C.missions.length)} ${UI.of} ${C.missions.length}`;
  }

  /* ---------- painel do banco e caderno ---------- */

  function insertAtCursor(text) {
    const ta = $('sql-input');
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = ta.value.slice(0, start);
    const needsSpace = before && !/[\s(,.]$/.test(before);
    const insert = (needsSpace ? ' ' : '') + text;
    ta.value = before + insert + ta.value.slice(end);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = start + insert.length;
  }

  function renderSchema() {
    const box = $('schema');
    box.innerHTML = '';
    for (const t of C.schema) {
      const div = document.createElement('div');
      div.className = 'schema-table';
      const name = document.createElement('button');
      name.type = 'button';
      name.className = 'schema-name';
      name.textContent = t.table;
      name.addEventListener('click', () => insertAtCursor(t.table));
      div.appendChild(name);
      const ul = document.createElement('ul');
      ul.className = 'schema-cols';
      for (const col of t.columns) {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = col;
        b.addEventListener('click', () => insertAtCursor(col));
        li.appendChild(b);
        ul.appendChild(li);
      }
      div.appendChild(ul);
      box.appendChild(div);
    }
  }

  function learnedConcepts() {
    const last = state.finished ? C.missions.length : state.index + (state.completed ? 1 : 0);
    return C.missions.slice(0, last).filter((m) => m.concept);
  }

  function renderNotebook() {
    const items = learnedConcepts();
    const html = items.map((m) => `<li>${m.concept}</li>`).join('');
    $('notebook').innerHTML = html;
    $('reference-list').innerHTML = html || `<li class="dim">${UI.notebookEmpty}</li>`;
    $('notebook-empty').hidden = items.length > 0;
  }

  /* ---------- missão ---------- */

  function renderMission() {
    const m = mission();
    setScene(m.scene);
    setSpeaker(m.speaker);
    $('story').innerHTML = m.story;
    $('task').innerHTML = m.task;
    $('task-box').hidden = false;
    const conceptBox = $('concept-box');
    if (m.concept) {
      $('concept').innerHTML = m.concept;
      conceptBox.hidden = false;
      conceptBox.open = true;
    } else {
      conceptBox.hidden = true;
    }
    const old = document.querySelector('.success-line');
    if (old) old.remove();
    if (state.completed) showSuccess(m);

    $('hint-box').hidden = true;
    $('btn-continue').hidden = !state.completed;
    $('btn-run').disabled = false;
    updateSolutionButton();
    renderTrajectory();
    renderNotebook();
  }

  function updateSolutionButton() {
    const btn = $('btn-solution');
    const locked = state.missionFails < SOLUTION_AFTER && !state.completed;
    btn.disabled = locked;
    btn.title = locked ? UI.solutionLocked(SOLUTION_AFTER - state.missionFails) : '';
  }

  function showSuccess(m) {
    const p = document.createElement('p');
    p.className = 'success-line';
    p.innerHTML = m.success || UI.ok;
    $('dialog').appendChild(p);
    $('task-box').hidden = true;
    p.scrollIntoView({ block: 'nearest' });
  }

  function showFeedback(status, message) {
    const fb = $('feedback');
    fb.className = 'feedback ' + status;
    fb.innerHTML = escapeHtml(message);
    fb.hidden = !message;
  }

  function renderResult(r) {
    const box = $('result');
    box.innerHTML = '';
    if (!r) return;
    if (r.result) {
      const { columns, rows } = r.result;
      const meta = document.createElement('div');
      meta.className = 'result-meta';
      meta.textContent = rows.length ? `${UI.result}: ${UI.rowsCount(rows.length)}` : UI.noRows;
      box.appendChild(meta);
      if (!columns.length) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const shown = rows.slice(0, 300);
      wrap.innerHTML = '<table class="grid"><thead><tr>' +
        columns.map((c) => `<th scope="col">${escapeHtml(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        shown.map((row) => '<tr>' + row.map((v) => {
          if (v === null) return '<td class="null">NULL</td>';
          if (typeof v === 'number') return `<td class="num">${escapeHtml(Number.isInteger(v) ? v : v.toFixed(2))}</td>`;
          return `<td>${escapeHtml(v)}</td>`;
        }).join('') + '</tr>').join('') +
        '</tbody></table>';
      box.appendChild(wrap);
    } else if (typeof r.changes === 'number' && r.status === 'ok') {
      const meta = document.createElement('div');
      meta.className = 'result-meta';
      meta.textContent = UI.rowsAffected(r.changes);
      box.appendChild(meta);
    } else if (typeof r.changes === 'number' && r.status === 'info') {
      const meta = document.createElement('div');
      meta.className = 'result-meta';
      meta.textContent = UI.rowsAffected(r.changes);
      box.appendChild(meta);
    }
  }

  /* ---------- execução ---------- */

  function pushHistory(sql) {
    if (state.history[state.history.length - 1] !== sql) state.history.push(sql);
    if (state.history.length > 100) state.history.shift();
    state.histPos = state.history.length;
  }

  function run() {
    const sql = $('sql-input').value;
    if (!sql.trim()) {
      showFeedback('error', UI.empty);
      return;
    }
    pushHistory(sql.trim());

    if (state.sandboxDb) {
      const r = E.runFree(state.sandboxDb, sql, UI);
      showFeedback(r.status, r.message);
      renderResult(r);
      return;
    }

    if (state.completed || state.finished) {
      // missão já cumprida: executa sem avaliar, numa cópia descartável
      const copy = E.cloneDatabase(state.SQL, state.db);
      const r = E.runFree(copy, sql, UI);
      copy.close();
      renderResult(r);
      showFeedback(r.status, r.status === 'error' ? r.message : '');
      return;
    }

    const m = mission();
    state.attempts++;
    const r = E.evaluate({ SQL: state.SQL, db: state.db, mission: m, sql, ui: UI });
    state.db = r.db;
    renderResult(r);
    emit('attempt', { mission: m.id, sql: sql.trim(), status: r.status, message: r.message });

    if (r.status === 'ok') {
      state.completed = true;
      state.missionFails = 0;
      showFeedback('ok', UI.ok);
      showSuccess(mission()); // preenche de novo: o INSERT pode ter definido o nome/id
      $('btn-continue').hidden = false;
      $('btn-continue').focus();
      emit('mission_complete', { mission: m.id, index: state.index });
      renderTrajectory();
      renderNotebook();
      save();
    } else {
      if (r.status === 'fail' || r.status === 'error') state.missionFails++;
      showFeedback(r.status, r.message);
      updateSolutionButton();
      save();
    }
  }

  function nextMission() {
    if (!state.completed) return;
    state.index++;
    state.completed = false;
    state.missionFails = 0;
    $('sql-input').value = '';
    showFeedback('', '');
    renderResult(null);
    if (state.index >= C.missions.length) {
      state.finished = true;
      state.index = C.missions.length - 1;
      state.completed = true;
      save();
      renderTrajectory();
      emit('game_complete', { playMs: currentPlayMs(), attempts: state.attempts });
      showEnding();
      return;
    }
    save();
    renderMission();
    emit('mission_start', { mission: C.missions[state.index].id, index: state.index });
    $('sql-input').focus();
  }

  /* ---------- dica e solução ---------- */

  function showHint() {
    const m = mission();
    const box = $('hint-box');
    box.innerHTML = `<strong>${UI.hint}:</strong> ${escapeHtml(m.hint || '')}`;
    box.hidden = false;
  }

  function showSolution() {
    const m = mission();
    const box = $('hint-box');
    box.innerHTML = `<strong>${UI.solutionLabel}</strong><pre>${escapeHtml(m.solution)}</pre>` +
      `<button type="button" class="btn btn-small" id="btn-use-solution">${UI.useSolution}</button>`;
    box.hidden = false;
    $('btn-use-solution').addEventListener('click', () => {
      $('sql-input').value = m.solution;
      $('sql-input').focus();
    });
  }

  /* ---------- modo livre ---------- */

  function toggleSandbox(on) {
    if (on && !state.sandboxDb) {
      state.sandboxDb = E.cloneDatabase(state.SQL, state.db);
    } else if (!on && state.sandboxDb) {
      state.sandboxDb.close();
      state.sandboxDb = null;
    }
    const active = !!state.sandboxDb;
    $('btn-sandbox').setAttribute('aria-pressed', String(active));
    $('sandbox-banner').hidden = !active;
    $('sandbox-text').textContent = UI.sandboxOn;
    document.body.classList.toggle('sandbox-on', active);
    showFeedback('', '');
    renderResult(null);
    $('sql-input').focus();
  }

  /* ---------- início, final e reinício ---------- */

  function sanitizeName(raw) {
    return String(raw || '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9 \-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
  }

  function newGame(name) {
    state.active = true;
    if (state.db) state.db.close();
    state.db = E.createDatabase(state.SQL, C.seed);
    state.index = 0;
    state.completed = false;
    state.finished = false;
    state.playerName = name;
    state.playMs = 0;
    state.sessionStart = Date.now();
    state.attempts = 0;
    state.missionFails = 0;
    state.history = [];
    state.histPos = 0;
    save();
    renderMission();
    emit('game_start', {}); // o nome do jogador fica só no navegador
    emit('mission_start', { mission: C.missions[0].id, index: 0 });
  }

  function resumeGame(data) {
    state.active = true;
    if (state.db) state.db.close();
    state.db = E.createDatabase(state.SQL, null, E.base64ToBytes(data.db));
    state.index = Math.min(data.index || 0, C.missions.length - 1);
    state.completed = !!data.completed;
    state.finished = !!data.finished;
    state.playerName = data.playerName || '';
    state.playMs = data.playMs || 0;
    state.sessionStart = Date.now();
    state.attempts = data.attempts || 0;
    state.missionFails = data.missionFails || 0;
    state.history = data.history || [];
    state.histPos = state.history.length;
    renderMission();
    if (state.finished) showEnding();
  }

  function npcNames() {
    return new Set(E.runSelect(E.createDatabase(state.SQL, C.seed), 'SELECT lower(nome) FROM habitante').rows.map((r) => r[0]));
  }

  function openStart() {
    const dlg = $('start-dialog');
    $('start-art').innerHTML = S.sceneSVG('queda');
    $('start-intro').textContent = UI.startIntro;
    renderConsentBox();
    const saved = loadSave();
    $('loading').hidden = true;
    if (saved) {
      const m = C.missions[Math.min(saved.index, C.missions.length - 1)];
      $('start-resume-text').textContent =
        `${UI.savedProgress} ${saved.playerName}, ${UI.mission.toLowerCase()} ${Math.min(saved.index + 1, C.missions.length)} ${UI.of} ${C.missions.length} (${C.chapters[m.chapter].title}).`;
      $('start-resume').hidden = false;
      $('start-form').hidden = true;
    } else {
      $('start-resume').hidden = true;
      $('start-form').hidden = false;
    }
    if (!dlg.open) dlg.showModal();
    if (!saved) $('player-name').focus();

    $('btn-resume').onclick = () => { dlg.close(); resumeGame(saved); $('sql-input').focus(); };
    $('btn-new').onclick = () => {
      clearSave();
      $('start-resume').hidden = true;
      $('start-form').hidden = false;
      $('player-name').focus();
    };
  }

  function showEnding() {
    const end = C.ending;
    const v = vars();
    $('end-art').innerHTML = S.sceneSVG(end.scene);
    $('end-title').textContent = end.title;
    $('end-text').textContent = E.fill(end.text, v);
    $('end-time').textContent = formatTime(currentPlayMs());
    $('end-attempts').textContent = String(state.attempts);
    $('end-missions').textContent = `${C.missions.length} ${UI.of} ${C.missions.length}`;
    setScene(end.scene);
    const dlg = $('end-dialog');
    if (!dlg.open) dlg.showModal();
  }

  function restart() {
    if (state.test) { location.href = location.pathname; return; }
    state.active = false;
    clearSave();
    if (state.sandboxDb) toggleSandbox(false);
    emit('restart', {});
    $('sql-input').value = '';
    showFeedback('', '');
    renderResult(null);
    state.currentScene = null;
    openStart();
  }

  /* ---------- eventos da interface ---------- */

  function bind() {
    $('btn-run').addEventListener('click', run);
    $('btn-continue').addEventListener('click', nextMission);
    $('btn-hint').addEventListener('click', showHint);
    $('btn-solution').addEventListener('click', showSolution);
    $('btn-clear').addEventListener('click', () => { $('sql-input').value = ''; $('sql-input').focus(); });
    $('btn-sandbox').addEventListener('click', () => toggleSandbox(!state.sandboxDb));
    $('btn-sandbox-exit').addEventListener('click', () => toggleSandbox(false));

    const ta = $('sql-input');
    // Ctrl+Enter em qualquer lugar: executa, ou avança se a missão já foi cumprida
    document.addEventListener('keydown', (e) => {
      if (!((e.ctrlKey || e.metaKey) && e.key === 'Enter')) return;
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      if (state.completed && !state.sandboxDb && !state.finished) {
        nextMission();
      } else {
        run();
      }
    });
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        if (!state.history.length) return;
        e.preventDefault();
        state.histPos += e.key === 'ArrowUp' ? -1 : 1;
        state.histPos = Math.max(0, Math.min(state.history.length, state.histPos));
        ta.value = state.history[state.histPos] || '';
      }
    });

    // menu
    const menuBtn = $('btn-menu');
    const panel = $('menu-panel');
    const closeMenu = () => { panel.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); };
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.hidden = !panel.hidden;
      menuBtn.setAttribute('aria-expanded', String(!panel.hidden));
    });
    document.addEventListener('click', closeMenu);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    panel.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      closeMenu();
      if (action === 'restart') $('restart-dialog').showModal();
      if (action === 'reference') { renderNotebook(); $('reference-dialog').showModal(); }
      if (action === 'skin') openSkinPicker();
      if (action === 'about') $('about-dialog').showModal();
      if (action === 'privacy') { renderPrivacy(); $('privacy-dialog').showModal(); }
    });
    $('btn-restart-no').addEventListener('click', () => $('restart-dialog').close());
    $('btn-restart-yes').addEventListener('click', () => { $('restart-dialog').close(); restart(); });

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
    $('btn-play-again').addEventListener('click', () => { $('end-dialog').close(); restart(); });

    // a tela inicial não pode ser fechada com Esc
    $('start-dialog').addEventListener('cancel', (e) => e.preventDefault());

    $('start-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = sanitizeName($('player-name').value);
      const err = $('name-error');
      if (name.length < 2) { err.textContent = UI.nameInvalid; err.hidden = false; return; }
      if (npcNames().has(name.toLowerCase())) { err.textContent = UI.nameTaken; err.hidden = false; return; }
      err.hidden = true;
      $('start-dialog').close();
      newGame(name);
      $('sql-input').focus();
    });

    // skins, "sobre o projeto" e "recomeçar"
    $('btn-start-skin').addEventListener('click', openSkinPicker);
    $('btn-restart').addEventListener('click', () => $('restart-dialog').showModal());
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
      const dlg = $(b.getAttribute('data-open'));
      if (dlg && !dlg.open) dlg.showModal();
    }));

    // guarda o tempo de jogo ao sair
    window.addEventListener('pagehide', () => { if (state.db && state.active) save(); });
  }

  /* ---------- modo de teste ---------- */

  function startTestMode(n) {
    const total = C.missions.length;
    const target = Math.min(n, total + 1);
    state.test = true;
    state.playerName = 'Teste';
    // aplica as soluções das missões anteriores para chegar ao estado correto do banco
    for (let i = 0; i < Math.min(target - 1, total); i++) {
      const m = E.fillMission(C.missions[i], vars());
      const r = E.evaluate({ SQL: state.SQL, db: state.db, mission: m, sql: m.solution, ui: UI });
      state.db = r.db;
    }
    $('start-dialog').close();
    const banner = $('test-banner');
    banner.textContent = `Modo de teste: ${target > total ? 'tela final' : 'missão ' + target}. Nada é salvo e nada é ` +
      'enviado às estatísticas. Para jogar normalmente, abra o endereço sem ?missao=.';
    banner.hidden = false;
    if (target > total) {
      state.index = total - 1;
      state.completed = true;
      state.finished = true;
      renderMission();
      showEnding();
    } else {
      state.index = target - 1;
      state.completed = false;
      renderMission();
    }
  }

  /* ---------- privacidade (estatísticas) ---------- */

  const P = window.SQLPlanetPrivacy;

  function renderConsentBox() {
    const box = $('consent-box');
    if (!box) return;
    // pergunta só enquanto não houver escolha para a versão atual do aviso
    box.hidden = !(P && window.SQLPlanetAnalyticsConfig && window.SQLPlanetAnalyticsConfig.websiteId) || !!P.ler();
  }

  function renderPrivacy() {
    if (!P) return;
    const r = P.ler();
    $('privacy-status').textContent = !r ? 'você ainda não escolheu (nada é enviado)'
      : r.estatisticas === 'permitidas'
        ? `permitidas em ${new Date(r.data).toLocaleString('pt-BR')}`
        : `não permitidas (escolha feita em ${new Date(r.data).toLocaleString('pt-BR')})`;
    $('privacy-version').textContent = P.VERSAO_AVISO;
    const link = $('privacy-policy-link');
    if (P.URL_POLITICA) {
      link.querySelector('a').href = P.URL_POLITICA;
      link.hidden = false;
    }
  }

  function exportPrivacyData() {
    const blob = new Blob([JSON.stringify(P.exportar(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sql-planet-meus-dados.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function deletePrivacyData() {
    state.active = false; // impede que o jogo grave de novo ao sair da página
    P.apagarTudo();
    location.href = location.pathname;
  }

  function bindPrivacy() {
    $('btn-privacy-export').addEventListener('click', exportPrivacyData);
    $('btn-privacy-delete').addEventListener('click', () => $('delete-dialog').showModal());
    $('btn-delete-yes').addEventListener('click', deletePrivacyData);
    $('privacy-dialog').addEventListener('close', renderConsentBox);
    document.querySelectorAll('[data-open="privacy-dialog"]').forEach((b) => b.addEventListener('click', renderPrivacy));
    renderPrivacy();
  }

  function bindConsent() {
    document.querySelectorAll('[data-consent]').forEach((b) => b.addEventListener('click', () => {
      P.escolher(b.getAttribute('data-consent') === 'sim');
      renderConsentBox();
      renderPrivacy();
    }));
  }

  /* ---------- skins do astronauta ---------- */

  const SKIN_KEY = 'sqlplanet.skin';
  const SKIN_DIR = 'assets/sprites/skins/';
  const PLACEHOLDER = 'assets/sprites/astronauta-placeholder.svg';
  let availableSkins = null; // [{ file, name, url }]

  /** Descobre quais skins da lista realmente existem (arquivos ausentes são ignorados). */
  function loadSkins() {
    if (availableSkins) return Promise.resolve(availableSkins);
    const list = Array.isArray(window.SQLPlanetSkins) ? window.SQLPlanetSkins : [];
    return Promise.all(list.map((sk) => new Promise((resolve) => {
      const img = new Image();
      const url = SKIN_DIR + sk.file;
      img.onload = () => resolve(Object.assign({ url }, sk));
      img.onerror = () => resolve(null);
      img.src = url;
    }))).then((res) => {
      availableSkins = res.filter(Boolean);
      return availableSkins;
    });
  }

  /** Na abertura, baixa só a skin necessária (a salva ou a primeira existente), sem carregar todas. */
  function initialSkin() {
    const list = Array.isArray(window.SQLPlanetSkins) ? window.SQLPlanetSkins : [];
    const saved = savedSkin();
    const order = list.slice().sort((x, y) => (x.file === saved ? -1 : 0) - (y.file === saved ? -1 : 0));
    const tryNext = (i) => {
      if (i >= order.length) return;
      const url = SKIN_DIR + order[i].file;
      const img = new Image();
      img.onload = () => {
        $('player-sprite').src = url;
        $('start-skin-preview').src = url;
      };
      img.onerror = () => tryNext(i + 1);
      img.src = url;
    };
    tryNext(0);
  }

  function savedSkin() {
    try { return localStorage.getItem(SKIN_KEY); } catch (e) { return null; }
  }

  function currentSkinUrl() {
    const skins = availableSkins || [];
    const chosen = skins.find((sk) => sk.file === savedSkin());
    if (chosen) return chosen.url;
    return skins.length ? skins[0].url : PLACEHOLDER;
  }

  function applySkin() {
    const url = currentSkinUrl();
    $('player-sprite').src = url;
    $('start-skin-preview').src = url;
  }

  function chooseSkin(file) {
    try { localStorage.setItem(SKIN_KEY, file); } catch (e) { /* ignora */ }
    applySkin();
    renderSkinGrid();
    emit('skin_change', { skin: file });
  }

  function renderSkinGrid() {
    const grid = $('skin-grid');
    const skins = availableSkins || [];
    const current = currentSkinUrl();
    $('skin-empty').hidden = skins.length > 0;
    grid.innerHTML = '';
    for (const sk of skins) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'skin-option';
      b.setAttribute('aria-pressed', String(sk.url === current));
      b.innerHTML = `<img src="${escapeHtml(sk.url)}" alt=""><span>${escapeHtml(sk.name)}</span>`;
      b.addEventListener('click', () => chooseSkin(sk.file));
      grid.appendChild(b);
    }
  }

  function openSkinPicker() {
    loadSkins().then(() => {
      renderSkinGrid();
      const dlg = $('skin-dialog');
      if (!dlg.open) dlg.showModal();
      const pressed = dlg.querySelector('[aria-pressed="true"]');
      if (pressed) pressed.focus();
    });
  }

  /* ---------- inicialização ---------- */

  async function init() {
    bind();
    bindConsent();
    bindPrivacy();
    renderSchema();
    $('start-dialog').showModal();
    $('start-art').innerHTML = S.sceneSVG('queda');
    initialSkin();
    const shipsReady = S.preloadImages();
    try {
      state.SQL = await window.initSqlJs({ locateFile: (f) => 'vendor/sqljs/' + f });
    } catch (e) {
      $('loading').textContent = UI.loadError;
      return;
    }
    state.db = E.createDatabase(state.SQL, C.seed);
    await shipsReady;
    $('start-art').innerHTML = S.sceneSVG('queda');

    // Modo de teste: ?missao=N abre direto na missão N (N = total + 1 mostra o final)
    const testN = parseInt(new URLSearchParams(location.search).get('missao'), 10);
    if (testN >= 1) {
      startTestMode(testN);
      return;
    }

    setScene('queda');
    setSpeaker('aria');
    renderTrajectory();
    openStart();
  }

  init();
})();
