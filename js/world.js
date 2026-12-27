'use strict';
/* The connected world: every room, its furniture, exits, and things to examine. */
(function () {
  const R = {};
  G.rooms = R;
  /* P(name, x, y, opts): sprite top-left in room pixels. */
  const P = (n, x, y, o) => [n, x, y, o || {}];
  const H = (id, x, y, w, h, label, extra) => Object.assign({ id, x, y, w, h, label }, extra || {});
  /* Exit. side n|s|e|w, at = centre along that wall, to = "room:exitId". */
  const D = (id, side, at, to, extra) => Object.assign({ id, side, at, to }, extra || {});
  const room = (id, def) => { R[id] = Object.assign({ id, props: [], doors: [], spots: [], blocks: [], wallH: 48, surface: 'wood', amb: 'house', music: 'house', dark: 0.5, lights: [] }, def); };

  const locks = {
    front: () => G.state.chapter === 1 ? (G.flag('metAll') ? null : 'Arthur is waiting on the gravel. I should meet everyone first.') : 'The storm brought a pine down across the drive. Nobody is leaving Bellhaven tonight.',
    lake: () => G.state.chapter >= 3 ? null : 'The garden door is bolted against the weather.',
    closed: () => G.flag('closedKey') ? null : 'A heavy door, locked. The brass plate is blank. Whatever is behind it, someone wanted it left alone.',
    anna: () => G.flag('annaKey') ? null : 'Locked. There is a small painted flower by the handle, almost worn away.',
    night: () => G.flag('goToBed') ? 'I should get some sleep.' : null
  };

  /* ================= OUTDOORS ================= */
  room('forest', {
    name: 'Bellhaven Woods', floorName: 'outside', w: 768, h: 544, outdoor: true, wallH: 0, surface: 'grass', amb: 'forest', music: 'forest', dark: 0.46, fog: 0.5, motes: 'fireflies',
    ground: { paths: [[360, 430, 48, 114], [150, 414, 258, 34], [150, 250, 40, 180], [150, 236, 250, 34], [360, 236, 48, 60], [408, 250, 228, 34], [600, 120, 36, 160], [392, 108, 244, 34], [392, 0, 40, 130]], clearings: [[130, 190, 120, 70], [570, 290, 130, 90], [300, 390, 160, 70]] },
    props: [
      P('lamppost', 412, 440), P('sign', 318, 388), P('shelter', 96, 150), P('poster', 250, 376), P('stump', 632, 330), P('log', 560, 356), P('rock', 250, 300), P('rock', 470, 170), P('fence', 434, 90), P('fence', 340, 90), P('gatepost', 368, 30), P('gatepost', 432, 30), P('lamppost', 370, 118), P('statue', 682, 130),
      P('bush', 196, 214, { seed: 3 }), P('bush', 90, 206, { seed: 8 }), P('bush', 442, 300, { seed: 4 }), P('bush', 322, 190, { seed: 5 }), P('bush', 660, 420, { seed: 9 }), P('bush', 84, 448, { seed: 6 })
    ],
    trees: { keep: [[336, 396, 140, 148], [130, 396, 260, 70], [130, 230, 80, 200], [76, 130, 190, 150], [130, 220, 290, 70], [340, 220, 320, 80], [560, 110, 100, 180], [384, 90, 270, 70], [300, 0, 220, 150], [236, 360, 180, 90], [556, 290, 160, 100], [650, 120, 80, 70]], step: 44, seed: 4 },
    doors: [D('n', 'n', 412, 'drive:s')],
    spots: [
      H('f_sign', 318, 396, 30, 24, 'Old signpost'), H('f_poster', 250, 384, 16, 22, 'Weathered notice'), H('f_bench', 112, 186, 56, 24, 'Wooden shelter'),
      H('f_ribbon', 628, 336, 30, 16, 'Tree stump'), H('f_carving', 560, 360, 54, 16, 'Fallen trunk'), H('f_statue', 684, 150, 22, 34, 'Stone figure'),
      H('f_lights', 300, 112, 90, 20, 'Lights through the trees')
    ]
  });
  room('drive', {
    name: 'Blackpine House — The Drive', floorName: 'outside', w: 480, h: 288, outdoor: true, wallH: 0, surface: 'stone', amb: 'forest', music: 'house', dark: 0.42, fog: 0.3, facade: true,
    ground: { paths: [[210, 116, 60, 172], [96, 130, 288, 100]], clearings: [] }, blocks: [[0, 0, 214, 118], [266, 0, 214, 118], [214, 0, 52, 112]],
    props: [P('lamppost', 172, 100), P('lamppost', 292, 100), P('statue', 98, 108), P('statue', 356, 108), P('bush', 60, 126, { seed: 2 }), P('bush', 390, 128, { seed: 7 }), P('rock', 58, 230),
      P('pine', 0, 110, { seed: 3 }), P('pine', 18, 170, { seed: 5 }), P('pine', 434, 112, { seed: 6 }), P('pine', 416, 172, { seed: 8 }), P('pine', 40, 214, { seed: 2 }), P('pine', 100, 226, { seed: 9 }), P('pine', 330, 228, { seed: 1 }), P('pine', 390, 212, { seed: 4 })],
    doors: [D('n', 'n', 240, 'entrance:s', { y: 116, plain: true, lock: locks.front }), D('s', 's', 240, 'forest:n', { lock: () => 'I have come too far to walk back now.' })],
    spots: []
  });

  /* ================= GROUND FLOOR ================= */
  room('entrance', {
    name: 'Entrance Hall', floorName: 'ground', map: [2, 3], w: 384, h: 256, floor: 'marble', wall: 'panel', surface: 'stone', dark: 0.5,
    props: [P('rug', 152, 150, { color: '#472850' }), P('portrait_family', 74, 4), P('painting', 290, 10, { kind: 'lake' }), P('column', 128, 30), P('column', 238, 30), P('clock', 36, 32), P('statue', 82, 66), P('statue', 276, 66), P('candle', 116, 92), P('candle', 258, 92), P('coatrack', 330, 196), P('bench', 40, 214), P('suitcase', 300, 218), P('table', 286, 44), P('tablelamp', 299, 34), P('ledger', 288, 46), P('plant', 8, 180), P('plant', 356, 46), P('chandelier', 166, 44), P('lamp', 10, 44)],
    doors: [D('s', 's', 192, 'drive:n', { lock: () => G.state.chapter === 1 ? 'I only just got inside.' : locks.front() }), D('n', 'n', 192, 'stairhall:s', { arch: true }), D('w', 'w', 136, 'dining:e'), D('e', 'e', 136, 'library:w')],
    spots: [H('h_portrait', 74, 30, 58, 24, 'Family portrait'), H('h_register', 286, 48, 40, 24, 'Guest register'), H('h_clock', 38, 68, 18, 20, 'Longcase clock'), H('h_suit', 300, 218, 22, 14, 'Luggage')]
  });
  room('stairhall', {
    name: 'Grand Staircase', floorName: 'ground', map: [2, 2], w: 384, h: 288, floor: 'marble', wall: 'panel', surface: 'stone', dark: 0.56,
    props: [P('runner', 176, 92), P('runner', 176, 188), P('stairs_up', 160, 44), P('banister', 150, 56), P('banister', 226, 56), P('painting', 66, 12, { kind: 'portrait', color: '#3b2c3c' }), P('painting', 292, 12, { kind: 'house' }), P('column', 90, 90), P('column', 276, 90), P('column', 90, 190), P('column', 276, 190), P('statue', 30, 40), P('statue', 330, 40), P('chandelier', 166, 8), P('candle', 130, 62), P('candle', 244, 62), P('bench', 20, 240), P('plant', 350, 236)],
    doors: [D('s', 's', 192, 'entrance:n'), D('n', 'n', 192, 'upperhall:s', { stairs: true, y: 92 }), D('w', 'w', 150, 'ballroom:e'), D('e', 'e', 150, 'storage:w')],
    blocks: [[148, 48, 12, 72], [224, 48, 12, 72]],
    spots: [H('h_arthurport', 66, 40, 28, 16, 'Portrait of a woman'), H('h_step', 164, 96, 56, 14, 'The third stair')]
  });
  room('dining', {
    name: 'Dining Room', floorName: 'ground', map: [1, 3], w: 384, h: 240, floor: 'wood', wall: 'stripe', surface: 'wood', dark: 0.54,
    props: [P('rug', 112, 112, { color: '#2a2450' }), P('rug', 192, 112, { color: '#2a2450' }), P('window', 60, 6), P('window', 296, 6), P('fireplace', 164, 8, { lit: true }), P('longtable', 112, 108), P('chair', 128, 90, { back: 'n' }), P('chair', 168, 90, { back: 'n' }), P('chair', 208, 90, { back: 'n' }), P('chair', 248, 90, { back: 'n' }), P('chair', 148, 152), P('chair', 228, 152), P('chair', 96, 120), P('cabinet', 20, 32), P('bottles', 28, 26), P('cabinet', 334, 32), P('candle', 46, 36), P('plant', 8, 196), P('plant', 356, 196)],
    doors: [D('e', 'e', 150, 'entrance:w')],
    lights: [[192, 122, 80, 0.9, 1], [192, 44, 70, 0.8, 1]],
    spots: [H('h_table', 112, 118, 160, 32, 'Dining table'), H('h_cabinet', 20, 60, 34, 14, 'Sideboard')]
  });
  room('library', {
    name: 'Library', floorName: 'ground', map: [3, 3], w: 480, h: 272, floor: 'wood', wall: 'green', surface: 'wood', dark: 0.54, motes: 'dust',
    props: [P('rug', 196, 130, { color: '#2c3058' }), P('bookshelf', 14, 8, { seed: 1 }), P('bookshelf', 64, 8, { seed: 2 }), P('bookshelf', 114, 8, { seed: 3 }), P('bookshelf', 318, 8, { seed: 4 }), P('bookshelf', 368, 8, { seed: 5 }), P('bookshelf', 418, 8, { seed: 6 }), P('window', 180, 8), P('bookshelf', 40, 130, { seed: 7 }), P('bookshelf', 88, 130, { seed: 8 }), P('bookshelf', 40, 200, { seed: 9 }), P('bookshelf', 88, 200, { seed: 10 }), P('ladder', 374, 26), P('desk', 320, 160), P('tablelamp', 356, 152), P('paper', 330, 168), P('chair', 336, 190), P('armchair', 196, 108), P('armchair', 262, 108, { color: '#3e3a68' }), P('table', 224, 152), P('paper', 236, 154), P('globe', 440, 214), P('lamp', 164, 76), P('lamp', 300, 76), P('plant', 440, 62)],
    doors: [D('w', 'w', 104, 'entrance:e'), D('n', 'n', 250, 'study:s'), D('e', 'e', 140, 'conservatory:w')],
    spots: [H('h_news', 228, 156, 34, 18, 'Newspaper cutting'), H('h_books', 40, 176, 96, 14, 'Shelves'), H('h_libdesk', 322, 170, 44, 20, 'Writing desk'), H('h_globe', 440, 236, 20, 10, 'Globe')]
  });
  room('study', {
    name: 'Arthur’s Study', floorName: 'ground', map: [3, 2], w: 384, h: 240, floor: 'wood', wall: 'dark', surface: 'wood', dark: 0.6,
    props: [P('rug', 152, 112, { color: '#43203c' }), P('bookshelf', 16, 8, { seed: 21 }), P('bookshelf', 320, 8, { seed: 22 }), P('window', 90, 6), P('painting', 148, 14, { kind: 'lake' }), P('fireplace', 236, 8), P('desk', 168, 104), P('armchair', 178, 70, { color: '#3b2c3c' }), P('tablelamp', 204, 96), P('phone', 172, 108), P('paper', 188, 112), P('cabinet', 20, 90), P('globe', 340, 100), P('armchair', 66, 176), P('table', 108, 184), P('bottles', 118, 180), P('photo', 254, 34), P('clock', 342, 160), P('lamp', 290, 130)],
    doors: [D('s', 's', 192, 'library:n', { lock: () => (G.state.chapter === 2 && !G.flag('dinnerDone')) ? null : null })],
    spots: [H('h_adesk', 168, 118, 48, 18, 'Arthur’s desk'), H('h_photo', 250, 40, 18, 18, 'Photograph on the mantel'), H('h_cab', 20, 116, 34, 14, 'Filing cabinet'), H('h_brandy', 108, 192, 40, 18, 'Side table')]
  });
  room('conservatory', {
    name: 'Conservatory', floorName: 'ground', map: [4, 3], w: 336, h: 224, floor: 'tile', wall: 'glass', surface: 'stone', dark: 0.42, motes: 'dust',
    props: [P('tallwindow', 30, 2), P('tallwindow', 90, 2), P('tallwindow', 212, 2), P('tallwindow', 272, 2), P('plant', 14, 48), P('plant', 40, 52), P('plant', 264, 50), P('plant', 300, 56), P('plant', 16, 170), P('plant', 294, 172), P('plant', 60, 176), P('bench', 90, 110), P('table', 190, 130), P('chair', 176, 132), P('chair', 232, 132), P('statue', 156, 30), P('lamp', 130, 40)],
    doors: [D('w', 'w', 128, 'library:e'), D('e', 'e', 128, 'lake:w', { lock: locks.lake })],
    spots: [H('h_bench', 90, 112, 36, 18, 'Stone bench'), H('h_plants', 14, 66, 44, 20, 'Potted roses')]
  });
  room('ballroom', {
    name: 'Ballroom', floorName: 'ground', map: [1, 2], w: 576, h: 320, floor: 'parquet', wall: 'ball', surface: 'wood', dark: 0.56, motes: 'dust', fog: 0.12,
    props: [P('tallwindow', 56, 2), P('tallwindow', 128, 2), P('tallwindow', 414, 2), P('tallwindow', 486, 2), P('mirror', 214, 6), P('mirror', 340, 6), P('piano', 64, 90), P('piano_stool', 88, 138), P('column', 190, 46), P('column', 368, 46), P('column', 190, 230), P('column', 368, 230), P('chandelier', 262, 80), P('chandelier', 134, 170), P('chandelier', 400, 170), P('sheet', 478, 76, { seed: 1 }), P('sheet', 512, 120, { seed: 2 }), P('sheet', 470, 250, { seed: 3 }), P('sheet', 40, 260, { seed: 4 }), P('chair', 500, 190), P('chair', 520, 196), P('cobweb', 2, 48), P('candle', 250, 46), P('candle', 316, 46)],
    doors: [D('e', 'e', 172, 'stairhall:w')],
    lights: [[288, 110, 100, 0.55, 0], [88, 70, 80, 0.55, 0], [480, 70, 80, 0.55, 0], [288, 220, 90, 0.4, 0]],
    spots: [H('h_piano', 64, 108, 64, 26, 'Grand piano'), H('h_mirror', 214, 44, 24, 8, 'Tall mirror'), H('h_sheets', 478, 90, 70, 60, 'Covered furniture')]
  });
  room('storage', {
    name: 'Old Storage Room', floorName: 'ground', map: [3, 1], w: 288, h: 208, floor: 'rough', wall: 'brick', surface: 'wood', dark: 0.66, motes: 'dust',
    props: [P('shelf', 24, 16), P('shelf', 70, 16), P('shelf', 196, 16), P('crates', 230, 56), P('crate', 244, 100), P('trunk', 130, 46), P('crates', 14, 150), P('barrel', 246, 164), P('sheet', 190, 140, { seed: 5 }), P('cobweb', 2, 48), P('crate', 64, 164), P('candle', 176, 34), P('ladder', 120, 6)],
    doors: [D('w', 'w', 112, 'stairhall:e')],
    spots: [H('h_trunk', 130, 52, 30, 18, 'Old trunk'), H('h_crates', 230, 70, 40, 30, 'Stacked crates'), H('h_shelf', 24, 44, 90, 12, 'Shelves')]
  });

  /* ================= UPPER FLOOR ================= */
  room('upperhall', {
    name: 'East Corridor', floorName: 'upper', map: [2, 1], w: 640, h: 144, floor: 'wood', wall: 'stripe', surface: 'carpet', dark: 0.6, runnerH: true,
    props: [P('painting', 46, 12, { kind: 'house' }), P('painting', 176, 12, { kind: 'lake' }), P('painting', 392, 12, { kind: 'portrait' }), P('window', 560, 6), P('table', 150, 40), P('tablelamp', 163, 30), P('candle', 262, 36), P('candle', 374, 36), P('candle', 486, 36), P('plant', 600, 40), P('chair', 440, 46)],
    doors: [D('n1', 'n', 108, 'r_eleanor:s', { plate: 'E', lock: locks.night }), D('n2', 'n', 320, 'r_victoria:s', { plate: 'V' }), D('n3', 'n', 532, 'r_margaret:s', { plate: 'M', lock: locks.night }), D('s', 's', 320, 'stairhall:n', { lock: locks.night, stairsDown: true }), D('w', 'w', 96, 'westhall:e', { lock: locks.night }), D('e', 'e', 96, 'balcony:w', { lock: locks.night })],
    spots: [H('h_sconce', 164, 50, 16, 12, 'Hall table'), H('h_switch', 262, 56, 14, 8, 'Wall panel')]
  });
  room('westhall', {
    name: 'West Corridor', floorName: 'upper', map: [1, 1], w: 512, h: 144, floor: 'wood', wall: 'stripe', surface: 'carpet', dark: 0.66, runnerH: true,
    props: [P('painting', 180, 12, { kind: 'house' }), P('painting', 300, 12, { kind: 'lake' }), P('candle', 60, 36), P('candle', 244, 36), P('candle', 446, 36), P('table', 232, 40), P('cabinet', 446, 32), P('cobweb', 2, 48)],
    doors: [D('n1', 'n', 128, 'r_james:s', { plate: 'J' }), D('n2', 'n', 384, 'r_daniel:s', { plate: 'D' }), D('e', 'e', 96, 'upperhall:w'), D('w', 'w', 96, 'endless:s', { lock: locks.closed })],
    spots: [H('h_westdoor', 0, 74, 12, 44, 'Locked door', { when: () => !G.flag('closedKey') })]
  });
  room('balcony', {
    name: 'Upper Balcony', floorName: 'upper', map: [3, 0], w: 384, h: 192, outdoor: true, wallH: 0, surface: 'stone', amb: 'forest', dark: 0.4, fog: 0.35, balcony: true,
    blocks: [[0, 0, 384, 80]],
    props: [P('railing', 0, 68), P('railing', 64, 68), P('railing', 128, 68), P('railing', 192, 68, { broken: false }), P('railing', 256, 68), P('railing', 320, 68), P('plant', 20, 150), P('bench', 300, 150), P('lamppost', 352, 86)],
    doors: [D('w', 'w', 128, 'upperhall:e')],
    spots: [H('h_rail', 190, 82, 70, 10, 'Newer section of railing'), H('h_view', 70, 82, 70, 10, 'View over the lake')]
  });
  const bedroom = (id, name, map, o) => room(id, Object.assign({ name, floorName: 'upper', map, w: 288, h: 208, floor: 'wood', wall: 'stripe', surface: 'wood', dark: 0.52, doors: [D('s', 's', 144, o.to)] }, o));
  bedroom('r_eleanor', 'Eleanor’s Bedroom', [1, 0], { to: 'upperhall:n1', wall: 'rose',
    props: [P('rug', 104, 120, { color: '#5a2850' }), P('bed', 24, 52, { color: '#7a3a5c' }), P('nightstand', 68, 50), P('window', 130, 6), P('vanity', 186, 30), P('wardrobe', 240, 20), P('painting', 62, 14, { kind: 'portrait', color: '#8c4a70' }), P('armchair', 220, 140, { color: '#8a4a70' }), P('plant', 8, 160), P('photo', 214, 52)],
    spots: [H('h_vanity', 186, 62, 32, 14, 'Dressing table'), H('h_eward', 240, 60, 34, 16, 'Wardrobe'), H('h_ebed', 24, 76, 40, 28, 'Bed')] });
  bedroom('r_victoria', 'Your Room', [2, 0], { to: 'upperhall:n2',
    props: [P('rug', 104, 116, { color: '#2a2c58' }), P('bed', 30, 52, { color: '#4a3a78' }), P('nightstand', 74, 50), P('window', 130, 6), P('desk', 200, 60), P('chair', 216, 88), P('typewriter', 214, 62), P('suitcase', 30, 160), P('wardrobe', 244, 130), P('painting', 62, 14, { kind: 'lake' }), P('mirror', 252, 6)],
    spots: [H('h_vbed', 30, 76, 40, 28, 'Bed'), H('h_vdesk', 200, 72, 46, 18, 'Writing desk'), H('h_vcase', 30, 162, 22, 14, 'Suitcase'), H('h_vmirror', 252, 40, 22, 10, 'Mirror')] });
  bedroom('r_margaret', 'Margaret’s Room', [3, 1], { to: 'upperhall:n3', wall: 'green',
    props: [P('rug', 104, 116, { color: '#2c4456' }), P('bed', 222, 52, { color: '#4d6272' }), P('nightstand', 202, 50), P('window', 112, 6), P('armchair', 36, 66, { color: '#4d6272' }), P('tablelamp', 78, 80), P('table', 66, 90), P('wardrobe', 16, 140), P('plant', 252, 162), P('suitcase', 200, 164), P('painting', 176, 14, { kind: 'lake' })],
    spots: [H('h_mtable', 66, 96, 40, 20, 'Side table'), H('h_mbed', 222, 76, 40, 28, 'Bed')] });
  bedroom('r_james', 'James’s Room', [0, 1], { to: 'westhall:n1', wall: 'dark',
    props: [P('rug', 104, 116, { color: '#1e2844' }), P('bed', 26, 52, { color: '#2c3a5e' }), P('nightstand', 70, 50), P('window', 130, 6), P('desk', 190, 90), P('chair', 208, 116), P('paper', 204, 94), P('paper', 218, 96), P('bottles', 196, 86), P('suitcase', 40, 164), P('wardrobe', 244, 20), P('coatrack', 252, 150)],
    spots: [H('h_jdesk', 190, 102, 48, 18, 'Desk'), H('h_jcase', 40, 166, 22, 14, 'Briefcase')] });
  bedroom('r_daniel', 'Daniel’s Room', [1, 1], { to: 'westhall:n2', wall: 'dark',
    props: [P('rug', 104, 116, { color: '#43283c' }), P('bed', 222, 52, { color: '#4f3b48' }), P('nightstand', 202, 50), P('window', 112, 6), P('cabinet', 30, 36), P('bottles', 38, 30), P('armchair', 60, 110, { color: '#4f3b48' }), P('table', 100, 130), P('paper', 112, 132), P('painting', 62, 14, { kind: 'house' }), P('trunk', 224, 160)],
    spots: [H('h_dtable', 100, 138, 40, 18, 'Low table'), H('h_dtrunk', 224, 164, 30, 16, 'Travelling trunk')] });

  /* ================= THE CLOSED WING ================= */
  room('endless', {
    name: 'The Endless Staircase', floorName: 'closed wing', map: [0, 0], w: 384, h: 688, wallH: 0, surface: 'wood', amb: 'stairs', music: 'stairs', dark: 0.46, motes: 'dust', stairwell: true,
    walk: [[150, 616, 84, 72], [70, 600, 164, 36], [70, 480, 44, 150], [70, 462, 244, 40], [270, 344, 44, 150], [70, 326, 244, 40], [70, 208, 44, 150], [70, 190, 244, 40], [270, 80, 44, 140], [170, 72, 144, 36], [170, 20, 44, 80]],
    props: [P('candle', 118, 578), P('candle', 318, 440), P('candle', 52, 304), P('candle', 318, 168), P('candle', 156, 50)],
    doors: [D('s', 's', 192, 'westhall:w'), D('n', 'n', 192, 'closedwing:s', { y: 20, plain: true })],
    spots: [H('h_marks', 72, 470, 40, 14, 'Marks on the wall'), H('h_window', 274, 330, 36, 16, 'A window onto nothing'), H('h_halfway', 92, 196, 30, 14, 'Framed drawing')]
  });
  room('closedwing', {
    name: 'The Closed Wing', floorName: 'closed wing', map: [0, 2], w: 448, h: 176, floor: 'rough', wall: 'dark', surface: 'wood', amb: 'stairs', music: 'stairs', dark: 0.68, motes: 'dust',
    props: [P('sheet', 66, 40, { seed: 2 }), P('sheet', 342, 40, { seed: 3 }), P('painting', 150, 12, { kind: 'portrait', color: '#b98aa0' }), P('painting', 274, 12, { kind: 'house' }), P('cobweb', 2, 48), P('candle', 128, 36), P('candle', 310, 36), P('crate', 414, 140), P('chair', 24, 140)],
    doors: [D('s', 's', 224, 'endless:n'), D('w', 'w', 112, 'archive:e'), D('e', 'e', 112, 'annaroom:w', { lock: locks.anna }), D('n', 'n', 224, null, { lock: () => 'The last door has been nailed shut from this side.' })],
    spots: [H('h_hallpaint', 150, 42, 28, 12, 'Unfinished portrait')]
  });
  room('archive', {
    name: 'The Archive', floorName: 'closed wing', map: [0, 1], w: 416, h: 256, floor: 'rough', wall: 'brick', surface: 'wood', amb: 'stairs', music: 'stairs', dark: 0.64, motes: 'dust',
    props: [P('shelf', 20, 16), P('shelf', 66, 16), P('shelf', 112, 16), P('shelf', 264, 16), P('shelf', 310, 16), P('shelf', 356, 16), P('window', 194, 6), P('worktable', 128, 116), P('ledger', 164, 128), P('paper', 216, 126), P('photo', 244, 130), P('shelf', 20, 100), P('shelf', 66, 100), P('shelf', 314, 100), P('shelf', 360, 100), P('shelf', 20, 180), P('shelf', 360, 180), P('crates', 90, 200), P('trunk', 280, 214), P('candle', 138, 104), P('candle', 268, 104)],
    doors: [D('e', 'e', 80, 'closedwing:w')], lights: [[208, 132, 90, 0.85, 1]],
    spots: [H('h_ledger', 156, 136, 30, 22, 'Household accounts'), H('h_dletter', 206, 136, 26, 22, 'Bundle of letters'), H('h_board', 236, 136, 30, 22, 'Spread the evidence out'), H('h_box', 280, 216, 32, 18, 'Archive box')]
  });
  room('annaroom', {
    name: 'The Room That Was Kept', floorName: 'closed wing', map: [1, 4], w: 288, h: 208, floor: 'wood', wall: 'rose', surface: 'wood', amb: 'dream', music: 'truth', dark: 0.55, motes: 'dust',
    props: [P('rug', 104, 116, { color: '#6a3a60' }), P('bed', 26, 52, { color: '#b98aa0' }), P('nightstand', 70, 50), P('window', 130, 6), P('desk', 200, 60), P('paper', 214, 66), P('paper', 230, 68), P('chair', 216, 88), P('bookshelf', 226, 120, { seed: 31 }), P('painting', 62, 14, { kind: 'portrait', color: '#b98aa0' }), P('sheet', 20, 150, { seed: 7 }), P('cobweb', 2, 48)],
    doors: [D('w', 'w', 120, 'closedwing:e')],
    spots: [H('h_tracing', 200, 72, 48, 18, 'Desk drawer'), H('h_annabed', 26, 76, 40, 28, 'Folded dress'), H('h_annabook', 226, 156, 48, 14, 'A shelf of notebooks')]
  });

  /* ================= THE LAKE ================= */
  room('lake', {
    name: 'The Lake of Hours', floorName: 'outside', w: 768, h: 416, outdoor: true, wallH: 0, surface: 'grass', amb: 'lake', music: 'lake', dark: 0.34, fog: 0.6, motes: 'fireflies', dawn: true, points: { door: { x: 594, y: 260, dir: 'down' } },
    ground: { paths: [[0, 248, 200, 32], [168, 250, 440, 30], [360, 190, 40, 70], [576, 244, 34, 16]], clearings: [[530, 226, 160, 80]] },
    water: [[0, 0, 768, 218]],
    blocks: [[0, 0, 360, 222], [400, 0, 80, 222], [516, 0, 252, 222], [480, 0, 36, 70], [360, 0, 40, 60], [400, 0, 80, 70], [400, 108, 116, 114]],
    pier: [[360, 60, 40, 170], [360, 70, 156, 38], [480, 70, 36, 60]],
    props: [P('boathouse', 540, 168), P('boat', 326, 100, { color: '#7a3a58' }), P('boat', 446, 122, { color: '#3f4a78' }), P('boat', 520, 66), P('post', 354, 60), P('post', 398, 60), P('post', 354, 130), P('post', 512, 64), P('lamppost', 398, 176), P('bench', 250, 296), P('log', 100, 312), P('rock', 222, 226), P('rock', 470, 226), P('rock', 700, 300),
      P('reeds', 40, 206), P('reeds', 66, 210, { seed: 8 }), P('reeds', 130, 204, { seed: 9 }), P('reeds', 300, 208), P('reeds', 420, 206, { seed: 2 }), P('reeds', 700, 206, { seed: 3 }), P('lily', 90, 150), P('lily', 180, 184), P('lily', 260, 130), P('lily', 600, 130), P('lily', 680, 160), P('bush', 30, 300, { seed: 1 }), P('bush', 700, 240, { seed: 6 })],
    trees: { keep: [[0, 0, 768, 240], [0, 232, 210, 70], [160, 236, 480, 80], [230, 280, 90, 40], [520, 140, 200, 140], [340, 180, 80, 100], [80, 300, 100, 40]], step: 46, seed: 11 },
    doors: [D('w', 'w', 262, 'conservatory:e')],
    spots: [H('l_clara', 326, 108, 44, 46, 'Moored rowing boat'), H('l_blue', 446, 128, 40, 40, 'Moored rowing boat'), H('l_white', 516, 72, 30, 50, 'Moored rowing boat'), H('l_water', 480, 126, 36, 12, 'The water'), H('l_bench', 250, 300, 36, 14, 'Bench'), H('l_door', 580, 246, 36, 14, 'Boathouse door', { enter: 'boathouse:s' })]
  });
  room('boathouse', {
    name: 'The Boathouse', floorName: 'outside', w: 288, h: 192, floor: 'rough', wall: 'planks', surface: 'wood', amb: 'lake', music: 'lake', dark: 0.6, motes: 'dust',
    props: [P('window', 40, 6, { dawn: true }), P('window', 220, 6, { dawn: true }), P('shelf', 110, 14), P('boat', 36, 80, { color: '#8a6a70' }), P('crates', 226, 60), P('barrel', 250, 140), P('table', 150, 90), P('candle', 176, 78), P('cobweb', 2, 48), P('ladder', 190, 8), P('crate', 14, 150)],
    doors: [D('s', 's', 144, 'lake:door')],
    spots: [H('h_bhtable', 150, 96, 40, 20, 'Workbench'), H('h_bhhooks', 110, 44, 40, 12, 'Oar rack')]
  });

  /* ================= THE PLACE BETWEEN ================= */
  room('dream', {
    name: 'The Place Between', floorName: 'between', w: 384, h: 640, wallH: 0, surface: 'stone', amb: 'dream', music: 'dream', dark: 0.3, fog: 0.8, motes: 'stars', dreamscape: true,
    walk: [[168, 500, 48, 140], [96, 476, 192, 40], [96, 360, 48, 130], [96, 340, 192, 40], [240, 230, 48, 130], [120, 210, 168, 40], [168, 130, 48, 100], [92, 60, 200, 90]],
    props: [P('lamp', 204, 560), P('chair', 112, 480), P('lamp', 82, 344), P('clock', 290, 190), P('piano_stool', 104, 222), P('column', 70, 40), P('column', 296, 40), P('lamp', 112, 56), P('lamp', 252, 56)],
    doors: [], spots: [H('d_chair', 112, 488, 16, 14, 'An empty chair'), H('d_lamp', 82, 370, 18, 12, 'A desk lamp, still lit'), H('d_clock', 290, 232, 20, 14, 'A clock with no hands')]
  });
  room('desk', {
    name: '', w: 384, h: 216, wallH: 0, cinematic: true, amb: 'rainroom', music: 'title', dark: 0, doors: [], spots: []
  });
})();
