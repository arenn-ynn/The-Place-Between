'use strict';
/* HTML interface layered over the canvas: dialogue, choices, documents, journal, puzzles, menus. */
(function () {
  const ui = G.ui = { speaking: null };
  const $ = id => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const stack = []; // modal layers
  let curPrompt = '';

  const WHO = { v: 'victoria', r: 'arthur', e: 'eleanor', j: 'james', m: 'margaret', d: 'daniel', a: 'anna', c: 'caller' };

  /* Remember each speaker's last expression so changes dissolve, and tears carry on between lines. */
  ui.faces = {};
  function faceFor(who, mood) {
    const now = performance.now(), last = ui.faces[who];
    const recent = last && now - last.seen < 30000;
    const from = recent && last.mood !== mood ? last.mood : null;
    const grieving = m => m === 'wet' || m === 'cry';
    let since = now;
    if (recent && last.mood === mood) since = last.since;
    else if (recent && grieving(mood) && grieving(last.mood)) since = now - (mood === 'cry' ? 650 : 2000); // eyes already full
    const face = ui.faces[who] = { mood, since, seen: now };
    return { from, face, born: now };
  }

  ui.fit = function () {
    const s = Math.min(window.innerWidth / G.W, window.innerHeight / G.H);
    const u = s >= 2 ? Math.floor(s * 4) / 4 : s;
    const st = $('stage').style;
    st.width = G.W * u + 'px'; st.height = G.H * u + 'px';
    st.setProperty('--u', u + 'px');
    ui.applySettings();
  };
  ui.applySettings = function () {
    $('stage').style.setProperty('--ts', G.settings.textScale);
    $('stage').classList.toggle('contrast', !!G.settings.contrast);
    $('stage').classList.toggle('calm', !!G.settings.reduceMotion);
    G.audio.volumes();
  };

  ui.blocking = () => stack.length > 0;
  ui.paused = () => stack.some(l => l.pause);

  function layer(cls, opts = {}) {
    const node = el('div', 'layer ' + cls);
    $('ui').appendChild(node);
    const L = { node, pause: opts.pause };
    stack.push(L);
    const release = G.pushKeys(k => L.key && L.key(k));
    L.close = () => { release(); node.remove(); const i = stack.indexOf(L); if (i >= 0) stack.splice(i, 1); };
    return L;
  }
  ui.closeAll = () => { while (stack.length) stack[stack.length - 1].close(); $('caption').textContent = ''; };

  /* Keyboard navigation for any list of buttons. */
  function menuKeys(L, container, onEsc) {
    let i = 0;
    const list = () => Array.from(container.querySelectorAll('button:not([disabled]), input'));
    const mark = () => { const b = list(); b.forEach((x, j) => x.classList.toggle('sel', j === i)); if (b[i]) b[i].scrollIntoView({ block: 'nearest' }); };
    L.key = k => {
      const b = list(); if (!b.length) return;
      if (k === 'up') { i = (i + b.length - 1) % b.length; G.audio.sfx('select'); mark(); }
      else if (k === 'down') { i = (i + 1) % b.length; G.audio.sfx('select'); mark(); }
      else if ((k === 'left' || k === 'right') && b[i] && b[i].type === 'range') { b[i].value = +b[i].value + (k === 'left' ? -1 : 1) * +b[i].step; b[i].dispatchEvent(new Event('input')); }
      else if (k === 'act' && b[i]) b[i].click();
      else if (k === 'esc' && onEsc) onEsc();
      else if (/^n\d$/.test(k) && b[+k[1] - 1]) b[+k[1] - 1].click();
    };
    container.addEventListener('mousemove', e => { const j = list().indexOf(e.target); if (j >= 0 && j !== i) { i = j; mark(); } });
    setTimeout(mark, 0);
    return { reset() { i = 0; mark(); }, to(j) { i = j; mark(); } };
  }

  /* ---------- dialogue ---------- */
  ui.line = async function (who, text, mood) {
    while (ui.paused()) await G.wait(100);
    return new Promise(done => {
      const L = layer('dialogue ' + (who ? '' : 'narration'));
      const box = el('div', 'box');
      let port = null;
      const person = who ? G.people[who] : null;
      const art = who === 'victoria' && G.flag('bare') ? 'victoria_bare' : who;
      let look = null, mouth = false, anim = null;
      const paintFace = () => {
        const c = port.getContext('2d'), now = performance.now(), frame = Math.floor((now - look.face.since) / 110);
        look.face.seen = now;
        const mix = look.from ? G.clamp((now - look.born) / 160, 0, 1) : 1;
        c.clearRect(0, 0, 48, 56);
        if (mix < 1) c.drawImage(G.portrait(art, look.from, false, 99), 0, 0);
        c.globalAlpha = mix; c.drawImage(G.portrait(art, mood, mouth, frame), 0, 0); c.globalAlpha = 1;
        port.dataset.mood = mood; port.dataset.who = art;
      };
      if (person) {
        port = G.canvas(48, 56); port.className = 'portrait'; box.appendChild(port);
        look = faceFor(art, mood || 'neutral');
        paintFace();
        anim = setInterval(() => { if (!port.isConnected && L.node.parentNode === null) clearInterval(anim); else paintFace(); }, 70);
      }
      const body = el('div', 'body');
      if (person) body.appendChild(el('div', 'name', esc(who === 'victoria' && G.flag('revealed') ? 'Anna' : person.name)));
      const txt = el('div', 'text'); body.appendChild(txt); box.appendChild(body);
      const nx = el('div', 'next', '▾'); box.appendChild(nx);
      L.node.appendChild(box);
      const rest = el('span', 'ghost'), shown = el('span');
      txt.append(shown, rest); rest.textContent = text;
      let n = 0, full = false, timer = null, tick = 0;
      ui.speaking = who;
      const speed = G.fast ? 999 : G.settings.textSpeed;
      const finish = () => { full = true; clearInterval(timer); shown.textContent = text; rest.textContent = ''; nx.style.visibility = 'visible'; ui.speaking = null; mouth = false; if (port) paintFace(); };
      nx.style.visibility = 'hidden';
      if (speed >= 200) finish();
      else timer = setInterval(() => {
        n++; shown.textContent = text.slice(0, n); rest.textContent = text.slice(n);
        mouth = (n >> 2) % 2 === 1;
        if (person && ++tick % 3 === 0 && /\w/.test(text[n] || '')) G.audio.sfx('blip', person.pitch);
        if (n >= text.length) finish();
      }, 1000 / speed);
      const born = performance.now();
      const advance = () => {
        if (performance.now() - born < 60) return;
        if (!full) finish(); else { clearInterval(timer); clearInterval(anim); L.close(); done(); }
      };
      L.key = k => { if (k === 'act') advance(); else if (k === 'esc') ui.pause(); };
      L.node.addEventListener('click', advance);
    });
  };

  /* Script format, one per line:
       v: text          (speaker initial; optional mood  e(tense): text)
       * narration
       ~ 800            pause in milliseconds
       ! thunder        sound effect                                      */
  /* A feeling does not switch off between two sentences. A line without a mood keeps the last one the
     speaker showed in this room (or what the day has done to them), and tears are not taken back. */
  ui.moods = {};
  const PASSING = ['surprised', 'smile', 'pain'];
  ui.moodFor = function (who, tag) {
    const day = G.story.moodFor ? G.story.moodFor(who) : null, now = ui.moods[who] || day || 'neutral';
    const inTears = now === 'wet' || now === 'cry';
    if (!tag) return now;
    if (PASSING.includes(tag)) return tag;
    if (tag === 'angry') { if (!inTears) ui.moods[who] = tag; return tag; }
    if (inTears && tag !== 'wet' && tag !== 'cry') return 'wet';
    ui.moods[who] = tag;
    return tag;
  };

  ui.play = async function (script) {
    for (let raw of script.split('\n')) {
      const s = raw.trim(); if (!s) continue;
      if (s[0] === '~') { await G.wait(+s.slice(1)); continue; }
      if (s[0] === '@') { const [k, v] = s.slice(1).trim().split(/\s+/); if (G.game.cine) { G.game.cine[k] = +v; G.game.cine[k + 'At'] = performance.now(); } continue; }
      if (s[0] === '!') { G.audio.sfx(s.slice(1).trim()); continue; }
      if (s[0] === '*') { if (G.cfg.narrationEnabled) await ui.line('', s.slice(1).trim()); continue; }
      const m = s.match(/^(\w)(?:\((\w+)\))?:\s*(.*)$/);
      if (m) await ui.line(WHO[m[1]], m[3], ui.moodFor(WHO[m[1]], m[2]));
      else await ui.line('', s);
    }
  };

  ui.choose = async function (prompt, options) {
    while (ui.paused()) await G.wait(100);
    return new Promise(done => {
      const L = layer('choice');
      const box = el('div', 'box');
      if (prompt) box.appendChild(el('div', 'prompt', esc(prompt)));
      options.forEach((o, i) => { const b = el('button', 'opt', '<span>' + (i + 1) + '</span>' + esc(o)); b.onclick = () => { G.audio.sfx('confirm'); L.close(); done(i); }; box.appendChild(b); });
      L.node.appendChild(box);
      const nav = menuKeys(L, box); const inner = L.key;
      L.key = k => { if (k === 'esc') ui.pause(); else inner(k); };
      void nav;
    });
  };

  /* ---------- documents ---------- */
  ui.doc = function (d) {
    return new Promise(done => {
      G.audio.sfx('paper');
      const L = layer('docview');
      const sheet = el('div', 'sheet ' + (d.style || 'note'));
      sheet.appendChild(el('h2', '', esc(d.title)));
      if (d.sub) sheet.appendChild(el('div', 'sub', esc(d.sub)));
      if (d.photo) { const cv = G.canvas(48, 56); cv.className = 'photo'; cv.getContext('2d').drawImage(G.portrait(d.photo, 'smile'), 0, 0); sheet.appendChild(cv); }
      if (d.house) { const cv = G.canvas(120, 68); cv.className = 'house'; const off = G.canvas(G.W, G.H); G.scenes.exterior(off.getContext('2d'), 2, {}); const c = cv.getContext('2d'); c.filter = 'grayscale(1) sepia(0.25)'; c.drawImage(off, 92, 60, 200, 114, 0, 0, 120, 68); sheet.appendChild(cv); }
      for (const p of d.body) sheet.appendChild(el('p', p.startsWith('~') ? 'hand' : '', esc(p.replace(/^~/, ''))));
      const b = el('button', 'close', 'Put it down  (E)'); sheet.appendChild(b);
      L.node.appendChild(sheet);
      const born = performance.now();
      const close = () => { if (performance.now() - born < 150) return; G.audio.sfx('page'); L.close(); done(); };
      b.onclick = close;
      L.key = k => { if (k === 'act' || k === 'esc') close(); else if (k === 'down') sheet.scrollTop += 40; else if (k === 'up') sheet.scrollTop -= 40; };
    });
  };

  /* ---------- HUD ---------- */
  ui.hud = on => { $('hud').style.display = on && G.game.mode === 'play' ? '' : 'none'; ui.refreshObjective(); };
  ui.refreshObjective = () => {
    if (!G.story || G.game.mode !== 'play') return;
    const o = G.story.objective(), r = G.game.room();
    $('place').textContent = r ? r.name : '';
    $('objective').textContent = o.text;
  };
  ui.doorLabel = (label, at, side) => {
    const n = $('doorlabel');
    if (!label) { n.style.display = 'none'; return; }
    if (n.textContent !== label) n.textContent = label;
    const cam = G.game.cam;
    // keep the whole label on screen, a little inside the room from its door
    const half = label.length * 1.7 + 6;
    const x = G.clamp(at[0] - cam.x, half, G.W - half), y = G.clamp(at[1] - cam.y + (side === 'n' ? -30 : side === 's' ? -20 : -28), 24, G.H - 26);
    n.style.display = ''; n.style.left = 'calc(' + x.toFixed(1) + ' * var(--u))'; n.style.top = 'calc(' + y.toFixed(1) + ' * var(--u))';
  };
  ui.prompt = label => {
    if (label === curPrompt) return; curPrompt = label;
    const p = $('prompt'); p.style.display = label ? '' : 'none';
    p.innerHTML = label ? '<b>E</b> ' + esc(label) : '';
  };
  ui.toast = (title, text) => {
    const t = el('div', 'toast', '<b>' + esc(title) + '</b><span>' + esc(text) + '</span>');
    $('toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3300);
  };

  /* ---------- transitions ---------- */
  ui.fade = (to, ms) => new Promise(res => {
    const f = $('fade'), t = G.fast ? 20 : (ms == null ? G.cfg.transitionDuration : ms);
    f.style.transition = 'opacity ' + t + 'ms ease'; f.style.opacity = to;
    setTimeout(res, t + 20);
  });
  ui.chapterCard = async function (n) {
    const c = G.cfg.chapters[n - 1] || { name: '', description: '' };
    const card = $('card');
    card.innerHTML = '<div class="num">CHAPTER ' + ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'][n - 1] + '</div><div class="title">' + esc(c.name) + '</div><div class="rule"></div><div class="desc">' + esc(c.description) + '</div>';
    card.classList.add('show');
    G.audio.sfx('discover');
    await G.wait(4200);
    card.classList.remove('show');
    await G.wait(900);
  };
  ui.caption = async function (text, ms = 2600) {
    const c = $('caption');
    c.textContent = text; c.classList.add('show');
    await G.wait(ms);
    c.classList.remove('show');
    await G.wait(600);
  };

  /* ---------- pause and settings ---------- */
  ui.pause = function () {
    if (ui.paused() || G.game.mode !== 'play') return;
    const L = layer('menu pause', { pause: true });
    const box = el('div', 'panel');
    box.appendChild(el('h2', '', 'Paused'));
    const add = (label, fn) => { const b = el('button', '', label); b.onclick = fn; box.appendChild(b); return b; };
    add('Resume', () => L.close());
    add('Journal', () => { L.close(); ui.journal(); });
    add('Estate map', () => ui.map());
    const sv = add('Save game', () => { const ok = !G.game.busy && G.save('manual'); sv.textContent = ok ? 'Saved' : (G.game.busy ? 'Cannot save during a scene' : 'This browser will not store saves'); G.audio.sfx('confirm'); });
    add('Load last save', () => { const d = G.loadData(), slot = d.manual ? 'manual' : d.auto ? 'auto' : null; if (!slot) return; if (G.game.busy) return G.main.abandon(slot); ui.closeAll(); G.main.load(d[slot]); });
    add('Settings', () => ui.settings());
    add('Quit to title', () => { if (G.game.busy) return G.main.abandon(); G.save(); G.main.toTitle(); });
    box.appendChild(el('div', 'keys', 'WASD / arrows move · E interact · J journal · M map · Esc pause'));
    L.node.appendChild(box);
    menuKeys(L, box, () => L.close());
  };

  ui.settings = function () {
    const L = layer('menu', { pause: true });
    const box = el('div', 'panel wide');
    box.appendChild(el('h2', '', 'Settings'));
    const slider = (label, key, min, max, step, fmt) => {
      const row = el('label', 'row', '<span>' + label + '</span>'), i = el('input'), out = el('em');
      i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = G.settings[key];
      out.textContent = fmt(+i.value);
      i.oninput = () => { G.settings[key] = +i.value; out.textContent = fmt(+i.value); ui.applySettings(); G.saveSettings(); };
      row.append(i, out); box.appendChild(row);
    };
    const pct = v => Math.round(v * 100) + '%';
    slider('Music', 'music', 0, 1, 0.1, pct);
    slider('Sound effects', 'sfx', 0, 1, 0.1, pct);
    slider('Ambience', 'ambient', 0, 1, 0.1, pct);
    slider('Dialogue speed', 'textSpeed', 15, 215, 10, v => v >= 200 ? 'Instant' : Math.round(v) + '/s');
    slider('Text size', 'textScale', 0.85, 1.3, 0.05, pct);
    const toggle = (label, key) => { const b = el('button'); const paint = () => b.textContent = label + ': ' + (G.settings[key] ? 'On' : 'Off'); b.onclick = () => { G.settings[key] = !G.settings[key]; paint(); ui.applySettings(); G.saveSettings(); G.audio.sfx('select'); }; paint(); box.appendChild(b); };
    toggle('Reduce motion', 'reduceMotion');
    toggle('High-contrast text', 'contrast');
    const back = el('button', '', 'Back'); back.onclick = () => L.close(); box.appendChild(back);
    L.node.appendChild(box);
    menuKeys(L, box, () => L.close());
  };

  /* ---------- journal ---------- */
  let lastTab = 0;
  ui.journal = function () {
    G.audio.sfx('page');
    const L = layer('journal', { pause: true });
    const book = el('div', 'book');
    const tabs = ['Objectives', 'Characters', 'Evidence', 'Timeline', 'Map'];
    const bar = el('div', 'tabs'), body = el('div', 'pages');
    let tab = lastTab, sel = 0;
    const J = G.journalData, S = G.state;
    function entries() {
      if (tab === 1) return Object.keys(J.characters).filter(k => J.characters[k].when()).map(k => ({ id: k, label: G.people[k].name }));
      if (tab === 2) return S.evidence.map(id => ({ id, label: J.evidence[id].title, tag: J.evidence[id].type }));
      return [];
    }
    function paint() {
      lastTab = tab;
      Array.from(bar.children).forEach((b, i) => b.classList.toggle('on', i === tab));
      body.innerHTML = '';
      if (tab === 0) {
        const o = G.story.objective();
        const p = el('div', 'full');
        p.appendChild(el('h3', '', 'Chapter ' + S.chapter + ' — ' + esc((G.cfg.chapters[S.chapter - 1] || {}).name || '')));
        p.appendChild(el('p', 'now', esc(o.text)));
        const way = G.nav.guide();
        if (way.length) p.appendChild(el('div', 'way', way.map(([k, v]) => '<div><b>' + esc(k) + '</b><span>' + esc(v) + '</span></div>').join('')));
        const ul = el('ul', o.tasks.length > 3 ? 'split' : ''); for (const t of o.tasks) ul.appendChild(el('li', t.done ? 'done' : '', (t.done ? '✓ ' : '○ ') + esc(t.t))); p.appendChild(ul);
        p.appendChild(el('p', 'dim', S.evidence.length + ' discoveries recorded · ' + S.statements.length + ' statements noted'));
        if (G.cfg.accessibility.hintsAvailable && o.hint) { const h = el('button', 'hint', 'Show a hint  (H)'); h.onclick = () => { h.replaceWith(el('p', 'hinttext', esc(o.hint))); }; p.appendChild(h); }
        body.appendChild(p); return;
      }
      if (tab === 3) {
        const p = el('div', 'full');
        for (const [year, list] of [['2006', J.timeline2006], ['2026', J.timeline2026]]) {
          p.appendChild(el('h3', '', year));
          const shown = list.filter(e => e[0]());
          if (!shown.length) p.appendChild(el('p', 'dim', 'Nothing established yet.'));
          for (const e of shown) p.appendChild(el('div', 'event', '<b>' + esc(e[1]) + '</b><span>' + esc(typeof e[2] === 'function' ? e[2]() : e[2]) + '</span>'));
        }
        body.appendChild(p); return;
      }
      const list = entries(), left = el('div', 'list'), right = el('div', 'detail');
      if (!list.length) { body.appendChild(el('div', 'full', '<p class="dim">Nothing recorded yet.</p>')); return; }
      sel = G.clamp(sel, 0, list.length - 1);
      list.forEach((e, i) => { const b = el('button', i === sel ? 'sel' : '', esc(e.label) + (e.tag ? '<i>' + esc(e.tag) + '</i>' : '')); b.onclick = () => { sel = i; G.audio.sfx('select'); paint(); }; left.appendChild(b); });
      const id = list[sel].id;
      if (tab === 1) {
        const c = J.characters[id];
        const cv = G.canvas(48, 56); cv.className = 'portrait'; cv.getContext('2d').drawImage(G.portrait(id), 0, 0); right.appendChild(cv);
        right.appendChild(el('h3', '', esc(G.people[id].name)));
        right.appendChild(el('p', '', esc(c.profile())));
        right.appendChild(el('h4', '', 'Relationships'));
        right.appendChild(el('p', '', esc(c.links)));
        const st = S.statements.filter(s => J.statements[s].who === id);
        right.appendChild(el('h4', '', 'Statements'));
        if (!st.length) right.appendChild(el('p', 'dim', 'Nothing on record.'));
        for (const s of st) right.appendChild(el('p', 'quote', '“' + esc(J.statements[s].text) + '”'));
        const inc = J.inconsistencies.filter(x => x.who === id && x.when());
        if (inc.length) { right.appendChild(el('h4', 'warn', 'Does not fit')); for (const x of inc) right.appendChild(el('p', 'warn', esc(x.text))); }
      } else {
        const e = J.evidence[id];
        right.appendChild(el('h3', '', esc(e.title)));
        right.appendChild(el('div', 'dim', esc(e.type + ' · ' + e.where)));
        for (const t of e.body) right.appendChild(el('p', t.startsWith('~') ? 'hand' : '', esc(t.replace(/^~/, ''))));
        right.appendChild(el('p', 'thought', esc(e.note)));
      }
      body.append(left, right);
      const s = left.children[sel]; if (s) setTimeout(() => s.scrollIntoView({ block: 'nearest' }), 0);
    }
    tabs.forEach((t, i) => { const b = el('button', '', t); b.onclick = () => { if (i === 4) return ui.map(); tab = i; sel = 0; G.audio.sfx('page'); paint(); }; bar.appendChild(b); });
    if (lastTab > 3) lastTab = 0;
    book.append(bar, body, el('div', 'keys', 'A / D change section · W / S choose · E scroll · M map · J or Esc close'));
    L.node.appendChild(book);
    L.key = k => {
      if (k === 'journal' || k === 'esc') { G.audio.sfx('page'); L.close(); }
      else if (k === 'left' || k === 'right') {
        const next = (tab + (k === 'left' ? 4 : 1)) % 5;
        if (next === 4) { ui.map(); return; } // the fifth section is the estate plan itself
        tab = next; sel = 0; G.audio.sfx('page'); paint();
      }
      else if (k === 'map') ui.map();
      else if (k === 'up' || k === 'down') { const d = k === 'up' ? -1 : 1; if (tab === 1 || tab === 2) { sel += d; paint(); } else body.firstChild.scrollTop += d * 40; }
      else if (k === 'act') { const d = body.querySelector('.detail') || body.firstChild; if (d) d.scrollTop = d.scrollTop + d.clientHeight >= d.scrollHeight - 2 ? 0 : d.scrollTop + d.clientHeight * 0.8; }
      else if (k === 'hint') { const h = body.querySelector('button.hint'); if (h) h.click(); }
    };
    paint();
  };

  /* ---------- puzzles ---------- */
  ui.dials = function (title, clue, answer) {
    return new Promise(done => {
      const L = layer('menu puzzle');
      const box = el('div', 'panel');
      box.appendChild(el('h2', '', esc(title)));
      box.appendChild(el('p', 'clue', esc(clue)));
      const row = el('div', 'dials');
      const val = answer.split('').map(() => 0);
      let cur = 0, tries = 0;
      const msg = el('p', 'msg', 'A / D choose a wheel · W / S turn · E try · Esc step back');
      const paint = () => Array.from(row.children).forEach((d, i) => { d.querySelector('b').textContent = val[i]; d.classList.toggle('sel', i === cur); });
      const turn = (i, by) => { cur = i; val[i] = (val[i] + by + 10) % 10; G.audio.sfx('click'); paint(); };
      val.forEach((_, i) => { const d = el('div', 'dial'), u = el('button', '', '▲'), n = el('b'), dn = el('button', '', '▼'); u.onclick = () => turn(i, 1); dn.onclick = () => turn(i, -1); d.append(u, n, dn); row.appendChild(d); });
      const tryIt = () => {
        if (val.join('') === answer) { G.audio.sfx('confirm'); L.close(); done(true); }
        else { G.audio.sfx('locked'); tries++; msg.textContent = tries > 1 ? 'Still shut. A date, perhaps — day, then month. The night everyone says she never came.' : 'The hasp does not move.'; }
      };
      const b = el('button', '', 'Try the lock'); b.onclick = tryIt;
      const q = el('button', '', 'Step back'); q.onclick = () => { L.close(); done(false); };
      box.append(row, b, q, msg); L.node.appendChild(box);
      L.key = k => { if (k === 'left') { cur = (cur + val.length - 1) % val.length; paint(); } else if (k === 'right') { cur = (cur + 1) % val.length; paint(); } else if (k === 'up') turn(cur, 1); else if (k === 'down') turn(cur, -1); else if (k === 'act') tryIt(); else if (k === 'esc') { L.close(); done(false); } else if (/^n\d$/.test(k)) { turn(cur, +k[1] - val[cur]); cur = (cur + 1) % val.length; paint(); } };
      paint();
    });
  };

  ui.layer = layer; ui.menuKeys = menuKeys; ui.el = el; ui.esc = esc;
})();
