'use strict';
/* The estate plan, door labels and route guidance. Everything is read from the real rooms and doors,
   so the plan cannot disagree with the world. It guides; it never moves the player. */
(function () {
  const nav = G.nav = {};
  const FLOORS = [['grounds', 'Grounds', 'outside'], ['ground', 'Ground floor', 'ground'], ['upper', 'Upper floor', 'upper'], ['wing', 'Closed wing', 'closed wing']];
  /* where each room is drawn on its sheet: x, y, w, h in a 320 × 150 plan */
  const PLAN = {
    ballroom: [14, 24, 90, 56], stairhall: [110, 24, 70, 56], storage: [186, 34, 36, 36], study: [228, 24, 50, 56],
    dining: [28, 88, 76, 50], entrance: [110, 88, 70, 50], library: [186, 88, 68, 50], conservatory: [258, 88, 50, 50],
    r_james: [20, 20, 46, 44], r_daniel: [72, 20, 46, 44], r_eleanor: [126, 20, 42, 44], r_victoria: [172, 20, 42, 44], r_margaret: [218, 20, 42, 44],
    westhall: [14, 72, 108, 30], upperhall: [126, 72, 136, 30], balcony: [268, 62, 44, 50],
    archive: [34, 14, 88, 58], closedwing: [128, 14, 82, 58], annaroom: [216, 14, 62, 58], endless: [146, 80, 46, 62],
    forest: [34, 98, 100, 46], drive: [54, 58, 62, 32], lake: [182, 18, 126, 96], boathouse: [262, 82, 36, 24]
  };
  const HOUSE = [30, 8, 122, 42];
  const SHORT = { entrance: 'Entrance Hall', stairhall: 'Grand Staircase', storage: 'Storage', study: 'Study', dining: 'Dining Room', library: 'Library', conservatory: 'Conservatory', ballroom: 'Ballroom', r_james: 'James', r_daniel: 'Daniel', r_eleanor: 'Eleanor', r_victoria: 'Your room', r_margaret: 'Margaret', westhall: 'West Corridor', upperhall: 'East Corridor', balcony: 'Balcony', archive: 'Archive', closedwing: 'Closed Wing', annaroom: 'Kept room', endless: 'Long stair', forest: 'Bellhaven Woods', drive: 'The Drive', lake: 'The Lake', boathouse: 'Boathouse' };
  const ABOUT = {
    entrance: 'The front door, the portrait and the guest register.', stairhall: 'The centre of the house. Stairs to the upper floor.', storage: 'Trunks, crates and paint tins.', study: 'Arthur’s room, through the library.', dining: 'West of the entrance hall.', library: 'East of the entrance hall. The study and conservatory open off it.', conservatory: 'Clara’s roses. The garden door on its east wall leads to the lake.', ballroom: 'West of the grand staircase. A piano nobody plays.',
    r_james: 'Guest room, off the west corridor.', r_daniel: 'Guest room, off the west corridor.', r_eleanor: 'Eleanor’s own room.', r_victoria: 'The room aired for Miss Hayes.', r_margaret: 'Guest room, off the east corridor.', westhall: 'Ends in a heavy locked door.', upperhall: 'Bedrooms. Stairs down in the middle.', balcony: 'Open to the lake.',
    archive: 'Boxes, ledgers and a long table.', closedwing: 'Sheeted rooms above the long stair.', annaroom: 'A locked door with a painted flower.', endless: 'Climbs from the west corridor.', forest: 'The footpath up from the road.', drive: 'Gravel, lamps and the front steps.', lake: 'Pier, boats and boathouse. Reached by the garden door in the conservatory.', boathouse: 'On the near shore of the lake.'
  };
  const SIDE = { n: 'north', s: 'south', e: 'east', w: 'west' };
  const secret = ['endless', 'closedwing', 'archive', 'annaroom'];
  const seen = id => G.flag('seen_' + id);
  nav.known = id => {
    if (id === 'annaroom') return seen(id) || (seen('closedwing') && G.flag('annaKey'));
    if (secret.includes(id)) return seen(id) || G.flag('closedKey');
    if (id === 'boathouse') return seen('lake') || seen(id);
    return true;
  };
  const floorKey = r => (FLOORS.find(f => f[2] === r.floorName) || [null])[0];
  const floorTitle = r => (FLOORS.find(f => f[2] === r.floorName) || [null, ''])[1];
  nav.name = id => SHORT[id] || G.rooms[id].name;

  const locked = d => (d.lock && d.lock()) || null;
  function edges(id) {
    const r = G.rooms[id], out = [];
    for (const d of r.doors) if (d.to) out.push({ d, from: id, to: d.to.split(':')[0], locked: !!locked(d) });
    for (const s of r.spots) if (s.enter) out.push({ spot: s, from: id, to: s.enter.split(':')[0], locked: false });
    return out;
  }
  /* Shortest way there; prefers open doors, and reports a locked one if that is the only way. */
  nav.route = function (from, to) {
    for (const allow of [false, true]) {
      const prev = { [from]: null }, q = [from];
      while (q.length) { const id = q.shift(); for (const e of edges(id)) if ((allow || !e.locked) && !(e.to in prev)) { prev[e.to] = e; q.push(e.to); } }
      if (to in prev) { const path = []; for (let e = prev[to]; e; e = prev[e.from]) path.unshift(e); return { path, blocked: path.find(e => e.locked) || null }; }
    }
    return null;
  };
  nav.describeStep = function (e) {
    const t = nav.known(e.to) && (seen(e.to) || !secret.includes(e.to)) ? nav.name(e.to) : 'a room you have not been in';
    if (e.spot) return 'the boathouse door, on the near shore';
    const d = e.d, a = G.rooms[e.from], b = G.rooms[e.to];
    if (e.from === 'stairhall' && e.to === 'upperhall') return 'the stairs up, to the East Corridor';
    if (e.from === 'upperhall' && e.to === 'stairhall') return 'the stairs down, to the Grand Staircase';
    if (e.from === 'conservatory' && e.to === 'lake') return 'the garden door (east wall), out to the lake';
    if (d.id === 's' && e.from === 'entrance') return 'the front door, out to the drive';
    if (a.id === 'westhall' && b.id === 'endless') return 'the heavy door at the west end, to the long stair';
    return 'the ' + SIDE[d.side] + (a.outdoor ? ' path, to ' : ' door, to ') + t;
  };

  /* Where the current objective is, when saying so gives nothing away. */
  nav.destination = function () {
    const f = G.flag, has = id => G.state.evidence.includes(id), c = G.state.chapter;
    const rooms = { arthur: 'study', eleanor: 'dining', james: 'ballroom', margaret: 'conservatory', daniel: 'library' };
    if (c === 1) return f('metAll') ? 'entrance' : 'drive';
    if (c === 2) { if (f('goToBed')) return 'r_victoria'; const w = Object.keys(rooms).find(w => !f('talk2_' + w)); if (w) return rooms[w]; return ['register', 'portrait', 'cutting', 'ledger', 'photo'].filter(has).length >= 3 ? 'dining' : null; }
    if (c === 3) {
      if (!f('discovered')) return 'study';
      const at = { eleanor: 'dining', james: 'entrance', margaret: 'conservatory', daniel: 'library' };
      const w = Object.keys(at).find(w => !f('acc_' + w)); if (w) return at[w];
      if (!has('claranote')) return 'study';
      if (has('statement')) return null;
      // until the lake has been seen, point only at the room to search; once there, at the door itself
      return seen('lake') || G.state.room === 'conservatory' ? 'lake' : 'conservatory';
    }
    if (c === 4) {
      if (f('jamesDead')) return 'archive';
      if (f('showdownDone')) return 'endless';
      if (f('reconstructed')) return 'ballroom';
      if (!seen('closedwing')) return 'closedwing';
      if (!has('dannote') || !has('jamesnote')) return 'archive';
      if (!has('tracing')) return f('annaKey') ? 'annaroom' : 'archive';
      return has('margletter') ? 'archive' : 'ballroom';
    }
    if (c === 5) return f('revealed') ? null : 'lake';
    return null;
  };
  /* Lines for the journal. */
  nav.guide = function () {
    const r = G.game.room(), out = [];
    if (!r || r.dreamscape) return out;
    out.push(['You are in', r.name + ' — ' + floorTitle(r).toLowerCase()]);
    const to = nav.destination();
    if (!to) return out;
    const t = G.rooms[to];
    if (to === r.id) { out.push(['Destination', 'You are there.']); return out; }
    out.push(['Destination', nav.name(to) + ' — ' + floorTitle(t).toLowerCase() + (t.floorName !== r.floorName ? ' (another floor)' : '')]);
    const route = nav.route(r.id, to);
    if (!route) return out;
    out.push(['Go by', nav.describeStep(route.path[0])]);
    const stairs = route.path.slice(1).find(e => (e.from === 'stairhall' && e.to === 'upperhall') || (e.from === 'upperhall' && e.to === 'stairhall') || (e.from === 'westhall' && e.to === 'endless') || (e.from === 'conservatory' && e.to === 'lake'));
    if (stairs) out.push(['Then', nav.describeStep(stairs)]);
    out.push(['Access', route.blocked ? 'A door on the way is locked for now.' : 'The way is open.']);
    return out;
  };

  /* ---------- labels on the doors themselves ---------- */
  nav.doorPoint = (r, d) => d.side === 'n' ? [d.at, (d.y || r.wallH) + 2] : d.side === 's' ? [d.at, r.h - 6] : d.side === 'w' ? [6, d.at + 2] : [r.w - 6, d.at + 2];
  nav.doorLabel = function (r, d) {
    if (!d.to) return '◆ Sealed door';
    const to = d.to.split(':')[0], shut = locked(d);
    const arrow = shut ? '◆' : { n: '▲', s: '▼', w: '◀', e: '▶' }[d.side];
    let name = nav.name(to);
    if (r.id === 'stairhall' && to === 'upperhall') name = 'Stairs up · East Corridor';
    else if (r.id === 'upperhall' && to === 'stairhall') name = 'Stairs down';
    else if (to === 'lake') name = 'Garden door · to the lake';
    else if (r.id === 'entrance' && d.id === 's') name = 'Front door · to the drive';
    else if (secret.includes(to) && !seen(to)) name = shut ? 'Locked door' : to === 'endless' ? 'Long stair' : 'A door';
    else if (/^r_/.test(to)) name = to === 'r_victoria' ? 'Your room' : G.rooms[to].name;
    return arrow + ' ' + name + (shut && !/Locked/.test(name) ? ' · shut' : '');
  };
  /* A soft pool of light across each usable threshold. */
  nav.drawCues = function (ctx, r, cam, t) {
    const calm = G.settings.reduceMotion;
    const marks = r.doors.filter(d => d.to).map(d => ({ p: nav.doorPoint(r, d), side: d.side, shut: !!locked(d), stairs: d.stairs || d.stairsDown }))
      .concat(r.spots.filter(s => s.enter).map(s => ({ p: [s.x + s.w / 2, s.y + 6], side: 'n', shut: false })));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const m of marks) {
      const x = Math.round(m.p[0] - cam.x), y = Math.round(m.p[1] - cam.y);
      const a = (m.shut ? 0.05 : 0.13) + (calm || m.shut ? 0 : Math.sin(t * 2.2 + x) * 0.035);
      const flat = m.side === 'n' || m.side === 's';
      const rgb = r.outdoor || r.id === 'conservatory' && m.side === 'e' ? '170,200,255' : '255,196,160';
      for (let i = 3; i > 0; i--) { ctx.fillStyle = 'rgba(' + rgb + ',' + (a / i).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(x, y + (m.side === 'n' ? 4 : 0), flat ? 6 + i * 4 : 1 + i * 3, flat ? 1 + i * 2.5 : 6 + i * 4, 0, 0, 7); ctx.fill(); }
      if (!m.shut) { ctx.fillStyle = 'rgba(' + rgb + ',0.5)'; if (flat) ctx.fillRect(x - 9, y + (m.side === 'n' ? -1 : 3), 18, 1); else ctx.fillRect(x + (m.side === 'w' ? -5 : 5), y - 11, 1, 22); }
    }
    ctx.restore();
  };

  /* ---------- the plan ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const S = (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; return e; };
  const onPlan = (id, d) => { const [x, y, w, h] = PLAN[id], r = G.rooms[id]; const fx = G.clamp(d.side === 'w' ? 0 : d.side === 'e' ? 1 : d.at / r.w, 0.06, 0.94), fy = G.clamp(d.side === 'n' ? 0 : d.side === 's' ? 1 : d.at / r.h, 0.08, 0.92); return [x + (d.side === 'w' ? 0 : d.side === 'e' ? w : fx * w), y + (d.side === 'n' ? 0 : d.side === 's' ? h : fy * h)]; };

  G.ui.map = function () {
    if (document.querySelector('#ui .atlas')) return;
    const E = G.ui.el, esc = G.ui.esc;
    const L = G.ui.layer('atlas', { pause: true });
    const box = E('div', 'blueprint');
    L.node.appendChild(box);
    const here = G.game.room();
    let floor = floorKey(here) || 'ground', sel = PLAN[here.id] ? here.id : null;
    G.audio.sfx('page');
    const roomsOn = key => Object.keys(PLAN).filter(id => floorKey(G.rooms[id]) === key && nav.known(id));
    const marker = (g, x, y) => { g.appendChild(S('circle', { cx: x, cy: y, r: 6, class: 'ping' })); g.appendChild(S('circle', { cx: x, cy: y, r: 2.6, class: 'you' })); };
    function paint() {
      box.innerHTML = '';
      const tabs = E('div', 'floortabs', '<h2>Blackpine — plan of the estate</h2>');
      for (const [key, title] of FLOORS) { const b = E('button', key === floor ? 'on' : '', esc(title) + (floorKey(here) === key ? ' ●' : '')); b.dataset.floor = key; b.onclick = () => { floor = key; sel = null; G.audio.sfx('page'); paint(); }; tabs.appendChild(b); }
      box.appendChild(tabs);
      const svg = S('svg', { viewBox: '0 0 320 158', class: 'sheetplan' });
      for (let x = 0; x <= 320; x += 16) svg.appendChild(S('line', { x1: x, y1: 0, x2: x, y2: 150, class: 'grid' }));
      for (let y = 6; y <= 150; y += 16) svg.appendChild(S('line', { x1: 0, y1: y, x2: 320, y2: y, class: 'grid' }));
      const ids = roomsOn(floor);
      if (!ids.length) svg.appendChild(S('text', { x: 160, y: 78, class: 'sealed' }, 'Sealed. No plan of this wing has survived.'));
      if (floor === 'grounds') {
        svg.appendChild(S('rect', { x: HOUSE[0], y: HOUSE[1], width: HOUSE[2], height: HOUSE[3], class: 'house' }));
        svg.appendChild(S('text', { x: HOUSE[0] + HOUSE[2] / 2, y: HOUSE[1] + 23, class: 'label' }, 'Blackpine House'));
      }
      /* connections between rooms on this sheet, and ways off it */
      const links = S('g', {}), tops = S('g', {}), done = {};
      for (const id of ids) for (const d of G.rooms[id].doors) {
        const p = onPlan(id, d);
        if (!d.to) { tops.appendChild(S('path', { d: 'M' + (p[0] - 3) + ' ' + p[1] + 'l3 -3 l3 3 l-3 3z', class: 'lock' })); continue; }
        const [to, exit] = d.to.split(':'), shut = !!locked(d), same = ids.includes(to);
        if (same) {
          const k = [id, to].sort().join(); const q = onPlan(to, G.rooms[to].doors.find(x => x.id === exit) || { side: 'w', at: 0 });
          if (!done[k]) links.appendChild(S('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'way' + (shut ? ' shut' : '') }));
          done[k] = 1;
        } else if (nav.known(to) || shut) {
          const stairs = (id === 'stairhall' && to === 'upperhall') || (id === 'upperhall' && to === 'stairhall') || (id === 'westhall' && to === 'endless') || (id === 'endless' && to === 'westhall') || to === 'closedwing' && id === 'endless' || id === 'closedwing' && to === 'endless';
          const dx = { w: -1, e: 1, n: 0, s: 0 }[d.side], dy = { n: -1, s: 1, w: 0, e: 0 }[d.side];
          let q = [p[0] + dx * 10, p[1] + dy * 8];
          if (floor === 'grounds' && to === 'entrance') q = [HOUSE[0] + HOUSE[2] / 2, HOUSE[1] + HOUSE[3]];
          if (floor === 'grounds' && to === 'conservatory') q = [HOUSE[0] + HOUSE[2], HOUSE[1] + 30];
          links.appendChild(S('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'way' + (shut ? ' shut' : '') }));
          const where = to === 'lake' ? 'to the lake' : to === 'drive' ? 'front door' : to === 'conservatory' ? 'garden door' : to === 'entrance' ? '' : stairs ? (id === 'upperhall' ? 'stairs down' : 'stairs') : nav.name(to);
          if (floor === 'grounds' && to === 'conservatory') tops.appendChild(S('text', { x: HOUSE[0] + HOUSE[2] + 3, y: HOUSE[1] + 26, class: 'exit start' }, 'garden door'));
          else if (where) tops.appendChild(S('text', { x: q[0] + dx * 2, y: q[1] + (d.side === 's' ? 6 : d.side === 'n' ? -2 : to === 'lake' || (shut && d.side === 'w') ? 10 : -3), class: 'exit' + (d.side === 'w' && q[0] < 30 ? ' start' : d.side === 'e' && q[0] > 290 ? ' end' : '') }, where));
          if (stairs) tops.appendChild(S('path', { d: 'M' + (p[0] - 5) + ' ' + (p[1] - 2) + 'h10 m-9 2h8 m-7 2h6', class: 'stairs' }));
        }
        if (shut) tops.appendChild(S('path', { d: 'M' + (p[0] - 3.2) + ' ' + p[1] + 'l3.2 -3.2 l3.2 3.2 l-3.2 3.2z', class: 'lock' }));
      }
      if (floor === 'grounds' && ids.includes('boathouse')) links.appendChild(S('line', { x1: 270, y1: 72, x2: 278, y2: 82, class: 'way' }));
      for (const id of ids.slice().sort(a => a === 'boathouse' ? 1 : -1)) {
        const [x, y, w, h] = PLAN[id];
        const g = S('g', { class: 'rm' + (seen(id) ? ' seen' : '') + (id === here.id ? ' cur' : '') + (id === sel ? ' sel' : '') + (id === 'lake' ? ' water' : ''), 'data-room': id });
        g.appendChild(S('rect', { x, y, width: w, height: h }));
        const small = w < 40 || id === 'boathouse' || id === 'conservatory';
        const unknown = id === 'annaroom' && !seen(id);
        g.appendChild(S('text', { x: x + w / 2, y: y + (id === 'lake' ? 24 : h / 2 + 2), class: 'label' + (small ? ' tiny' : '') }, unknown ? '?' : SHORT[id]));
        g.onclick = () => { sel = id; G.audio.sfx('select'); paint(); };
        svg.appendChild(g);
      }
      svg.append(links, tops);
      if (ids.includes(here.id) && G.player) {
        const [x, y, w, h] = PLAN[here.id];
        marker(svg, x + G.clamp(G.player.x / here.w, 0.05, 0.95) * w, y + G.clamp(G.player.y / here.h, 0.08, 0.92) * h);
      }
      const to = nav.destination();
      if (to && to !== here.id && ids.includes(to)) { const [x, y, w] = PLAN[to]; svg.appendChild(S('text', { x: x + w - 6, y: y + 9, class: 'goal' }, '✦')); }
      box.appendChild(svg);
      const info = E('div', 'info');
      if (sel && ids.includes(sel)) {
        const unknown = sel === 'annaroom' && !seen(sel);
        const ways = edges(sel).filter(e => e.d).map(e => SIDE[e.d.side] + ': ' + (nav.known(e.to) ? nav.name(e.to) : '?') + (e.locked ? ' (locked)' : ''));
        const status = sel === here.id ? 'You are here.' : seen(sel) ? 'Visited.' : 'Not yet entered.';
        info.innerHTML = '<b>' + esc(unknown ? 'A locked room' : G.rooms[sel].name) + '</b> <em>' + esc(status) + '</em><span>' + esc(ABOUT[sel]) + '</span><span>' + esc(ways.join('  ·  ')) + '</span>';
      } else info.innerHTML = '<span>You are in ' + esc(here.name) + '. Choose a room to read about it.</span>';
      box.appendChild(info);
      box.appendChild(E('div', 'legend', '<span><i class="k you"></i>you</span><span><i class="k seen"></i>visited</span><span><i class="k new"></i>not entered</span><span><i class="k lock"></i>locked</span><span>✦ objective</span><span class="keys">A D floor · W S room · M close</span>'));
    }
    paint();
    L.key = k => {
      if (k === 'esc' || k === 'map' || k === 'journal' || k === 'act') { G.audio.sfx('page'); L.close(); return; }
      const fi = FLOORS.findIndex(f => f[0] === floor);
      if (k === 'left' || k === 'right') { floor = FLOORS[(fi + (k === 'left' ? 3 : 1)) % 4][0]; sel = null; G.audio.sfx('page'); paint(); }
      else if (k === 'up' || k === 'down') { const ids = roomsOn(floor); if (!ids.length) return; const i = ids.indexOf(sel); sel = ids[(i + (k === 'up' ? ids.length - 1 : 1) + (i < 0 && k === 'up' ? 1 : 0)) % ids.length]; G.audio.sfx('select'); paint(); }
    };
  };
})();
