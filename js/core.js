'use strict';
/* Core namespace, configuration, game state, saving, input. */
const G = { W: 384, H: 216, T: 16 };
window.G = G;

G.cfg = (function () {
  const d = {
    title: 'THE PLACE BETWEEN', subtitle: '', creatorCredit: '', introText: '',
    letter: { title: '', paragraphs: [], signature: '', typingSpeed: 28, paragraphSpacing: 1 },
    chapters: [], narrationEnabled: true, dialogueSpeed: 45, movementSpeed: 62, transitionDuration: 700,
    musicVolume: 0.6, sfxVolume: 0.7, ambientVolume: 0.6,
    screenEffects: { rain: true, fog: true, particles: true, vignette: true, screenShake: true },
    accessibility: { textScale: 1, highContrastText: false, reduceMotion: false, showInteractMarkers: true, hintsAvailable: true }
  };
  const u = window.GAME_CONFIG || {};
  const out = Object.assign({}, d, u);
  for (const k of ['letter', 'screenEffects', 'accessibility']) out[k] = Object.assign({}, d[k], u[k] || {});
  return out;
})();

G.store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } }
};

/* Player-adjustable settings start from config.js and are remembered. */
G.settings = (function () {
  const c = G.cfg;
  const base = {
    music: c.musicVolume, sfx: c.sfxVolume, ambient: c.ambientVolume, textSpeed: c.dialogueSpeed,
    textScale: c.accessibility.textScale, reduceMotion: c.accessibility.reduceMotion,
    contrast: c.accessibility.highContrastText
  };
  // Saved choices are dropped whenever config.js changes, so edits always take effect.
  const stamp = JSON.stringify(base);
  const s = G.store.get('tpb.settings');
  return s && s.stamp === stamp ? Object.assign(base, s.v, { stamp }) : Object.assign(base, { stamp });
})();
G.saveSettings = () => {
  const v = Object.assign({}, G.settings); delete v.stamp;
  G.store.set('tpb.settings', { stamp: G.settings.stamp, v });
};

G.newState = () => ({ chapter: 1, room: 'desk', x: 0, y: 0, dir: 'down', flags: {}, evidence: [], statements: [], time: 0 });
G.state = G.newState();
G.flag = k => !!G.state.flags[k];
G.set = (k, v = true) => { G.state.flags[k] = v; if (G.ui) G.ui.refreshObjective(); };

G.save = (slot = 'auto') => {
  if (!G.player) return false;
  const s = G.state;
  s.x = Math.round(G.player.x); s.y = Math.round(G.player.y); s.dir = G.player.dir;
  return G.store.set('tpb.save.' + slot, s);
};
G.loadData = () => {
  const a = G.store.get('tpb.save.auto'), m = G.store.get('tpb.save.manual');
  return { auto: a, manual: m };
};

/* ---------- small helpers ---------- */
G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
G.lerp = (a, b, t) => a + (b - a) * t;
G.wait = ms => new Promise(r => setTimeout(r, ms * (G.fast ? 0.05 : 1)));
G.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; };
/* Deterministic noise: detail is varied but identical on every visit. */
G.hash = (x, y = 0) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ---------- input ---------- */
G.input = { held: new Set(), handlers: [] };
(function () {
  const map = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyE: 'act', Space: 'act', Enter: 'act', Escape: 'esc', KeyJ: 'journal', KeyH: 'hint', KeyM: 'map' };
  window.addEventListener('keydown', ev => {
    const k = map[ev.code] || (/^Digit[1-9]$/.test(ev.code) ? 'n' + ev.code.slice(5) : null);
    if (!k) return;
    if (ev.target && ev.target.tagName === 'INPUT' && k !== 'esc') return;
    ev.preventDefault();
    if (G.audio) G.audio.unlock();
    G.input.held.add(k);
    if (ev.repeat && (k === 'act' || k === 'esc' || k === 'journal' || k === 'map')) return;
    const top = G.input.handlers[G.input.handlers.length - 1];
    if (top) top(k); else if (G.onKey) G.onKey(k);
  });
  window.addEventListener('keyup', ev => { const k = map[ev.code]; if (k) G.input.held.delete(k); });
  window.addEventListener('blur', () => G.input.held.clear());
})();
G.pushKeys = fn => { G.input.handlers.push(fn); return () => { const i = G.input.handlers.indexOf(fn); if (i >= 0) G.input.handlers.splice(i, 1); }; };
