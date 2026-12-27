'use strict';
/* Chapter 2 — The House Without Doors. */
(function () {
  const S = G.story, play = S.play, has = S.has;
  const guests = ['arthur', 'eleanor', 'james', 'margaret', 'daniel'];
  const clues = ['register', 'portrait', 'cutting', 'ledger', 'photo'];
  const nclues = () => clues.filter(has).length;
  const ready = () => guests.every(w => G.flag('talk2_' + w)) && nclues() >= 3;

  S.startChapter2 = async function () {
    const g = G.game;
    G.state.chapter = 2;
    await G.ui.fade(1, 800);
    g.enter('entrance', { x: 192, y: 210, dir: 'up' });
    await G.ui.chapterCard(2);
    g.npcs = [{ who: 'eleanor', x: 158, y: 198, dir: 'right' }];
    G.player.dir = 'left';
    await G.ui.fade(0, 1000);
    await play(`! thunder
      * The front door closes on the weather. Somewhere out on the road something long and heavy comes down.
      e: That'll be a pine. Last time it was two days before anyone came.
      e: Your room is upstairs, the middle door. The library's through there, the dining room's that side, and Daddy's shut himself in the study.
      e(smile): Wander. Everyone does. It's eight o'clock dinner and I'll ring for you.
      v: You don't mind me looking around?
      e: It's a house, Miss Hayes. What could it possibly tell you?
      * She goes through to see to the table.`);
    await G.game.leave('eleanor', [[60, 142], [12, 139]], 62);
    G.audio.sfx('door');
    await play('* Speak with all five of them before dinner, and look closely at what the house has kept.');
    G.game.refreshCast();
    G.save();
  };

  const talk = {
    async eleanor() {
      if (!G.flag('talk2_eleanor')) {
        await play(`e: Six places. I always want to lay seven, isn't that silly? Mummy's been dead twenty-five years.
          v: It's a lovely table.
          e(smile): It was hers. Everything good in the house was hers. Sit, if you like. Ask your things.`);
        G.set('talk2_eleanor');
      } else await play('e: Still hungry for it? Ask away.');
      await S.ask('Eleanor', [
        { id: 'e1', q: 'What was Anna to you?', note: ['e_anna'], a: `v: You knew Anna well?
          e: I brought her here. Did he mention that? Probably not. She was in the bookshop in town and I thought she looked lonely.
          e: I lent her a dress. I taught her which fork.
          e(tense): Anna was lovely to everyone who could do something for her. It took me a while to notice that's what I was. The way in.
          v: The way in to what?
          e: Pass me that napkin, would you? It's crooked.` },
        { id: 'e2', q: 'The night of 14 October.', note: ['e_night'], a: `v: Where was she, the night she went missing?
          e: Not here. She didn't come that night. We waited supper a little, that's all.
          v: “We”?
          e: The four of us and Daddy. Family and friends.
          v: You waited. So she was expected.
          ~ 1100
          e(tense): She was always sort of expected, by then. That was the trouble with her.` },
        { id: 'e3', q: 'Your mother.', a: `v: Tell me about your mother.
          e(sad): She wrote letters. Hundreds. When she died I was seventeen and I couldn't open the boxes.
          e: Daddy couldn't either. So they sat.
          v: Who catalogued them, in the end?
          e: …A very careful person.
          e(tense): Who read every one. Things my mother wrote about me, when I was little. A stranger knew them before I did.` },
        { id: 'e4', q: 'The empty part of the portrait.', when: () => has('portrait'), a: `v: The family portrait's been repainted on one side.
          e: Damp.
          v: Only on one side? In the exact shape of someone standing?
          e(tense): You've a very literal eye.
          e: He had a man come in the spring of 2007 and paint the wall back. That's the whole story. I didn't ask him to.
          e(sad): I didn't have to.` }
      ]);
    },
    async arthur() {
      if (!G.flag('talk2_arthur')) {
        await play(`r: Close the door. No, leave it. If she's on the stairs she'll hear the latch and wonder.
          v: Who will?
          r: My daughter. Sit where I can make you out. Under the lamp.
          r: I have four minutes of courage. Use them.`);
        G.set('talk2_arthur');
      } else await play('r: Again? Very well.');
      await S.ask('Arthur', [
        { id: 'r1', q: 'Who was she to you?', note: ['r_anna'], a: `v: Who was Anna to you?
          r: She catalogued my wife's letters. She was a guest of this house. That summer ended and she left it.
          v: Is that what you'd like me to print?
          ~ 1200
          r(sad): She made tea as if it were a serious matter. She argued with me about poetry, and won. She could find Clara's voice in a bundle of receipts.
          r: When I read badly she read aloud and pretended it was for the pleasure of it.
          r: I had a daughter who wanted my house, and then there was a girl who wanted to hear about it.
          * He hears what he has said, and turns the lamp a little lower.` },
        { id: 'r2', q: 'The fourteenth.', note: ['r_night'], a: `v: Was she here on the fourteenth?
          r: The fourteenth was a family supper. She was not expected.
          v: You told the police that?
          r: I told the police, and the newspaper, and after a time I very nearly told myself.
          v: Nearly?
          r(tense): That is three of your four minutes.` },
        { id: 'r3', q: 'Why did you ring me back?', note: ['r_call'], a: `v: In September you told me to leave it alone. What changed?
          r: The telephone. A call I did not care for.
          v: About Anna?
          r(tense): About very little else.
          r: You will hear it at dinner with the rest of them. I want them to hear it for the first time, and I want you to watch.
          v: And what do you want from me afterwards?
          r(sad): To tell me whether what I heard can possibly be true.` },
        { id: 'r4', q: 'Your diary says Eleanor showed you something.', when: () => has('ledger'), a: `v: On 11 October 2006 you wrote that Eleanor showed you something.
          ~ 1500
          r(surprised): You've been in my blotter.
          v: You asked for a witness.
          r: It was a letter. In Anna's writing. Offering Clara's private papers to a newspaper.
          v: Did you ask her about it?
          r(tense): …I was going to. At supper.
          v: At the supper she wasn't expected at.
          r(sad): Get out, please, Miss Hayes. Come back when I am braver.` }
      ]);
    },
    async james() {
      if (!G.flag('talk2_james')) {
        await play(`* James Carter is standing in the middle of the ballroom floor, not doing anything at all.
          j: There was going to be a party in here. Ellie's twenty-third. Never happened.
          v: Why not?
          j: Mood wasn't right.`);
        G.set('talk2_james');
      } else await play('j: You’re persistent. Occupational, is it?');
      await S.ask('James', [
        { id: 'j1', q: 'How well did you know her?', note: ['j_anna'], a: `v: How well did you know Anna?
          j: Barely. She was Eleanor's friend, then she wasn't.
          v: What changed?
          j: Ellie said she was nosy. Liked to know things about people.
          v: Did she know something about you?
          j(tense): Is that a question or an allegation?
          v: It was a question until you asked that.` },
        { id: 'j2', q: 'Where were you on the fourteenth?', note: ['j_night'], a: `v: The night she disappeared?
          j: Left before supper. Had a train. I had an interview on the Monday with a set of chambers and I wasn't going to miss it.
          v: And did you get the place?
          j: I've been there twenty years.
          j(sad): …Twenty years of waiting for someone to tap me on the shoulder.
          v: Why would they?
          j(tense): Figure of speech.` },
        { id: 'j3', q: 'Somebody cut a page from the register.', when: () => has('register'), a: `v: The register's missing a page.
          j: Which page?
          v: You didn't ask which register.
          ~ 1000
          j(tense): There's only one that matters in this house. I'm not an idiot and I don't think you are.
          j: If I were you I'd consider what an incomplete record can prove. Nothing. That's what.` }
      ]);
    },
    async margaret() {
      if (!G.flag('talk2_margaret')) {
        await play(`m: Those are Clara's roses. Nobody's feeding them. You can't just leave a thing like that and expect it to carry on.
          v: You're a nurse.
          m: Is it so obvious?
          v: You washed your hands on the way in.
          m(smile): Sit down. You notice things too.`);
        G.set('talk2_margaret');
      } else await play('m: Of course. Sit.');
      await S.ask('Margaret', [
        { id: 'm1', q: 'What was Anna like?', note: ['m_anna'], a: `v: What was she like?
          m(smile): Funny, once she trusted you. She did an impression of Daniel that he never once recognised.
          m: She listened. People told her things because she never looked pleased to hear them.
          v: Did you tell her things?
          m(sad): One thing.
          v: And did she keep it?
          m: …I used to think she hadn't.
          v: And now?
          m: Now I think it's been twenty years and nobody has ever once mentioned it to me. So you tell me.` },
        { id: 'm2', q: 'The last days.', note: ['m_night'], a: `v: What do you remember of the last few days?
          m: I don't remember the end of that week very clearly. I've worked at not remembering it.
          v: That sounds like hard work.
          m: It's a second job.
          m(tense): Please don't ask me about Saturday. Not in this house. The walls in this house are very thin in places.` },
        { id: 'm3', q: 'Why did you come back?', a: `v: You could have refused Arthur.
          m: He cried on the telephone. I've heard a lot of old men cry, it's usually about themselves.
          v: This wasn't?
          m: He asked me whether I thought she could have been cold, that night. Cold. As if that was the part he couldn't get past.
          v: What did you say?
          m(sad): I said I'd come.` },
        { id: 'm4', q: 'The photograph on the pier.', when: () => has('photo'), a: `v: There's a photograph of you all on the pier.
          m: I remember it being taken. She'd just said something and we were all cross or laughing.
          m: Did you see who Ellie's looking at?
          v: Her father.
          m: Not the camera, not Anna. Him. All that summer. I noticed and I thought, how sweet.
          m(sad): I was a very stupid girl for someone who noticed things.
          m: She's on the edge of the boards there, look. Never would get in a boat past the reeds. Never learned to swim.` }
      ]);
    },
    async daniel() {
      if (!G.flag('talk2_daniel')) {
        await play(`d: Don't mind me, I'm taking an inventory. Of the bottles.
          v: In the library?
          d: Uncle hides the good one behind the county histories. Twenty years and he thinks I haven't noticed.`);
        G.set('talk2_daniel');
      } else await play('d: Round two. Pour yourself something.');
      await S.ask('Daniel', [
        { id: 'd1', q: 'What did you think of Anna?', note: ['d_anna'], a: `v: You didn't care for her.
          d: She was getting her feet under the table. Uncle couldn't see it. Somebody had to.
          v: What did you see, exactly?
          d: She had keys. She had his diary open. She had him asking her opinion on things that are none of a shopgirl's business.
          v: That's what you saw. Did she ever ask him for money?
          d(angry): She didn't need to ask. That's how it's done. Ask Eleanor.
          v: Is that who told you how it's done?` },
        { id: 'd2', q: 'Supper on the fourteenth.', note: ['d_night'], a: `v: Were you at supper that night?
          d: Till midnight. No quarrel. Nothing. Lamb, I think.
          v: You remember the lamb, after twenty years?
          d: I remember there was no quarrel.
          v: I didn't ask about a quarrel.
          d(tense): You're going to.` },
        { id: 'd3', q: 'What happens to the house?', a: `v: Who gets all this?
          d: Ah. A real journalist. Eleanor gets it. I get a clock and a remembrance.
          v: Unless?
          d: Unless nothing.
          d(sad): In 2006 he talked about changing things. “Provision,” was the word. For a girl he'd known four months. I'm his brother's son.` },
        { id: 'd4', q: 'He gave her his name.', when: () => has('cutting'), a: `v: In 2006 your uncle gave her name to the papers as Anna Whitmore.
          d(tense): He was confused.
          v: Was he?
          d: She had a perfectly good surname of her own. Vale. He used ours. In print. You can imagine how that went down.
          v: With you, or with Eleanor?
          d: She didn't speak for a week. Then she was awfully calm.` }
      ]);
    }
  };

  async function dinner() {
    const g = G.game;
    await play(`! ring
      * A small brass bell, downstairs and up. Eight o'clock.`);
    await G.ui.fade(1, 700);
    g.enter('dining', { x: 252, y: 190, dir: 'up' });
    G.set('atDinner');
    g.npcs = [
      { who: 'arthur', x: 104, y: 144, dir: 'right', pose: 'sit', sit: true },
      { who: 'eleanor', x: 135, y: 112, dir: 'down', pose: 'sit', sit: true },
      { who: 'james', x: 175, y: 112, dir: 'down', pose: 'sit', sit: true },
      { who: 'margaret', x: 215, y: 112, dir: 'down', pose: 'sit', sit: true },
      { who: 'daniel', x: 255, y: 112, dir: 'down', pose: 'sit', sit: true }
    ];
    G.player.x = 235; G.player.y = 166;
    G.audio.music('dinner');
    await G.ui.fade(0, 900);
    await play(`* Soup, then lamb. Rain against both windows. For a quarter of an hour it is nearly an ordinary evening.
      e(smile): More bread, James? You used to eat the whole basket.
      j: I used to do a lot of things.
      d: He used to sing. God help us.
      m: You sang too.
      d: I sang well.
      e: You sang “well” the way you play croquet.
      * Laughter — real, for a moment. Then everyone hears how long it has been since they did that in this room.
      m: Are you still in that flat by the river, Ellie?
      e: I've been here six years. Somebody has to read him the post.
      r: I can read the post.
      e: You read the gas bill to me last week as a love letter, Daddy.
      r: It was very warmly worded.
      d: And what about you, Miss Hayes? Family? Husband? Anyone waiting?
      v: A desk. It's very patient.
      d: Where did you grow up?
      v: Several places. None of them this nice.
      e: Your tea. Milk and two?
      v: Black, please. Lemon, if there is any.
      ~ 900
      ! thunder
      * The lights dip and recover. Arthur uses the dark to set down his glass.
      r: I asked you here to tell you something, and I find I have been putting it off with lamb.
      e(tense): Daddy. Not at the table.
      r: It was at this table. Sit still.
      r: On the seventh of October someone telephoned me. A woman.
      r: She said she was Anna.
      ~ 2000
      * Nobody moves. The rain seems to have got much louder.
      m(surprised): …No.
      j(tense): Say that again.
      r: “I am Anna. I am alive. And you will answer for what you did. All of you.”
      ~ 1600
      j: Right. And she wants how much?
      r: She asked for nothing.
      j: Yet.
      d: Uncle, honestly. Some crank has read an anniversary column—
      r: There has been no anniversary column. There has not been a line in eighteen years.
      e(tense): It isn't her.
      r: How do you know, Eleanor?
      e: Because if it were, she'd have come home.
      r(sad): She asked whether I still had the page from my register.
      ~ 1400
      e(tense): Anyone could ask that.
      r: Could they? Who knows there was a page?
      j(tense): Someone who was here. Or someone who’s heard it from someone who was.
      r: I don’t know what I think.
      j: I’ll tell you what I think. Old man gets a call, and there’s a journalist on the doorstep inside a week.
      * He does not look at Victoria when he says it. He points.
      v: I know what you’ve just heard. I’m hearing it with you.
      r: Miss Hayes telephoned me in September, Carter. I told her to leave it alone. It was I who rang her back.
      r: I sent for her because I want somebody with no stake in this to tell me whether that woman is who she says.
      d: And if it’s a fraud?
      r(sad): Then Miss Hayes will say so, and I shall be able to sleep. I do not expect to sleep.`);
    const a = await G.ui.choose('All of them have turned, one way or another, toward the outsider.', ['“If Anna could walk in now, what would you say to her?”', '“If it’s a hoax, someone knows things. Who could?”', 'Say nothing. Let them fill the silence.']);
    G.set('dinnerChoice', a + 1);
    if (a === 0) await play(`v: Put the caller aside. If Anna walked in now, what would you say to her?
      ~ 1400
      d: I'd ask where she's been.
      j: I'd say nothing without advice.
      m(sad): I'd ask if she was all right. I should have asked that at the time.
      e(angry): “At the time” of what, Maggie?
      m: When she went.
      e: I'd tell her she's caused this family quite enough trouble.
      r: Eleanor.
      e: You asked me to be honest once, Daddy. You didn't like it then either.`);
    else if (a === 1) await play(`v: If it's a hoax, the caller still knew something private. Who could?
      j: Anyone who was here that summer.
      v: And who was here that summer?
      ~ 1000
      d: …The people at this table.
      m(surprised): You think one of us rang him?
      v: I'm asking whether one of you could.
      e(tense): Why would any of us do that? Why on earth would any of us want it dug up?
      j(tense): “It”, Ellie.
      e: The subject. The whole tiresome subject.`);
    else await play(`* Victoria cuts her lamb into small pieces and does not look up.
      ~ 1500
      d: She was never going to stay, anyway. People like that.
      m(sad): People like what?
      d: You know.
      m(sad): No, Dan. I want to hear you say it at your uncle's table.
      j: Leave it.
      e: He means people who help themselves.
      r: She helped herself to nothing. I offered.
      e(surprised): …Offered what?
      r: …It doesn't signify.
      e(angry): Offered what, Daddy?`);
    await play(`r: There is something of mine from that night. I have kept it.
      ~ 1000
      j(surprised): Kept what?
      r: I shall not say at supper. I shall decide in the morning whether it goes to the police, or to Miss Hayes.
      d: You wouldn't. Think of the name.
      r: I have thought of nothing else for twenty years, and see what it has made of me.
      e(sad): Daddy, you're tired. You're upsetting yourself.
      r(sad): Go to your rooms. All of you. We will speak when it's light.
      j: We're not children.
      r(sad): You were not children then either. Go to your rooms.
      ~ 1200
      * Chairs. Nobody says goodnight.`);
    G.audio.sfx('chair');
    // round the end of the table and out by the only door
    const out = [[310, 112], [340, 153], [384, 153]];
    await Promise.all(['daniel', 'margaret', 'james', 'eleanor'].map(async (w, i) => { await G.wait(i * 450); await G.game.leave(w, out, 70); }));
    await G.game.path('player', [[150, 172]], 34);
    G.player.dir = 'left';
    await play(`* Arthur does not move from the head of the table, and as Victoria passes he speaks without turning.
      r: Miss Hayes. Did you watch them?
      v: Yes.
      r: Good. I could only hear.`);
    G.set('dinnerDone'); G.set('goToBed');
    await G.ui.fade(1, 700);
    g.enter('dining', { x: 252, y: 190, dir: 'up' });
    await G.ui.fade(0, 700);
    await play(`* Go up to your room. It is the middle door of the east corridor.`);
  }

  async function night() {
    const g = G.game, p = G.player;
    G.audio.music('');
    await play(`v: Long day. Longer tomorrow.
      * She hangs the dark coat on the back of the chair and sets her shoes side by side.`);
    await G.game.path('player', [[82, 112], [76, 96]], 30);
    p.dir = 'left'; p.pose = 'sit'; G.audio.sfx('creak');
    await G.wait(800);
    Object.assign(p, { x: 50, y: 82, dir: 'down', pose: 'stand', inBed: true });
    G.audio.sfx('chair');
    await G.wait(1400);
    await play('* She lies on top of the day for a long while before she turns the lamp down.');
    g.tint = 'rgba(8,4,24,0.35)'; await G.wait(900);
    g.tint = 'rgba(8,4,24,0.7)'; await G.wait(900);
    await G.ui.fade(1, 3800);
    g.tint = null;
    g.cine = { name: 'black' };
    await G.ui.fade(0, 10);
    // Heard, never shown: a stair, a door, voices too low to make out, a chair.
    await G.wait(2200);
    G.audio.sfx('creak'); await G.wait(1900);
    G.audio.sfx('door'); await G.wait(2000);
    for (let i = 0; i < 7; i++) { G.audio.sfx('murmur', i % 3 === 2 ? 210 : 170); await G.wait(380); }
    await G.wait(1500);
    G.audio.sfx('chair'); await G.wait(2600);
    G.audio.ambience('silence'); await G.wait(2400);
    G.state.chapter = 3; G.set('goToBed', false); G.set('arthurDead');
    g.cine = null;
    await S.startChapter3();
  }

  S.chapter[2] = {
    cast(room) {
      const N = S.npc;
      // after supper only Arthur is left, still at the head of the table
      if (G.flag('goToBed')) return room === 'dining' ? [{ who: 'arthur', x: 104, y: 144, dir: 'right', pose: 'sit', sit: true, fixed: true, silent: true }] : [];
      return { dining: [N('eleanor', 290, 176, 'left')], study: [N('arthur', 250, 150, 'left')], ballroom: [N('james', 290, 180, 'down')], conservatory: [N('margaret', 118, 148, 'down')], library: [N('daniel', 150, 150, 'right')] }[room];
    },
    objective() {
      if (G.flag('goToBed')) return { text: 'Go to your room and sleep.', hint: 'Upstairs, the middle door in the east corridor. Then use the bed.', tasks: [{ t: 'Retire for the night', done: false }] };
      const left = guests.filter(w => !G.flag('talk2_' + w));
      const where = { arthur: 'Arthur is in his study, beyond the library.', eleanor: 'Eleanor is in the dining room.', james: 'James is in the ballroom, west of the grand staircase.', margaret: 'Margaret is in the conservatory, east of the library.', daniel: 'Daniel is in the library.' };
      return {
        text: ready() ? 'Return to the dining room for dinner.' : 'Speak with everyone, and see what the house has kept.',
        hint: left.length ? where[left[0]] : nclues() < 3 ? 'Look at the portrait and register in the entrance hall, the writing desk and shelves in the library, and the mantel in the study.' : 'The dining room is west of the entrance hall.',
        tasks: guests.map(w => ({ t: 'Speak with ' + G.people[w].name, done: G.flag('talk2_' + w) })).concat([{ t: 'Examine the house’s records (' + nclues() + ' of 5, need 3)', done: nclues() >= 3 }, { t: 'Dinner', done: G.flag('dinnerDone') }])
      };
    },
    async interact(id) {
      if (id.startsWith('npc_')) { const f = talk[id.slice(4)]; if (f) { await f(); if (ready() && !G.flag('readyTold')) { G.set('readyTold'); await play('* The light has gone entirely. It must be nearly eight.'); } return true; } }
      if (id === 'h_vbed' && G.flag('goToBed')) { await night(); return true; }
      return false;
    },
    async check(why) {
      if (ready() && !G.flag('dinnerDone')) {
        if (G.state.room === 'dining') await dinner();
        else if (!G.flag('bellRung')) { G.set('bellRung'); await play(`! ring
          * A bell rings twice through the house: ten minutes to dinner. You can still finish looking around before going to the dining room.`); }
      }
    }
  };
})();
