'use strict';
/* Original character sprites (16x24, four directions) and 48x56 portraits, painted pixel by pixel. */
(function () {
  const OUT = '#120c1f';
  G.people = {
    victoria: { name: 'Victoria Hayes', skin: '#d9b0a3', skinS: '#b4867f', hair: '#2a1a2e', hairH: '#4d2f4c', coat: '#4a3a6e', coatS: '#342852', coatH: '#655092', legs: '#1d1830', shirt: '#d8c8d8', style: 'bob', glasses: true, pitch: 520 },
    anna:     { name: 'Anna', skin: '#dfb5a6', skinS: '#b88b80', hair: '#35201f', hairH: '#5e3a34', coat: '#b98aa0', coatS: '#8e6480', coatH: '#d6a8ba', legs: '#342c50', shirt: '#eee0e8', style: 'long', pitch: 560 },
    arthur:   { name: 'Arthur Whitmore', skin: '#cfa596', skinS: '#a67c74', hair: '#b9b4c4', hairH: '#e2deea', coat: '#3b2c3c', coatS: '#281e2c', coatH: '#584458', legs: '#211a28', shirt: '#cfc6d2', style: 'old', beard: true, cane: true, pitch: 240 },
    eleanor:  { name: 'Eleanor Whitmore', skin: '#e3bcae', skinS: '#bd9088', hair: '#8a5f58', hairH: '#b88478', coat: '#7a3a5c', coatS: '#582843', coatH: '#9c5278', legs: '#582843', shirt: '#e6c7d2', style: 'updo', dress: true, pitch: 430 },
    james:    { name: 'James Carter', skin: '#bd8f7c', skinS: '#96705f', hair: '#1b1420', hairH: '#362a3c', coat: '#2c3a5e', coatS: '#1e2844', coatH: '#3f5280', legs: '#191e34', shirt: '#c8ccdc', style: 'short', tie: '#8a5a70', pitch: 300 },
    margaret: { name: 'Margaret Ellis', skin: '#d6ac9c', skinS: '#ad8378', hair: '#5b4652', hairH: '#85687a', coat: '#4d6272', coatS: '#374857', coatH: '#678090', legs: '#2a2c3c', shirt: '#d4cdd6', style: 'shoulder', glasses: false, scarf: '#b08aa0', pitch: 390 },
    daniel:   { name: 'Daniel Whitmore', skin: '#d4a794', skinS: '#ac8071', hair: '#9a7456', hairH: '#c29872', coat: '#4f3b48', coatS: '#372833', coatH: '#6c5262', legs: '#241c2a', shirt: '#ddd2d0', style: 'slick', tie: '#3a2a50', pitch: 340 }
  };

  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  /* Variants: glasses off once she has said who she is, and the scarf she leaves with. */
  G.people.victoria_bare = Object.assign({}, G.people.victoria, { glasses: false });
  G.people.victoria_free = Object.assign({}, G.people.victoria, { glasses: false, scarf: '#e8c4d8' });
  G.people.caller = { name: 'The caller', icon: 'telephone', pitch: 410 };

  /* Add a one-pixel dark outline around whatever is opaque. */
  G.outline = function (cv, col = OUT) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height;
    const d = c.getImageData(0, 0, w, h).data;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
    c.fillStyle = col;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) c.fillRect(x, y, 1, 1);
    return cv;
  };

  /* pose: stand | a | b (walk steps) | act | sit */
  function drawSprite(p, dir, pose, blink, talk) {
    const cv = G.canvas(18, 26), c = cv.getContext('2d');
    c.translate(1, 1);
    const side = dir === 'left' || dir === 'right';
    const bob = pose === 'a' || pose === 'b' ? -1 : 0;
    const sit = pose === 'sit' ? 2 : 0;
    const kneel = pose === 'kneel' || pose === 'knees' ? 4 : 0;
    const clutch = pose === 'clutch' || pose === 'knees';
    const Y = bob + sit + kneel;
    // legs and shoes
    if (kneel) {
      if (side) { const f = dir === 'left'; px(c, f ? 6 : 3, 22, 9, 2, p.legs); px(c, f ? 4 : 9, 20, 3, 4, p.legs); px(c, f ? 14 : 1, 22, 2, 2, OUT); }
      else { px(c, 4, 22, 8, 2, p.legs); px(c, 7, 22, 2, 2, p.coatS); }
    } else if (!sit) {
      if (side) {
        if (pose === 'a') { px(c, 4, 18, 3, 4, p.legs); px(c, 9, 18, 3, 4, p.legs); px(c, 3, 22, 3, 2, OUT); px(c, 10, 21, 3, 2, OUT); }
        else if (pose === 'b') { px(c, 6, 18, 3, 4, p.legs); px(c, 8, 18, 2, 3, p.coatS); px(c, 5, 22, 4, 2, OUT); }
        else { px(c, 6, 18, 4, 4, p.legs); px(c, 5, 22, 5, 2, OUT); }
      } else {
        const l = pose === 'a' ? 1 : 0, r = pose === 'b' ? 1 : 0;
        px(c, 5, 18, 3, 4 - l, p.legs); px(c, 9, 18, 3, 4 - r, p.legs);
        px(c, 5, 22 - l, 3, 2, OUT); px(c, 9, 22 - r, 3, 2, OUT);
      }
    }
    // torso
    const tx = side ? 5 : 4, tw = side ? 7 : 8;
    px(c, tx, 11 + Y, tw, 8, p.coat);
    px(c, tx, 17 + Y, tw, 2, p.coatS);
    if (p.dress) { const sk = 4 - sit - kneel; px(c, tx - 1, 17 + Y, tw + 2, Math.max(1, sk), p.coat); if (!kneel) px(c, tx - 1, 20 + Y - sit, tw + 2, 1, p.coatS); }
    if (dir === 'down') {
      px(c, 7, 11 + Y, 2, 4, p.shirt); if (p.tie) px(c, 7, 12 + Y, 1, 4, p.tie);
      px(c, 4, 11 + Y, 1, 7, p.coatH); px(c, 8, 16 + Y, 1, 2, p.coatS);
    } else if (dir === 'up') { px(c, 8, 12 + Y, 1, 7, p.coatS); px(c, 4, 11 + Y, 8, 1, p.coatH); }
    else { px(c, dir === 'left' ? 5 : 10, 11 + Y, 2, 6, p.coatH); }
    // arms
    const sw = pose === 'a' ? 1 : pose === 'b' ? -1 : 0;
    const special = clutch || pose === 'flail' || pose === 'reach' || pose === 'phone' || pose === 'hold' || pose === 'kneel';
    if (special) { /* arms for these are laid over the head, below */ } else if (side) {
      const ax = 7 + (dir === 'left' ? -sw * 2 : sw * 2);
      if (pose === 'act') { const fx = dir === 'left' ? 1 : 10; px(c, fx, 13 + Y, 5, 2, p.coatS); px(c, dir === 'left' ? 1 : 14, 13 + Y, 2, 2, p.skin); }
      else { px(c, ax, 12 + Y, 3, 6, p.coatS); px(c, ax + 1, 18 + Y, 2, 1, p.skin); }
    } else {
      px(c, 3, 12 + Y + Math.max(0, -sw), 2, 5, p.coatS); px(c, 11, 12 + Y + Math.max(0, sw), 2, 5, p.coatS);
      px(c, 3, 17 + Y + Math.max(0, -sw), 2, 1, p.skin);
      if (pose === 'act') px(c, 11, 11 + Y, 2, 2, p.skin); else px(c, 11, 17 + Y + Math.max(0, sw), 2, 1, p.skin);
    }
    if (p.scarf && dir !== 'up') { px(c, 5, 10 + Y, 6, 2, p.scarf); px(c, 9, 12 + Y, 2, 3, p.scarf); }
    // head
    px(c, 5, 2 + Y, 6, 9, p.skin); px(c, 4, 3 + Y, 8, 7, p.skin);
    if (dir === 'down') {
      if (!blink) { px(c, 6, 6 + Y, 1, 2, OUT); px(c, 9, 6 + Y, 1, 2, OUT); } else { px(c, 6, 7 + Y, 1, 1, p.skinS); px(c, 9, 7 + Y, 1, 1, p.skinS); }
      if (p.glasses) { px(c, 5, 6 + Y, 1, 2, '#cdbbe0'); px(c, 7, 6 + Y, 2, 1, '#cdbbe0'); px(c, 10, 6 + Y, 1, 2, '#cdbbe0'); }
      px(c, 7, 9 + Y, 2, talk ? 2 : 1, talk ? '#5a2c3c' : p.skinS);
      if (p.beard) { px(c, 5, 8 + Y, 6, 3, p.hair); px(c, 7, 9 + Y, 2, talk ? 2 : 1, '#5a2c3c'); }
    } else if (side) {
      const e = dir === 'left' ? 5 : 10;
      if (!blink) px(c, e, 6 + Y, 1, 2, OUT);
      px(c, dir === 'left' ? 3 : 12, 7 + Y, 1, 1, p.skin);
      px(c, dir === 'left' ? 5 : 9, 9 + Y, 2, talk ? 2 : 1, talk ? '#5a2c3c' : p.skinS);
      if (p.beard) px(c, dir === 'left' ? 4 : 8, 8 + Y, 4, 3, p.hair);
      if (p.glasses) px(c, dir === 'left' ? 4 : 11, 6 + Y, 1, 2, '#cdbbe0');
    }
    // hair
    const H = p.hair, HH = p.hairH, back = dir === 'up', fl = dir === 'left';
    const cap = () => { px(c, 5, 1 + Y, 6, 1, H); px(c, 4, 2 + Y, 8, 3, H); px(c, 6, 2 + Y, 3, 1, HH); };
    if (back) { px(c, 4, 3 + Y, 8, p.style === 'old' ? 6 : 7, H); px(c, 5, 10 + Y, 6, 1, p.style === 'old' ? p.skinS : H); }
    cap();
    if (side) px(c, fl ? 8 : 4, 4 + Y, 4, 5, H);
    if (p.style === 'bob') { if (!side) { px(c, 3, 3 + Y, 2, 8, H); px(c, 11, 3 + Y, 2, 8, H); px(c, 5, 4 + Y, 3, 1, H); } else { px(c, fl ? 9 : 3, 3 + Y, 4, 8, H); px(c, fl ? 4 : 10, 4 + Y, 2, 1, H); } }
    if (p.style === 'long') { if (!side) { px(c, 3, 3 + Y, 2, 13, H); px(c, 11, 3 + Y, 2, 13, H); if (back) px(c, 4, 9 + Y, 8, 7, H); } else px(c, fl ? 9 : 3, 3 + Y, 4, 13, H); }
    if (p.style === 'shoulder') { if (!side) { px(c, 3, 3 + Y, 2, 9, H); px(c, 11, 3 + Y, 2, 9, H); px(c, 9, 4 + Y, 3, 1, H); } else px(c, fl ? 9 : 3, 3 + Y, 4, 9, H); }
    if (p.style === 'updo') { px(c, 6, -1 + Y, 4, 3, H); px(c, 7, -1 + Y, 2, 1, HH); if (!side) { px(c, 3, 3 + Y, 1, 6, H); px(c, 12, 3 + Y, 1, 6, H); } else px(c, fl ? 10 : 3, 2 + Y, 3, 5, H); }
    if (p.style === 'slick') { px(c, 4, 1 + Y, 8, 1, H); px(c, 5, 2 + Y, 5, 1, HH); }
    if (p.style === 'old' && !back) { px(c, 6, 2 + Y, 4, 2, p.skin); px(c, 4, 4 + Y, 1, 4, H); px(c, 11, 4 + Y, 1, 4, H); }
    if (special) {
      const fl2 = dir === 'left', m = x => fl2 ? 15 - x : x; // drawn facing right, mirrored for left
      const bar = (x, y, w, h, col) => px(c, fl2 ? 16 - x - w : x, y, w, h, col);
      if (clutch) { // the hand flat on the chest, elbow out, eyes screwed shut
        if (side) { bar(3, 12 + Y, 3, 4, p.coatH); bar(5, 15 + Y, 4, 2, p.coatH); bar(9, 12 + Y, 3, 4, OUT); bar(9, 13 + Y, 2, 2, p.skin); }
        else { px(c, 2, 12 + Y, 2, 4, p.coatH); px(c, 4, 15 + Y, 4, 2, p.coatH); px(c, 6, 12 + Y, 4, 4, OUT); px(c, 7, 13 + Y, 3, 2, p.skin); px(c, 12, 12 + Y, 2, 5, p.coatS); px(c, 12, 17 + Y, 2, 1, p.skin); }
      } else if (pose === 'flail') {
        if (side) { bar(9, 10 + Y, 3, 3, p.coatS); bar(12, 7 + Y, 3, 3, p.coatS); bar(14, 5 + Y, 2, 2, p.skin); bar(2, 11 + Y, 4, 2, p.coatH); bar(0, 8 + Y, 2, 4, p.coatH); bar(0, 6 + Y, 2, 2, p.skin); }
        else { for (const [a, b] of [[2, 0], [12, 14]]) { px(c, a, 9 + Y, 2, 5, p.coatS); px(c, b, 5 + Y, 2, 5, p.coatS); px(c, b, 3 + Y, 2, 2, p.skin); } }
      } else if (pose === 'reach') {
        if (side) { bar(7, 12 + Y, 8, 3, p.coatS); bar(15, 12 + Y, 2, 2, p.skin); bar(6, 14 + Y, 7, 2, p.coatH); bar(13, 14 + Y, 2, 2, p.skin); }
        else { px(c, 2, 12 + Y, 2, 3, p.coatS); px(c, 12, 12 + Y, 2, 3, p.coatS); px(c, 4, 14 + Y, 2, 2, p.skin); px(c, 10, 14 + Y, 2, 2, p.skin); }
      } else if (pose === 'kneel') { if (side) { bar(6, 13 + Y, 3, 3, p.coatS); bar(8, 15 + Y, 5, 2, p.coatS); bar(13, 15 + Y, 2, 2, p.skin); } else { px(c, 3, 12 + Y, 2, 4, p.coatS); px(c, 11, 12 + Y, 2, 4, p.coatS); px(c, 5, 16 + Y, 2, 1, p.skin); px(c, 9, 16 + Y, 2, 1, p.skin); } }
      else if (pose === 'hold') { if (side) { bar(7, 12 + Y, 3, 5, p.coatS); bar(9, 16 + Y, 3, 2, p.coatS); bar(12, 16 + Y, 2, 2, p.skin); } else { px(c, 3, 12 + Y, 2, 5, p.coatS); px(c, 11, 12 + Y, 2, 5, p.coatS); px(c, 5, 17 + Y, 6, 2, p.skin); } }
      void m;
    }
    if (p.cane && !sit && !special) { const cx = dir === 'left' ? 2 : 13; px(c, cx, 16, 1, 8, '#7d5c48'); px(c, cx - 1, 16, 2, 1, '#a07a5c'); }
    if (pose === 'phone') { // forearm up from the elbow, the handset from ear to mouth
      const bar = (x, y, w, h, col) => px(c, dir === 'left' ? 16 - x - w : x, y, w, h, col);
      bar(4, 13 + Y, 3, 4, p.coatS); bar(5, 10 + Y, 3, 4, p.coatS);
      bar(5, 4 + Y, 4, 3, OUT); bar(7, 7 + Y, 2, 2, OUT); bar(8, 9 + Y, 4, 3, OUT);
      bar(6, 5 + Y, 2, 1, '#c9b6e2'); bar(7, 7 + Y, 1, 2, '#c9b6e2'); bar(9, 10 + Y, 2, 1, '#c9b6e2'); bar(5, 8 + Y, 2, 2, p.skin);
    }
    if (clutch) { // brow knotted, eyes shut, mouth open
      if (side) { const e = dir === 'left' ? 5 : 10; px(c, e, 6 + Y, 1, 2, p.skin); px(c, e - 1, 7 + Y, 3, 1, OUT); px(c, dir === 'left' ? 5 : 9, 9 + Y, 2, 2, '#5a2c3c'); }
      else { for (const e of [6, 9]) { px(c, e, 6 + Y, 1, 2, p.skin); px(c, e - 1, 7 + Y, 2, 1, OUT); } px(c, 7, 9 + Y, 2, 2, '#5a2c3c'); }
    }
    G.outline(cv);
    return cv;
  }

  const cache = {};
  G.sprite = function (who, dir = 'down', pose = 'stand', blink = false, talk = false) {
    const k = [who, dir, pose, blink ? 1 : 0, talk ? 1 : 0].join('|');
    return cache[k] || (cache[k] = drawSprite(G.people[who], dir, pose, blink, talk));
  };

  /* ---------- portraits ---------- */
  function ell(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const t = 1 - ((y + 0.5 - cy) / ry) ** 2; if (t <= 0) continue;
      const w = rx * Math.sqrt(t); c.fillRect(Math.round(cx - w), y, Math.round(w * 2), 1);
    }
  }
  /* The unnamed voice on the telephone has no face, only the instrument. */
  function drawHandset(talk) {
    const cv = G.canvas(48, 56), c = cv.getContext('2d');
    ell(c, 24, 44, 17, 9, '#2c2344'); px(c, 10, 40, 28, 8, '#2c2344'); ell(c, 24, 41, 8, 6, '#c9b6e2'); ell(c, 24, 41, 5, 4, '#2c2344');
    ell(c, 11, 25, 7, 8, '#443464'); ell(c, 37, 25, 7, 8, '#443464'); px(c, 11, 18, 26, 7, '#443464'); px(c, 13, 19, 22, 1, '#8a74b8');
    if (talk) for (let i = 0; i < 3; i++) { px(c, 17 + i * 6, 9 - (i % 2) * 3, 2, 5, '#e8b8d0'); }
    G.outline(cv);
    return cv;
  }

  /* Eyes filling, then spilling. f counts frames (about nine a second) since the feeling arrived. */
  const CYCLE = 22;
  function tears(c, p, f, falling) {
    const lid = '#c97f8c', wet = '#cfe6ff', drop = '#eef7ff', trail = 'rgba(190,222,255,0.55)', deep = '#8fb4e8';
    const blink = f % 29 === 27;
    for (const ex of [16, 28]) {
      px(c, ex, 25, 5, 1, lid);                       // reddened lower lid
      if (blink) { px(c, ex, 22, 5, 3, p.skin); px(c, ex, 24, 5, 1, '#3a2030'); continue; }
      px(c, ex, 24, 1, 1, wet); px(c, ex + 4, 24, 1, 1, wet);
      px(c, ex + 1 + ((f >> 2) % 3), 25, 1, 1, '#ffffff'); // catching the light
      const well = Math.min(2, Math.floor(f / 3));
      if (well > 0) px(c, ex === 16 ? ex : ex + 3, 25, 2, well, deep);
    }
    if (!falling) return;
    const chin = p.beard ? 33 : 39;
    [[17, 0], [31, 11]].forEach(([x, lag], side) => {
      const run = f - 7 - lag;
      if (run < 0) return;
      const len = chin - 26, side2 = side ? 1 : -1;
      const path = y => x + (y > 30 ? side2 : 0) + (y > 35 ? side2 : 0); // follows the cheek
      const k = run % CYCLE, reached = run >= CYCLE ? len : Math.min(len, Math.floor(run * 0.9));
      for (let i = 0; i < reached; i++) px(c, path(26 + i), 26 + i, 1, 1, trail);
      const y = 26 + Math.floor(k * 0.9);
      if (y <= chin) { px(c, path(y), y, 2, 2, deep); px(c, path(y), y, 1, 2, drop); if (y > 27) px(c, path(y - 2), y - 2, 1, 2, wet); }
      else { const fall = chin + (y - chin) * 2; if (fall < 52) { px(c, path(chin), fall, 1, 2, drop); px(c, path(chin), fall + 2, 1, 1, deep); } }
    });
  }

  function drawPortrait(p, mood, talk, f) {
    const cv = G.canvas(48, 56), c = cv.getContext('2d');
    const H = p.hair, HH = p.hairH;
    if (p.style === 'long') { ell(c, 24, 26, 17, 21, H); px(c, 7, 26, 34, 30, H); }
    if (p.style === 'bob') { ell(c, 24, 23, 16, 17, H); px(c, 8, 23, 32, 17, H); }
    if (p.style === 'shoulder') { ell(c, 24, 24, 16, 18, H); px(c, 8, 24, 32, 22, H); }
    if (p.style === 'updo') { ell(c, 24, 7, 8, 6, H); ell(c, 23, 6, 4, 2, HH); ell(c, 24, 22, 14, 16, H); }
    // shoulders
    ell(c, 24, 61, 22, 17, p.coat); ell(c, 14, 56, 8, 8, p.coatH); ell(c, 36, 58, 9, 10, p.coatS);
    px(c, 20, 37, 9, 10, p.skinS); px(c, 20, 37, 6, 9, p.skin);
    for (let i = 0; i < 9; i++) px(c, 20 + Math.floor(i / 2), 45 + i, 9 - i, 1, p.shirt);
    if (p.tie) { px(c, 23, 46, 3, 2, p.tie); px(c, 23, 48, 2, 8, p.tie); }
    if (p.scarf) { ell(c, 24, 45, 9, 4, p.scarf); px(c, 27, 46, 5, 10, p.scarf); }
    // face with soft shading from the upper left
    ell(c, 24, 25, 12, 15, p.skinS); ell(c, 23, 24, 11, 14, p.skin);
    px(c, 11, 24, 2, 5, p.skin); px(c, 35, 24, 2, 5, p.skinS);
    // eyes and brows
    const grief = mood === 'wet' || mood === 'cry';
    const sorrow = grief || mood === 'sad' || mood === 'pain';
    const brow = H === '#b9b4c4' ? '#8d879a' : H;
    for (const ex of [16, 28]) {
      px(c, ex, 23, 5, mood === 'surprised' ? 3 : 2, '#efe6ee'); px(c, ex + 1, 23, 2, mood === 'surprised' ? 3 : 2, p === G.people.eleanor ? '#4b6a6a' : '#3a2438');
      px(c, ex + 1, 23, 1, 1, '#ffffff');
      px(c, ex, 22, 5, 1, '#3a2030');
    }
    px(c, 23, 26, 1, 5, p.skinS); px(c, 22, 31, 4, 1, p.skinS);
    const lip = p.dress || p.style === 'bob' || p.style === 'long' || p.style === 'shoulder' ? '#9a4f68' : '#85565c';
    const quiver = mood === 'cry' && f % 7 > 4 ? 1 : mood === 'wet' && f % 17 === 9 ? 1 : 0;
    if ((mood === 'angry' || mood === 'tense') && !talk) px(c, 21, 34, 6, 1, lip); // lips pressed together
    else if (mood === 'pain') { px(c, 21, 33, 6, 4, '#4a2030'); px(c, 22, 33, 4, 1, '#efe6ee'); }
    else if (talk) { px(c, 21, 34, 6, 3, '#4a2030'); px(c, 21, 33, 6, 1, lip); px(c, 22, 37, 4, 1, lip); }
    else if (sorrow) {
      // a small mouth, turned down at the corners; the lower lip unsteady when crying
      px(c, 22, 34, 4, 1, lip); px(c, 21, 35, 1, 1, lip); px(c, 26, 35, 1, 1, lip); px(c, 23, 35 + quiver, 2, 1, '#c98890');
      if (mood === 'cry') { px(c, 22, 38 + quiver, 4, 1, p.skinS); px(c, 23, 30, 2, 1, '#c98890'); }
    } else {
      px(c, 20, 34, 8, 1, lip); px(c, 22, 35, 4, 1, lip);
      if (mood === 'smile') { px(c, 19, 33, 1, 1, lip); px(c, 28, 33, 1, 1, lip); }
    }
    if (p.beard) { ell(c, 24, 37, 9, 5, H); ell(c, 24, 40, 7, 4, H); px(c, 19, 32, 10, 2, HH); if (mood === 'pain') { px(c, 21, 33, 6, 4, '#4a2030'); } else if (sorrow && !talk) { px(c, 22, 34, 4, 1, '#4a2030'); px(c, 21, 35, 1, 1, '#4a2030'); px(c, 26, 35, 1, 1, '#4a2030'); } else px(c, 21, 34, 6, talk ? 3 : 1, '#4a2030'); px(c, 14, 30, 2, 6, H); px(c, 32, 30, 2, 6, H); }
    // front hair
    if (p.style === 'bob') { ell(c, 23, 13, 13, 7, H); px(c, 11, 12, 4, 24, H); px(c, 33, 12, 4, 24, H); px(c, 13, 16, 12, 2, H); px(c, 17, 10, 10, 2, HH); }
    if (p.style === 'long') { ell(c, 24, 12, 13, 6, H); px(c, 11, 12, 4, 30, H); px(c, 33, 12, 4, 30, H); px(c, 23, 8, 2, 6, HH); }
    if (p.style === 'shoulder') { ell(c, 25, 13, 13, 6, H); px(c, 11, 13, 3, 26, H); px(c, 34, 13, 3, 26, H); px(c, 26, 16, 9, 2, H); px(c, 18, 10, 9, 2, HH); }
    if (p.style === 'updo') { ell(c, 24, 13, 13, 6, H); px(c, 16, 10, 12, 2, HH); px(c, 11, 14, 2, 16, H); px(c, 35, 14, 2, 14, H); px(c, 12, 30, 1, 3, '#f0dce8'); px(c, 35, 29, 1, 3, '#f0dce8'); }
    if (p.style === 'short') { ell(c, 24, 13, 13, 6, H); px(c, 11, 13, 3, 11, H); px(c, 34, 13, 3, 11, H); px(c, 16, 9, 12, 2, HH); }
    if (p.style === 'slick') { ell(c, 25, 12, 13, 6, H); px(c, 16, 8, 16, 2, HH); px(c, 19, 11, 14, 1, HH); px(c, 11, 13, 3, 10, H); px(c, 34, 13, 3, 10, H); }
    if (p.style === 'old') { px(c, 10, 17, 4, 13, H); px(c, 34, 17, 4, 13, H); ell(c, 20, 11, 6, 2, H); px(c, 16, 14, 14, 1, p.skinS); px(c, 18, 17, 11, 1, p.skinS); }
    { // [x, y, width] for the left brow; the right one mirrors it
      const BROWS = {
        surprised: [[15, 20, 1], [16, 19, 4], [20, 20, 1]],
        angry: [[15, 20, 4], [19, 21, 2]], // only the inner ends come down, by a pixel
        sorrow: [[15, 21, 1], [16, 20, 3], [19, 19, 2]],
        calm: [[15, 20, 6]]
      };
      px(c, 15, 19, 18, 3, p.skin); // a clear forehead for them to sit on
      const shape = BROWS[sorrow ? 'sorrow' : mood] || BROWS.calm;
      for (const [x, y, w] of shape) for (const bx of [x, 48 - x - w]) px(c, bx, y, w, 1, brow);
    }
    if (mood === 'pain') for (const ex of [16, 28]) { px(c, ex, 22, 5, 3, p.skin); px(c, ex, 23, 1, 1, '#3a2030'); px(c, ex + 1, 24, 3, 1, '#3a2030'); px(c, ex + 4, 23, 1, 1, '#3a2030'); } // screwed shut
    if (p.glasses) {
      c.fillStyle = '#c9b6e2';
      for (const ex of [14, 26]) { c.fillRect(ex, 21, 9, 1); c.fillRect(ex, 27, 9, 1); c.fillRect(ex, 21, 1, 7); c.fillRect(ex + 8, 21, 1, 7); }
      c.fillRect(23, 23, 3, 1);
    }
    if (grief) tears(c, p, f, mood === 'cry');
    G.outline(cv);
    if (mood === 'cry' && f % 27 >= 24) {
      // one small catch of breath: the head dips a pixel, the shoulders stay
      const head = G.canvas(48, 44); head.getContext('2d').drawImage(cv, 0, 0);
      c.clearRect(0, 0, 48, 43); c.drawImage(head, 0, 1, 48, 42, 0, 2, 48, 42); c.drawImage(head, 0, 0, 48, 1, 0, 1, 48, 1);
    }
    return cv;
  }
  const pc = {};
  /* mood: neutral | smile | sad | tense | surprised | wet (holding it back) | cry. f animates the last two. */
  G.portrait = function (who, mood = 'neutral', talk = false, frame = 0) {
    const p = G.people[who];
    if (p.icon) return pc[who + talk] || (pc[who + talk] = drawHandset(talk));
    let f = 0;
    if (mood === 'wet' || mood === 'cry') f = G.settings.reduceMotion ? 18 : frame < 150 ? frame : 29 * 5 + ((frame - 150) % (CYCLE * 27));
    const k = who + mood + talk + f;
    return pc[k] || (pc[k] = drawPortrait(p, mood, talk, f));
  };
})();
