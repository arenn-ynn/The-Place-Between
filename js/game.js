'use strict';
/* The running game: loop, movement, collision, doors, interaction, cutscene movement. */
(function () {
  const W = G.W, H = G.H;
  const game = G.game = { mode: 'menu', busy: 0, time: 0, npcs: [], cine: null, flash: 0, shake: 0, cam: { x: 0, y: 0 }, override: null, tint: null, dark: null };
  let ctx, stepDist = 0, near = null, doorCool = 0, lockedAt = null;

  const room = () => G.rooms[G.state.room];
  game.room = room;

  /* ---------- collision ---------- */
  const solidCache = {};
  function solids(r) {
    if (solidCache[r.id]) return solidCache[r.id];
    const s = r.blocks.slice();
    for (const [n, x, y] of G.roomProps(r)) { const f = G.props[n].foot; if (f && !G.props[n].flat) s.push([x + f[0], y + f[1], f[2], f[3]]); }
    return (solidCache[r.id] = s);
  }
  const hit = (x, y, q) => x + 4 > q[0] && x - 4 < q[0] + q[2] && y > q[1] && y - 5 < q[1] + q[3];
  game.solidAt = function (x, y, r = room(), npcs = game.npcs) {
    if (r.walk) { if (![[-4, -5], [4, -5], [-4, 0], [4, 0]].every(([dx, dy]) => r.walk.some(q => x + dx >= q[0] && x + dx <= q[0] + q[2] && y + dy >= q[1] && y + dy <= q[1] + q[3]))) return true; }
    else {
      const m = r.outdoor ? 6 : 13, top = r.outdoor ? 10 : r.wallH + 5;
      if (x < m || x > r.w - m || y < top || y > r.h - (r.outdoor ? 4 : 10)) {
        // only an exit opening may pass the room edge
        const d = r.doors.find(d => (d.side === 'n' && Math.abs(x - d.at) < 10 && y >= (d.y || r.wallH) - 2 && y < top) || (d.side === 's' && Math.abs(x - d.at) < 11 && y > r.h - 12 && y <= r.h) || (d.side === 'w' && x >= 2 && x < m && Math.abs(y - 3 - d.at) < 12) || (d.side === 'e' && x <= r.w - 2 && x > r.w - m && Math.abs(y - 3 - d.at) < 12));
        if (!d) return true;
      }
    }
    for (const q of solids(r)) if (hit(x, y, q)) {
      // water blocks never cover the pier
      if (r.pier && r.blocks.includes(q) && r.pier.some(p => x - 3 >= p[0] && x + 3 <= p[0] + p[2] && y - 3 >= p[1] && y <= p[1] + p[3])) continue;
      return true;
    }
    for (const n of npcs) if (!n.ghost && Math.abs(n.x - x) < 9 && Math.abs(n.y - y) < 6) return true;
    return false;
  };

  /* ---------- exits ---------- */
  game.exitPoint = function (r, id) {
    const d = r.doors.find(d => d.id === id);
    if (r.points && r.points[id]) return Object.assign({}, r.points[id]);
    if (!d) return { x: r.w / 2, y: r.h / 2, dir: 'down' };
    if (d.side === 'n') return { x: d.at, y: (d.y || r.wallH) + 14, dir: 'down' };
    if (d.side === 's') return { x: d.at, y: r.h - 24, dir: 'up' };
    if (d.side === 'w') return { x: 24, y: d.at + 3, dir: 'right' };
    return { x: r.w - 24, y: d.at + 3, dir: 'left' };
  };
  function doorAt(x, y) {
    const r = room();
    return r.doors.find(d => d.side === 'n' ? Math.abs(x - d.at) < 11 && y <= (d.y || r.wallH) + 7 && y > (d.y || r.wallH) - 8
      : d.side === 's' ? Math.abs(x - d.at) < 12 && y >= r.h - 8
      : d.side === 'w' ? x <= 9 && Math.abs(y - 3 - d.at) < 14
      : x >= r.w - 9 && Math.abs(y - 3 - d.at) < 14);
  }
  const DIRS = { up: 'n', down: 's', left: 'w', right: 'e' };

  async function useDoor(d) {
    const msg = d.lock && d.lock();
    if (msg) {
      if (lockedAt === d.id + G.state.room) return;
      lockedAt = d.id + G.state.room;
      G.audio.sfx('locked'); await game.run(() => G.ui.play('v: ' + msg)); return;
    }
    if (!d.to) return;
    const [to, exit] = d.to.split(':');
    await game.travel(to, exit, d);
  }

  game.travel = async function (to, exit, via) {
    game.busy++;
    G.audio.sfx(via && (via.stairs || via.stairsDown) ? 'creak' : (room().outdoor && G.rooms[to].outdoor ? 'step' : 'door'), 'grass');
    await G.ui.fade(1, G.cfg.transitionDuration * 0.45);
    game.enter(to, game.exitPoint(G.rooms[to], exit));
    await G.ui.fade(0, G.cfg.transitionDuration * 0.55);
    game.busy--;
    G.save();
    await G.story.check('enter');
  };

  game.enter = function (id, pos) {
    const r = G.rooms[id];
    G.state.room = id;
    G.player = { who: 'victoria', me: true, x: pos.x, y: pos.y, dir: pos.dir || 'down', pose: 'stand', moving: false };
    G.state.flags['seen_' + id] = true;
    if (G.ui.moods) G.ui.moods = {};
    near = null; lockedAt = null; doorCool = 0.25; game.override = null; game.dark = null; game.lift = 0;
    game.refreshCast();
    G.audio.ambience(G.story.ambienceFor(r));
    G.audio.music(G.story.musicFor(r));
    snapCamera();
    G.ui.hud(true);
  };
  game.refreshCast = function () {
    game.npcs = G.story.cast(G.state.room).map(n => Object.assign({ dir: 'down', pose: 'stand', seed: G.hash(n.who.length, n.x) * 6 }, n));
    // never leave the player standing inside someone
    for (const n of game.npcs) if (G.player && Math.abs(n.x - G.player.x) < 10 && Math.abs(n.y - G.player.y) < 8) n.y -= 14;
  };

  /* ---------- interaction ---------- */
  function rectDist(x, y, s) { const dx = Math.max(s.x - x, 0, x - (s.x + s.w)), dy = Math.max(s.y - y, 0, y - (s.y + s.h)); return Math.hypot(dx, dy); }
  function findNear() {
    const p = G.player; if (!p) return null;
    let best = null, bd = 1e9;
    for (const n of game.npcs) { const d = Math.hypot(n.x - p.x, (n.y - p.y) * 1.2); if (d < 28 && d - 8 < bd && !n.silent) { best = { npc: n, id: 'npc_' + n.who, x: n.x, y: n.y - 26, label: G.people[n.who].name }; bd = d - 8; } }
    for (const s of room().spots) {
      if (s.when && !s.when()) continue;
      const d = rectDist(p.x, p.y - 3, s);
      const face = { up: s.y + s.h / 2 < p.y, down: s.y + s.h / 2 > p.y - 8, left: s.x + s.w / 2 < p.x + 8, right: s.x + s.w / 2 > p.x - 8 }[p.dir];
      const score = d + (face ? 0 : 7);
      if (d < 17 && score < bd) { best = { spot: s, id: s.id, x: s.x + s.w / 2, y: s.y - 6, label: s.label }; bd = score; }
    }
    return best;
  }
  game.nearest = () => near;

  async function interact() {
    const t = near; if (!t) return;
    const p = G.player;
    if (t.npc) {
      const dx = t.npc.x - p.x, dy = t.npc.y - p.y;
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      if (!t.npc.fixed) t.npc.dir = { left: 'right', right: 'left', up: 'down', down: 'up' }[p.dir];
    }
    if (t.spot && t.spot.enter) { const [to, exit] = t.spot.enter.split(':'); await game.travel(to, exit); return; }
    p.pose = 'act';
    await game.run(() => G.story.interact(t.id));
    if (G.player) G.player.pose = 'stand';
    if (game.mode !== 'play') return;
    G.save();
    await G.story.check('interact');
  }

  /* Run a script with player control suspended. */
  game.run = async function (fn) {
    game.busy++;
    G.input.held.clear();
    try { await fn(); } finally { game.busy--; }
  };

  /* Walk a character (npc name or 'player') along points during a scene. */
  game.walk = function (who, x, y, speed = 46) {
    const a = who === 'player' ? G.player : game.npcs.find(n => n.who === who);
    if (!a) return Promise.resolve();
    return new Promise(res => { a.goal = { x, y, speed: speed * (G.fast ? 8 : 1), res }; });
  };
  /* Walk along several points. */
  game.path = async function (who, pts, speed) { for (const [x, y] of pts) await game.walk(who, x, y, speed); };
  /* Walk out of a scene: along the points, fading on the last stretch, then gone. */
  game.leave = async function (who, pts, speed = 56) {
    const a = game.npcs.find(n => n.who === who);
    if (!a) return;
    a.sit = false; a.pose = 'stand'; a.ghost = true; a.silent = true;
    await game.path(who, pts.slice(0, -1), speed);
    const [x, y] = pts[pts.length - 1];
    a.fadeFrom = Math.min(48, Math.hypot(x - a.x, y - a.y)) || 1;
    await game.walk(who, x, y, speed);
    game.npcs = game.npcs.filter(n => n !== a);
  };
  function moveGoal(a, dt) {
    const g = a.goal, dx = g.x - a.x, dy = g.y - a.y, d = Math.hypot(dx, dy), s = g.speed * dt;
    if (a.fadeFrom) a.alpha = Math.min(1, d / a.fadeFrom);
    if (d <= s) { a.x = g.x; a.y = g.y; a.moving = false; a.pose = 'stand'; a.goal = null; g.res(); return; }
    a.x += dx / d * s; a.y += dy / d * s; a.moving = true;
    a.dir = Math.abs(dx) > Math.abs(dy) * 1.1 ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }

  /* ---------- update ---------- */
  function update(dt) {
    const p = G.player;
    G.state.time += dt;
    if (doorCool > 0) doorCool -= dt;
    for (const a of [p, ...game.npcs]) if (a.goal) moveGoal(a, dt);
    if (!game.busy && !G.ui.blocking()) {
      const h = G.input.held;
      let vx = (h.has('right') ? 1 : 0) - (h.has('left') ? 1 : 0), vy = (h.has('down') ? 1 : 0) - (h.has('up') ? 1 : 0);
      p.moving = !!(vx || vy);
      if (p.moving) {
        if (vy && !vx) p.dir = vy < 0 ? 'up' : 'down';
        else if (vx && !vy) p.dir = vx < 0 ? 'left' : 'right';
        else if (!((p.dir === 'left' && vx < 0) || (p.dir === 'right' && vx > 0) || (p.dir === 'up' && vy < 0) || (p.dir === 'down' && vy > 0))) p.dir = vx < 0 ? 'left' : 'right';
        const len = Math.hypot(vx, vy), sp = G.cfg.movementSpeed * dt;
        vx = vx / len * sp; vy = vy / len * sp;
        const ox = p.x, oy = p.y;
        const stepAxis = (dx, dy) => { const n = Math.max(1, Math.ceil(Math.abs(dx + dy))); for (let i = 0; i < n; i++) { const nx = p.x + dx / n, ny = p.y + dy / n; if (game.solidAt(nx, ny)) return false; p.x = nx; p.y = ny; } return true; };
        const okx = vx ? stepAxis(vx, 0) : true, oky = vy ? stepAxis(0, vy) : true;
        // slide around corners so doorways feel forgiving
        if (!oky && !vx) { for (const s of [-1, 1]) for (let k = 2; k <= 8; k++) if (!game.solidAt(p.x + s * k, p.y + vy) && !game.solidAt(p.x + s, p.y)) { p.x += s * Math.min(sp, k); k = 9; break; } }
        if (!okx && !vy) { for (const s of [-1, 1]) for (let k = 2; k <= 8; k++) if (!game.solidAt(p.x + vx, p.y + s * k) && !game.solidAt(p.x, p.y + s)) { p.y += s * Math.min(sp, k); k = 9; break; } }
        stepDist += Math.hypot(p.x - ox, p.y - oy);
        if (stepDist > 17) { stepDist = 0; const r = room(); G.audio.sfx('step', r.pier && r.pier.some(q => p.x > q[0] && p.x < q[0] + q[2] && p.y > q[1] && p.y < q[1] + q[3]) ? 'wood' : r.surface); }
        // exits: the player has to be walking into them
        const d = doorCool <= 0 && doorAt(p.x, p.y);
        if (d && ((d.side === 'n' && vy < 0) || (d.side === 's' && vy > 0) || (d.side === 'w' && vx < 0) || (d.side === 'e' && vx > 0))) { p.moving = false; useDoor(d); return; }
        if (!d) lockedAt = null;
        // a locked door answers even though the wall stops you
        if (!oky && vy < 0) { const dd = room().doors.find(q => q.side === 'n' && Math.abs(p.x - q.at) < 12 && p.y < (q.y || room().wallH) + 12); if (dd && doorCool <= 0) useDoor(dd); }
      }
      near = findNear();
      // beats that begin by walking somewhere, not by pressing anything
      if (p.moving && G.state.chapter === 5 && !G.flag('revealed') && G.state.room === 'lake' && p.x > 110) { p.moving = false; G.story.check('move'); }
    } else if (!p.goal) p.moving = false;
    for (const a of [p, ...game.npcs]) {
      a.anim = (a.anim || 0) + dt;
      if (a.moving) { const f = Math.floor(a.anim * 7) % 4; a.pose = f === 0 ? 'a' : f === 2 ? 'b' : 'stand'; a.breathe = 0; }
      else { if (a.pose === 'a' || a.pose === 'b') a.pose = a.sit ? 'sit' : 'stand'; a.blink = (a.anim + (a.seed || 0)) % 4.2 < 0.14; a.breathe = (a.anim + (a.seed || 0)) % 2.6 > 1.6 ? 1 : 0; a.talk = G.ui.speaking === a.who && Math.floor(a.anim * 8) % 2 === 0; }
    }
    if (p.inBed) { p.blink = !p.awake; p.breathe = 0; p.talk = false; p.pose = 'stand'; }
    // the fallen do not blink, breathe or speak: their eyes stay closed
    for (const a of game.npcs) if (a.lying) { a.blink = true; a.breathe = 0; a.talk = false; }
    camera(dt);
  }

  function cameraTarget() {
    const r = room(), t = game.override || G.player;
    return { x: r.w <= W ? (r.w - W) / 2 : G.clamp(t.x - W / 2, 0, r.w - W), y: r.h <= H ? (r.h - H) / 2 : G.clamp(t.y - H / 2 - 10, 0, r.h - H) + (game.lift || 0) }; // lift raises a staged scene clear of the dialogue box
  }
  function snapCamera() { const t = cameraTarget(); game.cam.x = t.x; game.cam.y = t.y; }
  function camera(dt) {
    const t = cameraTarget(), k = G.settings.reduceMotion ? 1 : 1 - Math.pow(game.override ? 0.12 : 0.0005, dt);
    game.cam.x = G.lerp(game.cam.x, t.x, k); game.cam.y = G.lerp(game.cam.y, t.y, k);
  }

  /* ---------- draw ---------- */
  let thunderT = 12;
  function draw(dt) {
    const t = game.time;
    if (game.cine) { G.ui.doorLabel(''); G.scenes[game.cine.name](ctx, t, game.cine); return; }
    if (game.mode === 'menu') { G.scenes.exterior(ctx, t, { menu: true, rain: 0.35 }); return; }
    if (!G.player) { G.scenes.black(ctx); return; }
    const r = room();
    const stormy = G.state.chapter === 2 || G.state.chapter === 4;
    if (stormy && !r.outdoor && G.cfg.screenEffects.rain) { thunderT -= dt; if (thunderT < 0) { thunderT = 14 + Math.random() * 20; if (!G.settings.reduceMotion) game.flash = 0.4; setTimeout(() => G.audio.sfx('thunder'), 500); } }
    game.flash = Math.max(0, game.flash - dt * 1.6);
    let sx = 0, sy = 0;
    if (game.shake > 0) { game.shake -= dt; if (G.cfg.screenEffects.screenShake && !G.settings.reduceMotion) { sx = Math.round((Math.random() - 0.5) * 4); sy = Math.round((Math.random() - 0.5) * 3); } }
    G.drawWorld(ctx, { room: r, camX: game.cam.x + sx, camY: game.cam.y + sy, actors: [...game.npcs, G.player], time: t, flash: game.flash, tint: game.tint || G.story.tintFor(r), dark: game.dark, rain: r.balcony && stormy ? 1 : 0 });
    const free = !game.busy && !G.ui.blocking() && game.mode === 'play';
    if (free) G.nav.drawCues(ctx, r, { x: Math.round(game.cam.x), y: Math.round(game.cam.y) }, t);
    // the name of a nearby way out
    let door = null, dd = 52;
    if (free) for (const d of r.doors) { const [x, y] = G.nav.doorPoint(r, d), q = Math.hypot(G.player.x - x, G.player.y - y); if (q < dd) { dd = q; door = d; } }
    G.ui.doorLabel(door ? G.nav.doorLabel(r, door) : '', door ? G.nav.doorPoint(r, door) : null, door && door.side);
    // interaction marker
    if (near && !game.busy && !G.ui.blocking() && G.cfg.accessibility.showInteractMarkers) {
      const x = Math.round(near.x - game.cam.x), y = G.clamp(Math.round(near.y - game.cam.y + Math.sin(t * 4)), 10, H - 8);
      ctx.fillStyle = '#120c1f'; ctx.fillRect(x - 5, y - 7, 11, 11); ctx.fillStyle = '#f2dcea'; ctx.fillRect(x - 4, y - 6, 9, 9); ctx.fillRect(x - 1, y + 3, 3, 2);
      ctx.fillStyle = '#3a2050'; ctx.fillRect(x - 2, y - 4, 5, 1); ctx.fillRect(x - 2, y - 2, 4, 1); ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 2, y - 4, 1, 5);
    }
    G.ui.prompt(near && !game.busy && !G.ui.blocking() ? near.label : '');
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame); // first, so one bad frame can never stop the game
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    game.time += dt;
    if (game.mode === 'play' && !G.ui.paused()) update(dt);
    draw(dt);
  }

  G.onKey = k => {
    if (game.mode !== 'play') return;
    if (game.busy || G.ui.blocking()) { if (k === 'esc' && !G.ui.blocking() && !game.cine) G.ui.pause(); return; }
    if (k === 'act') interact();
    else if (k === 'esc') G.ui.pause();
    else if (k === 'journal') G.ui.journal();
    else if (k === 'map' && G.game.room().name && !G.game.room().dreamscape) G.ui.map();
  };

  game.start = function () {
    const cv = document.getElementById('screen');
    ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    requestAnimationFrame(frame);
  };
})();
