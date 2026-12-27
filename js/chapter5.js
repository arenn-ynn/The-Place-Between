'use strict';
/* Chapter 5 — The Place Between, the ending and the letter. */
(function () {
  const S = G.story, play = S.play;

  S.startChapter5 = async function () {
    const g = G.game;
    g.enter('entrance', { x: 192, y: 180, dir: 'right' });
    g.npcs = [];
    await G.ui.chapterCard(5);
    await G.ui.fade(0, 2000);
    await play(`* Five in the morning. The rain has stopped. It is the hour that belongs to neither night nor day.
      v(sad): The library, the conservatory, then the garden door. What is there to see to, down there, at this hour?
      * Follow Eleanor’s lantern.`);
    G.save();
  };

  /* she sees where the lantern has gone */
  async function sighting() {
    G.set('sawLantern');
    await play(`* The garden door stands open. Far down the slope a lantern stops at the boathouse, and goes in.
      v(sad): The boathouse.`);
  }

  /* the lake: Eleanor brings something out, and Victoria follows her onto the pier */
  async function arrive() {
    const g = G.game;
    G.audio.music('');
    G.player.moving = false; G.player.dir = 'right';
    await G.ui.fade(1, 500);
    const ellie = { who: 'eleanor', x: 594, y: 252, dir: 'down', silent: true, fixed: true, ghost: true };
    g.npcs = [ellie];
    g.override = { x: 520, y: 230 };
    g.cam.x = 520 - G.W / 2; g.cam.y = 112;
    await G.ui.fade(0, 900);
    G.audio.sfx('door');
    await play('* The boathouse door scrapes. Eleanor backs out of it, hauling an old canvas holdall, black with damp.');
    ellie.bag = true;
    await G.game.walk('eleanor', 576, 262, 30);
    await play(`* She kneels on the path and packs stones in on top of whatever is already there. Then she drags it toward the pier.`);
    g.override = ellie;
    await G.game.path('eleanor', [[384, 262], [380, 200], [380, 96], [468, 92]], 95);
    ellie.dir = 'left';
    g.override = null;
    await G.game.path('player', [[384, 262], [380, 200], [380, 96], [414, 94]], 105);
    G.player.dir = 'right'; ellie.dir = 'left';
    g.override = { x: 432, y: 168 };
    await finale();
  }

  async function finale() {
    const g = G.game;
    G.audio.music('stairs');
    await play(`v(angry): Eleanor!
      e(tense): Go back to the house.
      v: What’s in the bag?
      e: Rubbish. Old things.
      v(angry): Everyone you have is dead behind you, and you came down here before dawn to throw out rubbish?
      e(angry): At eight this place will be full of police. They’ll lift every board in that boathouse. This can’t be under one.
      v: Because it was hers.
      e(angry): Because they’d ask why a girl who ran away left all her things behind.
      v(angry): She didn’t run away.
      e(angry): What would you know? You came here for a story. Look what it cost. Go and write it.
      v(angry): You’d like that. I go away and write that Daniel did it, all of it, and poor Ellie lost her whole family.
      e(angry): He did do it! He pushed James. He set the room alight.
      v: And who told him James had sold him?
      e(wet): …
      v(angry): You did. In that soft voice. “Somebody has to stop him walking out.”
      e(wet): I said it. I didn’t lay a finger on anyone.
      v(angry): You never do. You make a cup of tea, you say one quiet thing, and somebody else does it for you.
      e(angry): Don’t you dare. You want to know? Fine. There’s nobody left to hear it.
      e(angry): She came here with nothing. A room over a bookshop, a coat off a charity rail. I liked being the one with things to give.
      e(wet): And then my father came out of his study. He shaved. He asked what was for supper. He wanted her in my mother’s portrait.
      v: So you went to James.
      e(angry): James was easy. Maggie I was sorry about. Dan needed almost nothing.
      v: And your father?
      e(wet): Daddy wouldn’t hear a word against her. So I didn’t say one. I practised her hand for nine nights and let her say it for me.
      v(angry): Did you mean for her to fall?
      e(angry): No! I meant for him to send her away. But if you’d known her you’d understand. She looked at you as though she’d already forgiven whatever you were about to do.
      v(tense): She didn’t always forgive things.
      e: No?
      v: She held grudges over small ones. A borrowed book returned with the corners turned down.
      e(wet): God, yes. She was furious about—
      ~ 1200
      e(surprised): How would you know that?
      v: She took lemon because there was never milk in the room over the bookshop. She never got used to it again.
      v: She stepped over the third stair from the second week.
      v: She could only play three pieces, and all of them too fast.
      e(tense): Maggie’s been talking to you.
      v: She was going to say yes. To the portrait. She was going to ask if you could be in the middle.
      ~ 1800
      e(angry): Stop it. You never met her. Anna’s been gone twenty years. Whatever she was, she’s gone. She disappeared.`);
    G.audio.music('');
    await G.wait(1200);
    await play(`v: You keep talking about Anna as if she’s someone who disappeared.`);
    await G.wait(2600);
    await play(`v: She didn’t.`);
    await G.wait(1800);
    G.audio.music('truth');
    G.set('revealed'); G.set('bare'); // the glasses come off
    await play(`* She takes off her glasses, folds them, and puts them in her pocket. She turns her face to the lantern, and stops holding it the way Victoria holds it.
      v(angry): Put my bag down, Ellie.
      e(surprised): No.
      v: You lent me a green dress. It was too long. You pinned it and stuck me twice.
      e(surprised): No. We carried you. I held your feet. You were cold.
      v(angry): I was. I woke on that boathouse floor before it was light. I couldn’t lift my arm to take the bag. I left it by my own head and went out through the reeds.
      e(wet): …Anna.
      v: That’s the first time anyone’s said it to me in twenty years.
      e(wet): Daddy. Did you — did he know? Did he see you, before—
      v: Yes. He saw me.`);
    await flashback();
    await confront();
  }

  /* The second call, shown only now: who made it, and what she said. */
  async function telephoned() {
    const g = G.game;
    await G.ui.caption('7 October. Nine o’clock at night.', 3000);
    g.cine = { name: 'studycall' };
    G.audio.ambience('rainroom');
    await G.ui.fade(0, 1600);
    await play(`* A month after he told a journalist not to trouble him, the telephone rings again in the study.
      @ ringing 1
      ! ring
      ~ 1500
      ! ring
      ~ 900
      * He lets it ring once more. Then he reaches for it.
      @ pick 1
      ! ring
      ~ 700
      @ ringing 0
      ! click
      ~ 800
      r: Whitmore.
      ! static
      ~ 900
      v: Don't ring off.
      r(tense): Who is this?
      v(tense): I am Anna.
      ~ 2200
      r(sad): Anna is gone.
      v(tense): I'm alive. And you will answer for what you did, Arthur. All of you. Every one.
      r: If you're her, tell me—
      v: You had twenty years to ask me things. Is there still a page missing from your register?
      @ face 2
      r(surprised): Wait. Wait, please—
      ! click
      ~ 900
      @ pick 0
      ~ 1600`);
    await G.ui.fade(1, 900);
    g.cine = { name: 'desk', phone: 1 };
    await G.ui.fade(0, 1400);
    await play(`~ 900
      @ phone 0
      * Sixty miles away, in a rented room, Victoria Hayes puts down the receiver. Her hand does not stop shaking for some time.
      * In September she had rung him as a stranger, and he had sent the stranger away.
      * Now he would want one. She sat by the telephone until he rang.`);
    await G.ui.fade(1, 1400);
    G.audio.ambience('silence');
  }

  async function flashback() {
    const g = G.game;
    await G.ui.fade(1, 1600);
    G.audio.music(''); G.audio.ambience('silence');
    await telephoned();
    await G.ui.caption('14 October, a little after midnight. Twenty-eight hours ago.', 3400);
    g.cine = null; g.override = null;
    g.enter('study', { x: 192, y: 208, dir: 'up' });
    g.npcs = [{ who: 'arthur', x: 200, y: 154, dir: 'down', fixed: true }];
    g.override = { x: 192, y: 140 }; g.lift = 52;
    g.cam.y = (g.room().h <= G.H ? (g.room().h - G.H) / 2 : G.clamp(140 - G.H / 2 - 10, 0, g.room().h - G.H)) + g.lift;
    G.audio.ambience('rainroom'); G.audio.music('');
    await G.ui.fade(0, 1800);
    await play(`* She had not gone to sleep. She had turned down the lamp, waited an hour, and put her shoes back on.
      * Down the stairs in the dark. On the third one, deliberately, all her weight.
      ! creak
      * So that he would hear someone coming who was done with creeping.`);
    await G.game.walk('player', 192, 180, 30);
    await play(`r: Who’s there? Eleanor, I said go to bed.
      v: It isn’t Eleanor.
      r: Miss Hayes. It’s very late. I can’t talk any more tonight.
      v: You're still up. You didn't expect to sleep.
      r(tense): Has that woman telephoned again?
      v: She doesn’t need to. You invited her in.
      ~ 1400
      r(surprised): That was you? You rang me as her, and then you waited for me to ring you?
      r(tense): Who put you up to it? Did she have a sister? A child?
      v: Don’t look at me. You can’t see anything after six o’clock. Listen.
      ~ 1200
      v: “Sparrow, you’ve put 1987 before 1986 again, and your mother would have had your head.”`);
    /* recognition: the scene stops being about the room and becomes about his face */
    G.audio.ambience('silence');
    await G.wait(1800);
    await G.ui.fade(1, 700);
    const face = g.cine = { name: 'closeup', who: 'arthur', mood: 'neutral', since: performance.now() };
    await G.ui.fade(0, 1400);
    await G.wait(2200);
    const look = async (mood, ms) => { face.mood = mood; await G.wait(ms); };
    await play(`r(tense): Anyone could have heard that. People listen at doors in this house.
      v: “A seven wants a bar through it, or it’s only a one with ambitions.”`);
    G.audio.sfx('heart');
    await look('surprised', 2800);
    await play(`r(surprised): …
      r: Turn your face to the lamp. Please.`);
    await G.wait(900);
    face.who = 'victoria_bare'; face.mood = 'sad'; face.since = performance.now();
    await play(`* She takes off the glasses. She lets him have all the time he needs.`);
    await G.wait(3000);
    face.who = 'arthur'; face.mood = 'surprised'; face.since = performance.now();
    G.audio.sfx('heart'); await G.wait(2600);
    G.audio.music('truth');
    await look('wet', 2400);
    await play(`r(wet): You had a freckle there. Under that eye.
      v: I still have.
      r(wet): No. No, I saw you. We carried you. You weren’t breathing.
      v: I was cold. You never checked that it wasn’t the same thing.`);
    await look('cry', 4200);
    await play(`r(cry): There you are.
      ~ 1600
      r(cry): There you are, there you are. I looked at you on the drive. I looked right at you.
      v(sad): You’ve had practice looking away.`);
    await G.ui.fade(1, 700);
    g.cine = null;
    g.npcs[0].x = 200; g.npcs[0].y = 154;
    await G.ui.fade(0, 900);
    await play(`* He comes round the desk with his hands out, holding the edge of it, and then not holding anything.`);
    await G.game.walk('arthur', 196, 166, 9);
    await play(`r(wet): …Yes. I looked away.
      v: She made that letter. Nine nights at her desk with my notes and a sheet of tracing paper. She told James one thing and Maggie another and Daniel a third.
      r(surprised): The letter…
      v: Did you compare it? You had a drawer full of my writing.
      r(wet): I did not take it out. I had the glass in my hand. I held it over the page, and the g was closed. You never close your g.
      ~ 2000
      v(surprised): You saw it.
      r(cry): I saw it. And my daughter was looking at me. She had not looked at me like that since her mother. As though I might choose her.
      r(cry): So I put the glass down.
      ~ 2000
      v(wet): I asked you to ask me.
      r(cry): I have heard it every night since. I knew, and I chose. Put my name first, when you write it.
      v(sad): I didn’t come to write anything. I came to hear you say it.`);
    G.audio.music('');
    G.audio.sfx('heart'); await G.wait(700); G.audio.sfx('heart');
    await G.ui.fade(1, 600);
    g.cine = { name: 'collapse' };
    await G.ui.fade(0, 900);
    await play(`~ 700
      @ step 1
      ! heart
      r(pain): Sparrow— my—
      ~ 500
      ! heart
      r(pain): My heart. Oh, God. My heart—
      v(surprised): Arthur?
      @ step 2
      ! heart
      ~ 1100
      ! thud
      * His knees find the floor.
      r(pain): I can’t— I can’t get my breath—
      v(surprised): Your spray. Arthur, your spray.
      @ came 1
      ~ 1200
      * The red spray is where it always is. It is in her hand in two strides, and under his tongue.
      ! heart
      v(wet): Stay there. Don’t talk. Stay.
      r(wet): You’re still here.
      ~ 800
      @ step 3
      ! heart
      ~ 1800
      @ step 4
      ~ 2200
      ! thud
      ~ 1400
      * She calls him by his name, and counts with both hands on his chest for as long as counting is any use. It is not long.
      * She had wanted him to know her. She had seen the spray on the desk before she ever said the word Sparrow.
      v(cry): You were supposed to have to live with it.
      ~ 900
      * She could wake the house. There is nothing left for the house to do. She goes back up the stairs, steps over the third one without thinking, and Margaret, awake, hears nothing at all.`);
    await G.ui.fade(1, 1800);
    g.cine = null; g.override = null; g.lift = 0; G.player.pose = 'stand';
  }

  async function confront() {
    const g = G.game;
    g.enter('lake', { x: 414, y: 94, dir: 'right' });
    const ellie = { who: 'eleanor', x: 468, y: 92, dir: 'left', silent: true, fixed: true, ghost: true, bag: true };
    g.npcs = [ellie];
    g.override = { x: 432, y: 168 };
    g.cam.x = 432 - G.W / 2; g.cam.y = 50;
    G.audio.ambience('lake'); G.audio.music('truth');
    await G.ui.fade(0, 2000);
    await play(`e(cry): You killed him.
      v: I told him who I was. His heart stopped.
      e(cry): His bad heart. Did you know?
      v(sad): I saw the spray on his desk. I knew, and I told him anyway.
      e(angry): Then you killed him! And Jimmy, and Maggie, and Dan. You laid those papers out. You gave each of them the others.
      v(angry): I gave them the truth about what you did to them.
      e(angry): You gave them a reason to go for each other, and you knew they would.
      v(sad): Yes. I knew. I don’t get to be clean.
      e(angry): Then don’t you stand there shouting at me!`);
    const a = await G.ui.choose('Eleanor waits.', ['“I went downstairs myself. You never once have.”', '“You took my name. For a seat in a painting.”']);
    G.set('finalChoice', a + 1);
    await play(a === 0 ? `v(angry): What I did, I did with my own mouth, to his face. You’ve never done one thing yourself. Not one.`
      : `v(angry): You took my name. I lost being somewhere people knew how I took my tea. Every time somebody was kind to me I waited to find out what they’d been told.`);
    await play(`e(angry): You think I had a choice? You walked into my house and took the only thing I had.
      v(angry): I didn’t take him. There was room.
      e(angry): There was NOT room! You had nothing when you came.
      v(angry): I had nothing. Then I had a friend. And she held my feet.
      e(cry): Don’t.
      v(angry): You carried me down those stairs, Ellie! You put me on a wet floor and you went to bed!
      e(cry): He never did love me more, afterwards. Twenty years. He’d look up when the door went, and it would be me, and every single time something in his face went out.
      v(angry): Good.
      ~ 1600
      e(wet): Are you going to tell them?
      v(angry): All of it. In the order it happened. Your name first.
      e(cry): With what? Everything burned. That paper in your coat is the only thing left in the world that says I was there.`);
    await G.game.walk('eleanor', 434, 93, 90);
    G.audio.sfx('page');
    await play('* She has it out of the pocket before Anna can step back.');
    await G.game.walk('eleanor', 500, 92, 60);
    ellie.dir = 'left';
    await play(`e(angry): Then it goes where you should have stayed.
      * She shoves it down among the stones, buckles the flap, and winds the long strap twice round her wrist so that nobody can pull it from her.
      v(tense): Ellie. Not your wrist. Let go of it—
      e(angry): You don’t get it back. Not this. Not any of it.`);
    await drown();
    await S.ending();
  }

  const tween = (obj, key, to, ms) => new Promise(res => { const from = obj[key] || 0, t0 = performance.now(), d = G.fast ? ms / 20 : ms; const step = () => { const p = Math.min(1, (performance.now() - t0) / d); obj[key] = from + (to - from) * (p * p * (3 - 2 * p)); if (p < 1) requestAnimationFrame(step); else res(); }; step(); });

  async function drown() {
    const g = G.game;
    G.audio.music('');
    await G.ui.fade(1, 500);
    g.override = null; g.npcs = [];
    g.cine = { name: 'pierfall' };
    await G.ui.fade(0, 700);
    await play(`~ 900
      @ step 1
      ! creak
      * She swings the bag back with both arms, to throw it as far from everyone as a thing can be thrown.
      v(surprised): It’s full of stones! Ellie—
      @ step 2
      ~ 850
      ! splash
      ~ 3800`);
    G.audio.music('truth');
    await play(`* The weight goes out over the water, and the strap does not let go of her. She never learned to swim.
      v(surprised): Ellie! ELLIE!`);
    G.audio.sfx('splash');
    await G.ui.fade(1, 900);
    g.cine = { name: 'black' };
    await G.ui.fade(0, 10);
    await play(`* Black water. She finds the holdall first, sitting on the bottom with all its stones, and then the strap, and then the wrist.
      * The wet leather has drawn tight. It takes a very long time to give.
      ! splash`);
    await G.ui.fade(1, 100);
    G.audio.music('');
    await G.wait(1200);
    const shore = g.cine = { name: 'shore', light: 0 };
    await G.ui.fade(0, 2400);
    await play(`* She gets her up onto the boards. She breathes for her, and counts, and breathes, while the sky comes up.
      v(cry): Come on. Ellie. Come on. It’s only cold. Cold isn’t the same thing.`);
    await tween(shore, 'light', 1, 5200);
    G.set('eleanorDead');
    G.audio.sfx('piano', 2);
    await play(`* Eleanor does not come back.
      v(cry): I woke up. I woke up, Ellie. You’re supposed to wake up.
      ~ 2200
      v(cry): I’m sorry.
      v(cry): I’m so sorry. I’m sorry I shouted. I’m sorry I came back like that and made you all read it.
      v(cry): I only wanted one of you to say you were sorry. I didn’t want this. I didn’t want any of this.
      ~ 1600
      v(cry): I’m sorry, Ellie. I’m so sorry.
      * She holds her until the light is all the way up.`);
    await G.wait(1600);
    await G.ui.fade(1, 3200);
    g.cine = { name: 'black' };
  }

  S.ending = async function () {
    const g = G.game;
    G.set('ended'); G.set('bare'); G.set('eleanorDead');
    G.save();
    g.override = null; g.npcs = [];
    g.mode = 'cinematic'; G.ui.hud(false); G.ui.prompt('');
    g.cine = { name: 'black' };
    G.audio.ambience('silence'); G.audio.music('');
    await G.ui.caption('She is still beside her when the road is cleared. She gives them five names, and then her own.', 4600);
    await G.ui.caption('It is evening before they have finished with her.', 3000);
    const dur = v => G.fast ? v / 20 : v;
    const anim = (obj, key, ms, ease) => new Promise(res => { const t0 = performance.now(); const step = () => { const p = Math.min(1, (performance.now() - t0) / dur(ms)); obj[key] = ease === false ? p : p * p * (3 - 2 * p); if (p < 1) requestAnimationFrame(step); else res(); }; step(); });
    /* one: the door */
    const door = g.cine = { name: 'threshold', open: 0, walk: 0 };
    await G.ui.fade(0, 2400);
    G.audio.ambience('forest'); G.audio.music('ending');
    await G.wait(900);
    G.audio.sfx('door');
    await anim(door, 'open', 3400);
    await G.wait(900);
    await anim(door, 'walk', 4600, false);
    await G.wait(700);
    await G.ui.fade(1, 2000);
    /* two: the house over the water */
    const sc = g.cine = { name: 'farewell', walk: 0, tilt: 0, dark: 0, look: false };
    G.audio.ambience('lake');
    await G.ui.fade(0, 3000);
    await Promise.all([anim(sc, 'walk', 9000, false), anim(sc, 'dark', 13000, false), anim(sc, 'tilt', 14000)]);
    await G.wait(600);
    sc.look = true; // once, she looks back
    await G.wait(3200);
    const card = document.getElementById('card');
    card.innerHTML = '<div class="title big">' + G.ui.esc(G.cfg.title) + '</div>';
    card.classList.add('show', 'ending');
    await G.wait(8000);
    await G.ui.fade(1, 3000);
    card.classList.remove('show', 'ending');
    g.cine = { name: 'black' };
    await S.letter();
  };

  S.letter = async function () {
    const L = G.cfg.letter, root = document.getElementById('letter'), E = G.ui.el, esc = G.ui.esc;
    G.game.mode = 'letter'; G.ui.hud(false); G.ui.prompt('');
    G.audio.ambience('silence'); G.audio.music('ending');
    root.innerHTML = '';
    root.className = 'show';
    const petals = E('div', 'petals');
    for (let i = 0; i < 22; i++) { const p = E('i'); p.style.left = (G.hash(i, 1) * 100) + '%'; p.style.animationDelay = -(G.hash(i, 2) * 18) + 's'; p.style.animationDuration = 14 + G.hash(i, 3) * 12 + 's'; petals.appendChild(p); }
    const paper = E('div', 'paper');
    root.append(petals, paper);
    paper.appendChild(E('h1', '', esc(L.title)));
    const gap = L.paragraphSpacing + 'em';
    let fast = false;
    const release = G.pushKeys(k => { if (k === 'act') fast = true; else if (k === 'up') paper.scrollTop -= 40; else if (k === 'down') paper.scrollTop += 40; });
    const skip = () => { fast = true; }; paper.addEventListener('click', skip);
    await G.ui.fade(0, 1800);
    const type = async (node, text) => {
      const shown = E('span'), ghost = E('span', 'ghost'); node.append(shown, ghost); ghost.textContent = text;
      const per = 1000 / Math.max(1, L.typingSpeed);
      const t0 = performance.now();
      for (;;) {
        const n = fast || G.fast ? text.length : Math.min(text.length, Math.floor((performance.now() - t0) / per));
        shown.textContent = text.slice(0, n); ghost.textContent = text.slice(n);
        const bottom = node.offsetTop + node.offsetHeight;
        if (bottom > paper.scrollTop + paper.clientHeight - 20) paper.scrollTop = bottom - paper.clientHeight + 30;
        if (n >= text.length) break;
        await new Promise(r => setTimeout(r, 30));
      }
    };
    for (const text of L.paragraphs) { const p = E('p'); p.style.marginBottom = gap; paper.appendChild(p); await type(p, text); await G.wait(fast ? 0 : 650); }
    const sig = E('p', 'signature'); paper.appendChild(sig); await type(sig, L.signature);
    paper.appendChild(E('div', 'flourish', '<svg viewBox="0 0 160 20"><path d="M4 12 C 30 2, 48 20, 74 10 S 112 2, 120 11 C 126 18, 112 19, 116 11 C 122 2, 140 8, 156 6"/></svg>'));
    const btn = E('button', 'continue', 'Close the letter'); paper.appendChild(btn);
    paper.scrollTop = paper.scrollHeight;
    release();
    await new Promise(res => { let off; const done = () => { off(); res(); }; off = G.pushKeys(k => { if (k === 'act') done(); else if (k === 'up') paper.scrollTop -= 40; else if (k === 'down') paper.scrollTop += 40; }); btn.onclick = done; });
    root.classList.add('closing');
    await G.wait(2200);
    paper.remove();
    root.classList.remove('closing');
    const end = E('div', 'theend', '<div class="t">' + esc(G.cfg.title) + '</div><div class="s">Thank you for playing.</div><div class="c">' + esc(G.cfg.creatorCredit) + '</div>');
    const back = E('button', 'continue', 'Return to the title'); end.appendChild(back); root.appendChild(end);
    await new Promise(res => { let off; const done = () => { off(); res(); }; off = G.pushKeys(k => { if (k === 'act') done(); }); back.onclick = done; });
    root.className = ''; root.innerHTML = '';
    G.main.toTitle();
  };

  S.chapter[5] = {
    cast() { return []; },
    objective() { return { text: G.flag('revealed') ? '' : 'Follow Eleanor.', hint: 'Her lantern went to the garden: east through the library and the conservatory.', tasks: [{ t: 'Follow her to the lake', done: G.flag('revealed') }] }; },
    async check() {
      if (G.flag('revealed')) return;
      const room = G.state.room;
      if (room === 'dream') G.game.enter('entrance', { x: 192, y: 180, dir: 'right' }); // a save from an older version
      else if (room === 'conservatory' && !G.flag('sawLantern')) await sighting();
      else if (room === 'lake' && G.player.x > 110) await arrive();
    }
  };
})();
