'use strict';
/* The close moments of the story, staged with the game's own sprites on a small canvas
   (128 x 72) that is then enlarged three times, so every pixel matches the ones walked about in. */
(function () {
  const VW = 128, VH = 72;
  const view = G.canvas(VW, VH), v = view.getContext('2d'), full = G.canvas(G.W, G.H);
  const px = (x, y, w, h, col) => { v.fillStyle = col; v.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const calm = () => G.settings.reduceMotion;
  const since = (o, key) => performance.now() - (o[key + 'At'] || 0);
  const ease = x => { x = G.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const OUT = '#120b20';

  /* feet at (x, foot); o: rot, blink, talk, alpha, tint */
  const tmp = G.canvas(18, 26), tc = tmp.getContext('2d');
  function put(who, dir, pose, x, foot, o = {}) {
    let spr = G.sprite(who, dir, pose, !!o.blink, !!o.talk);
    if (o.tint) { tc.clearRect(0, 0, 18, 26); tc.drawImage(spr, 0, 0); tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = o.tint; tc.fillRect(0, 0, 18, 26); tc.globalCompositeOperation = 'source-over'; spr = tmp; }
    v.save(); v.globalAlpha = o.alpha == null ? 1 : o.alpha;
    if (o.rot) { v.translate(Math.round(x), Math.round(foot - 13)); v.rotate(o.rot); v.drawImage(spr, -9, -13); }
    else v.drawImage(spr, Math.round(x) - 9, Math.round(foot) - 25);
    v.restore();
  }
  const shadow = (x, y, w) => { px(x - w / 2, y - 1, w, 2, 'rgba(8,4,18,0.45)'); px(x - w / 2 + 2, y - 2, w - 4, 4, 'rgba(8,4,18,0.25)'); };
  function lamp(x, y, r, rgb, a) { const g = v.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); v.fillStyle = g; v.fillRect(x - r, y - r, r * 2, r * 2); }
  function present(ctx) { ctx.imageSmoothingEnabled = false; ctx.drawImage(view, 0, 0, VW * 3, VH * 3); G.vignette(ctx); }
  function room(key, camX, camY, t, tint) { // the real room, exactly as it looks in play
    G.drawWorld(full.getContext('2d'), { room: G.rooms[key], camX, camY, time: t, flash: 0, tint, actors: [] });
    v.drawImage(full, 0, 0, VW, VH, 0, 0, VW, VH);
  }
  const bottle = (x, y) => { px(x - 1, y - 4, 4, 5, OUT); px(x, y - 3, 2, 3, '#b03a50'); px(x, y - 4, 2, 1, '#e8d8ee'); };

  /* ---------- the telephone call, seen from Arthur's end ---------- */
  G.scenes.studycall = function (ctx, t, o = {}) {
    room('study', 112, 92, t, 'rgba(30,14,60,0.2)');
    lamp(78, 14, 60, '240,166,140', 0.22);
    const x = 46, foot = 46;
    /* his chair */
    shadow(x, foot + 1, 24);
    px(x - 11, foot - 24, 8, 23, OUT); px(x - 10, foot - 23, 6, 21, '#5a3050'); px(x - 9, foot - 7, 17, 5, OUT); px(x - 8, foot - 6, 15, 3, '#6e3c60'); px(x - 9, foot - 2, 3, 3, OUT); px(x + 4, foot - 2, 3, 3, OUT);
    /* picked up 700 ms after he is told to, put down the same way */
    const lifting = since(o, 'pick'), held = o.pick ? lifting > 700 : !!o.pickAt && lifting < 500, reaching = o.pickAt && !held && lifting < 700;
    put('arthur', 'right', held ? 'phone' : reaching ? 'reach' : 'sit', x, held || reaching ? foot - 2 : foot, { blink: t % 4.2 < 0.12, talk: held && G.ui.speaking === 'arthur' && Math.floor(t * 8) % 2 === 0 });
    /* a small table at his elbow with the instrument on it */
    const sh = o.ringing ? Math.round(Math.sin(t * 40)) : 0, bx = 66 + sh;
    px(58, 36, 22, 3, OUT); px(59, 36, 20, 2, '#8a5a52'); px(61, 39, 2, 9, '#4a2a38'); px(75, 39, 2, 9, '#4a2a38');
    px(bx - 6, 30, 13, 6, OUT); px(bx - 5, 31, 11, 4, '#4a3a68'); px(bx - 5, 31, 11, 1, '#a892d0'); px(bx - 1, 33, 3, 2, '#e8d8ee');
    if (!held) { px(bx - 7, 26, 15, 3, OUT); px(bx - 7, 28, 4, 3, OUT); px(bx + 4, 28, 4, 3, OUT); px(bx - 6, 27, 13, 1, '#a892d0'); }
    else { v.strokeStyle = OUT; v.lineWidth = 1; v.beginPath(); v.moveTo(x + 4, 32); v.quadraticCurveTo(x + 8, 48, bx - 5, 34); v.stroke(); }
    if (o.ringing) for (let i = 0; i < 3; i++) { const r = Math.floor(t * 9 + i) % 3; px(bx - 10 - r, 24 + i * 4, 2, 1, '#f4e4ee'); px(bx + 10 + r, 24 + i * 4, 2, 1, '#f4e4ee'); }
    present(ctx);
  };

  /* ---------- his heart ---------- 0 standing, 1 hand to chest, 2 knees, 3 going over, 4 on the floor */
  G.scenes.collapse = function (ctx, t, o) {
    const n = o.step || 0, ms = since(o, 'step');
    const beat = n && n < 4 && !calm() ? Math.pow(Math.max(0, Math.sin(t * (n > 2 ? 4 : 7))), 8) : 0;
    room('study', 132, 108, t, 'rgba(30,14,60,0.2)');
    lamp(70, 20, 70, '240,166,140', 0.24);
    const foot = 47;
    let x = 54;
    if (n < 4) shadow(x, foot + 1, 16);
    if (n === 0) put('arthur', 'right', 'stand', x, foot, { blink: t % 4.2 < 0.12, talk: G.ui.speaking === 'arthur' && Math.floor(t * 8) % 2 === 0 });
    else if (n === 1) put('arthur', 'right', 'clutch', x + (calm() ? 0 : Math.round(Math.sin(t * 30) * 0.6)) - (ms < 250 ? 2 : 0), foot);
    else if (n === 2) put('arthur', 'right', ms < 350 ? 'clutch' : 'knees', x, foot + (ms > 350 && ms < 470 ? 1 : 0));
    else if (n === 3) { const k = ease(ms / 700); if (k < 0.5) put('arthur', 'right', 'knees', x - 2 * k, foot, { rot: -k * 0.7 }); else { shadow(x - 6, foot + 1, 24); put('arthur', 'right', 'clutch', x - 4 - 4 * k, foot + 5, { rot: -0.4 - k * 0.75 }); } }
    else { const k = ease(ms / 900); shadow(x - 8, foot + 2, 28); put('arthur', 'down', 'hold', x - 8, foot + 5, { rot: -Math.PI / 2, blink: k > 0.7 }); }
    if (n >= 3) { px(x - 18, foot + 3, 7, 1, '#7d5c48'); px(x - 19, foot + 2, 2, 2, '#a07a5c'); } // his stick
    /* she runs to him */
    const cm = since(o, 'came'), goal = n === 4 ? 64 : 70;
    const vx = !o.came ? 98 : G.lerp(98, goal, ease(cm / 700));
    const arrived = o.came && cm > 700;
    shadow(vx, foot + 2, 14);
    put('victoria_free', 'left', arrived ? 'kneel' : o.came ? (Math.floor(cm / 120) % 2 ? 'a' : 'b') : n ? 'reach' : 'stand', vx, foot + 1);
    if (arrived && n < 4) bottle(vx - 10, 37);
    if (n < 2) bottle(72, 14); // the spray, on the desk behind him
    present(ctx);
    if (beat > 0.05) { const g = ctx.createRadialGradient(G.W / 2, G.H / 2, 50, G.W / 2, G.H / 2, 220); g.addColorStop(0, 'rgba(120,10,50,0)'); g.addColorStop(1, 'rgba(120,10,50,' + (beat * 0.55).toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H); }
  };

  /* ---------- the landing rail, seen from the side ---------- */
  function rail(x1, x2, floor, lean) { // handrail and balusters; `lean` tips it outward about its foot
    for (let x = x1; x <= x2; x += 5) { v.strokeStyle = '#8a5e50'; v.lineWidth = 2; v.beginPath(); v.moveTo(x + 1, floor); v.lineTo(x + 1 - lean, floor - 12); v.stroke(); }
    px(x1 - 1 - lean, floor - 14, x2 - x1 + 5, 3, OUT); px(x1 - lean, floor - 13, x2 - x1 + 3, 1, '#c0907a');
  }
  G.scenes.stairfall = function (ctx, t, o) {
    const n = o.step || 0, ms = since(o, 'step'), k = ease(ms / 900);
    const floor = 42, edge = 46;
    px(0, 0, VW, VH, '#0c0819');
    for (let x = 4; x < VW; x += 12) px(x, 0, 5, VH, '#140e28');
    for (let i = 0; i < 6; i++) { px(2 + i * 6, 70 - i * 7, 14, 2, '#2c1e3a'); px(2 + i * 6, 72 - i * 7, 14, 3, '#1a1128'); } // flights going down
    lamp(108, 18, 52, '255,190,140', 0.4 + (calm() ? 0 : Math.sin(t * 11) * 0.02));
    px(108, 18, 2, 12, '#8a6a5c'); px(106, 30, 6, 1, '#8a6a5c'); px(108, 14, 2, 4, '#e8d8c8'); px(108, 11, 2, 3, '#ffd9a0');
    px(edge, floor, VW - edge, 3, '#8a6068'); px(edge, floor, VW - edge, 1, '#b08890'); px(edge, floor + 3, VW - edge, 4, '#3a2438'); for (let x = edge + 14; x < VW; x += 22) px(x, floor + 7, 3, 30, '#24182e');
    rail(62, 122, floor - 2, 0); // the far side of the landing
    const fall = n === 3 ? Math.max(0, ms - 350) / 1000 : 0;
    /* James: backs off, meets the rail, it gives, and over he goes */
    if (n === 0) { shadow(64, floor + 1, 14); put('james', 'right', 'stand', 64, floor, { talk: G.ui.speaking === 'james' && Math.floor(t * 8) % 2 === 0 }); }
    else if (n === 1) { const x = G.lerp(64, edge + 6, k); shadow(x, floor + 1, 14); put('james', 'right', k < 0.95 ? (Math.floor(ms / 170) % 2 ? 'a' : 'b') : 'stand', x, floor); }
    else if (n === 2) put('james', 'right', 'flail', edge + 6 - k * 3, floor, { rot: -k * 0.28 });
    else if (fall < 1.6) put('james', 'right', 'flail', edge + 3 - ease(ms / 800) * 14 - fall * 8, floor + fall * fall * 42, { rot: -0.28 - Math.min(2.6, ease(ms / 500) * 0.8 + fall * 1.8), alpha: 1 - G.clamp(fall - 0.8, 0, 1) });
    /* the rail at the edge takes his weight, then does not */
    if (n < 3) {
      const lean = n === 2 ? k * 4 : n === 1 ? k * 1 : 0;
      px(edge - 1 - lean, floor - 14, 4, 14, OUT); px(edge - lean, floor - 13, 2, 13, '#c0907a');
      if (n === 2) for (let i = 0; i < 4; i++) px(edge - 4 - lean + G.hash(i, 5) * 8, floor - 8 + G.hash(i, 6) * 8 + Math.sin(t * 30 + i), 2, 1, '#ffe4c8');
    } else {
      px(edge - 1, floor - 4, 4, 4, OUT); px(edge, floor - 4, 2, 4, '#c0907a');
      /* the handrail drops away in one piece, and two balusters after it */
      const s = ms / 1000; [[0, -12, 14, 5], [6, -5, 7, 13], [1, -2, 6, 22]].forEach(([dx, dy, len, speed], i) => { const x = edge - 4 - dx - s * speed, y = floor + dy + s * s * (20 + i * 9); if (y < VH) { v.save(); v.translate(x, y); v.rotate((i ? 1.4 : 0) - s * (0.9 + i)); px(-len / 2, -1, len, 2, '#8a5e50'); v.restore(); } });
    }
    /* Daniel, who only says things */
    const dx = n === 0 ? 100 : n === 1 ? G.lerp(100, 82, k) : n === 2 ? 82 : G.lerp(82, 56, ease(ms / 450));
    shadow(dx, floor + 1, 14);
    put('daniel', 'left', n === 3 ? (ms < 450 ? (Math.floor(ms / 110) % 2 ? 'a' : 'b') : 'reach') : n === 1 && k < 0.95 ? (Math.floor(ms / 170) % 2 ? 'a' : 'b') : 'stand', dx, floor, { talk: G.ui.speaking === 'daniel' && Math.floor(t * 8) % 2 === 0 });
    present(ctx);
  };

  /* ---------- the archive, burning ---------- */
  function flames(x, w, base, h, t, seed) {
    for (const [col, s] of [['#8a2438', 1], ['#d8502c', 0.74], ['#f49a3c', 0.5], ['#ffe08a', 0.25]])
      for (let i = 0; i < w; i += 2) { const f = calm() ? 0.75 : 0.62 + 0.38 * Math.sin(t * 9 + i * 0.9 + seed) * Math.sin(t * 5.3 + i * 0.35); const hh = h * s * f * (0.55 + 0.45 * G.hash(i, seed)); px(x + i, base - hh, 2, hh, col); }
  }
  G.scenes.firedoor = function (ctx, t, o) {
    const goal = o.open || 0, k = ease(since(o, 'open') / (goal ? 1400 : 420)), open = goal ? k : o.openAt ? 1 - k : 0;
    for (let y = 0, r = 0; y < VH; y += 6, r++) for (let x = -(r % 2) * 7; x < VW; x += 14) { px(x, y, 13, 5, G.hash(x, y) > 0.55 ? '#2a1e40' : '#241a38'); px(x, y, 13, 1, '#352a50'); }
    px(0, 52, VW, VH - 52, '#1e1424'); px(0, 52, VW, 1, '#4a3244');
    px(40, 6, 48, 47, OUT); px(41, 7, 46, 45, '#6a4a58'); px(44, 10, 40, 42, '#2a0e18');
    v.save(); v.beginPath(); v.rect(44, 10, 40, 42); v.clip();
    lamp(64, 40, 44, '255,120,50', 0.75);
    flames(44, 40, 46, 34, t, 3);
    put('daniel', 'down', 'hold', 72, 56, { rot: Math.PI / 2, blink: true, tint: 'rgba(60,10,20,0.28)' });
    const tug = calm() ? 0 : Math.round(Math.sin(t * 2.6));
    put('margaret', 'right', 'kneel', 55 + tug, 48, { tint: 'rgba(70,14,22,0.3)' });
    flames(44, 40, 54, 7, t, 11);
    for (let i = 0; i < 18; i++) { const y = 52 - ((t * (6 + G.hash(i, 2) * 10) + G.hash(i, 3) * 44) % 42); px(45 + G.hash(i, 1) * 38 + Math.sin(t * 2 + i), y, 1, 1, '#ffd080'); }
    v.restore();
    /* the door, on its right-hand hinge */
    const w = Math.round(40 * (1 - open * 0.9));
    px(84 - w, 10, w, 42, '#4a2e42'); px(84 - w, 10, 1, 42, open > 0.02 ? '#ff9a50' : '#6a4658');
    if (w > 16) for (const y of [14, 33]) { px(84 - w + 4, y, w - 8, 15, '#35202f'); px(84 - w + 4, y, w - 8, 1, '#6a4658'); }
    if (w > 12) { px(84 - w + 2, 30, 3, 3, '#c49a78'); }
    if (open < 0.05) { const f = calm() ? 0.7 : 0.6 + 0.25 * Math.sin(t * 8); px(44, 51, 40, 1, 'rgba(255,160,70,' + f.toFixed(2) + ')'); lamp(64, 54, 26, '255,130,50', 0.4); }
    else lamp(64, 36, 62, '255,110,40', 0.28 * open);
    present(ctx);
  };

  /* ---------- the end of the pier ---------- step: 0 holding her bag, 1 swinging it back, 2 the throw */
  function holdall(x, y) {
    px(x - 6, y - 4, 13, 9, OUT); px(x - 5, y - 3, 11, 7, '#56684e'); px(x - 5, y - 3, 11, 1, '#80906e'); px(x - 1, y - 3, 2, 3, '#c49a78');
    px(x - 4, y - 5, 3, 2, '#8a86a0'); px(x + 1, y - 5, 4, 2, '#8a86a0');
  }
  G.scenes.pierfall = function (ctx, t, o) {
    const n = o.step || 0, ms = since(o, 'step'), k = ease(ms / 700);
    const floor = 40, edge = 74, water = 47;
    [['#1b1a44', 0, 8], ['#3b3270', 8, 7], ['#7a5688', 15, 6], ['#c88a98', 21, 4], ['#eab8a8', 25, 3]].forEach(([c, y, h]) => px(0, y, VW, h, c));
    for (let x = 0; x < VW + 4; x += 4) { const h = 3 + Math.round(G.hash(x, 5) * 7); for (let i = 0; i < h; i++) px(x - (i >> 2) - 0, 29 - h + i, 1 + (i >> 1), 1, '#2a2450'); }
    px(0, 28, VW, 8, '#54487c'); px(0, 36, VW, VH - 36, '#2a2c5c'); px(0, 58, VW, VH - 58, '#171a3e');
    for (let i = 0; i < 34; i++) { const y = 29 + G.hash(i, 2) * 40; if (Math.sin(t * 1.1 + i * 2.3) > 0.1) px(G.hash(i, 1) * VW + Math.sin(t * 0.4 + i) * 2, y, 2 + G.hash(i, 3) * 5, 1, y < 40 ? 'rgba(244,196,184,0.5)' : 'rgba(176,164,224,0.3)'); }
    let ex = 58, ey = floor, spin = 0, pose = 'hold';
    if (n === 1) { ex = G.lerp(58, 66, k); pose = k < 0.9 ? (Math.floor(ms / 180) % 2 ? 'a' : 'b') : 'hold'; }
    if (n === 2) { const f = Math.max(0, ms - 550) / 1000; pose = ms < 300 ? 'hold' : ms < 650 ? 'reach' : 'flail'; ex = 66 + ease(ms / 900) * 20; ey = floor + f * f * 40; spin = Math.min(1.7, Math.max(0, ms - 300) / 650); }
    let bx, by;
    if (n < 2) { bx = ex + 6; by = ey - 5 + (n === 1 ? Math.sin(Math.min(1, ms / 700) * Math.PI) : 0); }
    else { const f = ms / 1000; bx = 72 + f * 18; by = 34 + Math.max(0, f - 0.25) ** 2 * 46 - Math.min(1, f * 3) * 5; }
    if (n < 2 || ms < 1250) {
      v.save(); v.beginPath(); v.rect(0, 0, VW, n === 2 && ex > edge - 4 ? water : VH); v.clip();
      put('eleanor', 'right', pose, ex, ey, { rot: spin || 0 });
      if (n === 2) { v.strokeStyle = '#c8b478'; v.lineWidth = 1; v.beginPath(); v.moveTo(ex + 6, ey - 9); v.lineTo(bx, by - 3); v.stroke(); }
      else { px(ex + 5, ey - 11, 2, 4, '#c8b478'); }
      if (by < water) holdall(bx, by);
      v.restore();
    }
    px(0, floor, edge, 4, '#6a4a58'); for (let x = 0; x < edge; x += 7) px(x, floor, 1, 4, '#20142a'); px(0, floor, edge, 1, '#a07a84'); px(0, floor + 4, edge, 2, '#20142a'); for (let x = 8; x < edge; x += 18) { px(x, floor + 6, 3, 14, '#24162e'); }
    const vx = n === 2 ? 26 + ease((ms - 300) / 900) * 34 : 26;
    put('victoria_free', 'right', n === 2 && ms > 300 ? (ms < 1200 ? (Math.floor(ms / 120) % 2 ? 'a' : 'b') : 'kneel') : 'stand', vx, floor, { talk: G.ui.speaking === 'victoria' && Math.floor(t * 8) % 2 === 0 });
    if (n === 2 && ms > 800) {
      const s = (ms - 800) / 1000;
      if (s < 0.9) for (let i = 0; i < 20; i++) { const sx = (G.hash(i, 7) - 0.5) * 34, sy = 22 + G.hash(i, 8) * 34; const y = water - sy * s + 56 * s * s; if (y < water) px(90 + sx * s, y, 1, 2, '#e8e0fa'); }
      for (let i = 0; i < 3; i++) { const r = (s * 9 + i * 8) % 24; v.strokeStyle = 'rgba(232,220,248,' + (0.6 * Math.max(0, 1 - r / 24) * Math.max(0.15, 1 - s / 5)).toFixed(2) + ')'; v.lineWidth = 1; v.beginPath(); v.ellipse(90, water + 2, 3 + r, 1 + r * 0.18, 0, 0, 7); v.stroke(); }
      for (let i = 0; i < 6; i++) { const u = (s * 0.8 + G.hash(i, 9)) % 1; if (s > 0.5 && s < 4.5) px(86 + G.hash(i, 10) * 8, water + 6 - u * 5, 1, 1, 'rgba(220,210,248,0.8)'); }
    }
    present(ctx);
  };
})();
