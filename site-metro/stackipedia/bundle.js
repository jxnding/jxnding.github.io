/* Auto-generated unified Canvas 2D bundle — do not edit directly */
(function(modules) {
  var cache = {};
  function load(id) {
    if (cache[id]) return cache[id].exports;
    var entry = modules[id];
    if (!entry) throw new Error('Module not found: ' + id);
    var mod = { exports: {} };
    cache[id] = mod;
    var localRequire = function(rel) {
      var target = entry[1][rel];
      if (!target) throw new Error('Unresolved dependency ' + rel + ' in ' + id);
      return load(target);
    };
    entry[0](localRequire, mod, mod.exports);
    return mod.exports;
  }
  load("./platforms/web/main.js");
})({
  "./platforms/web/main.js": [function(require, module, exports) {
/* HTML5 Web Canvas Entry Point */

const { createWebAdapter } = require('./adapter');
const { createCanvasApp } = require('../../renderer/canvas-app');

const platform = createWebAdapter();
const app = createCanvasApp(platform);

// Expose for convenient local DevTools inspection
window.__GAME_APP__ = app;

const previewModal = new URLSearchParams(window.location.search || '').get('modal');
if (previewModal === 'shop') app.engine.openShopModal('boosters');
else if (previewModal === 'skins') app.engine.openShopModal('skins');
else if (previewModal === 'settings') app.engine.openSettingsModal();
else if (previewModal === 'daily') app.engine.openDailyModal();
else if (previewModal === 'encyclopedia') app.engine.openEncyclopediaModal();

  }, {"./adapter":"./platforms/web/adapter.js","../../renderer/canvas-app":"./renderer/canvas-app.js"}],
  "./platforms/web/adapter.js": [function(require, module, exports) {
/* HTML5 Web Canvas Platform Adapter (runs the exact same Canvas 2D base as TikTok!) */

const { SOUND_FILES } = require('../../core/audio-controller');

function createWebAdapter() {
  const canvas = document.getElementById('game-canvas') || (() => {
    const c = document.createElement('canvas');
    c.id = 'game-canvas';
    document.body.appendChild(c);
    return c;
  })();

  // Optional `?tiktok-preview=1` query flag simulates TikTok top-right capsule inset
  const params = new URLSearchParams(window.location.search || '');
  const simulateTikTokCapsule = params.get('tiktok-preview') === '1';

  // Web Audio API + HTMLAudio fallback
  let audioCtx = null;
  const buffers = {};
  let preloadStarted = false;
  let useHtmlFallback = window.location.protocol === 'file:';

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (!preloadStarted && !useHtmlFallback) {
      preloadAudio();
    }
    return audioCtx;
  }

  function preloadAudio() {
    if (preloadStarted || useHtmlFallback) return;
    preloadStarted = true;
    const c = ensureAudioCtx();
    if (!c) return;
    Object.entries(SOUND_FILES).forEach(([key, url]) => {
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => (arr ? c.decodeAudioData(arr) : null))
        .then((decoded) => {
          if (decoded) buffers[key] = decoded;
        })
        .catch(() => {
          useHtmlFallback = true;
        });
    });
  }

  function playSound(key, { volume = 0.6, rate = 1.0, delay = 0 } = {}) {
    const url = SOUND_FILES[key];
    if (!url) return;
    const c = ensureAudioCtx();
    if (!c || useHtmlFallback || !buffers[key]) {
      const run = () => {
        try {
          const a = new Audio(url);
          a.volume = Math.max(0, Math.min(1, volume));
          a.playbackRate = Math.max(0.5, Math.min(2.0, rate));
          a.play().catch(() => {});
        } catch (_) {}
      };
      if (delay > 0) setTimeout(run, Math.round(delay * 1000));
      else run();
      return;
    }

    const src = c.createBufferSource();
    src.buffer = buffers[key];
    src.playbackRate.setValueAtTime(rate, c.currentTime + delay);
    const gain = c.createGain();
    gain.gain.setValueAtTime(Math.max(0.001, volume), c.currentTime + delay);
    src.connect(gain);
    gain.connect(c.destination);
    src.start(c.currentTime + delay);
  }

  function getViewportInfo() {
    const width = Math.max(320, Math.round(window.innerWidth));
    const height = Math.max(480, Math.round(window.innerHeight));
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const safeTop = simulateTikTokCapsule ? 54 : 8;
    const safeBottom = 8;
    return { width, height, dpr, safeTop, safeBottom };
  }

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return [clientX - rect.left, clientY - rect.top];
  }

  // Simulated Rewarded Video Ad preview dialog for local Web testing
  function showRewardedAd(placement) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:9999;background:rgba(10,16,28,0.86);display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#fff;';

      let seconds = 3;
      overlay.innerHTML = `
        <div style="width:300px;background:#1E293B;border:2px solid #F59E0B;border-radius:18px;padding:20px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,0.45);">
          <div style="font-size:11px;font-weight:800;letter-spacing:1px;color:#FCD34D;text-transform:uppercase;">Rewarded Ad Preview (${placement})</div>
          <div style="font-size:18px;font-weight:900;margin:10px 0 6px;">TikTok Rewarded Video</div>
          <div id="ad-countdown" style="font-size:13px;color:#CBD5E1;margin-bottom:16px;">Reward ready in ${seconds}s…</div>
          <div style="display:flex;gap:10px;justify-content:center;">
            <button id="ad-cancel" style="flex:1;padding:10px;border-radius:10px;border:none;background:#475569;color:#fff;font-weight:800;cursor:pointer;">Close Early</button>
            <button id="ad-claim" disabled style="flex:1;padding:10px;border-radius:10px;border:none;background:#22C55E;color:#fff;font-weight:800;opacity:0.45;cursor:not-allowed;">Claim Reward</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const countdownEl = overlay.querySelector('#ad-countdown');
      const btnCancel = overlay.querySelector('#ad-cancel');
      const btnClaim = overlay.querySelector('#ad-claim');

      const timer = setInterval(() => {
        seconds--;
        if (seconds <= 0) {
          clearInterval(timer);
          countdownEl.textContent = 'Ad complete! Claim your reward.';
          btnClaim.disabled = false;
          btnClaim.style.opacity = '1';
          btnClaim.style.cursor = 'pointer';
        } else {
          countdownEl.textContent = `Reward ready in ${seconds}s…`;
        }
      }, 1000);

      const cleanup = (rewarded) => {
        clearInterval(timer);
        overlay.remove();
        resolve({ rewarded });
      };

      btnCancel.addEventListener('click', () => cleanup(false));
      btnClaim.addEventListener('click', () => {
        if (!btnClaim.disabled) cleanup(true);
      });
    });
  }

  return {
    name: 'web',
    createCanvas: () => canvas,
    createImage: () => new Image(),
    getViewportInfo,
    getStorageSync: (key) => {
      try {
        return localStorage.getItem(key);
      } catch (_) {
        return null;
      }
    },
    setStorageSync: (key, val) => {
      try {
        localStorage.setItem(key, val);
      } catch (_) {}
    },
    primeAudio: () => {
      ensureAudioCtx();
      preloadAudio();
    },
    playSound,
    pauseAllAudio: () => {},
    setLoadingProgress: () => {},
    // Gate simulated TikTok rewarded ad modal behind ?tiktok-preview=1 so public web stays clean
    isRewardedAdSupported: () => simulateTikTokCapsule,
    showRewardedAd,
    onPointerDown: (cb) => {
      canvas.addEventListener('pointerdown', (e) => {
        const [x, y] = toCanvasCoords(e.clientX, e.clientY);
        cb(x, y);
      });
    },
    onPointerMove: (cb) => {
      canvas.addEventListener('pointermove', (e) => {
        const [x, y] = toCanvasCoords(e.clientX, e.clientY);
        cb(x, y);
      });
    },
    onPointerUp: (cb) => {
      window.addEventListener('pointerup', (e) => {
        const [x, y] = toCanvasCoords(e.clientX, e.clientY);
        cb(x, y);
      });
    },
    onWheel: (cb) => {
      canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          cb(e.deltaY);
        },
        { passive: false }
      );
    },
    onKeyDown: (cb) => {
      window.addEventListener('keydown', (e) => cb(e.key));
    },
    onResize: (cb) => {
      window.addEventListener('resize', cb);
    },
    onLifecycle: ({ onShow, onHide }) => {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) onHide && onHide();
        else onShow && onShow();
      });
    },
    requestAnimationFrame: (cb) => window.requestAnimationFrame(cb)
  };
}

module.exports = {
  createWebAdapter
};

  }, {"../../core/audio-controller":"./core/audio-controller.js"}],
  "./core/audio-controller.js": [function(require, module, exports) {
/* Platform-agnostic sound cue controller delegating playback to PlatformAdapter */

const SOUND_FILES = {
  click: 'assets/sounds/click_003.mp3',
  pluck: 'assets/sounds/pluck_001.mp3',
  back: 'assets/sounds/back_002.mp3',
  undo: 'assets/sounds/back_003.mp3',
  whoosh: 'assets/sounds/rollover6.mp3',
  dockDrop: 'assets/sounds/drop_001.mp3',
  drop: 'assets/sounds/drop_003.mp3',
  reveal: 'assets/sounds/question_003.mp3',
  glassSoft: 'assets/sounds/glass_001.mp3',
  glassMid: 'assets/sounds/glass_004.mp3',
  glassBright: 'assets/sounds/glass_006.mp3',
  peekLift: 'assets/sounds/maximize_006.mp3',
  confirm1: 'assets/sounds/confirmation_001.mp3',
  confirm2: 'assets/sounds/confirmation_002.mp3',
  confirm4: 'assets/sounds/confirmation_004.mp3',
  bell: 'assets/sounds/bong_001.mp3',
  shuffle: 'assets/sounds/scroll_003.mp3',
  tick: 'assets/sounds/tick_002.mp3',
  error: 'assets/sounds/error_005.mp3'
};

function createAudioController(platform) {
  let enabled = true;

  function play(key, { volume = 0.6, rate = 1.0, delay = 0 } = {}) {
    if (!enabled) return;
    if (platform && typeof platform.playSound === 'function') {
      platform.playSound(key, { volume, rate, delay });
    }
  }

  return {
    SOUND_FILES,
    isEnabled: () => enabled,
    setEnabled: (v) => {
      enabled = Boolean(v);
    },
    toggle() {
      enabled = !enabled;
      if (enabled) play('click', { volume: 0.55, rate: 1.08 });
      return enabled;
    },
    tap() {
      play('click', { volume: 0.5, rate: 1.04 });
    },
    pickup(count = 1) {
      const rate = 0.98 + Math.min(count - 1, 5) * 0.055;
      play('pluck', { volume: 0.65, rate });
    },
    deselect() {
      play('back', { volume: 0.45, rate: 1.0 });
    },
    whoosh(count = 1) {
      const rate = 1.0 + Math.min(count - 1, 4) * 0.045;
      play('whoosh', { volume: 0.48, rate });
    },
    land(count = 1, combo = 0) {
      const steps = Math.min(count, 6);
      const comboBoost = combo >= 2 ? Math.min(combo - 1, 7) * 0.045 : 0;
      for (let i = 0; i < steps; i++) {
        play('drop', {
          volume: 0.68,
          rate: 0.96 + i * 0.07 + comboBoost,
          delay: i * 0.032
        });
      }
      if (combo >= 2) {
        const chimeRate = 0.98 + Math.min(combo - 2, 6) * 0.08;
        play(combo >= 4 ? 'glassBright' : 'glassSoft', {
          volume: combo >= 4 ? 0.44 : 0.34,
          rate: chimeRate,
          delay: Math.min(steps - 1, 3) * 0.025 + 0.02
        });
      }
    },
    dockLand(count = 1) {
      const steps = Math.min(count, 3);
      for (let i = 0; i < steps; i++) {
        play('dockDrop', {
          volume: 0.62,
          rate: 0.94 + i * 0.08,
          delay: i * 0.036
        });
      }
    },
    reveal() {
      play('reveal', { volume: 0.58, rate: 1.06 });
    },
    peek() {
      play('peekLift', { volume: 0.45, rate: 1.12 });
      play('glassBright', { volume: 0.68, rate: 1.08, delay: 0.05 });
    },
    buy() {
      play('confirm1', { volume: 0.65, rate: 1.05 });
      play('glassMid', { volume: 0.52, rate: 1.2, delay: 0.07 });
    },
    unlock() {
      play('confirm4', { volume: 0.7, rate: 1.02 });
      play('glassBright', { volume: 0.45, rate: 1.15, delay: 0.09 });
    },
    shuffle() {
      for (let i = 0; i < 3; i++) {
        play('shuffle', { volume: 0.52, rate: 0.92 + i * 0.1, delay: i * 0.065 });
      }
    },
    undo() {
      play('undo', { volume: 0.58, rate: 1.0 });
    },
    lockColumn() {
      play('confirm2', { volume: 0.72, rate: 1.0 });
      play('bell', { volume: 0.48, rate: 1.25, delay: 0.06 });
      play('glassBright', { volume: 0.58, rate: 1.12, delay: 0.14 });
      play('glassMid', { volume: 0.48, rate: 1.32, delay: 0.24 });
    },
    fuseColumn(index = 0) {
      const rate = 0.88 + Math.min(index, 8) * 0.075;
      play('peekLift', { volume: 0.36, rate });
      play('glassBright', { volume: 0.62, rate: rate * 1.05, delay: 0.06 });
      play('confirm1', { volume: 0.46, rate, delay: 0.08 });
    },
    funFactReveal() {
      play('confirm4', { volume: 0.68, rate: 1.08 });
      play('glassMid', { volume: 0.58, rate: 1.22, delay: 0.06 });
      play('glassBright', { volume: 0.52, rate: 1.38, delay: 0.14 });
    },
    starPop(index = 0) {
      const rates = [0.96, 1.12, 1.32];
      const r = rates[Math.min(index, 2)];
      play('glassMid', { volume: 0.65, rate: r });
      play('confirm1', { volume: 0.48, rate: r * 0.95, delay: 0.03 });
    },
    gemTick(step = 0) {
      play('tick', { volume: 0.34, rate: 1.0 + Math.min(step, 10) * 0.04 });
      if (step % 2 === 0) {
        play('glassSoft', { volume: 0.22, rate: 1.1 + Math.min(step, 10) * 0.04 });
      }
    },
    error() {
      play('error', { volume: 0.52, rate: 1.0 });
    },
    win() {
      play('confirm2', { volume: 0.68, rate: 1.0 });
      play('confirm4', { volume: 0.72, rate: 1.06, delay: 0.22 });
      play('bell', { volume: 0.46, rate: 1.35, delay: 0.28 });
      play('glassBright', { volume: 0.55, rate: 1.22, delay: 0.4 });
    }
  };
}

module.exports = {
  SOUND_FILES,
  createAudioController
};

  }, {}],
  "./renderer/canvas-app.js": [function(require, module, exports) {
/* Unified Canvas 2D Renderer & Main Game Loop (zero DOM dependencies — runs identically on Web & TikTok) */

const CONFIG = require('../core/config');
const MANIFEST = require('../core/sprites-manifest');
const { createAudioController } = require('../core/audio-controller');
const { createGameEngine } = require('../core/engine');
const {
  font,
  fillRoundRect,
  strokeRoundRect,
  drawBevelButton,
  drawSprite,
  drawTextStroke,
  createHitRegistry
} = require('./draw-utils');
const { drawBackground } = require('./scenery');
const { drawActiveModal } = require('./modals');

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function createCanvasApp(platform) {
  const canvas = platform.createCanvas();
  const ctx = canvas.getContext('2d');
  const audio = createAudioController(platform);
  const hits = createHitRegistry();

  let atlasImg = null;
  let atlasReady = false;
  let viewport = { width: 390, height: 844, dpr: 2, safeTop: 12, safeBottom: 12 };
  let layout = null;

  // Animation & FX states
  let flyAnims = []; // { tile, x0, y0, x1, y1, sz0, sz1, startMs, durMs }
  let flyingTileIds = new Set();
  let landBounces = new Map(); // tileId -> startMs
  let laneShakes = new Map(); // colIdx -> startMs
  let laneShuffles = new Map(); // colIdx -> startMs
  let sparkles = []; // { x, y, vx, vy, color, startMs, durMs, size, star }
  let callouts = []; // { text, x, y, startMs, durMs, color, bg }
  let beams = []; // { x, y, w, h, startMs, durMs }
  let shockwaves = []; // { x, y, startMs, durMs, maxR }
  let confetti = []; // { x, y, vx, vy, w, h, rot, vrot, color }
  let confettiUntil = 0;
  let fusionState = null; // { entries, startMs, totalMs, onComplete }

  // Touch drag/scroll tracking (for Shop Skins list)
  const scrollState = { viewport: null, maxScroll: 0 };
  let pointerState = { active: false, startX: 0, startY: 0, lastY: 0, dragging: false };

  const engine = createGameEngine(platform, audio, {
    onResetRound() {
      flyAnims = [];
      flyingTileIds.clear();
      landBounces.clear();
      laneShakes.clear();
      laneShuffles.clear();
      sparkles = [];
      callouts = [];
      beams = [];
      shockwaves = [];
      confetti = [];
      confettiUntil = 0;
      fusionState = null;
    },
    onFlyMove({ moves, destKind, combo, onDone }) {
      if (!layout) {
        if (destKind === 'dock') audio.dockLand(moves.length);
        else audio.land(moves.length, combo);
        onDone();
        return;
      }
      const now = Date.now();
      flyAnims = [];
      flyingTileIds = new Set();

      moves.forEach((m, i) => {
        const fromRect = getSlotOrTileRect(m.from);
        const toRect = getSlotOrTileRect(m.to);
        flyingTileIds.add(m.tile.id);
        flyAnims.push({
          tile: m.tile,
          x0: fromRect.x,
          y0: fromRect.y,
          sz0: fromRect.size,
          x1: toRect.x,
          y1: toRect.y,
          sz1: toRect.size,
          startMs: now + i * 26,
          durMs: 185
        });
      });

      const lastEnd = 185 + Math.max(0, moves.length - 1) * 26;
      setTimeout(() => {
        if (destKind === 'dock') audio.dockLand(moves.length);
        else audio.land(moves.length, combo);
      }, 170);

      setTimeout(() => {
        const landNow = Date.now();
        moves.forEach((m) => landBounces.set(m.tile.id, landNow));
        flyAnims = [];
        flyingTileIds.clear();
        onDone();
      }, lastEnd + 16);
    },
    onShakeLane({ colIdx }) {
      laneShakes.set(colIdx, Date.now());
    },
    onShuffleAnim({ colIndices }) {
      const now = Date.now();
      colIndices.forEach((idx) => laneShuffles.set(idx, now));
    },
    onCombo({ colIdx, combo }) {
      if (!layout || colIdx < 0) return;
      const lane = layout.lanes[colIdx];
      if (!lane) return;
      const col = engine.state.cols[colIdx];
      const topY = lane.y + lane.h - (col ? col.tiles.length : 1) * (layout.tileSize + layout.tileGap) - 14;
      setTimeout(() => {
        callouts.push({
          text: engine.t().comboCallout(combo),
          x: Math.max(76, Math.min(viewport.width - 76, lane.x + lane.w / 2)),
          y: Math.max(lane.y + 16, topY),
          startMs: Date.now(),
          durMs: 920,
          color: '#FFFFFF',
          bg: '#F97316'
        });
      }, 175);
    },
    onColumnLocked({ colIdx }) {
      if (!layout) return;
      const lane = layout.lanes[colIdx];
      if (!lane) return;
      const now = Date.now();
      const cx = lane.x + lane.w / 2;

      beams.push({ x: lane.x, y: lane.y, w: lane.w, h: lane.h, startMs: now, durMs: 700 });
      [0.82, 0.5, 0.16].forEach((ratio, idx) => {
        shockwaves.push({
          x: cx,
          y: lane.y + lane.h * ratio,
          startMs: now + idx * 80,
          durMs: 560,
          maxR: lane.w * 1.15
        });
      });
      callouts.push({
        text: engine.t().calloutLocked,
        x: Math.max(76, Math.min(viewport.width - 76, cx)),
        y: lane.y + 18,
        startMs: now,
        durMs: 1100,
        color: '#78350F',
        bg: '#FDE047'
      });

      const colors = ['#FFE169', '#FFFFFF', '#7BF1A8', '#FF9F1C', '#6CE2FF', '#FF7AA2'];
      for (let i = 0; i < 24; i++) {
        const p = i / 24;
        const angle = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 85;
        sparkles.push({
          x: cx + (Math.random() - 0.5) * lane.w * 0.6,
          y: lane.y + lane.h * (0.94 - p * 0.88),
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 35,
          color: colors[i % colors.length],
          startMs: now + Math.floor(p * 160),
          durMs: 780,
          size: i % 2 === 0 ? 5.5 : 4,
          star: i % 2 === 0
        });
      }
    },
    onPeekSparkle({ colIdx, rowIdx }) {
      if (!layout) return;
      const rect = getSlotOrTileRect({ kind: 'col', colIdx, rowIdx });
      const now = Date.now();
      const colors = ['#5CE0FF', '#FFFFFF', '#FFF3A1', '#2CA8FF'];
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
        const spd = 35 + Math.random() * 45;
        sparkles.push({
          x: rect.x + rect.size / 2,
          y: rect.y + rect.size / 2,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          color: colors[i % colors.length],
          startMs: now,
          durMs: 560,
          size: 4.5,
          star: i % 2 === 0
        });
      }
    },
    onWinFinale({ onComplete }) {
      if (!layout) {
        onComplete();
        return;
      }
      const now = Date.now();
      const entries = [];
      engine.state.cols.forEach((col, cIdx) => {
        if (col.locked && col.tiles.length > 0 && layout.lanes[cIdx]) {
          const lane = layout.lanes[cIdx];
          entries.push({
            cIdx,
            type: col.tiles[0].type,
            cx: lane.x + lane.w / 2,
            cy: lane.y + lane.h / 2,
            delayMs: entries.length * 75,
            soundPlayed: false
          });
        }
      });

      if (entries.length === 0) {
        onComplete();
        return;
      }

      const totalMs = entries.length * 75 + 250 + 680;
      fusionState = { entries, startMs: now, totalMs, onComplete };
      setTimeout(() => {
        if (!engine.state.won) return;
        fusionState = null;
        onComplete();
      }, totalMs);
    },
    onConfetti() {
      startConfetti();
    }
  });

  function startConfetti() {
    const colors = ['#FFD43B', '#FF6B6B', '#69DB7C', '#4DABF7', '#DA77F2', '#FFFFFF'];
    confetti = Array.from({ length: 85 }, () => ({
      x: Math.random() * viewport.width,
      y: -20 - Math.random() * viewport.height * 0.4,
      w: 7 + Math.random() * 6,
      h: 5 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 180,
      vy: 140 + Math.random() * 220,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 8,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    confettiUntil = Date.now() + 4200;
  }

  function syncViewport() {
    const info = platform.getViewportInfo();
    viewport = info;
    const dpr = Math.min(3, Math.max(1, info.dpr || 1));
    canvas.width = Math.round(info.width * dpr);
    canvas.height = Math.round(info.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function computeLayout() {
    const w = viewport.width;
    const h = viewport.height;
    const shellW = Math.min(w, 460);
    const shellX = Math.round((w - shellW) / 2);
    const padX = 10;
    const innerW = shellW - padX * 2;

    const topY = Math.max(10, viewport.safeTop + 6);
    const botPad = Math.max(10, viewport.safeBottom + 6);

    const hudH = 54;
    const stripH = 34;
    const dockH = 68;
    const boosterH = 66;
    const vGap = 8;

    const hudY = topY;
    const stripY = hudY + hudH + 4;
    const boosterY = h - botPad - boosterH;
    const dockY = boosterY - vGap - dockH;
    const boardY = stripY + stripH + 8;
    const boardH = Math.max(220, dockY - vGap - boardY);

    const colCount = engine.state.cols.length || 8;
    const tileGap = 2;
    const lanePad = 3;
    const laneGap = colCount >= 9 ? 3 : 4;

    const maxByWidth = Math.floor((innerW - laneGap * (colCount - 1) - colCount * lanePad * 2) / colCount);
    const maxByHeight = Math.floor((boardH - 12 - tileGap * (CONFIG.MAX_COL_HEIGHT - 1)) / CONFIG.MAX_COL_HEIGHT);
    const tileSize = Math.max(26, Math.min(48, maxByWidth, maxByHeight));

    const laneW = tileSize + lanePad * 2;
    const laneH = tileSize * CONFIG.MAX_COL_HEIGHT + tileGap * (CONFIG.MAX_COL_HEIGHT - 1) + 10;
    const totalBoardW = laneW * colCount + laneGap * (colCount - 1);
    const boardStartX = Math.round(shellX + (shellW - totalBoardW) / 2);
    const laneTopY = Math.round(boardY + (boardH - laneH) / 2);

    const lanes = [];
    for (let c = 0; c < colCount; c++) {
      lanes.push({
        x: boardStartX + c * (laneW + laneGap),
        y: laneTopY,
        w: laneW,
        h: laneH
      });
    }

    // Dock slots (3 slots centered inside pill dock)
    const dockSlotSz = Math.min(52, Math.max(42, tileSize + 8));
    const dockGap = 12;
    const dockW = dockSlotSz * 3 + dockGap * 2 + 28;
    const dockX = Math.round(shellX + (shellW - dockW) / 2);
    const dockSlots = [];
    for (let s = 0; s < 3; s++) {
      dockSlots.push({
        x: dockX + 14 + s * (dockSlotSz + dockGap),
        y: Math.round(dockY + (dockH - dockSlotSz) / 2),
        size: dockSlotSz
      });
    }

    layout = {
      w,
      h,
      shellX,
      shellW,
      innerW,
      padX,
      hudY,
      hudH,
      stripY,
      stripH,
      boardY,
      boardH,
      tileSize,
      tileGap,
      lanePad,
      lanes,
      dockX,
      dockY,
      dockW,
      dockH,
      dockSlots,
      boosterY,
      boosterH
    };
  }

  function getSlotOrTileRect(loc) {
    if (loc.kind === 'dock') {
      const slot = layout.dockSlots[loc.slotIdx];
      const pad = 4;
      return { x: slot.x + pad, y: slot.y + pad, size: slot.size - pad * 2 };
    }
    const lane = layout.lanes[loc.colIdx];
    const sz = layout.tileSize;
    const x = lane.x + layout.lanePad;
    const y = lane.y + lane.h - 5 - (loc.rowIdx + 1) * sz - loc.rowIdx * layout.tileGap;
    return { x, y, size: sz };
  }

  /* ==================== DRAWING SECTIONS ==================== */
  function drawTile(x, y, size, tile, palette, {
    selected = false,
    peekable = false,
    groupBadge = null,
    nowSec = 0,
    scale = 1,
    alpha = 1
  } = {}) {
    ctx.save();
    if (alpha < 1) ctx.globalAlpha *= alpha;

    const cx = x + size / 2;
    const cy = y + size / 2;
    const liftY = selected ? -6 : 0;

    ctx.translate(cx, cy + liftY);
    if (scale !== 1) ctx.scale(scale, scale);

    const r = Math.max(6, Math.round(size * 0.22));
    const half = size / 2;

    if (tile.hidden) {
      drawBevelButton(ctx, -half, -half, size, size, r, {
        bgTop: peekable ? '#D8F5FF' : '#E8EDF2',
        bgBot: peekable ? '#A5E8FF' : '#D5DCE4',
        lip: peekable ? '#0EA5E9' : '#B5C0CC',
        lipHeight: 3.5,
        border: peekable ? '#0284C7' : '#5E6B7A',
        borderWidth: peekable ? 2 : 1.4,
        shadow: 'rgba(0,0,0,0.2)'
      });
      if (peekable) {
        const pulse = 0.55 + 0.45 * Math.sin(nowSec * 6);
        strokeRoundRect(ctx, -half - 1.5, -half - 1.5, size + 3, size + 3, r + 1.5, `rgba(56, 224, 255, ${pulse.toFixed(2)})`, 2);
      }
      const ip = Math.round(size * 0.14);
      drawSprite(ctx, atlasImg, MANIFEST, 'items.mystery', -half + ip, -half + ip - 1, size - ip * 2, size - ip * 2);
    } else {
      const ts = palette.tile;
      if (selected) {
        fillRoundRect(ctx, -half - 2, -half - 2, size + 4, size + 4, r + 2, 'rgba(255, 232, 102, 0.52)');
      }
      drawBevelButton(ctx, -half, -half, size, size, r, {
        bgTop: tile.peeked ? '#E8FAFF' : ts.bgTop,
        bgBot: tile.peeked ? '#CBEFFF' : ts.bgBot,
        lip: tile.peeked ? '#38BDF8' : ts.lip,
        lipHeight: Math.max(3, size * 0.085),
        border: selected ? '#FFD43B' : tile.peeked ? '#0EA5E9' : ts.border,
        borderWidth: selected ? 2.2 : 1.3,
        shadow: 'rgba(0,0,0,0.22)'
      });
      const ip = Math.round(size * 0.1);
      drawSprite(ctx, atlasImg, MANIFEST, `items.${tile.type}`, -half + ip, -half + ip - 1.5, size - ip * 2, size - ip * 2);
    }

    if (groupBadge) {
      const bw = 24;
      const bh = 15;
      fillRoundRect(ctx, half - bw + 4, -half - 6, bw, bh, 7.5, '#F97316');
      strokeRoundRect(ctx, half - bw + 4, -half - 6, bw, bh, 7.5, '#FFFFFF', 1.4);
      ctx.font = font(9.5, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(groupBadge, half - bw / 2 + 4, -half + 1.8);
    }

    ctx.restore();
  }

  function drawHud(palette) {
    const tr = engine.t();
    const { state, prefs } = engine;
    const { shellX, shellW, padX, hudY } = layout;
    const sqSz = 36;
    const leftX = shellX + padX;
    const rightEdge = shellX + shellW - padX;

    // 1. Settings square button
    drawBevelButton(ctx, leftX, hudY + 4, sqSz, sqSz, 11, {
      bgTop: '#FFFFFF',
      bgBot: '#EDF3F0',
      lip: palette.outlineDark,
      lipHeight: 3
    });
    drawSprite(ctx, atlasImg, MANIFEST, 'ui.gear', leftX + 6, hudY + 9, 24, 24);
    hits.add(leftX, hudY + 4, sqSz, sqSz, () => {
      audio.tap();
      engine.openSettingsModal();
    });

    // 2. Daily Space Challenge button + dot
    const dailyX = leftX + sqSz + 6;
    drawBevelButton(ctx, dailyX, hudY + 4, sqSz, sqSz, 11, {
      bgTop: '#4F5BD5',
      bgBot: '#2E2B7A',
      lip: '#18164F',
      lipHeight: 3
    });
    drawSprite(ctx, atlasImg, MANIFEST, 'ui.calendar', dailyX + 6, hudY + 9, 24, 24);
    if (!prefs.dailyClearedDates.includes(engine.getTodayDateKey())) {
      ctx.fillStyle = '#FF4D6D';
      ctx.beginPath();
      ctx.arc(dailyX + sqSz - 3, hudY + 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    hits.add(dailyX, hudY + 4, sqSz, sqSz, () => {
      audio.tap();
      engine.openDailyModal();
    });

    // 3. Right Quick Pill (Restart | Sound)
    const pillW = 68;
    const pillX = rightEdge - pillW;
    drawBevelButton(ctx, pillX, hudY + 4, pillW, sqSz, 18, {
      bgTop: '#FFFFFF',
      bgBot: '#EDF3F0',
      lip: palette.outlineDark,
      lipHeight: 3
    });
    drawSprite(ctx, atlasImg, MANIFEST, 'ui.restart', pillX + 8, hudY + 11, 20, 20);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(pillX + pillW / 2 - 0.5, hudY + 10, 1, 20);
    drawSprite(ctx, atlasImg, MANIFEST, prefs.sfx ? 'ui.soundOn' : 'ui.soundOff', pillX + pillW / 2 + 7, hudY + 11, 20, 20);
    hits.add(pillX, hudY + 4, pillW / 2, sqSz, () => {
      audio.tap();
      engine.restartCurrent();
    });
    hits.add(pillX + pillW / 2, hudY + 4, pillW / 2, sqSz, () => {
      engine.toggleSound();
    });

    // 4. Encyclopedia Fun Fact Book button + claimable mastery badge
    const bookX = pillX - sqSz - 6;
    drawBevelButton(ctx, bookX, hudY + 4, sqSz, sqSz, 11, {
      bgTop: '#FFF3C4',
      bgBot: '#FCD34D',
      lip: '#B45309',
      lipHeight: 3
    });
    drawSprite(ctx, atlasImg, MANIFEST, 'ui.book', bookX + 6, hudY + 9, 24, 24);
    if (engine.hasClaimableThemeMastery()) {
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(bookX + sqSz - 3, hudY + 6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = font(9, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', bookX + sqSz - 3, hudY + 6.5);
    }
    hits.add(bookX, hudY + 4, sqSz, sqSz, () => {
      audio.tap();
      engine.openEncyclopediaModal();
    });

    // 5. Center Level Nav + Subtitle cleanly inside the free span between left & right HUD clusters
    const leftEnd = dailyX + sqSz + 6;
    const rightStart = bookX - 6;
    const centerX = Math.round((leftEnd + rightStart) / 2);
    if (state.isDaily) {
      const backW = 58;
      fillRoundRect(ctx, leftEnd + 2, hudY + 4, backW, 24, 12, 'rgba(255,255,255,0.2)');
      ctx.font = font(10.5, 800);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.exitDaily, leftEnd + 2 + backW / 2, hudY + 16.5);
      hits.add(leftEnd, hudY + 2, backW + 4, 28, () => {
        audio.tap();
        engine.startLevel(prefs.currentLevel);
      });

      const titleCenterX = Math.round((leftEnd + backW + 8 + rightStart) / 2);
      drawTextStroke(ctx, tr.dailyHudTitle, titleCenterX, hudY + 17, {
        size: 15,
        weight: 900,
        stroke: palette.outlineShadow,
        strokeWidth: 3.5,
        maxWidth: Math.max(60, rightStart - (leftEnd + backW + 8))
      });
      drawTextStroke(ctx, tr.dailySubtitle(state.config.types), shellX + shellW / 2, hudY + 42, {
        size: 11,
        weight: 800,
        color: 'rgba(255,255,255,0.92)',
        stroke: palette.outlineShadow,
        strokeWidth: 2.5
      });
    } else {
      const canPrev = state.level > 1;
      const canNext = engine.isLevelUnlocked(state.level + 1);
      const navW = Math.min(164, Math.max(110, rightStart - leftEnd - 4));
      const arrowSz = 24;

      // Prev arrow
      ctx.save();
      ctx.globalAlpha = canPrev ? 1 : 0.35;
      fillRoundRect(ctx, centerX - navW / 2, hudY + 5, arrowSz, arrowSz, 12, palette.chipBg);
      ctx.font = font(16, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('‹', centerX - navW / 2 + arrowSz / 2, hudY + 16.5);
      ctx.restore();
      if (canPrev) {
        hits.add(centerX - navW / 2 - 4, hudY + 2, arrowSz + 8, 30, () => {
          audio.tap();
          engine.startLevel(state.level - 1);
        });
      }

      // Level Title button -> opens Settings/Level picker
      drawTextStroke(ctx, `${tr.levelTitle(state.level)} ▾`, centerX, hudY + 17, {
        size: 17.5,
        weight: 900,
        stroke: palette.outlineShadow,
        strokeWidth: 3.5,
        maxWidth: navW - arrowSz * 2 - 6
      });
      hits.add(centerX - navW / 2 + arrowSz + 2, hudY + 2, navW - arrowSz * 2 - 4, 30, () => {
        audio.tap();
        engine.openSettingsModal();
      });

      // Next arrow
      ctx.save();
      ctx.globalAlpha = canNext ? 1 : 0.35;
      fillRoundRect(ctx, centerX + navW / 2 - arrowSz, hudY + 5, arrowSz, arrowSz, 12, palette.chipBg);
      ctx.font = font(16, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('›', centerX + navW / 2 - arrowSz / 2, hudY + 16.5);
      ctx.restore();
      if (canNext) {
        hits.add(centerX + navW / 2 - arrowSz - 4, hudY + 2, arrowSz + 8, 30, () => {
          audio.tap();
          engine.startLevel(state.level + 1);
        });
      }

      drawTextStroke(
        ctx,
        tr.subtitle(state.theme, state.config.types, state.config.isBoss),
        shellX + shellW / 2,
        hudY + 42,
        {
          size: 11,
          weight: 800,
          color: 'rgba(255,255,255,0.92)',
          stroke: palette.outlineShadow,
          strokeWidth: 2.5,
          maxWidth: shellW - 36
        }
      );
    }
  }

  function drawStatusStrip(palette) {
    const tr = engine.t();
    const { state, prefs } = engine;
    const { shellX, shellW, padX, stripY } = layout;
    const leftX = shellX + padX;
    const rightEdge = shellX + shellW - padX;
    const chipH = 28;
    const now = Date.now();

    // Left chip: Stacks 0 / K
    const lockedCount = state.cols.filter((c) => c.locked).length;
    const leftChipW = 92;
    fillRoundRect(ctx, leftX, stripY, leftChipW, chipH, 14, palette.chipBg);
    ctx.save();
    ctx.font = font(11, 700);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tr.stacksLabel, leftX + 10, stripY + chipH / 2 + 0.5);
    ctx.font = font(12.5, 900);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'right';
    ctx.fillText(`${lockedCount}/${state.config.types}`, leftX + leftChipW - 10, stripY + chipH / 2 + 0.5);
    ctx.restore();

    // Right chip: Gem Wallet (+) -> opens Shop
    const gemChipW = 84;
    const gemX = rightEdge - gemChipW;
    fillRoundRect(ctx, gemX, stripY, gemChipW, chipH, 14, palette.chipBg);
    strokeRoundRect(ctx, gemX + 0.75, stripY + 0.75, gemChipW - 1.5, chipH - 1.5, 13.5, 'rgba(124,227,255,0.55)', 1.2);
    drawSprite(ctx, atlasImg, MANIFEST, 'ui.gem', gemX + 7, stripY + 5, 18, 18);
    ctx.save();
    ctx.font = font(13, 900);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(prefs.gems), gemX + 46, stripY + chipH / 2 + 0.5);
    ctx.restore();
    fillRoundRect(ctx, gemX + gemChipW - 22, stripY + 5, 18, 18, 9, '#38BDF8');
    ctx.save();
    ctx.font = font(13, 900);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', gemX + gemChipW - 13, stripY + 13.8);
    ctx.restore();
    hits.add(gemX, stripY - 2, gemChipW, chipH + 4, () => {
      audio.tap();
      engine.openShopModal('boosters');
    });

    // Center slot: Peek banner > Toast > Combo > Timer
    const centerX = shellX + shellW / 2;
    const maxCenterW = gemX - (leftX + leftChipW) - 12;

    if (state.peekMode) {
      const pw = Math.min(maxCenterW, 186);
      fillRoundRect(ctx, centerX - pw / 2, stripY, pw, chipH, 14, '#0284C7');
      strokeRoundRect(ctx, centerX - pw / 2 + 0.75, stripY + 0.75, pw - 1.5, chipH - 1.5, 13.5, '#7DD3FC', 1.4);
      ctx.save();
      ctx.font = font(11.5, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.peekBanner, centerX, stripY + chipH / 2 + 0.5, pw - 16);
      ctx.restore();
      hits.add(centerX - pw / 2, stripY, pw, chipH, () => {
        state.peekMode = false;
        audio.tap();
      });
    } else if (state.toastUntil > now && state.toastText) {
      const tw = Math.min(maxCenterW, 196);
      fillRoundRect(ctx, centerX - tw / 2, stripY, tw, chipH, 14, 'rgba(15, 23, 42, 0.85)');
      ctx.save();
      ctx.font = font(11.5, 800);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.toastText, centerX, stripY + chipH / 2 + 0.5, tw - 16);
      ctx.restore();
    } else if (state.comboChipUntil > now && state.comboChipText) {
      const cw = Math.min(maxCenterW, 118);
      fillRoundRect(ctx, centerX - cw / 2, stripY, cw, chipH, 14, '#F97316');
      ctx.save();
      ctx.font = font(12.5, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.comboChipText, centerX, stripY + chipH / 2 + 0.5);
      ctx.restore();
    } else {
      const isFirstDailyToday = state.isDaily && !prefs.dailyClearedDates.includes(state.dailyDateKey);
      const tier = engine.getCurrentSpeedTier(state.elapsedSec, state.config, isFirstDailyToday);
      const dotColor = tier.tier === 'gold' ? '#FDE047' : tier.tier === 'silver' ? '#E2E8F0' : '#FDBA74';
      const tw = Math.min(maxCenterW, 118);
      fillRoundRect(ctx, centerX - tw / 2, stripY, tw, chipH, 14, palette.chipBg);

      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(centerX - tw / 2 + 14, stripY + chipH / 2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.font = font(12.5, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(engine.formatTime(state.elapsedSec), centerX - 6, stripY + chipH / 2 + 0.5);
      ctx.font = font(11.5, 900);
      ctx.fillStyle = dotColor;
      ctx.textAlign = 'right';
      ctx.fillText(`+${tier.gems}`, centerX + tw / 2 - 10, stripY + chipH / 2 + 0.5);
      ctx.restore();
    }
  }

  function drawBoard(palette, nowMs, nowSec) {
    const { state } = engine;
    const sel = state.selection;
    const selectedGroup = sel && sel.source === 'col' ? engine.getTopGroup(sel.index) : null;

    state.cols.forEach((col, cIdx) => {
      const lane = layout.lanes[cIdx];
      if (!lane) return;

      // Shake offset
      let shakeX = 0;
      const shakeStart = laneShakes.get(cIdx);
      if (shakeStart) {
        const dt = nowMs - shakeStart;
        if (dt < 320) {
          shakeX = Math.sin(dt * 0.055) * 5 * (1 - dt / 320);
        } else {
          laneShakes.delete(cIdx);
        }
      }

      // Shuffle wave scale
      let shufScale = 1;
      const shufStart = laneShuffles.get(cIdx);
      if (shufStart) {
        const dt = nowMs - shufStart;
        if (dt < 360) {
          shufScale = 1 + Math.sin((dt / 360) * Math.PI) * 0.05;
        } else {
          laneShuffles.delete(cIdx);
        }
      }

      const isSelectedLane = !state.peekMode && sel && sel.source === 'col' && sel.index === cIdx;
      let isValidTarget = false;
      if (!state.peekMode && sel && !isSelectedLane) {
        isValidTarget =
          sel.source === 'col'
            ? engine.canMoveColToCol(sel.index, cIdx)
            : engine.canMoveDockToCol(sel.index, cIdx);
      }

      ctx.save();
      ctx.translate(lane.x + lane.w / 2 + shakeX, lane.y + lane.h / 2);
      if (shufScale !== 1) ctx.scale(shufScale, shufScale);
      ctx.translate(-(lane.x + lane.w / 2), -(lane.y + lane.h / 2));

      // Lane container trough
      const fill = isValidTarget
        ? 'rgba(255, 245, 155, 0.28)'
        : col.locked
          ? 'rgba(255, 245, 155, 0.14)'
          : palette.laneFill;
      const stroke = isValidTarget
        ? 'rgba(255, 232, 110, 0.92)'
        : isSelectedLane
          ? 'rgba(255, 255, 255, 0.9)'
          : palette.laneLine;

      fillRoundRect(ctx, lane.x, lane.y, lane.w, lane.h, 11, fill);
      strokeRoundRect(ctx, lane.x + 0.75, lane.y + 0.75, lane.w - 1.5, lane.h - 1.5, 10.5, stroke, isValidTarget ? 2 : 1.2);

      // Register lane hit target
      hits.add(lane.x, lane.y, lane.w, lane.h, () => engine.onLaneClick(cIdx));

      // Check if fusion finale is converging this column
      let fusionEntry = null;
      if (fusionState) {
        fusionEntry = fusionState.entries.find((e) => e.cIdx === cIdx) || null;
      }

      // Draw stacked tiles bottom -> top
      col.tiles.forEach((tile, rIdx) => {
        if (flyingTileIds.has(tile.id)) return;
        const rect = getSlotOrTileRect({ kind: 'col', colIdx: cIdx, rowIdx: rIdx });

        let drawY = rect.y;
        let drawScale = 1;
        let drawAlpha = 1;

        // Grand Fusion convergence animation
        if (fusionEntry) {
          const dt = nowMs - (fusionState.startMs + fusionEntry.delayMs);
          if (dt >= 0) {
            const convT = Math.min(1, dt / 250);
            const eased = easeOutCubic(convT);
            const targetY = lane.y + lane.h / 2 - rect.size / 2;
            drawY = rect.y + (targetY - rect.y) * eased;
            drawScale = 1 - eased * 0.4;
            drawAlpha = 1 - eased;
          }
        }

        // Landing bounce squash/pop
        const bounceStart = landBounces.get(tile.id);
        if (bounceStart) {
          const bdt = nowMs - bounceStart;
          if (bdt < 220) {
            drawScale *= 1 + Math.sin((bdt / 220) * Math.PI) * 0.1;
          } else {
            landBounces.delete(tile.id);
          }
        }

        const isTileSelected =
          isSelectedLane && selectedGroup && rIdx >= selectedGroup.startIdx;
        const groupBadge =
          isTileSelected && rIdx === col.tiles.length - 1 && selectedGroup.count > 1
            ? `×${selectedGroup.count}`
            : null;
        const isPeekable = state.peekMode && tile.hidden && !col.locked;

        if (drawAlpha > 0.01) {
          drawTile(rect.x, drawY, rect.size, tile, palette, {
            selected: isTileSelected,
            peekable: isPeekable,
            groupBadge,
            nowSec,
            scale: drawScale,
            alpha: drawAlpha
          });
        }

        // Override hit region for peekable mystery tiles so tapping reveals that exact tile!
        if (isPeekable) {
          hits.add(rect.x, rect.y, rect.size, rect.size, () => {
            engine.onTileClickInPeek(cIdx, rIdx);
          });
        }
      });

      // Locked column golden check badge
      if (col.locked && !fusionState) {
        const bSz = 22;
        const bx = lane.x + (lane.w - bSz) / 2;
        const by = lane.y - 9;
        fillRoundRect(ctx, bx, by, bSz, bSz, bSz / 2, '#22C55E');
        strokeRoundRect(ctx, bx, by, bSz, bSz, bSz / 2, '#FFFFFF', 2);
        drawSprite(ctx, atlasImg, MANIFEST, 'ui.check', bx + 3, by + 3, bSz - 6, bSz - 6);
      }

      ctx.restore();
    });
  }

  function drawDock(palette, nowSec) {
    const tr = engine.t();
    const { state, prefs, CONFIG: CFG } = engine;
    const { dockX, dockY, dockW, dockH, dockSlots } = layout;

    // Dock tray pill
    drawBevelButton(ctx, dockX, dockY, dockW, dockH, 20, {
      bgTop: palette.dockBg,
      bgBot: palette.outlineShadow,
      lip: palette.outlineShadow,
      lipHeight: 4,
      border: palette.dockRim,
      borderWidth: 2
    });

    const sel = state.selection;
    const openSlots = state.dockUnlocked ? 3 : 2;
    const selectedDockTile = sel && sel.source === 'dock' ? state.dock[sel.index] : null;
    const matchingDockCount = selectedDockTile
      ? state.dock.slice(0, openSlots).filter((it) => it && it.type === selectedDockTile.type).length
      : 0;

    dockSlots.forEach((slot, sIdx) => {
      const isLockedSlot = sIdx === 2 && !state.dockUnlocked;
      const isValidTarget = !isLockedSlot && !state.dock[sIdx] && sel && sel.source === 'col' && !state.peekMode;

      if (isLockedSlot) {
        const hasTicket = prefs.unlocks > 0;
        const hasGems = !hasTicket && prefs.gems >= CFG.PRICE_UNLOCK_1;
        drawBevelButton(ctx, slot.x, slot.y, slot.size, slot.size, 12, {
          bgTop: hasTicket || hasGems ? '#38BDF8' : '#FBBF24',
          bgBot: hasTicket || hasGems ? '#1D4ED8' : '#D97706',
          lip: hasTicket || hasGems ? '#1E3A8A' : '#92400E',
          lipHeight: 3,
          border: 'rgba(255,255,255,0.55)'
        });
        drawSprite(ctx, atlasImg, MANIFEST, hasTicket || hasGems ? 'ui.unlock' : 'ui.videoAd', slot.x + (slot.size - 24) / 2, slot.y + 4, 24, 22);
        ctx.save();
        ctx.font = font(10.5, 900);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lbl = hasTicket ? `${tr.unlock} (${prefs.unlocks})` : hasGems ? `💎${CFG.PRICE_UNLOCK_1}` : tr.stuckPillAd;
        ctx.fillText(lbl, slot.x + slot.size / 2, slot.y + slot.size - 11, slot.size - 6);
        ctx.restore();
      } else {
        fillRoundRect(
          ctx,
          slot.x,
          slot.y,
          slot.size,
          slot.size,
          12,
          isValidTarget ? 'rgba(255, 245, 155, 0.34)' : 'rgba(0, 0, 0, 0.2)'
        );
        strokeRoundRect(
          ctx,
          slot.x + 0.75,
          slot.y + 0.75,
          slot.size - 1.5,
          slot.size - 1.5,
          11.5,
          isValidTarget ? '#FFE066' : 'rgba(255, 255, 255, 0.28)',
          isValidTarget ? 2 : 1.2
        );

        const tile = state.dock[sIdx];
        if (tile && !flyingTileIds.has(tile.id)) {
          const pad = 4;
          const isTileSelected = Boolean(selectedDockTile && tile.type === selectedDockTile.type);
          const badge = isTileSelected && sel.index === sIdx && matchingDockCount > 1 ? `×${matchingDockCount}` : null;
          drawTile(slot.x + pad, slot.y + pad, slot.size - pad * 2, tile, palette, {
            selected: isTileSelected,
            groupBadge: badge,
            nowSec
          });
        }
      }

      hits.add(slot.x, slot.y, slot.size, slot.size, () => engine.onDockClick(sIdx));
    });
  }

  function drawBoosters(palette) {
    const tr = engine.t();
    const { state, prefs } = engine;
    const { shellX, shellW, boosterY } = layout;

    const totalShuffles = state.freeShufflesLeft + prefs.shuffles;
    const totalUndos = state.freeUndosLeft + prefs.undos;
    const capReached = state.maxPeeks <= 0 || state.peeksUsed >= state.maxPeeks;
    const noHidden = engine.countHiddenTiles() <= 0;

    const items = [
      {
        icon: 'ui.shuffle',
        label: tr.shuffle,
        badge: totalShuffles > 0 ? String(totalShuffles) : '+',
        isBuy: totalShuffles <= 0,
        disabled: false,
        active: false,
        subPill: null,
        onTap: () => engine.performShuffle(false)
      },
      {
        icon: 'ui.undo',
        label: tr.undo,
        badge: totalUndos > 0 ? String(totalUndos) : '+',
        isBuy: totalUndos <= 0,
        disabled: false,
        active: false,
        subPill: null,
        onTap: () => engine.performUndo(false)
      },
      {
        icon: 'ui.magnifier',
        label: tr.peek,
        badge: prefs.magnifiers > 0 ? String(prefs.magnifiers) : '+',
        isBuy: prefs.magnifiers <= 0,
        disabled: capReached || noHidden,
        active: state.peekMode,
        subPill: tr.peekCap(state.peeksUsed, state.maxPeeks),
        onTap: () => engine.onMagnifierClick()
      }
    ];

    const btnW = 74;
    const btnH = 56;
    const gap = 20;
    const totalW = btnW * 3 + gap * 2;
    const startX = Math.round(shellX + (shellW - totalW) / 2);

    items.forEach((it, idx) => {
      const bx = startX + idx * (btnW + gap);
      const by = boosterY + 4;

      drawBevelButton(ctx, bx, by, btnW, btnH, 16, it.active
        ? { bgTop: '#38BDF8', bgBot: '#0284C7', lip: '#0369A1', lipHeight: 4, border: '#BAE6FD', borderWidth: 2 }
        : { bgTop: '#FFFFFF', bgBot: '#EDF3F0', lip: palette.outlineDark, lipHeight: 4, disabled: it.disabled }
      );

      drawSprite(ctx, atlasImg, MANIFEST, it.icon, bx + (btnW - 30) / 2, by + 5, 30, 30, it.disabled ? 0.5 : 1);

      ctx.save();
      ctx.font = font(11, 900);
      ctx.fillStyle = it.active ? '#FFFFFF' : '#1E293B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.label, bx + btnW / 2, by + 43, btnW - 8);
      ctx.restore();

      // Count / + badge
      const badgeColor = it.isBuy ? '#F59E0B' : '#22C55E';
      fillRoundRect(ctx, bx + btnW - 18, by - 6, 22, 20, 10, badgeColor);
      strokeRoundRect(ctx, bx + btnW - 18, by - 6, 22, 20, 10, '#FFFFFF', 1.8);
      ctx.save();
      ctx.font = font(11, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.badge, bx + btnW - 7, by + 4.5);
      ctx.restore();

      if (it.subPill) {
        fillRoundRect(ctx, bx - 4, by - 6, 30, 16, 8, capReached ? '#94A3B8' : '#0284C7');
        ctx.save();
        ctx.font = font(9.5, 900);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.subPill, bx + 11, by + 2.5);
        ctx.restore();
      }

      if (!it.disabled) {
        hits.add(bx, by, btnW, btnH, it.onTap);
      }
    });
  }

  function drawFX(palette, nowMs, dtSec) {
    // 1. Beams
    beams = beams.filter((b) => {
      const t = (nowMs - b.startMs) / b.durMs;
      if (t >= 1) return false;
      if (t < 0) return true;
      ctx.save();
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.55;
      const g = ctx.createLinearGradient(b.x, b.y + b.h, b.x, b.y);
      g.addColorStop(0, '#FFE169');
      g.addColorStop(0.5, '#FFFFFF');
      g.addColorStop(1, '#7BF1A8');
      fillRoundRect(ctx, b.x, b.y, b.w, b.h, 11, g);
      ctx.restore();
      return true;
    });

    // 2. Shockwaves
    shockwaves = shockwaves.filter((s) => {
      const t = (nowMs - s.startMs) / s.durMs;
      if (t >= 1) return false;
      if (t < 0) return true;
      const r = 8 + easeOutCubic(t) * s.maxR;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.85;
      ctx.strokeStyle = '#FFF9C4';
      ctx.lineWidth = 3 * (1 - t);
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    });

    // 3. Flying tiles (parabolic arc)
    flyAnims.forEach((f) => {
      const rawT = (nowMs - f.startMs) / f.durMs;
      if (rawT < 0) {
        drawTile(f.x0, f.y0, f.sz0, f.tile, palette, { scale: 1.06 });
        return;
      }
      const t = Math.min(1, rawT);
      const e = easeOutCubic(t);
      const dx = f.x1 - f.x0;
      const lift = Math.min(-24, -Math.abs(dx) * 0.12 - 16);
      const arc = Math.sin(t * Math.PI) * lift;
      const x = f.x0 + dx * e;
      const y = f.y0 + (f.y1 - f.y0) * e + arc;
      const sz = f.sz0 + (f.sz1 - f.sz0) * e;
      const sc = 1 + Math.sin(t * Math.PI) * 0.12;
      drawTile(x, y, sz, f.tile, palette, { scale: sc });
    });

    // 4. Grand Fusion Finale Emblems + Halos
    if (fusionState) {
      fusionState.entries.forEach((entry, orderIdx) => {
        const dt = nowMs - (fusionState.startMs + entry.delayMs + 250);
        if (dt < 0) return;
        if (!entry.soundPlayed) {
          entry.soundPlayed = true;
          audio.fuseColumn(orderIdx);
          const colors = ['#FFE169', '#FFFFFF', '#7BF1A8', '#6CE2FF'];
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6 + 0.3;
            const spd = 70 + (i % 2) * 30;
            sparkles.push({
              x: entry.cx,
              y: entry.cy,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              color: colors[i % colors.length],
              startMs: nowMs,
              durMs: 540,
              size: 5,
              star: true
            });
          }
        }
        const popT = Math.min(1, dt / 260);
        const sc = easeOutBack(popT);
        const haloR = 30 + Math.sin(dt * 0.008) * 4;
        ctx.save();
        ctx.globalAlpha = 0.65;
        const hg = ctx.createRadialGradient(entry.cx, entry.cy, 4, entry.cx, entry.cy, haloR);
        hg.addColorStop(0, '#FFF8B8');
        hg.addColorStop(1, 'rgba(255, 248, 184, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(entry.cx, entry.cy, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const emSz = 56 * sc;
        drawSprite(ctx, atlasImg, MANIFEST, `items.${entry.type}`, entry.cx - emSz / 2, entry.cy - emSz / 2, emSz, emSz);
      });
    }

    // 5. Sparkles
    sparkles = sparkles.filter((sp) => {
      const t = (nowMs - sp.startMs) / sp.durMs;
      if (t >= 1) return false;
      if (t < 0) return true;
      sp.x += sp.vx * dtSec;
      sp.y += sp.vy * dtSec;
      sp.vy += 120 * dtSec;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = sp.color;
      ctx.translate(sp.x, sp.y);
      if (sp.star) {
        ctx.rotate(t * 4);
        const s = sp.size * (1 - t * 0.4);
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.4);
        ctx.lineTo(s * 0.45, -s * 0.45);
        ctx.lineTo(s * 1.4, 0);
        ctx.lineTo(s * 0.45, s * 0.45);
        ctx.lineTo(0, s * 1.4);
        ctx.lineTo(-s * 0.45, s * 0.45);
        ctx.lineTo(-s * 1.4, 0);
        ctx.lineTo(-s * 0.45, -s * 0.45);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, sp.size * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    });

    // 6. Floating Callouts
    callouts = callouts.filter((c) => {
      const t = (nowMs - c.startMs) / c.durMs;
      if (t >= 1) return false;
      if (t < 0) return true;
      const y = c.y - easeOutCubic(t) * 34;
      const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = font(12.5, 900);
      const tw = ctx.measureText(c.text).width + 22;
      fillRoundRect(ctx, c.x - tw / 2, y - 13, tw, 26, 13, c.bg);
      strokeRoundRect(ctx, c.x - tw / 2, y - 13, tw, 26, 13, '#FFFFFF', 1.6);
      ctx.fillStyle = c.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.text, c.x, y + 0.5);
      ctx.restore();
      return true;
    });

    // 7. Confetti
    if (confetti.length > 0 && nowMs < confettiUntil) {
      confetti.forEach((p) => {
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.vy += 180 * dtSec;
        p.rot += p.vrot * dtSec;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
    } else if (confetti.length > 0) {
      confetti = [];
    }
  }

  /* ==================== MAIN FRAME LOOP ==================== */
  let lastFrameMs = Date.now();
  let running = true;

  function renderFrame() {
    if (!running) return;
    const nowMs = Date.now();
    const dtSec = Math.min(0.1, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    const nowSec = nowMs / 1000;

    engine.tick(dtSec);
    computeLayout();

    const palette = CONFIG.getEffectivePalette(engine.state.theme.id, engine.prefs.activeSkin);

    // 1. Background & animated theme/skin scenery
    drawBackground(ctx, viewport.width, viewport.height, palette, nowSec);

    if (!atlasReady) {
      drawTextStroke(ctx, 'Loading Stackipedia...', viewport.width / 2, viewport.height / 2, {
        size: 18,
        weight: 900,
        stroke: palette.outlineShadow
      });
      platform.requestAnimationFrame(renderFrame);
      return;
    }

    hits.clear();
    scrollState.viewport = null;

    // 2. Gameplay HUD, Status Strip, Board, Dock, Boosters
    drawHud(palette);
    drawStatusStrip(palette);
    drawBoard(palette, nowMs, nowSec);
    drawDock(palette, nowSec);
    drawBoosters(palette);

    // 3. Board FX & Flying Tiles (under modals, except confetti)
    drawFX(palette, nowMs, dtSec);

    // 4. Active Modal Overlay (replaces/blocks underlying hits)
    if (engine.state.modal) {
      drawActiveModal(
        ctx,
        viewport.width,
        viewport.height,
        engine,
        hits,
        atlasImg,
        MANIFEST,
        palette,
        nowSec,
        scrollState
      );
      // Re-draw confetti on top of Win modal!
      if (engine.state.modal === 'win' && confetti.length > 0 && nowMs < confettiUntil) {
        confetti.forEach((p) => {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        });
      }
    }

    platform.requestAnimationFrame(renderFrame);
  }

  /* ==================== INPUT & LIFECYCLE BINDINGS ==================== */
  platform.onPointerDown((x, y) => {
    if (platform.primeAudio) platform.primeAudio();
    pointerState = { active: true, startX: x, startY: y, lastY: y, dragging: false };
  });

  platform.onPointerMove((x, y) => {
    if (!pointerState.active) return;
    const dy = y - pointerState.lastY;
    pointerState.lastY = y;
    const totalMove = Math.hypot(x - pointerState.startX, y - pointerState.startY);
    if (totalMove > 8) pointerState.dragging = true;

    if (pointerState.dragging && engine.state.modal === 'shop' && scrollState.viewport) {
      const vp = scrollState.viewport;
      if (pointerState.startX >= vp.x && pointerState.startX <= vp.x + vp.w &&
          pointerState.startY >= vp.y && pointerState.startY <= vp.y + vp.h) {
        engine.state.shopScrollY = Math.max(0, Math.min(scrollState.maxScroll, engine.state.shopScrollY - dy));
      }
    }
  });

  platform.onPointerUp((x, y) => {
    const wasDragging = pointerState.dragging;
    pointerState.active = false;
    pointerState.dragging = false;
    if (wasDragging) return;
    const hit = hits.hitTest(x, y);
    if (hit && typeof hit.onTap === 'function') {
      hit.onTap();
    }
  });

  if (platform.onWheel) {
    platform.onWheel((deltaY) => {
      if (engine.state.modal === 'shop' && scrollState.maxScroll > 0) {
        engine.state.shopScrollY = Math.max(0, Math.min(scrollState.maxScroll, engine.state.shopScrollY + deltaY * 0.6));
      }
    });
  }

  if (platform.onKeyDown) {
    platform.onKeyDown((key) => {
      if (key === 'Escape') {
        engine.state.selection = null;
        engine.state.peekMode = false;
        engine.closeModal();
        return;
      }
      if (engine.state.modal) return;
      if (key >= '1' && key <= '9') {
        const idx = Number(key) - 1;
        if (idx < engine.state.cols.length) engine.onLaneClick(idx);
      } else if (key.toLowerCase() === 'z') {
        engine.performUndo(false);
      } else if (key.toLowerCase() === 's') {
        engine.performShuffle(false);
      } else if (key.toLowerCase() === 'p') {
        engine.onMagnifierClick();
      } else if (key.toLowerCase() === 'q') {
        engine.onDockClick(0);
      } else if (key.toLowerCase() === 'w') {
        engine.onDockClick(1);
      } else if (key.toLowerCase() === 'e') {
        engine.onDockClick(2);
      }
    });
  }

  if (platform.onResize) {
    platform.onResize(() => {
      syncViewport();
    });
  }

  if (platform.onLifecycle) {
    platform.onLifecycle({
      onHide: () => {
        engine.pause();
        if (platform.pauseAllAudio) platform.pauseAllAudio();
      },
      onShow: () => {
        engine.resume();
      }
    });
  }

  // Boot & load sprite atlas
  syncViewport();
  if (platform.setLoadingProgress) platform.setLoadingProgress(0.25);

  atlasImg = platform.createImage();
  atlasImg.onload = () => {
    atlasReady = true;
    if (platform.setLoadingProgress) platform.setLoadingProgress(1);
  };
  atlasImg.onerror = () => {
    atlasReady = true;
    if (platform.setLoadingProgress) platform.setLoadingProgress(1);
  };
  atlasImg.src = 'assets/sprites.png';

  platform.requestAnimationFrame(renderFrame);

  return {
    engine,
    destroy() {
      running = false;
    }
  };
}

module.exports = {
  createCanvasApp
};

  }, {"../core/config":"./core/config.js","../core/sprites-manifest":"./core/sprites-manifest.js","../core/audio-controller":"./core/audio-controller.js","../core/engine":"./core/engine.js","./draw-utils":"./renderer/draw-utils.js","./scenery":"./renderer/scenery.js","./modals":"./renderer/modals.js"}],
  "./core/config.js": [function(require, module, exports) {
/* Platform-agnostic constants, themes, palettes, skins, levels, and bilingual i18n */

const MAX_COL_HEIGHT = 10;
const FREE_UNDOS_PER_LEVEL = 1;
const FREE_SHUFFLES_PER_LEVEL = 1;
const TOTAL_SELECTABLE_LEVELS = 50;
const LEVELS_PER_PAGE = 10;
const BOSS_BONUS_GEMS = 10;
const STORAGE_KEY = 'stackipedia_v1';
const LEGACY_STORAGE_KEY = 'tile_lane_sort_v4';

// Economy & Rewards
const STARTER_GEMS = 20;
const STARTER_MAGNIFIERS = 1;
const PRICE_UNDO_1 = 10;
const PRICE_MAG_1 = 15;
const PRICE_SHUFFLE_1 = 20;
const PRICE_UNLOCK_1 = 25;
const PRICE_MAG_3 = 40;
const REWARD_GOLD = 30;
const REWARD_SILVER = 20;
const REWARD_BRONZE = 10;
const THEME_MASTERY_GEMS = 50;
const AD_FREE_GEMS = 25;

// 5 Regular Rotating Themed Worlds
const THEMES = [
  {
    id: 'veggies',
    emoji: '🥦',
    nameEn: 'Veggies',
    nameZh: '蔬菜',
    items: ['corn', 'leek', 'tomato', 'broccoli', 'pea', 'carrot', 'mushroom', 'eggplant']
  },
  {
    id: 'fruits',
    emoji: '🍓',
    nameEn: 'Fruits',
    nameZh: '水果',
    items: ['strawberry', 'watermelon', 'grape', 'pineapple', 'cherry', 'banana', 'peach', 'orange']
  },
  {
    id: 'fish',
    emoji: '🐠',
    nameEn: 'Fish',
    nameZh: '鱼儿',
    items: ['clownfish', 'pufferfish', 'bluetang', 'goldfish', 'whale', 'octopus', 'crab', 'turtle']
  },
  {
    id: 'birds',
    emoji: '🦉',
    nameEn: 'Birds',
    nameZh: '小鸟',
    items: ['owl', 'penguin', 'parrot', 'chick', 'flamingo', 'duck', 'toucan', 'bluebird']
  },
  {
    id: 'treats',
    emoji: '🍩',
    nameEn: 'Treats',
    nameZh: '甜品',
    items: ['donut', 'cupcake', 'icecream', 'cake', 'cookie', 'pudding', 'lollipop', 'macaron']
  }
];

// Exclusive 6th Theme for Daily Challenge: Space & Cosmos
const SPACE_THEME = {
  id: 'space',
  emoji: '🚀',
  nameEn: 'Space',
  nameZh: '太空',
  items: ['rocket', 'planet', 'astronaut', 'ufo', 'comet', 'moon', 'star', 'telescope']
};

const ALL_THEMES = [...THEMES, SPACE_THEME];

// Theme Background & Board Palettes (matching base/style.css)
const THEME_PALETTES = {
  veggies: {
    bgTop: '#58C382',
    bgMid: '#4CB676',
    bgBot: '#3FA668',
    decorBlob: '#329057',
    decorBlobRing: 'rgba(25, 102, 57, 0.42)',
    outlineDark: '#1F6338',
    outlineShadow: '#154C2A',
    chipBg: 'rgba(22, 92, 50, 0.42)',
    laneLine: 'rgba(222, 255, 232, 0.6)',
    laneFill: 'rgba(22, 96, 53, 0.16)',
    dockBg: '#2B8852',
    dockRim: '#96DFB0',
    dockDivider: 'rgba(16, 84, 46, 0.65)',
    accent: '#4CB676'
  },
  fruits: {
    bgTop: '#FFB56B',
    bgMid: '#F4895C',
    bgBot: '#E36954',
    decorBlob: '#D65B47',
    decorBlobRing: 'rgba(173, 56, 36, 0.35)',
    outlineDark: '#8A2E1E',
    outlineShadow: '#631E12',
    chipBg: 'rgba(145, 45, 28, 0.38)',
    laneLine: 'rgba(255, 240, 214, 0.66)',
    laneFill: 'rgba(138, 42, 24, 0.16)',
    dockBg: '#B03F2E',
    dockRim: '#FFD7A8',
    dockDivider: 'rgba(96, 26, 16, 0.6)',
    accent: '#F4895C'
  },
  fish: {
    bgTop: '#52CDE8',
    bgMid: '#2C9ED6',
    bgBot: '#1D75BD',
    decorBlob: '#1761A3',
    decorBlobRing: 'rgba(15, 72, 128, 0.4)',
    outlineDark: '#10497A',
    outlineShadow: '#0A3359',
    chipBg: 'rgba(13, 66, 117, 0.4)',
    laneLine: 'rgba(212, 247, 255, 0.62)',
    laneFill: 'rgba(14, 70, 122, 0.18)',
    dockBg: '#15568E',
    dockRim: '#96E8FF',
    dockDivider: 'rgba(9, 44, 77, 0.62)',
    accent: '#2C9ED6'
  },
  birds: {
    bgTop: '#9F8DF7',
    bgMid: '#7F6EE6',
    bgBot: '#6553CC',
    decorBlob: '#5744BA',
    decorBlobRing: 'rgba(64, 46, 150, 0.4)',
    outlineDark: '#3B2B8C',
    outlineShadow: '#281B66',
    chipBg: 'rgba(56, 39, 138, 0.4)',
    laneLine: 'rgba(235, 228, 255, 0.62)',
    laneFill: 'rgba(48, 33, 122, 0.18)',
    dockBg: '#46359E',
    dockRim: '#D7CCFF',
    dockDivider: 'rgba(33, 22, 87, 0.62)',
    accent: '#7F6EE6'
  },
  treats: {
    bgTop: '#FA87B2',
    bgMid: '#EA6699',
    bgBot: '#D44E82',
    decorBlob: '#BF3C70',
    decorBlobRing: 'rgba(153, 35, 82, 0.36)',
    outlineDark: '#821D46',
    outlineShadow: '#5C1130',
    chipBg: 'rgba(133, 28, 70, 0.38)',
    laneLine: 'rgba(255, 232, 242, 0.66)',
    laneFill: 'rgba(128, 25, 67, 0.16)',
    dockBg: '#9C2B59',
    dockRim: '#FFC7DF',
    dockDivider: 'rgba(89, 17, 47, 0.6)',
    accent: '#EA6699'
  },
  space: {
    bgTop: '#373A8C',
    bgMid: '#23225E',
    bgBot: '#14123D',
    decorBlob: '#483DA3',
    decorBlobRing: 'rgba(126, 114, 255, 0.35)',
    outlineDark: '#0E0B33',
    outlineShadow: '#07051F',
    chipBg: 'rgba(21, 18, 66, 0.62)',
    laneLine: 'rgba(154, 224, 255, 0.56)',
    laneFill: 'rgba(12, 10, 42, 0.34)',
    dockBg: '#17164A',
    dockRim: '#8AE2FF',
    dockDivider: 'rgba(84, 152, 235, 0.45)',
    accent: '#5A67F2'
  }
};

// 10 Collectible Full-Atmosphere Skins (Tiles + Background + Scenery + Dock)
const SKINS = [
  {
    id: 'classic',
    price: 0,
    previewItem: 'corn',
    nameEn: 'Classic Dynamic',
    nameZh: '经典百变',
    descEn: 'Classic tiles · level-matched BG',
    descZh: '经典奶白方块 · 随关卡切换背景',
    tile: { bgTop: '#FFFDF6', bgBot: '#F7EFE0', lip: '#E4D8C5', border: '#CBBFA9' },
    palette: null // inherits level theme palette
  },
  {
    id: 'mahjong',
    price: 60,
    previewItem: 'broccoli',
    nameEn: 'Jade Mahjong',
    nameZh: '翡翠麻将',
    descEn: 'Jade tabletop BG + mahjong tiles',
    descZh: '翡翠绒布桌背景 + 立体麻将牌',
    tile: { bgTop: '#FFFDF5', bgBot: '#F8EED8', lip: '#26945D', border: '#C9A96E' },
    palette: {
      bgTop: '#1D7554', bgMid: '#145A3F', bgBot: '#0D3F2B',
      decorBlob: '#0E4A33', decorBlobRing: 'rgba(242, 206, 120, 0.34)',
      outlineDark: '#0A2E1F', outlineShadow: '#051C12',
      chipBg: 'rgba(9, 46, 31, 0.58)', laneLine: 'rgba(248, 222, 152, 0.56)',
      laneFill: 'rgba(7, 38, 25, 0.28)', dockBg: '#4A2813', dockRim: '#F2CB6B',
      dockDivider: 'rgba(242, 203, 107, 0.35)', accent: '#1D7554'
    }
  },
  {
    id: 'autumn',
    price: 70,
    previewItem: 'carrot',
    nameEn: 'Autumn Maple',
    nameZh: '枫叶秋庭',
    descEn: 'Warm maple sunset + parchment tiles',
    descZh: '暖秋枫叶背景 + 肉桂羊皮方块',
    tile: { bgTop: '#FFFBF2', bgBot: '#FBEAD2', lip: '#D99459', border: '#C47D42' },
    palette: {
      bgTop: '#EE9E5B', bgMid: '#CE6C3C', bgBot: '#9B4124',
      decorBlob: '#A84A26', decorBlobRing: 'rgba(255, 214, 148, 0.36)',
      outlineDark: '#5C1F0A', outlineShadow: '#3B1204',
      chipBg: 'rgba(92, 32, 12, 0.48)', laneLine: 'rgba(255, 228, 184, 0.62)',
      laneFill: 'rgba(88, 28, 10, 0.22)', dockBg: '#5E2510', dockRim: '#FFD89B',
      dockDivider: 'rgba(255, 216, 155, 0.35)', accent: '#CE6C3C'
    }
  },
  {
    id: 'bamboo',
    price: 75,
    previewItem: 'pea',
    nameEn: 'Bamboo Zen',
    nameZh: '竹林雅韵',
    descEn: 'Misty celadon BG + washi paper tiles',
    descZh: '淡雅青竹背景 + 宣纸青瓷方块',
    tile: { bgTop: '#FDFEF9', bgBot: '#EFF5EC', lip: '#A7CCA9', border: '#7BA384' },
    palette: {
      bgTop: '#A8D8B2', bgMid: '#74B688', bgBot: '#4A8B63',
      decorBlob: '#53966B', decorBlobRing: 'rgba(226, 250, 232, 0.42)',
      outlineDark: '#224D33', outlineShadow: '#153321',
      chipBg: 'rgba(31, 74, 48, 0.42)', laneLine: 'rgba(235, 252, 238, 0.68)',
      laneFill: 'rgba(30, 74, 48, 0.16)', dockBg: '#275239', dockRim: '#D9F5DF',
      dockDivider: 'rgba(217, 245, 223, 0.36)', accent: '#4A8B63'
    }
  },
  {
    id: 'crystal',
    price: 80,
    previewItem: 'bluetang',
    nameEn: 'Crystal Aurora',
    nameZh: '冰晶极光',
    descEn: 'Glacial ice BG + glass jelly tiles',
    descZh: '冰晶极光背景 + 透亮水晶方块',
    tile: { bgTop: '#FFFFFF', bgBot: '#CBEFFF', lip: '#7CCEF2', border: '#6EC9F2' },
    palette: {
      bgTop: '#74DCFA', bgMid: '#43B3EB', bgBot: '#277FCC',
      decorBlob: '#2D92DB', decorBlobRing: 'rgba(212, 250, 255, 0.45)',
      outlineDark: '#104D82', outlineShadow: '#093259',
      chipBg: 'rgba(16, 82, 140, 0.42)', laneLine: 'rgba(226, 252, 255, 0.72)',
      laneFill: 'rgba(18, 92, 156, 0.2)', dockBg: '#1766A6', dockRim: '#D4FAFF',
      dockDivider: 'rgba(186, 244, 255, 0.42)', accent: '#43B3EB'
    }
  },
  {
    id: 'cafe',
    price: 80,
    previewItem: 'cookie',
    nameEn: 'Caramel Café',
    nameZh: '焦糖咖啡馆',
    descEn: 'Cozy latte BG + cocoa biscuit tiles',
    descZh: '拿铁咖啡馆背景 + 焦糖曲奇方块',
    tile: { bgTop: '#FFFBF5', bgBot: '#F6E6D2', lip: '#8A5638', border: '#C28F65' },
    palette: {
      bgTop: '#D9B48F', bgMid: '#AA7D56', bgBot: '#764E33',
      decorBlob: '#855A3B', decorBlobRing: 'rgba(247, 224, 194, 0.36)',
      outlineDark: '#452714', outlineShadow: '#2B1609',
      chipBg: 'rgba(66, 38, 20, 0.5)', laneLine: 'rgba(250, 232, 208, 0.62)',
      laneFill: 'rgba(58, 32, 16, 0.24)', dockBg: '#3D2315', dockRim: '#F5DEC0',
      dockDivider: 'rgba(245, 222, 192, 0.34)', accent: '#AA7D56'
    }
  },
  {
    id: 'sunset',
    price: 85,
    previewItem: 'pineapple',
    nameEn: 'Sunset Beach',
    nameZh: '落日海滩',
    descEn: 'Tropical dusk BG + pearl shell tiles',
    descZh: '热带晚霞背景 + 贝壳珍珠方块',
    tile: { bgTop: '#FFFCF7', bgBot: '#FFEBE3', lip: '#ED9A8C', border: '#E09372' },
    palette: {
      bgTop: '#FFB166', bgMid: '#F2728C', bgBot: '#6B49A8',
      decorBlob: '#D65C82', decorBlobRing: 'rgba(255, 224, 168, 0.36)',
      outlineDark: '#4C206E', outlineShadow: '#2E1047',
      chipBg: 'rgba(74, 30, 102, 0.46)', laneLine: 'rgba(255, 236, 214, 0.66)',
      laneFill: 'rgba(68, 28, 96, 0.2)', dockBg: '#47256E', dockRim: '#FFD694',
      dockDivider: 'rgba(255, 214, 148, 0.38)', accent: '#F2728C'
    }
  },
  {
    id: 'sakura',
    price: 90,
    previewItem: 'strawberry',
    nameEn: 'Sakura Garden',
    nameZh: '樱花庭院',
    descEn: 'Drifting petals BG + ceramic tiles',
    descZh: '飘落樱花背景 + 柔粉陶瓷方块',
    tile: { bgTop: '#FFF8FB', bgBot: '#FFE4EF', lip: '#EB9FBF', border: '#E58DB0' },
    palette: {
      bgTop: '#FFC2D9', bgMid: '#F592B8', bgBot: '#DB6C9A',
      decorBlob: '#CF5B8C', decorBlobRing: 'rgba(255, 232, 242, 0.42)',
      outlineDark: '#7D2148', outlineShadow: '#571230',
      chipBg: 'rgba(133, 34, 76, 0.38)', laneLine: 'rgba(255, 240, 246, 0.72)',
      laneFill: 'rgba(130, 32, 74, 0.16)', dockBg: '#962E59', dockRim: '#FFE0EC',
      dockDivider: 'rgba(255, 214, 230, 0.36)', accent: '#F592B8'
    }
  },
  {
    id: 'neon',
    price: 100,
    previewItem: 'rocket',
    nameEn: 'Midnight Neon',
    nameZh: '赛博霓虹',
    descEn: 'Synthwave night BG + neon tiles',
    descZh: '暗夜霓虹背景 + 炫光黑曜方块',
    tile: { bgTop: '#272D52', bgBot: '#171B36', lip: '#0B0E20', border: '#46E4FF', glow: 'rgba(70, 228, 255, 0.35)' },
    palette: {
      bgTop: '#1D1847', bgMid: '#110E30', bgBot: '#08071C',
      decorBlob: '#2C1E6B', decorBlobRing: 'rgba(78, 234, 255, 0.35)',
      outlineDark: '#07061A', outlineShadow: '#02020D',
      chipBg: 'rgba(16, 15, 48, 0.76)', laneLine: 'rgba(78, 234, 255, 0.56)',
      laneFill: 'rgba(8, 10, 32, 0.5)', dockBg: '#0D1030', dockRim: '#4EEAFF',
      dockDivider: 'rgba(78, 234, 255, 0.38)', accent: '#4EEAFF'
    }
  },
  {
    id: 'royal',
    price: 120,
    previewItem: 'planet',
    nameEn: 'Royal Velvet',
    nameZh: '皇家丝绒',
    descEn: 'Amethyst palace BG + brushed gold',
    descZh: '紫金皇宫背景 + 鎏金雕花方块',
    tile: { bgTop: '#FFFEFA', bgBot: '#FFF3CF', lip: '#E0A824', border: '#D99B16', glow: 'rgba(255, 214, 79, 0.28)' },
    palette: {
      bgTop: '#523296', bgMid: '#321C69', bgBot: '#1A0C3D',
      decorBlob: '#422482', decorBlobRing: 'rgba(255, 219, 102, 0.38)',
      outlineDark: '#140833', outlineShadow: '#09031A',
      chipBg: 'rgba(26, 12, 62, 0.68)', laneLine: 'rgba(255, 224, 122, 0.58)',
      laneFill: 'rgba(18, 8, 46, 0.4)', dockBg: '#3A104F', dockRim: '#FFE066',
      dockDivider: 'rgba(255, 224, 102, 0.36)', accent: '#E0A824'
    }
  }
];

const LEVEL_CONFIGS = [
  { level: 1, types: 5, emptyCols: 2, mystery: 3 },
  { level: 2, types: 6, emptyCols: 1, mystery: 5 },
  { level: 3, types: 6, emptyCols: 1, mystery: 9 },
  { level: 4, types: 7, emptyCols: 1, mystery: 8 },
  { level: 5, types: 7, emptyCols: 1, mystery: 12 },
  { level: 6, types: 7, emptyCols: 1, mystery: 16 },
  { level: 7, types: 7, emptyCols: 1, mystery: 20 },
  { level: 8, types: 7, emptyCols: 1, mystery: 24 },
  { level: 9, types: 8, emptyCols: 1, mystery: 22 },
  { level: 10, types: 8, emptyCols: 1, mystery: 28 }
];

const DAILY_CONFIG = { level: 0, types: 7, emptyCols: 1, mystery: 14 };

const ZH_NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

const I18N = {
  en: {
    pageTitle: 'Stackipedia',
    levelTitle: (n) => `Level ${n}`,
    dailyHudTitle: 'Daily Space',
    exitDaily: '‹ Normal',
    subtitle: (theme, k, isBoss) =>
      isBoss ? `👑 Challenge · ${theme.nameEn}: ${k}` : `${theme.nameEn} this round: ${k}`,
    dailySubtitle: (k) => `Daily Space · ${k} cosmic items`,
    stacksLabel: 'Stacks',
    unlock: 'Unlock',
    shuffle: 'Shuffle',
    undo: 'Undo',
    peek: 'Peek',
    peekBanner: 'Tap any ? tile to peek ×',
    peekCap: (used, max) => `${used}/${max}`,
    comboCallout: (n) => `🔥 Combo ×${n}!`,
    comboChip: (n) => `🔥 ×${n}`,
    settings: 'Settings',
    language: 'Language',
    soundFx: 'Sound FX',
    doubleTapMove: 'Double-Tap Move',
    soundOn: 'ON',
    soundOff: 'OFF',
    selectLevel: 'Select Level',
    howTitle: 'How to Play',
    howBody: 'Tap a column to pick up its top matching group, then tap an empty column, a matching column, or a holding slot. Chain matching merges for Combo Gems and collect all 48 Fun Facts!',
    restartLevel: 'Restart Level',
    shopTitle: 'Gem Shop',
    shopTabBoosters: 'Boosters',
    shopTabSkins: 'Themes & Skins',
    shopGemsLabel: 'Your Gems',
    owned: (n) => `Owned: ${n}`,
    shopAdTitle: `Free +${AD_FREE_GEMS} Gems`,
    shopAdDesc: 'Watch a short video ad for instant gems',
    shopAdBtn: 'Watch',
    shopUndoName: 'Undo ×1',
    shopUndoDesc: 'Extra undo (1 free each level)',
    shopItem1Name: 'Magnifying Glass ×1',
    shopItem1Desc: 'Peek inside any hidden ? tile',
    shopShuffleName: 'Shuffle ×1',
    shopShuffleDesc: 'Unsorted lanes only (1 free each level)',
    shopUnlockName: '3rd Slot Unlock ×1',
    shopUnlockDesc: 'Open the 3rd holding slot',
    shopItem3Name: 'Magnifying Glass ×3',
    shopItem3Desc: 'Value pack · Save 5 gems!',
    shopCarryNote: 'Unused purchased items carry over to future levels!',
    shopOpenBtn: 'Shop',
    skinEquip: 'Equip',
    skinEquipped: 'Equipped ✓',
    encTitle: 'Fun Fact Book',
    encMastery: (theme, n) => `${theme.nameEn} Mastery (${n} / 8)`,
    encClaimBtn: () => `Claim +${THEME_MASTERY_GEMS} 💎`,
    encLockedBtn: () => `+${THEME_MASTERY_GEMS} 💎`,
    encClaimedBtn: 'Mastered ✓',
    encEmptyTitle: 'Tap a card to read',
    encEmptyBody: 'Discover fun facts by finishing levels and picking fused emblems!',
    encLockedTitle: 'Undiscovered',
    encLockedBody: (theme) =>
      theme.id === 'space'
        ? 'Clear a Daily Space Challenge and pick this emblem to unlock its Fun Fact!'
        : `Clear a ${theme.nameEn} level and pick this emblem to unlock its Fun Fact!`,
    dailyTitle: 'Daily Space Challenge',
    dailySub: 'Exclusive Space & Cosmos puzzle — 2× Speed Gems on first clear today!',
    dailyPerkTheme: 'Space Theme',
    dailyPerkGems: '2× Gems (+60)',
    dailyPerkMystery: '14 Mystery',
    dailyClearedToday: '✓ Cleared Today! (Replay anytime)',
    dailyPlayBtn: 'Launch Challenge ›',
    dailyReplayBtn: 'Replay Today ›',
    dailyStreak: (n) => `🔥 ${n}d streak`,
    winTitle: 'Level Complete!',
    winDailyTitle: 'Daily Cleared!',
    tierGold: 'Fast Clear! ★★★',
    tierSilver: 'Great Speed! ★★',
    tierBronze: 'Stage Clear! ★',
    winGemsEarned: (n) => `+${n} Gems`,
    winDoubleAdBtn: (n) => `2× Gems (+${n})`,
    winDoubledDone: '2× Claimed ✓',
    winGemsBreakdown: (speed, combo, boss, total, is2x) => {
      const parts = [`${is2x ? '2× ' : ''}Speed +${speed}`];
      if (combo > 0) parts.push(`Combo +${combo}`);
      if (boss > 0) parts.push(`Boss +${boss}`);
      parts.push(`Wallet: ${total}`);
      return parts.join(' · ');
    },
    winMoves: 'Moves',
    winCombo: 'Best Combo',
    winTime: 'Time',
    replay: 'Replay',
    nextLevel: 'Next Level',
    backToNormal: 'Normal Levels',
    stuckTitle: 'No Moves Left!',
    stuckSub: 'Pick a quick rescue to keep playing',
    stuckUnlockTitle: 'Unlock 3rd Slot',
    stuckUnlockDesc: 'Open an extra holding spot instantly',
    stuckShuffleTitle: 'Shuffle Board',
    stuckShuffleDesc: 'Reshuffle unsorted columns only',
    stuckUndoTitle: 'Undo Move',
    stuckUndoDesc: 'Step back to try another path',
    stuckPillFree: '1 Free',
    stuckPillLeft: (n) => `${n} left`,
    stuckPillAd: 'Free Ad',
    toastLocked: 'Stack Locked! ★',
    calloutLocked: '★ ×10 LOCKED!',
    winLevelTag: (n, theme) => `Level ${n} · ${theme.nameEn}`,
    winDailyTag: (dateLabel) => `Daily Challenge · ${dateLabel}`,
    funfactEyebrow: 'FUSION BONUS',
    funfactTitlePick: 'Pick a Fused Emblem!',
    funfactTitleDone: 'Fun Fact Unlocked!',
    funfactSubPick: 'Tap any big icon below to reveal its fun fact',
    funfactSubDone: 'Added to your Fun Fact Book!',
    funfactSkip: 'Skip to Results ›',
    funfactContinue: 'Continue to Rewards ›',
    factBadgeNew: 'NEW!',
    factBadgeSeen: 'COLLECTED',
    factsProgress: (n, total) => `${n} / ${total}`,
    toastUnlocked: '3rd Slot Unlocked!',
    toastUnlockedPaid: (cost) => `3rd Slot Unlocked! (-${cost} 💎)`,
    toastNeedGems: (cost) => `Need ${cost} gems!`,
    toastShuffled: 'Board Shuffled!',
    toastNothingToShuffle: 'All stacks are already pure!',
    toastNoUndo: 'Nothing to undo',
    toastPeekLimit: (max) => `Peek limit reached (${max} max)`,
    toastNoMystery: 'No hidden ? tiles left!',
    toastPeeked: 'Tile revealed! 🔍',
    toastBoughtItem: (name) => `Bought ${name}!`,
    toastEquippedSkin: (name) => `Equipped ${name}!`,
    toastThemeClaimed: (n) => `Mastery Reward: +${n} Gems!`,
    toastNotEnoughGems: 'Not enough gems!',
    levelLockedHint: (req) => `🔒 Complete Level ${req} to unlock!`,
    toastLevelUnlocked: (n) => `Level ${n} Unlocked! 🔓`,
    toastAdGems: (n) => `Reward claimed: +${n} Gems!`,
    toastAdDoubled: (n) => `Bonus claimed: +${n} Gems!`,
    toastAdCancelled: 'Finish the ad to claim your reward',
    toastAdUnavailable: 'Ad unavailable right now, try again soon'
  },
  zh: {
    pageTitle: '趣味分类叠叠乐',
    levelTitle: (n) => `第${n}关`,
    dailyHudTitle: '每日太空',
    exitDaily: '‹ 普通关',
    subtitle: (theme, k, isBoss) =>
      isBoss
        ? `👑 挑战关 · ${theme.nameZh}：${ZH_NUM[k] || k}种`
        : `本局出现${theme.nameZh}：${ZH_NUM[k] || k}种`,
    dailySubtitle: (k) => `每日专属太空主题 · ${ZH_NUM[k] || k}种宇宙图标`,
    stacksLabel: '已完成',
    unlock: '解锁',
    shuffle: '打乱',
    undo: '撤回',
    peek: '放大镜',
    peekBanner: '点击任意 ? 方块透视 ×',
    peekCap: (used, max) => `${used}/${max}`,
    comboCallout: (n) => `🔥 连击 ×${n}!`,
    comboChip: (n) => `🔥 连击×${n}`,
    settings: '设置',
    language: '语言',
    soundFx: '音效',
    doubleTapMove: '双击快捷移动',
    soundOn: '开启',
    soundOff: '关闭',
    selectLevel: '选择关卡',
    howTitle: '玩法说明',
    howBody: '点击列选中顶部连续相同的方块，移到空列、同图案列或底部槽位。连续合并可触发连击奖励宝石，快去集齐全部 48 张冷知识图鉴吧！',
    restartLevel: '重新开始',
    shopTitle: '宝石商店',
    shopTabBoosters: '道具',
    shopTabSkins: '主题皮肤',
    shopGemsLabel: '我的宝石',
    owned: (n) => `库存: ${n}`,
    shopAdTitle: `免费领 +${AD_FREE_GEMS} 宝石`,
    shopAdDesc: '观看激励视频广告立即获得宝石',
    shopAdBtn: '免费领',
    shopUndoName: '撤回 ×1',
    shopUndoDesc: '额外撤回次数（每关另赠1次免费）',
    shopItem1Name: '放大镜 ×1',
    shopItem1Desc: '透视任意一个问号方块内容',
    shopShuffleName: '打乱 ×1',
    shopShuffleDesc: '只打乱未排好的列（每关另赠1次免费）',
    shopUnlockName: '槽位解锁券 ×1',
    shopUnlockDesc: '解锁底部第3个暂存槽位',
    shopItem3Name: '放大镜 ×3 礼盒',
    shopItem3Desc: '多问号关卡超值囤货 · 省5宝石!',
    shopCarryNote: '本局购买未用完的道具将自动保留到后续关卡！',
    shopOpenBtn: '商店',
    skinEquip: '使用',
    skinEquipped: '使用中 ✓',
    encTitle: '冷知识图鉴馆',
    encMastery: (theme, n) => `${theme.nameZh}主题集齐度 (${n} / 8)`,
    encClaimBtn: () => `领取 +${THEME_MASTERY_GEMS} 💎`,
    encLockedBtn: () => `+${THEME_MASTERY_GEMS} 💎`,
    encClaimedBtn: '已领取 ✓',
    encEmptyTitle: '点击卡片查看冷知识',
    encEmptyBody: '通关后挑选融合大徽章，即可不断解锁全套 48 张冷知识卡片！',
    encLockedTitle: '尚未解锁',
    encLockedBody: (theme) =>
      theme.id === 'space'
        ? '通关「每日太空挑战」并选中这枚大徽章即可解锁它的冷知识！'
        : `通关「${theme.nameZh}」主题关卡并选中这枚大徽章即可解锁！`,
    dailyTitle: '每日太空挑战',
    dailySub: '每日限定太空宇宙主题，今日首次通关享双倍速度宝石！',
    dailyPerkTheme: '专属太空主题',
    dailyPerkGems: '双倍宝石(+60)',
    dailyPerkMystery: '14 个问号',
    dailyClearedToday: '✓ 今日已通关！（可随时重玩）',
    dailyPlayBtn: '开始今日挑战 ›',
    dailyReplayBtn: '再玩一次今日挑战 ›',
    dailyStreak: (n) => `🔥 连胜 ${n} 天`,
    winTitle: '恭喜过关！',
    winDailyTitle: '今日挑战完成！',
    tierGold: '极速过关！★★★',
    tierSilver: '流畅过关！★★',
    tierBronze: '顺利过关！★',
    winGemsEarned: (n) => `+${n} 宝石`,
    winDoubleAdBtn: (n) => `双倍领取 (+${n})`,
    winDoubledDone: '双倍已领取 ✓',
    winGemsBreakdown: (speed, combo, boss, total, is2x) => {
      const parts = [`${is2x ? '双倍' : ''}速度 +${speed}`];
      if (combo > 0) parts.push(`连击 +${combo}`);
      if (boss > 0) parts.push(`挑战 +${boss}`);
      parts.push(`余额: ${total}`);
      return parts.join(' · ');
    },
    winMoves: '步数',
    winCombo: '最高连击',
    winTime: '用时',
    replay: '重玩本关',
    nextLevel: '下一关',
    backToNormal: '返回普通关',
    stuckTitle: '暂无可走步骤！',
    stuckSub: '选一个道具立即解围，继续闯关',
    stuckUnlockTitle: '解锁第 3 个槽位',
    stuckUnlockDesc: '立即开启额外暂存槽位',
    stuckShuffleTitle: '打乱局面',
    stuckShuffleDesc: '只打乱未排好的列，保护纯色列',
    stuckUndoTitle: '撤回一步',
    stuckUndoDesc: '退回上一步换条思路',
    stuckPillFree: '免费 1 次',
    stuckPillLeft: (n) => `剩余 ${n}`,
    stuckPillAd: '看广告免费',
    toastLocked: '整列锁定！★',
    calloutLocked: '★ 满列锁定！',
    winLevelTag: (n, theme) => `第${n}关 · ${theme.nameZh}`,
    winDailyTag: (dateLabel) => `每日太空挑战 · ${dateLabel}`,
    funfactEyebrow: '融合奖励',
    funfactTitlePick: '选一枚融合大徽章！',
    funfactTitleDone: '解锁趣味冷知识！',
    funfactSubPick: '点击下方任意一枚大图标，查看它的趣味冷知识',
    funfactSubDone: '已收入你的冷知识图鉴馆！',
    funfactSkip: '跳过，查看结算 ›',
    funfactContinue: '查看过关奖励 ›',
    factBadgeNew: '新发现!',
    factBadgeSeen: '已收藏',
    factsProgress: (n, total) => `${n} / ${total}`,
    toastUnlocked: '已解锁第3个槽位！',
    toastUnlockedPaid: (cost) => `已解锁第3个槽位！(-${cost} 💎)`,
    toastNeedGems: (cost) => `需要 ${cost} 宝石！`,
    toastShuffled: '局面已打乱！',
    toastNothingToShuffle: '所有列都已整齐分类，无需打乱！',
    toastNoUndo: '还没有可撤回的步骤',
    toastPeekLimit: (max) => `本局透视已达上限（最多${max}次）`,
    toastNoMystery: '场上已经没有未翻开的问号啦！',
    toastPeeked: '已透视问号方块！🔍',
    toastBoughtItem: (name) => `已购买 ${name}！`,
    toastEquippedSkin: (name) => `已切换皮肤：${name}`,
    toastThemeClaimed: (n) => `主题大师宝箱：+${n} 宝石！`,
    toastNotEnoughGems: '宝石不足，快去过关赚取宝石！',
    levelLockedHint: (req) => `🔒 请先完成第 ${req} 关即可解锁！`,
    toastLevelUnlocked: (n) => `已解锁第 ${n} 关！🔓`,
    toastAdGems: (n) => `奖励已发放：+${n} 宝石！`,
    toastAdDoubled: (n) => `双倍奖励：+${n} 宝石！`,
    toastAdCancelled: '看完广告即可领取奖励',
    toastAdUnavailable: '广告暂不可用，请稍后再试'
  }
};

function getEffectivePalette(themeId, skinId) {
  const skin = SKINS.find((s) => s.id === skinId) || SKINS[0];
  const base = THEME_PALETTES[themeId] || THEME_PALETTES.veggies;
  const palette = skin.palette ? skin.palette : base;
  return {
    ...palette,
    tile: skin.tile,
    skinId: skin.id,
    themeId
  };
}

module.exports = {
  MAX_COL_HEIGHT,
  FREE_UNDOS_PER_LEVEL,
  FREE_SHUFFLES_PER_LEVEL,
  TOTAL_SELECTABLE_LEVELS,
  LEVELS_PER_PAGE,
  BOSS_BONUS_GEMS,
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  STARTER_GEMS,
  STARTER_MAGNIFIERS,
  PRICE_UNDO_1,
  PRICE_MAG_1,
  PRICE_SHUFFLE_1,
  PRICE_UNLOCK_1,
  PRICE_MAG_3,
  REWARD_GOLD,
  REWARD_SILVER,
  REWARD_BRONZE,
  THEME_MASTERY_GEMS,
  AD_FREE_GEMS,
  THEMES,
  SPACE_THEME,
  ALL_THEMES,
  THEME_PALETTES,
  SKINS,
  LEVEL_CONFIGS,
  DAILY_CONFIG,
  I18N,
  getEffectivePalette
};

  }, {}],
  "./core/sprites-manifest.js": [function(require, module, exports) {
// Auto-generated by scripts/build-assets.mjs — do not edit by hand
module.exports = {"cellSize":128,"cols":8,"rows":9,"width":1024,"height":1152,"map":{"items.corn":[0,0],"items.leek":[1,0],"items.tomato":[2,0],"items.broccoli":[3,0],"items.pea":[4,0],"items.carrot":[5,0],"items.mushroom":[6,0],"items.eggplant":[7,0],"items.strawberry":[0,1],"items.watermelon":[1,1],"items.grape":[2,1],"items.pineapple":[3,1],"items.cherry":[4,1],"items.banana":[5,1],"items.peach":[6,1],"items.orange":[7,1],"items.clownfish":[0,2],"items.pufferfish":[1,2],"items.bluetang":[2,2],"items.goldfish":[3,2],"items.whale":[4,2],"items.octopus":[5,2],"items.crab":[6,2],"items.turtle":[7,2],"items.owl":[0,3],"items.penguin":[1,3],"items.parrot":[2,3],"items.chick":[3,3],"items.flamingo":[4,3],"items.duck":[5,3],"items.toucan":[6,3],"items.bluebird":[7,3],"items.donut":[0,4],"items.cupcake":[1,4],"items.icecream":[2,4],"items.cake":[3,4],"items.cookie":[4,4],"items.pudding":[5,4],"items.lollipop":[6,4],"items.macaron":[7,4],"items.rocket":[0,5],"items.planet":[1,5],"items.astronaut":[2,5],"items.ufo":[3,5],"items.comet":[4,5],"items.moon":[5,5],"items.star":[6,5],"items.telescope":[7,5],"items.mystery":[0,6],"ui.gear":[1,6],"ui.shuffle":[2,6],"ui.undo":[3,6],"ui.unlock":[4,6],"ui.lock":[5,6],"ui.restart":[6,6],"ui.check":[7,6],"ui.soundOn":[0,7],"ui.soundOff":[1,7],"ui.magnifier":[2,7],"ui.gem":[3,7],"ui.starFilled":[4,7],"ui.starEmpty":[5,7],"ui.crown":[6,7],"ui.book":[7,7],"ui.calendar":[0,8],"ui.videoAd":[1,8]}};

  }, {}],
  "./core/engine.js": [function(require, module, exports) {
/* Pure platform-agnostic Stackipedia game engine (zero DOM / zero platform SDK calls) */

const CONFIG = require('./config');
const FACTS = require('./facts');

const {
  MAX_COL_HEIGHT,
  FREE_UNDOS_PER_LEVEL,
  FREE_SHUFFLES_PER_LEVEL,
  TOTAL_SELECTABLE_LEVELS,
  LEVELS_PER_PAGE,
  BOSS_BONUS_GEMS,
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  STARTER_GEMS,
  STARTER_MAGNIFIERS,
  PRICE_UNDO_1,
  PRICE_MAG_1,
  PRICE_SHUFFLE_1,
  PRICE_UNLOCK_1,
  PRICE_MAG_3,
  REWARD_GOLD,
  REWARD_SILVER,
  REWARD_BRONZE,
  THEME_MASTERY_GEMS,
  AD_FREE_GEMS,
  THEMES,
  SPACE_THEME,
  ALL_THEMES,
  SKINS,
  LEVEL_CONFIGS,
  DAILY_CONFIG,
  I18N
} = CONFIG;

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let tVal = Math.imul(a ^ (a >>> 15), 1 | a);
    tVal = (tVal + Math.imul(tVal ^ (tVal >>> 7), 61 | tVal)) ^ tVal;
    return ((tVal ^ (tVal >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getThemeForLevel(levelNum) {
  return THEMES[(levelNum - 1) % THEMES.length];
}

function getLevelConfig(levelNum) {
  if (levelNum <= LEVEL_CONFIGS.length) {
    const base = LEVEL_CONFIGS[levelNum - 1];
    return { ...base, isBoss: levelNum === 10 };
  }
  const chapter = Math.floor((levelNum - 1) / 5);
  const posInChapter = (levelNum - 1) % 5;
  const isBoss = posInChapter === 4;
  const types = posInChapter <= 1 && chapter < 6 ? 7 : 8;
  const baseMystery = Math.min(34, 14 + chapter * 2.4);
  const waveOffset = [0, 3, 5, 7, 10][posInChapter];
  const maxMystery = types * 5;
  const mystery = Math.min(maxMystery, Math.round(baseMystery + waveOffset));
  return { level: levelNum, types, emptyCols: 1, mystery, isBoss };
}

function getSpeedThresholds(config) {
  const goldSec = config.types * 24 + config.mystery * 2;
  const silverSec = Math.round(goldSec * 1.65);
  return { goldSec, silverSec };
}

function getCurrentSpeedTier(elapsedSec, config, doubleMultiplier = false) {
  const { goldSec, silverSec } = getSpeedThresholds(config);
  const mult = doubleMultiplier ? 2 : 1;
  if (elapsedSec <= goldSec) return { tier: 'gold', stars: 3, gems: REWARD_GOLD * mult };
  if (elapsedSec <= silverSec) return { tier: 'silver', stars: 2, gems: REWARD_SILVER * mult };
  return { tier: 'bronze', stars: 1, gems: REWARD_BRONZE * mult };
}

function getComboBonusGems(bestCombo) {
  if (bestCombo >= 6) return 15;
  if (bestCombo >= 4) return 10;
  if (bestCombo >= 2) return 5;
  return 0;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function getTodayDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createGameEngine(platform, audio, hooks = {}) {
  const prefs = {
    lang: 'en',
    sfx: true,
    doubleTapQuickMove: true,
    currentLevel: 1,
    clearedLevels: [],
    gems: STARTER_GEMS,
    magnifiers: STARTER_MAGNIFIERS,
    undos: 0,
    shuffles: 0,
    unlocks: 0,
    discoveredFacts: [],
    claimedThemeRewards: [],
    dailyClearedDates: [],
    ownedSkins: ['classic'],
    activeSkin: 'classic'
  };

  const state = {
    isDaily: false,
    dailyDateKey: '',
    level: 1,
    config: LEVEL_CONFIGS[0],
    theme: THEMES[0],
    cols: [],
    dock: [null, null, null],
    dockUnlocked: false,
    freeUndosLeft: FREE_UNDOS_PER_LEVEL,
    freeShufflesLeft: FREE_SHUFFLES_PER_LEVEL,
    peeksUsed: 0,
    maxPeeks: 1,
    peekMode: false,
    selection: null,
    moves: 0,
    combo: 0,
    bestCombo: 0,
    elapsedSec: 0,
    clockAccum: 0,
    history: [],
    animating: false,
    won: false,
    adBusy: false,
    paused: false,
    fusedTypes: [],
    chosenFactType: null,
    chosenFactWasNew: false,
    pendingWinInfo: null,
    justRevealedIds: new Set(),
    justLockedCol: -1,
    nextTileId: 1,

    // UI modal & sub-view state (driven by Canvas renderer)
    modal: null, // null | 'settings' | 'shop' | 'encyclopedia' | 'daily' | 'funfact' | 'win' | 'stuck'
    activeShopTab: 'boosters', // 'boosters' | 'skins'
    activeLevelPage: 0,
    activeEncThemeId: 'veggies',
    activeEncSelectedItem: null,
    shopScrollY: 0,
    toastText: '',
    toastUntil: 0,
    comboChipText: '',
    comboChipUntil: 0,
    levelLockHint: '',
    levelLockHintUntil: 0
  };

  function emit(name, payload) {
    if (hooks && typeof hooks[name] === 'function') {
      hooks[name](payload);
    }
  }

  function t() {
    return I18N[prefs.lang] || I18N.en;
  }

  function getFormattedTodayLabel() {
    const d = new Date();
    if (prefs.lang === 'zh') {
      return `${d.getMonth() + 1}月${d.getDate()}日`;
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}`;
  }

  function getHighestUnlockedLevel() {
    const cleared = new Set(prefs.clearedLevels);
    let next = 1;
    while (cleared.has(next)) next++;
    return next;
  }

  function isLevelUnlocked(levelNum) {
    if (levelNum <= 1) return true;
    if (prefs.clearedLevels.includes(levelNum)) return true;
    return levelNum <= getHighestUnlockedLevel();
  }

  function savePrefs() {
    try {
      platform.setStorageSync(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function loadPrefs() {
    try {
      const raw = platform.getStorageSync(STORAGE_KEY) || platform.getStorageSync(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (parsed && typeof parsed === 'object') {
          if (parsed.lang === 'en' || parsed.lang === 'zh') prefs.lang = parsed.lang;
          if (typeof parsed.sfx === 'boolean') prefs.sfx = parsed.sfx;
          if (typeof parsed.doubleTapQuickMove === 'boolean') {
            prefs.doubleTapQuickMove = parsed.doubleTapQuickMove;
          }
          if (typeof parsed.currentLevel === 'number' && parsed.currentLevel >= 1) {
            prefs.currentLevel = parsed.currentLevel;
          }
          if (Array.isArray(parsed.clearedLevels)) {
            prefs.clearedLevels = parsed.clearedLevels.filter((n) => typeof n === 'number');
          }
          if (typeof parsed.gems === 'number' && parsed.gems >= 0) prefs.gems = Math.floor(parsed.gems);
          if (typeof parsed.magnifiers === 'number' && parsed.magnifiers >= 0) prefs.magnifiers = Math.floor(parsed.magnifiers);
          if (typeof parsed.undos === 'number' && parsed.undos >= 0) prefs.undos = Math.floor(parsed.undos);
          if (typeof parsed.shuffles === 'number' && parsed.shuffles >= 0) prefs.shuffles = Math.floor(parsed.shuffles);
          if (typeof parsed.unlocks === 'number' && parsed.unlocks >= 0) prefs.unlocks = Math.floor(parsed.unlocks);
          if (Array.isArray(parsed.discoveredFacts)) {
            prefs.discoveredFacts = parsed.discoveredFacts.filter((s) => typeof s === 'string');
          }
          if (Array.isArray(parsed.claimedThemeRewards)) {
            prefs.claimedThemeRewards = parsed.claimedThemeRewards.filter((s) => typeof s === 'string');
          }
          if (Array.isArray(parsed.dailyClearedDates)) {
            prefs.dailyClearedDates = parsed.dailyClearedDates.filter((s) => typeof s === 'string');
          }
          if (Array.isArray(parsed.ownedSkins)) {
            const validIds = new Set(SKINS.map((s) => s.id));
            const cleaned = parsed.ownedSkins.filter((id) => validIds.has(id));
            if (!cleaned.includes('classic')) cleaned.unshift('classic');
            prefs.ownedSkins = cleaned;
          }
          if (typeof parsed.activeSkin === 'string' && prefs.ownedSkins.includes(parsed.activeSkin)) {
            prefs.activeSkin = parsed.activeSkin;
          }
        }
      }
    } catch (_) {}

    if (!isLevelUnlocked(prefs.currentLevel)) {
      prefs.currentLevel = getHighestUnlockedLevel();
      savePrefs();
    }
    audio.setEnabled(prefs.sfx);
  }

  function getDailyStreak() {
    if (!prefs.dailyClearedDates.length) return 0;
    const set = new Set(prefs.dailyClearedDates);
    const cur = new Date();
    const fmt = (dt) =>
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

    if (!set.has(fmt(cur))) {
      cur.setDate(cur.getDate() - 1);
      if (!set.has(fmt(cur))) return 0;
    }

    let streak = 0;
    while (set.has(fmt(cur))) {
      streak++;
      cur.setDate(cur.getDate() - 1);
    }
    return streak;
  }

  function hasClaimableThemeMastery() {
    return ALL_THEMES.some((theme) => {
      if (prefs.claimedThemeRewards.includes(theme.id)) return false;
      const count = theme.items.filter((item) => prefs.discoveredFacts.includes(item)).length;
      return count >= theme.items.length;
    });
  }

  function showToast(msg, durationMs = 2000) {
    state.toastText = msg;
    state.toastUntil = Date.now() + durationMs;
  }

  function showComboChip(n) {
    state.comboChipText = t().comboChip(n);
    state.comboChipUntil = Date.now() + 1400;
  }

  function showLevelLockHint() {
    state.levelLockHint = t().levelLockedHint(getHighestUnlockedLevel());
    state.levelLockHintUntil = Date.now() + 2400;
  }

  function generateBoard(config, theme, rng = Math.random) {
    const itemPool = theme.items.slice(0, config.types);
    let bestCols = null;

    for (let attempt = 0; attempt < 30; attempt++) {
      const bag = [];
      for (const type of itemPool) {
        for (let i = 0; i < MAX_COL_HEIGHT; i++) bag.push(type);
      }
      const shuffled = shuffleArray(bag, rng);

      const cols = [];
      for (let c = 0; c < config.types; c++) {
        const slice = shuffled.slice(c * MAX_COL_HEIGHT, (c + 1) * MAX_COL_HEIGHT);
        cols.push({
          tiles: slice.map((type) => ({
            id: state.nextTileId++,
            type,
            hidden: false,
            peeked: false
          })),
          locked: false
        });
      }
      for (let e = 0; e < config.emptyCols; e++) {
        cols.push({ tiles: [], locked: false });
      }

      const hasCompleted = cols.some(
        (col) => col.tiles.length === MAX_COL_HEIGHT && col.tiles.every((ti) => ti.type === col.tiles[0].type)
      );
      if (hasCompleted) continue;

      const topTypes = cols.slice(0, config.types).map((c) => c.tiles[MAX_COL_HEIGHT - 1].type);
      const uniqueTops = new Set(topTypes).size;
      if (uniqueTops === topTypes.length && attempt < 20) continue;

      bestCols = cols;
      break;
    }

    if (config.mystery > 0) {
      const candidates = [];
      for (let c = 0; c < config.types; c++) {
        for (let r = 0; r < MAX_COL_HEIGHT - 1; r++) {
          candidates.push({ c, r });
        }
      }
      const picked = shuffleArray(candidates, rng).slice(0, config.mystery);
      for (const { c, r } of picked) {
        bestCols[c].tiles[r].hidden = true;
      }
    }

    return bestCols;
  }

  const DOUBLE_TAP_WINDOW_MS = 350;
  let lastTap = { source: null, index: -1, time: 0 };

  function resetLastTap() {
    lastTap = { source: null, index: -1, time: 0 };
  }

  function getValidColsForCol(fromIdx) {
    const valid = [];
    for (let to = 0; to < state.cols.length; to++) {
      if (canMoveColToCol(fromIdx, to)) valid.push(to);
    }
    return valid;
  }

  function getValidColsForDock(slotIdx) {
    const valid = [];
    for (let to = 0; to < state.cols.length; to++) {
      if (canMoveDockToCol(slotIdx, to)) valid.push(to);
    }
    return valid;
  }

  function resetRoundState(config, theme, isDaily, dateKey, rng) {
    resetLastTap();
    state.isDaily = isDaily;
    state.dailyDateKey = dateKey || '';
    state.config = config;
    state.theme = theme;
    state.nextTileId = 1;
    state.cols = generateBoard(config, theme, rng);
    state.dock = [null, null, null];
    state.dockUnlocked = false;
    state.freeUndosLeft = FREE_UNDOS_PER_LEVEL;
    state.freeShufflesLeft = FREE_SHUFFLES_PER_LEVEL;
    state.peeksUsed = 0;
    state.maxPeeks = Math.floor(config.mystery * 0.5);
    state.peekMode = false;
    state.selection = null;
    state.moves = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.elapsedSec = 0;
    state.clockAccum = 0;
    state.history = [];
    state.animating = false;
    state.won = false;
    state.fusedTypes = [];
    state.chosenFactType = null;
    state.chosenFactWasNew = false;
    state.pendingWinInfo = null;
    state.justRevealedIds = new Set();
    state.justLockedCol = -1;
    state.modal = null;
    state.toastUntil = 0;
    state.comboChipUntil = 0;
    emit('onResetRound');
  }

  function startLevel(levelNum) {
    const requested = Math.max(1, levelNum);
    const safeLevel = isLevelUnlocked(requested) ? requested : getHighestUnlockedLevel();
    const config = getLevelConfig(safeLevel);
    const theme = getThemeForLevel(safeLevel);
    state.level = safeLevel;
    prefs.currentLevel = safeLevel;
    savePrefs();
    resetRoundState(config, theme, false, '', Math.random);
  }

  function startDailyChallenge() {
    const todayKey = getTodayDateKey();
    const rng = mulberry32(hashString(`daily-space-${todayKey}`));
    const rotatedSpaceItems = shuffleArray(SPACE_THEME.items, rng);
    const dailySpaceTheme = { ...SPACE_THEME, items: rotatedSpaceItems };
    resetRoundState(DAILY_CONFIG, dailySpaceTheme, true, todayKey, rng);
  }

  function restartCurrent() {
    if (state.isDaily) startDailyChallenge();
    else startLevel(state.level);
  }

  function createSnapshot() {
    return {
      cols: state.cols.map((col) => ({
        locked: col.locked,
        tiles: col.tiles.map((ti) => ({ id: ti.id, type: ti.type, hidden: ti.hidden, peeked: ti.peeked }))
      })),
      dock: state.dock.map((ti) => (ti ? { id: ti.id, type: ti.type, hidden: false, peeked: false } : null)),
      moves: state.moves,
      combo: state.combo,
      bestCombo: state.bestCombo
    };
  }

  function countHiddenTiles() {
    let count = 0;
    for (const col of state.cols) {
      if (col.locked) continue;
      for (const tile of col.tiles) {
        if (tile.hidden) count++;
      }
    }
    return count;
  }

  function getTopGroup(colIdx) {
    const col = state.cols[colIdx];
    if (!col || col.locked || col.tiles.length === 0) return null;
    const topIdx = col.tiles.length - 1;
    const topTile = col.tiles[topIdx];
    if (topTile.hidden) return null;

    let startIdx = topIdx;
    while (
      startIdx > 0 &&
      !col.tiles[startIdx - 1].hidden &&
      col.tiles[startIdx - 1].type === topTile.type
    ) {
      startIdx--;
    }

    return {
      type: topTile.type,
      startIdx,
      count: topIdx - startIdx + 1,
      tiles: col.tiles.slice(startIdx)
    };
  }

  function canMoveColToCol(fromIdx, toIdx) {
    if (fromIdx === toIdx) return false;
    const fromCol = state.cols[fromIdx];
    const toCol = state.cols[toIdx];
    if (!fromCol || !toCol || fromCol.locked || toCol.locked) return false;
    if (fromCol.tiles.length === 0) return false;
    if (toCol.tiles.length >= MAX_COL_HEIGHT) return false;
    const group = getTopGroup(fromIdx);
    if (!group) return false;
    if (toCol.tiles.length === 0) return true;
    const destTop = toCol.tiles[toCol.tiles.length - 1];
    return !destTop.hidden && destTop.type === group.type;
  }

  function canMoveDockToCol(slotIdx, toIdx) {
    const tile = state.dock[slotIdx];
    const toCol = state.cols[toIdx];
    if (!tile || !toCol || toCol.locked) return false;
    if (toCol.tiles.length >= MAX_COL_HEIGHT) return false;
    if (toCol.tiles.length === 0) return true;
    const destTop = toCol.tiles[toCol.tiles.length - 1];
    return !destTop.hidden && destTop.type === tile.type;
  }

  function isColumnComplete(col) {
    if (col.tiles.length !== MAX_COL_HEIGHT) return false;
    const first = col.tiles[0].type;
    return col.tiles.every((ti) => !ti.hidden && ti.type === first);
  }

  function isUniformColumn(col) {
    if (col.tiles.length === 0) return false;
    const first = col.tiles[0].type;
    return col.tiles.every((ti) => !ti.hidden && ti.type === first);
  }

  function hasAnyValidMove() {
    const openSlots = state.dockUnlocked ? 3 : 2;
    const hasEmptyDock = state.dock.slice(0, openSlots).some((s) => s === null);
    if (hasEmptyDock && state.cols.some((c) => !c.locked && c.tiles.length > 0)) return true;

    for (let s = 0; s < openSlots; s++) {
      if (!state.dock[s]) continue;
      for (let c = 0; c < state.cols.length; c++) {
        if (canMoveDockToCol(s, c)) return true;
      }
    }

    for (let from = 0; from < state.cols.length; from++) {
      for (let to = 0; to < state.cols.length; to++) {
        if (canMoveColToCol(from, to)) return true;
      }
    }

    return false;
  }

  function registerMoveCombo(wasMerge, destColIdx) {
    if (wasMerge) {
      state.combo++;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      if (state.combo >= 2) {
        showComboChip(state.combo);
        emit('onCombo', { colIdx: destColIdx, combo: state.combo });
      }
    } else {
      state.combo = 0;
      state.comboChipUntil = 0;
    }
  }

  function postMoveChecks(destColIdx) {
    if (destColIdx >= 0 && !state.cols[destColIdx].locked && isColumnComplete(state.cols[destColIdx])) {
      state.cols[destColIdx].locked = true;
      state.justLockedCol = destColIdx;
      audio.lockColumn();
      showToast(t().toastLocked);
      emit('onColumnLocked', { colIdx: destColIdx });
    }

    const lockedCount = state.cols.filter((c) => c.locked).length;
    if (lockedCount >= state.config.types) {
      handleWin();
      return;
    }

    if (!hasAnyValidMove()) {
      setTimeout(() => {
        if (!state.won && !state.modal && !hasAnyValidMove()) {
          state.modal = 'stuck';
        }
      }, 260);
    }
  }

  function executeColToCol(fromIdx, toIdx) {
    const group = getTopGroup(fromIdx);
    if (!group) return;
    const toCol = state.cols[toIdx];
    const wasMerge = toCol.tiles.length > 0;
    const space = MAX_COL_HEIGHT - toCol.tiles.length;
    const moveCount = Math.min(group.count, space);
    if (moveCount <= 0) return;

    const movingStartIndex = state.cols[fromIdx].tiles.length - moveCount;
    const destStartRow = toCol.tiles.length;
    const movesMeta = [];

    for (let i = 0; i < moveCount; i++) {
      const idx = movingStartIndex + i;
      movesMeta.push({
        tile: state.cols[fromIdx].tiles[idx],
        from: { kind: 'col', colIdx: fromIdx, rowIdx: idx },
        to: { kind: 'col', colIdx: toIdx, rowIdx: destStartRow + i }
      });
    }

    state.history.push(createSnapshot());
    state.selection = null;
    state.moves++;
    state.justRevealedIds.clear();
    state.justLockedCol = -1;

    registerMoveCombo(wasMerge, toIdx);

    const popped = state.cols[fromIdx].tiles.splice(movingStartIndex, moveCount);
    popped.forEach((tile) => {
      tile.peeked = false;
    });
    toCol.tiles.push(...popped);

    const sourceTiles = state.cols[fromIdx].tiles;
    if (sourceTiles.length > 0 && sourceTiles[sourceTiles.length - 1].hidden) {
      sourceTiles[sourceTiles.length - 1].hidden = false;
      state.justRevealedIds.add(sourceTiles[sourceTiles.length - 1].id);
      setTimeout(() => audio.reveal(), 120);
    }

    audio.whoosh(moveCount);
    state.animating = true;
    emit('onFlyMove', {
      moves: movesMeta,
      destKind: 'col',
      combo: state.combo,
      onDone: () => {
        state.animating = false;
        postMoveChecks(toIdx);
      }
    });
  }

  function executeColToDock(fromIdx, clickedSlotIdx) {
    const group = getTopGroup(fromIdx);
    if (!group) return;

    const maxSlots = state.dockUnlocked ? 3 : 2;
    const emptySlots = [];
    if (clickedSlotIdx < maxSlots && state.dock[clickedSlotIdx] === null) {
      emptySlots.push(clickedSlotIdx);
    }
    for (let s = 0; s < maxSlots; s++) {
      if (s !== clickedSlotIdx && state.dock[s] === null) emptySlots.push(s);
    }

    const moveCount = Math.min(group.count, emptySlots.length);
    if (moveCount <= 0) return;

    const fromCol = state.cols[fromIdx];
    const movesMeta = [];
    for (let i = 0; i < moveCount; i++) {
      const idx = fromCol.tiles.length - 1 - i;
      movesMeta.push({
        tile: fromCol.tiles[idx],
        from: { kind: 'col', colIdx: fromIdx, rowIdx: idx },
        to: { kind: 'dock', slotIdx: emptySlots[i] }
      });
    }

    state.history.push(createSnapshot());
    state.selection = null;
    state.moves++;
    state.justRevealedIds.clear();
    state.justLockedCol = -1;

    registerMoveCombo(false, -1);

    for (let i = 0; i < moveCount; i++) {
      const popped = fromCol.tiles.pop();
      popped.peeked = false;
      state.dock[emptySlots[i]] = popped;
    }

    if (fromCol.tiles.length > 0 && fromCol.tiles[fromCol.tiles.length - 1].hidden) {
      fromCol.tiles[fromCol.tiles.length - 1].hidden = false;
      state.justRevealedIds.add(fromCol.tiles[fromCol.tiles.length - 1].id);
      setTimeout(() => audio.reveal(), 120);
    }

    audio.whoosh(moveCount);
    state.animating = true;
    emit('onFlyMove', {
      moves: movesMeta,
      destKind: 'dock',
      combo: 0,
      onDone: () => {
        state.animating = false;
        postMoveChecks(-1);
      }
    });
  }

  function executeDockToCol(clickedSlotIdx, toIdx) {
    const clickedTile = state.dock[clickedSlotIdx];
    if (!clickedTile) return;
    const toCol = state.cols[toIdx];
    const space = MAX_COL_HEIGHT - toCol.tiles.length;
    if (space <= 0) return;

    const maxSlots = state.dockUnlocked ? 3 : 2;
    const matchingSlots = [clickedSlotIdx];
    for (let s = 0; s < maxSlots; s++) {
      if (s !== clickedSlotIdx && state.dock[s] && state.dock[s].type === clickedTile.type) {
        matchingSlots.push(s);
      }
    }

    const moveCount = Math.min(matchingSlots.length, space);
    if (moveCount <= 0) return;

    const destStartRow = toCol.tiles.length;
    const movesMeta = [];
    for (let i = 0; i < moveCount; i++) {
      const sIdx = matchingSlots[i];
      movesMeta.push({
        tile: state.dock[sIdx],
        from: { kind: 'dock', slotIdx: sIdx },
        to: { kind: 'col', colIdx: toIdx, rowIdx: destStartRow + i }
      });
    }

    const wasMerge = toCol.tiles.length > 0;
    state.history.push(createSnapshot());
    state.selection = null;
    state.moves++;
    state.justRevealedIds.clear();
    state.justLockedCol = -1;

    registerMoveCombo(wasMerge, toIdx);

    for (let i = 0; i < moveCount; i++) {
      const sIdx = matchingSlots[i];
      toCol.tiles.push(state.dock[sIdx]);
      state.dock[sIdx] = null;
    }

    audio.whoosh(moveCount);
    state.animating = true;
    emit('onFlyMove', {
      moves: movesMeta,
      destKind: 'col',
      combo: state.combo,
      onDone: () => {
        state.animating = false;
        postMoveChecks(toIdx);
      }
    });
  }

  function onLaneClick(colIdx) {
    if (state.animating || state.won || state.modal) return;

    if (state.peekMode) {
      state.peekMode = false;
      audio.tap();
      return;
    }

    const col = state.cols[colIdx];
    if (!col) return;

    if (col.locked) {
      emit('onShakeLane', { colIdx });
      audio.error();
      return;
    }

    if (!state.selection) {
      if (col.tiles.length === 0) return;
      state.selection = { source: 'col', index: colIdx };
      lastTap = { source: 'col', index: colIdx, time: Date.now() };
      const grp = getTopGroup(colIdx);
      audio.pickup(grp ? grp.count : 1);
      return;
    }

    if (state.selection.source === 'col' && state.selection.index === colIdx) {
      const now = Date.now();
      const isDoubleTap =
        prefs.doubleTapQuickMove &&
        lastTap.source === 'col' &&
        lastTap.index === colIdx &&
        now - lastTap.time <= DOUBLE_TAP_WINDOW_MS;
      resetLastTap();

      if (isDoubleTap) {
        const validCols = getValidColsForCol(colIdx);
        if (validCols.length === 1) {
          executeColToCol(colIdx, validCols[0]);
          return;
        }
      }

      state.selection = null;
      audio.deselect();
      return;
    }

    if (state.selection.source === 'dock') {
      const slotIdx = state.selection.index;
      if (canMoveDockToCol(slotIdx, colIdx)) {
        resetLastTap();
        executeDockToCol(slotIdx, colIdx);
      } else if (col.tiles.length > 0) {
        state.selection = { source: 'col', index: colIdx };
        lastTap = { source: 'col', index: colIdx, time: Date.now() };
        const grp = getTopGroup(colIdx);
        audio.pickup(grp ? grp.count : 1);
      } else {
        resetLastTap();
        emit('onShakeLane', { colIdx });
        audio.error();
      }
      return;
    }

    const fromIdx = state.selection.index;
    if (canMoveColToCol(fromIdx, colIdx)) {
      resetLastTap();
      executeColToCol(fromIdx, colIdx);
    } else if (col.tiles.length > 0) {
      state.selection = { source: 'col', index: colIdx };
      lastTap = { source: 'col', index: colIdx, time: Date.now() };
      const grp = getTopGroup(colIdx);
      audio.pickup(grp ? grp.count : 1);
    } else {
      resetLastTap();
      emit('onShakeLane', { colIdx });
      audio.error();
    }
  }

  function onTileClickInPeek(colIdx, rowIdx) {
    if (!state.peekMode || state.animating || state.won) return false;
    const col = state.cols[colIdx];
    if (!col || col.locked) return false;
    const tile = col.tiles[rowIdx];
    if (!tile || !tile.hidden) return false;
    if (prefs.magnifiers <= 0 || state.peeksUsed >= state.maxPeeks) {
      state.peekMode = false;
      return false;
    }

    prefs.magnifiers--;
    savePrefs();
    state.peeksUsed++;
    state.peekMode = false;
    tile.hidden = false;
    tile.peeked = true;
    state.justRevealedIds = new Set([tile.id]);

    for (const snap of state.history) {
      for (const sCol of snap.cols) {
        const match = sCol.tiles.find((st) => st.id === tile.id);
        if (match) {
          match.hidden = false;
          match.peeked = true;
        }
      }
    }

    audio.peek();
    showToast(t().toastPeeked);
    emit('onPeekSparkle', { colIdx, rowIdx });

    if (isColumnComplete(col)) {
      postMoveChecks(colIdx);
    }
    return true;
  }

  function onDockClick(slotIdx) {
    if (state.animating || state.won || state.modal) return;
    if (state.peekMode) {
      state.peekMode = false;
      return;
    }

    if (slotIdx === 2 && !state.dockUnlocked) {
      unlockThirdSlot(false);
      return;
    }

    const slotTile = state.dock[slotIdx];
    if (state.selection && state.selection.source === 'col' && !slotTile) {
      resetLastTap();
      executeColToDock(state.selection.index, slotIdx);
      return;
    }

    if (
      state.selection &&
      state.selection.source === 'dock' &&
      slotTile &&
      state.dock[state.selection.index] &&
      state.dock[state.selection.index].type === slotTile.type
    ) {
      const now = Date.now();
      const isDoubleTap =
        prefs.doubleTapQuickMove &&
        lastTap.source === 'dock' &&
        lastTap.index === slotIdx &&
        now - lastTap.time <= DOUBLE_TAP_WINDOW_MS;
      resetLastTap();

      if (isDoubleTap) {
        const validCols = getValidColsForDock(slotIdx);
        if (validCols.length === 1) {
          executeDockToCol(slotIdx, validCols[0]);
          return;
        }
      }

      state.selection = null;
      audio.deselect();
      return;
    }

    if (slotTile) {
      const openSlots = state.dockUnlocked ? 3 : 2;
      const matchingCount = state.dock
        .slice(0, openSlots)
        .filter((tItem) => tItem && tItem.type === slotTile.type).length;
      state.selection = { source: 'dock', index: slotIdx };
      lastTap = { source: 'dock', index: slotIdx, time: Date.now() };
      audio.pickup(matchingCount);
    }
  }

  /* ==================== REWARDED AD HELPERS ==================== */
  function runRewardedAd(placement, onReward) {
    if (state.adBusy) return;
    if (!platform.isRewardedAdSupported || !platform.isRewardedAdSupported()) {
      audio.error();
      showToast(t().toastAdUnavailable);
      return;
    }
    state.adBusy = true;
    const prevSfx = audio.isEnabled();
    audio.setEnabled(false);

    Promise.resolve(platform.showRewardedAd(placement))
      .then((res) => {
        state.adBusy = false;
        audio.setEnabled(prevSfx && prefs.sfx);
        if (res && res.rewarded) {
          onReward();
        } else if (res && res.error) {
          audio.error();
          showToast(t().toastAdUnavailable);
        } else {
          showToast(t().toastAdCancelled);
        }
      })
      .catch(() => {
        state.adBusy = false;
        audio.setEnabled(prevSfx && prefs.sfx);
        audio.error();
        showToast(t().toastAdUnavailable);
      });
  }

  function watchAdForShopGems() {
    runRewardedAd('shop_free_gems', () => {
      prefs.gems += AD_FREE_GEMS;
      savePrefs();
      audio.buy();
      showToast(t().toastAdGems(AD_FREE_GEMS));
    });
  }

  function watchAdForDoubleWin() {
    const info = state.pendingWinInfo;
    if (!info || info.adDoubled) return;
    runRewardedAd('win_double_gems', () => {
      const bonus = info.totalEarned;
      info.adDoubled = true;
      prefs.gems += bonus;
      savePrefs();
      audio.win();
      showToast(t().toastAdDoubled(bonus));
      emit('onConfetti');
    });
  }

  function unlockThirdSlot(allowAdFallback = true) {
    if (state.dockUnlocked) return;

    let paidWithGems = false;
    if (prefs.unlocks > 0) {
      prefs.unlocks--;
    } else if (prefs.gems >= PRICE_UNLOCK_1) {
      prefs.gems -= PRICE_UNLOCK_1;
      paidWithGems = true;
    } else if (allowAdFallback && platform.isRewardedAdSupported && platform.isRewardedAdSupported()) {
      runRewardedAd('unlock_slot', () => {
        state.dockUnlocked = true;
        state.modal = null;
        audio.unlock();
        showToast(t().toastUnlocked);
      });
      return;
    } else {
      // Even from main dock click, offer ad unlock immediately if gems are insufficient
      if (platform.isRewardedAdSupported && platform.isRewardedAdSupported()) {
        runRewardedAd('unlock_slot', () => {
          state.dockUnlocked = true;
          state.modal = null;
          audio.unlock();
          showToast(t().toastUnlocked);
        });
        return;
      }
      audio.error();
      showToast(t().toastNeedGems(PRICE_UNLOCK_1));
      return;
    }

    savePrefs();
    state.dockUnlocked = true;
    state.modal = null;
    audio.unlock();
    showToast(paidWithGems ? t().toastUnlockedPaid(PRICE_UNLOCK_1) : t().toastUnlocked);
  }

  function onMagnifierClick() {
    if (state.animating || state.won || state.modal) return;
    if (state.peekMode) {
      state.peekMode = false;
      audio.tap();
      return;
    }
    if (state.maxPeeks <= 0 || state.peeksUsed >= state.maxPeeks) {
      showToast(t().toastPeekLimit(state.maxPeeks));
      audio.error();
      return;
    }
    if (countHiddenTiles() <= 0) {
      showToast(t().toastNoMystery);
      audio.error();
      return;
    }
    if (prefs.magnifiers <= 0) {
      audio.tap();
      openShopModal('boosters');
      return;
    }
    state.selection = null;
    state.peekMode = true;
    state.toastUntil = 0;
    state.comboChipUntil = 0;
    audio.tap();
  }

  function applyShuffleCore(consumeInventory) {
    const shuffledColIndices = new Set();
    const coords = [];
    const types = [];
    state.cols.forEach((col, cIdx) => {
      if (col.locked || isUniformColumn(col)) return;
      if (col.tiles.length === 0) return;
      shuffledColIndices.add(cIdx);
      col.tiles.forEach((tile, rIdx) => {
        coords.push({ cIdx, rIdx });
        types.push(tile.type);
      });
    });

    if (types.length < 2) {
      showToast(t().toastNothingToShuffle);
      audio.error();
      return false;
    }

    state.history.push(createSnapshot());
    state.selection = null;
    state.combo = 0;
    state.comboChipUntil = 0;
    state.justRevealedIds.clear();
    state.justLockedCol = -1;

    const originalSig = types.join(',');
    let applied = false;
    for (let attempt = 0; attempt < 25; attempt++) {
      const shuffledTypes = shuffleArray(types);
      if (shuffledTypes.join(',') === originalSig && attempt < 15) continue;
      coords.forEach(({ cIdx, rIdx }, i) => {
        state.cols[cIdx].tiles[rIdx].type = shuffledTypes[i];
      });
      state.cols.forEach((col) => {
        if (!col.locked && col.tiles.length > 0) {
          col.tiles[col.tiles.length - 1].hidden = false;
        }
      });
      if (hasAnyValidMove() || attempt === 24) {
        applied = true;
        break;
      }
    }
    if (!applied) return false;

    if (consumeInventory) {
      if (state.freeShufflesLeft > 0) {
        state.freeShufflesLeft--;
      } else {
        prefs.shuffles--;
        savePrefs();
      }
    }

    audio.shuffle();
    state.modal = null;
    showToast(t().toastShuffled);
    emit('onShuffleAnim', { colIndices: shuffledColIndices });

    state.cols.forEach((col, idx) => {
      if (!col.locked && isColumnComplete(col)) {
        col.locked = true;
        state.justLockedCol = idx;
      }
    });

    if (state.cols.filter((c) => c.locked).length >= state.config.types) {
      handleWin();
    }
    return true;
  }

  function performShuffle(fromStuck = false) {
    if (state.animating || state.won) return;
    state.peekMode = false;
    const totalShuffles = state.freeShufflesLeft + prefs.shuffles;
    if (totalShuffles > 0) {
      applyShuffleCore(true);
      return;
    }
    if (fromStuck && platform.isRewardedAdSupported && platform.isRewardedAdSupported()) {
      runRewardedAd('stuck_shuffle', () => {
        applyShuffleCore(false);
      });
      return;
    }
    audio.tap();
    openShopModal('boosters');
  }

  function applyUndoCore(consumeInventory) {
    if (state.history.length === 0) {
      showToast(t().toastNoUndo);
      audio.error();
      return false;
    }
    const snap = state.history.pop();
    state.cols = snap.cols;
    state.dock = snap.dock;
    state.moves = snap.moves;
    state.combo = snap.combo || 0;
    state.bestCombo = snap.bestCombo || 0;

    if (consumeInventory) {
      if (state.freeUndosLeft > 0) {
        state.freeUndosLeft--;
      } else {
        prefs.undos--;
        savePrefs();
      }
    }

    state.selection = null;
    state.justRevealedIds.clear();
    state.justLockedCol = -1;
    state.modal = null;
    state.comboChipUntil = 0;
    audio.undo();
    return true;
  }

  function performUndo(fromStuck = false) {
    if (state.animating || state.won) return;
    state.peekMode = false;
    if (state.history.length === 0) {
      showToast(t().toastNoUndo);
      audio.error();
      return;
    }
    const totalUndos = state.freeUndosLeft + prefs.undos;
    if (totalUndos > 0) {
      applyUndoCore(true);
      return;
    }
    if (fromStuck && platform.isRewardedAdSupported && platform.isRewardedAdSupported()) {
      runRewardedAd('stuck_undo', () => {
        applyUndoCore(false);
      });
      return;
    }
    audio.tap();
    openShopModal('boosters');
  }

  /* ==================== SHOP, ENCYCLOPEDIA, SETTINGS, DAILY ==================== */
  function openShopModal(tab = 'boosters') {
    state.peekMode = false;
    state.activeShopTab = tab;
    state.shopScrollY = 0;
    state.modal = 'shop';
  }

  function openSettingsModal() {
    state.peekMode = false;
    state.activeLevelPage = Math.floor((state.level - 1) / LEVELS_PER_PAGE);
    state.levelLockHintUntil = 0;
    state.modal = 'settings';
  }

  function openEncyclopediaModal() {
    state.peekMode = false;
    state.activeEncThemeId = state.theme.id;
    const curTheme = ALL_THEMES.find((th) => th.id === state.activeEncThemeId) || ALL_THEMES[0];
    state.activeEncSelectedItem = curTheme.items.find((it) => prefs.discoveredFacts.includes(it)) || null;
    state.modal = 'encyclopedia';
  }

  function openDailyModal() {
    state.peekMode = false;
    state.modal = 'daily';
  }

  function closeModal() {
    if (state.modal === 'funfact' || state.modal === 'win' || state.modal === 'stuck') return;
    audio.tap();
    state.modal = null;
  }

  function buyItem(field, qty, cost, label) {
    if (prefs.gems < cost) {
      showToast(t().toastNotEnoughGems);
      audio.error();
      return;
    }
    prefs.gems -= cost;
    prefs[field] = (prefs[field] || 0) + qty;
    savePrefs();
    audio.buy();
    showToast(t().toastBoughtItem(label));
  }

  function buyOrEquipSkin(skin) {
    const owned = prefs.ownedSkins.includes(skin.id);
    const label = prefs.lang === 'zh' ? skin.nameZh : skin.nameEn;
    if (owned) {
      if (prefs.activeSkin === skin.id) return;
      prefs.activeSkin = skin.id;
      savePrefs();
      audio.tap();
      showToast(t().toastEquippedSkin(label));
      return;
    }
    if (prefs.gems < skin.price) {
      showToast(t().toastNotEnoughGems);
      audio.error();
      return;
    }
    prefs.gems -= skin.price;
    prefs.ownedSkins.push(skin.id);
    prefs.activeSkin = skin.id;
    savePrefs();
    audio.buy();
    showToast(t().toastEquippedSkin(label));
  }

  function claimThemeMastery(theme) {
    if (prefs.claimedThemeRewards.includes(theme.id)) return;
    const count = theme.items.filter((item) => prefs.discoveredFacts.includes(item)).length;
    if (count < theme.items.length) return;
    prefs.claimedThemeRewards.push(theme.id);
    prefs.gems += THEME_MASTERY_GEMS;
    savePrefs();
    audio.win();
    showToast(t().toastThemeClaimed(THEME_MASTERY_GEMS));
  }

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'zh') return;
    prefs.lang = lang;
    savePrefs();
    audio.tap();
  }

  function toggleSound() {
    prefs.sfx = audio.toggle();
    savePrefs();
  }

  function toggleDoubleTapQuickMove() {
    prefs.doubleTapQuickMove = !prefs.doubleTapQuickMove;
    resetLastTap();
    savePrefs();
    audio.tap();
  }

  /* ==================== WIN / FINALE / FUN FACT ==================== */
  function handleWin() {
    state.won = true;
    state.peekMode = false;
    state.selection = null;
    state.comboChipUntil = 0;

    const isFirstDailyToday = state.isDaily && !prefs.dailyClearedDates.includes(state.dailyDateKey);
    const speedInfo = getCurrentSpeedTier(state.elapsedSec, state.config, isFirstDailyToday);
    const comboBonus = getComboBonusGems(state.bestCombo);
    const bossBonus = !state.isDaily && state.config.isBoss ? BOSS_BONUS_GEMS : 0;
    const totalEarned = speedInfo.gems + comboBonus + bossBonus;

    const wasFrontier = !state.isDaily && state.level === getHighestUnlockedLevel();

    state.pendingWinInfo = {
      stars: speedInfo.stars,
      tier: speedInfo.tier,
      speedGems: speedInfo.gems,
      comboBonus,
      bossBonus,
      totalEarned,
      is2x: isFirstDailyToday,
      unlockedNext: wasFrontier,
      adDoubled: false,
      winOpenTime: 0
    };

    prefs.gems += totalEarned;
    if (state.isDaily) {
      if (isFirstDailyToday) prefs.dailyClearedDates.push(state.dailyDateKey);
    } else if (!prefs.clearedLevels.includes(state.level)) {
      prefs.clearedLevels.push(state.level);
    }
    savePrefs();

    const lockedTypes = [];
    state.cols.forEach((col) => {
      if (col.locked && col.tiles.length > 0) lockedTypes.push(col.tiles[0].type);
    });
    state.fusedTypes = lockedTypes.length > 0 ? lockedTypes : state.theme.items.slice(0, state.config.types);

    setTimeout(() => {
      if (!state.won) return;
      emit('onWinFinale', {
        onComplete: () => {
          if (!state.won) return;
          state.modal = 'funfact';
        }
      });
    }, 320);
  }

  function selectFunFactItem(type) {
    if (state.chosenFactType) return;
    const isNew = !prefs.discoveredFacts.includes(type);
    if (isNew) {
      prefs.discoveredFacts.push(type);
      savePrefs();
    }
    state.chosenFactType = type;
    state.chosenFactWasNew = isNew;
    audio.funFactReveal();
  }

  function openLevelCompleteModal() {
    state.modal = 'win';
    if (state.pendingWinInfo) {
      state.pendingWinInfo.winOpenTime = Date.now();
    }
    audio.win();
    emit('onConfetti');
    const stars = state.pendingWinInfo ? state.pendingWinInfo.stars : 3;
    for (let i = 0; i < stars; i++) {
      setTimeout(() => audio.starPop(i), i * 170 + 140);
    }
  }

  function goNextAfterWin() {
    audio.tap();
    if (state.isDaily) {
      startLevel(prefs.currentLevel);
    } else {
      const nextLvl = state.level + 1;
      const justUnlocked = Boolean(state.pendingWinInfo && state.pendingWinInfo.unlockedNext);
      startLevel(nextLvl);
      if (justUnlocked) showToast(t().toastLevelUnlocked(nextLvl));
    }
  }

  /* ==================== CLOCK & LIFECYCLE ==================== */
  function tick(dtSec) {
    if (state.paused || state.won || state.modal || state.adBusy) return;
    state.clockAccum += dtSec;
    if (state.clockAccum >= 1) {
      const whole = Math.floor(state.clockAccum);
      state.clockAccum -= whole;
      state.elapsedSec += whole;
    }
  }

  function pause() {
    state.paused = true;
    savePrefs();
  }

  function resume() {
    state.paused = false;
  }

  loadPrefs();
  startLevel(prefs.currentLevel);

  return {
    prefs,
    state,
    FACTS,
    CONFIG,
    t,
    getFormattedTodayLabel,
    getHighestUnlockedLevel,
    isLevelUnlocked,
    getDailyStreak,
    hasClaimableThemeMastery,
    getTopGroup,
    canMoveColToCol,
    canMoveDockToCol,
    getCurrentSpeedTier,
    getLevelConfig,
    getThemeForLevel,
    formatTime,
    getTodayDateKey,
    countHiddenTiles,
    showToast,
    showLevelLockHint,
    startLevel,
    startDailyChallenge,
    restartCurrent,
    onLaneClick,
    onTileClickInPeek,
    onDockClick,
    onMagnifierClick,
    unlockThirdSlot,
    performShuffle,
    performUndo,
    openShopModal,
    openSettingsModal,
    openEncyclopediaModal,
    openDailyModal,
    closeModal,
    buyItem,
    buyOrEquipSkin,
    claimThemeMastery,
    setLanguage,
    toggleSound,
    toggleDoubleTapQuickMove,
    selectFunFactItem,
    openLevelCompleteModal,
    goNextAfterWin,
    isRewardedAdSupported: () => !!(platform.isRewardedAdSupported && platform.isRewardedAdSupported()),
    watchAdForShopGems,
    watchAdForDoubleWin,
    tick,
    pause,
    resume,
    savePrefs
  };
}

module.exports = {
  createGameEngine,
  formatTime,
  getLevelConfig,
  getThemeForLevel,
  getCurrentSpeedTier,
  getComboBonusGems,
  getTodayDateKey
};

  }, {"./config":"./core/config.js","./facts":"./core/facts.js"}],
  "./core/facts.js": [function(require, module, exports) {
/* 48 Bilingual (EN / 中文) Fun Facts across all 6 themed worlds */
module.exports = {
  /* ==================== 1. VEGGIES ==================== */
  corn: {
    nameEn: 'Corn',
    nameZh: '玉米',
    en: 'An ear of corn almost always has an even number of rows of kernels — usually 16!',
    zh: '一根玉米上的玉米粒几乎总是偶数排，最常见的是整整 16 排！'
  },
  leek: {
    nameEn: 'Leek',
    nameZh: '大葱',
    en: 'Ancient Egyptian pyramid builders ate leeks for energy, and the leek is the national emblem of Wales!',
    zh: '古埃及建造金字塔的工匠常吃大葱补充体力，大葱还是威尔士的国家象征！'
  },
  tomato: {
    nameEn: 'Tomato',
    nameZh: '番茄',
    en: 'Botanically a fruit, tomatoes were once feared in Europe as "poison apples" — because pewter plates reacted with their acid!',
    zh: '番茄植物学上其实是水果！几百年前欧洲人曾以为它有毒，其实只是番茄的酸味和当时的铅锡盘子发生了反应。'
  },
  broccoli: {
    nameEn: 'Broccoli',
    nameZh: '西兰花',
    en: 'Every bite of broccoli is actually hundreds of tiny unopened flower buds — and gram for gram it packs more vitamin C than an orange!',
    zh: '我们吃的西兰花其实是一簇簇还没盛开的小花蕾，而且按重量算，它的维生素 C 含量比橙子还高！'
  },
  pea: {
    nameEn: 'Pea Pod',
    nameZh: '豌豆',
    en: 'Garden peas launched modern genetics — Gregor Mendel grew nearly 29,000 pea plants to discover how traits are inherited!',
    zh: '现代遗传学正是从豌豆开始的！孟德尔种了将近 29,000 株豌豆，才发现了基因遗传规律。'
  },
  carrot: {
    nameEn: 'Carrot',
    nameZh: '胡萝卜',
    en: 'Original wild carrots were purple and yellow! Orange carrots were selectively bred by Dutch growers in the 17th century.',
    zh: '最初的野生胡萝卜其实是紫色和黄色的！我们现在常见的橙色胡萝卜是 17 世纪荷兰农夫培育出来的。'
  },
  mushroom: {
    nameEn: 'Shiitake Mushroom',
    nameZh: '香菇',
    en: "Mushrooms aren't plants — genetically, fungi are actually closer to animals than to plants, and shiitake means \"oak mushroom\" in Japanese!",
    zh: '香菇其实不属于植物！从基因亲缘关系看，真菌和动物的关系反而比和植物更近。'
  },
  eggplant: {
    nameEn: 'Eggplant',
    nameZh: '茄子',
    en: 'Early cultivated eggplants were small, round, and bright white — looking so much like goose eggs that they earned the name "eggplant"!',
    zh: '英文里茄子叫“Eggplant（蛋植物）”，因为早期培育的茄子个头小小、圆滚滚且雪白，长得特别像鹅蛋！'
  },

  /* ==================== 2. FRUITS ==================== */
  strawberry: {
    nameEn: 'Strawberry',
    nameZh: '草莓',
    en: 'A strawberry is the only fruit that wears its seeds on the outside — each berry averages about 200 tiny seeds!',
    zh: '草莓是唯一把“籽”长在外面的水果，一颗普通草莓的表面平均长着大约 200 颗小籽！'
  },
  watermelon: {
    nameEn: 'Watermelon',
    nameZh: '西瓜',
    en: 'Watermelon is about 92% water and is closely related to cucumbers and pumpkins — ancient explorers used it as a natural canteen!',
    zh: '西瓜含水量高达约 92%，其实是黄瓜和南瓜的近亲，古代沙漠旅人甚至把西瓜当“天然水壶”带在身上！'
  },
  grape: {
    nameEn: 'Grape',
    nameZh: '葡萄',
    en: 'It takes roughly 2.5 pounds of fresh grapes to make a single bottle of juice or wine, and grapes grow in over 8,000 varieties worldwide!',
    zh: '全世界共有 8,000 多种不同品种的葡萄，酿造一瓶葡萄汁或葡萄酒大约需要 1 公斤多新鲜葡萄！'
  },
  pineapple: {
    nameEn: 'Pineapple',
    nameZh: '菠萝',
    en: "A single pineapple takes nearly 2 years to grow — and it's actually dozens of individual little berries fused together into one fruit!",
    zh: '一颗菠萝要长将近 2 年才成熟！而且它其实是由几十颗独立的小浆果融合在一起长成的“聚合果”。'
  },
  cherry: {
    nameEn: 'Cherry',
    nameZh: '樱桃',
    en: 'Cherry trees belong to the rose family, and one mature tree can produce over 7,000 cherries in a single harvest season!',
    zh: '樱桃树和玫瑰竟然是同一科（蔷薇科）的亲戚！一棵成年樱桃树一个收获季就能结出超过 7,000 颗樱桃。'
  },
  banana: {
    nameEn: 'Banana',
    nameZh: '香蕉',
    en: 'Botanically, bananas are true berries — while strawberries aren\'t! Plus, a "banana tree" is actually the world\'s largest herb.',
    zh: '在植物学上，香蕉竟然是正牌“浆果”，而草莓反而并不是！而且香蕉树其实不是木本树，而是世界上最大的草本植物。'
  },
  peach: {
    nameEn: 'Peach',
    nameZh: '桃子',
    en: 'Peaches originated in China over 4,000 years ago, and peaches and nectarines are the exact same species — just one gene decides the fuzz!',
    zh: '桃子起源于 4,000 多年前的中国！而且毛桃和油桃其实是完全相同的物种，仅仅相差一个控制“绒毛”的基因。'
  },
  orange: {
    nameEn: 'Orange',
    nameZh: '橙子',
    en: 'The color "orange" was actually named after the fruit — before oranges reached England, people called that color "yellow-red"!',
    zh: '英语里其实是先有“橙子（Orange）”，才用它来命名“橙色”的！在此之前，人们把橙色叫做“黄红色”。'
  },

  /* ==================== 3. FISH & OCEAN ==================== */
  clownfish: {
    nameEn: 'Clownfish',
    nameZh: '小丑鱼',
    en: 'Clownfish coat themselves in a special mucus layer that makes them immune to sea anemone stings — giving them a fortress home!',
    zh: '小丑鱼身上覆盖着一层神奇的黏液，让它不怕有毒海葵的蛰刺，从而把海葵当成最安全的家！'
  },
  pufferfish: {
    nameEn: 'Pufferfish',
    nameZh: '河豚',
    en: 'When startled, a pufferfish gulps water into its super-elastic stomach to inflate into a spiky ball up to 3 times its normal size!',
    zh: '河豚受到惊吓时会大口吞水，把超有弹性的胃撑成一个带刺圆球，体积能瞬间膨胀到原来的 3 倍大！'
  },
  bluetang: {
    nameEn: 'Blue Tang',
    nameZh: '蓝吊鱼',
    en: 'Blue tangs have razor-sharp tiny spines near their tail that fold out like switchblades for defense — earning them the nickname "surgeonfish"!',
    zh: '蓝吊鱼尾柄两侧藏着像手术刀一样锋利的小刺用于自卫，因此它们也被称为“外科医生鱼”！'
  },
  goldfish: {
    nameEn: 'Goldfish',
    nameZh: '金鱼',
    en: 'The "3-second memory" myth is completely false — goldfish can remember feeding routines, colors, and mazes for months!',
    zh: '“金鱼只有 7 秒记忆”其实是误传！科学研究表明，金鱼能记住喂食规律、颜色甚至迷宫路线长达数月。'
  },
  whale: {
    nameEn: 'Baby Whale',
    nameZh: '小鲸鱼',
    en: 'Whales are mammals that breathe air and sing complex songs that can travel hundreds of miles underwater across whole oceans!',
    zh: '鲸鱼是用肺呼吸的海洋哺乳动物，它们会唱复杂的“鲸歌”，声音在水下可以传播几百公里远！'
  },
  octopus: {
    nameEn: 'Octopus',
    nameZh: '章鱼',
    en: 'An octopus has 3 hearts, blue copper-based blood, and 9 brains — one central brain plus a mini-brain controlling each of its 8 arms!',
    zh: '章鱼有 3 颗心脏、9 个大脑（1 个主脑 + 8 条腕足各有 1 个小脑），而且它的血液是蓝色的！'
  },
  crab: {
    nameEn: 'Crab',
    nameZh: '螃蟹',
    en: 'Crabs communicate by drumming their claws and waving their pincers — and if a crab loses a leg, it can regrow a brand-new one!',
    zh: '螃蟹会通过挥舞和敲击大钳子来交流！而且如果意外断了一只腿，它下次蜕壳时还能重新长出一条新腿。'
  },
  turtle: {
    nameEn: 'Sea Turtle',
    nameZh: '海龟',
    en: "Sea turtles can navigate thousands of miles across open ocean using Earth's magnetic field to return to the exact beach where they hatched!",
    zh: '海龟天生自带“地磁导航”，即使远游几千公里，也能精准回到当年自己破壳而出的那片海滩！'
  },

  /* ==================== 4. BIRDS ==================== */
  owl: {
    nameEn: 'Owl',
    nameZh: '猫头鹰',
    en: "Owls have tube-shaped eyes that can't roll sideways, so they have 14 neck bones letting them turn their head up to 270 degrees!",
    zh: '猫头鹰的眼球不能左右转动，但它有 14 块颈椎骨，可以让整个脑袋轻松旋转 270 度！'
  },
  penguin: {
    nameEn: 'Penguin',
    nameZh: '企鹅',
    en: 'Penguins can\'t fly in the sky, yet they "fly" underwater at up to 22 mph — and Gentoo penguins propose by gifting a smooth pebble!',
    zh: '企鹅虽然不会飞，但在水里游泳时速可达 35 公里！有些企鹅求婚时还会精心挑选一颗光滑的小石子送给伴侣。'
  },
  parrot: {
    nameEn: 'Parrot',
    nameZh: '鹦鹉',
    en: 'Parrots are the only birds that use their feet like hands to hold snacks — and many species are actually "left-footed" or "right-footed"!',
    zh: '鹦鹉是少数能像人手一样用脚抓食物吃的鸟类，而且它们也和人类一样分“左撇子”和“右撇子”！'
  },
  chick: {
    nameEn: 'Baby Chick',
    nameZh: '小鸡',
    en: 'Baby chicks start chirping to their mother while still inside the egg — and chickens can recognize over 100 different faces!',
    zh: '小鸡在蛋壳里还没孵化出来时就会隔着蛋壳和妈妈对话！而且鸡能记住超过 100 张不同的脸。'
  },
  flamingo: {
    nameEn: 'Flamingo',
    nameZh: '火烈鸟',
    en: 'Flamingos are born fluffy gray-white! Their bright pink feathers come entirely from natural pigments in the shrimp and algae they eat.',
    zh: '火烈鸟刚出生时其实是灰白色的！它们漂亮的粉红羽毛完全来自平时吃的藻类和小虾里的天然色素。'
  },
  duck: {
    nameEn: 'Duck',
    nameZh: '小鸭子',
    en: "A duck's feathers are so waterproof that even when it dives underwater, the downy layer right next to its skin stays completely dry!",
    zh: '鸭子的羽毛防水性能极强，就算整只潜进水里，贴近皮肤的那层绒毛依然完全是干的！'
  },
  toucan: {
    nameEn: 'Toucan',
    nameZh: '巨嘴鸟',
    en: "Despite looking huge, a toucan's colorful beak is hollow like honeycomb and feather-light — and works like a built-in radiator to keep cool!",
    zh: '巨嘴鸟的大嘴巴看着沉重，内部其实像蜂巢一样轻盈中空，还能像散热器一样帮它调节体温！'
  },
  bluebird: {
    nameEn: 'Bluebird',
    nameZh: '蓝知更鸟',
    en: "Bluebirds don't actually have blue pigment in their feathers — microscopic air pockets scatter light to create that vivid sky-blue shimmer!",
    zh: '蓝知更鸟的羽毛里其实并没有蓝色色素！那抹亮丽的蓝色是羽毛微结构散射光线形成的“结构色”。'
  },

  /* ==================== 5. SWEET TREATS ==================== */
  donut: {
    nameEn: 'Donut',
    nameZh: '甜甜圈',
    en: 'Legend says a 16-year-old ship captain invented the donut hole in 1847 because the soggy center of fried dough never cooked evenly!',
    zh: '相传甜甜圈中间的洞是 1847 年一位年轻船长发明的，因为以前实心面团炸的时候中间总是熟不透！'
  },
  cupcake: {
    nameEn: 'Cupcake',
    nameZh: '纸杯蛋糕',
    en: 'Cupcakes got their name in the 1800s for two reasons: they were baked in small pottery cups and measured by the cupful instead of by weight!',
    zh: '纸杯蛋糕（Cupcake）在 19 世纪得名，一是因为最早直接装在茶杯里烤，二是配方全按“几杯”而不是重量来量！'
  },
  icecream: {
    nameEn: 'Ice Cream',
    nameZh: '冰淇淋',
    en: "Ice cream cones took off at the 1904 World's Fair when an ice cream vendor ran out of bowls and teamed up with a waffle maker next door!",
    zh: '冰淇淋蛋筒走红于 1904 年世博会：当时一家冰淇淋摊用完了碗，隔壁华夫饼摊主灵机一动把饼卷成圆锥救急！'
  },
  cake: {
    nameEn: 'Shortcake',
    nameZh: '草莓蛋糕',
    en: 'Ancient Greeks baked round honey cakes topped with glowing candles to honor the moon — the earliest ancestor of modern birthday cakes!',
    zh: '古希腊人曾烤制圆形蜂蜜蛋糕并插上蜡烛来致敬月亮，这就是现代生日蛋糕点蜡烛习俗的由来！'
  },
  cookie: {
    nameEn: 'Choco-Chip Cookie',
    nameZh: '巧克力曲奇',
    en: 'Chocolate chip cookies were invented by accident in 1938 when Ruth Wakefield chopped up a chocolate bar expecting it to melt smoothly into the dough!',
    zh: '巧克力豆曲奇诞生于 1938 年的一次美丽意外：发明者本以为切碎的巧克力会融化成巧克力面团，结果烤出了香脆豆豆！'
  },
  pudding: {
    nameEn: 'Caramel Pudding',
    nameZh: '焦糖布丁',
    en: 'Early Roman "pudding" recipes were actually savory dishes — sweet caramel custard flan became a royal favorite centuries later in Europe!',
    zh: '古罗马时期的早期“布丁”其实很多是咸口菜肴，香甜顺滑的焦糖蛋奶布丁是几个世纪后才风靡欧洲宫廷的！'
  },
  lollipop: {
    nameEn: 'Lollipop',
    nameZh: '棒棒糖',
    en: 'The modern lollipop was named in 1908 by George Smith after his favorite champion racehorse — Lolly Pop!',
    zh: '现代棒棒糖（Lollipop）的名字据说是 1908 年糖果商乔治·史密斯以他最喜欢的冠军赛马“Lolly Pop”命名的！'
  },
  macaron: {
    nameEn: 'Macaron',
    nameZh: '马卡龙',
    en: 'Macarons actually started in Italy as simple almond cookies — French pastry chefs in Paris added the creamy ganache filling in the 1930s!',
    zh: '马卡龙最早其实起源于意大利的杏仁小饼，直到 1930 年代巴黎甜点师在两片饼间夹入奶油馅，才成了今天的经典模样！'
  },

  /* ==================== 6. DAILY EXCLUSIVE: SPACE & COSMOS ==================== */
  rocket: {
    nameEn: 'Rocket',
    nameZh: '火箭',
    en: "To escape Earth's gravity, a rocket has to accelerate to roughly 25,000 mph — more than 30 times faster than a commercial airliner!",
    zh: '火箭想要挣脱地球引力飞向太空，必须加速到约每秒 11.2 公里——比民航客机快 40 多倍！'
  },
  planet: {
    nameEn: 'Ringed Planet',
    nameZh: '土星',
    en: 'Saturn is so light for its giant size that its average density is lower than water — if you had a giant cosmic bathtub, it would float!',
    zh: '土星虽然体积庞大，但平均密度比水还小——如果宇宙里有个足够大的浴缸，土星甚至能漂浮在水面上！'
  },
  astronaut: {
    nameEn: 'Astronaut',
    nameZh: '宇航员',
    en: "In microgravity, astronauts' spines stretch without Earth's pull — so they actually grow up to 2 inches taller while living in space!",
    zh: '在太空微重力环境下，脊椎不再受重力压迫会微微舒展，宇航员在太空中身高真的会临时长高 3~5 厘米！'
  },
  ufo: {
    nameEn: 'Flying Saucer',
    nameZh: '飞碟',
    en: 'The term "flying saucer" was coined in 1947 after a pilot described mysterious gleaming objects skipping across the sky like saucers on water!',
    zh: '“飞碟（Flying Saucer）”一词诞生于 1947 年，因为有飞行员形容空中闪亮的不明物体像在水面打水漂的碟子！'
  },
  comet: {
    nameEn: 'Comet',
    nameZh: '彗星',
    en: "A comet's glowing tail doesn't always trail behind it — solar wind blows the tail so it always points directly away from the Sun!",
    zh: '彗星发光的尾巴并不总拖在身后，而是被太阳风吹拂，永远背对着太阳的方向延伸！'
  },
  moon: {
    nameEn: 'Moon',
    nameZh: '月亮',
    en: 'Because the Moon has no wind or rain, the footprints left by Apollo astronauts in 1969 could stay preserved on its surface for millions of years!',
    zh: '因为月球上没有风也没有雨，1969 年阿波罗宇航员留下的脚印，在月球表面可以保存数百万年之久！'
  },
  star: {
    nameEn: 'Star',
    nameZh: '星星',
    en: "The twinkle you see when looking at stars isn't the star flickering — it's Earth's moving atmosphere bending starlight on its way to your eyes!",
    zh: '星星一闪一闪的其实不是它自己在眨眼，而是星光穿过地球流动的大气层时发生了折射抖动！'
  },
  telescope: {
    nameEn: 'Telescope',
    nameZh: '望远镜',
    en: 'Because light takes time to travel through space, looking at distant galaxies through a telescope is literally looking back in time millions of years!',
    zh: '由于光在宇宙中传播需要时间，透过望远镜观测遥远星系时，我们看到的其实是它们几百万年前的模样！'
  }
};

  }, {}],
  "./renderer/draw-utils.js": [function(require, module, exports) {
/* Shared Canvas 2D drawing primitives, text wrapper, sprite blitter, and hit-test registry */

const FONT_STACK = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

function font(size, weight = 800) {
  return `${weight} ${Math.round(size)}px ${FONT_STACK}`;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, stroke, lineWidth = 1.5) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawBevelButton(ctx, x, y, w, h, r, {
  bgTop = '#FFFFFF',
  bgBot = '#F2F5F7',
  lip = '#C8D4CC',
  lipHeight = 3.5,
  border = null,
  borderWidth = 1.5,
  shadow = 'rgba(0,0,0,0.18)',
  disabled = false
} = {}) {
  ctx.save();
  if (disabled) ctx.globalAlpha *= 0.52;

  if (shadow) {
    fillRoundRect(ctx, x, y + 2, w, h + 1, r, shadow);
  }
  if (lip && lipHeight > 0) {
    fillRoundRect(ctx, x, y, w, h, r, lip);
  }
  const faceH = Math.max(4, h - lipHeight);
  const grad = ctx.createLinearGradient(x, y, x, y + faceH);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  fillRoundRect(ctx, x, y, w, faceH, r, grad);

  // Subtle top gloss line
  ctx.save();
  roundRectPath(ctx, x + 2, y + 1.5, w - 4, Math.min(faceH * 0.45, 10), Math.max(2, r - 2));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fill();
  ctx.restore();

  if (border) {
    strokeRoundRect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r, border, borderWidth);
  }
  ctx.restore();
}

function drawSprite(ctx, atlasImg, manifest, key, x, y, w, h, alpha = 1) {
  if (!atlasImg || !manifest || !manifest.map) return;
  const cell = manifest.map[key];
  if (!cell) return;
  const sz = manifest.cellSize;
  ctx.save();
  if (alpha < 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(atlasImg, cell[0] * sz, cell[1] * sz, sz, sz, x, y, w, h);
  ctx.restore();
}

function drawSpriteSilhouette(ctx, atlasImg, manifest, key, x, y, w, h) {
  // Fast tinted dark-silhouette preview for undiscovered encyclopedia icons
  ctx.save();
  ctx.globalAlpha *= 0.22;
  drawSprite(ctx, atlasImg, manifest, key, x, y, w, h, 1);
  ctx.restore();
}

function drawTextStroke(ctx, text, x, y, {
  size = 16,
  weight = 800,
  color = '#FFFFFF',
  stroke = 'rgba(0,0,0,0.32)',
  strokeWidth = 3,
  align = 'center',
  baseline = 'middle',
  maxWidth = undefined
} = {}) {
  ctx.save();
  ctx.font = font(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (stroke && strokeWidth > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    if (maxWidth) ctx.strokeText(text, x, y, maxWidth);
    else ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 6) {
  if (!text) return [];
  const hasSpaces = /\s/.test(text);
  const tokens = hasSpaces ? text.split(/(\s+)/) : Array.from(text);
  const lines = [];
  let current = '';

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const test = current + tok;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current.trim());
      current = tok.trimStart ? tok.trimStart() : tok;
      if (lines.length >= maxLines - 1) {
        // Put remaining into last line and ellipsize if needed
        let rest = current + tokens.slice(i + 1).join('');
        rest = rest.trim();
        while (rest.length > 1 && ctx.measureText(rest + '…').width > maxWidth) {
          rest = rest.slice(0, -1);
        }
        lines.push(rest + (ctx.measureText(current + tokens.slice(i + 1).join('')).width > maxWidth ? '…' : ''));
        return lines;
      }
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, {
  size = 13,
  weight = 600,
  color = '#334155',
  align = 'left',
  maxLines = 5
} = {}) {
  ctx.save();
  ctx.font = font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x, y + i * lineHeight);
  }
  ctx.restore();
  return lines.length * lineHeight;
}

function createHitRegistry() {
  let regions = [];
  return {
    clear() {
      regions = [];
    },
    add(x, y, w, h, onTap, meta = null) {
      regions.push({ x, y, w, h, onTap, meta });
    },
    hitTest(px, py) {
      // Iterate in reverse so top-most drawn elements win
      for (let i = regions.length - 1; i >= 0; i--) {
        const r = regions[i];
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
          return r;
        }
      }
      return null;
    }
  };
}

