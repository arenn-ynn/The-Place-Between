'use strict';
/* Chapter 1 — The Whispering Forest. */
(function () {
  const S = G.story, play = S.play, has = S.has;
  const forestFinds = ['poster', 'initials', 'ribbon', 'trunk'];
  const found = () => forestFinds.filter(has).length;
  const guests = ['arthur', 'eleanor', 'james', 'margaret', 'daniel'];

  G.rooms.forest.doors[0].lock = () => G.state.chapter === 1 && (found() < 2 || !has('poster')) ? 'Not yet. I want to know what this wood remembers first — the notice by the path, and whatever else there is.' : null;

  S.prologue = async function () {
    const g = G.game;
    G.state.chapter = 1; G.state.room = 'desk';
    g.cine = { name: 'black' }; G.ui.hud(false);
    await G.ui.fade(0, 10);
    G.audio.music(''); G.audio.ambience('silence');
    if (G.cfg.introText) await G.ui.caption(G.cfg.introText, 3200);
    await G.ui.fade(1, 10);
    g.cine = { name: 'desk' };
    G.audio.music('title');
    await G.ui.caption('2 September 2026. A rented room, sixty miles from Bellhaven.', 2800);
    await G.ui.fade(0, 1400);
    await play(`* Rain on the window. One lamp.
      * Victoria Hayes, journalist, has an old newspaper open on the desk.`);
    await G.ui.choose('The newspaper is brittle at the fold.', ['Read the article']);
    await S.evidence('article');
    await play(`v: Twenty years next month, and not one new line written about it.
      v: There's a number for the house. Let's see who answers.
      @ phone 1
      ! ring
      ~ 1400
      ! ring
      ~ 1000
      ! click
      r: Whitmore.
      v: Mr Whitmore, my name is Victoria Hayes. I'm a journalist. I'm looking into the disappearance of Anna Whitmore.
      ~ 1200
      r(tense): There is nothing to look into.
      v: I've been through the old reports. Some of it doesn't fit. I think I may be able to help you find out what happened.
      r: The police saw to that.
      v: Did they finish?
      ~ 900
      r(sad): You needn't interest yourself in it, Miss Hayes. No good will come of it, to you or to anybody.
      v: If you'd just let me ask—
      r(sad): No. Please don't telephone this house again.
      ! click
      ~ 700
      @ phone 0
      v: He didn't say I was wrong.`);
    await G.ui.fade(1, 1200);
    G.audio.music('');
    await G.ui.caption('Five weeks later. 8 October.', 2800);
    G.audio.music('title');
    await G.ui.fade(0, 1200);
    await play(`* The same desk, the same lamp. She has moved on to other work. The telephone rings a little after nine.
      @ ringing 1
      ! ring
      ~ 1200
      ! ring
      ~ 900
      @ ringing 0
      @ phone 1
      ! click
      v: Victoria Hayes.
      r: This is Arthur Whitmore. You telephoned me.
      v: You told me not to do it again.
      r: I did. Something has happened since.
      v: What sort of something?
      ~ 1100
      r: Not on the telephone. I have had enough of the telephone.
      r: Come to Blackpine House on the thirteenth. There will be others who knew her. I want a witness who is not one of us.
      v: And if I still want to write about it?
      r(sad): Then write what you find. All of it.
      ! click
      @ phone 0
      * He has given her no time to say yes. She is already writing down the date.`);
    await S.evidence('letterInvite');
    await G.ui.fade(1, 1100);
    g.cine = null;
    g.mode = 'play';
    g.enter('forest', { x: 384, y: 516, dir: 'up' });
    await G.ui.chapterCard(1);
    await G.ui.fade(0, 1500);
    await play(`* Bellhaven, 13 October. The taxi would not take the private road after dark.
      v: Half a mile on foot. There are worse ways to arrive.
      * Walk with W A S D or the arrow keys. Press E beside anything that catches your eye. J opens your journal.`);
    G.save();
  };

  S.chapter[1] = {
    cast(room) {
      if (room !== 'drive') return [];
      return [S.npc('arthur', 240, 138, 'down'), S.npc('eleanor', 210, 146, 'right'), S.npc('james', 152, 190, 'right'), S.npc('margaret', 322, 176, 'left'), S.npc('daniel', 300, 232, 'up')];
    },
    objective() {
      if (G.state.room === 'forest' || !G.flag('seen_drive')) return {
        text: 'Walk up through the woods to Blackpine House.',
        hint: !has('poster') ? 'A weathered notice stands beside the path, not far north-west of where the path first turns.' : found() < 2 ? 'Try the wooden shelter at the western end of the path, or the stumps and fallen trunk to the east.' : 'Follow the path east and then north, through the gateposts.',
        tasks: [{ t: 'Read the notice by the path', done: has('poster') }, { t: 'Look for traces of 2006 (' + Math.min(found(), 4) + ' of 4)', done: found() >= 2 }, { t: 'Reach the house', done: false }]
      };
      const left = guests.filter(w => !G.flag('met_' + w));
      return { text: left.length ? 'Introduce yourself to everyone on the drive.' : 'Go into the house.', hint: left.length ? 'Still to meet: ' + left.map(w => G.people[w].name.split(' ')[0]).join(', ') + '.' : 'The front door is at the top of the steps.', tasks: guests.map(w => ({ t: 'Meet ' + G.people[w].name, done: G.flag('met_' + w) })) };
    },
    async interact(id) {
      if (!id.startsWith('npc_')) return false;
      const who = id.slice(4), first = !G.flag('met_' + who);
      const t = {
        arthur: `r: Miss Hayes. You walked.
          v: The driver had opinions about your road.
          r: He's right about it. Forgive me, I can't tell who is on my own drive. Seventy-six. Everything after six o'clock is soup.
          v: You said you wanted a witness.
          r(sad): In September I told you there was nothing to witness. Then the telephone rang.
          r: Tonight, at dinner. I will say it once, to everyone, and watch their faces. I should like you to watch them too.
          v: Do they know why they're here?
          r: They know it concerns her. They came anyway. Ask yourself why.`,
        eleanor: `e(smile): You must be the journalist. Eleanor. I'm the daughter, which in this house is a full-time post.
          v: Victoria Hayes. Thank you for having me.
          e: I didn't. Daddy did. But I've aired a room and there are clean towels, so let's pretend.
          v: Did you know he'd asked a journalist?
          e: He doesn't ask journalists. He hangs up on them. And then last week he rang one.
          e(tense): He's not well, Miss Hayes. He hears things. If somebody has been telephoning him with stories, I'd like to think a serious person would notice.
          v: I'll notice whatever there is.
          e(smile): Good. Dinner's at eight. Don't let him give you the sherry, it's older than both of us.`,
        james: `j: If that's a recorder, it stays in your pocket.
          v: It's switched off.
          j: James Carter. I'm a barrister. I've seen what “switched off” means.
          v: Then why come, Mr Carter? You could have said no.
          j(tense): Because an old man rang me at midnight and used her name, and if there's going to be talk I'd rather be in the room for it.
          v: Talk about what?
          j: Nice try.
          * He looks up at the windows, one after another, as if counting them.`,
        margaret: `m: You're cold. Here, stand this side, the wall holds the wind off.
          v: Thank you.
          m: Margaret. I was at school with Ellie. I haven't been up this drive since I was twenty-two.
          v: Has it changed?
          m: The trees are taller. Everything else is exactly where I left it. That's worse.
          m: Go carefully in there. We're not at our best, any of us.`,
        daniel: `d: So the old man's invited a hack. Marvellous. Daniel Whitmore. Note the surname.
          v: Noted. The nephew.
          d: The only other one of the blood, yes. Which is why I'll ask: what are you going to write?
          v: What happened.
          d(tense): Nothing happened. A girl who'd attached herself to my uncle got bored and went. It's sad for him. It isn't a story.
          v: Then it'll be a short piece.
          d(smile): I like you. Make sure you spell Whitmore right.`
      }[who];
      if (first) { await play(t); G.set('met_' + who); }
      else await play({ arthur: 'r: After dinner you may ask me anything. Before it, I have to keep my nerve.', eleanor: 'e: Go and get warm. You’ve half the wood on your shoes.', james: 'j: No comment. There, you can quote that.', margaret: 'm: Go in soon. The sky’s turning.', daniel: 'd: Spelling, Miss Hayes. That’s all I ask.' }[who]);
      return true;
    },
    async check() {
      if (G.state.room === 'drive' && !G.flag('arrived')) {
        G.set('arrived');
        await play(`* The house is larger than the photograph. Five people stand on the gravel, not one of them near another.`);
      }
      if (G.state.room === 'drive' && !G.flag('metAll') && guests.every(w => G.flag('met_' + w))) {
        await play(`! thunder
          ~ 700
          e: There it goes. Inside, everyone, before it starts in earnest.
          j: I've left my car at the bottom.
          r: Leave it. You're stopping the night. You are all stopping the night.
          d: Is that an order, Uncle?
          r: It was a request the last time. Come along.
          * Arthur goes in first, feeling for the step with his stick.`);
        G.set('metAll');
        const door = [[240, 150], [240, 118]];
        await Promise.all(['arthur', 'eleanor', 'margaret', 'james', 'daniel'].map(async (w, i) => { await G.wait(i * 380); await G.game.leave(w, w === 'arthur' ? [[240, 118]] : door, w === 'arthur' ? 30 : 62); }));
      }
      if (G.state.room === 'entrance' && G.flag('metAll')) await S.startChapter2();
    }
  };
})();
