'use strict';
/* Story framework: recording discoveries, who stands where, objectives and examine text. */
(function () {
  const S = G.story = { scripts: {}, chapter: {} };
  const has = id => G.state.evidence.includes(id);
  S.has = has;
  const play = s => G.ui.play(s);
  S.play = play;

  S.evidence = async function (id, show = true) {
    const e = G.journalData.evidence[id];
    if (show) await G.ui.doc({ title: e.title, sub: e.where, body: e.body, style: e.type === 'Newspaper' ? 'news' : e.type === 'Letter' || e.type === 'Note' ? 'letter' : 'note', house: id === 'article', photo: id === 'article' ? 'anna' : null });
    if (!has(id)) { G.state.evidence.push(id); G.audio.sfx('discover'); G.ui.toast('Journal — ' + e.type, e.title); G.ui.refreshObjective(); }
  };
  S.note = function (...ids) {
    let added = false;
    for (const id of ids) if (!G.state.statements.includes(id)) { G.state.statements.push(id); added = true; }
    if (added) { const who = G.journalData.statements[ids[0]].who; G.ui.toast('Statement noted', G.people[who].name); G.audio.sfx('page'); }
  };

  /* A repeatable list of questions; answered ones are marked. */
  S.ask = async function (who, topics) {
    for (;;) {
      const list = topics.filter(t => !t.when || t.when());
      if (!list.length) return;
      const labels = list.map(t => (G.flag('asked_' + t.id) ? '· ' : '') + t.q);
      labels.push('That’s all for now.');
      const i = await G.ui.choose('Ask ' + who, labels);
      if (i >= list.length) return;
      await play(list[i].a);
      if (list[i].note) S.note(...list[i].note);
      G.set('asked_' + list[i].id);
      G.ui.moods = {}; // a new question, a fresh face
    }
  };

  const npc = (who, x, y, dir, extra) => Object.assign({ who, x, y, dir: dir || 'down' }, extra || {});
  S.npc = npc;

  S.cast = function (roomId) {
    const c = G.state.chapter, ch = S.chapter[c];
    return ch && ch.cast ? (ch.cast(roomId) || []) : [];
  };
  S.objective = function () {
    const ch = S.chapter[G.state.chapter];
    return ch ? ch.objective() : { text: '', tasks: [] };
  };
  S.interact = async function (id) {
    const ch = S.chapter[G.state.chapter];
    if (ch && ch.interact && await ch.interact(id) === true) return;
    if (S.examine[id]) await S.examine[id]();
    else if (id.startsWith('npc_')) await play('* They seem lost in their own thoughts.');
  };
  /* Run any story beat whose conditions are now met. */
  let checking = false;
  S.check = async function (why) {
    if (checking || G.game.mode !== 'play') return;
    checking = true;
    try {
      const ch = S.chapter[G.state.chapter];
      if (ch && ch.check) await G.game.run(() => ch.check(why));
    } finally { checking = false; }
    G.ui.refreshObjective();
  };

  /* what each of them is carrying, by this point in the story */
  S.moodFor = who => {
    const c = G.state.chapter, f = G.flag;
    if (who === 'arthur' || c < 3) return null;
    if (who === 'victoria') return c === 5 ? (f('eleanorDead') ? 'cry' : 'sad') : null;
    if (c === 3) return { eleanor: 'wet', margaret: 'sad', james: 'sad', daniel: 'sad' }[who] || null;
    if (c === 4) return f('jamesDead') ? { eleanor: 'wet', margaret: 'wet', daniel: 'tense' }[who] || null : { eleanor: 'sad', margaret: 'sad', james: 'sad', daniel: 'sad' }[who] || null;
    return who === 'eleanor' ? 'wet' : null;
  };
  S.ambienceFor = r => {
    const c = G.state.chapter;
    if ((c === 2 || c === 4) && !r.outdoor && r.floorName !== 'closed wing') return 'storm';
    return r.amb;
  };
  S.musicFor = r => {
    const c = G.state.chapter;
    if (c === 3 && G.flag('arthurDead') === false) return '';
    if (c === 5) return r.outdoor ? 'lake' : 'dream';
    if (c === 4 && (r.floorName !== 'outside')) return 'stairs';
    return r.music;
  };
  S.tintFor = r => (G.state.chapter === 3 && !r.outdoor) ? 'rgba(120,110,190,0.07)' : G.state.chapter === 5 && !r.outdoor ? 'rgba(110,60,170,0.14)' : null;

  /* ================= things to examine ================= */
  const say = s => () => play(s);
  const find = (ev, before, after) => async () => { const first = !has(ev); if (first && before) await play(before); await S.evidence(ev); if (first && after) await play(after); };

  S.examine = {
    /* forest */
    f_sign: say(`* BELLHAVEN — 2. BLACKPINE HOUSE, PRIVATE. THE LAKE.
      * Someone has nailed a newer board over the arrow to the lake. It says nothing at all.`),
    f_poster: find('poster', `* A notice on a post, the ink run to lavender.`, `v: Twenty years. Someone still walks out here with a fresh copy.`),
    f_bench: find('initials', `* A walkers’ shelter. The boards smell of rain and old smoke.`, `v: “E” and “A”. Whoever scratched out the plus nearly went through the wood.`),
    f_ribbon: find('ribbon', `* Something pale catches at the foot of a stump.`, `v: Somebody tied that on purpose. Worth remembering.`),
    f_carving: find('trunk', `* A pine came down here years ago. Nobody has cleared it.`, `v: Clara's Walk. He planted these for her.`),
    f_statue: say(`* A stone girl holding a stone lamp. Moss has taken one side of her face.
      v: She's supposed to light the way up to the house. The lamp has been empty a long while.`),
    f_lights: say(`* Past the last of the trees, windows. Yellow, small, and further off than they ought to be.
      v: There it is. Blackpine.`),
    /* entrance */
    h_portrait: find('portrait', `* A portrait wide enough to fill a door.`, `v: The paint on the left is thicker. Newer. A whole figure's worth.`),
    h_register: find('register', `* The house keeps a register, and somebody has kept the old volumes within reach.`, `v: Cut, not torn. Somebody took care over it.`),
    h_clock: say(`* The clock runs eleven minutes slow.
      v: It's always good to know which clock in a house is lying.`),
    h_suit: say(`* Five sets of luggage came through this hall today. None of them was packed for a long stay.`),
    /* stair hall */
    h_arthurport: say(`* A woman in blue, chin resting on her hand. The plate says CLARA WHITMORE, 1954–2001.
      v: She looks as if she's about to disagree with someone, kindly.`),
    h_step: say(`* The third stair from the bottom. The varnish is worn pale on the stairs either side of it, and hardly at all on this one.
      v: Funny place for a stair to be so clean.`),
    /* dining */
    h_table: say(`* Six places. Arthur's at the head. One chair by the window has been pushed against the wall, not set.
      v: Seven chairs in the room. Six places.`),
    h_cabinet: say(`* Silver, folded linen, a box of candles for when the line goes. It goes often, by the number of candles.`),
    /* library */
    h_news: find('cutting', `* A cutting, folded into a book that nobody would choose.`),
    h_libdesk: find('ledger', `* Under the blotter, a cloth-bound diary. The first page: “A.W. — Summer 2006.”`, `v(tense): “E. showed me something.”`),
    h_books: say(`* Poetry, tide tables, county history. A whole shelf of letters in archive boxes, each labelled in small upright handwriting.
      v: That's a great many letters.`),
    h_globe: say(`* The globe has stopped with the sea facing the room.`),
    /* study */
    h_photo: find('photo', `* A photograph in a silver frame, turned a little toward the wall.`, `v: That summer.`),
    h_adesk: say(`* Arthur's desk: a magnifying glass, large-print correspondence, a small red heart spray half hidden behind the inkstand.
      v: He reads with the paper an inch from his nose. He'd rather you didn't see.`),
    h_cab: say(`* Rates, repairs, insurance. A folder marked BALCONY, empty.`),
    h_brandy: say(`* A decanter and two glasses. Only one glass has been used.`),
    /* conservatory */
    h_bench: say(`* A stone bench facing the garden door. The cushion is faded in one place, as though the same person always sat there.`),
    h_plants: say(`* Pink roses, out of season and doing badly. A tag: CLARA.`),
    /* ballroom */
    h_piano: say(`* The piano is in tune. Someone still pays for that.
      ! piano
      v: Not bad, for a room nobody uses.`),
    h_mirror: say(`* The mirror is foxed at the edges. In it the ballroom looks furnished, lit, almost busy.
      * Then it is only a woman in a dark coat, looking back.`),
    h_sheets: say(`* Dust sheets over chairs stacked for a party that was never given.`),
    /* storage */
    h_trunk: say(`* A trunk of children's costumes. A cardboard crown. A name inked inside the lid: ELEANOR, AGE 7. MINE.
      v: She underlined it twice.`),
    h_crates: say(`* Crates labelled CLARA — LETTERS. Empty. The contents went somewhere careful.`),
    h_shelf: say(`* Paint tins, lamp oil, a coil of mooring rope still stiff from the lake.`),
    /* upper floor */
    h_sconce: say(`* Fresh flowers on the hall table. Eleanor's doing.`),
    h_switch: say(`* The corridor is dim. She hunts along the wall, high and then low, until her fingers find a switch behind the curtain.
      ! click
      v: Of course. The last place anyone would look.`),
    h_rail: find('repair', null),
    h_view: say(`* The lake, flat as slate. From here you can see the pier, the three boats, the boathouse roof.
      v: It’s a long way down.`),
    h_vanity: say(`* Bottles in a perfect row. A photograph of Eleanor at about six on her father's shoulders, both of them shouting with laughter.
      v: She was a very happy child, once.`),
    h_eward: say(`* At the back of the wardrobe, under a sleeve, a pale pink scarf that has been washed so often it is nearly white.
      v: Washed that often, and still kept.`),
    h_ebed: say(`* Made with sharp corners. A bottle of sleeping pills on the pillow side, half empty.`),
    h_vbed: say(`* A narrow bed with a clean blue cover.`),
    h_vdesk: say(`* My notebook. The draft of an article, mostly crossed out.
      * “There are two kinds of missing: the ones who are looked for, and the ones everyone has agreed about.”`),
    h_vcase: say(`* A change of clothes, a recorder, a cutting from 2006 with her own notes down the margin.`),
    h_vmirror: say(`v: Tired. Presentable. It'll do.`),
    h_mtable: say(`* Margaret's reading glasses, a nurse's fob watch, and a child's drawing, very old, signed with a name Margaret does not use for anyone here.
      v: That's not mine to read.`),
    h_mbed: say(`* She hasn't unpacked. Her shoes are side by side by the bed, ready.`),
    h_jdesk: say(`* Legal pads. One page reads: “IF ASKED — had a train. Never saw her.” Underlined.
      v: He's rehearsing.`),
    h_jcase: async () => {
      if (G.state.chapter >= 3 && G.flag('arthurDead')) await S.examine.takeBurnt();
      else await play(`* A locked leather briefcase, initials J.C.`);
    },
    takeBurnt: find('burnt', `* The briefcase is unlatched now. Inside, one leaf of heavy cream paper with a clean cut edge.`, `v(tense): He went downstairs for this. That's what he's hiding.`),
    h_dtable: say(`* A letter from a wine merchant, final demand. Another from a solicitor about “expectations under your uncle's estate”.
      v: Daniel needed there to be no one else in that will.`),
    h_dtrunk: say(`* Daniel's trunk. On top, a school tie with the Whitmore crest sewn on by hand.`),
    /* closed wing */
    h_marks: say(`* Small pencil strokes on the wall, in groups of five. Someone counting days, or visits.
      * The last group stops at four.`),
    h_window: say(`* A window set into an inside wall. Behind the glass there is only brick.`),
    h_halfway: say(`* A child's drawing of this staircase, going up off the page. Two small figures holding hands on the third landing.`),
    h_hallpaint: say(`* A study for the family portrait. Four figures. The fourth has dark hair and a pink coat, her face only sketched.`),
    h_westdoor: say(`* A heavy door at the end of the west corridor. The paint around the lock is scratched; someone uses it still.`),
    h_annabed: say(`* A dress for a dinner, still in its paper. A card: “For the portrait sitting. No arguments. A.W.”
      * Victoria folds the paper back over it.`),
    h_annabook: find('notebook', `* A shelf of school notebooks, each dated. The last is half empty.`, `v: Crossed sevens. Open g.`),
    h_tracing: find('tracing', `* The drawer sticks, then gives.`, `v(tense): He kept the forgery in the room he'd made for her. He never threw it away.`),
    /* lake */
    l_blue: say(`* A rowing boat. The name on the board: THE SWAN. Nothing in it but rainwater.`),
    l_white: say(`* A small white skiff, ELEANOR painted on the stern in a child's idea of gold.
      * Its bottom is split from end to end. Nobody has ever hauled it out, or mended it.`),
    l_water: say(`* The water holds the sky so exactly that for a moment there's no telling which way is down.
      v: Very still.`),
    l_bench: say(`* A bench facing the far shore. Someone sits here often; the grass is worn to earth in front of it.`),
    h_bhtable: say(`* A workbench: tar, twine, a lamp burned dry. Beside them a pair of spectacles with very thick lenses.
      v: He came out here at night. Alone, with those eyes.`),
    h_bhhooks: say(`* Six hooks for six oars. Each has a name. The sixth label has been scraped to bare wood.`),
    /* between */
    d_chair: say(`* A dining chair, pushed back against nothing.
      * Somebody was meant to sit here.`),
    d_lamp: say(`* A desk lamp on an empty floor. It looks like the lamp from her rented room.`),
    d_clock: say(`* No hands. It still ticks.`)
  };
  S.examine.h_rail = async () => {
    await play(`* One section of the balcony rail is paler than the rest. Its screws are a different kind.
      v: Replaced.
      v: And recently enough to notice, twenty years on.`);
  };
})();
