'use strict';
/* Start-up, title screen, continue and credits. */
(function () {
  const main = G.main = {};
  const E = G.ui.el, esc = G.ui.esc;

  /* Leaving in the middle of a scene: restart the page so no half-finished script survives. */
  main.abandon = function (slot) {
    try { if (slot) sessionStorage.setItem('tpb.resume', slot); } catch (e) { /* title screen instead */ }
    G.game.mode = 'menu';
    location.reload();
  };

  main.toTitle = function () {
    G.ui.closeAll();
    const g = G.game;
    g.mode = 'menu'; g.cine = null; g.override = null; g.tint = null; g.npcs = []; g.busy = 0;
    G.ui.hud(false); G.ui.prompt('');
    G.audio.ambience('forest'); G.audio.music('title');
    G.ui.fade(0, 900);
    const L = G.ui.layer('title');
    const head = E('div', 'heading', '<h1>' + esc(G.cfg.title) + '</h1><p>' + esc(G.cfg.subtitle) + '</p>');
    const box = E('div', 'items');
    const data = G.loadData(), save = data.auto || data.manual;
    const add = (label, fn, off) => { const b = E('button', '', label); b.onclick = () => { G.audio.unlock(); G.audio.sfx('confirm'); fn(); }; if (off) b.disabled = true; box.appendChild(b); return b; };
    add('New Game', () => {
      if (!save) return main.newGame();
      const M = G.ui.layer('menu');
      const p = E('div', 'panel'); p.appendChild(E('h2', '', 'Start again?')); p.appendChild(E('p', 'clue', 'Your saved progress will be replaced.'));
      const no = E('button', '', 'Keep my save'); no.onclick = () => M.close();
      const yes = E('button', '', 'Begin a new game'); yes.onclick = () => { M.close(); main.newGame(); };
      p.append(no, yes); M.node.appendChild(p); G.ui.menuKeys(M, p, () => M.close());
    });
    const cont = add('Continue', () => main.load(save), !save);
    add('Settings', () => G.ui.settings());
    add('Credits', () => credits());
    L.node.append(head, box, E('div', 'keys', 'W S choose · E select · headphones recommended'));
    const nav = G.ui.menuKeys(L, box);
    if (save) setTimeout(() => nav.to(Array.from(box.children).indexOf(cont)), 10);
  };

  function credits() {
    const L = G.ui.layer('menu');
    const p = E('div', 'panel wide');
    p.appendChild(E('h2', '', 'Credits'));
    p.appendChild(E('p', '', esc(G.cfg.creatorCredit)));
    p.appendChild(E('p', 'clue', 'Story, pixel art, sound and music made for this game. All sound is synthesised in your browser.'));
    p.appendChild(E('p', 'clue', 'Typefaces: Pixelify Sans, EB Garamond and Dancing Script, under the SIL Open Font License.'));
    const b = E('button', '', 'Back'); b.onclick = () => L.close(); p.appendChild(b);
    L.node.appendChild(p); G.ui.menuKeys(L, p, () => L.close());
  }

  main.newGame = async function () {
    G.ui.closeAll();
    G.store.del('tpb.save.auto'); G.store.del('tpb.save.manual');
    G.state = G.newState(); G.ui.faces = {};
    const g = G.game;
    g.mode = 'intro'; g.busy = 1; G.player = null;
    await G.ui.fade(1, 900);
    g.mode = 'cinematic';
    try { await G.story.prologue(); } finally { g.busy = 0; }
    await G.story.check('enter');
  };

  main.load = async function (data) {
    G.ui.closeAll();
    const g = G.game;
    await G.ui.fade(1, 500);
    G.state = Object.assign(G.newState(), JSON.parse(JSON.stringify(data)));
    g.cine = null; g.override = null; g.tint = null; g.busy = 0; G.ui.faces = {};
    if (G.flag('ended')) { g.mode = 'cinematic'; await G.story.letter(); return; }
    g.mode = 'play';
    g.enter(G.state.room, { x: G.state.x, y: G.state.y, dir: G.state.dir });
    await G.ui.fade(0, 800);
    await G.story.check('load');
  };

  window.addEventListener('beforeunload', () => { if (G.game.mode === 'play' && !G.game.busy) G.save(); });

  window.addEventListener('load', async () => {
    window.addEventListener('resize', G.ui.fit);
    G.ui.fit();
    try { await Promise.all(['16px PixelifySans', '16px Garamond', '16px Script'].map(f => document.fonts.load(f))); } catch (e) { /* fall back to system fonts */ }
    document.title = G.cfg.title;
    G.game.start();
    let slot = null;
    try { slot = sessionStorage.getItem('tpb.resume'); sessionStorage.removeItem('tpb.resume'); } catch (e) { /* none */ }
    const data = slot && G.loadData()[slot];
    if (data) await main.load(data); else main.toTitle();
  });
})();
