'use strict';
/* Chapter 4 — The Endless Staircase. */
(function () {
  const S = G.story, play = S.play, has = S.has;
  const proofs4 = ['jamesnote', 'margletter', 'dannote', 'tracing'];
  const gathered = () => proofs4.filter(has).length;

  S.startChapter4 = async function () {
    const g = G.game;
    g.enter('westhall', { x: 70, y: 100, dir: 'left' });
    await G.ui.chapterCard(4);
    await G.ui.fade(0, 1400);
    await play(`* By afternoon the storm is back. By dusk the house has gone quiet in separate rooms.
      v: One key.
      v(tense): Let's see what he couldn't bear to look at, and couldn't bear to lose.`);
    G.save();
  };

  async function ledger() {
    await S.evidence('dannote');
    await play(`v: Tucked in the household accounts, between coal and candles. Never posted — or returned.`);
  }
  async function letters() {
    await S.evidence('jamesnote');
    await play(`v: The name’s been torn off. Whoever this was for, it wasn’t all of the story. A quarter, maybe.`);
  }
  async function box() {
    if (has('repair')) return play('* The box holds old quotes and invoices. Nothing more that matters.');
    await play(`* An archive box marked HOUSE — PENDING. It has been pending a long time.`);
    await S.evidence('repair');
    await play(`* At the bottom of the box, on a faded pink ribbon, a small key.
      v: A painted flower on the bow. Like the one on the door across the passage.`);
    G.set('annaKey'); G.audio.sfx('discover'); G.ui.toast('Key', 'The kept room');
  }

  async function board() {
    if (G.flag('reconstructed')) return play('* The papers lie side by side. They only needed to be side by side.');
    if (gathered() < 4) return play('v: A long table. Good for laying things out. I have ' + gathered() + ' of what looks like four papers. I’ll need all of them side by side.');
    await play('v: Four papers, from the same few days. Each one was meant to frighten somebody different.');
    const ok = await G.ui.board();
    if (!ok) return;
    G.set('reconstructed');
    await S.evidence('fourlies', false);
    G.audio.music('truth');
    await play(`* Four papers, edge to edge. Read one at a time, each is a reason. Read together, they are a single piece of work.
      v: She never told two of them the same thing. She didn’t have to. She only had to get them into one place.
      ~ 1200
      v: Saturday. Eight o’clock. All four told to be in the same place at the same hour.
      v: The ballroom. They’ll be wanting a drink, and it’s where the drink is kept.`);
  }

  async function showdown() {
    const g = G.game;
    await G.ui.fade(1, 600);
    // everyone stands round the piano, where the papers go
    g.enter('ballroom', { x: 150, y: 168, dir: 'left' });
    g.npcs = [{ who: 'eleanor', x: 162, y: 130, dir: 'left' }, { who: 'james', x: 188, y: 164, dir: 'left' }, { who: 'margaret', x: 112, y: 176, dir: 'up' }, { who: 'daniel', x: 196, y: 134, dir: 'left' }];
    g.override = { x: 190, y: 170 }; g.lift = 14;
    g.cam.x = 0; g.cam.y = 52 + 14;
    G.audio.music('stairs');
    await G.ui.fade(0, 1000);
    await play(`* One candelabrum between four people. Victoria lays the papers on the piano lid without a word, one, two, three, four.
      d: What's this, a hand of patience?
      v: Read your own first. Then pass it to your left.
      ~ 2200
      ! paper
      ~ 1600
      j(surprised): This is mine. This is — where did you get this?
      m: “Don't make me come on Saturday.” I wrote that. I never sent it. I left it in the stool because she used to play.
      ~ 1400
      ! paper
      * The papers go round. Somewhere on the second turn James stops reading and simply holds one.
      j(tense): “My little girl.” Ellie. You told Maggie it was about a child?
      e: I told Maggie what Maggie needed to know.
      j: You told ME it was the reference. You said she had a copy. Did she have a copy?
      e: She'd have found one.
      j(tense): Did. She. Have. A copy.
      e(tense): No.
      ~ 1500
      j(wet): I stood on that balcony and I called her a blackmailer. I had my hand on her arm.
      m(surprised): I didn't know. Jimmy, I didn't know you'd been told anything. I thought you were all there for me.
      m(cry): I thought you were being kind. I thought you'd all come to stop her hurting me, and I was so grateful I could hardly stand up.
      d: This is rubbish. These are twenty-year-old scraps off a conjuror's sleeve.
      v: That one's yours. In your writing.
      d(tense): I wrote what I'd observed.
      v: “Eleanor says the girl has been to Uncle's solicitor.” Did you observe that?
      d: It would have been true.
      v: Did you observe it?
      d(angry): My cousin does not manipulate me. I'm not some — I'm not stupid. I made up my own mind.
      e: Thank you, Dan.
      e: There, you see? He made up his own mind. So did you, James. Nobody held a pen for you, Maggie.
      e: I told people things. People tell each other things all day long. What they did with their hands was their own affair.
      j(tense): You arranged the hands.
      e(angry): I arranged supper.`);
    const a = await G.ui.choose('They are waiting to see what the outsider makes of it.', ['“Who first put a hand on her?”', '“You each believed her guilty of something. Did one of you ask her?”']);
    G.set('showChoice', a + 1);
    if (a === 0) await play(`v: Who touched her first?
      ~ 1600
      d: She was going to walk out. Somebody had to stop her walking out.
      m: You caught her wrist.
      d: And Carter had the other arm, and you were crying in her face, and Ellie was saying ask her, ask her what she's got in the bag—
      j: And the old man just stood there.
      m(sad): Until she looked at him. And he looked away. That's when she stopped pulling.
      ~ 900
      m: And leaned back against the rail.`);
    else await play(`v: Four people thought they knew what she'd done. Did any of you ask her whether it was true?
      ~ 1800
      j: …There wasn't a moment.
      m: There was. She asked US. “What is it you think I've done?” Three times.
      m(sad): And we all talked at once, and each of us thought the others knew what we meant.
      j: She looked at Arthur and said, “You ask me. I'll answer you.”
      m: And he looked away. That's when she leaned back against the rail.`);
    await play(`~ 1400
      ! crack
      * Lightning, very close. The candles lean.
      d: It gave way. That's all. The rail gave way. Nobody pushed anyone.
      m: And then we didn't call anyone.
      e(angry): She wasn't BREATHING.
      j: And the boathouse? And in the morning, when she wasn't there? Still didn't call anyone.
      e: Because by then we'd signed. Yes. Because of my father's beautiful piece of paper.
      j(tense): I'm done. When that road opens I'm walking down it and telling the first policeman I see. All of it. Including whose idea it was.
      e: You'll be struck off.
      j: Probably.
      d: You'll drag the name through every paper in the country.
      j: It's your name, Dan. Not mine.
      * He takes the note with his own on it, and goes.`);
    await G.game.leave('james', [[240, 176], [380, 176], [430, 176]], 66);
    await G.game.walk('margaret', 96, 152, 44);
    const meg = g.npcs.find(n => n.who === 'margaret'); meg.pose = 'sit'; meg.sit = true; meg.dir = 'down'; G.audio.sfx('chair');
    await play('* Margaret sinks onto the piano stool.');
    await play('* Across the room, Eleanor draws Daniel by the sleeve into the dark beyond the candles.');
    await Promise.all([G.game.path('eleanor', [[296, 150]], 50), G.game.path('daniel', [[322, 150]], 56)]);
    g.npcs.find(n => n.who === 'eleanor').dir = 'right'; g.npcs.find(n => n.who === 'daniel').dir = 'left';
    const b = await G.ui.choose('Their voices are very low.', ['Move close enough to hear.', 'Stay with Margaret.']);
    G.set('overheard', b === 0);
    if (b === 0) { await G.game.walk('player', 262, 164, 34); G.player.dir = 'right'; }
    else { await G.game.walk('player', 118, 166, 34); G.player.dir = 'left'; }
    const danGoes = () => G.game.leave('daniel', [[330, 172], [430, 172]], 52);
    if (b === 0) { await play(`e: …came down in the night. You saw him yourself. In his socks.
      d(surprised): Carter?
      e: Who took the page? Who's had most to lose, all this time? Daddy said he'd go to the police, and in the morning Daddy couldn't.
      e(sad): And now he's going to tell them it was all us. He'll say you caught her wrist.
      d(tense): He will, won't he.
      e: Somebody has to stop him walking out, Dan.
      * It is the same voice. It is very likely the same sentence.
      v(tense): …
      * Victoria could say something. She stands in the dark with the words ready,`);
      await danGoes();
      await play('* and she watches him go.'); }
    else { await play(`m: I kept waiting for someone to ask me what happened. You're the first, and you're a stranger.
      v: Would you have told them?
      m: I'd like to think so.
      * Behind them, one phrase carries, in Eleanor's soft voice: “…somebody has to stop him walking out.”`);
      await danGoes(); G.audio.sfx('door');
      await play(`* A door. Daniel is gone.
      v(tense): …
      * She has spent the afternoon reading what that voice can do. For a long moment she does not move at all.`); }
    meg.sit = false; meg.pose = 'stand'; meg.dir = 'right';
    await play(`m: Where's Dan gone? Ellie? Where has he gone?
      e: To bed, I should think.
      ! thud
      * From high up in the west side of the house: a man shouting.
      m(tense): That's the closed wing.`);
    await G.game.leave('margaret', [[150, 186], [380, 186], [430, 186]], 90);
    G.set('showdownDone');
    await G.ui.fade(1, 500);
    g.override = null; g.lift = 0;
    g.enter('ballroom', { x: 288, y: 240, dir: 'up' });
    await G.ui.fade(0, 600);
    await play(`* Get to the long staircase behind the west corridor door.`);
    G.save();
  }

  async function fall() {
    const g = G.game;
    await G.ui.fade(1, 400);
    g.enter('endless', { x: 92, y: 232, dir: 'up' });
    g.npcs = [{ who: 'james', x: 92, y: 212, dir: 'right' }, { who: 'daniel', x: 150, y: 212, dir: 'left' }];
    g.override = { x: 130, y: 210 };
    G.audio.music('stairs');
    await G.ui.fade(0, 700);
    await play(`d(angry): Give me the paper, Carter.
      j: He went up here to burn things. I came to stop him. Turns out he was waiting for me.
      d(angry): You killed him. You came down in your socks and you killed him so he couldn't talk.
      j(surprised): What? Who told you that?
      d: It doesn't matter who.
      j(tense): It's the only thing that matters. Dan. Listen to yourself. She's done it again. Right now. Tonight.
      d(angry): Don't walk away from me.`);
    G.audio.music('');
    await G.ui.fade(1, 400);
    g.cine = { name: 'stairfall' };
    await G.ui.fade(0, 700);
    await play(`j: Ask me, then. Ask me if it's true—
      ~ 300
      @ step 1
      ! creak
      * He steps back, out of reach, until the top rail is against the small of his back.
      d(angry): Say it. Say you haven't sold me.
      @ step 2
      ! creak
      * The old wood leans with him. A card on it says DO NOT LEAN.
      j(surprised): Dan— Dan, the rail—
      ~ 500
      @ step 3
      ! crack
      ~ 3000
      ! thud
      ~ 1600`);
    await G.ui.fade(1, 700);
    g.cine = null;
    await G.wait(1200);
    G.set('jamesDead');
    g.npcs = [{ who: 'daniel', x: 150, y: 212, dir: 'left' }, { who: 'margaret', x: 92, y: 290, dir: 'up' }];
    await G.ui.fade(0, 1400);
    await play(`* The rail hangs outward over the dark. There is nothing to see below, and no sound comes up.
      v: “Do not lean.” He wrote “later” on it.
      m(surprised): No. No, no. Not again. Dan, what have you done?
      d(surprised): He stepped back. You saw. He stepped back by himself.
      m(wet): That's what we said last time.
      ~ 900
      d(angry): It's the papers. It's all the bloody papers. No papers, no story.
      * He takes the candle and goes up.`);
    // Daniel goes up; a moment later Margaret goes after him
    const up = [[292, 210], [292, 140], [292, 92]];
    await Promise.all([
      G.game.leave('daniel', up, 58),
      (async () => { await G.wait(1000); await G.game.leave('margaret', [[92, 214], ...up], 74); })()
    ]);
    await play('* Margaret does not say anything. She goes up after him.');
    await G.ui.fade(1, 500);
    g.override = null;
    g.enter('endless', { x: 92, y: 250, dir: 'up' });
    g.npcs = [];
    await G.ui.fade(0, 700);
    await play(`* Smoke is beginning to drift down the stairwell. Go up to the archive.`);
    G.save();
  }

  async function fire() {
    const g = G.game;
    await G.ui.fade(1, 400);
    g.enter('closedwing', { x: 224, y: 150, dir: 'left' });
    g.npcs = [{ who: 'margaret', x: 70, y: 116, dir: 'left' }];
    g.tint = 'rgba(200,80,90,0.16)';
    G.audio.sfx('fire');
    await G.ui.fade(0, 700);
    await play(`m: He's in there. He's knocked the lamp over, the whole table's caught.
      m: Those letters — her letters, Ellie's note, all of it.
      v: Leave them. Margaret, leave them.
      m(cry): I left her. I'm not leaving what says so. And I'm not leaving him.
      m: If I don't come out, you heard it. You tell it the way it happened. Promise me.
      v: …I promise.
      * She does not wait to be argued with.`);
    await G.game.walk('margaret', 20, 116, 60);
    g.npcs = [];
    await G.ui.fade(1, 500);
    g.cine = { name: 'firedoor' };
    await G.ui.fade(0, 600);
    await play(`@ open 1
      ! door
      ~ 1500
      ! fire
      * Through the open door: Daniel down among the burning boxes, and Margaret on her knees beside him, pulling. She does not look round.
      m(cry): Get up. Dan. Get up, I've got you—
      v(tense): Margaret! Come out!
      ~ 700
      @ open 0
      ~ 350
      ! locked
      ~ 900
      * The draught takes the door and swings it to. The old latch drops.`);
    await G.ui.fade(1, 500);
    g.cine = null;
    await G.ui.fade(0, 500);
    await play(`! locked
      m(cry): It's stuck! It's stuck from this side—`);
    await G.ui.choose('The handle is already hot.', ['Put your shoulder to the door.']);
    g.shake = 0.6; G.audio.sfx('thud'); await G.wait(700); G.audio.sfx('thud'); g.shake = 0.6; await G.wait(700);
    await play(`* Once. Twice. The wood does not give. The third time there is only the roar behind it.
      v(tense): Margaret!`);
    G.audio.sfx('fire');
    await G.ui.fade(1, 2000);
    g.tint = null; G.set('fireDead');
    G.audio.music(''); G.audio.ambience('silence');
    await G.ui.caption('The stone walls hold. By one o’clock the fire has eaten everything inside them, and stopped.', 4200);
    g.enter('entrance', { x: 192, y: 180, dir: 'up' });
    g.npcs = [{ who: 'eleanor', x: 192, y: 140, dir: 'down' }];
    G.audio.ambience('house');
    await G.ui.fade(0, 1800);
    await play(`* Eleanor is sitting on the bottom of the front hall steps with a blanket round her shoulders and two cups beside her. Neither has been touched. She cannot stop shaking.
      e(cry): Is it out?
      v: It's out.
      e(cry): All of them?
      v(sad): All of them.
      ~ 1600
      e(cry): Daddy. Jimmy. Maggie. Dan. That's everyone. That's everyone I had.
      ~ 1200
      e(wet): It was Daniel. He pushed James and he set the room alight. That's what happened.
      v: Is it?
      e(wet): The road opens at eight. They'll go through every room. There's something I have to see to first.
      * She gets up, leaves both cups on the step, takes the lantern, and goes toward the library.`);
    await G.game.leave('eleanor', [[300, 168], [372, 138]], 40);
    G.audio.sfx('door');
    await G.ui.fade(1, 2600);
    g.npcs = [];
    G.state.chapter = 5;
    await S.startChapter5();
  }

  S.chapter[4] = {
    cast(room) {
      const N = S.npc;
      if (G.flag('showdownDone')) return !G.flag('jamesDead') && room === 'ballroom' ? [N('eleanor', 296, 150, 'down', { silent: true })] : [];
      return { dining: [N('eleanor', 290, 180, 'left')], ballroom: [N('margaret', 116, 160, 'down')], r_james: [N('james', 160, 130, 'down')], r_daniel: [N('daniel', 96, 170, 'right')] }[room];
    },
    objective() {
      if (G.flag('jamesDead')) return { text: 'Follow the smoke to the archive.', hint: 'Up the long stair to the closed wing.', tasks: [{ t: 'Reach the archive', done: false }] };
      if (G.flag('showdownDone')) return { text: 'Get to the long staircase.', hint: 'West corridor upstairs, the door at its far end.', tasks: [{ t: 'Find Daniel', done: false }] };
      if (G.flag('reconstructed')) return { text: 'Take the four papers to the ballroom.', hint: 'West of the grand staircase, on the ground floor.', tasks: [{ t: 'Confront them with it', done: false }] };
      return {
        text: !G.flag('seen_closedwing') ? 'Unlock the closed wing.' : gathered() < 4 ? 'Find what each of them was told.' : 'Lay the evidence out on the archive table.',
        hint: !G.flag('seen_closedwing') ? 'The locked door at the far end of the west corridor, upstairs. Then climb.' : !has('dannote') ? 'Look through the household accounts on the archive table.' : !has('jamesnote') ? 'There is a bundle of letters on the archive table.' : !G.flag('annaKey') ? 'One archive box, near the lower right of the archive, has not been sorted.' : !has('tracing') ? 'Unlock the room across the passage with the flower on its door. Try the desk.' : !has('margletter') ? 'One paper is still downstairs. Margaret says Anna used to play, and put things away where she sat.' : !G.flag('reconstructed') ? 'At the archive table, pick a paper and read what its writer is afraid of. That tells you whose it is.' : 'The long table in the archive.',
        tasks: [{ t: 'A torn note among the bundled letters', done: has('jamesnote') }, { t: 'A letter tucked into the accounts', done: has('dannote') }, { t: 'A paper put away where music was kept', done: has('margletter') }, { t: 'Whatever is in the kept room', done: has('tracing') }, { t: 'Connect the four papers (' + ['margletter', 'dannote', 'tracing', 'jamesnote'].filter(p => G.flag('solved_' + p)).length + ' of 4)', done: G.flag('reconstructed') }]
      };
    },
    async interact(id) {
      if (id === 'h_ledger') { await ledger(); return true; }
      if (id === 'h_dletter') { await letters(); return true; }
      if (id === 'h_box') { await box(); return true; }
      if (id === 'h_board') { await board(); return true; }
      if (id === 'h_piano' && !has('margletter')) { await play(`* The stool's lid lifts. Sheet music, a hair slide, and one folded page that was never put in an envelope.`); await S.evidence('margletter'); return true; }
      if (id === 'npc_margaret') { await play(`m: I used to sit here while someone else played. She only knew three pieces and she played all of them too fast.
        m(sad): She'd lift this lid to put her music away. I left something in it once.`); G.set('pianoHint'); return true; }
      if (id === 'npc_eleanor') { await play(`e(tense): You've been upstairs. You've got dust all down you.
        v: Your father kept a room.
        e: My father kept a shrine. To a girl who knew him four months. He didn't keep my mother's that well.
        v: Did you ever go in?
        e: Why would I? I know what's not in it.`); return true; }
      if (id === 'npc_james') { await play(`j: I've been sitting here composing a statement. I've done hundreds for other people.
        j(sad): Every time I write “I was not present” my hand just stops.`); return true; }
      if (id === 'npc_daniel') { await play(`d: Whatever you found up there, remember it was locked away for a reason. Some things are private.
        v: Private, or agreed?
        d(angry): Get out of my room.`); return true; }
      return false;
    },
    async check() {
      const r = G.state.room;
      if (r === 'endless' && !G.flag('seenStair')) { G.set('seenStair'); await play(`* The stair goes up through the middle of the house, past floors that have no business being there.
        v: There’s more stair here than this house has floors.`); }
      if (r === 'annaroom' && !G.flag('seenAnna')) { G.set('seenAnna'); await play(`* A bedroom, made up and waiting under twenty years of dust. A pink room. A desk by the window.
        v: He got it ready. And then he shut the door on it.`); }
      if (G.flag('reconstructed') && !G.flag('showdownDone') && r === 'ballroom') await showdown();
      else if (G.flag('showdownDone') && !G.flag('jamesDead') && r === 'endless') await fall();
      else if (G.flag('jamesDead') && !G.flag('fireDead') && (r === 'closedwing' || r === 'archive')) await fire();
    }
  };
})();
