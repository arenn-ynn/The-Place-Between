'use strict';
/* Illustrated cinematic scenes added on top of G.scenes: the telephone call, Arthur's recognition,
   the lake at dawn and the two-shot ending. Built from the game's own sprites and palette. */
(function () {
  const W = G.W, H = G.H;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t <= 0) continue; const w = rx * Math.sqrt(t); c.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1); } };
  const calm = () => G.settings.reduceMotion;

  /* dithered vertical gradient through a list of [y, colour] stops */
  function sky(c, stops, w, h, ox = 0, oy = 0) {
    for (let y = 0; y < h; y += 2) {
      let k = 0; while (k < stops.length - 2 && y >= stops[k + 1][0]) k++;
      const f = G.clamp((y - stops[k][0]) / (stops[k + 1][0] - stops[k][0]), 0, 1);
      px(c, ox, oy + y, w, 2, stops[k][1]);
      c.fillStyle = stops[k + 1][1];
      for (let x = 0; x < w; x += 2) if (f > ((((x >> 1) & 1) * 2 + ((y >> 1) & 1) * 3) % 4) / 4 + 0.125) c.fillRect(ox + x, oy + y, 2, 2);
    }
  }
  function glow(c, x, y, r, rgb, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + a * 0.4 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function mist(c, y, h, t, speed, a) {
    for (let i = 0; i < 26; i++) {
      const x = ((G.hash(i, 41) * (W + 160) + t * speed * (0.6 + G.hash(i, 42))) % (W + 160)) - 80;
      ell(c, x, y + G.hash(i, 43) * h, 22 + G.hash(i, 44) * 40, 3 + G.hash(i, 45) * 4, 'rgba(190,168,226,' + (a * (0.5 + G.hash(i, 46))).toFixed(3) + ')');
    }
  }
  function sprite(c, who, dir, pose, x, footY, s) {
    const spr = G.sprite(who, dir, pose);
    c.drawImage(spr, Math.round(x - 9 * s), Math.round(footY - 24 * s), 18 * s, 26 * s);
  }
  function pine(c, x, base, h, col, t, seed) {
    for (let i = 0; i < h; i++) {
      const u = i / h, sway = calm() ? 0 : Math.sin(t * 0.8 + seed + u) * (1 - u) * 2.2;
      const w = 2 + u * h * 0.42 * (0.72 + 0.28 * ((i % 9) / 9));
      px(c, x - w / 2 + sway, base - h + i, w, 1, col);
    }
  }

  /* ---------- a face, close, by lamplight ---------- */
  G.scenes.closeup = function (ctx, t, o) {
    px(ctx, 0, 0, W, H, '#0d0819');
    for (let x = 8; x < W; x += 16) px(ctx, x, 0, 6, H, '#120b22');
    const left = o.who === 'arthur';
    glow(ctx, left ? 70 : W - 70, 70, 190, '240,166,140', 0.34 + (calm() ? 0 : Math.sin(t * 7) * 0.006));
    const push = o.since ? G.clamp((performance.now() - o.since) / 14000, 0, 1) : 0;
    const s = 2.75 + push * 0.3, w = 48 * s, h = 56 * s, x = Math.round(W / 2 - w / 2), y = Math.round(5 - push * 8);
    const frame = Math.floor(t * 9);
    const spr = G.portrait(o.who, o.mood || 'neutral', false, frame);
    ctx.drawImage(spr, x, y, Math.round(w), Math.round(h));
    ctx.drawImage(spr, 0, 55, 48, 1, x, y + Math.round(h), Math.round(w), Math.max(0, H - y - Math.round(h))); // shoulders run out of frame
    ctx.fillStyle = 'rgba(16,8,34,' + (0.22 - push * 0.14).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H);
    G.vignette(ctx);
  };

  /* ---------- the lake at first light ---------- */
  const LIFT_MAX = 56;
  function dawnLake(ctx, t, light) {
    sky(ctx, [[0, '#1b1a44'], [34, '#3b3270'], [62, '#7a5688'], [86, '#c88a98'], [96, '#eab8a8']], W, 96);
    if (light > 0) { ctx.fillStyle = 'rgba(250,214,200,' + (light * 0.22).toFixed(2) + ')'; ctx.fillRect(0, 0, W, 96); }
    for (let x = 0; x < W + 8; x += 7) pine(ctx, x, 99, 10 + G.hash(x, 5) * 18, '#2a2450', 0, x);
    sky(ctx, [[0, '#8c6a92'], [18, '#54487c'], [60, '#2a2c5c'], [120, '#171a3e']], W, H - 96 + LIFT_MAX, 0, 96);
    for (let i = 0; i < 90; i++) {
      const y = 100 + G.hash(i, 2) * 112, a = Math.sin(t * 1.1 + i * 2.3);
      if (a > 0.1) px(ctx, G.hash(i, 1) * W + Math.sin(t * 0.4 + i) * 6, y, 2 + a * (6 + (y - 96) * 0.08), 1, y < 132 ? 'rgba(244,196,184,0.5)' : 'rgba(176,164,224,0.28)');
    }
  }
  function pier(ctx, x1, y) {
    px(ctx, 0, y, x1, 13, '#503646'); for (let x = 0; x < x1; x += 9) { px(ctx, x, y, 1, 13, '#20142a'); px(ctx, x + 1, y, 7, 1, '#8a6474'); }
    px(ctx, 0, y + 13, x1, 4, '#20142a'); for (let x = 14; x < x1; x += 34) { px(ctx, x, y + 17, 5, 22, '#24162e'); px(ctx, x, y + 39, 5, 2, 'rgba(176,164,224,0.3)'); }
  }
  G.scenes.shore = function (ctx, t, o) {
    const light = o.light || 0;
    ctx.save(); ctx.translate(0, -52);
    dawnLake(ctx, t, light);
    glow(ctx, 250, 92, 120, '255,206,176', 0.2 + light * 0.3);
    px(ctx, 0, 150, W, 66 + LIFT_MAX, '#43304a'); for (let y = 150; y < H + LIFT_MAX; y += 11) { px(ctx, 0, y, W, 1, '#261a32'); for (let x = (y % 22) * 3; x < W; x += 52) px(ctx, x, y, 1, 11, '#261a32'); }
    px(ctx, 0, 149, W, 2, '#a07a84');
    ell(ctx, 180, 184, 74, 7, 'rgba(8,4,18,0.45)');
    ctx.save(); ctx.translate(196, 172); ctx.rotate(-Math.PI / 2); ctx.drawImage(G.sprite('eleanor', 'down', 'stand', true), -18, -36, 36, 52); ctx.restore();
    const breathe = calm() ? 0 : Math.round(Math.sin(t * 1.5));
    sprite(ctx, 'victoria_free', 'left', 'kneel', 230, 186 + breathe, 2);
    for (let i = 0; i < 14; i++) px(ctx, 130 + G.hash(i, 6) * 140, 180 + G.hash(i, 7) * 18, 3 + G.hash(i, 8) * 8, 1, 'rgba(176,164,224,0.3)');
    mist(ctx, 108, 30, t, 2, 0.06);
    ctx.restore();
    G.vignette(ctx);
  };

  /* ---------- ending, first shot: the front door ---------- */
  G.scenes.threshold = function (ctx, t, o) {
    const open = o.open || 0, walk = o.walk || 0;
    px(ctx, 0, 0, W, H, '#2c2348');
    for (let y = 0, r = 0; y < 170; y += 13, r++) for (let x = -(r % 2) * 17; x < W; x += 34) { px(ctx, x, y, 33, 12, G.hash(x, y) > 0.55 ? '#372c58' : '#312750'); px(ctx, x, y, 33, 1, '#453968'); px(ctx, x, y + 12, 34, 1, '#1e1736'); }
    const tall = (x, lit) => { px(ctx, x - 4, 36, 46, 100, '#6a5a88'); px(ctx, x, 40, 38, 92, lit ? '#d89a80' : '#141232'); if (lit) { px(ctx, x + 2, 42, 34, 34, '#f0bc98'); } else { px(ctx, x + 5, 46, 3, 40, '#34407a'); } px(ctx, x + 18, 40, 2, 92, '#4a3a68'); px(ctx, x, 78, 38, 2, '#4a3a68'); px(ctx, x - 7, 134, 52, 5, '#8a7aa0'); };
    tall(30, o.lampLeft !== false && open < 0.99); tall(316, false);
    /* doorway */
    px(ctx, 128, 6, 128, 164, '#8a7aa8'); ell(ctx, 192, 30, 64, 30, '#8a7aa8'); px(ctx, 138, 30, 108, 140, '#120b1e'); ell(ctx, 192, 32, 54, 24, '#120b1e');
    const gap = 6 + open * 42;
    ctx.save(); ctx.beginPath(); ctx.rect(192 - gap, 10, gap * 2, 160); ctx.clip();
    sky(ctx, [[0, '#6a3a58'], [70, '#d89880'], [130, '#ffd8b0'], [160, '#c88a80']], 108, 160, 138, 10);
    px(ctx, 150, 78, 84, 3, '#8a5468'); for (let x = 154; x < 232; x += 11) px(ctx, x, 80, 3, 44, '#8a5468'); px(ctx, 138, 138, 108, 32, '#6a3c54');
    ctx.restore();
    const leaf = (x, w, edge) => { if (w < 2) return; px(ctx, x, 28, w, 142, '#43293e'); px(ctx, edge, 28, 2, 142, '#8a5e6c'); for (const [y, h] of [[40, 50], [100, 58]]) if (w > 14) { px(ctx, x + 6, y, w - 12, h, '#35202f'); px(ctx, x + 6, y, w - 12, 1, '#6a4658'); } };
    leaf(138, 54 - gap, 192 - gap - 2); leaf(192 + gap, 54 - gap, 192 + gap);
    /* lanterns */
    for (const x of [112, 270]) { px(ctx, x - 4, 60, 9, 3, '#c49a78'); px(ctx, x - 3, 63, 7, 12, '#ffd9a8'); px(ctx, x - 4, 75, 9, 2, '#c49a78'); px(ctx, x, 54, 1, 6, '#c49a78'); glow(ctx, x, 68, 46, '255,190,150', 0.34); }
    /* steps and spill of light */
    for (let i = 0; i < 4; i++) { const y = 170 + i * 12, x = 118 - i * 16, w = 148 + i * 32; px(ctx, x, y, w, 12, ['#6a5c88', '#5a4e78', '#4a4068', '#3a3258'][i]); px(ctx, x, y, w, 2, '#9a8ab8'); px(ctx, x, y + 11, w, 1, '#1e1736'); }
    for (let y = 170; y < H; y += 2) { const k = (y - 170) / 46, half = gap + k * 46; ctx.fillStyle = 'rgba(255,200,170,' + (0.34 * (1 - k * 0.7) * (0.3 + open * 0.7)).toFixed(3) + ')'; ctx.fillRect(192 - half, y, half * 2, 2); }
    if (o.walk != null) {
      const footY = 170 + walk * 40, s = walk > 0.55 ? 3 : 2;
      const step = walk > 0 && walk < 1 ? (Math.floor(t * 3.2) % 2 ? 'a' : 'b') : 'stand';
      ell(ctx, 192, footY, 8 * s, 2 * s, 'rgba(10,5,22,0.55)');
      if (open > 0.3) sprite(ctx, 'victoria_free', 'down', step, 192, footY + (step === 'stand' ? 0 : 1), s);
    }
    mist(ctx, 196, 22, t, 5, 0.05);
    G.vignette(ctx);
  };

  /* ---------- ending, second shot: the house over the water ---------- */
  const house = G.canvas(200, 118), reflect = G.canvas(200, 118);
  /* windows as [x, y, order]: they go dark in order; the last is the room that was kept */
  const WINDOWS = [[24, 70, 2], [24, 92, 6], [40, 80, 10], [54, 66, 3], [54, 90, 8], [70, 66, 12], [70, 90, 1], [90, 48, 14], [103, 48, 5], [116, 66, 9], [130, 66, 0], [130, 90, 7], [146, 80, 4], [162, 70, 11], [162, 92, 13], [84, 72, 15], [110, 72, 16], [97, 24, 20]];
  function paintHouse(cv, dark, keepLit) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 200, 118);
    const wall = (x, y, w, h) => { px(c, x, y, w, h, '#2a2148'); px(c, x, y, 2, h, '#4a3c74'); px(c, x + w - 3, y, 3, h, '#1d1636'); for (let yy = y + 7; yy < y + h; yy += 9) px(c, x + 2, yy, w - 5, 1, '#241c40'); px(c, x - 2, y, w + 4, 2, '#6a5a98'); };
    const roof = (cx, y, half, h) => { for (let i = 0; i < h; i++) { const w = half * i / h; px(c, cx - w, y + i, w * 2, 1, i % 4 === 3 ? '#1b1434' : '#161030'); px(c, cx - w, y + i, 1, 1, '#8a74b8'); } px(c, cx, y - 6, 1, 7, '#8a74b8'); };
    const chimney = (x, y) => { px(c, x, y, 7, 16, '#201938'); px(c, x - 1, y, 9, 2, '#6a5a98'); };
    chimney(36, 34); chimney(154, 34);
    wall(30, 60, 140, 58); roof(58, 30, 34, 30); roof(142, 30, 34, 30);
    wall(16, 52, 26, 66); roof(29, 20, 18, 32); wall(158, 52, 26, 66); roof(171, 20, 18, 32);
    wall(74, 40, 52, 78); roof(100, 4, 32, 36);
    WINDOWS.forEach(([x, y, k]) => {
      const on = k === 20 ? (keepLit || dark < 0.97) : dark * 18 < k + 0.5;
      px(c, x - 1, y - 1, 9, 14, '#6a5a98'); px(c, x, y, 7, 12, on ? (k === 20 ? '#f4b8c8' : '#f0b488') : '#0c0920');
      if (on) px(c, x + 1, y + 1, 5, 4, '#ffdfb8');
      px(c, x + 3, y, 1, 12, '#3a2c5c'); px(c, x, y + 6, 7, 1, '#3a2c5c');
    });
    px(c, 89, 94, 22, 24, '#6a5a98'); px(c, 91, 96, 18, 22, '#120b1e'); px(c, 99, 96, 2, 22, '#43293e'); px(c, 84, 115, 32, 3, '#8a7aa8');
  }
  const rim = G.canvas(18, 26);
  G.scenes.farewell = function (ctx, t, o) {
    const tilt = o.tilt || 0, dark = o.dark || 0;
    const dy = Math.round(G.lerp(-14, 8, tilt)); // the camera lifts: the land settles, the sky opens
    sky(ctx, [[0, '#090a22'], [40, '#171747'], [78, '#35296a'], [108, '#69447e'], [128, '#b4708e'], [142, '#e6a8a4'], [176, '#e6a8a4']], W, 160 + dy);
    for (let i = 0; i < 170; i++) { const x = G.hash(i, 61) * W, y = G.hash(i, 62) * 96 + dy; const a = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.6 + i * 2)); px(ctx, x, y, 1, 1, 'rgba(236,226,250,' + a.toFixed(2) + ')'); if (i % 37 === 0) { px(ctx, x - 1, y, 3, 1, 'rgba(236,226,250,0.35)'); px(ctx, x, y - 1, 1, 3, 'rgba(236,226,250,0.35)'); } }
    const mx = 318, my = 44 + dy - tilt * 8;
    glow(ctx, mx, my, 62, '214,190,244', 0.42);
    ell(ctx, mx, my, 15, 15, '#ecdff2'); ell(ctx, mx - 3, my - 3, 10, 10, '#f8f0fa'); ell(ctx, mx + 6, my + 4, 3, 3, '#d4c0e2'); ell(ctx, mx - 2, my + 8, 2, 1.5, '#d4c0e2');
    for (let i = 0; i < 7; i++) { const x = ((G.hash(i, 71) * 520 + t * (1.5 + i * 0.3)) % 520) - 70; ell(ctx, x, 62 + i * 9 + dy, 40 + G.hash(i, 72) * 46, 2.5, 'rgba(120,88,150,0.28)'); }
    /* far hills and wood */
    const ridge = (base, th, col, step, seed, amp) => { for (let x = -8; x < W + 8; x += step) { const y = base + dy + Math.sin(x / 58 + seed) * amp; pine(ctx, x, y + 3, th * (0.55 + G.hash(x, seed) * 0.8), col, t, x); px(ctx, x - step, y, step * 2, 150 + dy - y, col); } };
    ridge(128, 15, '#4a3570', 6, 2, 6); mist(ctx, 126 + dy, 16, t, 2.5, 0.09);
    ridge(140, 24, '#2c2352', 9, 5, 7);
    /* the house on its rise */
    paintHouse(house, dark, false);
    const hx = 100, hy = 42 + dy;
    ell(ctx, 200, 158 + dy, 126, 17, '#1b1638');
    glow(ctx, 200, 118 + dy, 90, '255,188,160', 0.16 * (1 - dark));
    ctx.drawImage(house, hx, hy);
    for (const [x, h] of [[84, 52], [97, 38], [296, 40], [309, 60], [324, 46]]) pine(ctx, x, 162 + dy, h, '#141030', t, x);
    /* water: sky, then the house held upside down in it */
    const wy = 160 + dy;
    sky(ctx, [[0, '#c4869a'], [10, '#6c4c80'], [28, '#2e2a5e'], [70, '#121436']], W, H - wy, 0, wy);
    paintHouse(reflect, dark, true); // the water keeps one window lit
    ctx.save(); ctx.globalAlpha = 0.62;
    for (let i = 0; i < H - wy; i++) {
      const sy = 117 - Math.floor(i * 2.4); // squat enough that the whole house fits on the water if (sy < 0) break;
      const off = calm() ? 0 : Math.round(Math.sin(t * 1.7 + i * 0.55) * (0.4 + i * 0.022));
      ctx.drawImage(reflect, 0, sy, 200, 1, hx + off, wy + i, 200, 1);
    }
    ctx.restore();
    { /* and what the house no longer shows, the water does */
      const off = calm() ? 0 : Math.round(Math.sin(t * 1.7 + 37 * 0.55)), kx = hx + 97 + off, ky = wy + 34;
      glow(ctx, kx + 3, ky + 3, 22, '248,184,200', 0.3 + 0.25 * dark);
      px(ctx, kx, ky, 7, 2, '#f4b8c8'); px(ctx, kx + 1, ky + 3, 7, 1, '#ffdfb8'); px(ctx, kx, ky + 5, 7, 1, '#f4b8c8');
    }
    for (let i = 0; i < 80; i++) { const y = wy + 2 + G.hash(i, 82) * (H - wy), a = Math.sin(t + i * 1.9); if (a > 0.15) px(ctx, G.hash(i, 81) * W + Math.sin(t * 0.3 + i) * 7, y, 2 + a * 10, 1, 'rgba(206,190,240,0.3)'); }
    for (let i = 0; i < 26; i++) { const y = wy + 3 + i * 2.2; px(ctx, mx - 7 - i * 0.2 + Math.sin(t * 1.3 + i) * 3, y, 14 + (i % 3) * 3, 1, 'rgba(244,228,248,' + (0.5 - i * 0.014).toFixed(2) + ')'); }
    mist(ctx, wy - 6, 14, t, 4, 0.085);
    /* near shore */
    const shoreTop = x => 182 + dy * 0.4 + Math.max(0, x - 70) * 0.29 + Math.sin(x / 17) * 1.6;
    for (let x = 0; x < 250; x += 2) { const y = shoreTop(x); px(ctx, x, y, 2, H - y, '#0c0a1e'); px(ctx, x, y, 2, 1, '#5a4a80'); }
    for (let i = 0; i < 120; i++) { const x = G.hash(i, 91) * 230, y = shoreTop(x) + 2 + G.hash(i, 92) * 6, h = 3 + G.hash(i, 93) * 8, sw = calm() ? 0 : Math.sin(t * 1.3 + x * 0.09) * 1.8; px(ctx, x, y - h * 0.5, 1, h * 0.5, '#171232'); px(ctx, x + sw, y - h, 1, h * 0.55, i % 6 ? '#221a42' : '#4c3a70'); }
    /* Anna */
    if (o.walk != null) {
      const x = 48 + o.walk * 30, foot = shoreTop(x) + 4;
      const walking = o.walk < 1, step = walking ? (Math.floor(t * 2.6) % 2 ? 'a' : 'b') : 'stand';
      glow(ctx, x, foot - 36, 54, '224,190,240', 0.3);
      ell(ctx, x, foot, 19, 4, 'rgba(5,3,14,0.7)');
      /* moonlight along her edge, so she never dissolves into the dark bank */
      const dir = o.look ? 'up' : 'right', edge = rim.getContext('2d');
      edge.globalCompositeOperation = 'source-over'; edge.clearRect(0, 0, 18, 26); edge.drawImage(G.sprite('victoria_free', dir, step), 0, 0);
      edge.globalCompositeOperation = 'source-in'; edge.fillStyle = '#d9c2f4'; edge.fillRect(0, 0, 18, 26);
      ctx.drawImage(rim, Math.round(x - 27) + 2, Math.round(foot - 72) - 1, 54, 78);
      sprite(ctx, 'victoria_free', dir, step, x, foot, 3);
      if (o.look) { /* her mother's scarf, loose in the night air */
        const w = calm() ? 0 : Math.sin(t * 2.1);
        px(ctx, x - 9, foot - 39, 18, 4, '#d889a8'); px(ctx, x - 9, foot - 39, 18, 1, '#f4b8c8');
        for (let i = 0; i < 6; i++) px(ctx, x + 8 + i * 4, foot - 38 + i * (1.4 + w * 0.7), 5, 3, i < 3 ? '#d889a8' : '#b56c92');
      }
    }
    /* framing pines */
    pine(ctx, -4, 230, 170, '#07061a', t, 1); pine(ctx, 24, 236, 96, '#0a0820', t, 2); pine(ctx, 372, 234, 190, '#07061a', t, 3); pine(ctx, 346, 236, 118, '#0a0820', t, 4);
    if (G.cfg.screenEffects.particles) for (let i = 0; i < (calm() ? 8 : 24); i++) {
      const x = ((G.hash(i, 95) * 440 + t * (7 + G.hash(i, 96) * 9)) % 440) - 30, y = (G.hash(i, 97) * 230 + t * (3 + G.hash(i, 98) * 5) + Math.sin(t + i) * 5) % 226;
      px(ctx, x, y, 2, 1, 'rgba(244,196,216,0.75)'); px(ctx, x + 1, y + 1, 1, 1, 'rgba(244,196,216,0.45)');
    }
    G.vignette(ctx);
  };
})();
