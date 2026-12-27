'use strict';
/* Every piece of furniture and scenery, drawn to its own small canvas.
   foot = solid rectangle inside the sprite; flat = drawn beneath characters. */
(function () {
  const OUT = '#120c1f';
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t <= 0) continue; const w = rx * Math.sqrt(t); c.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1); } };
  const wood = '#4a2f42', woodS = '#31202f', woodH = '#6a4658', woodHH = '#8a5e6c';
  const gold = '#c49a78', goldS = '#8a6a5c', cloth = '#6a3458', clothS = '#4a2440', clothH = '#8c4a70';
  const lav = '#9a86c0', pale = '#e8d8ee', navy = '#222a52', paper = '#d9ccd4';
  const BOOKS = ['#7a3a58', '#3f4a78', '#5c3f74', '#8a6a70', '#2f5660', '#a0788c', '#4a3050', '#b39a8a'];

  const P = {};
  const def = (name, w, h, foot, draw, extra) => { P[name] = Object.assign({ w, h, foot, draw }, extra || {}); };

  function books(c, x, y, w, seed) {
    let bx = x, i = 0;
    while (bx < x + w - 1) {
      const r = G.hash(seed, i++), bw = 2 + Math.floor(r * 2), bh = 7 + Math.floor(G.hash(i, seed) * 4);
      if (r > 0.9) { bx += 3; continue; }
      const col = BOOKS[Math.floor(G.hash(seed + i, 7) * BOOKS.length)];
      px(c, bx, y + 11 - bh, Math.min(bw, x + w - bx), bh, col);
      px(c, bx, y + 13 - bh, Math.min(bw, x + w - bx), 1, gold);
      bx += bw;
    }
  }
  def('bookshelf', 48, 52, [0, 36, 48, 16], (c, o) => {
    px(c, 0, 0, 48, 52, woodS); px(c, 1, 1, 46, 3, woodH); px(c, 0, 0, 48, 1, woodHH);
    for (let r = 0; r < 3; r++) { const y = 6 + r * 15; px(c, 3, y, 42, 12, '#1a1022'); books(c, 4, y, 40, (o.seed || 1) * 13 + r); px(c, 2, y + 12, 44, 2, woodH); }
    px(c, 0, 50, 48, 2, OUT);
  });
  def('cabinet', 32, 40, [0, 26, 32, 14], c => { px(c, 0, 0, 32, 40, wood); px(c, 0, 0, 32, 2, woodHH); for (let r = 0; r < 3; r++) { px(c, 3, 5 + r * 11, 26, 9, woodS); px(c, 13, 8 + r * 11, 6, 2, gold); px(c, 11, 11 + r * 11, 10, 2, paper); } });
  def('desk', 48, 30, [1, 12, 46, 17], c => { px(c, 0, 6, 48, 10, woodH); px(c, 0, 6, 48, 1, woodHH); px(c, 2, 16, 44, 13, wood); px(c, 4, 18, 12, 9, woodS); px(c, 32, 18, 12, 9, woodS); px(c, 8, 21, 4, 1, gold); px(c, 36, 21, 4, 1, gold); px(c, 18, 16, 12, 13, '#150e1f'); px(c, 14, 8, 14, 6, paper); px(c, 16, 10, 9, 1, goldS); px(c, 16, 12, 7, 1, goldS); px(c, 36, 3, 2, 8, goldS); ell(c, 37, 3, 5, 3, gold); px(c, 33, 4, 9, 1, pale); px(c, 6, 8, 4, 4, navy); });
  def('table', 40, 26, [1, 8, 38, 17], c => { px(c, 0, 4, 40, 10, woodH); px(c, 0, 4, 40, 1, woodHH); px(c, 2, 14, 36, 3, woodS); px(c, 3, 17, 3, 9, wood); px(c, 34, 17, 3, 9, wood); });
  def('longtable', 160, 46, [2, 10, 156, 34], c => {
    px(c, 0, 6, 160, 30, '#cfc0d2'); px(c, 0, 6, 160, 2, pale); px(c, 0, 36, 160, 7, '#9a86a8'); for (let x = 6; x < 160; x += 14) px(c, x, 37, 2, 6, '#7a688e');
    px(c, 4, 43, 4, 3, woodS); px(c, 152, 43, 4, 3, woodS); px(c, 10, 18, 140, 6, clothS);
    for (let x = 16; x < 150; x += 26) { ell(c, x, 13, 6, 3, '#f4ecf6'); ell(c, x, 13, 3, 1.5, '#b9a8c4'); ell(c, x + 8, 30, 6, 3, '#f4ecf6'); ell(c, x + 8, 30, 3, 1.5, '#b9a8c4'); px(c, x + 9, 9, 2, 5, lav); px(c, x - 2, 27, 2, 5, cloth); }
    for (const x of [44, 80, 116]) { px(c, x - 4, 20, 9, 2, gold); px(c, x, 12, 1, 9, gold); px(c, x - 4, 14, 1, 7, gold); px(c, x + 4, 14, 1, 7, gold); for (const dx of [-4, 0, 4]) { px(c, x + dx, dx ? 10 : 8, 1, 4, pale); px(c, x + dx, dx ? 8 : 6, 1, 2, '#ffd9a8'); } }
  });
  def('worktable', 160, 46, [2, 10, 156, 34], c => {
    px(c, 0, 6, 160, 30, woodH); px(c, 0, 6, 160, 2, woodHH); for (let y = 14; y < 36; y += 7) px(c, 2, y, 156, 1, wood); px(c, 0, 36, 160, 5, woodS); px(c, 5, 41, 5, 5, woodS); px(c, 150, 41, 5, 5, woodS);
    for (let i = 0; i < 11; i++) { const x = 6 + i * 13 + G.hash(i, 3) * 6, y = 10 + G.hash(i, 7) * 18; px(c, x, y, 11, 8, i % 3 ? paper : '#bcaab8'); px(c, x + 2, y + 2, 7, 1, goldS); px(c, x + 2, y + 4, 5, 1, goldS); }
    px(c, 62, 12, 14, 10, cloth); px(c, 63, 13, 12, 1, gold); px(c, 120, 16, 18, 12, '#5c4a70'); px(c, 122, 14, 16, 3, '#76586a'); px(c, 30, 24, 8, 2, pale);
  });
  def('chair', 14, 22, [2, 10, 10, 10], (c, o) => { if (o.back === 'n') { px(c, 2, 0, 10, 12, wood); px(c, 4, 2, 6, 8, cloth); px(c, 1, 12, 12, 5, clothH); px(c, 2, 17, 2, 5, woodS); px(c, 10, 17, 2, 5, woodS); } else { px(c, 1, 8, 12, 5, clothH); px(c, 2, 12, 10, 8, wood); px(c, 4, 13, 6, 5, cloth); px(c, 2, 20, 2, 2, woodS); px(c, 10, 20, 2, 2, woodS); } });
  def('armchair', 28, 28, [1, 12, 26, 15], (c, o) => { const a = o.color || cloth; px(c, 4, 0, 20, 14, a); px(c, 4, 0, 20, 2, clothH); px(c, 6, 3, 16, 9, clothS); px(c, 0, 10, 6, 15, a); px(c, 22, 10, 6, 15, a); px(c, 0, 10, 6, 2, clothH); px(c, 22, 10, 6, 2, clothH); px(c, 6, 14, 16, 9, clothH); px(c, 6, 21, 16, 2, clothS); px(c, 2, 25, 3, 3, woodS); px(c, 23, 25, 3, 3, woodS); });
  def('sofa', 56, 28, [1, 12, 54, 15], c => { px(c, 3, 0, 50, 13, cloth); px(c, 3, 0, 50, 2, clothH); for (let x = 10; x < 50; x += 10) px(c, x, 5, 1, 1, gold); px(c, 0, 9, 7, 16, clothS); px(c, 49, 9, 7, 16, clothS); px(c, 7, 13, 42, 10, clothH); px(c, 27, 13, 2, 10, cloth); px(c, 2, 25, 3, 3, woodS); px(c, 51, 25, 3, 3, woodS); px(c, 10, 8, 12, 8, lav); });
  def('bed', 40, 52, [1, 8, 38, 43], (c, o) => { const q = o.color || '#4a3a78'; px(c, 0, 0, 40, 14, wood); px(c, 0, 0, 40, 2, woodHH); px(c, 3, 3, 34, 8, woodS); px(c, 1, 10, 38, 38, '#d8cbdc'); px(c, 5, 11, 13, 8, pale); px(c, 22, 11, 13, 8, pale); px(c, 1, 22, 38, 26, q); px(c, 1, 22, 38, 3, '#e4d8e8'); for (let y = 28; y < 46; y += 7) for (let x = 5; x < 36; x += 8) px(c, x + (y % 2) * 3, y, 2, 2, lav); px(c, 1, 45, 38, 3, navy); px(c, 0, 46, 40, 6, woodS); });
  def('nightstand', 16, 24, [0, 12, 16, 11], c => { px(c, 0, 10, 16, 3, woodHH); px(c, 1, 13, 14, 11, wood); px(c, 3, 15, 10, 5, woodS); px(c, 7, 17, 2, 1, gold); px(c, 7, 4, 2, 7, goldS); px(c, 4, 0, 8, 5, '#e8b9a8'); px(c, 3, 4, 10, 1, pale); }, { light: { x: 8, y: 5, r: 46, a: 0.8, warm: true } });
  def('wardrobe', 34, 54, [0, 40, 34, 14], c => { px(c, 0, 2, 34, 52, wood); px(c, 0, 0, 34, 4, woodH); px(c, 0, 0, 34, 1, woodHH); px(c, 3, 7, 13, 40, woodS); px(c, 18, 7, 13, 40, woodS); px(c, 4, 8, 11, 38, wood); px(c, 19, 8, 11, 38, wood); px(c, 14, 26, 2, 5, gold); px(c, 18, 26, 2, 5, gold); px(c, 0, 50, 34, 4, woodS); });
  def('vanity', 32, 44, [0, 30, 32, 13], c => { ell(c, 16, 11, 10, 12, gold); ell(c, 16, 11, 8, 10, '#3a4474'); px(c, 11, 5, 3, 8, '#7a88c0'); px(c, 0, 24, 32, 7, woodH); px(c, 0, 24, 32, 1, woodHH); px(c, 2, 31, 28, 6, wood); px(c, 3, 37, 3, 7, woodS); px(c, 26, 37, 3, 7, woodS); px(c, 5, 20, 3, 5, '#c87aa0'); px(c, 10, 22, 4, 3, pale); px(c, 23, 19, 3, 6, lav); });
  def('lamp', 16, 44, [4, 36, 8, 6], c => { px(c, 7, 10, 2, 30, goldS); px(c, 3, 40, 10, 3, goldS); for (let i = 0; i < 10; i++) px(c, 4 - i / 3, i, 8 + i * 0.66, 1, i < 2 ? '#c98a98' : '#e6b0a8'); px(c, 1, 10, 14, 1, pale); }, { light: { x: 8, y: 10, r: 68, a: 0.95, warm: true } });
  def('tablelamp', 14, 18, null, c => { px(c, 6, 8, 2, 8, goldS); px(c, 3, 16, 8, 2, goldS); for (let i = 0; i < 8; i++) px(c, 3 - i / 4, i, 8 + i / 2, 1, '#e6b0a8'); }, { light: { x: 7, y: 7, r: 54, a: 0.9, warm: true } });
  def('candle', 10, 26, [2, 20, 6, 5], c => { px(c, 4, 8, 2, 14, gold); px(c, 2, 22, 6, 3, goldS); px(c, 3, 8, 4, 2, gold); px(c, 4, 3, 2, 5, pale); px(c, 4, 0, 2, 3, '#ffd9a8'); }, { light: { x: 5, y: 2, r: 38, a: 0.75, warm: true, flicker: true } });
  def('fireplace', 56, 48, [0, 32, 56, 15], (c, o) => { px(c, 0, 6, 56, 42, '#5a5070'); px(c, 0, 4, 56, 5, '#8a7aa0'); px(c, 0, 4, 56, 1, pale); for (let y = 12; y < 46; y += 8) for (let x = (y % 16 ? 0 : 6); x < 56; x += 12) px(c, x, y, 1, 7, '#3c3452'); px(c, 10, 18, 36, 30, '#150c1c'); px(c, 8, 16, 40, 3, '#8a7aa0'); if (o.lit) { for (let i = 0; i < 16; i++) { const h = 6 + G.hash(i, 3) * 14; px(c, 16 + i * 1.6, 44 - h, 2, h, '#c2607a'); px(c, 16 + i * 1.6, 44 - h * 0.6, 2, h * 0.6, '#f0a088'); } } px(c, 14, 43, 28, 3, woodS); px(c, 22, 0, 12, 5, gold); px(c, 27, 1, 2, 2, navy); }, { light: null });
  def('painting', 26, 22, null, (c, o) => { px(c, 0, 0, 26, 22, goldS); px(c, 1, 1, 24, 20, gold); px(c, 3, 3, 20, 16, '#1c2248'); if (o.kind === 'lake') { px(c, 3, 11, 20, 8, '#34487a'); ell(c, 17, 7, 3, 3, pale); px(c, 6, 13, 10, 1, lav); for (const x of [4, 7, 20]) px(c, x, 7, 2, 5, '#0f1430'); } else if (o.kind === 'portrait') { ell(c, 13, 9, 4, 5, '#d9b0a3'); ell(c, 13, 6, 5, 3, '#3a2438'); px(c, 7, 14, 12, 5, o.color || cloth); } else { px(c, 3, 13, 20, 6, '#2c2a50'); px(c, 8, 8, 9, 7, '#120c1f'); px(c, 11, 10, 2, 2, '#ffd9a8'); ell(c, 19, 6, 2, 2, pale); } });
  def('portrait_family', 58, 40, null, c => { px(c, 0, 0, 58, 40, goldS); px(c, 1, 1, 56, 38, gold); px(c, 4, 4, 50, 32, '#231a38'); const f = (x, y, hair, dress, big) => { px(c, x - 6, y + 8, 12, 36 - y - 8, dress); ell(c, x, y + 3, 4, 5, '#d9b0a3'); ell(c, x, y, 5, 3, hair); px(c, x - 2, y + 3, 1, 1, OUT); px(c, x + 1, y + 3, 1, 1, OUT); if (big) { px(c, x - 5, y, 2, 10, hair); px(c, x + 3, y, 2, 10, hair); } }; f(18, 10, '#b9b4c4', '#2c2438'); f(38, 11, '#8a5f58', '#8c4a70', true); f(28, 17, '#8a5f58', '#5c6a98', true); px(c, 20, 37, 18, 2, pale); });
  def('window', 28, 34, null, (c, o) => { px(c, 0, 0, 28, 34, woodS); px(c, 2, 2, 24, 29, o.dawn ? '#8a6a98' : '#2a3468'); px(c, 2, 20, 24, 11, o.dawn ? '#5a4a78' : '#1a2048'); ell(c, 19, 9, 4, 4, o.dawn ? '#f4c8c0' : pale); for (let x = 3; x < 25; x += 4) { const h = 5 + G.hash(x, 2) * 8; for (let i = 0; i < h; i++) px(c, x - i / 4, 31 - h + i, 1 + i / 2, 1, '#0d1030'); } px(c, 13, 2, 2, 29, woodH); px(c, 2, 15, 24, 2, woodH); px(c, 0, 31, 28, 3, woodHH); px(c, 2, 2, 4, 29, clothS); px(c, 22, 2, 4, 29, clothS); px(c, 3, 2, 1, 29, cloth); px(c, 23, 2, 1, 29, cloth); }, { moon: true });
  def('tallwindow', 34, 46, null, c => { px(c, 0, 8, 34, 38, '#5a4a70'); ell(c, 17, 12, 17, 12, '#5a4a70'); ell(c, 17, 13, 14, 10, '#34407a'); px(c, 3, 13, 28, 31, '#2a3468'); px(c, 3, 30, 28, 14, '#1c2450'); ell(c, 24, 15, 4, 4, pale); px(c, 16, 3, 2, 41, '#8a7aa0'); px(c, 3, 24, 28, 2, '#8a7aa0'); px(c, 0, 43, 34, 3, '#8a7aa0'); }, { moon: true });
  def('mirror', 22, 40, null, c => { ell(c, 11, 20, 11, 20, gold); ell(c, 11, 20, 9, 18, '#283060'); for (let i = 0; i < 16; i++) px(c, 5 + i / 2, 30 - i, 2, 1, '#6a78b0'); });
  def('clock', 20, 56, [1, 42, 18, 13], c => { px(c, 3, 0, 14, 56, wood); px(c, 1, 2, 18, 20, woodH); px(c, 2, 0, 16, 2, woodHH); ell(c, 10, 12, 7, 7, pale); px(c, 10, 7, 1, 6, OUT); px(c, 10, 12, 4, 1, OUT); px(c, 6, 26, 8, 20, '#1a1022'); px(c, 9, 26, 2, 12, goldS); ell(c, 10, 40, 3, 3, gold); px(c, 1, 50, 18, 6, woodS); });
  def('piano', 64, 46, [2, 18, 60, 26], c => { px(c, 0, 4, 64, 26, '#191026'); px(c, 2, 4, 60, 2, '#5a4a78'); px(c, 4, 8, 24, 1, '#3a2c54'); px(c, 2, 24, 60, 8, '#e8dcea'); for (let x = 5; x < 60; x += 4) if ((x / 4 | 0) % 7 !== 2) px(c, x, 24, 2, 5, OUT); px(c, 0, 32, 64, 3, '#2a1c3c'); px(c, 4, 35, 5, 11, '#191026'); px(c, 55, 35, 5, 11, '#191026'); px(c, 24, 12, 16, 10, paper); px(c, 26, 14, 11, 1, goldS); px(c, 26, 17, 12, 1, goldS); });
  def('chandelier', 52, 34, null, c => { px(c, 25, 0, 2, 14, goldS); ell(c, 26, 18, 6, 5, gold); px(c, 4, 19, 44, 2, goldS); for (const x of [4, 14, 36, 46]) { px(c, x, 13, 2, 7, pale); px(c, x, 10, 2, 3, '#8a7aa0'); px(c, x - 1, 22, 1, 5, lav); px(c, x + 2, 22, 1, 8, lav); } for (let x = 20; x < 34; x += 3) px(c, x, 23, 1, 6 + (x % 2) * 3, '#bfaedc'); px(c, 6, 9, 10, 1, '#8a7aa0'); }, { over: true });
  def('sheet', 40, 34, [2, 14, 36, 19], (c, o) => { const h = o.seed || 1; ell(c, 20, 16, 14 + h % 3, 11, '#a89ac0'); px(c, 4, 16, 32, 16, '#a89ac0'); for (let x = 6; x < 36; x += 7) px(c, x, 18 + G.hash(x, h) * 4, 2, 14, '#776894'); ell(c, 16, 10, 7, 4, '#c6bad8'); for (let x = 4; x < 36; x += 5) px(c, x, 32, 3, 2, '#776894'); });
  def('crate', 22, 24, [0, 10, 22, 13], c => { px(c, 0, 4, 22, 20, '#5c4050'); px(c, 0, 4, 22, 3, '#7a5864'); for (let i = 0; i < 18; i++) px(c, 2 + i, 8 + i * 0.8, 2, 2, '#402a3c'); px(c, 0, 4, 2, 20, '#402a3c'); px(c, 20, 4, 2, 20, '#402a3c'); px(c, 0, 22, 22, 2, '#402a3c'); });
  def('crates', 40, 40, [0, 24, 40, 15], c => { const b = (x, y, s) => { px(c, x, y, s, s, '#5c4050'); px(c, x, y, s, 3, '#7a5864'); px(c, x + 2, y + 5, s - 4, s - 7, '#4a3244'); }; b(0, 18, 22); b(20, 22, 18); b(8, 2, 17); });
  def('trunk', 30, 20, [0, 6, 30, 13], c => { px(c, 0, 4, 30, 16, '#4c2c40'); ell(c, 15, 6, 15, 5, '#6a3e54'); for (const x of [4, 24]) px(c, x, 2, 2, 18, gold); px(c, 13, 9, 4, 4, gold); });
  def('shelf', 40, 40, [0, 28, 40, 11], c => { px(c, 0, 0, 3, 40, woodS); px(c, 37, 0, 3, 40, woodS); for (let y = 10; y < 40; y += 12) { px(c, 0, y, 40, 3, woodH); for (let x = 4; x < 34; x += 9) { const r = G.hash(x, y); px(c, x, y - 4 - r * 4, 6, 4 + r * 4, r > 0.5 ? '#5c4a70' : '#76586a'); } } });
  def('ledger', 14, 12, null, c => { px(c, 0, 2, 14, 10, cloth); px(c, 1, 3, 6, 8, paper); px(c, 7, 3, 6, 8, pale); for (let y = 4; y < 10; y += 2) { px(c, 2, y, 4, 1, goldS); px(c, 8, y, 4, 1, goldS); } }, { glint: true });
  def('paper', 10, 10, null, c => { px(c, 1, 1, 8, 9, paper); px(c, 2, 3, 6, 1, goldS); px(c, 2, 5, 5, 1, goldS); px(c, 2, 7, 6, 1, goldS); px(c, 7, 1, 2, 2, '#a89ac0'); }, { glint: true });
  def('photo', 10, 12, null, c => { px(c, 0, 0, 10, 12, gold); px(c, 1, 1, 8, 10, '#8a86a8'); ell(c, 5, 5, 2, 3, '#d9c4cc'); px(c, 2, 8, 6, 3, '#4a3a5e'); }, { glint: true });
  def('key', 10, 6, null, c => { ell(c, 2.5, 3, 2.5, 2.5, gold); px(c, 2, 3, 1, 1, OUT); px(c, 4, 2, 6, 2, gold); px(c, 7, 4, 1, 2, gold); px(c, 9, 4, 1, 2, gold); }, { glint: true });
  def('phone', 14, 10, null, c => { px(c, 1, 4, 12, 6, '#191026'); px(c, 0, 1, 14, 3, '#191026'); ell(c, 7, 7, 3, 2.5, '#8a7aa0'); px(c, 0, 0, 3, 3, '#2a1c3c'); px(c, 11, 0, 3, 3, '#2a1c3c'); });
  def('plant', 20, 34, [4, 24, 12, 9], c => { px(c, 5, 24, 10, 10, '#7a4a58'); px(c, 4, 24, 12, 3, '#9a6270'); for (let i = 0; i < 9; i++) { const x = 3 + G.hash(i, 9) * 14, y = 2 + G.hash(i, 4) * 16; for (let t = 0; t < 8; t++) px(c, G.lerp(10, x, t / 8), G.lerp(24, y, t / 8), 1, 2, '#3a4a58'); px(c, x - 1, y, 3, 2, '#56687a'); } });
  def('coatrack', 16, 44, [4, 36, 8, 7], c => { px(c, 7, 2, 2, 38, wood); px(c, 2, 4, 12, 2, woodH); px(c, 2, 40, 12, 3, wood); px(c, 1, 6, 7, 20, navy); px(c, 2, 7, 2, 18, '#34407a'); });
  def('suitcase', 22, 14, [0, 4, 22, 9], c => { px(c, 0, 3, 22, 11, '#5a3450'); px(c, 0, 3, 22, 2, '#7a4a68'); px(c, 8, 0, 6, 3, goldS); px(c, 4, 3, 2, 11, gold); px(c, 16, 3, 2, 11, gold); });
  def('typewriter', 16, 12, null, c => { px(c, 3, 0, 10, 5, paper); px(c, 1, 4, 14, 8, '#2a2038'); for (let x = 3; x < 13; x += 3) { px(c, x, 7, 2, 1, lav); px(c, x, 9, 2, 1, lav); } });
  def('globe', 20, 30, [3, 22, 14, 7], c => { px(c, 9, 18, 2, 10, goldS); px(c, 5, 27, 10, 3, goldS); ell(c, 10, 10, 9, 9, '#34487a'); ell(c, 7, 7, 3, 3, '#6a8098'); ell(c, 13, 13, 4, 2, '#6a8098'); });
  def('ladder', 18, 50, [2, 40, 14, 9], c => { px(c, 2, 0, 2, 50, woodH); px(c, 14, 0, 2, 50, woodH); for (let y = 6; y < 48; y += 8) px(c, 2, y, 14, 2, wood); });
  def('cobweb', 24, 24, null, c => { c.globalAlpha = 0.45; for (let i = 0; i < 24; i++) { px(c, i, 0, 1, 1, pale); px(c, 0, i, 1, 1, pale); px(c, i, i, 1, 1, pale); px(c, i, i / 2, 1, 1, pale); px(c, i / 2, i, 1, 1, pale); } for (const r of [8, 15, 21]) for (let a = 0; a <= 1.57; a += 0.06) px(c, Math.cos(a) * r, Math.sin(a) * r, 1, 1, pale); c.globalAlpha = 1; }, { over: true });
  def('rug', 80, 48, null, (c, o) => { const a = o.color || '#532a50'; px(c, 0, 0, 80, 48, '#8a5a78'); px(c, 2, 2, 76, 44, a); px(c, 6, 6, 68, 36, '#8a5a78'); px(c, 8, 8, 64, 32, a); for (let i = 0; i < 12; i++) { px(c, 40 - i, 12 + i, i * 2, 1, clothH); px(c, 40 - i, 36 - i, i * 2, 1, clothH); } for (let x = 1; x < 80; x += 3) { px(c, x, -0, 1, 2, gold); px(c, x, 46, 1, 2, gold); } }, { flat: true });
  def('runner', 32, 96, null, c => { px(c, 0, 0, 32, 96, '#8a5a78'); px(c, 2, 0, 28, 96, '#46244a'); px(c, 5, 0, 1, 96, gold); px(c, 26, 0, 1, 96, gold); for (let y = 6; y < 96; y += 16) { px(c, 14, y, 4, 4, clothH); px(c, 15, y - 2, 2, 8, clothH); } }, { flat: true });
  def('stairs_up', 64, 48, null, (c, o) => { px(c, 0, 0, 64, 48, woodS); for (let i = 0; i < 6; i++) { const y = 40 - i * 8, in_ = i * 1; px(c, 4 + in_, y, 56 - in_ * 2, 5, woodH); px(c, 4 + in_, y, 56 - in_ * 2, 1, woodHH); px(c, 4 + in_, y + 5, 56 - in_ * 2, 3, '#1c1224'); px(c, 20, y, 24, 8, i % 2 ? '#46244a' : '#5a2e56'); } px(c, 0, 0, 4, 48, wood); px(c, 60, 0, 4, 48, wood); px(c, 0, 0, 64, 6, '#0c0716'); }, { flat: true });
  def('banister', 8, 64, [1, 0, 6, 64], c => { px(c, 2, 0, 4, 64, woodH); px(c, 2, 0, 1, 64, woodHH); for (let y = 4; y < 60; y += 10) px(c, 0, y, 8, 3, wood); px(c, 0, 58, 8, 6, woodS); ell(c, 4, 58, 4, 4, gold); });
  def('railing', 64, 22, [0, 10, 64, 10], (c, o) => { px(c, 0, 2, 64, 4, woodH); px(c, 0, 2, 64, 1, woodHH); for (let x = 3; x < 62; x += 8) { if (o.broken && x > 20 && x < 44) continue; px(c, x, 6, 3, 14, wood); px(c, x - 1, 11, 5, 3, woodH); } if (o.broken) { c.clearRect(22, 0, 20, 22); px(c, 20, 2, 4, 2, woodHH); px(c, 40, 4, 4, 2, woodHH); } px(c, 0, 19, 64, 3, woodS); });
  def('column', 18, 60, [1, 46, 16, 13], c => { px(c, 3, 4, 12, 50, '#8a7aa0'); px(c, 5, 4, 3, 50, '#bcaed0'); px(c, 12, 4, 3, 50, '#5a4c74'); px(c, 1, 0, 16, 5, '#a898bc'); px(c, 1, 52, 16, 8, '#776890'); });
  def('bench', 36, 18, [0, 6, 36, 11], c => { px(c, 0, 4, 36, 6, woodH); px(c, 0, 4, 36, 1, woodHH); px(c, 3, 10, 3, 8, woodS); px(c, 30, 10, 3, 8, woodS); });
  def('bottles', 16, 14, null, c => { px(c, 1, 4, 4, 10, '#4a6a70'); px(c, 2, 0, 2, 4, '#4a6a70'); px(c, 7, 2, 4, 12, '#7a3a58'); px(c, 12, 7, 4, 7, pale); });
  def('barrel', 20, 26, [0, 12, 20, 13], c => { ell(c, 10, 13, 10, 13, '#5c4050'); px(c, 1, 8, 18, 2, '#8a86a0'); px(c, 1, 18, 18, 2, '#8a86a0'); ell(c, 10, 4, 7, 3, '#7a5864'); });
  def('piano_stool', 16, 12, [1, 2, 14, 9], c => { px(c, 0, 0, 16, 5, clothH); px(c, 2, 5, 2, 7, woodS); px(c, 12, 5, 2, 7, woodS); });

  /* ----- outdoors ----- */
  def('pine', 46, 84, [17, 70, 12, 10], (c, o) => {
    const s = o.seed || 1, dk = o.far ? '#141a3a' : '#171c38', md = o.far ? '#1c2448' : '#243052', hi = '#3a4a70';
    px(c, 20, 62, 6, 20, '#2a1c30'); px(c, 21, 62, 2, 20, '#3e2a40');
    for (let t = 0; t < 5; t++) {
      const top = t * 12, hh = 22, maxw = 9 + t * 3.6 + G.hash(s, t) * 3;
      for (let y = 0; y < hh; y++) { const w = maxw * (y / hh) + 1, j = G.hash(s + y, t) * 3; px(c, 23 - w, top + y, w * 2 - j + 1, 1, y > hh - 4 ? dk : md); if (y % 3 === 0) px(c, 23 - w, top + y, w * 0.6, 1, hi); }
      for (let x = -maxw; x < maxw; x += 4) px(c, 23 + x, top + hh, 2, 2 + G.hash(x + s, t) * 3, dk);
    }
  });
  def('bush', 30, 20, [3, 10, 24, 9], (c, o) => { const s = o.seed || 2; for (let i = 0; i < 6; i++) ell(c, 6 + i * 3.6, 13 - G.hash(s, i) * 6, 6, 6, i % 2 ? '#1f2a48' : '#2a3858'); for (let i = 0; i < 9; i++) px(c, 4 + G.hash(i, s) * 22, 4 + G.hash(s, i + 3) * 12, 2, 1, '#48607c'); });
  def('rock', 24, 18, [1, 7, 22, 10], c => { ell(c, 12, 11, 12, 7, '#423e62'); ell(c, 9, 8, 7, 4, '#605a84'); px(c, 6, 5, 5, 1, '#8a84ac'); });
  def('stump', 22, 18, [2, 6, 18, 11], c => { px(c, 3, 6, 16, 11, '#3e2a40'); ell(c, 11, 6, 8, 4, '#8a6a6c'); ell(c, 11, 6, 4, 2, '#6a4a58'); });
  def('log', 54, 18, [1, 5, 52, 12], c => { px(c, 3, 5, 48, 12, '#3e2a40'); px(c, 3, 5, 48, 3, '#5a4054'); ell(c, 4, 11, 4, 6, '#8a6a6c'); ell(c, 4, 11, 2, 3, '#5a3c4c'); for (let x = 12; x < 46; x += 9) px(c, x, 9, 6, 1, '#2a1c30'); });
  def('sign', 30, 32, [10, 24, 10, 7], c => { px(c, 13, 14, 4, 18, '#3e2a40'); px(c, 0, 2, 27, 14, '#6a4a54'); px(c, 0, 2, 27, 2, '#8a6a6c'); px(c, 27, 5, 3, 8, '#6a4a54'); for (const y of [6, 9, 12]) for (let x = 3; x < 24; x += 3) if (G.hash(x, y) > 0.25) px(c, x, y, 2, 1, pale); }, { glint: true });
  def('poster', 16, 30, [5, 24, 6, 5], c => { px(c, 7, 12, 3, 18, '#3e2a40'); px(c, 1, 0, 14, 17, '#cfc0c4'); ell(c, 8, 6, 3, 4, '#8a7880'); px(c, 4, 10, 8, 2, '#5a4a58'); px(c, 3, 13, 10, 1, '#5a4a58'); px(c, 12, 0, 3, 3, '#9a8a94'); }, { glint: true });
  def('shelter', 84, 64, [4, 34, 76, 14], c => { px(c, 8, 22, 68, 34, '#221628'); for (let x = 10; x < 74; x += 7) px(c, x, 22, 1, 30, '#342238'); px(c, 6, 20, 6, 44, '#4a3044'); px(c, 72, 20, 6, 44, '#4a3044'); for (let i = 0; i < 22; i++) { px(c, 20 - i, i, 44 + i * 2, 1, i % 4 === 0 ? '#2a2444' : '#3c3460'); } px(c, 0, 21, 84, 3, '#5a5080'); px(c, 18, 40, 48, 5, '#6a4a54'); px(c, 22, 45, 3, 7, '#3e2a40'); px(c, 58, 45, 3, 7, '#3e2a40'); });
  def('lamppost', 16, 56, [5, 48, 6, 7], c => { px(c, 7, 10, 2, 44, '#2a2440'); px(c, 4, 53, 8, 3, '#2a2440'); px(c, 3, 2, 10, 10, '#2a2440'); px(c, 5, 4, 6, 7, '#ffdcb8'); px(c, 5, 0, 6, 3, '#453c66'); }, { light: { x: 8, y: 7, r: 62, a: 0.9, warm: true, flicker: true } });
  def('gatepost', 24, 62, [2, 46, 20, 15], c => { px(c, 3, 8, 18, 54, '#4c4468'); for (let y = 14; y < 60; y += 9) px(c, 3, y, 18, 1, '#342e4e'); px(c, 0, 4, 24, 6, '#6a628a'); ell(c, 12, 4, 6, 4, '#8a82a8'); px(c, 4, 8, 3, 52, '#6a628a'); });
  def('fence', 48, 34, [0, 22, 48, 10], c => { px(c, 0, 10, 48, 2, '#2a2440'); px(c, 0, 26, 48, 2, '#2a2440'); for (let x = 2; x < 48; x += 7) { px(c, x, 4, 2, 30, '#342c4e'); px(c, x - 1, 3, 4, 2, '#5a507a'); } });
  def('statue', 26, 56, [2, 40, 22, 15], c => { px(c, 3, 42, 20, 14, '#4c4468'); px(c, 1, 40, 24, 4, '#6a628a'); px(c, 8, 16, 10, 26, '#8a84a8'); px(c, 6, 28, 14, 14, '#8a84a8'); ell(c, 13, 11, 4, 5, '#aaa4c4'); px(c, 9, 18, 3, 22, '#aaa4c4'); px(c, 3, 20, 7, 3, '#8a84a8'); });
  def('boat', 30, 58, [2, 6, 26, 48], (c, o) => { for (let y = 0; y < 56; y++) { const t = Math.sin(Math.PI * (y + 3) / 62), w = 14 * Math.pow(t, 0.6); px(c, 15 - w, y, w * 2, 1, '#5a3c50'); px(c, 15 - w + 3, y, Math.max(0, w * 2 - 6), 1, '#2a1a30'); px(c, 15 - w, y, 1, 1, '#8a6474'); } px(c, 4, 18, 22, 4, '#6a4a5c'); px(c, 4, 36, 22, 4, '#6a4a5c'); px(c, 7, 8, 16, 5, pale); for (let x = 9; x < 22; x += 3) px(c, x, 10, 2, 1, o.color || navy); }, { glint: true });
  def('post', 8, 22, [1, 12, 6, 9], c => { px(c, 1, 2, 6, 20, '#3e2a40'); px(c, 1, 2, 2, 20, '#5a4054'); ell(c, 4, 3, 3, 2, '#8a6a6c'); });
  def('reeds', 24, 24, null, (c, o) => { for (let i = 0; i < 12; i++) { const x = 2 + i * 1.8, h = 10 + G.hash(i, o.seed || 5) * 13; px(c, x, 24 - h, 1, h, '#3c5468'); if (i % 4 === 0) px(c, x - 0.5, 24 - h - 3, 2, 5, '#6a4a58'); } });
  def('lily', 18, 8, null, c => { ell(c, 6, 4, 6, 3, '#2c4858'); px(c, 6, 3, 6, 1, '#1a2448'); ell(c, 13, 5, 4, 2, '#385868'); px(c, 12, 3, 2, 2, '#e0b8d0'); }, { flat: true });
  def('boathouse', 112, 92, [0, 44, 112, 36], c => { px(c, 10, 38, 92, 46, '#3a2840'); for (let x = 12; x < 102; x += 8) px(c, x, 38, 1, 46, '#271a30'); for (let i = 0; i < 40; i++) px(c, 56 - i * 1.4, i, i * 2.8, 1, i % 5 === 0 ? '#25284a' : '#363a66'); px(c, 0, 38, 112, 4, '#565a8a'); px(c, 42, 52, 28, 32, '#140c1c'); px(c, 40, 50, 32, 3, '#6a4a5c'); px(c, 54, 52, 2, 32, '#2a1a30'); px(c, 18, 50, 14, 12, '#1c2450'); px(c, 24, 50, 2, 12, '#6a4a5c'); px(c, 80, 50, 14, 12, '#1c2450'); px(c, 86, 50, 2, 12, '#6a4a5c'); px(c, 44, 22, 24, 9, '#6a4a54'); for (let x = 47; x < 66; x += 3) px(c, x, 26, 2, 1, pale); });

  G.props = P;
  const cache = {};
  G.propSprite = function (name, opts = {}) {
    const k = name + JSON.stringify(opts);
    if (!cache[k]) {
      const d = P[name];
      if (!d) throw new Error('Unknown prop ' + name);
      const cv = G.canvas(d.w + 2, d.h + 2), c = cv.getContext('2d');
      c.translate(1, 1); d.draw(c, opts);
      if (!d.flat && !d.over && name !== 'window' && name !== 'tallwindow') G.outline(cv);
      cache[k] = cv;
    }
    return cache[k];
  };
})();
