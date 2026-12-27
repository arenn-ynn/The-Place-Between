'use strict';
/* Paints room backgrounds once, then composites sprites, light and weather each frame. */
(function () {
  const W = G.W, H = G.H;
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t <= 0) continue; const w = rx * Math.sqrt(t); c.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1); } };

  /* ---------------- floors and walls ---------------- */
  function floor(c, kind, x0, y0, w, h) {
    if (kind === 'wood' || kind === 'rough') {
      const base = kind === 'wood' ? ['#3a2438', '#40283c', '#362136'] : ['#2e2232', '#342638', '#29202e'];
      for (let y = y0, r = 0; y < y0 + h; y += 8, r++) {
        let x = x0 - Math.floor(G.hash(r, 3) * 48);
        while (x < x0 + w) { const len = 36 + Math.floor(G.hash(x, r) * 40); px(c, x, y, len, 8, base[Math.floor(G.hash(r, x) * 3)]); px(c, x, y, len, 1, '#4c3248'); px(c, x, y, 1, 8, '#22142a'); if (G.hash(x, r + 9) > 0.6) px(c, x + 8, y + 4, 9, 1, '#2a1a2e'); x += len; }
        px(c, x0, y + 7, w, 1, '#22142a');
      }
    } else if (kind === 'marble' || kind === 'tile') {
      const s = kind === 'marble' ? 24 : 16, a = kind === 'marble' ? ['#38304e', '#2a2440'] : ['#3a4460', '#2c3450'];
      for (let y = y0, j = 0; y < y0 + h; y += s, j++) for (let x = x0, i = 0; x < x0 + w; x += s, i++) {
        px(c, x, y, s, s, a[(i + j) % 2]); px(c, x, y, s, 1, '#4c446a'); px(c, x, y, 1, s, '#464064');
        for (let k = 0; k < 3; k++) { const vx = x + G.hash(i + k, j) * (s - 8), vy = y + G.hash(j, i + k) * (s - 6); px(c, vx, vy, 4, 1, '#4a4266'); px(c, vx + 4, vy + 1, 3, 1, '#4a4266'); }
      }
    } else if (kind === 'parquet') {
      for (let y = y0, j = 0; y < y0 + h; y += 16, j++) for (let x = x0, i = 0; x < x0 + w; x += 16, i++) {
        const v = (i + j) % 2; px(c, x, y, 16, 16, v ? '#3b2640' : '#443046');
        for (let k = 2; k < 16; k += 4) v ? px(c, x + k, y, 1, 16, '#2e1c34') : px(c, x, y + k, 16, 1, '#32203a');
      }
    }
  }

  function wall(c, kind, w, h) {
    const pal = { panel: ['#342a52', '#3c315e', '#2b2244'], stripe: ['#2f2a50', '#39335e', '#282346'], green: ['#243650', '#2b405c', '#1e2e46'], dark: ['#2a1e38', '#332542', '#231930'], rose: ['#4a2a4c', '#56325a', '#3e2342'], brick: ['#342a40', '#3e3248', '#2a2236'], glass: ['#2a3050', '#343a5e', '#222844'], ball: ['#3a2e5a', '#443668', '#30264c'], planks: ['#34243a', '#3e2c42', '#2a1c30'] }[kind] || ['#2f2a50', '#39335e', '#282346'];
    px(c, 0, 0, w, h, pal[0]);
    if (kind === 'brick') for (let y = 2, r = 0; y < h; y += 7, r++) for (let x = -(r % 2) * 8; x < w; x += 16) { px(c, x, y, 15, 6, G.hash(x, y) > 0.5 ? pal[1] : pal[0]); px(c, x, y + 6, 16, 1, pal[2]); px(c, x + 15, y, 1, 6, pal[2]); }
    else if (kind === 'planks' || kind === 'glass') for (let x = 0; x < w; x += kind === 'glass' ? 30 : 10) { px(c, x, 0, 2, h, pal[2]); px(c, x + 2, 0, 1, h, pal[1]); if (kind === 'glass') { px(c, x, 16, 30, 2, pal[2]); } }
    else for (let x = 4; x < w; x += 12) { px(c, x, 0, 4, h, pal[1]); if (kind !== 'stripe') for (let y = 6; y < h - 14; y += 10) { px(c, x + 7, y, 2, 2, pal[1]); px(c, x + 6, y + 1, 4, 1, pal[2]); } }
    px(c, 0, 0, w, 3, '#150d22'); px(c, 0, 3, w, 2, '#8a6a7c');
    if (kind === 'panel' || kind === 'ball' || kind === 'stripe' || kind === 'rose' || kind === 'dark' || kind === 'green') {
      px(c, 0, h - 14, w, 14, '#2a1a2c'); px(c, 0, h - 14, w, 1, '#7a5468'); for (let x = 3; x < w; x += 20) { px(c, x, h - 11, 14, 8, '#382438'); px(c, x, h - 11, 14, 1, '#4c3048'); }
    }
    px(c, 0, h - 2, w, 2, '#160d20');
  }

  function doorArt(c, r, d) {
    if (d.plain) return;
    if (d.side === 'n') {
      const x = d.at - 14;
      if (d.stairs) return;
      if (d.arch) { px(c, x - 3, 10, 34, 38, '#6a5478'); ell(c, x + 14, 14, 17, 8, '#6a5478'); ell(c, x + 14, 15, 13, 6, '#0d0818'); px(c, x + 1, 15, 26, 33, '#0d0818'); px(c, x + 5, 30, 18, 18, '#1c1230'); return; }
      px(c, x - 1, 8, 30, 40, '#6a4a60'); px(c, x + 1, 10, 26, 38, '#3a2436'); px(c, x + 3, 13, 10, 14, '#4a3044'); px(c, x + 15, 13, 10, 14, '#4a3044'); px(c, x + 3, 30, 10, 15, '#4a3044'); px(c, x + 15, 30, 10, 15, '#4a3044'); px(c, x + 22, 28, 2, 3, '#d8b088');
      if (d.plate) { px(c, x + 11, 4, 6, 5, '#c49a78'); px(c, x + 13, 5, 2, 3, '#3a2436'); }
    } else if (d.side === 's') {
      const x = d.at - 16, y = r.h - 8;
      px(c, x, y, 32, 8, '#120a1c'); px(c, x - 3, y - 6, 4, 14, '#9a7a8c'); px(c, x + 31, y - 6, 4, 14, '#9a7a8c'); px(c, x - 3, y - 6, 4, 1, '#c8a8b8'); px(c, x + 31, y - 6, 4, 1, '#c8a8b8');
      if (d.stairsDown) for (let i = 0; i < 4; i++) px(c, x + i * 2, y - 8 + i * 4, 32 - i * 4, 3, ['#5a3c52', '#46304a', '#32223a', '#20162a'][i]);
      else px(c, x + 3, y - 3, 26, 3, '#4a2c4c');
    } else {
      /* side doors: an open leaf, two jambs, a mat across the threshold */
      const w = d.side === 'w', x = w ? 0 : r.w - 9, y = d.at - 22, glass = r.id === 'conservatory' && !w;
      px(c, x, y, 9, 44, '#0d0716');
      if (glass) { px(c, x + 2, y + 4, 6, 36, '#34407a'); px(c, x + 2, y + 21, 6, 2, '#8a7aa0'); px(c, x + 4, y + 4, 1, 36, '#8a7aa0'); }
      px(c, x, y - 5, 12 + (w ? 0 : -3), 5, '#9a7a8c'); px(c, x, y + 44, 9, 5, '#9a7a8c'); px(c, x, y - 5, 9, 1, '#c8a8b8'); px(c, x, y + 44, 9, 1, '#c8a8b8');
      px(c, w ? 9 : r.w - 12, y - 5, 3, 54, '#6a4a60'); px(c, w ? 8 : r.w - 9, y, 1, 44, '#d8b0c0');
      px(c, w ? 13 : r.w - 21, y + 8, 8, 28, '#4a2c4c'); px(c, w ? 14 : r.w - 20, y + 10, 6, 24, '#6a3c60');
    }
  }

  function ground(c, r) {
    const dawn = r.dawn;
    px(c, 0, 0, r.w, r.h, dawn ? '#232a46' : '#1a2038');
    const cols = dawn ? ['#2a3450', '#20283f', '#34405c', '#2c2c4a'] : ['#212a46', '#161c32', '#2a3654', '#222442'];
    for (let y = 0; y < r.h; y += 4) for (let x = 0; x < r.w; x += 4) {
      const v = G.hash(x >> 4, y >> 4);
      if (v > 0.55) px(c, x, y, 4, 4, cols[v > 0.8 ? 0 : 3]);
      const t = G.hash(x, y);
      if (t > 0.9) { px(c, x + 1, y, 1, 3, cols[2]); px(c, x + 3, y + 1, 1, 2, cols[2]); }
      else if (t < 0.06) px(c, x, y, 2, 1, cols[1]);
      if (t > 0.996) { px(c, x, y, 2, 2, '#b89ac8'); px(c, x, y + 2, 1, 2, '#3a4a60'); }
    }
    const g = r.ground || { paths: [], clearings: [] };
    for (const [x, y, w, h] of g.clearings) ell(c, x + w / 2, y + h / 2, w / 2, h / 2, dawn ? '#3a3a54' : '#2a2842');
    const stone = r.surface === 'stone';
    const inPath = (x, y) => g.paths.some(p => x >= p[0] && x < p[0] + p[2] && y >= p[1] && y < p[1] + p[3]);
    for (const [x0, y0, w, h] of g.paths) for (let y = y0; y < y0 + h; y += 2) for (let x = x0; x < x0 + w; x += 2) {
      const edge = !inPath(x - 4, y) || !inPath(x + 4, y) || !inPath(x, y - 4) || !inPath(x, y + 4);
      if (edge && G.hash(x, y + 1) > 0.5) continue;
      const t = G.hash(x + 7, y);
      px(c, x, y, 2, 2, t > 0.92 ? '#6a5a76' : t < 0.18 ? '#382c46' : edge ? '#3a3050' : stone ? '#48405e' : '#463852');
    }
    if (stone) for (let i = 0; i < 260; i++) { const x = G.hash(i, 1) * r.w, y = 118 + G.hash(i, 2) * (r.h - 118); if (inPath(x, y)) { px(c, x, y, 3, 1, '#6c6488'); px(c, x, y + 1, 3, 1, '#2e2844'); } }
  }

  function water(c, r) {
    for (const [x0, y0, w, h] of r.water || []) {
      for (let y = y0; y < y0 + h; y += 2) { const t = (y - y0) / h; const col = t < 0.18 ? '#5a4a78' : t < 0.35 ? '#444478' : t < 0.65 ? '#2c3466' : '#1e2650'; px(c, x0, y, w, 2, col); }
      // far shore and its reflection
      for (let x = 0; x < w; x += 7) { const th = 10 + G.hash(x, 5) * 20; for (let i = 0; i < th; i++) { const ww = 1 + i * 0.3; px(c, x - ww / 2, 34 - th + i, ww, 1, '#1a1c3a'); if (i % 2 === 0) px(c, x - ww / 2 + (i % 4 ? 1 : -1), 34 + (th - i) * 0.8, ww, 1, '#2e2c58'); } }
      px(c, x0, 33, w, 3, '#141630');
      for (let x = x0; x < w; x += 3) { const d = G.hash(x, 8) * 5; px(c, x, h - 4 - d, 3, 8 + d, '#2c2a46'); if (G.hash(x, 2) > 0.7) px(c, x, h + 2, 2, 1, '#6a6a94'); }
    }
  }

  function facade(c, r) {
    for (let y = 0; y < 116; y += 2) px(c, 0, y, r.w, 2, y < 30 ? '#161638' : y < 70 ? '#1e1e48' : '#2a2654');
    for (let i = 0; i < 90; i++) px(c, G.hash(i, 1) * r.w, G.hash(i, 2) * 60, 1, 1, '#a8a0d0');
    ell(c, 418, 22, 11, 11, '#e8d8ee'); ell(c, 414, 19, 8, 8, '#f4ecf8');
    const block = (x, y, w, h, col) => { px(c, x, y, w, h, col); for (let yy = y + 5; yy < y + h; yy += 6) px(c, x, yy, w, 1, '#231c38'); };
    const roof = (cx, y, half, h) => { for (let i = 0; i < h; i++) px(c, cx - half * i / h, y + i, half * 2 * i / h, 1, i % 4 === 0 ? '#2a2446' : '#171230'); px(c, cx - half, y + h, half * 2, 2, '#4c4474'); px(c, cx, y - 6, 1, 6, '#8a80b0'); };
    block(100, 52, 280, 66, '#332a4e'); roof(160, 26, 66, 27); roof(320, 26, 66, 27); block(84, 40, 40, 78, '#3a3058'); roof(104, 8, 27, 32); block(356, 40, 40, 78, '#3a3058'); roof(376, 8, 27, 32);
    block(196, 34, 88, 84, '#3e345e'); roof(240, 2, 54, 32);
    const win = (x, y, lit) => { px(c, x - 1, y - 1, 12, 18, '#6a5a88'); px(c, x, y, 10, 16, lit ? '#f0b890' : '#141636'); if (lit) px(c, x + 1, y + 1, 8, 5, '#ffdcb0'); px(c, x + 4, y, 2, 16, '#4a3a60'); px(c, x, y + 7, 10, 2, '#4a3a60'); };
    [[96, 52, 0], [96, 84, 1], [132, 62, 1], [156, 62, 0], [180, 62, 0], [132, 90, 0], [156, 90, 1], [180, 90, 0], [290, 62, 0], [314, 62, 1], [338, 62, 0], [290, 90, 1], [314, 90, 0], [338, 90, 0], [368, 52, 0], [368, 84, 0], [208, 46, 0], [235, 44, 1], [262, 46, 0]].forEach(a => win(a[0], a[1], a[2]));
    px(c, 214, 74, 52, 4, '#6a5a88'); px(c, 222, 78, 36, 40, '#6a4a60'); px(c, 225, 82, 30, 36, '#2a1828'); px(c, 239, 82, 2, 36, '#6a4a60'); px(c, 235, 100, 2, 3, '#d8b088'); px(c, 243, 100, 2, 3, '#d8b088');
    px(c, 216, 78, 5, 40, '#8a7aa0'); px(c, 259, 78, 5, 40, '#8a7aa0'); px(c, 212, 116, 56, 4, '#6a628a');
    for (let x = 0; x < 84; x += 9) { const h = 50 + G.hash(x, 3) * 40; for (let i = 0; i < h; i++) { px(c, x - i * 0.16, 118 - h + i, 1 + i * 0.32, 1, '#10122a'); px(c, r.w - x - i * 0.16, 118 - h + i, 1 + i * 0.32, 1, '#10122a'); } }
  }

  function balconyView(c, r) {
    for (let y = 0; y < 80; y += 2) px(c, 0, y, r.w, 2, y < 24 ? '#181a40' : y < 44 ? '#2a2a5c' : '#232a5a');
    for (let i = 0; i < 60; i++) px(c, G.hash(i, 4) * r.w, G.hash(i, 6) * 36, 1, 1, '#b8b0dc');
    ell(c, 96, 18, 9, 9, '#e8d8ee');
    px(c, 0, 46, r.w, 34, '#2e3872'); for (let i = 0; i < 70; i++) px(c, 80 + G.hash(i, 2) * 32, 47 + G.hash(i, 3) * 30, 2 + G.hash(i, 1) * 8, 1, '#9a94c8');
    for (let x = 0; x < r.w; x += 6) { const h = 6 + G.hash(x, 7) * 18; for (let i = 0; i < h; i++) px(c, x - i * 0.2, 48 - h + i, 1 + i * 0.4, 1, '#12142e'); }
    for (let x = 0; x < r.w; x += 9) { const h = 8 + G.hash(x, 9) * 22; for (let i = 0; i < h; i++) px(c, x - i * 0.25, 82 - h + i, 1 + i * 0.5, 1, '#0e1026'); }
    floor(c, 'tile', 0, 80, r.w, r.h - 80); px(c, 0, 80, r.w, 4, '#5a5480');
    px(c, 0, 96, 8, 64, '#120a1c');
  }

  function stairwell(c, r) {
    px(c, 0, 0, r.w, r.h, '#0b0716');
    // receding wall bays, doors and landings far below the walkway
    for (let y = -20; y < r.h; y += 64) {
      for (let x = 0; x < r.w; x += 64) { px(c, x + 6, y + 8, 52, 52, '#140e26'); px(c, x + 6, y + 8, 52, 1, '#22183a'); if (G.hash(x, y) > 0.62) { px(c, x + 24, y + 24, 14, 28, '#1f1634'); px(c, x + 26, y + 26, 10, 24, '#0b0716'); if (G.hash(y, x) > 0.7) px(c, x + 26, y + 49, 10, 1, '#c89a90'); } }
      px(c, 0, y + 62, r.w, 2, '#1c1432');
    }
    for (let i = 0; i < 26; i++) { const x = G.hash(i, 5) * r.w, y = G.hash(i, 9) * r.h, w = 24 + G.hash(i, 1) * 36; for (let s = 0; s < 8; s++) px(c, x + s * 5, y + s * 5, w * 0.4, 3, '#1e1534'); }
    const inside = (x, y) => r.walk.some(q => x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3]);
    // shadows and supports, then treads
    for (const [x, y, w, h] of r.walk) { px(c, x + 6, y + 10, w, h, '#06040c'); }
    for (const [x, y, w, h] of r.walk) {
      const vertical = h > w;
      for (let yy = y; yy < y + h; yy += 8) { px(c, x, yy, w, 8, vertical ? '#4a3048' : '#3c2a44'); if (vertical) { px(c, x, yy, w, 2, '#74506a'); px(c, x, yy + 6, w, 2, '#22142a'); } else { for (let xx = x; xx < x + w; xx += 12) px(c, xx, yy, 1, 8, '#2a1c32'); px(c, x, yy, w, 1, '#4c3452'); } }
      px(c, x + Math.floor(w / 2) - 9, y, 18, h, '#4a2650'); px(c, x + Math.floor(w / 2) - 7, y, 1, h, '#8a5a78'); px(c, x + Math.floor(w / 2) + 6, y, 1, h, '#8a5a78');
    }
    for (let y = 0; y < r.h; y += 2) for (let x = 0; x < r.w; x += 2) if (inside(x, y)) {
      if (!inside(x - 2, y)) { px(c, x - 3, y, 3, 2, '#8a6474'); if (y % 14 === 0) px(c, x - 4, y - 8, 4, 10, '#b08a90'); }
      if (!inside(x + 2, y)) { px(c, x + 2, y, 3, 2, '#8a6474'); if (y % 14 === 0) px(c, x + 2, y - 8, 4, 10, '#b08a90'); }
      if (!inside(x, y - 2) && y > 24) px(c, x, y - 3, 2, 3, '#8a6474');
      if (!inside(x, y + 2) && y < r.h - 4) { px(c, x, y + 2, 2, 2, '#8a6474'); px(c, x, y + 4, 2, 5, '#1a1024'); }
    }
    px(c, 178, 0, 28, 24, '#6a4a60'); px(c, 181, 3, 22, 21, '#c8a0b8'); px(c, 184, 6, 16, 18, '#e8d0e0');
    // drawings and marks on the walls
    px(c, 82, 448, 18, 16, '#2a2040'); for (let i = 0; i < 5; i++) px(c, 85 + i * 3, 452, 1, 8, '#8a7aa0');
    px(c, 278, 306, 28, 32, '#4c446a'); px(c, 281, 309, 22, 26, '#05030a'); px(c, 291, 309, 2, 26, '#4c446a');
    px(c, 94, 172, 24, 18, '#8a6a5c'); px(c, 96, 174, 20, 14, '#d9ccd4'); px(c, 100, 182, 12, 1, '#6a5a78'); px(c, 103, 177, 6, 5, '#6a5a78');
  }

  function dreamscape(c, r) {
    for (let y = 0; y < r.h; y += 2) { const t = y / r.h; px(c, 0, y, r.w, 2, t < 0.2 ? '#2a1c50' : t < 0.45 ? '#221a48' : t < 0.7 ? '#1a163c' : '#140f30'); }
    for (let i = 0; i < 260; i++) px(c, G.hash(i, 1) * r.w, G.hash(i, 2) * r.h, 1, 1, G.hash(i, 3) > 0.85 ? '#f4e0f0' : '#7a6aa8');
    ell(c, 192, 40, 56, 56, '#3c2c6a'); ell(c, 192, 40, 38, 38, '#8a70b0'); ell(c, 192, 40, 30, 30, '#e8d8ee');
    // floating architecture of the house
    const frag = (x, y, w, h) => { px(c, x, y, w, h, '#2c2254'); px(c, x, y, w, 2, '#6a5a98'); for (let xx = x + 5; xx < x + w - 8; xx += 14) { px(c, xx, y + 8, 7, 12, '#140f30'); if (G.hash(xx, y) > 0.6) px(c, xx + 1, y + 10, 5, 8, '#c88aa8'); } for (let i = 0; i < w; i += 6) px(c, x + i, y + h, 4, 2 + G.hash(i, x) * 14, '#2c2254'); };
    frag(14, 130, 60, 40); frag(304, 100, 64, 34); frag(316, 370, 54, 46); frag(10, 420, 58, 36); frag(150, 270, 56, 30); frag(300, 500, 70, 34); frag(30, 560, 74, 30);
    const inside = (x, y) => r.walk.some(q => x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3]);
    for (const [x, y, w, h] of r.walk) for (let yy = y; yy < y + h; yy += 12) for (let xx = x; xx < x + w; xx += 12) { px(c, xx, yy, 12, 12, ((xx + yy) / 12) % 2 ? '#4a3a70' : '#3e3264'); px(c, xx, yy, 12, 1, '#6a5890'); }
    for (let y = 0; y < r.h; y += 2) for (let x = 0; x < r.w; x += 2) if (inside(x, y)) {
      if (!inside(x, y + 2)) { px(c, x, y + 2, 2, 2, '#c8a8d8'); px(c, x, y + 4, 2, 6 + G.hash(x, y) * 8, '#241a48'); }
      if (!inside(x, y - 2)) px(c, x, y, 2, 1, '#c8a8d8');
      if (!inside(x - 2, y)) px(c, x, y, 1, 2, '#c8a8d8');
      if (!inside(x + 2, y)) px(c, x + 1, y, 1, 2, '#c8a8d8');
    }
  }

  const bgCache = {};
  G.background = function (r) {
    if (bgCache[r.id]) return bgCache[r.id];
    const cv = G.canvas(r.w, r.h), c = cv.getContext('2d');
    if (r.stairwell) stairwell(c, r);
    else if (r.dreamscape) dreamscape(c, r);
    else if (r.balcony) balconyView(c, r);
    else if (r.outdoor) {
      ground(c, r); water(c, r);
      if (r.facade) facade(c, r);
      for (const [x, y, w, h] of r.pier || []) { for (let yy = y; yy < y + h; yy += 6) { px(c, x, yy, w, 5, G.hash(x, yy) > 0.5 ? '#5c4050' : '#503646'); px(c, x, yy, w, 1, '#7a5864'); px(c, x, yy + 5, w, 1, '#20142a'); } px(c, x, y + h, w, 4, '#171030'); }
    } else {
      floor(c, r.floor, 0, r.wallH, r.w, r.h - r.wallH);
      wall(c, r.wall, r.w, r.wallH);
      if (r.runnerH) { px(c, 0, 80, r.w, 34, '#8a5a78'); px(c, 0, 82, r.w, 30, '#44224a'); px(c, 0, 86, r.w, 1, '#c49a78'); px(c, 0, 107, r.w, 1, '#c49a78'); for (let x = 12; x < r.w; x += 24) { px(c, x, 95, 4, 4, '#8c4a70'); px(c, x - 2, 96, 8, 2, '#8c4a70'); } }
      // soft contact shadow under the back wall
      px(c, 0, r.wallH, r.w, 3, 'rgba(8,4,18,0.45)'); px(c, 0, r.wallH + 3, r.w, 3, 'rgba(8,4,18,0.2)');
      px(c, 0, 0, 8, r.h, '#160e22'); px(c, r.w - 8, 0, 8, r.h, '#160e22'); px(c, 0, r.h - 8, r.w, 8, '#160e22');
      px(c, 8, 0, 1, r.h - 8, '#6a5070'); px(c, r.w - 9, 0, 1, r.h - 8, '#6a5070'); px(c, 8, r.h - 8, r.w - 16, 1, '#6a5070');
      for (const d of r.doors) doorArt(c, r, d);
      // moonlight falling from windows
      c.globalCompositeOperation = 'lighter';
      for (const [n, x] of r.props) if (n === 'window' || n === 'tallwindow') { const ww = n === 'window' ? 28 : 34; for (let i = 0; i < 70; i += 2) px(c, x + i * 0.45, r.wallH + i, ww, 2, 'rgba(90,100,190,' + (0.11 * (1 - i / 70)).toFixed(3) + ')'); }
      c.globalCompositeOperation = 'source-over';
    }
    return (bgCache[r.id] = cv);
  };

  /* Trees around the walkable areas, placed once per room from a fixed layout. */
  G.roomProps = function (r) {
    if (r._all) return r._all;
    const list = r.props.slice();
    if (r.trees) {
      const t = r.trees, keep = t.keep.concat((r.water || []));
      for (let gy = -30, j = 0; gy < r.h - 40; gy += t.step * 0.8, j++) for (let gx = -12, i = 0; gx < r.w; gx += t.step * 0.7, i++) {
        const x = Math.round(gx + (j % 2) * 15 + (G.hash(i + t.seed, j) - 0.5) * 14), y = Math.round(gy + (G.hash(j, i + t.seed) - 0.5) * 16);
        const tx = x + 23, ty = y + 78;
        if (ty < 40 || keep.some(k => tx > k[0] - 10 && tx < k[0] + k[2] + 10 && ty > k[1] && ty < k[1] + k[3] + 58)) continue;
        list.push(['pine', x, y, { seed: 1 + Math.floor(G.hash(i, j + 2) * 6) }]);
      }
    }
    return (r._all = list);
  };

  /* ---------------- per-frame drawing ---------------- */
  const light = G.canvas(W, H), lc = light.getContext('2d');
  const glowCache = {};
  function glow(radius, col) {
    const k = radius + col;
    if (!glowCache[k]) {
      const cv = G.canvas(radius * 2, radius * 2), c = cv.getContext('2d');
      // banded falloff keeps light in keeping with the pixel art
      const bands = 9;
      for (let i = bands; i > 0; i--) { c.fillStyle = 'rgba(' + col + ',' + (1.6 / bands) + ')'; ell2(c, radius, radius, radius * i / bands, radius * i / bands * 0.86); }
      glowCache[k] = cv;
    }
    return glowCache[k];
  }
  function ell2(c, cx, cy, rx, ry) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t <= 0) continue; const w = rx * Math.sqrt(t); c.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1); } }

  const fogTex = G.canvas(256, 128);
  (function () { const c = fogTex.getContext('2d'); for (let i = 0; i < 70; i++) { const x = G.hash(i, 1) * 256, y = G.hash(i, 2) * 128, rx = 14 + G.hash(i, 3) * 34; c.fillStyle = 'rgba(176,160,216,0.035)'; for (const ox of [-256, 0, 256]) for (const oy of [-128, 0, 128]) ell2(c, x + ox, y + oy, rx, rx * 0.3); } })();

  const fx = () => G.cfg.screenEffects;
  const calm = () => G.settings.reduceMotion;

  G.drawRain = function (ctx, t, strength, clip) {
    if (!fx().rain) return;
    ctx.save();
    if (clip) { ctx.beginPath(); ctx.rect(clip[0], clip[1], clip[2], clip[3]); ctx.clip(); }
    ctx.fillStyle = 'rgba(170,180,240,0.35)';
    const n = Math.floor(strength * (calm() ? 60 : 150));
    for (let i = 0; i < n; i++) {
      const sp = 190 + G.hash(i, 1) * 110, y = (G.hash(i, 2) * H + t * sp) % H, x = (G.hash(i, 3) * (W + 80) - t * 26 + 80 * 1000) % (W + 80) - 40;
      ctx.fillRect(x | 0, y | 0, 1, 4); ctx.fillRect((x - 1) | 0, (y + 4) | 0, 1, 2);
    }
    ctx.restore();
  };

  /* view = {room, camX, camY, actors[], time, flash, tint} */
  G.drawWorld = function (ctx, v) {
    const r = v.room, t = v.time, cx = Math.round(v.camX), cy = Math.round(v.camY);
    ctx.fillStyle = '#07040e'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-cx, -cy);
    ctx.drawImage(G.background(r), 0, 0);

    for (const [x0, y0, w, h] of r.water || []) {
      ctx.fillStyle = 'rgba(200,190,240,0.28)';
      for (let i = 0; i < 90; i++) { const x = x0 + (G.hash(i, 11) * w + Math.sin(t * 0.4 + i) * 9), y = y0 + 38 + G.hash(i, 12) * (h - 46); const a = Math.sin(t * 1.3 + i * 2.1); if (a > 0.2) ctx.fillRect(x | 0, y | 0, Math.ceil(a * 9), 1); }
      // moon path
      ctx.fillStyle = 'rgba(244,224,240,0.26)';
      for (let i = 0; i < 40; i++) { const y = 40 + i * 4.3, ww = 6 + G.hash(i, 2) * 18 + i * 0.3; ctx.fillRect((214 + (G.hash(i, 9) - 0.5) * 22 + Math.sin(t * 1.1 + i * 0.9) * 5 - ww / 2) | 0, y | 0, ww | 0, 1); }
    }

    const props = G.roomProps(r), draw = [];
    for (const [n, x, y, o] of props) {
      const d = G.props[n];
      if (x > cx + W || x + d.w < cx || y > cy + H || y + d.h < cy) continue;
      const spr = G.propSprite(n, o);
      if (d.flat) { ctx.drawImage(spr, x - 1, y - 1); continue; }
      const base = d.over ? 99999 : d.foot ? y + d.foot[1] + d.foot[3] : y + d.h;
      draw.push({ y: base, f: () => {
        if (r.water && (n === 'boathouse' || n === 'post')) { ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(x, y + d.h * 2 - (n === 'boathouse' ? 10 : 2)); ctx.scale(1, -1); if (n !== 'boathouse') ctx.drawImage(spr, Math.round(Math.sin(t * 1.4 + y) * 1), 0); ctx.restore(); }
        const bobY = n === 'boat' && r.water ? Math.round(Math.sin(t * 1.2 + x) * 0.8) : 0;
        ctx.drawImage(spr, x - 1, y - 1 + bobY);
        if (n === 'fireplace' && o.lit) for (let i = 0; i < 12; i++) { const h = 4 + Math.abs(Math.sin(t * 7 + i * 1.7)) * 12; ctx.fillStyle = i % 2 ? '#f0a088' : '#d8688a'; ctx.fillRect(x + 16 + i * 2, y + 43 - h, 2, h); }
        if (n === 'candle') { ctx.fillStyle = '#fff0d0'; ctx.fillRect(x + 4, y + (Math.sin(t * 11 + x) > 0 ? 0 : 1), 2, 2); }
      } });
    }
    for (const a of v.actors) draw.push({ y: a.inBed ? a.y + 40 : a.y, f: () => {
      if (a.inBed) { // head on the pillow, the rest of her under the covers
        const x = Math.round(a.x), y = Math.round(a.y), spr = G.sprite(a.who, 'down', 'stand', a.blink, false);
        ctx.drawImage(spr, x - 9, y - 24);
        const q = (col, dx, dy, w, h) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
        q('#4a3a78', -19, -9, 38, 30); q('#e4d8e8', -19, -9, 38, 4); q('#c9b8d8', -19, -5, 38, 1);
        q('#5c4a90', -8, -4, 16, 23); q('#6c58a2', -6, -3, 5, 20); q('#3a2c62', -19, 18, 38, 3);
        return;
      }
      ctx.fillStyle = 'rgba(8,4,18,0.45)'; ell2(ctx, a.x, a.y - 1, 7, 2.5);
      const spr = G.sprite(a.who, a.dir, a.pose, a.blink, a.talk);
      ctx.save(); if (a.alpha != null) ctx.globalAlpha = a.alpha;
      if (a.lying) { ctx.translate(Math.round(a.x), Math.round(a.y)); ctx.rotate(-Math.PI / 2); ctx.drawImage(spr, -9, -13); }
      else ctx.drawImage(spr, Math.round(a.x) - 9, Math.round(a.y) - 24 - (a.breathe || 0));
      ctx.restore();
      if (a.bag) { // the holdall, at her side
        const x = Math.round(a.x) + (a.dir === 'left' ? -10 : 10), y = Math.round(a.y), q = (col, dx, dy, w, h) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
        q('#1a2018', -8, -8, 16, 10); q('#4a5a46', -7, -7, 14, 8); q('#708064', -7, -7, 14, 1); q('#c49a78', -1, -6, 2, 2); q('#8a86a0', -4, -9, 3, 2); q('#8a86a0', 2, -10, 3, 3);
      }
      if (a.covered) { // the throw from the armchair, drawn over him
        const x = Math.round(a.x), y = Math.round(a.y), q = (c, dx, dy, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); };
        // head, shoulders, hips and feet showing through the cloth
        [[-15, -5, 9], [-14, -6, 11], [-13, -7, 13], [-12, -7, 13], [-11, -7, 13], [-10, -6, 11], [-9, -6, 11], [-8, -8, 15], [-7, -9, 17], [-6, -9, 17], [-5, -9, 17], [-4, -9, 17], [-3, -8, 15], [-2, -8, 15], [-1, -8, 15], [0, -7, 13], [1, -7, 13], [2, -7, 13], [3, -7, 13], [4, -6, 11], [5, -8, 13], [6, -9, 14], [7, -9, 13], [8, -9, 13], [9, -9, 13], [10, -9, 14], [11, -9, 14], [12, -5, 9]].forEach(([dx, dy, h]) => { q('#6a4878', dx, dy, 1, h); q('#8c6a9c', dx, dy, 1, 2); q('#452c52', dx, dy + h - 2, 1, 2); });
        q('#4c3258', -9, -4, 1, 8); q('#4c3258', -2, -2, 9, 1); q('#4c3258', 3, 2, 8, 1);
      }
    } });
    draw.sort((a, b) => a.y - b.y).forEach(d => d.f());
    ctx.restore();

    /* ---- darkness with holes cut by light sources ---- */
    const lights = [];
    for (const [n, x, y] of props) { const l = G.props[n].light; if (l) lights.push([x + l.x, y + l.y, l.r, l.a, l.warm, l.flicker]); if (n === 'fireplace' && r.id !== 'study') lights.push([x + 28, y + 36, 70, 0.85, 1, 1]); if (n === 'window' || n === 'tallwindow') lights.push([x + 16, y + 40, 46, 0.5, 0]); }
    for (const l of r.lights) lights.push([l[0], l[1], l[2], l[3], l[4]]);
    if (r.facade) for (const q of [[240, 110, 60], [160, 96, 40], [320, 96, 40], [424, 24, 40], [240, 52, 40]]) lights.push([q[0], q[1], q[2], 0.8, 1]);
    if (r.stairwell) lights.push([192, 16, 70, 0.95, 0]);
    if (r.dreamscape) lights.push([192, 60, 130, 0.9, 0]);
    for (const a of v.actors) if (a.me) lights.push([a.x, a.y - 12, 54, 0.62, 0]);
    lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, W, H);
    const dark = (v.dark != null ? v.dark : r.dark) * 0.74;
    lc.fillStyle = 'rgba(9,5,26,' + dark + ')'; lc.fillRect(0, 0, W, H);
    lc.globalCompositeOperation = 'destination-out';
    for (const [x, y, rad, a, warm, fl] of lights) {
      const sx = x - cx, sy = y - cy; if (sx < -rad || sx > W + rad || sy < -rad || sy > H + rad) continue;
      lc.globalAlpha = G.clamp(a * (fl && !calm() ? 0.9 + Math.sin(t * 9 + x) * 0.06 + Math.sin(t * 23 + y) * 0.04 : 1), 0, 1);
      lc.drawImage(glow(rad, '0,0,0'), Math.round(sx - rad), Math.round(sy - rad));
    }
    lc.globalAlpha = 1; ctx.drawImage(light, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, rad, a, warm] of lights) if (warm) { const sx = x - cx, sy = y - cy; if (sx < -rad || sx > W + rad || sy < -rad || sy > H + rad) continue; ctx.globalAlpha = 0.11 * a; ctx.drawImage(glow(rad, '255,160,130'), Math.round(sx - rad), Math.round(sy - rad)); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    /* ---- weather and particles ---- */
    if (r.fog && fx().fog) {
      ctx.globalAlpha = r.fog;
      for (let layer = 0; layer < 2; layer++) {
        const ox = -(((cx * (1 + layer * 0.2) + (calm() ? 0 : t * (5 + layer * 7))) % 256) + 256) % 256, oy = -(((cy + layer * 53) % 128) + 128) % 128;
        for (let x = ox; x < W; x += 256) for (let y = oy; y < H; y += 128) ctx.drawImage(fogTex, x | 0, y | 0);
      }
      ctx.globalAlpha = 1;
    }
    if (r.motes && fx().particles) {
      const n = calm() ? 14 : 36;
      for (let i = 0; i < n; i++) {
        const wx = G.hash(i, 21) * (W + 40), wy = G.hash(i, 22) * (H + 40);
        const drift = r.motes === 'fireflies' ? [Math.sin(t * 0.6 + i) * 18, Math.cos(t * 0.45 + i * 2) * 12] : r.motes === 'stars' ? [Math.sin(t * 0.2 + i) * 6, -t * (3 + i % 4)] : [Math.sin(t * 0.3 + i) * 8, t * (2 + i % 3)];
        const x = ((wx + drift[0] - cx) % (W + 40) + W + 40) % (W + 40) - 20, y = ((wy + drift[1] - cy) % (H + 40) + H + 40) % (H + 40) - 20;
        const a = 0.25 + 0.5 * Math.abs(Math.sin(t * (r.motes === 'fireflies' ? 1.4 : 0.6) + i * 3));
        if (r.motes === 'fireflies') { if (i % 2) continue; ctx.fillStyle = 'rgba(244,200,220,' + (a * 0.22).toFixed(2) + ')'; ctx.fillRect((x - 1) | 0, (y - 1) | 0, 3, 3); }
        ctx.fillStyle = 'rgba(240,224,248,' + (a * (r.motes === 'dust' ? 0.45 : 0.9)).toFixed(2) + ')'; ctx.fillRect(x | 0, y | 0, 1, 1);
      }
    }
    if (v.rain) G.drawRain(ctx, t, v.rain);
    if (v.flash > 0) { ctx.fillStyle = 'rgba(214,206,255,' + Math.min(0.55, v.flash) + ')'; ctx.fillRect(0, 0, W, H); }
    if (v.tint) { ctx.fillStyle = v.tint; ctx.fillRect(0, 0, W, H); }
    G.vignette(ctx);
  };

  let vg = null;
  G.vignette = function (ctx) {
    if (!fx().vignette) return;
    if (!vg) { vg = G.canvas(W, H); const c = vg.getContext('2d'); const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(6,3,16,0)'); g.addColorStop(1, 'rgba(6,3,16,0.66)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    ctx.drawImage(vg, 0, 0);
  };

  /* ---------- Victoria at her desk: her own sprite, seen side on, four times the size ---------- */
  function poly(c, col, pts) { // filled polygon on whole pixels
    let lo = 1e9, hi = -1e9; for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    c.fillStyle = col;
    for (let y = Math.floor(lo); y < hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= y + 0.5) !== (y2 <= y + 0.5)) xs.push(x1 + (y + 0.5 - y1) / (y2 - y1) * (x2 - x1)); }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) c.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
    }
  }
  function limb(c, col, x1, y1, x2, y2, w1, w2) {
    const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, dx = Math.cos(a) / 2, dy = Math.sin(a) / 2;
    poly(c, col, [[x1 + dx * w1, y1 + dy * w1], [x2 + dx * w2, y2 + dy * w2], [x2 - dx * w2, y2 - dy * w2], [x1 - dx * w1, y1 - dy * w1]]);
    for (const [x, y, w] of [[x1, y1, w1], [x2, y2, w2]]) ell(c, Math.round(x), Math.round(y), w / 2 - 0.5, w / 2 - 0.5, col);
  }
  const INK = '#140c1e';
  function deskPhone(c, t, o) { // the instrument, standing on the table top
    const x = 148 + (o.ringing ? Math.round(Math.sin(t * 40)) : 0);
    px(c, x - 1, 117, 30, 13, INK); px(c, x, 118, 28, 11, '#3a2c54'); px(c, x, 118, 28, 2, '#8a74b8');
    ell(c, x + 14, 124, 5, 3, '#d8c8e8'); ell(c, x + 14, 124, 2, 1, INK);
    if (!o.phone) { px(c, x - 4, 109, 36, 7, INK); ell(c, x, 115, 6, 5, INK); ell(c, x + 28, 115, 6, 5, INK); px(c, x - 3, 110, 34, 3, '#5a4680'); px(c, x - 3, 110, 34, 1, '#a892d0'); }
    if (o.ringing) for (let i = 0; i < 3; i++) { const k = Math.floor(t * 8 + i) % 3; px(c, x - 8 - k * 3, 106 + i * 6, 4, 1, '#f4e8ff'); px(c, x + 32 + k * 3, 106 + i * 6, 4, 1, '#f4e8ff'); }
  }
  function deskTable(c) {
    ell(c, 182, 168, 140, 6, 'rgba(8,4,16,0.55)');
    for (const x of [78, 288]) { px(c, x - 4, 114 + 28, 7, 20, '#3a2234'); } // back legs
    poly(c, INK, [[66, 121], [316, 121], [330, 141], [52, 141]]);
    poly(c, '#8a5a52', [[67, 122], [315, 122], [328, 140], [54, 140]]); // the top
    px(c, 68, 122, 246, 1, '#b98476'); for (const [x, y, w] of [[84, 128, 40], [190, 135, 56], [266, 126, 30], [100, 136, 24]]) px(c, x, y, w, 1, '#77493f');
    px(c, 52, 141, 278, 11, INK); px(c, 53, 141, 276, 9, '#5e3844'); px(c, 53, 141, 276, 1, '#d09a84'); // front edge
    px(c, 82, 143, 54, 6, '#4a2a38'); px(c, 105, 145, 8, 2, '#e8c080'); // drawer
    for (const x of [58, 314]) { px(c, x - 1, 152, 11, 19, INK); px(c, x, 151, 9, 19, '#55323e'); px(c, x, 151, 2, 19, '#7a4a52'); }
  }
  function deskWoman(c, t, o) {
    const phone = !!o.phone, blink = (t % 4.2) < 0.12, s = 4;
    const spr = G.sprite('victoria', 'left', 'sit', blink, phone && G.ui.speaking === 'victoria' && Math.floor(t * 8) % 2 === 0), ox = 258, oy = 66, p = G.people.victoria;
    // chair: back post, seat and legs
    px(c, ox + 55, oy + 40, 9, 62, INK); px(c, ox + 56, oy + 41, 7, 60, '#4a2c42'); px(c, ox + 56, oy + 41, 2, 60, '#7a4a62');
    px(c, ox + 12, oy + 82, 52, 8, INK); px(c, ox + 13, oy + 83, 50, 6, '#5e3850');
    px(c, ox + 15, oy + 90, 6, 15, '#3a2234'); px(c, ox + 56, oy + 90, 6, 15, '#3a2234');
    c.drawImage(spr, ox, oy, 18 * s, 26 * s);
    const dot = (col, x, y, w, h) => px(c, ox + x * s, oy + y * s, w * s, h * s, col);
    if (phone) { // handset from ear to mouth, pale against her hair, her hand under the ear
      const at = (x, y) => [ox + x * s, oy + y * s];
      limb(c, INK, ...at(10.4, 9.6), ...at(6.6, 13.6), 10, 10); limb(c, '#b8a4e0', ...at(10.4, 9.6), ...at(6.6, 13.6), 6, 6);
      ell(c, ...at(10.6, 9.6), 8, 8, INK); ell(c, ...at(10.6, 9.6), 6, 6, '#b8a4e0'); ell(c, ...at(6.4, 13.6), 7, 7, INK); ell(c, ...at(6.4, 13.6), 5, 5, '#b8a4e0');
      dot(INK, 8.5, 11.5, 3.5, 3); dot(p.skin, 9, 12, 2.5, 2);
      limb(c, INK, ox + 40, oy + 68, ox + 38, oy + 55, 12, 10); limb(c, p.coatS, ox + 40, oy + 68, ox + 38, oy + 56, 9, 7);
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(ox + 29, oy + 62); c.bezierCurveTo(ox + 8, oy + 100, ox - 70, oy + 86, 176, 126); c.stroke();
    } else { // forearm resting on the table
      limb(c, INK, ox + 38, oy + 64, ox + 6, oy + 68, 14, 11); limb(c, p.coatS, ox + 38, oy + 64, ox + 8, oy + 68, 11, 8);
      px(c, ox - 4, oy + 64, 12, 9, INK); px(c, ox - 3, oy + 65, 10, 7, p.skin);
    }
  }

  G.draw = { poly, limb, ell, px };

  /* ---------------- illustrated cinematic scenes ---------------- */
  G.scenes = {
    /* Victoria's desk on a rainy night */
    desk(ctx, t, o) {
      px(ctx, 0, 0, W, H, '#17112c'); for (let x = 6; x < W; x += 14) px(ctx, x, 0, 5, 150, '#1b1434');
      px(ctx, 0, 146, W, H - 146, '#241626'); px(ctx, 0, 146, W, 2, '#3c2640'); for (let x = 0; x < W; x += 44) { px(ctx, x + 6, 158 + (x % 3) * 4, 30, 1, '#170d1c'); }
      ctx.save(); ctx.translate(0, -12);
      px(ctx, 218, 14, 128, 112, '#3a2a48'); px(ctx, 224, 20, 116, 100, '#1a2150');
      for (let x = 224; x < 340; x += 9) { const h = 14 + G.hash(x, 1) * 26; px(ctx, x, 120 - h, 9, h, '#10143a'); if (G.hash(x, 2) > 0.55) px(ctx, x + 3, 126 - h, 2, 3, '#e8b8a0'); }
      ell(ctx, 312, 42, 10, 10, '#c8c0ec');
      G.drawRain(ctx, t, 0.8, [224, 20, 116, 100]);
      for (let i = 0; i < 26; i++) { const x = 226 + G.hash(i, 4) * 112, y = 22 + (G.hash(i, 5) * 96 + t * (3 + G.hash(i, 6) * 9)) % 94; px(ctx, x, y, 1, 3, '#8a90d0'); }
      px(ctx, 280, 20, 4, 100, '#3a2a48'); px(ctx, 224, 68, 116, 4, '#3a2a48'); px(ctx, 212, 124, 140, 6, '#4a3658');
      px(ctx, 204, 10, 18, 122, '#3c1f40'); px(ctx, 342, 10, 18, 122, '#3c1f40'); px(ctx, 208, 10, 3, 122, '#55305a'); px(ctx, 348, 10, 3, 122, '#55305a');
      px(ctx, 30, 30, 70, 46, '#3a2840'); px(ctx, 33, 33, 64, 40, '#241a38'); for (const q of [[38, 38, 18, 22], [60, 42, 14, 18], [78, 36, 15, 24]]) { px(ctx, q[0], q[1], q[2], q[3], '#b8a8b8'); px(ctx, q[0] + 2, q[1] + 2, q[2] - 4, q[3] - 8, '#5a4a66'); px(ctx, q[0] + q[2] / 2, q[1] - 1, 2, 2, '#c87a98'); }
      ctx.restore();
      deskTable(ctx);
      // newspaper, lying flat on the top
      poly(ctx, INK, [[199, 124], [251, 124], [258, 139], [202, 139]]); poly(ctx, '#d8ccd0', [[200, 125], [250, 125], [256, 138], [203, 138]]);
      px(ctx, 204, 127, 44, 2, '#4a3c50'); px(ctx, 206, 131, 14, 6, '#6a5a70'); for (let y = 131; y < 137; y += 2) px(ctx, 225, y, 24, 1, '#7a6a7c');
      // lamp, its foot on the table, and the light it throws on the top
      poly(ctx, 'rgba(255,200,160,0.2)', [[98, 122], [148, 122], [166, 140], [86, 140]]);
      ell(ctx, 87, 128, 13, 4, INK); ell(ctx, 87, 127, 11, 3, '#8a6a5c'); px(ctx, 85, 82, 4, 45, '#8a6a5c'); px(ctx, 87, 79, 26, 4, '#8a6a5c');
      for (let i = 0; i < 15; i++) px(ctx, 108 - i * 0.7, 77 + i, 16 + i * 1.4, 1, i < 3 ? '#c98a98' : '#e6b0a8'); px(ctx, 99, 92, 34, 2, '#fff0e0');
      // tea
      px(ctx, 123, 115, 15, 17, INK); px(ctx, 124, 116, 13, 15, '#7a3a58'); px(ctx, 138, 119, 4, 8, '#7a3a58'); px(ctx, 125, 116, 11, 2, '#e8d8ee');
      for (let i = 0; i < 3; i++) px(ctx, 129 + Math.sin(t * 1.5 + i * 2) * 3, 108 - i * 7, 1, 4, 'rgba(232,216,238,0.35)');
      deskPhone(ctx, t, o || {});
      if (!(o && o.noWoman)) deskWoman(ctx, t, o || {});
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.16 + Math.sin(t * 7) * 0.006; ctx.drawImage(glow(130, '255,170,140'), 6, 30); ctx.globalAlpha = 0.14; ctx.drawImage(glow(70, '255,190,160'), 80, 58);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      G.vignette(ctx);
    },

    /* Blackpine House among the pines: menu and ending. rise: 0..1 pans to the sky. */
    exterior(ctx, t, o) {
      const rise = o.rise || 0, zoom = 1 - rise * 0.62;
      const sky = [['#070716', 0], ['#121034', 1], ['#1e1a4c', 2], ['#33266a', 3], ['#543a7c', 4], ['#8a5a8c', 5]];
      for (let y = 0; y < H; y += 2) {
        const v = G.clamp((y / H) * 6 * (1 - rise * 0.6) - rise * 0.4, 0, 5), k = Math.floor(v), f = v - k;
        px(ctx, 0, y, W, 2, sky[k][0]);
        if (k < 5) for (let x = 0; x < W; x += 2) if (f > (((x >> 1) & 1) * 2 + ((y >> 1) & 1) * 3) % 4 / 4 + 0.125) px(ctx, x, y, 2, 2, sky[k + 1][0]);
      }
      for (let i = 0; i < 150; i++) { const x = G.hash(i, 31) * W, y = (G.hash(i, 32) * 200 + rise * 60) % H; if (y > 130 + rise * 80) continue; const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + i)); px(ctx, x, y, 1, 1, 'rgba(232,220,248,' + a.toFixed(2) + ')'); }
      const my = 44 + rise * 46, mx = o.menu ? 318 : 292;
      ctx.globalAlpha = 0.35; ctx.drawImage(glow(60, '190,160,230'), mx - 60, my - 60); ctx.globalAlpha = 1;
      ell(ctx, mx, my, 17, 17, '#e8d8ee'); ell(ctx, mx - 4, my - 4, 11, 11, '#f6eef8'); ell(ctx, mx + 6, my + 3, 3, 3, '#cfbcdc');
      const drop = rise * 52;
      const ridge = (base, amp, col, seed, step, th) => { for (let x = -10; x < W + 10; x += step) { const h = th * (0.6 + G.hash(x, seed) * 0.8), y = base + drop + Math.sin(x / 60 + seed) * amp; for (let i = 0; i < h; i += 1) { const w = 1 + i * (step / h) * 1.5; px(ctx, x - w / 2, y - h + i, w, 1, col); } px(ctx, x - step, y, step * 2, H, col); } };
      ridge(150, 10, '#2a2258', 1, 9, 22);
      ctx.save(); const hx = o.menu ? 262 : 192, hy = 172 + drop * 0.1; ctx.translate(hx, hy); ctx.scale(zoom, zoom);
      const block = (x, y, w, h) => { px(ctx, x, y, w, h, '#17122e'); px(ctx, x, y, 2, h, '#2c2450'); };
      const roof = (cx, y, half, h) => { for (let i = 0; i < h; i++) { px(ctx, cx - half * i / h, y + i, half * 2 * i / h, 1, '#0e0a22'); px(ctx, cx + half * i / h - 1, y + i, 1, 1, '#5a4a8c'); } px(ctx, cx, y - 6, 1, 6, '#5a4a8c'); };
      block(-78, -44, 156, 44); roof(-44, -66, 38, 22); roof(44, -66, 38, 22); block(-92, -58, 24, 58); roof(-80, -84, 17, 26); block(68, -58, 24, 58); roof(80, -84, 17, 26); block(-24, -68, 48, 68); roof(0, -96, 30, 28);
      const lit = [[-84, -46, 0], [-84, -26, 1], [-62, -34, 1], [-48, -34, 0], [-34, -34, 0], [-62, -14, 0], [-48, -14, 1], [30, -34, 0], [44, -34, 1], [58, -34, 0], [44, -14, 0], [58, -14, 1], [74, -46, 0], [74, -26, 0], [-14, -56, 0], [-2, -58, 2], [10, -56, 0], [-14, -32, 0], [10, -32, 1]];
      lit.forEach(([x, y, k], i) => { const on = k === 1 || (k === 2 && !o.dawn && Math.sin(t * 0.35) > -0.6); px(ctx, x, y, 6, 10, on ? '#f0b890' : '#060414'); if (on) px(ctx, x + 1, y + 1, 4, 3, '#ffe0b8'); px(ctx, x + 2, y, 1, 10, '#17122e'); });
      px(ctx, -8, -18, 16, 18, '#060414'); px(ctx, -12, -20, 24, 3, '#3a3060');
      ctx.restore();
      ridge(172, 8, '#161234', 2, 13, 34);
      // lake of mist and a path to the door
      if (!rise) { for (let i = 0; i < 26; i++) px(ctx, hx - 4 - i * 2.4, 174 + i * 1.7, 8 + i * 4.8, 2, '#221a42'); }
      ridge(214, 6, '#0b0920', 3, 22, 62);
      ctx.globalAlpha = 0.9;
      for (let layer = 0; layer < 2; layer++) { const ox = -((t * (6 + layer * 5) + layer * 90) % 256); for (let x = ox; x < W; x += 256) ctx.drawImage(fogTex, x | 0, (130 + layer * 30 + drop) | 0); }
      ctx.globalAlpha = 1;
      if (o.walker != null) { const spr = G.sprite('victoria', 'up', Math.floor(t * 3) % 2 ? 'a' : 'b'); const s = 1.4 - o.walker * 0.9; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, o.walker - 0.7) * 3; ctx.translate(192, 214 - o.walker * 36 + drop); ctx.scale(s, s); ctx.drawImage(o.walker < 1 ? G.sprite('victoria', 'down', spr && Math.floor(t * 3) % 2 ? 'a' : 'b') : spr, -9, -25); ctx.restore(); }
      if (o.rain) G.drawRain(ctx, t, o.rain);
      G.vignette(ctx);
    },

    black(ctx) { px(ctx, 0, 0, W, H, '#000'); }
  };
})();