module.exports = {
  FONT_STACK,
  font,
  roundRectPath,
  fillRoundRect,
  strokeRoundRect,
  drawBevelButton,
  drawSprite,
  drawSpriteSilhouette,
  drawTextStroke,
  wrapTextLines,
  drawWrappedText,
  createHitRegistry
};

  }, {}],
  "./renderer/scenery.js": [function(require, module, exports) {
/* Dynamic Theme & Skin Scenery Canvas 2D Backdrop */

function drawBackground(ctx, w, h, palette, nowSec) {
  // Radial gradient matching CSS radial-gradient(circle at 50% 22%, bgTop, bgMid, bgBot)
  const cx = w * 0.5;
  const cy = h * 0.22;
  const radius = Math.max(w, h) * 0.92;
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(0.56, palette.bgMid);
  grad.addColorStop(1, palette.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft corner organic blobs
  ctx.save();
  ctx.globalAlpha = 0.65;
  const drawBlob = (bx, by, rx, ry) => {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.decorBlob;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = palette.decorBlobRing;
    ctx.stroke();
  };
  drawBlob(w * 0.08, h * 0.02, 95, 76);
  drawBlob(w * 0.34, h * 0.06, 52, 46);
  drawBlob(w * 0.98, h * 0.11, 82, 74);
  drawBlob(w * 0.1, h * 0.98, 92, 60);
  drawBlob(w * 0.95, h * 0.98, 78, 56);
  ctx.restore();

  const skin = palette.skinId || 'classic';
  const theme = palette.themeId || 'veggies';

  ctx.save();
  if (skin === 'mahjong' || skin === 'royal') {
    const color = skin === 'royal' ? 'rgba(255,224,102,0.58)' : 'rgba(255,224,130,0.45)';
    const pts = [[0.14, 0.15, 1], [0.88, 0.22, 1.2], [0.1, 0.8, 0.9], [0.88, 0.84, 1], [0.5, 0.94, 0.85]];
    pts.forEach(([px, py, sc], i) => {
      const bob = Math.sin(nowSec * 1.4 + i) * 3;
      ctx.save();
      ctx.translate(w * px, h * py + bob);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const s = 12 * sc;
      ctx.strokeRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    });
  } else if (skin === 'crystal') {
    const pts = [[0.12, 0.16, 1], [0.89, 0.22, 0.85], [0.09, 0.82, 0.9], [0.88, 0.85, 1]];
    pts.forEach(([px, py, sc], i) => {
      const bob = Math.sin(nowSec * 1.3 + i * 1.4) * 5;
      ctx.save();
      ctx.translate(w * px, h * py + bob);
      ctx.beginPath();
      ctx.moveTo(0, -12 * sc);
      ctx.lineTo(8 * sc, 0);
      ctx.lineTo(0, 12 * sc);
      ctx.lineTo(-8 * sc, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
      ctx.restore();
    });
  } else if (skin === 'sakura' || (skin === 'classic' && theme === 'fruits')) {
    const col = skin === 'sakura' ? 'rgba(255,235,244,0.72)' : 'rgba(255,244,214,0.55)';
    const pts = [[0.14, 0.15], [0.88, 0.21], [0.08, 0.36], [0.11, 0.8], [0.88, 0.85], [0.5, 0.95]];
    pts.forEach(([px, py], i) => {
      const bob = Math.sin(nowSec * 1.2 + i * 1.1) * 5;
      ctx.save();
      ctx.translate(w * px, h * py + bob);
      ctx.rotate(0.4 * i - 0.3 + Math.sin(nowSec + i) * 0.12);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.restore();
    });
  } else if (skin === 'neon' || (skin === 'classic' && theme === 'space')) {
    const starColors = skin === 'neon' ? ['#4EEAFF', '#FF77E9', '#7BF1A8'] : ['#FFF8C4', '#9AE0FF', '#FFFFFF'];
    const pts = [[0.12, 0.14], [0.88, 0.22], [0.07, 0.38], [0.11, 0.81], [0.89, 0.84], [0.5, 0.95], [0.76, 0.13]];
    pts.forEach(([px, py], i) => {
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(nowSec * 1.8 + i * 1.3));
      ctx.save();
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = starColors[i % starColors.length];
      ctx.beginPath();
      ctx.arc(w * px, h * py, 2.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (skin === 'autumn' || skin === 'bamboo') {
    const cols = skin === 'autumn' ? ['#FF6B35', '#FFD166', '#E63946'] : ['#2E7D4F', '#3A915D', '#49A36B'];
    const pts = [[0.14, 0.16], [0.88, 0.24], [0.08, 0.38], [0.11, 0.82], [0.88, 0.84]];
    pts.forEach(([px, py], i) => {
      const bob = Math.sin(nowSec * 1.1 + i * 1.2) * 5;
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.translate(w * px, h * py + bob);
      ctx.rotate(i * 0.6);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (skin === 'classic' && theme === 'fish') {
    const pts = [[0.1, 0.18, 10], [0.18, 0.22, 6], [0.88, 0.2, 9], [0.08, 0.82, 12], [0.88, 0.85, 7]];
    pts.forEach(([px, py, rad], i) => {
      const bob = Math.sin(nowSec * 1.3 + i * 1.5) * 6;
      ctx.beginPath();
      ctx.arc(w * px, h * py + bob, rad, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    });
  } else if (skin === 'classic' && theme === 'veggies') {
    const pts = [[0.18, 0.15, 1], [0.9, 0.24, 0.8], [0.5, 0.95, 0.9]];
    pts.forEach(([px, py, sc]) => {
      ctx.save();
      ctx.translate(w * px, h * py);
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9 * sc, 3.5 * sc, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.5 * sc, 9 * sc, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (skin === 'classic' && theme === 'treats') {
    const cols = ['#FFF275', '#7CE8FF', '#B8F7C6', '#FFD8A8'];
    const pts = [[0.15, 0.16], [0.88, 0.22], [0.08, 0.34], [0.11, 0.8], [0.88, 0.84], [0.5, 0.95]];
    pts.forEach(([px, py], i) => {
      ctx.save();
      ctx.translate(w * px, h * py);
      ctx.rotate(0.5 * i - 0.5);
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.7;
      ctx.fillRect(-7, -2.5, 14, 5);
      ctx.restore();
    });
  } else {
    // Subtle drifting stars for birds / cafe / sunset
    const pts = [[0.12, 0.16], [0.88, 0.22], [0.1, 0.82], [0.89, 0.84], [0.5, 0.95]];
    pts.forEach(([px, py], i) => {
      const a = 0.35 + 0.35 * Math.sin(nowSec * 1.5 + i);
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(w * px, h * py, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

module.exports = {
  drawBackground
};

  }, {}],
  "./renderer/modals.js": [function(require, module, exports) {
/* Canvas 2D Modal Renderers: Settings, Shop (Boosters & Skins + Rewarded Ads), Encyclopedia, Daily, Fun Fact, Win, Stuck */

const {
  font,
  roundRectPath,
  fillRoundRect,
  strokeRoundRect,
  drawBevelButton,
  drawSprite,
  drawSpriteSilhouette,
  drawTextStroke,
  drawWrappedText
} = require('./draw-utils');

function drawModalFrame(ctx, w, h, hits, {
  cardW,
  cardH,
  title,
  iconKey = null,
  dismissible = true,
  onClose = null,
  atlasImg,
  manifest,
  accentColor = '#2F8A52'
}) {
  // Dim backdrop
  ctx.fillStyle = 'rgba(10, 20, 32, 0.56)';
  ctx.fillRect(0, 0, w, h);

  const cw = Math.min(w - 24, cardW);
  const ch = Math.min(h - 36, cardH);
  const cx = Math.round((w - cw) / 2);
  const cy = Math.round((h - ch) / 2);

  // Backdrop click-to-dismiss
  hits.add(0, 0, w, h, () => {
    if (dismissible && onClose) onClose();
  });
  // Eat clicks inside card
  hits.add(cx, cy, cw, ch, () => {});

  // Card drop shadow & crisp rounded shell
  fillRoundRect(ctx, cx, cy + 5, cw, ch, 22, 'rgba(0, 0, 0, 0.25)');
  fillRoundRect(ctx, cx, cy, cw, ch, 22, '#FFFDF7');
  strokeRoundRect(ctx, cx + 1.5, cy + 1.5, cw - 3, ch - 3, 21, 'rgba(255,255,255,0.9)', 2);

  // Header band
  if (title) {
    let tx = cx + 18;
    if (iconKey) {
      drawSprite(ctx, atlasImg, manifest, iconKey, cx + 16, cy + 14, 26, 26);
      tx = cx + 48;
    }
    ctx.save();
    ctx.font = font(18, 900);
    ctx.fillStyle = '#1E293B';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, tx, cy + 28, cw - (dismissible ? 90 : 36));
    ctx.restore();
  }

  if (dismissible && onClose) {
    const bx = cx + cw - 42;
    const by = cy + 12;
    drawBevelButton(ctx, bx, by, 30, 30, 15, {
      bgTop: '#F1F5F9',
      bgBot: '#E2E8F0',
      lip: '#CBD5E1',
      lipHeight: 2
    });
    ctx.save();
    ctx.font = font(16, 900);
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('×', bx + 15, by + 14);
    ctx.restore();
    hits.add(bx - 4, by - 4, 38, 38, onClose);
  }

  // Divider line
  if (title) {
    ctx.fillStyle = '#ECE7DC';
    ctx.fillRect(cx + 16, cy + 50, cw - 32, 1.5);
  }

  return { cx, cy, cw, ch, accentColor };
}

/* ==================== 1. SETTINGS & LEVEL SELECT ==================== */
function drawSettingsModal(ctx, w, h, engine, hits, atlasImg, manifest, palette) {
  const tr = engine.t();
  const { prefs, state, CONFIG } = engine;
  const { cx, cy, cw, ch } = drawModalFrame(ctx, w, h, hits, {
    cardW: 360,
    cardH: 548,
    title: tr.settings,
    iconKey: 'ui.gear',
    dismissible: true,
    onClose: () => engine.closeModal(),
    atlasImg,
    manifest,
    accentColor: palette.accent
  });

  let y = cy + 60;

  // Language Row
  ctx.save();
  ctx.font = font(13, 800);
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.language, cx + 18, y + 15);
  ctx.restore();

  const btnW = 68;
  const enX = cx + cw - 18 - btnW * 2 - 8;
  const zhX = cx + cw - 18 - btnW;
  [
    { id: 'en', label: 'EN', x: enX },
    { id: 'zh', label: '中文', x: zhX }
  ].forEach((opt) => {
    const active = prefs.lang === opt.id;
    drawBevelButton(ctx, opt.x, y, btnW, 30, 10, active
      ? { bgTop: '#4ADE80', bgBot: '#22C55E', lip: '#15803D', lipHeight: 3 }
      : { bgTop: '#F1F5F9', bgBot: '#E2E8F0', lip: '#CBD5E1', lipHeight: 2 }
    );
    ctx.save();
    ctx.font = font(13, 800);
    ctx.fillStyle = active ? '#FFFFFF' : '#475569';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opt.label, opt.x + btnW / 2, y + 14.5);
    ctx.restore();
    hits.add(opt.x, y, btnW, 30, () => engine.setLanguage(opt.id));
  });

  y += 38;

  // Sound FX Row
  ctx.save();
  ctx.font = font(13, 800);
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.soundFx, cx + 18, y + 15);
  ctx.restore();

  const toggleX = cx + cw - 18 - 84;
  drawBevelButton(ctx, toggleX, y, 84, 30, 10, prefs.sfx
    ? { bgTop: '#38BDF8', bgBot: '#0EA5E9', lip: '#0369A1', lipHeight: 3 }
    : { bgTop: '#F1F5F9', bgBot: '#E2E8F0', lip: '#CBD5E1', lipHeight: 2 }
  );
  ctx.save();
  ctx.font = font(13, 800);
  ctx.fillStyle = prefs.sfx ? '#FFFFFF' : '#64748B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(prefs.sfx ? tr.soundOn : tr.soundOff, toggleX + 42, y + 14.5);
  ctx.restore();
  hits.add(toggleX, y, 84, 30, () => engine.toggleSound());

  y += 38;

  // Double-Tap Quick Move Row
  ctx.save();
  ctx.font = font(13, 800);
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.doubleTapMove, cx + 18, y + 15, cw - 130);
  ctx.restore();

  drawBevelButton(ctx, toggleX, y, 84, 30, 10, prefs.doubleTapQuickMove
    ? { bgTop: '#4ADE80', bgBot: '#22C55E', lip: '#15803D', lipHeight: 3 }
    : { bgTop: '#F1F5F9', bgBot: '#E2E8F0', lip: '#CBD5E1', lipHeight: 2 }
  );
  ctx.save();
  ctx.font = font(13, 800);
  ctx.fillStyle = prefs.doubleTapQuickMove ? '#FFFFFF' : '#64748B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(prefs.doubleTapQuickMove ? tr.soundOn : tr.soundOff, toggleX + 42, y + 14.5);
  ctx.restore();
  hits.add(toggleX, y, 84, 30, () => engine.toggleDoubleTapQuickMove());

  y += 40;

  // Level Select Header + Cleared Count
  const highestUnlocked = engine.getHighestUnlockedLevel();
  const maxLevel = Math.max(
    CONFIG.TOTAL_SELECTABLE_LEVELS,
    Math.ceil(Math.max(state.level, highestUnlocked) / CONFIG.LEVELS_PER_PAGE) * CONFIG.LEVELS_PER_PAGE
  );
  const totalPages = Math.ceil(maxLevel / CONFIG.LEVELS_PER_PAGE);
  state.activeLevelPage = Math.max(0, Math.min(totalPages - 1, state.activeLevelPage));
  const clearedInCatalog = prefs.clearedLevels.filter((n) => n >= 1 && n <= maxLevel).length;

  ctx.save();
  ctx.font = font(13, 900);
  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.selectLevel, cx + 18, y + 10);
  ctx.font = font(12, 800);
  ctx.fillStyle = '#16A34A';
  ctx.textAlign = 'right';
  ctx.fillText(`${clearedInCatalog} / ${maxLevel}`, cx + cw - 18, y + 10);
  ctx.restore();

  y += 24;

  // Page tabs (1-10, 11-20, ...)
  const tabGap = 5;
  const tabCount = Math.min(totalPages, 5);
  const tabW = (cw - 36 - tabGap * (tabCount - 1)) / tabCount;
  for (let p = 0; p < tabCount; p++) {
    const tx = cx + 18 + p * (tabW + tabGap);
    const active = p === state.activeLevelPage;
    fillRoundRect(ctx, tx, y, tabW, 24, 8, active ? '#22C55E' : '#EFECE4');
    ctx.save();
    ctx.font = font(11, 800);
    ctx.fillStyle = active ? '#FFFFFF' : '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${p * 10 + 1}-${(p + 1) * 10}`, tx + tabW / 2, y + 12.5);
    ctx.restore();
    hits.add(tx, y, tabW, 24, () => {
      engine.state.activeLevelPage = p;
      engine.audio && engine.audio.tap();
    });
  }

  y += 32;

  // 2x5 Level Grid
  const gridGap = 8;
  const cellW = (cw - 36 - gridGap * 4) / 5;
  const cellH = 48;
  const pageStart = state.activeLevelPage * CONFIG.LEVELS_PER_PAGE + 1;
  for (let i = 0; i < 10; i++) {
    const lvl = pageStart + i;
    const col = i % 5;
    const row = Math.floor(i / 5);
    const lx = cx + 18 + col * (cellW + gridGap);
    const ly = y + row * (cellH + gridGap);
    const unlocked = engine.isLevelUnlocked(lvl);
    const cleared = prefs.clearedLevels.includes(lvl);
    const isCurrent = !state.isDaily && state.level === lvl;
    const cfg = engine.getLevelConfig(lvl);
    const theme = engine.getThemeForLevel(lvl);

    if (unlocked) {
      drawBevelButton(ctx, lx, ly, cellW, cellH, 12, isCurrent
        ? { bgTop: '#60A5FA', bgBot: '#2563EB', lip: '#1D4ED8', lipHeight: 3 }
        : cleared
          ? { bgTop: '#DCFCE7', bgBot: '#BBF7D0', lip: '#86EFAC', lipHeight: 3, border: '#22C55E' }
          : { bgTop: '#FFFFFF', bgBot: '#F8FAFC', lip: '#CBD5E1', lipHeight: 3, border: cfg.isBoss ? '#F59E0B' : '#E2E8F0' }
      );
      drawSprite(ctx, atlasImg, manifest, `items.${theme.items[0]}`, lx + (cellW - 22) / 2, ly + 4, 22, 22);
      ctx.save();
      ctx.font = font(12, 900);
      ctx.fillStyle = isCurrent ? '#FFFFFF' : '#1E293B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.isBoss ? `👑${lvl}` : String(lvl), lx + cellW / 2, ly + 35);
      ctx.restore();
      hits.add(lx, ly, cellW, cellH, () => {
        engine.closeModal();
        engine.startLevel(lvl);
      });
    } else {
      fillRoundRect(ctx, lx, ly, cellW, cellH, 12, '#EEF2F6');
      strokeRoundRect(ctx, lx + 0.5, ly + 0.5, cellW - 1, cellH - 1, 12, '#DCE3EC', 1);
      drawSprite(ctx, atlasImg, manifest, 'ui.lock', lx + (cellW - 18) / 2, ly + 6, 18, 18, 0.7);
      ctx.save();
      ctx.font = font(11, 800);
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(lvl), lx + cellW / 2, ly + 35);
      ctx.restore();
      hits.add(lx, ly, cellW, cellH, () => {
        engine.showLevelLockHint();
      });
    }
  }

  y += cellH * 2 + gridGap + 8;

  // Lock hint or How to Play box
  if (state.levelLockHintUntil > Date.now()) {
    fillRoundRect(ctx, cx + 18, y, cw - 36, 26, 8, '#FEF3C7');
    ctx.save();
    ctx.font = font(11, 800);
    ctx.fillStyle = '#B45309';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.levelLockHint, cx + cw / 2, y + 13);
    ctx.restore();
    y += 32;
  }

  const howH = Math.max(60, cy + ch - 62 - y);
  fillRoundRect(ctx, cx + 18, y, cw - 36, howH, 12, '#F7F4EC');
  ctx.save();
  ctx.font = font(12, 900);
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(tr.howTitle, cx + 28, y + 8);
  ctx.restore();
  drawWrappedText(ctx, tr.howBody, cx + 28, y + 25, cw - 56, 15, {
    size: 11,
    weight: 600,
    color: '#64748B',
    maxLines: Math.max(2, Math.floor((howH - 30) / 15))
  });

  // Restart Button at bottom
  const rbY = cy + ch - 52;
  drawBevelButton(ctx, cx + 18, rbY, cw - 36, 38, 12, {
    bgTop: '#FF9248',
    bgBot: '#F97316',
    lip: '#C2410C',
    lipHeight: 3.5
  });
  ctx.save();
  ctx.font = font(14, 900);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.restartLevel, cx + cw / 2, rbY + 18);
  ctx.restore();
  hits.add(cx + 18, rbY, cw - 36, 38, () => {
    engine.closeModal();
    engine.restartCurrent();
  });
}

/* ==================== 2. GEM SHOP (BOOSTERS & SKINS + REWARDED AD) ==================== */
function drawShopModal(ctx, w, h, engine, hits, atlasImg, manifest, palette, scrollState) {
  const tr = engine.t();
  const { prefs, state, CONFIG } = engine;
  const { cx, cy, cw, ch } = drawModalFrame(ctx, w, h, hits, {
    cardW: 368,
    cardH: 560,
    title: tr.shopTitle,
    iconKey: 'ui.gem',
    dismissible: true,
    onClose: () => engine.closeModal(),
    atlasImg,
    manifest,
    accentColor: palette.accent
  });

  // Wallet Pill in top-right (left of X)
  const walW = 92;
  const walX = cx + cw - 48 - walW;
  const walY = cy + 13;
  fillRoundRect(ctx, walX, walY, walW, 28, 14, '#E0F7FF');
  strokeRoundRect(ctx, walX, walY, walW, 28, 14, '#7DD3FC', 1.5);
  drawSprite(ctx, atlasImg, manifest, 'ui.gem', walX + 8, walY + 5, 18, 18);
  ctx.save();
  ctx.font = font(13, 900);
  ctx.fillStyle = '#0369A1';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(prefs.gems), walX + walW - 10, walY + 14.5);
  ctx.restore();

  // Tabs: Boosters | Themes & Skins
  const tabY = cy + 58;
  const tabW = (cw - 44) / 2;
  const isBoosters = state.activeShopTab === 'boosters';

  [
    { id: 'boosters', label: tr.shopTabBoosters, x: cx + 18, active: isBoosters },
    { id: 'skins', label: tr.shopTabSkins, x: cx + 26 + tabW, active: !isBoosters }
  ].forEach((tab) => {
    drawBevelButton(ctx, tab.x, tabY, tabW, 32, 10, tab.active
      ? { bgTop: '#38BDF8', bgBot: '#0284C7', lip: '#0369A1', lipHeight: 3 }
      : { bgTop: '#F1F5F9', bgBot: '#E2E8F0', lip: '#CBD5E1', lipHeight: 2 }
    );
    ctx.save();
    ctx.font = font(13, 900);
    ctx.fillStyle = tab.active ? '#FFFFFF' : '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tab.label, tab.x + tabW / 2, tabY + 15);
    ctx.restore();
    hits.add(tab.x, tabY, tabW, 32, () => {
      state.activeShopTab = tab.id;
      state.shopScrollY = 0;
    });
  });

  // Scrollable content viewport
  const listX = cx + 16;
  const listY = tabY + 42;
  const listW = cw - 32;
  const listH = cy + ch - 16 - listY;

  const rowH = 60;
  const rowGap = 8;

  const adsSupported = !!(engine.isRewardedAdSupported && engine.isRewardedAdSupported());
  const items = isBoosters
    ? [
        ...(adsSupported ? [{ type: 'ad' }] : []),
        {
          type: 'booster',
          icon: 'ui.undo',
          name: tr.shopUndoName,
          owned: tr.owned(prefs.undos),
          desc: tr.shopUndoDesc,
          cost: CONFIG.PRICE_UNDO_1,
          onBuy: () => engine.buyItem('undos', 1, CONFIG.PRICE_UNDO_1, tr.shopUndoName)
        },
        {
          type: 'booster',
          icon: 'ui.magnifier',
          name: tr.shopItem1Name,
          owned: tr.owned(prefs.magnifiers),
          desc: tr.shopItem1Desc,
          cost: CONFIG.PRICE_MAG_1,
          onBuy: () => engine.buyItem('magnifiers', 1, CONFIG.PRICE_MAG_1, tr.shopItem1Name)
        },
        {
          type: 'booster',
          icon: 'ui.shuffle',
          name: tr.shopShuffleName,
          owned: tr.owned(prefs.shuffles),
          desc: tr.shopShuffleDesc,
          cost: CONFIG.PRICE_SHUFFLE_1,
          onBuy: () => engine.buyItem('shuffles', 1, CONFIG.PRICE_SHUFFLE_1, tr.shopShuffleName)
        },
        {
          type: 'booster',
          icon: 'ui.unlock',
          name: tr.shopUnlockName,
          owned: tr.owned(prefs.unlocks),
          desc: tr.shopUnlockDesc,
          cost: CONFIG.PRICE_UNLOCK_1,
          onBuy: () => engine.buyItem('unlocks', 1, CONFIG.PRICE_UNLOCK_1, tr.shopUnlockName),
          darkIconBg: '#1F88EE'
        },
        {
          type: 'booster',
          icon: 'ui.magnifier',
          name: tr.shopItem3Name,
          owned: '',
          desc: tr.shopItem3Desc,
          cost: CONFIG.PRICE_MAG_3,
          onBuy: () => engine.buyItem('magnifiers', 3, CONFIG.PRICE_MAG_3, tr.shopItem3Name)
        }
      ]
    : CONFIG.SKINS.map((skin) => ({ type: 'skin', skin }));

  const totalContentH = items.length * (rowH + rowGap) + (isBoosters ? 24 : 4);
  const maxScroll = Math.max(0, totalContentH - listH);
  state.shopScrollY = Math.max(0, Math.min(maxScroll, state.shopScrollY));
  if (scrollState) {
    scrollState.viewport = { x: listX, y: listY, w: listW, h: listH };
    scrollState.maxScroll = maxScroll;
  }

  ctx.save();
  roundRectPath(ctx, listX, listY, listW, listH, 10);
  ctx.clip();

  items.forEach((item, idx) => {
    const ry = listY + idx * (rowH + rowGap) - state.shopScrollY;
    if (ry + rowH < listY - 4 || ry > listY + listH + 4) return;

    if (item.type === 'ad') {
      // Highlighted Free Gems Rewarded Video Ad Banner
      fillRoundRect(ctx, listX, ry, listW, rowH, 14, '#FFF7D6');
      strokeRoundRect(ctx, listX + 1, ry + 1, listW - 2, rowH - 2, 13, '#F59E0B', 1.8);
      drawSprite(ctx, atlasImg, manifest, 'ui.videoAd', listX + 10, ry + 12, 36, 36);

      ctx.save();
      ctx.font = font(14, 900);
      ctx.fillStyle = '#92400E';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(tr.shopAdTitle, listX + 54, ry + 12, listW - 144);
      ctx.font = font(11, 600);
      ctx.fillStyle = '#B45309';
      ctx.fillText(tr.shopAdDesc, listX + 54, ry + 32, listW - 144);
      ctx.restore();

      const bx = listX + listW - 80;
      const by = ry + 14;
      drawBevelButton(ctx, bx, by, 72, 32, 10, {
        bgTop: '#FBBF24',
        bgBot: '#F59E0B',
        lip: '#B45309',
        lipHeight: 3
      });
      ctx.save();
      ctx.font = font(12, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.shopAdBtn, bx + 36, by + 15);
      ctx.restore();

      if (by + 32 > listY && by < listY + listH) {
        hits.add(bx, Math.max(listY, by), 72, Math.min(by + 32, listY + listH) - Math.max(listY, by), () => {
          engine.watchAdForShopGems();
        });
      }
      return;
    }

    if (item.type === 'booster') {
      fillRoundRect(ctx, listX, ry, listW, rowH, 14, '#F8F5EE');
      strokeRoundRect(ctx, listX + 0.75, ry + 0.75, listW - 1.5, rowH - 1.5, 13.5, '#E7E0D2', 1);

      const iconBg = item.darkIconBg || '#FFFFFF';
      fillRoundRect(ctx, listX + 8, ry + 10, 40, 40, 10, iconBg);
      drawSprite(ctx, atlasImg, manifest, item.icon, listX + 12, ry + 14, 32, 32);

      ctx.save();
      ctx.font = font(13, 900);
      ctx.fillStyle = '#1E293B';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(item.name, listX + 56, ry + 11, listW - 142);

      ctx.font = font(10.5, 700);
      ctx.fillStyle = '#64748B';
      const sub = item.owned ? `${item.owned} · ${item.desc}` : item.desc;
      ctx.fillText(sub, listX + 56, ry + 31, listW - 142);
      ctx.restore();

      const canAfford = prefs.gems >= item.cost;
      const bx = listX + listW - 76;
      const by = ry + 14;
      drawBevelButton(ctx, bx, by, 68, 32, 10, {
        bgTop: '#38BDF8',
        bgBot: '#0284C7',
        lip: '#0369A1',
        lipHeight: 3,
        disabled: !canAfford
      });
      drawSprite(ctx, atlasImg, manifest, 'ui.gem', bx + 9, by + 6, 17, 17, canAfford ? 1 : 0.6);
      ctx.save();
      ctx.font = font(13, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(item.cost), bx + 30, by + 15);
      ctx.restore();

      if (by + 32 > listY && by < listY + listH) {
        hits.add(bx, Math.max(listY, by), 68, Math.min(by + 32, listY + listH) - Math.max(listY, by), item.onBuy);
      }
      return;
    }

    if (item.type === 'skin') {
      const skin = item.skin;
      const owned = prefs.ownedSkins.includes(skin.id);
      const equipped = prefs.activeSkin === skin.id;

      fillRoundRect(ctx, listX, ry, listW, rowH, 14, equipped ? '#ECFEF3' : '#F8F5EE');
      strokeRoundRect(ctx, listX + 0.75, ry + 0.75, listW - 1.5, rowH - 1.5, 13.5, equipped ? '#22C55E' : '#E7E0D2', equipped ? 2 : 1);

      // Mini atmosphere + tile preview
      const bgCol = skin.palette ? skin.palette.bgMid : '#4CB676';
      fillRoundRect(ctx, listX + 8, ry + 8, 44, 44, 11, bgCol);
      drawBevelButton(ctx, listX + 14, ry + 14, 32, 32, 8, {
        bgTop: skin.tile.bgTop,
        bgBot: skin.tile.bgBot,
        lip: skin.tile.lip,
        lipHeight: 3,
        border: skin.tile.border,
        shadow: null
      });
      drawSprite(ctx, atlasImg, manifest, `items.${skin.previewItem}`, listX + 18, ry + 17, 24, 24);

      const label = prefs.lang === 'zh' ? skin.nameZh : skin.nameEn;
      const desc = prefs.lang === 'zh' ? skin.descZh : skin.descEn;
      ctx.save();
      ctx.font = font(13, 900);
      ctx.fillStyle = '#1E293B';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(label, listX + 60, ry + 11, listW - 150);
      ctx.font = font(10.5, 600);
      ctx.fillStyle = '#64748B';
      ctx.fillText(desc, listX + 60, ry + 32, listW - 150);
      ctx.restore();

      const bx = listX + listW - 82;
      const by = ry + 14;
      if (owned) {
        drawBevelButton(ctx, bx, by, 74, 32, 10, equipped
          ? { bgTop: '#DCFCE7', bgBot: '#BBF7D0', lip: '#86EFAC', lipHeight: 2 }
          : { bgTop: '#4ADE80', bgBot: '#22C55E', lip: '#15803D', lipHeight: 3 }
        );
        ctx.save();
        ctx.font = font(11.5, 900);
        ctx.fillStyle = equipped ? '#15803D' : '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(equipped ? tr.skinEquipped : tr.skinEquip, bx + 37, by + 15);
        ctx.restore();
      } else {
        const canAfford = prefs.gems >= skin.price;
        drawBevelButton(ctx, bx, by, 74, 32, 10, {
          bgTop: '#38BDF8',
          bgBot: '#0284C7',
          lip: '#0369A1',
          lipHeight: 3,
          disabled: !canAfford
        });
        drawSprite(ctx, atlasImg, manifest, 'ui.gem', bx + 10, by + 6, 17, 17, canAfford ? 1 : 0.6);
        ctx.save();
        ctx.font = font(13, 900);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(skin.price), bx + 31, by + 15);
        ctx.restore();
      }

      if (by + 32 > listY && by < listY + listH) {
        hits.add(bx, Math.max(listY, by), 74, Math.min(by + 32, listY + listH) - Math.max(listY, by), () => {
          engine.buyOrEquipSkin(skin);
        });
      }
    }
  });

  if (isBoosters) {
    const noteY = listY + items.length * (rowH + rowGap) + 2 - state.shopScrollY;
    ctx.save();
    ctx.font = font(11, 700);
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(tr.shopCarryNote, listX + listW / 2, noteY, listW - 12);
    ctx.restore();
  }

  // Subtle scrollbar indicator when scrollable
  if (maxScroll > 0) {
    const barH = Math.max(28, (listH / totalContentH) * listH);
    const barY = listY + (state.shopScrollY / maxScroll) * (listH - barH);
    fillRoundRect(ctx, listX + listW - 4, barY, 3, barH, 1.5, 'rgba(100,116,139,0.35)');
  }

  ctx.restore();
}

/* ==================== 3. FUN FACT ENCYCLOPEDIA ==================== */
function drawEncyclopediaModal(ctx, w, h, engine, hits, atlasImg, manifest, palette) {
  const tr = engine.t();
  const { prefs, state, CONFIG, FACTS } = engine;
  const totalFacts = Object.keys(FACTS).length || 48;
  const { cx, cy, cw, ch } = drawModalFrame(ctx, w, h, hits, {
    cardW: 368,
    cardH: 540,
    title: tr.encTitle,
    iconKey: 'ui.book',
    dismissible: true,
    onClose: () => engine.closeModal(),
    atlasImg,
    manifest,
    accentColor: palette.accent
  });

  // Total discovered pill
  const pillW = 64;
  const pillX = cx + cw - 48 - pillW;
  fillRoundRect(ctx, pillX, cy + 14, pillW, 26, 13, '#FEF3C7');
  ctx.save();
  ctx.font = font(12, 900);
  ctx.fillStyle = '#B45309';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.factsProgress(prefs.discoveredFacts.length, totalFacts), pillX + pillW / 2, cy + 27.5);
  ctx.restore();

  // 6 Theme Tabs
  let y = cy + 58;
  const tabGap = 5;
  const tabW = (cw - 36 - tabGap * 5) / 6;
  CONFIG.ALL_THEMES.forEach((theme, idx) => {
    const tx = cx + 18 + idx * (tabW + tabGap);
    const active = theme.id === state.activeEncThemeId;
    const discovered = theme.items.filter((it) => prefs.discoveredFacts.includes(it)).length;
    const canClaim = discovered >= theme.items.length && !prefs.claimedThemeRewards.includes(theme.id);

    fillRoundRect(ctx, tx, y, tabW, 42, 10, active ? '#FEF3C7' : '#F3F1EA');
    if (active) strokeRoundRect(ctx, tx + 1, y + 1, tabW - 2, 40, 9.5, '#F59E0B', 2);

    drawSprite(ctx, atlasImg, manifest, `items.${theme.items[0]}`, tx + (tabW - 22) / 2, y + 3, 22, 22);
    ctx.save();
    ctx.font = font(10, 900);
    ctx.fillStyle = active ? '#92400E' : '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${discovered}/8`, tx + tabW / 2, y + 33);
    ctx.restore();

    if (canClaim) {
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(tx + tabW - 6, y + 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    hits.add(tx, y, tabW, 42, () => {
      state.activeEncThemeId = theme.id;
      state.activeEncSelectedItem = theme.items.find((it) => prefs.discoveredFacts.includes(it)) || null;
    });
  });

  y += 50;

  // Theme Mastery Progress Bar + Claim Button
  const curTheme = CONFIG.ALL_THEMES.find((th) => th.id === state.activeEncThemeId) || CONFIG.ALL_THEMES[0];
  const discoveredCount = curTheme.items.filter((it) => prefs.discoveredFacts.includes(it)).length;
  const alreadyClaimed = prefs.claimedThemeRewards.includes(curTheme.id);
  const readyToClaim = discoveredCount >= curTheme.items.length && !alreadyClaimed;

  fillRoundRect(ctx, cx + 18, y, cw - 36, 48, 12, '#F7F4EC');
  ctx.save();
  ctx.font = font(12, 900);
  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(tr.encMastery(curTheme, discoveredCount), cx + 28, y + 9, cw - 150);
  ctx.restore();

  const barX = cx + 28;
  const barY = y + 30;
  const barW = cw - 160;
  fillRoundRect(ctx, barX, barY, barW, 9, 4.5, '#E2DDD1');
  if (discoveredCount > 0) {
    fillRoundRect(ctx, barX, barY, Math.max(10, barW * (discoveredCount / 8)), 9, 4.5, '#22C55E');
  }

  const cbW = 92;
  const cbX = cx + cw - 26 - cbW;
  const cbY = y + 8;
  drawBevelButton(ctx, cbX, cbY, cbW, 32, 10, alreadyClaimed
    ? { bgTop: '#DCFCE7', bgBot: '#BBF7D0', lip: '#86EFAC', lipHeight: 2 }
    : readyToClaim
      ? { bgTop: '#FBBF24', bgBot: '#F59E0B', lip: '#B45309', lipHeight: 3 }
      : { bgTop: '#E2E8F0', bgBot: '#CBD5E1', lip: '#94A3B8', lipHeight: 2, disabled: true }
  );
  ctx.save();
  ctx.font = font(11, 900);
  ctx.fillStyle = alreadyClaimed ? '#15803D' : readyToClaim ? '#FFFFFF' : '#64748B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cbText = alreadyClaimed ? tr.encClaimedBtn : readyToClaim ? tr.encClaimBtn() : tr.encLockedBtn();
  ctx.fillText(cbText, cbX + cbW / 2, cbY + 15);
  ctx.restore();
  if (readyToClaim) {
    hits.add(cbX, cbY, cbW, 32, () => engine.claimThemeMastery(curTheme));
  }

  y += 58;

  // 2x4 Collector Cards Grid
  const gGap = 8;
  const cardW = (cw - 36 - gGap * 3) / 4;
  const cardH = 66;
  curTheme.items.forEach((item, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const ix = cx + 18 + col * (cardW + gGap);
    const iy = y + row * (cardH + gGap);
    const unlocked = prefs.discoveredFacts.includes(item);
    const selected = state.activeEncSelectedItem === item;
    const fact = FACTS[item];
    const name = unlocked && fact ? (prefs.lang === 'zh' ? fact.nameZh : fact.nameEn) : '???';

    fillRoundRect(ctx, ix, iy, cardW, cardH, 12, selected ? '#FEF9C3' : unlocked ? '#FFFFFF' : '#EFECE4');
    strokeRoundRect(ctx, ix + 1, iy + 1, cardW - 2, cardH - 2, 11.5, selected ? '#F59E0B' : unlocked ? '#E5DEC9' : '#DFD9CA', selected ? 2.2 : 1);

    const iconSize = 36;
    if (unlocked) {
      drawSprite(ctx, atlasImg, manifest, `items.${item}`, ix + (cardW - iconSize) / 2, iy + 6, iconSize, iconSize);
    } else {
      drawSpriteSilhouette(ctx, atlasImg, manifest, `items.${item}`, ix + (cardW - iconSize) / 2, iy + 6, iconSize, iconSize);
    }

    ctx.save();
    ctx.font = font(10.5, 800);
    ctx.fillStyle = unlocked ? '#1E293B' : '#94A3B8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, ix + cardW / 2, iy + 54, cardW - 8);
    ctx.restore();

    hits.add(ix, iy, cardW, cardH, () => {
      state.activeEncSelectedItem = item;
    });
  });

  y += cardH * 2 + gGap + 12;

  // Fact Detail Reader Card
  const detailH = cy + ch - 18 - y;
  fillRoundRect(ctx, cx + 18, y, cw - 36, detailH, 14, '#F5F9FF');
  strokeRoundRect(ctx, cx + 19, y + 1, cw - 38, detailH - 2, 13, '#BFDBFE', 1.5);

  const selItem = state.activeEncSelectedItem;
  if (!selItem) {
    drawSprite(ctx, atlasImg, manifest, 'ui.book', cx + 28, y + 14, 42, 42);
    ctx.save();
    ctx.font = font(14, 900);
    ctx.fillStyle = '#1E3A8A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(tr.encEmptyTitle, cx + 78, y + 14);
    ctx.restore();
    drawWrappedText(ctx, tr.encEmptyBody, cx + 78, y + 36, cw - 108, 17, {
      size: 12,
      weight: 600,
      color: '#475569',
      maxLines: 4
    });
  } else {
    const unlocked = prefs.discoveredFacts.includes(selItem);
    const fact = FACTS[selItem];
    if (unlocked) {
      drawSprite(ctx, atlasImg, manifest, `items.${selItem}`, cx + 28, y + 14, 46, 46);
    } else {
      drawSpriteSilhouette(ctx, atlasImg, manifest, `items.${selItem}`, cx + 28, y + 14, 46, 46);
    }
    const titleStr = unlocked && fact ? (prefs.lang === 'zh' ? fact.nameZh : fact.nameEn) : tr.encLockedTitle;
    const bodyStr = unlocked && fact ? (prefs.lang === 'zh' ? fact.zh : fact.en) : tr.encLockedBody(curTheme);

    ctx.save();
    ctx.font = font(14, 900);
    ctx.fillStyle = '#1E3A8A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(titleStr, cx + 82, y + 12, cw - 110);
    ctx.restore();

    drawWrappedText(ctx, bodyStr, cx + 82, y + 34, cw - 110, 17, {
      size: 12,
      weight: 600,
      color: '#334155',
      maxLines: Math.max(3, Math.floor((detailH - 40) / 17))
    });
  }
}

/* ==================== 4. DAILY SPACE CHALLENGE MODAL ==================== */
function drawDailyModal(ctx, w, h, engine, hits, atlasImg, manifest, nowSec) {
  const tr = engine.t();
  const { prefs } = engine;
  const todayKey = engine.getTodayDateKey();
  const clearedToday = prefs.dailyClearedDates.includes(todayKey);
  const streak = engine.getDailyStreak();

  // Dim backdrop + deep space card
  ctx.fillStyle = 'rgba(10, 14, 34, 0.68)';
  ctx.fillRect(0, 0, w, h);

  const cw = Math.min(w - 28, 348);
  const ch = 410;
  const cx = Math.round((w - cw) / 2);
  const cy = Math.round((h - ch) / 2);

  hits.add(0, 0, w, h, () => engine.closeModal());
  hits.add(cx, cy, cw, ch, () => {});

  const grad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
  grad.addColorStop(0, '#373A8C');
  grad.addColorStop(1, '#15133F');
  fillRoundRect(ctx, cx, cy, cw, ch, 24, grad);
  strokeRoundRect(ctx, cx + 1.5, cy + 1.5, cw - 3, ch - 3, 23, '#8AE2FF', 2);

  // Close button
  const bx = cx + cw - 40;
  const by = cy + 12;
  fillRoundRect(ctx, bx, by, 28, 28, 14, 'rgba(255,255,255,0.16)');
  ctx.save();
  ctx.font = font(16, 900);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('×', bx + 14, by + 13.5);
  ctx.restore();
  hits.add(bx - 4, by - 4, 36, 36, () => engine.closeModal());

  // Date & Streak pills
  fillRoundRect(ctx, cx + 18, cy + 16, 86, 24, 12, 'rgba(255,255,255,0.16)');
  ctx.save();
  ctx.font = font(11.5, 800);
  ctx.fillStyle = '#E0F2FE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(engine.getFormattedTodayLabel(), cx + 61, cy + 28.5);
  ctx.restore();

  fillRoundRect(ctx, cx + 112, cy + 16, 98, 24, 12, 'rgba(251,191,36,0.22)');
  ctx.save();
  ctx.font = font(11.5, 800);
  ctx.fillStyle = '#FDE68A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.dailyStreak(streak), cx + 161, cy + 28.5);
  ctx.restore();

  // 4 bobbing Space preview tiles
  const spaceIcons = ['rocket', 'planet', 'astronaut', 'ufo'];
  const tileSz = 56;
  const gap = 12;
  const startX = cx + (cw - (tileSz * 4 + gap * 3)) / 2;
  spaceIcons.forEach((item, i) => {
    const bob = Math.sin(nowSec * 3 + i * 0.9) * 4;
    const tx = startX + i * (tileSz + gap);
    const ty = cy + 64 + bob;
    drawBevelButton(ctx, tx, ty, tileSz, tileSz, 14, {
      bgTop: '#FFFDF8',
      bgBot: '#E8F2FF',
      lip: '#88A6D6',
      lipHeight: 4,
      border: '#93C5FD'
    });
    drawSprite(ctx, atlasImg, manifest, `items.${item}`, tx + 8, ty + 6, tileSz - 16, tileSz - 16);
  });

  // Title & subtitle
  drawTextStroke(ctx, tr.dailyTitle, cx + cw / 2, cy + 150, {
    size: 21,
    weight: 900,
    color: '#FFFFFF',
    stroke: 'rgba(10,12,40,0.6)',
    strokeWidth: 3
  });
  drawWrappedText(ctx, tr.dailySub, cx + cw / 2, cy + 170, cw - 48, 18, {
    size: 12.5,
    weight: 600,
    color: '#CBD5FF',
    align: 'center',
    maxLines: 2
  });

  // 3 Perk chips
  const perks = [tr.dailyPerkTheme, tr.dailyPerkGems, tr.dailyPerkMystery];
  const pGap = 8;
  const pW = (cw - 36 - pGap * 2) / 3;
  perks.forEach((txt, i) => {
    const px = cx + 18 + i * (pW + pGap);
    fillRoundRect(ctx, px, cy + 224, pW, 44, 12, 'rgba(255,255,255,0.12)');
    strokeRoundRect(ctx, px + 0.5, cy + 224.5, pW - 1, 43, 11.5, 'rgba(138,226,255,0.3)', 1);
    drawWrappedText(ctx, txt, px + pW / 2, cy + 234, pW - 10, 14, {
      size: 11,
      weight: 800,
      color: '#F8FAFC',
      align: 'center',
      maxLines: 2
    });
  });

  if (clearedToday) {
    fillRoundRect(ctx, cx + 22, cy + 284, cw - 44, 30, 10, 'rgba(34,197,94,0.24)');
    ctx.save();
    ctx.font = font(12, 800);
    ctx.fillStyle = '#86EFAC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tr.dailyClearedToday, cx + cw / 2, cy + 299.5);
    ctx.restore();
  }

  // Launch button
  const btnY = cy + ch - 64;
  drawBevelButton(ctx, cx + 24, btnY, cw - 48, 46, 14, {
    bgTop: '#38BDF8',
    bgBot: '#2563EB',
    lip: '#1D4ED8',
    lipHeight: 4
  });
  ctx.save();
  ctx.font = font(16, 900);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clearedToday ? tr.dailyReplayBtn : tr.dailyPlayBtn, cx + cw / 2, btnY + 21);
  ctx.restore();
  hits.add(cx + 24, btnY, cw - 48, 46, () => engine.startDailyChallenge());
}

/* ==================== 5. FUN FACT PICKER / REVEAL MODAL ==================== */
function drawFunFactModal(ctx, w, h, engine, hits, atlasImg, manifest, nowSec) {
  const tr = engine.t();
  const { prefs, state, FACTS } = engine;
  const totalFacts = Object.keys(FACTS).length || 48;

  const { cx, cy, cw, ch } = drawModalFrame(ctx, w, h, hits, {
    cardW: 360,
    cardH: 430,
    title: '',
    dismissible: false,
    atlasImg,
    manifest
  });

  // Eyebrow + progress
  fillRoundRect(ctx, cx + 18, cy + 16, 118, 22, 11, '#FEF3C7');
  ctx.save();
  ctx.font = font(10.5, 900);
  ctx.fillStyle = '#B45309';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.funfactEyebrow, cx + 77, cy + 27.5);
  ctx.restore();

  fillRoundRect(ctx, cx + cw - 82, cy + 16, 64, 22, 11, '#E0F2FE');
  ctx.save();
  ctx.font = font(11, 900);
  ctx.fillStyle = '#0369A1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.factsProgress(prefs.discoveredFacts.length, totalFacts), cx + cw - 50, cy + 27.5);
  ctx.restore();

  const picked = Boolean(state.chosenFactType);
  ctx.save();
  ctx.font = font(20, 900);
  ctx.fillStyle = '#1E293B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(picked ? tr.funfactTitleDone : tr.funfactTitlePick, cx + cw / 2, cy + 62);
  ctx.font = font(12.5, 600);
  ctx.fillStyle = '#64748B';
  ctx.fillText(picked ? tr.funfactSubDone : tr.funfactSubPick, cx + cw / 2, cy + 86, cw - 36);
  ctx.restore();

  if (!picked) {
    const types = state.fusedTypes.length > 0 ? state.fusedTypes : state.theme.items.slice(0, state.config.types);
    const cols = types.length <= 6 ? 3 : 4;
    const rows = Math.ceil(types.length / cols);
    const gap = 12;
    const btnSz = Math.min(72, Math.floor((cw - 44 - gap * (cols - 1)) / cols));
    const gridW = cols * btnSz + (cols - 1) * gap;
    const gridH = rows * btnSz + (rows - 1) * gap;
    const startX = cx + (cw - gridW) / 2;
    const startY = cy + 114 + Math.max(0, (220 - gridH) / 2);

    types.forEach((type, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bob = Math.sin(nowSec * 3.4 + idx * 0.7) * 3;
      const bx = startX + col * (btnSz + gap);
      const by = startY + row * (btnSz + gap) + bob;
      const isNew = !prefs.discoveredFacts.includes(type);

      drawBevelButton(ctx, bx, by, btnSz, btnSz, 16, {
        bgTop: isNew ? '#FFFBEB' : '#FFFFFF',
        bgBot: isNew ? '#FEF3C7' : '#F1F5F9',
        lip: isNew ? '#F59E0B' : '#CBD5E1',
        lipHeight: 4,
        border: isNew ? '#FBBF24' : '#CBD5E1'
      });
      drawSprite(ctx, atlasImg, manifest, `items.${type}`, bx + 10, by + 8, btnSz - 20, btnSz - 20);

      if (isNew) {
        fillRoundRect(ctx, bx + btnSz - 28, by - 6, 32, 16, 8, '#EF4444');
        ctx.save();
        ctx.font = font(9, 900);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NEW', bx + btnSz - 12, by + 2.5);
        ctx.restore();
      }

      hits.add(bx, by, btnSz, btnSz, () => engine.selectFunFactItem(type));
    });

    // Skip link
    const skipY = cy + ch - 54;
    drawBevelButton(ctx, cx + 48, skipY, cw - 96, 38, 12, {
      bgTop: '#F1F5F9',
      bgBot: '#E2E8F0',
      lip: '#CBD5E1',
      lipHeight: 3
    });
    ctx.save();
    ctx.font = font(13, 800);
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tr.funfactSkip, cx + cw / 2, skipY + 18);
    ctx.restore();
    hits.add(cx + 48, skipY, cw - 96, 38, () => engine.openLevelCompleteModal());
  } else {
    const fact = FACTS[state.chosenFactType];
    const cardY = cy + 110;
    const cardH = 230;
    fillRoundRect(ctx, cx + 20, cardY, cw - 40, cardH, 18, '#F8FAFC');
    strokeRoundRect(ctx, cx + 21, cardY + 1, cw - 42, cardH - 2, 17, '#CBD5E1', 1.5);

    drawSprite(ctx, atlasImg, manifest, `items.${state.chosenFactType}`, cx + cw / 2 - 36, cardY + 14, 72, 72);

    // Badge
    const badgeW = 78;
    fillRoundRect(ctx, cx + cw - 30 - badgeW, cardY + 14, badgeW, 22, 11, state.chosenFactWasNew ? '#EF4444' : '#22C55E');
    ctx.save();
    ctx.font = font(10, 900);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.chosenFactWasNew ? tr.factBadgeNew : tr.factBadgeSeen, cx + cw - 30 - badgeW / 2, cardY + 25.5);
    ctx.restore();

    if (fact) {
      ctx.save();
      ctx.font = font(17, 900);
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(prefs.lang === 'zh' ? fact.nameZh : fact.nameEn, cx + cw / 2, cardY + 102);
      ctx.restore();

      drawWrappedText(ctx, prefs.lang === 'zh' ? fact.zh : fact.en, cx + cw / 2, cardY + 122, cw - 72, 20, {
        size: 13.5,
        weight: 600,
        color: '#334155',
        align: 'center',
        maxLines: 5
      });
    }

    const contY = cy + ch - 60;
    drawBevelButton(ctx, cx + 24, contY, cw - 48, 44, 14, {
      bgTop: '#4ADE80',
      bgBot: '#22C55E',
      lip: '#15803D',
      lipHeight: 4
    });
    ctx.save();
    ctx.font = font(15, 900);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tr.funfactContinue, cx + cw / 2, contY + 20);
    ctx.restore();
    hits.add(cx + 24, contY, cw - 48, 44, () => engine.openLevelCompleteModal());
  }
}

/* ==================== 6. VICTORY MODAL (WITH REWARDED AD 2× GEMS) ==================== */
function drawWinModal(ctx, w, h, engine, hits, atlasImg, manifest) {
  const tr = engine.t();
  const { prefs, state } = engine;
  const info = state.pendingWinInfo || { stars: 3, tier: 'gold', speedGems: 30, comboBonus: 0, bossBonus: 0, totalEarned: 30, is2x: false, adDoubled: false, winOpenTime: 0 };
  const adsSupported = !!(engine.isRewardedAdSupported && engine.isRewardedAdSupported());

  const { cx, cy, cw, ch } = drawModalFrame(ctx, w, h, hits, {
    cardW: 356,
    cardH: adsSupported ? 472 : 422,
    title: '',
    dismissible: false,
    atlasImg,
    manifest
  });

  const elapsed = Math.max(0, Date.now() - (info.winOpenTime || 0));

  // 3 Animated Stars at top
  const starPositions = [
    { x: cx + cw / 2 - 66, y: cy + 28, sz: 46, idx: 0 },
    { x: cx + cw / 2 - 28, y: cy + 14, sz: 56, idx: 1 },
    { x: cx + cw / 2 + 20, y: cy + 28, sz: 46, idx: 2 }
  ];
  starPositions.forEach((sp) => {
    const filled = sp.idx < info.stars;
    const popT = Math.max(0, Math.min(1, (elapsed - sp.idx * 170) / 260));
    const scale = filled ? (popT < 1 ? 0.5 + Math.sin(popT * Math.PI * 0.75) * 0.65 : 1) : 1;
    ctx.save();
    ctx.translate(sp.x + sp.sz / 2, sp.y + sp.sz / 2);
    ctx.scale(scale, scale);
    drawSprite(ctx, atlasImg, manifest, filled ? 'ui.starFilled' : 'ui.starEmpty', -sp.sz / 2, -sp.sz / 2, sp.sz, sp.sz);
    ctx.restore();
  });

  // Title + Level Tag
  ctx.save();
  ctx.font = font(22, 900);
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.isDaily ? tr.winDailyTitle : tr.winTitle, cx + cw / 2, cy + 94);

  ctx.font = font(12.5, 800);
  ctx.fillStyle = '#64748B';
  const lvlTag = state.isDaily
    ? tr.winDailyTag(engine.getFormattedTodayLabel())
    : tr.winLevelTag(state.level, state.theme);
  ctx.fillText(lvlTag, cx + cw / 2, cy + 116);
  ctx.restore();

  // Mascot + Crown
  drawSprite(ctx, atlasImg, manifest, 'ui.crown', cx + cw / 2 - 14, cy + 128, 28, 22);
  drawSprite(ctx, atlasImg, manifest, `items.${state.theme.items[0]}`, cx + cw / 2 - 28, cy + 144, 56, 56);

  // Speed Tier Badge
  const tierText = info.tier === 'gold' ? tr.tierGold : info.tier === 'silver' ? tr.tierSilver : tr.tierBronze;
  const tierBg = info.tier === 'gold' ? '#FEF3C7' : info.tier === 'silver' ? '#E2E8F0' : '#FFEDD5';
  const tierFg = info.tier === 'gold' ? '#B45309' : info.tier === 'silver' ? '#475569' : '#C2410C';
  fillRoundRect(ctx, cx + cw / 2 - 78, cy + 206, 156, 24, 12, tierBg);
  ctx.save();
  ctx.font = font(12, 900);
  ctx.fillStyle = tierFg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tierText, cx + cw / 2, cy + 218.5);
  ctx.restore();

  // Gem Reward Card (rolling count-up!)
  const rollProgress = Math.min(1, elapsed / 450);
  const shownEarned = Math.round(info.totalEarned * (info.adDoubled ? 2 : rollProgress));
  fillRoundRect(ctx, cx + 20, cy + 238, cw - 40, 62, 14, '#E0F7FF');
  strokeRoundRect(ctx, cx + 21, cy + 239, cw - 42, 60, 13, '#7DD3FC', 1.5);
  drawSprite(ctx, atlasImg, manifest, 'ui.gem', cx + 32, cy + 252, 32, 32);

  ctx.save();
  ctx.font = font(19, 900);
  ctx.fillStyle = '#0369A1';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(tr.winGemsEarned(shownEarned), cx + 70, cy + 247);

  ctx.font = font(10.5, 700);
  ctx.fillStyle = '#0284C7';
  ctx.fillText(
    tr.winGemsBreakdown(info.speedGems, info.comboBonus, info.bossBonus, prefs.gems, info.is2x),
    cx + 70,
    cy + 272,
    cw - 160
  );
  ctx.restore();

  // Shop quick button inside gem card
  const shopX = cx + cw - 82;
  const shopY = cy + 254;
  drawBevelButton(ctx, shopX, shopY, 54, 30, 9, {
    bgTop: '#FFFFFF',
    bgBot: '#F1F5F9',
    lip: '#93C5FD',
    lipHeight: 2.5
  });
  ctx.save();
  ctx.font = font(11.5, 900);
  ctx.fillStyle = '#0369A1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.shopOpenBtn, shopX + 27, shopY + 14);
  ctx.restore();
  hits.add(shopX, shopY, 54, 30, () => engine.openShopModal('boosters'));

  // 3 Stat Tiles (Moves, Best Combo, Time)
  const statY = cy + 310;
  const sGap = 8;
  const sW = (cw - 40 - sGap * 2) / 3;
  const stats = [
    { label: tr.winMoves, val: String(state.moves) },
    { label: tr.winCombo, val: `×${Math.max(1, state.bestCombo)}` },
    { label: tr.winTime, val: engine.formatTime(state.elapsedSec) }
  ];
  stats.forEach((st, i) => {
    const sx = cx + 20 + i * (sW + sGap);
    fillRoundRect(ctx, sx, statY, sW, 46, 12, '#F8F5EE');
    ctx.save();
    ctx.font = font(10.5, 700);
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(st.label, sx + sW / 2, statY + 7);
    ctx.font = font(15, 900);
    ctx.fillStyle = '#1E293B';
    ctx.fillText(st.val, sx + sW / 2, statY + 23);
    ctx.restore();
  });

  // Rewarded Video Ad: 2x Gems Button (only when platform supports rewarded ads)
  if (adsSupported) {
    const adY = cy + 366;
    drawBevelButton(ctx, cx + 20, adY, cw - 40, 40, 12, info.adDoubled
      ? { bgTop: '#DCFCE7', bgBot: '#BBF7D0', lip: '#86EFAC', lipHeight: 2.5 }
      : { bgTop: '#FDE047', bgBot: '#F59E0B', lip: '#B45309', lipHeight: 3.5 }
    );
    if (!info.adDoubled) {
      drawSprite(ctx, atlasImg, manifest, 'ui.videoAd', cx + cw / 2 - 84, adY + 7, 24, 24);
    }
    ctx.save();
    ctx.font = font(14, 900);
    ctx.fillStyle = info.adDoubled ? '#15803D' : '#78350F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      info.adDoubled ? tr.winDoubledDone : tr.winDoubleAdBtn(info.totalEarned),
      cx + cw / 2 + (info.adDoubled ? 0 : 12),
      adY + 19
    );
    ctx.restore();
    if (!info.adDoubled) {
      hits.add(cx + 20, adY, cw - 40, 40, () => engine.watchAdForDoubleWin());
    }
  }

  // Bottom row: Replay | Next Level
  const botY = cy + ch - 54;
  const repW = 104;
  const nextW = cw - 40 - repW - 10;

  drawBevelButton(ctx, cx + 20, botY, repW, 42, 13, {
    bgTop: '#F1F5F9',
    bgBot: '#E2E8F0',
    lip: '#CBD5E1',
    lipHeight: 3.5
  });
  ctx.save();
  ctx.font = font(14, 900);
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.replay, cx + 20 + repW / 2, botY + 19.5);
  ctx.restore();
  hits.add(cx + 20, botY, repW, 42, () => engine.restartCurrent());

  const nextX = cx + 20 + repW + 10;
  drawBevelButton(ctx, nextX, botY, nextW, 42, 13, {
    bgTop: '#4ADE80',
    bgBot: '#22C55E',
    lip: '#15803D',
    lipHeight: 3.5
  });
  ctx.save();
  ctx.font = font(15, 900);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.isDaily ? tr.backToNormal : tr.nextLevel, nextX + nextW / 2, botY + 19.5);
  ctx.restore();
  hits.add(nextX, botY, nextW, 42, () => engine.goNextAfterWin());
}

