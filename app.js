(() => {
  'use strict';

  // Personal Christmas wishes — never numbered or exposed as a list to the visitor
  const WISHES = [
    'May your home glow with quiet joy, warm laughter, and gentle peace tonight.',
    'Wishing you soft snowfall, bright mornings, and every good thing waiting in the new year.',
    'May the light of this season find you wherever you are and linger all year long.',
    'Here is to slow evenings, full hearts, and memories worth keeping close.',
    'May kindness meet you around every corner and wonder stay bright in your eyes.',
    'Wishing you warmth against the winter chill and comfort beside the people you love.',
    'May your days ahead be calm, your dreams be brave, and your nights be peaceful.',
    'Sending you a quiet spark of stardust and a very Merry Christmas.',
    'May every small moment this season feel a little more golden than the last.',
    'Wishing you rest when you are tired, courage when you begin again, and joy in between.',
    'May laughter echo through your rooms and hope sit lightly beside your door.',
    'Here is to brighter horizons, softer worries, and love that lasts beyond December.',
    'May this Christmas wrap you in serenity and carry you into a gentle new year.',
    'Wishing you sparkling skies, cozy nights, and sweet surprises waiting ahead.',
    'May the warmth you give to others return to you tenfold tonight.',
    'Here is to twinkling lights, quiet gratitude, and a heart completely at ease.',
    'May peace settle softly over your days and joy find you when you least expect it.',
    'Wishing you good health, honest laughter, and stories you will smile about next winter.',
    'May every glowing light on this tree carry a bright wish for your journey ahead.',
    'Merry Christmas — may the coming year be kinder, lighter, and full of grace.',
  ];

  // Color themes cycled by the "Theme" button
  const PALETTES = [
    {
      name: 'Classic',
      dot: 'linear-gradient(135deg, #ff405e, #ffd159, #5ce0ff)',
      bulbs: [
        [255, 58, 92],
        [255, 212, 86],
        [92, 224, 255],
        [255, 246, 210],
        [255, 118, 84],
        [102, 240, 184],
      ],
      glass: [
        [100, 198, 224],
        [205, 232, 255],
        [238, 128, 148],
        [135, 224, 198],
      ],
      star: [255, 232, 118],
      starGlow: [255, 200, 74],
      pineCool: [20, 78, 96],
      pineWarm: [52, 152, 138],
      frost: [222, 244, 255],
    },
    {
      name: 'Warm Gold',
      dot: 'linear-gradient(135deg, #ffe9a3, #ffb946, #f59436)',
      bulbs: [
        [255, 224, 118],
        [255, 196, 86],
        [255, 248, 224],
        [255, 172, 88],
      ],
      glass: [
        [244, 214, 148],
        [255, 240, 206],
        [218, 178, 112],
      ],
      star: [255, 240, 152],
      starGlow: [255, 198, 72],
      pineCool: [24, 82, 74],
      pineWarm: [68, 156, 116],
      frost: [255, 246, 224],
    },
    {
      name: 'Aurora',
      dot: 'linear-gradient(135deg, #5aecff, #7cffc0, #b288ff)',
      bulbs: [
        [90, 236, 255],
        [124, 255, 192],
        [178, 136, 255],
        [224, 248, 255],
      ],
      glass: [
        [120, 222, 255],
        [164, 192, 255],
        [118, 248, 214],
      ],
      star: [215, 246, 255],
      starGlow: [110, 206, 255],
      pineCool: [16, 68, 106],
      pineWarm: [48, 168, 168],
      frost: [215, 248, 255],
    },
    {
      name: 'Candy',
      dot: 'linear-gradient(135deg, #ff4480, #fff4fa, #6ee4ff)',
      bulbs: [
        [255, 68, 128],
        [255, 244, 250],
        [255, 132, 180],
        [110, 228, 255],
      ],
      glass: [
        [255, 164, 200],
        [235, 242, 255],
        [136, 218, 255],
      ],
      star: [255, 235, 178],
      starGlow: [255, 165, 196],
      pineCool: [26, 70, 98],
      pineWarm: [62, 138, 146],
      frost: [242, 236, 255],
    },
  ];

  // Deterministic PRNG
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rgba(r, g, b, a) {
    return `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`;
  }

  // Pick a fresh wish never matching the last one shown
  const WISH_STORAGE_KEY = 'ascii_christmas_last_wish_v4';
  function pickNewWish() {
    let last = -1;
    try {
      const saved = localStorage.getItem(WISH_STORAGE_KEY);
      if (saved !== null) last = parseInt(saved, 10);
    } catch (_) {
      // ignore storage restrictions
    }
    let idx = Math.floor(Math.random() * WISHES.length);
    if (WISHES.length > 1 && idx === last) {
      idx = (idx + 1 + Math.floor(Math.random() * (WISHES.length - 1))) % WISHES.length;
    }
    try {
      localStorage.setItem(WISH_STORAGE_KEY, String(idx));
    } catch (_) {
      // ignore
    }
    return WISHES[idx];
  }

  // Slow, intentional, clean cipher-decode animation (zero 60fps glitch flicker, zero font jump!)
  const CIPHER_GLYPHS = '✦*+=-01<>~';
  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function runCipherDecode(el, targetText, opts = {}) {
    if (!el) return;
    if (el._cipherTimer) {
      clearTimeout(el._cipherTimer);
      el._cipherTimer = null;
    }

    const len = targetText.length;
    const durationMs = opts.durationMs || clamp(1900 + len * 26, 2200, 3600);
    const delayMs = opts.delayMs || 0;
    const stepMs = opts.stepMs || 78; // ~12.8 Hz crisp readable cadence instead of frantic 60fps glitch
    const trailWidth = opts.trailWidth || 4;
    const onDone = opts.onDone;

    el.classList.add('decoding');
    // Start cleanly with subtle pending placeholders so the reveal reads intentionally from frame 1
    const renderPending = () => {
      let html = '';
      for (let i = 0; i < len; i++) {
        const ch = targetText[i];
        html += ch === ' ' ? ' ' : `<span class="ch-pending">·</span>`;
      }
      el.innerHTML = html;
    };
    renderPending();

    const startDecode = () => {
      const startTime = performance.now();

      const tick = () => {
        const elapsed = performance.now() - startTime;
        const p = clamp(elapsed / durationMs, 0, 1);
        // Smooth gentle ease-out so the final letters settle gracefully
        const eased = 1 - Math.pow(1 - p, 1.55);
        const settled = Math.floor(eased * (len + 0.001));

        let html = '';
        for (let i = 0; i < len; i++) {
          const ch = targetText[i];
          if (ch === ' ') {
            html += ' ';
            continue;
          }
          if (i < settled - 1 || p >= 1) {
            html += `<span class="ch-locked">${escapeHtml(ch)}</span>`;
          } else if (i === settled - 1) {
            // Freshly locked letter flashes softly white-gold for one beat
            html += `<span class="ch-just-locked">${escapeHtml(ch)}</span>`;
          } else if (i < settled + trailWidth) {
            // Clean readable active scramble frontier in soft cyan
            const g = CIPHER_GLYPHS[(Math.floor(elapsed / stepMs) + i * 3) % CIPHER_GLYPHS.length];
            html += `<span class="ch-active">${escapeHtml(g)}</span>`;
          } else {
            html += `<span class="ch-pending">·</span>`;
          }
        }
        el.innerHTML = html;

        if (p < 1) {
          el._cipherTimer = setTimeout(tick, stepMs);
        } else {
          // Hold final clean text with soft gold glow before restoring shimmer gradient
          el._cipherTimer = setTimeout(() => {
            el.textContent = targetText;
            el.classList.remove('decoding');
            el._cipherTimer = null;
            if (onDone) onDone();
          }, 260);
        }
      };

      tick();
    };

    if (delayMs > 0) {
      el._cipherTimer = setTimeout(startDecode, delayMs);
    } else {
      startDecode();
    }
  }

  // Canvas & bloom buffer
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d', { alpha: false });
  const glowCanvas = document.createElement('canvas');
  const gctx = glowCanvas.getContext('2d');
  const GLOW_SCALE = 0.28;

  function makeGlowSprite(innerRgba, midRgba) {
    const c = document.createElement('canvas');
    const size = 96;
    c.width = size;
    c.height = size;
    const x = c.getContext('2d');
    const grad = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.32, midRgba);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = grad;
    x.fillRect(0, 0, size, size);
    return c;
  }

  const glowSprites = {
    white: makeGlowSprite('rgba(230,245,255,0.95)', 'rgba(130,195,255,0.28)'),
    gold: makeGlowSprite('rgba(255,242,175,0.98)', 'rgba(255,190,72,0.34)'),
    red: makeGlowSprite('rgba(255,105,130,0.92)', 'rgba(255,40,78,0.26)'),
    cyan: makeGlowSprite('rgba(165,240,255,0.92)', 'rgba(72,195,255,0.26)'),
    pink: makeGlowSprite('rgba(255,160,210,0.92)', 'rgba(255,78,158,0.24)'),
    emerald: makeGlowSprite('rgba(145,255,212,0.88)', 'rgba(54,210,152,0.22)'),
    violet: makeGlowSprite('rgba(210,185,255,0.9)', 'rgba(142,102,255,0.24)'),
    blueSoft: makeGlowSprite('rgba(160,205,255,0.6)', 'rgba(70,115,210,0.14)'),
  };

  function pickGlowSprite(rgb) {
    const [r, g, b] = rgb;
    if (r > 235 && g > 225 && b > 190) return glowSprites.white;
    if (r > 215 && g > 145 && b < 165) return glowSprites.gold;
    if (r > 215 && b > 150) return glowSprites.pink;
    if (r > 200 && g < 115) return glowSprites.red;
    if (b > 215 && r < 155) return glowSprites.cyan;
    if (b > 215 && r >= 155) return glowSprites.violet;
    if (g > 200 && r < 160) return glowSprites.emerald;
    return glowSprites.white;
  }

  // Metrics
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let cols = 120;
  let rows = 58;
  let cellW = 10;
  let cellH = 14;
  let fontPx = 12;
  let gridOriginX = 0;
  let gridOriginY = 0;

  let treeCenterCol = 60;
  let treeTopRow = 12;
  let treeBottomRow = 46;
  let treeBaseHalfCols = 20;
  let trunkTopRow = 44;
  let trunkBottomRow = 50;

  const KIND_TRUNK = 0;
  const KIND_PINE = 1;
  const KIND_GLASS = 2;
  const KIND_BULB = 3;

  let treeCells = [];
  let starCells = [];
  let moonCells = [];
  let bgStars = [];
  let snowFlakes = [];
  let bokehOrbs = [];
  let shootingStars = [];
  let frostBursts = [];
  let energyPulses = []; // expanding wave ripples across the tree on user click!

  // Pointer interactive lighting
  const pointer = { x: -9999, y: -9999, active: false, overTree: false };

  // State machine
  // interactStage:
  //   0 = tree still growing
  //   1 = ready to click star/tree to decode "Merry Christmas"
  //   2 = "Merry Christmas" unlocked, ready to unwrap personal wish
  //   3 = wish unlocked, further clicks reveal a fresh wish with ripple!
  // Background MP3 music controller (uses <audio id="bg-music" src="music.mp3">)
  const bgMusic = document.getElementById('bg-music');
  const TARGET_MUSIC_VOLUME = 0.65;
  let musicFadeTimer = null;

  function fadeMusicTo(targetVol, durationMs, onComplete) {
    if (!bgMusic) return;
    if (musicFadeTimer) {
      clearInterval(musicFadeTimer);
      musicFadeTimer = null;
    }
    const startVol = bgMusic.volume;
    const steps = 16;
    const stepMs = Math.max(16, Math.round(durationMs / steps));
    let step = 0;

    musicFadeTimer = setInterval(() => {
      step += 1;
      const t = step / steps;
      bgMusic.volume = clamp(lerp(startVol, targetVol, t), 0, 1);
      if (step >= steps) {
        clearInterval(musicFadeTimer);
        musicFadeTimer = null;
        if (onComplete) onComplete();
      }
    }, stepMs);
  }

  function startMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => fadeMusicTo(TARGET_MUSIC_VOLUME, 900))
        .catch(() => {
          // Silently ignore if music.mp3 isn't added yet
        });
    } else {
      fadeMusicTo(TARGET_MUSIC_VOLUME, 900);
    }
  }

  function setMusicPaused(shouldPause) {
    if (!bgMusic) return;
    if (shouldPause) {
      if (bgMusic.paused) return;
      fadeMusicTo(0, 260, () => {
        if (paused) bgMusic.pause();
      });
    } else {
      const playPromise = bgMusic.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => fadeMusicTo(TARGET_MUSIC_VOLUME, 450))
          .catch(() => {
            // Silently ignore if music.mp3 isn't added yet
          });
      } else {
        fadeMusicTo(TARGET_MUSIC_VOLUME, 450);
      }
    }
  }

  let entered = false;
  let interactStage = 0;
  let paletteIdx = 0;
  let skyTime = 0;
  let treeTime = 0;
  let paused = false;
  let lastFrameMs = performance.now();
  let nextShootingAt = 2.0;
  let nextAutoBurstAt = 8.4;

  function buildScene() {
    const rand = mulberry32(20261225);
    const isPortrait = height > width * 1.1;

    const targetRows = isPortrait ? 58 : 54;
    cellH = Math.max(9, Math.floor((height * 0.96) / targetRows));
    cellW = cellH * 0.62;
    fontPx = Math.max(8.5, Math.round(cellH * 0.95));

    rows = Math.ceil(height / cellH);
    cols = Math.ceil(width / cellW);
    gridOriginX = (width - cols * cellW) * 0.5;
    gridOriginY = (height - rows * cellH) * 0.5;

    // Reserve clean top room for unlocked "Merry Christmas" and bottom room for wish dock
    const topReservePx = isPortrait ? 132 : 146;
    const bottomReservePx = isPortrait ? 124 : 132;
    const topReserveRows = Math.ceil(topReservePx / cellH);
    const bottomReserveRows = Math.ceil(bottomReservePx / cellH);
    const maxAvailSpan = Math.max(20, rows - topReserveRows - bottomReserveRows);
    const treeSpan = clamp(Math.floor(maxAvailSpan * 0.94), 20, maxAvailSpan);

    treeCenterCol = Math.floor(cols * 0.5);
    treeTopRow = Math.floor(topReserveRows + (maxAvailSpan - treeSpan) * 0.44);
    trunkBottomRow = Math.min(rows - bottomReserveRows, treeTopRow + treeSpan);
    const trunkHeight = Math.max(4, Math.round(treeSpan * 0.165));
    trunkTopRow = trunkBottomRow - trunkHeight;
    treeBottomRow = trunkTopRow + 1;

    const aspectComp = cellH / cellW;
    const maxHalfByWidth = Math.floor(cols * (isPortrait ? 0.40 : 0.27));
    const maxHalfByRatio = Math.floor((treeBottomRow - treeTopRow) * 0.46 * aspectComp);
    treeBaseHalfCols = Math.max(10, Math.min(maxHalfByWidth, maxHalfByRatio));

    treeCells = [];
    const pineChars = ['#', '%', 'x', 'v', '~', '=', '/', '\\', '+', ':', ';', '^', 'o', '*', 'w'];
    const edgeLeftChars = ['/', '\\', '~', '^', '=', ':', '.', '*'];
    const edgeRightChars = ['\\', '/', '~', '^', '=', ':', '.', '*'];
    const trunkChars = ['H', 'I', '[', ']', '=', ':', '#', '|', ';', '.'];
    const glassChars = ['Q', 'O', '0', 'o', '@'];

    // Trunk
    const trunkHalfBase = Math.max(2.4, treeBaseHalfCols * 0.16);
    for (let r = trunkTopRow; r <= trunkBottomRow; r++) {
      const vt = (r - trunkTopRow) / Math.max(1, trunkBottomRow - trunkTopRow);
      const hw = trunkHalfBase * (0.9 + 0.16 * vt);
      for (let c = Math.floor(treeCenterCol - hw); c <= Math.ceil(treeCenterCol + hw); c++) {
        if (c < 0 || c >= cols) continue;
        const nx = (c - treeCenterCol) / Math.max(1, hw);
        if (Math.abs(nx) > 1.02 && rand() > 0.35) continue;
        if (r === trunkBottomRow && Math.abs(nx) > 0.82 && rand() > 0.45) continue;
        if (rand() < 0.07) continue;

        const born = (1 - vt) * 0.52 + Math.abs(nx) * 0.13 + rand() * 0.13;
        const glyph = trunkChars[Math.floor(rand() * trunkChars.length)];
        treeCells.push({
          row: r,
          col: c,
          kind: KIND_TRUNK,
          glyph,
          baseGlyph: glyph,
          born,
          nx,
          ny: vt,
          angle: nx * 1.15,
          tone: 0.60 + 0.40 * rand(),
          paletteSlot: Math.floor(rand() * 12),
          phase: rand() * Math.PI * 2,
          freq: 1.5 + rand() * 2.2,
          edge: Math.abs(nx) > 0.85,
          tierEdge: false,
        });
      }
    }

    // Scalloped pine boughs
    const canopyRows = Math.max(1, treeBottomRow - treeTopRow);
    const tierCount = 6;
    for (let r = treeTopRow; r <= treeBottomRow; r++) {
      const hFrac = (r - treeTopRow) / canopyRows;
      if (hFrac < 0.015) continue;

      const baseCone = Math.pow(hFrac, 0.94) * treeBaseHalfCols;
      const tierPhase = hFrac * tierCount;
      const tierIdx = Math.floor(tierPhase);
      const tierLocal = tierPhase - tierIdx;
      const scallop = 0.77 + 0.25 * Math.pow(tierLocal, 0.68);
      const tierExtra = tierIdx === tierCount - 1 ? 1.04 : 1.0;
      const rowHalf = Math.max(1.1, baseCone * scallop * tierExtra + Math.sin(r * 1.7) * 0.35);

      for (let c = Math.floor(treeCenterCol - rowHalf - 1.5); c <= Math.ceil(treeCenterCol + rowHalf + 1.5); c++) {
        if (c < 0 || c >= cols) continue;
        const dx = c - treeCenterCol;
        const absDx = Math.abs(dx);
        const normX = dx / Math.max(1, rowHalf);

        if (absDx > rowHalf + 0.9) continue;
        if (absDx > rowHalf - 0.15) {
          if (rand() > 0.36) continue;
        } else if (absDx > rowHalf - 1.2) {
          if (rand() > 0.78) continue;
        }

        const interiorGap = hFrac > 0.78 ? 0.15 : 0.07;
        if (rand() < interiorGap && absDx > 1.2) continue;
        if (r >= trunkTopRow && absDx < trunkHalfBase * 0.78 && rand() < 0.7) continue;

        const clampedNx = clamp(normX, -0.99, 0.99);
        const angle = Math.asin(clampedNx);

        const garlandA = Math.sin(hFrac * 18.5 + clampedNx * 2.15 + 0.6);
        const garlandB = Math.sin(hFrac * 18.5 - clampedNx * 1.65 - 1.9);
        const nearGarland = garlandA > 0.87 || garlandB > 0.93;

        let kind = KIND_PINE;
        const roll = rand();
        if (nearGarland && roll < 0.35 && hFrac > 0.08 && hFrac < 0.96) {
          kind = KIND_BULB;
        } else if (roll < 0.064 && hFrac > 0.12 && hFrac < 0.95 && absDx < rowHalf * 0.92) {
          kind = KIND_BULB;
        } else if (roll < 0.148 && hFrac > 0.10 && hFrac < 0.95) {
          kind = KIND_GLASS;
        }

        let glyph;
        if (kind === KIND_GLASS) {
          glyph = glassChars[Math.floor(rand() * glassChars.length)];
        } else if (kind === KIND_BULB) {
          glyph = 'O';
        } else if (clampedNx < -0.75) {
          glyph = edgeLeftChars[Math.floor(rand() * edgeLeftChars.length)];
        } else if (clampedNx > 0.75) {
          glyph = edgeRightChars[Math.floor(rand() * edgeRightChars.length)];
        } else {
          glyph = pineChars[Math.floor(rand() * pineChars.length)];
        }

        const born = 0.45 + (1 - hFrac) * 3.4 + Math.abs(clampedNx) * 0.25 + rand() * 0.14;
        treeCells.push({
          row: r,
          col: c,
          kind,
          glyph,
          baseGlyph: glyph,
          born,
          nx: clampedNx,
          ny: hFrac,
          angle,
          tone: 0.70 + 0.30 * rand(),
          paletteSlot: Math.floor(rand() * 12),
          phase: rand() * Math.PI * 2,
          freq: 1.45 + rand() * 2.9,
          edge: Math.abs(clampedNx) > 0.82,
          tierEdge: tierLocal > 0.82,
        });
      }
    }

    // 5-pointed ASCII Star Crown
    starCells = [];
    const starCy = treeTopRow - 0.3;
    const starCx = treeCenterCol;
    const outerR = Math.max(3.8, treeBaseHalfCols * 0.22);
    const innerR = outerR * 0.40;
    const scanY = Math.ceil(outerR / aspectComp) + 2;
    const scanX = Math.ceil(outerR) + 2;
    const starChars = ['#', '*', '+', '=', '@', 'x', '.'];

    for (let dr = -scanY; dr <= scanY; dr++) {
      for (let dc = -scanX; dc <= scanX; dc++) {
        const y = dr * aspectComp;
        const x = dc;
        const dist = Math.hypot(x, y);
        if (dist > outerR * 1.05) continue;
        const theta = Math.atan2(y, x) + Math.PI / 2;
        const sector = ((theta % (Math.PI * 2 / 5)) + (Math.PI * 2 / 5)) % (Math.PI * 2 / 5);
        const halfSector = Math.PI / 5;
        const t = Math.abs(sector - halfSector) / halfSector;
        const rEdge = innerR + (outerR - innerR) * Math.pow(t, 1.55);

        if (dist <= rEdge + 0.28) {
          const core = 1 - clamp(dist / outerR, 0, 1);
          const glyph = core > 0.62 ? '#' : core > 0.36 ? '*' : starChars[Math.floor(rand() * starChars.length)];
          starCells.push({
            row: Math.round(starCy + dr),
            col: Math.round(starCx + dc),
            core,
            glyph,
            phase: rand() * Math.PI * 2,
          });
        }
      }
    }

    // Crescent Moon (upper right)
    moonCells = [];
    const moonR = Math.max(3.8, Math.min(cols * 0.052, rows * 0.082 * aspectComp));
    const moonCx = Math.floor(cols * 0.85);
    const moonCy = Math.max(Math.ceil(moonR / aspectComp) + 2, Math.floor(rows * 0.145));
    const mScanY = Math.ceil(moonR / aspectComp) + 1;
    const mScanX = Math.ceil(moonR) + 1;

    for (let dr = -mScanY; dr <= mScanY; dr++) {
      for (let dc = -mScanX; dc <= mScanX; dc++) {
        const y = dr * aspectComp;
        const x = dc;
        const dOuter = Math.hypot(x, y);
        const dInner = Math.hypot(x + moonR * 0.48, y + moonR * 0.04);
        if (dOuter <= moonR && dInner >= moonR * 0.78) {
          const edgeRatio = (dInner - moonR * 0.78) / (moonR * 0.7);
          const glyph = edgeRatio > 0.5 ? ')' : edgeRatio > 0.25 ? '#' : rand() < 0.45 ? '@' : '=';
          moonCells.push({
            row: moonCy + dr,
            col: moonCx + dc,
            glyph,
            bright: clamp(0.55 + (x / moonR) * 0.45, 0.35, 1),
            phase: rand() * Math.PI * 2,
          });
        }
      }
    }

    // Background twinkle stars
    bgStars = [];
    const starCount = Math.floor(clamp((cols * rows) / 26, 95, 290));
    const tinyStarChars = ['.', '·', '+', '*', '.'];
    for (let i = 0; i < starCount; i++) {
      bgStars.push({
        row: Math.floor(rand() * rows),
        col: Math.floor(rand() * cols),
        glyph: tinyStarChars[Math.floor(rand() * tinyStarChars.length)],
        baseAlpha: 0.18 + rand() * 0.52,
        speed: 0.6 + rand() * 2.1,
        phase: rand() * Math.PI * 2,
        halo: rand() < 0.12,
        warm: rand() < 0.18,
      });
    }

    // Snowflakes
    snowFlakes = [];
    const flakeCount = Math.floor(clamp((width * height) / 9200, 75, 190));
    const flakeChars = ['.', '·', '+', '*'];
    for (let i = 0; i < flakeCount; i++) {
      const layer = rand();
      snowFlakes.push({
        x: rand() * width,
        y: rand() * height,
        vx: (rand() - 0.5) * 14 - 5,
        vy: 16 + layer * 38,
        swayAmp: 6 + rand() * 14,
        swayFreq: 0.4 + rand() * 0.85,
        phase: rand() * Math.PI * 2,
        glyph: layer > 0.78 ? '*' : layer > 0.48 ? '+' : flakeChars[Math.floor(rand() * 2)],
        alpha: 0.22 + layer * 0.56,
      });
    }

    // Bokeh circles
    bokehOrbs = [];
    const orbCount = Math.floor(clamp(width / 85, 8, 20));
    for (let i = 0; i < orbCount; i++) {
      bokehOrbs.push({
        x: rand() * width,
        y: rand() * height * 0.88,
        r: 3 + rand() * 7.5,
        alpha: 0.06 + rand() * 0.14,
        warm: rand() < 0.45,
        speed: 0.4 + rand() * 0.9,
        phase: rand() * Math.PI * 2,
        drift: 3 + rand() * 8,
      });
    }

    shootingStars = [];
    frostBursts = [];
    energyPulses = [];
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    glowCanvas.width = Math.max(120, Math.floor(width * GLOW_SCALE));
    glowCanvas.height = Math.max(80, Math.floor(height * GLOW_SCALE));

    buildScene();
  }

  function getStarCenterPx() {
    return {
      x: gridOriginX + (treeCenterCol + 0.5) * cellW,
      y: gridOriginY + (treeTopRow + 0.12) * cellH,
    };
  }

  function isOverTreeOrStar(x, y) {
    const star = getStarCenterPx();
    if (Math.hypot(x - star.x, y - star.y) < cellH * 5.2) return true;
    const topY = gridOriginY + treeTopRow * cellH;
    const botY = gridOriginY + (trunkBottomRow + 1) * cellH;
    if (y < topY || y > botY) return false;
    const frac = clamp((y - topY) / Math.max(1, botY - topY), 0, 1);
    const halfPx = (treeBaseHalfCols * cellW) * (0.28 + 0.78 * frac);
    return Math.abs(x - star.x) <= halfPx;
  }

  function spawnShootingStar() {
    shootingStars.push({
      x: width * (0.04 + Math.random() * 0.34),
      y: height * (0.04 + Math.random() * 0.22),
      vx: width * 0.17 + Math.random() * 60,
      vy: height * 0.085 + Math.random() * 30,
      age: 0,
      life: 1.4 + Math.random() * 0.6,
    });
  }

  function spawnFrostBurst(x, y, scale = 1) {
    const arms = 6;
    const particles = [];
    const maxR = (28 + Math.random() * 24) * scale;
    const chars = ['*', '+', '@', 'o', '·', '.', '#'];

    for (let a = 0; a < arms; a++) {
      const ang = (a / arms) * Math.PI * 2 + Math.PI / 6 + (Math.random() - 0.5) * 0.1;
      for (let s = 1; s <= 4; s++) {
        const dist = (s / 4) * maxR;
        particles.push({
          dx: Math.cos(ang) * dist,
          dy: Math.sin(ang) * dist,
          glyph: s === 1 ? '@' : s === 2 ? '*' : chars[(a + s) % chars.length],
          weight: 1 - s / 5,
        });
        if (s === 2 || s === 3) {
          for (const side of [-1, 1]) {
            const ba = ang + side * 0.55;
            const br = dist * 0.38;
            particles.push({
              dx: Math.cos(ang) * dist + Math.cos(ba) * br,
              dy: Math.sin(ang) * dist + Math.sin(ba) * br,
              glyph: s === 2 ? '+' : '·',
              weight: 0.62,
            });
          }
        }
      }
    }

    frostBursts.push({
      x,
      y,
      age: 0,
      life: 3.0 + Math.random() * 1.0,
      maxR,
      rot: (Math.random() - 0.5) * 0.4,
      rotSpeed: (Math.random() - 0.5) * 0.22,
      particles,
    });
  }

  function triggerTreePulse(originX, originY, hue = 'gold') {
    energyPulses.push({
      x: originX,
      y: originY,
      age: 0,
      life: 1.55,
      maxRadius: Math.max(width, height) * 0.52,
      hue,
    });
  }

  function addGlow(x, y, radius, sprite, alpha) {
    if (alpha <= 0.015 || radius <= 2) return;
    gctx.globalAlpha = clamp(alpha, 0, 1);
    const gx = x * GLOW_SCALE;
    const gy = y * GLOW_SCALE;
    const gr = radius * GLOW_SCALE;
    gctx.drawImage(sprite, gx - gr, gy - gr, gr * 2, gr * 2);
  }

  function drawSkyAndBands(t) {
    const sky = ctx.createRadialGradient(
      width * 0.5,
      height * 0.44,
      height * 0.05,
      width * 0.5,
      height * 0.48,
      Math.max(width, height) * 0.82
    );
    sky.addColorStop(0, '#091438');
    sky.addColorStop(0.45, '#040a22');
    sky.addColorStop(1, '#01030b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.font = `${fontPx}px 'JetBrains Mono', ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Upper misty ASCII cloud waves
    const bandTopStart = Math.floor(rows * 0.13);
    const bandTopEnd = Math.floor(rows * 0.37);
    const drift = t * 0.55;
    for (let r = bandTopStart; r <= bandTopEnd; r++) {
      const yr = r / rows;
      const py = gridOriginY + (r + 0.5) * cellH;
      for (let c = 0; c < cols; c += 2) {
        const xc = c / cols;
        const wave =
          Math.sin(xc * 11.5 + drift + r * 0.18) * 0.5 +
          Math.sin(xc * 22.0 - drift * 0.65 + r * 0.42) * 0.3 +
          Math.cos((xc - 0.5) * 6.0 + r * 0.35) * 0.25;
        const vertEnv = Math.sin(((yr - 0.13) / 0.24) * Math.PI);
        const density = wave * vertEnv;
        if (density > 0.22) {
          const alpha = clamp((density - 0.22) * 0.54, 0, 0.30);
          const ch = density > 0.58 ? ':' : density > 0.38 ? '-' : '.';
          ctx.fillStyle = rgba(86, 134, 232, alpha);
          ctx.fillText(ch, gridOriginX + (c + 0.5) * cellW, py);
        }
      }
    }

    // Lower misty winter horizon band
    const horStart = Math.floor(rows * 0.68);
    for (let r = horStart; r < rows; r++) {
      const frac = (r - horStart) / Math.max(1, rows - horStart);
      const py = gridOriginY + (r + 0.5) * cellH;
      const step = r % 2 === 0 ? 2 : 3;
      const offset = r % 2;
      const baseAlpha = 0.12 + 0.15 * Math.sin(frac * Math.PI);
      for (let c = offset; c < cols; c += step) {
        const n = Math.sin(c * 0.37 + r * 1.13 + t * 0.25);
        if (n < -0.15) continue;
        const ch = n > 0.55 ? '~' : n > 0.15 ? '-' : '.';
        ctx.fillStyle = rgba(108, 146, 224, baseAlpha * (0.6 + 0.4 * n));
        ctx.fillText(ch, gridOriginX + (c + 0.5) * cellW, py);
      }
    }
  }

  function drawBokeh(t) {
    for (const b of bokehOrbs) {
      const pulse = 0.72 + 0.28 * Math.sin(t * b.speed + b.phase);
      const bx = b.x + Math.sin(t * 0.22 + b.phase) * b.drift;
      const by = b.y + Math.cos(t * 0.18 + b.phase) * (b.drift * 0.4);
      ctx.fillStyle = b.warm
        ? rgba(235, 198, 118, b.alpha * pulse)
        : rgba(152, 185, 240, b.alpha * 0.75 * pulse);
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCelestial(t) {
    for (const s of bgStars) {
      const tw = 0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 1.4);
      const px = gridOriginX + (s.col + 0.5) * cellW;
      const py = gridOriginY + (s.row + 0.5) * cellH;
      const alpha = s.baseAlpha * tw;
      ctx.fillStyle = s.warm
        ? rgba(255, 232, 188, alpha)
        : rgba(212, 230, 255, alpha);
      ctx.fillText(s.glyph, px, py);
      if (s.halo && tw > 0.7) {
        addGlow(px, py, cellH * 1.45, glowSprites.blueSoft, alpha * 0.75);
      }
    }

    if (moonCells.length > 0 && entered) {
      let mx = 0;
      let my = 0;
      for (const m of moonCells) {
        mx += m.col;
        my += m.row;
      }
      mx = gridOriginX + (mx / moonCells.length + 0.5) * cellW;
      my = gridOriginY + (my / moonCells.length + 0.5) * cellH;
      addGlow(mx, my, cellH * 7.2, glowSprites.blueSoft, 0.44);

      for (const m of moonCells) {
        const px = gridOriginX + (m.col + 0.5) * cellW;
        const py = gridOriginY + (m.row + 0.5) * cellH;
        const tw = 0.88 + 0.12 * Math.sin(t * 1.4 + m.phase);
        const lum = m.bright * tw;
        ctx.fillStyle = rgba(lerp(185, 248, lum), lerp(206, 250, lum), 255, 0.92 * lum);
        ctx.fillText(m.glyph, px, py);
      }
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      const p = s.age / s.life;
      if (p >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      const fade = Math.sin(p * Math.PI);
      for (let k = 0; k < 10; k++) {
        const kt = k / 10;
        const tx = s.x - s.vx * kt * 0.42;
        const ty = s.y - s.vy * kt * 0.42;
        const a = (1 - kt) * fade;
        if (a < 0.05) continue;
        ctx.fillStyle = rgba(226, 240, 255, a * 0.9);
        ctx.fillText(k === 0 ? '*' : k < 3 ? '·' : '.', tx, ty);
        if (k < 4) {
          addGlow(tx, ty, cellH * (1.8 - kt * 1.1), glowSprites.white, a * 0.48);
        }
      }
    }
  }

  function drawSnow(t, dt) {
    for (const f of snowFlakes) {
      if (!paused) {
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;
        if (f.y > height + 16) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x < -16) f.x = width + 12;
        if (f.x > width + 16) f.x = -12;
      }
      ctx.fillStyle = rgba(220, 236, 255, f.alpha);
      ctx.fillText(f.glyph, f.x, f.y);
    }
  }

  function drawFrostBursts(dt) {
    for (let i = frostBursts.length - 1; i >= 0; i--) {
      const b = frostBursts[i];
      if (!paused) {
        b.age += dt;
        b.rot += b.rotSpeed * dt;
      }
      const p = b.age / b.life;
      if (p >= 1) {
        frostBursts.splice(i, 1);
        continue;
      }

      const grow = 1 - Math.pow(1 - clamp(p * 2.4, 0, 1), 3);
      const fadeOut = 1 - smoothstep(0.55, 1.0, p);
      const flash = Math.exp(-p * 6.5);
      const cosR = Math.cos(b.rot);
      const sinR = Math.sin(b.rot);

      addGlow(b.x, b.y, b.maxR * (0.95 + 0.55 * flash), glowSprites.white, 0.55 * fadeOut + 0.45 * flash);

      for (const pt of b.particles) {
        const px = b.x + (pt.dx * cosR - pt.dy * sinR) * grow;
        const py = b.y + (pt.dx * sinR + pt.dy * cosR) * grow;
        const a = fadeOut * (0.45 + 0.55 * pt.weight);
        if (a < 0.04) continue;
        ctx.fillStyle = rgba(226, 244, 255, a);
        ctx.fillText(pt.glyph, px, py);
        if (pt.weight > 0.72) {
          addGlow(px, py, cellH * 1.4, glowSprites.white, a * 0.35);
        }
      }
    }
  }

  // Draw expanding energy ripple rings triggered by clicking the tree/star
  function drawEnergyPulseRings(dt) {
    for (let i = energyPulses.length - 1; i >= 0; i--) {
      const p = energyPulses[i];
      if (!paused) p.age += dt;
      const t = p.age / p.life;
      if (t >= 1) {
        energyPulses.splice(i, 1);
        continue;
      }
      const r = t * p.maxRadius;
      const alpha = (1 - t) * (1 - t) * 0.42;
      ctx.save();
      ctx.strokeStyle = p.hue === 'cyan'
        ? rgba(130, 232, 255, alpha)
        : rgba(255, 224, 144, alpha);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTreeAndStar(t) {
    const pal = PALETTES[paletteIdx];
    const bulbGlyphs = ['·', 'o', 'O', '@', '0', '*'];

    const sunAngle = t * 0.52;

    // Sweeping diagonal golden-white light beam
    const sweepCycle = 5.4;
    const sweepU = ((t * 0.92) % sweepCycle) / 2.9;
    const sweepActive = t > 4.2 && sweepU <= 1.25;
    const sweepPos = lerp(-1.35, 1.35, clamp(sweepU / 1.25, 0, 1));

    // Spiral comet climbing upward
    const cometCycle = 12.0;
    const cometPhase = t < 3.6 ? -1 : ((t - 3.6) % cometCycle) / 3.8;
    const cometActive = cometPhase >= 0 && cometPhase <= 1.08;
    const cometNy = cometActive ? 1 - clamp(cometPhase, 0, 1) : -10;
    const cometAngle = cometActive ? Math.sin(cometPhase * Math.PI * 3.8 - 0.6) * 1.32 : 0;

    const postWavePos = t > 5.4 ? ((t - 5.4) * 0.19) % 1.9 - 0.45 : -2;

    // Subtle interactive pointer light across the tree
    if (pointer.active && pointer.overTree) {
      addGlow(pointer.x, pointer.y, cellH * 6.5, glowSprites.cyan, 0.22);
    }

    for (let i = 0; i < treeCells.length; i++) {
      const cell = treeCells[i];
      const age = t - cell.born;
      if (age < 0) continue;

      const px = gridOriginX + (cell.col + 0.5) * cellW;
      const py = gridOriginY + (cell.row + 0.5) * cellH;

      const light = clamp(0.45 + 0.55 * Math.cos(cell.angle - sunAngle * 0.85), 0, 1);

      let fresh = 0;
      if (cell.kind !== KIND_TRUNK) {
        fresh = Math.exp(-age * 2.15);
        const dWave = Math.abs(cell.ny - postWavePos);
        if (dWave < 0.055) {
          fresh = Math.max(fresh, (1 - dWave / 0.055) * 0.24 * cell.tone);
        }
      } else {
        fresh = Math.exp(-age * 4.5) * 0.45;
      }

      // Interactive pointer proximity spotlight
      let ptrLight = 0;
      if (pointer.active) {
        const pd = Math.hypot(px - pointer.x, py - pointer.y);
        if (pd < cellH * 7.5) {
          ptrLight = Math.pow(1 - pd / (cellH * 7.5), 2.0);
        }
      }

      // Interactive click ripple wave energy
      let rippleLight = 0;
      for (let k = 0; k < energyPulses.length; k++) {
        const ep = energyPulses[k];
        const epT = ep.age / ep.life;
        const epR = epT * ep.maxRadius;
        const dist = Math.hypot(px - ep.x, py - ep.y);
        const diff = Math.abs(dist - epR);
        if (diff < cellH * 4.2) {
          rippleLight = Math.max(rippleLight, (1 - diff / (cellH * 4.2)) * (1 - epT));
        }
      }

      let sweepLight = 0;
      if (sweepActive && cell.kind !== KIND_TRUNK) {
        const diagCoord = cell.nx + (cell.ny - 0.5) * 0.62;
        const dist = Math.abs(diagCoord - sweepPos);
        if (dist < 0.26) {
          sweepLight = Math.pow(1 - dist / 0.26, 2.0);
        }
      }

      let cometGlow = 0;
      if (cometActive && cell.kind !== KIND_TRUNK) {
        const dy = (cell.ny - cometNy) * 6.5;
        const da = (cell.angle - cometAngle) * 2.2;
        const d2 = dy * dy + da * da;
        if (d2 < 0.9) {
          cometGlow = Math.exp(-d2 * 4.2);
        }
      }

      let r = 0;
      let g = 0;
      let b = 0;
      let glyph = cell.baseGlyph;
      let alpha = 1;

      if (cell.kind === KIND_TRUNK) {
        const level = (0.48 + 0.58 * light) * cell.tone;
        r = 192 * level;
        g = 128 * level;
        b = 64 * level;
        alpha = clamp(age * 4.2, 0, 1);
      } else if (cell.kind === KIND_PINE) {
        const mix = clamp(0.32 + 0.54 * light + (cell.tierEdge ? 0.18 : 0), 0, 1);
        const level = (0.50 + 0.72 * light) * cell.tone;
        r = lerp(pal.pineCool[0], pal.pineWarm[0], mix) * level;
        g = lerp(pal.pineCool[1], pal.pineWarm[1], mix) * level;
        b = lerp(pal.pineCool[2], pal.pineWarm[2], mix) * level;
        if (cell.edge) alpha = 0.88;
      } else if (cell.kind === KIND_GLASS) {
        const gc = pal.glass[cell.paletteSlot % pal.glass.length];
        const shim = Math.pow(light, 3.6) * 1.15 + sweepLight * 0.8 + ptrLight * 0.75 + rippleLight * 0.9;
        const level = 0.58 + 0.55 * light;
        r = gc[0] * level + shim * 135;
        g = gc[1] * level + shim * 145;
        b = gc[2] * level + shim * 160;
        if (shim > 0.65) {
          addGlow(px, py, cellH * 2.1, glowSprites.white, clamp(shim * 0.2, 0, 0.38));
        }
      } else {
        const bc = pal.bulbs[cell.paletteSlot % pal.bulbs.length];
        const pulse = clamp(
          0.5 +
            0.35 * Math.sin(t * cell.freq + cell.phase) +
            0.15 * Math.sin(t * (cell.freq * 1.73) - cell.phase) +
            sweepLight * 0.45 +
            ptrLight * 0.4 +
            rippleLight * 0.65,
          0,
          1
        );
        const level = 0.72 + 0.74 * pulse;
        glyph = bulbGlyphs[Math.min(bulbGlyphs.length - 1, Math.floor(pulse * bulbGlyphs.length))];
        r = bc[0] * level + pulse * 14;
        g = bc[1] * level + pulse * 24;
        b = bc[2] * level + pulse * 44;

        if (pulse > 0.24 && age > 0.15) {
          const glowR = cellH * (1.55 + pulse * 1.9);
          addGlow(px, py, glowR, pickGlowSprite(bc), 0.12 + pulse * 0.36);
        }
      }

      if (sweepLight > 0.04) {
        r = lerp(r, 255, sweepLight * 0.76);
        g = lerp(g, 244, sweepLight * 0.68);
        b = lerp(b, 206, sweepLight * 0.54);
        if (sweepLight > 0.25 && cell.kind !== KIND_TRUNK) {
          addGlow(px, py, cellH * (2.4 + sweepLight * 2.5), glowSprites.gold, sweepLight * 0.24);
        }
      }

      if (ptrLight > 0.04) {
        r = lerp(r, 178, ptrLight * 0.62);
        g = lerp(g, 238, ptrLight * 0.62);
        b = lerp(b, 255, ptrLight * 0.65);
      }

      if (rippleLight > 0.05) {
        glyph = rippleLight > 0.48 ? '*' : glyph;
        r = lerp(r, 255, rippleLight * 0.85);
        g = lerp(g, 246, rippleLight * 0.82);
        b = lerp(b, 210, rippleLight * 0.72);
        if (rippleLight > 0.35 && cell.kind === KIND_BULB) {
          addGlow(px, py, cellH * 2.8, glowSprites.white, rippleLight * 0.32);
        }
      }

      if (fresh > 0.04) {
        if (fresh > 0.38) glyph = '#';
        else if (fresh > 0.28 && cell.kind === KIND_PINE) glyph = '*';
        const f = clamp(fresh, 0, 1);
        r = lerp(r, pal.frost[0], f);
        g = lerp(g, pal.frost[1], f);
        b = lerp(b, pal.frost[2], f);
        if (f > 0.32) {
          addGlow(px, py, cellH * (1.8 + f * 2.3), glowSprites.white, f * 0.30);
        }
      }

      if (cometGlow > 0.05) {
        r = lerp(r, 255, cometGlow * 0.9);
        g = lerp(g, 236, cometGlow * 0.85);
        b = lerp(b, 178, cometGlow * 0.65);
        addGlow(px, py, cellH * (2.6 + cometGlow * 2.8), glowSprites.gold, cometGlow * 0.34);
      }

      ctx.fillStyle = rgba(clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255), alpha);
      ctx.fillText(glyph, px, py);
    }

    // Comet head
    if (cometActive && cometPhase <= 1.0) {
      const hFrac = clamp(cometNy, 0.02, 0.96);
      const canopyRows = Math.max(1, treeBottomRow - treeTopRow);
      const coneHalf = Math.pow(hFrac, 0.94) * treeBaseHalfCols * 0.88;
      const cx = gridOriginX + (treeCenterCol + Math.sin(cometAngle) * coneHalf + 0.5) * cellW;
      const cy = gridOriginY + (treeTopRow + hFrac * canopyRows + 0.5) * cellH;
      addGlow(cx, cy, cellH * 5.2, glowSprites.gold, 0.62);
      addGlow(cx, cy, cellH * 2.5, glowSprites.white, 0.68);
    }

    // Warm ground glow beneath the tree
    const groundX = gridOriginX + (treeCenterCol + 0.5) * cellW;
    const groundY = gridOriginY + (trunkBottomRow + 0.8) * cellH;
    const groundGlow = smoothstep(0.6, 3.8, t);
    if (groundGlow > 0.02) {
      addGlow(groundX, groundY, cellH * 11.5, glowSprites.gold, 0.24 * groundGlow);
      addGlow(groundX, groundY - cellH * 3.5, cellH * 12.0, glowSprites.emerald, 0.14 * groundGlow);
    }

    // Interactive 5-pointed ASCII Star Crown
    const starAppear = smoothstep(3.8, 4.75, t);
    if (starAppear > 0.01 && starCells.length > 0) {
      const { x: scx, y: scy } = getStarCenterPx();
      const hoverBoost = pointer.overTree && interactStage === 1 ? 1.24 : 1.0;
      const invitePulse = interactStage === 1 ? 0.12 * Math.sin(t * 4.5) : 0;
      const pulse = (0.9 + 0.1 * Math.sin(t * 2.6) + invitePulse) * hoverBoost;

      const rayGrad = ctx.createRadialGradient(scx, scy, cellH * 0.2, scx, scy, cellH * 11.8 * pulse);
      rayGrad.addColorStop(0, rgba(pal.starGlow[0], pal.starGlow[1], pal.starGlow[2], 0.36 * starAppear));
      rayGrad.addColorStop(0.32, rgba(pal.starGlow[0], pal.starGlow[1], pal.starGlow[2], 0.13 * starAppear));
      rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.arc(scx, scy, cellH * 11.8 * pulse, 0, Math.PI * 2);
      ctx.fill();

      addGlow(scx, scy, cellH * 8.4 * pulse, glowSprites.gold, 0.88 * starAppear);
      addGlow(scx, scy, cellH * 3.8 * pulse, glowSprites.white, 0.80 * starAppear);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(scx, scy);

      // Anamorphic horizontal lens flare
      const flareW = cellH * 15.0 * pulse;
      const flareGrad = ctx.createLinearGradient(-flareW, 0, flareW, 0);
      flareGrad.addColorStop(0, 'rgba(0,0,0,0)');
      flareGrad.addColorStop(0.38, rgba(pal.starGlow[0], pal.starGlow[1], pal.starGlow[2], 0.10 * starAppear));
      flareGrad.addColorStop(0.5, rgba(255, 250, 228, 0.42 * starAppear));
      flareGrad.addColorStop(0.62, rgba(pal.starGlow[0], pal.starGlow[1], pal.starGlow[2], 0.10 * starAppear));
      flareGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = flareGrad;
      ctx.fillRect(-flareW, -cellH * 0.18, flareW * 2, cellH * 0.36);

      const rayAngles = [-Math.PI / 2, Math.PI / 2, -0.35, Math.PI + 0.35, 0.42, Math.PI - 0.42];
      for (let i = 0; i < rayAngles.length; i++) {
        ctx.save();
        ctx.rotate(rayAngles[i] + Math.sin(t * 0.8 + i) * 0.04);
        const len = cellH * (i === 1 ? 7.8 : 5.8) * pulse;
        const halfBase = cellH * 0.44;
        const rg = ctx.createLinearGradient(0, 0, len, 0);
        rg.addColorStop(0, rgba(pal.star[0], pal.star[1], pal.star[2], 0.22 * starAppear));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, -halfBase);
        ctx.lineTo(len, 0);
        ctx.lineTo(0, halfBase);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      for (const s of starCells) {
        const px = gridOriginX + (s.col + 0.5) * cellW;
        const py = gridOriginY + (s.row + 0.5) * cellH;
        const tw = 0.86 + 0.14 * Math.sin(t * 3.8 + s.phase);
        const rr = lerp(pal.starGlow[0], 255, s.core);
        const gg = lerp(pal.starGlow[1], 252, s.core * 0.9);
        const bb = lerp(pal.starGlow[2], 235, s.core * 0.88);
        ctx.fillStyle = rgba(rr, gg, bb, starAppear * tw);
        ctx.fillText(s.glyph, px, py);
      }
    }
  }

  // ---- Main render loop ----
  function render(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    if (!paused) {
      skyTime += dt;
      if (entered) {
        treeTime += dt;

        // Unlock interactive Stage 1 as soon as the star ignites
        if (interactStage === 0 && treeTime >= 4.45) {
          interactStage = 1;
          syncInteractUI();
        }

        if (treeTime >= nextAutoBurstAt) {
          const side = Math.random() < 0.5 ? -1 : 1;
          const bx = width * (0.5 + side * (0.28 + Math.random() * 0.14));
          const by = height * (0.22 + Math.random() * 0.42);
          spawnFrostBurst(bx, by, 0.85 + Math.random() * 0.45);
          nextAutoBurstAt = treeTime + 3.0 + Math.random() * 3.2;
        }
      }

      for (const s of shootingStars) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.age += dt;
      }
      if (skyTime >= nextShootingAt) {
        spawnShootingStar();
        nextShootingAt = skyTime + 5.2 + Math.random() * 6.5;
      }
    }

    gctx.clearRect(0, 0, glowCanvas.width, glowCanvas.height);

    drawSkyAndBands(skyTime);
    drawBokeh(skyTime);
    drawCelestial(skyTime);
    drawSnow(skyTime, dt);
    if (entered) {
      drawTreeAndStar(treeTime);
      drawEnergyPulseRings(dt);
      drawFrostBursts(dt);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(glowCanvas, 0, 0, width, height);
    ctx.restore();

    requestAnimationFrame(render);
  }

  // ---- UI Elements & Interactive Flow ----
  const introEl = document.getElementById('intro');
  const introTitle = document.getElementById('intro-title');
  const btnEnter = document.getElementById('btn-enter');
  const mainUI = document.getElementById('main-ui');
  const btnReplay = document.getElementById('btn-replay');
  const btnTheme = document.getElementById('btn-theme');
  const themeDot = document.getElementById('theme-dot');
  const themeLabel = document.getElementById('theme-label');
  const btnPause = document.getElementById('btn-pause');
  const pauseLabel = document.getElementById('pause-label');
  const iconPause = document.getElementById('icon-pause');
  const iconPlay = document.getElementById('icon-play');
  const greetingReveal = document.getElementById('greeting-reveal');
  const greetingText = document.getElementById('greeting-text');
  const wishPanel = document.getElementById('wish-panel');
  const wishText = document.getElementById('wish-text');
  const btnInteract = document.getElementById('btn-interact');
  const interactLabel = document.getElementById('interact-label');
  const enterFlash = document.getElementById('enter-flash');

  function syncInteractUI() {
    if (interactStage === 0) {
      btnInteract.classList.add('waiting');
      interactLabel.textContent = 'Illuminating the tree…';
    } else if (interactStage === 1) {
      btnInteract.classList.remove('waiting');
      interactLabel.textContent = 'Touch the star to wake the sky';
    } else if (interactStage === 2) {
      btnInteract.classList.remove('waiting');
      interactLabel.textContent = 'Tap again to unwrap your wish';
    } else {
      btnInteract.classList.remove('waiting');
      interactLabel.textContent = 'Unwrap another wish';
    }
  }

  function advanceInteraction(originX, originY) {
    if (!entered) return;
    const star = getStarCenterPx();
    const ox = originX != null ? originX : star.x;
    const oy = originY != null ? originY : star.y;

    if (interactStage === 0) {
      // Allow impatient clicks to jump straight to revealing Merry Christmas!
      interactStage = 1;
    }

    if (interactStage === 1) {
      interactStage = 2;
      triggerTreePulse(ox, oy, 'gold');
      spawnFrostBurst(star.x, star.y, 1.3);
      spawnShootingStar();
      greetingReveal.classList.add('shown');
      runCipherDecode(greetingText, 'Merry Christmas', {
        durationMs: 2400,
        delayMs: 180,
        stepMs: 85,
        trailWidth: 3,
      });
      syncInteractUI();
    } else {
      interactStage = 3;
      const hue = Math.random() < 0.5 ? 'cyan' : 'gold';
      triggerTreePulse(ox, oy, hue);
      spawnFrostBurst(ox, oy, 1.05);
      wishPanel.classList.add('shown');
      runCipherDecode(wishText, pickNewWish(), {
        stepMs: 74,
        trailWidth: 5,
      });
      syncInteractUI();
    }
  }

  function enterExperience() {
    if (entered) return;
    entered = true;
    treeTime = 0;
    interactStage = 0;
    paused = false;
    nextAutoBurstAt = 7.6;
    frostBursts = [];
    energyPulses = [];

    if (greetingText._cipherTimer) {
      clearTimeout(greetingText._cipherTimer);
      greetingText._cipherTimer = null;
    }
    if (wishText._cipherTimer) {
      clearTimeout(wishText._cipherTimer);
      wishText._cipherTimer = null;
    }
    greetingText.classList.remove('decoding');
    wishText.classList.remove('decoding');
    greetingReveal.classList.remove('shown');
    greetingText.textContent = '';
    wishPanel.classList.remove('shown');
    wishText.textContent = '';
    syncInteractUI();
    syncPauseUI();
    syncThemeUI();
    spawnShootingStar();

    if (enterFlash) {
      enterFlash.classList.remove('boom');
      void enterFlash.offsetWidth;
      enterFlash.classList.add('boom');
    }

    // Start background MP3 song inside user click gesture
    startMusic();

    document.body.classList.remove('state-intro');
    introEl.classList.add('leaving');
    mainUI.classList.remove('hidden');
    mainUI.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => mainUI.classList.add('visible'));
  }

  function replay() {
    if (!entered) return;
    treeTime = 0;
    interactStage = 0;
    paused = false;
    nextShootingAt = skyTime + 0.6;
    nextAutoBurstAt = 7.6;
    frostBursts = [];
    energyPulses = [];

    if (greetingText._cipherTimer) {
      clearTimeout(greetingText._cipherTimer);
      greetingText._cipherTimer = null;
    }
    if (wishText._cipherTimer) {
      clearTimeout(wishText._cipherTimer);
      wishText._cipherTimer = null;
    }
    greetingText.classList.remove('decoding');
    wishText.classList.remove('decoding');
    greetingReveal.classList.remove('shown');
    greetingText.textContent = '';
    wishPanel.classList.remove('shown');
    wishText.textContent = '';
    syncInteractUI();
    syncPauseUI();
    setMusicPaused(false);
  }

  function syncThemeUI() {
    const pal = PALETTES[paletteIdx];
    themeLabel.textContent = pal.name;
    themeDot.style.background = pal.dot;
  }

  function cycleTheme() {
    paletteIdx = (paletteIdx + 1) % PALETTES.length;
    syncThemeUI();
    if (entered) {
      const star = getStarCenterPx();
      triggerTreePulse(star.x, star.y, paletteIdx % 2 === 0 ? 'gold' : 'cyan');
    }
  }

  function syncPauseUI() {
    pauseLabel.textContent = paused ? 'Resume' : 'Pause';
    iconPause.classList.toggle('hidden', paused);
    iconPlay.classList.toggle('hidden', !paused);
  }

  function togglePause() {
    if (!entered) return;
    paused = !paused;
    syncPauseUI();
    setMusicPaused(paused);
  }

  btnEnter.addEventListener('click', enterExperience);
  btnReplay.addEventListener('click', replay);
  btnTheme.addEventListener('click', cycleTheme);
  btnPause.addEventListener('click', togglePause);
  btnInteract.addEventListener('click', () => {
    const star = getStarCenterPx();
    advanceInteraction(star.x, star.y);
  });

  // Live pointer spotlight & hover state
  canvas.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.overTree = entered && isOverTreeOrStar(e.clientX, e.clientY);
    canvas.classList.toggle('hover-tree', pointer.overTree);
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
    pointer.overTree = false;
    canvas.classList.remove('hover-tree');
  });

  // Click on star/tree to advance interaction; click open sky for frost burst
  canvas.addEventListener('pointerdown', (e) => {
    if (!entered) return;
    if (isOverTreeOrStar(e.clientX, e.clientY)) {
      advanceInteraction(e.clientX, e.clientY);
    } else {
      spawnFrostBurst(e.clientX, e.clientY, 1.0 + Math.random() * 0.35);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!entered) {
      if (e.key === 'Enter') enterExperience();
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      togglePause();
    } else if (e.key === 'r' || e.key === 'R') {
      replay();
    } else if (e.key === 't' || e.key === 'T') {
      cycleTheme();
    } else if (e.key === 'Enter') {
      const star = getStarCenterPx();
      advanceInteraction(star.x, star.y);
    }
  });

  window.addEventListener('resize', resize);

  // Start intro with a slow, graceful cipher reveal on "Merry Christmas"
  resize();
  syncThemeUI();
  spawnShootingStar();
  runCipherDecode(introTitle, 'Merry Christmas', {
    durationMs: 2500,
    delayMs: 420,
    stepMs: 90,
    trailWidth: 3,
  });
  requestAnimationFrame(render);
})();
