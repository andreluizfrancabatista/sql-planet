/*
 * SQL Planet - cenários e retratos desenhados em SVG.
 * Nenhuma imagem externa é necessária; o único sprite de arquivo é o do astronauta.
 */
(function () {
  'use strict';

  const W = 1200;
  const H = 520;

  // gerador pseudoaleatório determinístico (as estrelas ficam sempre no mesmo lugar)
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function stars(seed, count, maxY, color) {
    const r = rng(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = (r() * W).toFixed(1);
      const y = (r() * maxY).toFixed(1);
      const rad = (r() * 1.6 + 0.4).toFixed(2);
      const op = (r() * 0.6 + 0.3).toFixed(2);
      out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${color}" opacity="${op}"/>`;
    }
    return out;
  }

  function sky(id, top, bottom) {
    return `<defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#sky-${id})"/>`;
  }

  function ridge(seed, baseY, amp, step, color, opacity) {
    const r = rng(seed);
    let d = `M0 ${H} L0 ${baseY}`;
    for (let x = 0; x <= W + step; x += step) {
      const y = baseY - r() * amp;
      d += ` L${x} ${y.toFixed(1)}`;
    }
    d += ` L${W} ${H} Z`;
    return `<path d="${d}" fill="${color}" opacity="${opacity || 1}"/>`;
  }

  function crystal(x, y, h, color) {
    const w = h * 0.28;
    return `<g transform="translate(${x} ${y})">` +
      `<path d="M0 0 L${-w} ${-h * 0.62} L0 ${-h} L${w} ${-h * 0.62} Z" fill="${color}" opacity=".9"/>` +
      `<path d="M0 0 L0 ${-h} L${w} ${-h * 0.62} Z" fill="#ffffff" opacity=".22"/></g>`;
  }

  function dome(x, y, r, color) {
    return `<path d="M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y} Z" fill="${color}"/>` +
      `<path d="M${x - r * 0.55} ${y - r * 0.45} A${r * 0.7} ${r * 0.7} 0 0 1 ${x} ${y - r * 0.78}" stroke="#fff" stroke-width="4" fill="none" opacity=".35"/>` +
      `<rect x="${x - r * 0.18}" y="${y - r * 0.38}" width="${r * 0.36}" height="${r * 0.38}" rx="4" fill="#1b1638" opacity=".55"/>`;
  }

  function ship(x, y, broken) {
    const smoke = broken
      ? `<g fill="#cfc6e8" opacity=".35"><circle cx="${x + 120}" cy="${y - 70}" r="22"/><circle cx="${x + 140}" cy="${y - 110}" r="30"/><circle cx="${x + 170}" cy="${y - 160}" r="38"/></g>`
      : '';
    const tilt = broken ? 'rotate(-14)' : '';
    return smoke + `<g transform="translate(${x} ${y}) ${tilt}">` +
      `<path d="M-150 0 Q-40 -70 150 -18 L170 8 Q20 30 -150 18 Z" fill="#d9d3f2"/>` +
      `<path d="M-60 -36 Q10 -60 70 -36 Q20 -22 -60 -22 Z" fill="#5fd3c6"/>` +
      `<path d="M-150 0 L-190 -40 L-130 -6 Z" fill="#8f86bd"/>` +
      `<path d="M-110 16 L-150 52 L-80 18 Z" fill="#8f86bd"/>` +
      (broken
        ? `<path d="M40 -30 l14 22 l-10 4 l16 20" stroke="#1b1638" stroke-width="4" fill="none"/>`
        : `<path d="M-150 6 L-210 2 L-150 14 Z" fill="#f2b84b"/>`) +
      `</g>`;
  }

  /* ---------- imagens dos cenários (opcionais) ----------
   * Se o PNG existir, substitui o desenho vetorial correspondente.
   * Cada imagem é encaixada na área "box" [x, y, largura, altura] do cenário (que mede 1200 x 520),
   * mantendo a proporção original. Para mover ou redimensionar, altere só o box.
   */
  const IMAGES = {
    // nave (assets/sprites/nave/)
    caida:      { file: 'nave/nave-caida.png',              box: [470, 260, 360, 200] },
    consertada: { file: 'nave/nave-consertada.png',         box: [455, 322, 290, 110] },
    decolando:  { file: 'nave/nave-decolando.png',          box: [560, 110, 500, 290], align: 'xMidYMid' },
    // objetos dos cenários (assets/sprites/cenarios/)
    vale:       { file: 'cenarios/vale-domos-cristais.png', box: [370, 250, 460, 184] },
    mercado:    { file: 'cenarios/dunas-mercado.png',       box: [440, 250, 320, 176] },
    prisao:     { file: 'cenarios/cratera-prisao.png',      box: [450, 200, 300, 236] },
    planeta:    { file: 'cenarios/planeta-kalyx.png',       box: [-90, 250, 540, 540], align: 'xMidYMid' }
  };
  const IMG_DIR = 'assets/sprites/';
  const imgOk = {};

  function preloadImages() {
    return Promise.all(Object.keys(IMAGES).map((k) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { imgOk[k] = true; resolve(); };
      img.onerror = () => resolve();
      img.src = IMG_DIR + IMAGES[k].file;
    })));
  }

  function sceneImage(k) {
    const { file, box, align } = IMAGES[k];
    return `<image href="${IMG_DIR + file}" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" ` +
      `preserveAspectRatio="${align || 'xMidYMax'} meet"/>`;
  }

  const SCENES = {
    queda() {
      return sky('queda', '#151033', '#5a3a6e') +
        stars(11, 140, 300, '#efeaff') +
        `<circle cx="960" cy="110" r="54" fill="#e7a86a" opacity=".85"/><circle cx="1050" cy="70" r="18" fill="#cfc6e8" opacity=".8"/>` +
        ridge(3, 330, 60, 60, '#3a2a5e') +
        ridge(5, 400, 40, 80, '#5b3b5c') +
        `<rect y="430" width="${W}" height="90" fill="#7a4a52"/>` +
        (imgOk.caida
          ? `<ellipse cx="650" cy="456" rx="160" ry="12" fill="#4a2c3a" opacity=".6"/>` + sceneImage('caida')
          : ship(600, 430, true) + `<ellipse cx="600" cy="452" rx="220" ry="18" fill="#4a2c3a" opacity=".7"/>`);
    },
    vale() {
      let props;
      if (imgOk.vale) {
        props = sceneImage('vale');
      } else {
        let c = '';
        [[560, 430, 120, '#5fd3c6'], [620, 430, 80, '#8ee6dc'], [1080, 440, 150, '#5fd3c6'], [1140, 440, 90, '#b4f1ea'], [480, 440, 60, '#8ee6dc']]
          .forEach((p) => { c += crystal(...p); });
        props = dome(760, 432, 90, '#cfe9e6') + dome(900, 434, 60, '#a9d6d1') + c;
      }
      return sky('vale', '#14254a', '#3f7f8c') +
        stars(21, 90, 220, '#e9fbff') +
        `<circle cx="300" cy="90" r="40" fill="#f2e6c8" opacity=".9"/>` +
        ridge(7, 300, 70, 50, '#1f3d5c') +
        ridge(9, 370, 50, 70, '#2c5a66') +
        `<rect y="430" width="${W}" height="90" fill="#355f5a"/>` +
        props;
    },
    dunas() {
      return sky('dunas', '#2a2b4a', '#a9a3b8') +
        stars(31, 60, 180, '#ffffff') +
        `<circle cx="1000" cy="120" r="70" fill="#f3efe4" opacity=".75"/>` +
        `<path d="M0 360 Q200 300 420 350 T840 340 T1200 330 L1200 520 L0 520 Z" fill="#8f8aa3"/>` +
        `<path d="M0 420 Q260 360 520 410 T1000 400 T1200 410 L1200 520 L0 520 Z" fill="#c7c2d1"/>` +
        (imgOk.mercado
          ? sceneImage('mercado')
          : `<g transform="translate(700 420)"><path d="M-90 0 L0 -90 L90 0 Z" fill="#f2b84b"/><path d="M0 -90 L90 0 L40 0 Z" fill="#d99a2b"/><rect x="-14" y="-34" width="28" height="34" fill="#2e2558"/></g>` +
            `<g transform="translate(880 426)"><path d="M-60 0 L0 -60 L60 0 Z" fill="#7d6fc1"/><path d="M0 -60 L60 0 L24 0 Z" fill="#5d50a3"/></g>` +
            `<line x1="700" y1="330" x2="700" y2="300" stroke="#2e2558" stroke-width="4"/><path d="M700 300 l30 8 l-30 8 Z" fill="#5fd3c6"/>`);
    },
    cratera() {
      return sky('cratera', '#1a0d22', '#6e2430') +
        stars(41, 110, 240, '#ffd9d0') +
        `<circle cx="220" cy="100" r="46" fill="#ff8a5c" opacity=".55"/>` +
        ridge(13, 310, 90, 45, '#3a1626') +
        `<path d="M0 400 Q600 300 1200 400 L1200 520 L0 520 Z" fill="#5a1f2a"/>` +
        `<ellipse cx="600" cy="470" rx="640" ry="70" fill="#3d1520"/>` +
        (imgOk.prisao
          ? sceneImage('prisao')
          : `<g transform="translate(860 430)"><rect x="-70" y="-150" width="140" height="150" fill="#2a1020"/>` +
            `<rect x="-50" y="-120" width="100" height="90" fill="#140812"/>` +
            [-36, -18, 0, 18, 36].map((x) => `<rect x="${x - 3}" y="-120" width="6" height="90" fill="#b45a4a"/>`).join('') +
            `<rect x="-80" y="-165" width="160" height="18" fill="#3d1520"/></g>` +
            `<g transform="translate(1060 440)"><rect x="-20" y="-200" width="40" height="200" fill="#2a1020"/><circle cx="0" cy="-210" r="14" fill="#ff5a4a" opacity=".85"/></g>`);
    },
    nave() {
      const img = imgOk.consertada;
      return sky('nave', '#101a3c', '#5a4a8a') +
        stars(51, 120, 300, '#ffffff') +
        ridge(17, 340, 50, 60, '#2b2a5e') +
        `<rect y="430" width="${W}" height="90" fill="#3b3a6e"/>` +
        (img
          // plataforma sob a nave: torres atrás, faixa luminosa embaixo
          ? `<rect x="446" y="300" width="8" height="130" fill="#8f86bd"/><rect x="746" y="300" width="8" height="130" fill="#8f86bd"/>` +
            `<rect x="430" y="430" width="340" height="14" fill="#5fd3c6" opacity=".55"/>` +
            sceneImage('consertada')
          : `<rect x="520" y="430" width="480" height="14" fill="#5fd3c6" opacity=".5"/>` +
            `<rect x="560" y="300" width="10" height="130" fill="#8f86bd"/><rect x="960" y="300" width="10" height="130" fill="#8f86bd"/>` +
            ship(780, 380, false));
    },
    decolagem() {
      return sky('decolagem', '#05041a', '#24185a') +
        stars(61, 220, 520, '#ffffff') +
        (imgOk.planeta
          ? sceneImage('planeta')
          : `<circle cx="180" cy="520" r="240" fill="#7a4a52"/><circle cx="180" cy="520" r="240" fill="none" stroke="#5fd3c6" stroke-width="6" opacity=".4"/>`) +
        (imgOk.decolando
          ? sceneImage('decolando')
          : `<g transform="translate(700 290) rotate(-20) scale(.9)">` +
            `<path d="M-160 0 L-420 -14 L-420 20 Z" fill="#f2b84b" opacity=".55"/>` +
            `<path d="M-160 4 L-300 4 L-160 12 Z" fill="#fff4d6"/></g>` +
            `<g transform="translate(700 290) rotate(-20)">` + ship(0, 0, false).replace(/^<g transform="translate\(0 0\) ">/, '<g>') + `</g>`);
    }
  };

  function sceneSVG(key) {
    const draw = SCENES[key] || SCENES.queda;
    const align = key === 'decolagem' ? 'xMidYMid' : 'xMidYMax';
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="${align} slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${draw()}</svg>`;
  }

  /* ---------- retratos dos personagens ---------- */

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  const SKIN = ['#f1c7a6', '#d9a07a', '#a8714e', '#7b4b2e', '#e8b896'];
  const HAIR = ['#2b1d16', '#5a3420', '#c99a52', '#1b1638', '#8a3b2a', '#d8d4e8'];
  const SUIT = ['#5fd3c6', '#f2b84b', '#7d6fc1', '#c46a8a', '#6aa5d9'];

  function portraitSVG(name, species) {
    const h = hash(name || '');
    const suit = SUIT[h % SUIT.length];
    let body = '';
    if (species === 'humano') {
      const skin = SKIN[h % SKIN.length];
      const hair = HAIR[(h >> 3) % HAIR.length];
      const long = (h >> 5) % 2 === 0;
      body =
        (long ? `<path d="M48 70 Q50 150 70 170 L170 170 Q190 150 192 70 Z" fill="${hair}"/>` : '') +
        `<path d="M40 260 Q40 190 120 186 Q200 190 200 260 Z" fill="${suit}"/>` +
        `<rect x="104" y="150" width="32" height="44" rx="10" fill="${skin}"/>` +
        `<ellipse cx="120" cy="112" rx="52" ry="60" fill="${skin}"/>` +
        `<path d="M66 100 Q70 44 120 46 Q172 44 174 100 Q150 72 120 78 Q86 72 66 100 Z" fill="${hair}"/>` +
        `<circle cx="100" cy="118" r="6" fill="#1b1638"/><circle cx="140" cy="118" r="6" fill="#1b1638"/>` +
        `<path d="M104 146 Q120 156 136 146" stroke="#1b1638" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    } else if (species === 'zorgoniano') {
      body =
        `<path d="M40 260 Q40 190 120 186 Q200 190 200 260 Z" fill="#4a3a7a"/>` +
        `<ellipse cx="120" cy="112" rx="58" ry="66" fill="#8bbf6a"/>` +
        `<path d="M70 70 L52 30 M170 70 L188 30" stroke="#8bbf6a" stroke-width="8" stroke-linecap="round"/>` +
        `<circle cx="52" cy="28" r="9" fill="#f2b84b"/><circle cx="188" cy="28" r="9" fill="#f2b84b"/>` +
        `<ellipse cx="96" cy="108" rx="12" ry="16" fill="#1b1638"/><ellipse cx="144" cy="108" rx="12" ry="16" fill="#1b1638"/>` +
        `<ellipse cx="120" cy="80" rx="9" ry="11" fill="#1b1638"/>` +
        `<path d="M100 150 L140 150" stroke="#1b1638" stroke-width="5" stroke-linecap="round"/>`;
    } else if (species === 'robo') {
      body =
        `<rect x="50" y="190" width="140" height="80" rx="16" fill="#8f86bd"/>` +
        `<rect x="108" y="160" width="24" height="34" fill="#6d6499"/>` +
        `<rect x="58" y="56" width="124" height="110" rx="20" fill="#cfc6e8"/>` +
        `<line x1="120" y1="56" x2="120" y2="24" stroke="#6d6499" stroke-width="6"/><circle cx="120" cy="20" r="9" fill="#ff6b5a"/>` +
        `<rect x="74" y="88" width="92" height="36" rx="12" fill="#1b1638"/>` +
        `<circle cx="100" cy="106" r="8" fill="#5fd3c6"/><circle cx="140" cy="106" r="8" fill="#5fd3c6"/>` +
        `<rect x="92" y="138" width="56" height="8" rx="4" fill="#6d6499"/>`;
    } else if (species === 'ia') {
      body =
        `<polygon points="120,30 196,74 196,162 120,206 44,162 44,74" fill="#1b1638" stroke="#5fd3c6" stroke-width="6"/>` +
        `<circle cx="120" cy="118" r="38" fill="none" stroke="#5fd3c6" stroke-width="4" opacity=".6"/>` +
        `<circle cx="120" cy="118" r="18" fill="#5fd3c6"/>` +
        `<path d="M60 236 L180 236" stroke="#5fd3c6" stroke-width="4" stroke-dasharray="8 8" opacity=".6"/>`;
    } else if (species === 'drone') {
      body =
        `<ellipse cx="120" cy="130" rx="80" ry="40" fill="#3d3456"/>` +
        `<circle cx="120" cy="130" r="22" fill="#ff5a4a"/>` +
        `<line x1="40" y1="110" x2="20" y2="80" stroke="#3d3456" stroke-width="6"/><line x1="200" y1="110" x2="220" y2="80" stroke="#3d3456" stroke-width="6"/>`;
    }
    return `<svg viewBox="0 0 240 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  }

  window.SQLPlanetScenes = { sceneSVG, portraitSVG, preloadImages };
})();