/* ==================== 7. STUCK RESCUE MODAL (WITH FREE AD RESCUE) ==================== */
function drawStuckModal(ctx, w, h, engine, hits, atlasImg, manifest) {
  const tr = engine.t();
  const { prefs, state, CONFIG } = engine;

  const { cx, cy, cw, ch } = drawModalFrame(ctx, w, h, hits, {
    cardW: 356,
    cardH: state.dockUnlocked ? 365 : 432,
    title: '',
    dismissible: false,
    atlasImg,
    manifest
  });

  // Mascot & Title
  drawSprite(ctx, atlasImg, manifest, `items.${state.theme.items[0]}`, cx + cw / 2 - 24, cy + 16, 48, 48);
  ctx.save();
  ctx.font = font(20, 900);
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.stuckTitle, cx + cw / 2, cy + 78);
  ctx.font = font(12, 600);
  ctx.fillStyle = '#64748B';
  ctx.fillText(tr.stuckSub, cx + cw / 2, cy + 98);
  ctx.restore();

  // Wallet badge top-right
  fillRoundRect(ctx, cx + cw - 86, cy + 14, 70, 24, 12, '#E0F7FF');
  drawSprite(ctx, atlasImg, manifest, 'ui.gem', cx + cw - 80, cy + 18, 16, 16);
  ctx.save();
  ctx.font = font(12, 900);
  ctx.fillStyle = '#0369A1';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(prefs.gems), cx + cw - 24, cy + 26.5);
  ctx.restore();

  const adsSupported = !!(engine.isRewardedAdSupported && engine.isRewardedAdSupported());
  const rows = [];
  if (!state.dockUnlocked) {
    const useTicket = prefs.unlocks > 0;
    const useGems = !useTicket && prefs.gems >= CONFIG.PRICE_UNLOCK_1;
    rows.push({
      icon: 'ui.unlock',
      iconBg: '#1F88EE',
      title: tr.stuckUnlockTitle,
      desc: tr.stuckUnlockDesc,
      pill: useTicket
        ? { kind: 'owned', text: tr.stuckPillLeft(prefs.unlocks) }
        : useGems
          ? { kind: 'gem', text: String(CONFIG.PRICE_UNLOCK_1) }
          : adsSupported
            ? { kind: 'ad', text: tr.stuckPillAd }
            : { kind: 'gemLocked', text: String(CONFIG.PRICE_UNLOCK_1) },
      disabled: false,
      onClick: () => engine.unlockThirdSlot(true)
    });
  }

  const totalShuffles = state.freeShufflesLeft + prefs.shuffles;
  rows.push({
    icon: 'ui.shuffle',
    iconBg: '#FFFFFF',
    title: tr.stuckShuffleTitle,
    desc: tr.stuckShuffleDesc,
    pill: state.freeShufflesLeft > 0 && prefs.shuffles === 0
      ? { kind: 'free', text: tr.stuckPillFree }
      : totalShuffles > 0
        ? { kind: 'owned', text: tr.stuckPillLeft(totalShuffles) }
        : adsSupported
          ? { kind: 'ad', text: tr.stuckPillAd }
          : { kind: 'shop', text: tr.shopOpenBtn },
    disabled: false,
    onClick: () => engine.performShuffle(true)
  });

  const totalUndos = state.freeUndosLeft + prefs.undos;
  rows.push({
    icon: 'ui.undo',
    iconBg: '#FFFFFF',
    title: tr.stuckUndoTitle,
    desc: tr.stuckUndoDesc,
    pill: state.freeUndosLeft > 0 && prefs.undos === 0
      ? { kind: 'free', text: tr.stuckPillFree }
      : totalUndos > 0
        ? { kind: 'owned', text: tr.stuckPillLeft(totalUndos) }
        : adsSupported
          ? { kind: 'ad', text: tr.stuckPillAd }
          : { kind: 'shop', text: tr.shopOpenBtn },
    disabled: state.history.length === 0,
    onClick: () => engine.performUndo(true)
  });

  let y = cy + 116;
  rows.forEach((row) => {
    const rh = 60;
    drawBevelButton(ctx, cx + 18, y, cw - 36, rh, 14, {
      bgTop: '#FFFFFF',
      bgBot: '#F8F5EE',
      lip: '#E2DDD0',
      lipHeight: 3,
      border: '#E5DEC9',
      disabled: row.disabled
    });

    fillRoundRect(ctx, cx + 28, y + 10, 38, 38, 10, row.iconBg);
    drawSprite(ctx, atlasImg, manifest, row.icon, cx + 31, y + 13, 32, 32, row.disabled ? 0.5 : 1);

    ctx.save();
    ctx.font = font(13.5, 900);
    ctx.fillStyle = row.disabled ? '#94A3B8' : '#1E293B';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(row.title, cx + 74, y + 11, cw - 180);
    ctx.font = font(10.5, 600);
    ctx.fillStyle = '#64748B';
    ctx.fillText(row.desc, cx + 74, y + 32, cw - 180);
    ctx.restore();

    // Right status pill
    const pw = 80;
    const px = cx + cw - 28 - pw;
    const py = y + 15;
    if (row.pill.kind === 'free') {
      fillRoundRect(ctx, px, py, pw, 28, 10, '#DCFCE7');
      ctx.save();
      ctx.font = font(11.5, 900);
      ctx.fillStyle = '#15803D';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.pill.text, px + pw / 2, py + 14.5);
      ctx.restore();
    } else if (row.pill.kind === 'owned') {
      fillRoundRect(ctx, px, py, pw, 28, 10, '#E0F2FE');
      ctx.save();
      ctx.font = font(11.5, 900);
      ctx.fillStyle = '#0369A1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.pill.text, px + pw / 2, py + 14.5);
      ctx.restore();
    } else if (row.pill.kind === 'gem' || row.pill.kind === 'gemLocked') {
      fillRoundRect(ctx, px, py, pw, 28, 10, row.pill.kind === 'gem' ? '#0284C7' : '#94A3B8');
      drawSprite(ctx, atlasImg, manifest, 'ui.gem', px + 14, py + 6, 16, 16);
      ctx.save();
      ctx.font = font(12, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.pill.text, px + 34, py + 14.5);
      ctx.restore();
    } else if (row.pill.kind === 'shop') {
      fillRoundRect(ctx, px, py, pw, 28, 10, '#E0F2FE');
      ctx.save();
      ctx.font = font(11.5, 900);
      ctx.fillStyle = '#0369A1';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.pill.text, px + pw / 2, py + 14.5);
      ctx.restore();
    } else if (row.pill.kind === 'ad') {
      fillRoundRect(ctx, px, py, pw, 28, 10, '#F59E0B');
      drawSprite(ctx, atlasImg, manifest, 'ui.videoAd', px + 6, py + 5, 18, 18);
      ctx.save();
      ctx.font = font(11, 900);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.pill.text, px + 26, py + 14.5, pw - 30);
      ctx.restore();
    }

    if (!row.disabled) {
      hits.add(cx + 18, y, cw - 36, rh, row.onClick);
    }
    y += rh + 10;
  });

  // Restart Level button
  const rbY = cy + ch - 54;
  drawBevelButton(ctx, cx + 18, rbY, cw - 36, 40, 12, {
    bgTop: '#F1F5F9',
    bgBot: '#E2E8F0',
    lip: '#CBD5E1',
    lipHeight: 3
  });
  ctx.save();
  ctx.font = font(13.5, 900);
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr.restartLevel, cx + cw / 2, rbY + 19);
  ctx.restore();
  hits.add(cx + 18, rbY, cw - 36, 40, () => engine.restartCurrent());
}

function drawActiveModal(ctx, w, h, engine, hits, atlasImg, manifest, palette, nowSec, scrollState) {
  const modal = engine.state.modal;
  if (!modal) return;
  if (modal === 'settings') drawSettingsModal(ctx, w, h, engine, hits, atlasImg, manifest, palette);
  else if (modal === 'shop') drawShopModal(ctx, w, h, engine, hits, atlasImg, manifest, palette, scrollState);
  else if (modal === 'encyclopedia') drawEncyclopediaModal(ctx, w, h, engine, hits, atlasImg, manifest, palette);
  else if (modal === 'daily') drawDailyModal(ctx, w, h, engine, hits, atlasImg, manifest, nowSec);
  else if (modal === 'funfact') drawFunFactModal(ctx, w, h, engine, hits, atlasImg, manifest, nowSec);
  else if (modal === 'win') drawWinModal(ctx, w, h, engine, hits, atlasImg, manifest);
  else if (modal === 'stuck') drawStuckModal(ctx, w, h, engine, hits, atlasImg, manifest);
}

module.exports = {
  drawActiveModal
};

  }, {"./draw-utils":"./renderer/draw-utils.js"}]
});
