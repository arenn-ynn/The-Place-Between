'use strict';
/* Chapter 3 — The Lake of Hours. */
(function () {
  const S = G.story, play = S.play, has = S.has;
  const four = ['eleanor', 'james', 'margaret', 'daniel'];
  const accounts = () => four.filter(w => G.flag('acc_' + w)).length;

  S.startChapter3 = async function () {
    const g = G.game;
    g.enter('r_victoria', { x: 90, y: 112, dir: 'down' });
    await G.ui.chapterCard(3);
    Object.assign(G.player, { x: 50, y: 82, inBed: true });
    await G.ui.fade(0, 2200);
    await play(`* 14 October. Grey light. The rain has stopped.
      * Twenty years to the day. No kettle, no pipes, no voices. A house with five other people in it should make some noise.
      ~ 800
      ! thud
      * Downstairs, something drops. A cup, perhaps. Then a woman's voice, very high.
      e: Daddy? Daddy—
      v(tense): The study.`);
    G.audio.sfx('creak');
    Object.assign(G.player, { x: 76, y: 100, inBed: false, dir: 'down' });
    G.save();
  };

  /* what is waiting in the study, already there as the door opens */
  const found = () => [{ who: 'arthur', x: 200, y: 158, lying: true, ghost: true, dir: 'down', fixed: true }, { who: 'eleanor', x: 168, y: 160, dir: 'right' }, { who: 'margaret', x: 224, y: 160, dir: 'left', pose: 'sit', sit: true }, { who: 'james', x: 138, y: 190, dir: 'right' }, { who: 'daniel', x: 250, y: 192, dir: 'left' }];

  async function discovery() {
    const g = G.game;
    await G.ui.fade(1, 500);
    g.enter('study', { x: 192, y: 206, dir: 'up' });
    g.npcs = found();
    g.override = { x: 192, y: 130 }; g.lift = 44;
    G.audio.music('truth');
    await G.ui.fade(0, 1200);
    await play(`* Arthur Whitmore lies beside his desk. The lamp is still on. It has been on all night.
      * Margaret kneels, two fingers at his throat, and keeps them there far longer than a nurse needs to.
      m(sad): He's cold. Hours. Ellie, I'm so sorry. He's been gone for hours.
      e(wet): No. No, he falls asleep in here. He does this. Daddy. Daddy, you've got your glasses on.
      e(cry): You can't sleep in your glasses. You'll mark your nose.
      * She takes them off him with great care, folds them, and only then makes a sound.
      ~ 1400
      j(tense): Look at the chair. Chairs don't go over by themselves.
      m: His heart wasn't good. His spray's there on the desk.
      j(tense): And what frightens a bad heart to death in the middle of the night? Who was in here with him?
      m: Don't move anything.
      j: Someone rings him, says she's Anna. He announces he's got something from that night. And by morning — this.
      d(surprised): You're saying the woman on the phone got in?
      j: In through what? There's a tree across the road and the doors were bolted. I checked.
      d(angry): When did you check, Carter?
      j: What?
      d(angry): When. Did. You. Check.
      j: When I came down just now.
      m: Stop it, both of you. Nobody accuses anybody until we know something. I mean it. I've seen what happens.
      ~ 800
      e(angry): You've seen what happens. Have you, Maggie?
      * Margaret will not look up.
      d(angry): I want to know who did this to my uncle and I want to know now.`);
    const a = await G.ui.choose('The room is about to come apart.', ['“Then let’s be exact. Where was everyone, and when?”', '“The line’s down. Until police can get here, write it all down.”']);
    await play(a === 0 ? `v: Then let's be exact about it. Where everyone was, hour by hour, before anyone has time to improve on it.`
      : `v: The telephone's dead and the road's shut. Until somebody gets through, the best we can do is write everything down while it's fresh.`);
    await play(`j: And we're to tell you, are we?
      m: Who else? She's the only one here who didn't know him.
      ~ 700
      v: I'll speak to you one at a time.
      e(sad): Cover him. Please. Somebody cover him first.
      * James takes the throw from the armchair.`);
    await G.game.walk('james', 182, 174, 40);
    G.audio.sfx('chair');
    const body = g.npcs.find(n => n.who === 'arthur'); body.covered = true;
    await G.wait(900);
    await play('* They leave the study without looking at one another.');
    const out = [[192, 208], [192, 238]];
    await Promise.all(['james', 'daniel', 'margaret', 'eleanor'].map(async (w, i) => { await G.wait(i * 550); await G.game.leave(w, out, 52); }));
    G.set('discovered');
    await G.ui.fade(1, 600);
    g.override = null; g.lift = 0;
    g.enter('study', { x: 192, y: 200, dir: 'up' });
    await G.ui.fade(0, 800);
    await play(`* Take an account from Eleanor, James, Margaret and Daniel. And look at what Arthur was doing when he died.`);
  }

  const talk = {
    async eleanor() {
      if (!G.flag('acc_eleanor')) {
        await play(`e: I've made tea and I can't drink it. Ask. I'd rather be asked than sit.
          v: When did you last see him?
          e: Ten. He was in his chair. I said, don't sit up. He said, “I'm expecting someone to be braver than me,” and shooed me out.
          v: What did he mean?
          e: He meant he was drunk.
          e: I took my pills at eleven and heard nothing until Margaret knocked.`);
        S.note('e_today'); G.set('acc_eleanor');
      } else await play('e(sad): Ask what you like. It can’t get worse.');
      await S.ask('Eleanor', [
        { id: '3e1', q: 'He said he had kept something.', a: `v: At dinner he said he'd kept something from that night.
          e(tense): He said all sorts.
          v: You didn't ask him what, when you went in at ten?
          e: …I asked him to burn it.
          v: And?
          e(wet): He said, “I tried.” That's the last thing of any use he ever said to me. Isn't that lovely?` },
        { id: '3e2', q: 'You and Anna, before all this.', note: ['e_anna'], a: `v: Were you ever fond of her?
          e: What has that got to do with—
          e(wet): Yes. All right. Yes. For one whole summer I told her everything. I'd never had anyone I could be boring with.
          v: What happened?
          e: One afternoon I came into the study and they were reading my mother's letters and laughing. Both of them.
          e(tense): He hadn't laughed since I was seventeen. Not once. Not for me.
          v: Did you tell her how that felt?
          e: Why on earth would I tell HER?` }
      ]);
    },
    async james() {
      if (!G.flag('acc_james')) {
        await play(`j: For the record, and you may write “for the record”: I went up at half past ten. I was in my room all night. Didn't move.
          v: Didn't hear anything?
          j: Rain. Old pipes.`);
        S.note('j_today'); G.set('acc_james');
      } else await play('j(tense): You again.');
      await S.ask('James', [
        { id: '3j1', q: 'Did you bolt the doors?', a: `v: You said the doors were bolted when you checked.
          j: Front, back, garden. All shot from inside.
          v: So whoever it was is still here.
          j(tense): Yes. I can do the arithmetic. Five of us.
          v: Five.
          j: Four, if you like. I'm not counting myself, naturally.
          v: Naturally.` },
        { id: '3j2', q: 'Your feet were seen on the stairs.', when: () => G.flag('acc_daniel'), a: `v: Daniel saw you on the stairs after midnight. In your socks.
          j: Daniel was drunk.
          v: Probably. Was he wrong?
          ~ 1200
          j(tense): I went down for a glass of water.
          v: There's a jug in every bedroom.
          j(tense): Then I wanted a different glass of water. We're done.` },
        { id: '3j3', q: 'I found the register page.', when: () => has('burnt'), a: `v: The missing page was in your briefcase.
          ~ 1500
          j(surprised): You went through my things.
          v: You went through his.
          j(sad): All right. I came down, I took it from the book, I saw the light under the study door and I heard him talking.
          v: To whom?
          j: I didn't stop to find out. A low voice. I thought it was Eleanor. I thought, good, she'll talk him round.
          j: I took my page and I went to bed. I've had twenty years' practice at not opening doors.` }
      ]);
    },
    async margaret() {
      if (!G.flag('acc_margaret')) {
        await play(`m: Around one I woke. I heard the third stair.
          v: Is that significant?
          m: It shrieks. Anyone who knows this house steps over it. We all did, coming in late that summer.
          m: Someone trod on it, going down. So I thought, that's a stranger to the house, or that's someone drunk.
          v: And coming back up?
          m: I listened for it.
          ~ 900
          m(tense): It didn't sound.`);
        S.note('m_today'); G.set('acc_margaret');
      } else await play('m: Ask. I’m better when I’m useful.');
      await S.ask('Margaret', [
        { id: '3m1', q: 'So who stepped over it?', a: `v: So whoever came back up knew to step over it.
          m: Or I fell asleep.
          v: Did you?
          m: No.
          * She looks out of the window.
          m: I've told you what I heard. It may mean nothing at all.` },
        { id: '3m2', q: 'What did you mean, “I’ve seen what happens”?', a: `v: In the study you said you'd seen what happens when people accuse each other.
          m(sad): I've seen what happens when five people are all certain at once.
          v: Five.
          m: Did I say five?
          v: You did.
          m: Then write it down. I'm tired of hearing myself not say it.` },
        { id: '3m3', q: 'The thing you told Anna.', a: `v: You said you told her one thing, that summer.
          m: I had a daughter when I was eighteen. I gave her up.
          * She says it quickly and evenly, like a dosage.
          m: There. My mother, a midwife, and Anna. That's who knew.
          v: That wasn't something you needed to tell me.
          m: No. But I came on Saturday because I believed someone else was going to. Think about that.` }
      ]);
    },
    async daniel() {
      if (!G.flag('acc_daniel')) {
        await play(`d: I drank in the library until half past twelve. I saw Carter on the stairs in his socks. There. Arrest him.
          v: Which way was he going?
          d: Down. Creeping. Stepped over the third one like a burglar who's read the manual.
          v: And after that?
          d: Went up. Fell on the bed. Dreamed about lamb.`);
        S.note('d_today'); G.set('acc_daniel');
      } else await play('d: If it’s about my whereabouts, they haven’t changed.');
      await S.ask('Daniel', [
        { id: '3d1', q: 'Your uncle’s estate.', a: `v: Your uncle's death settles some things for you, doesn't it?
          d(angry): It settles nothing. I told you: a clock. Look in the will, I get a CLOCK.
          v: So you'd gain nothing by it.
          d: I'd gain a clock that runs eleven minutes slow. I didn't kill him for it.
          d(wet): He taught me to row, you know. Out there. Before there was any of this.` },
        { id: '3d2', q: 'Who first told you she was after the money?', a: `v: Who first told you Anna was working on him?
          d: It was obvious.
          v: Who first said it aloud?
          ~ 1100
          d: Eleanor may have mentioned—
          d(angry): No. You're not doing that. I saw it with my own eyes.
          v: You saw a girl reading letters.
          d: And I was TOLD what I was looking at. By someone who'd know.` }
      ]);
    }
  };

  async function study(id) {
    if (id === 'h_adesk') {
      await S.evidence('claranote');
      await play(`v(tense): “Clara keeps what I could not burn.”
        v: Not here. Clara's been dead twenty-five years. So something that has her name.`);
      return true;
    }
    return false;
  }

  async function clara() {
    if (has('statement')) return play('* The boat named CLARA rocks very slightly against the post. There is nothing left in it.');
    if (!has('claranote')) return play(`* A rowing boat, CLARA lettered on the board.
      v: His wife's name. Pretty. I should see what he was writing before I start pulling up floorboards in his boats.`);
    await play(`* CLARA. Under the stern seat, wrapped in oilcloth, a tin box with a four-wheel lock.
      v: Clara keeps it.`);
    const ok = await G.ui.dials('A tin box', '“It opens with the night I said you never came.” — day, then month.', '1410');
    if (!ok) return;
    await S.evidence('statement');
    G.set('annaTin');
    await play(`~ 900
      * The boat moves under her while she reads.
      v: Five names.
      * Under the paper, at the bottom of the tin, a long iron key with a luggage label: CLOSED WING.`);
    G.set('closedKey');
    G.audio.sfx('discover'); G.ui.toast('Key', 'Closed wing');
  }

  async function ending3() {
    const g = G.game;
    await G.ui.fade(1, 500);
    g.enter('lake', { x: 381, y: 150, dir: 'down' });
    g.npcs = [{ who: 'james', x: 300, y: 250, dir: 'right' }, { who: 'eleanor', x: 318, y: 250, dir: 'right' }, { who: 'margaret', x: 292, y: 262, dir: 'right' }, { who: 'daniel', x: 340, y: 264, dir: 'up' }];
    g.override = { x: 370, y: 170 }; g.lift = 58;
    g.cam.x = 370 - G.W / 2; g.cam.y = 52 + 58;
    G.audio.music('truth');
    await G.ui.fade(0, 900);
    await Promise.all([G.game.path('james', [[381, 250], [381, 188]], 56), G.game.path('eleanor', [[360, 248]], 30), G.game.path('margaret', [[342, 258]], 30), G.game.path('daniel', [[404, 252]], 30)]);
    for (const n of g.npcs) n.dir = 'up';
    await play(`j: What's that you've got?
      * He has come down the path behind her. The others have stopped on the bank, watching.
      v: Something he couldn't burn.
      m(surprised): …Oh, God.
      d(angry): Give that here.
      v: You can hear it. “We agree that Anna did not come to the house on the night of the fourteenth.”
      ~ 1400
      e(tense): It's a note about supper.
      v: Signed by five people? Witnessed, almost.
      j: It isn't evidence of anything except that we agreed.
      v: Why did you need to?
      ~ 1600
      * The water knocks at the pier. Not one of them answers.
      v: There's a key with it. I'm going to see what he locked up.
      e(sad): There's nothing in there but her.
      * Eleanor hears what she has said. She turns and walks back to the house.`);
    await G.game.leave('eleanor', [[270, 262], [150, 262]], 52);
    await G.ui.fade(1, 1200);
    g.override = null; g.lift = 0;
    G.state.chapter = 4;
    await S.startChapter4();
  }

  S.chapter[3] = {
    cast(room) {
      const N = S.npc;
      if (!G.flag('discovered')) return room === 'study' ? found() : [];
      if (room === 'study') return [Object.assign(found()[0], { covered: true, silent: true })];
      return { dining: [N('eleanor', 290, 180, 'left')], entrance: [N('james', 108, 190, 'right')], conservatory: [N('margaret', 250, 160, 'left')], library: [N('daniel', 180, 208, 'down')] }[room];
    },
    objective() {
      if (!G.flag('discovered')) return { text: 'Something is wrong downstairs. Go to the study.', hint: 'Down the grand staircase, east through the library, then the door in its north wall.', tasks: [{ t: 'Reach Arthur’s study', done: false }] };
      const left = four.filter(w => !G.flag('acc_' + w));
      const where = { eleanor: 'Eleanor is in the dining room.', james: 'James is in the entrance hall.', margaret: 'Margaret is in the conservatory.', daniel: 'Daniel is in the library.' };
      return {
        text: !has('claranote') ? 'Take everyone’s account and search Arthur’s desk.' : !has('statement') ? 'Find what “Clara” keeps.' : 'Finish taking accounts.',
        hint: left.length ? where[left[0]] : !has('claranote') ? 'Arthur was writing at his desk in the study.' : !has('statement') ? (!G.flag('seen_lake') ? 'Clara is a name on something, and not in the house. The storm has passed: check the ground-floor exits again, especially any that were bolted.' : 'The boats at the lake have names. The newspaper in your journal gives the date he denied.') : '',
        tasks: four.map(w => ({ t: 'Take ' + G.people[w].name.split(' ')[0] + '’s account', done: G.flag('acc_' + w) })).concat([{ t: 'Search Arthur’s desk', done: has('claranote') }, { t: 'Find what he hid', done: has('statement') }, { t: 'Optional: what did James go downstairs for?', done: has('burnt') }])
      };
    },
    async interact(id) {
      if (id.startsWith('npc_')) { const f = talk[id.slice(4)]; if (f) { await f(); return true; } }
      if (await study(id)) return true;
      if (id === 'l_clara') { await clara(); return true; }
      return false;
    },
    async check() {
      if (!G.flag('discovered') && G.state.room === 'study') await discovery();
      if (G.state.room === 'lake' && !G.flag('seenLake')) { G.set('seenLake'); await play(`* The lake lies under its own weather. Mist, the far shore upside down, three boats that nobody has taken out.
        v: You could shout out there and nobody at the house would hear a thing.`); }
      if (G.flag('discovered') && has('statement') && accounts() === 4) await ending3();
      else if (has('statement') && !G.flag('needAcc')) { G.set('needAcc'); await play('v: Before I spring this on them, I want every one of them on record about last night.'); }
    }
  };
})();
