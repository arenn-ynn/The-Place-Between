'use strict';
/* Everything the journal can hold: evidence, statements, profiles, contradictions, timeline. */
(function () {
  const f = k => () => G.flag(k);
  const has = id => G.state.evidence.includes(id);
  const said = id => G.state.statements.includes(id);
  const E = (type, title, where, body, note, extra) => Object.assign({ type, title, where, body, note }, extra || {});

  const evidence = {
    article: E('Newspaper', 'Gazette front page, 2006', 'Victoria’s desk', [
      'BELLHAVEN GAZETTE — Tuesday 17 October 2006.',
      'LOCAL GIRL MISSING. Anna Whitmore, 19, has not been seen since Saturday 14 October.',
      'Police have searched Blackpine House, the woods and the shore of the lake. Mr Arthur Whitmore told this newspaper she had not visited the house that evening.',
      'The inquiry remains open.'], 'Saturday the 14th. Mr Whitmore is very definite about where she was not.'),
    letterInvite: E('Note', 'Arthur’s telephone call', 'Victoria’s notebook, 8 October 2026', [
      'A. Whitmore rang, a little after nine. Five weeks after telling me not to ring again.', '“Something has happened.” Would not say what.', 'Blackpine House, the thirteenth. Others who knew her will be there. He wants a witness who is “not one of us”.', 'Write what I find. His words.'],
      'He wants a witness. Not “one of us”.'),
    poster: E('Environment', 'Missing notice', 'Bellhaven Woods', ['MISSING. Anna, 19. Dark hair. Last seen wearing a pale pink coat. Please contact Bellhaven police.', 'The paper has been replaced many times. The newest copy is not old at all.'], 'Somebody has kept putting this up for twenty years.'),
    initials: E('Environment', 'Carving in the shelter', 'Bellhaven Woods', ['Cut into the bench: “E.W.” and beside it “A.” Between them, a plus sign that someone has tried very hard to scratch out.'], 'Two friends, once.'),
    ribbon: E('Environment', 'Faded ribbon', 'Bellhaven Woods', ['A strip of pink ribbon, tied to a root below a stump. Weather has turned it nearly white.'], 'Tied, not dropped.'),
    trunk: E('Environment', 'Names on a fallen pine', 'Bellhaven Woods', ['“CLARA’S WALK — planted by A. Whitmore.” A small brass plate, green with age.'], 'Clara was Arthur’s wife. Eleanor’s mother.'),
    register: E('Record', 'Guest register', 'Entrance Hall', [
      'October 2006. Visitors signed in with date and hour.', '12 Oct — J. Carter. 13 Oct — M. Ellis, D. Whitmore.', 'The page for Saturday the fourteenth has been cut out close to the binding.', 'On the page beneath, pressed through by a hard pen: “…na — 8 o’clock”.'],
      'Someone removed the night of the 14th. The pen remembered it anyway.'),
    portrait: E('Photograph', 'The family portrait', 'Entrance Hall', ['Arthur, his wife Clara in blue, and their daughter Eleanor at about twenty.', 'A brass plate: “For Clara, who is still the best of us.”', 'To Arthur’s left there is a wide, empty stretch of canvas where the background has been painted over, more thickly than elsewhere.'], 'Somebody was to stand there. Or did.'),
    photo: E('Photograph', 'Summer photograph', 'Arthur’s study', ['Five young people and Arthur on the pier. Summer 2006.', 'Eleanor, James, Margaret, Daniel, and a girl in a pink coat who is laughing and looking away from the camera.', 'Arthur is looking at the girl. Eleanor is looking at Arthur.'], 'All five of them, together, two months before.'),
    cutting: E('Newspaper', 'Follow-up cutting, November 2006', 'Library', ['“SEARCH SCALED BACK.”', 'Miss Eleanor Whitmore said: “Anna wasn’t family, whatever people think. Father was kind to her. That is all.”', 'Police note that “Whitmore” was the name given to reporters by Mr Arthur Whitmore himself.'], 'He gave her his name. His daughter took it back in print.'),
    ledger: E('Record', 'Visitors’ book, 2006', 'Library writing desk', ['Arthur’s own diary of the summer.', '“2 Aug. A. catalogued Clara’s letters. She is careful with them in a way E. never cared to be.”', '“30 Sep. E. says I favour the girl. Of course I do not.”', '“11 Oct. E. showed me something. I do not want to believe it.”'], 'Three days before. Eleanor showed him something.'),
    claranote: E('Note', 'Arthur’s unfinished note', 'Arthur’s desk, 14 October 2026', ['Written the night he died, in a large, careful hand.', '~Clara keeps what I could not burn. If you are what I hope you are, then you should have it. It opens with the night I said you never came.'], 'Written the night of the dinner. Meant for whoever telephoned him?'),
    burnt: E('Environment', 'The missing register page', 'James’s room', ['A torn page in James Carter’s briefcase: Saturday 14 October 2006.', '“Anna — 8 o’clock.” in a round, young hand. Below, in Arthur’s: “Family supper.”'], 'James took it in the night. Taking paper is not the same as killing.'),
    statement: E('Document', 'The signed agreement', 'Tin box in the boat CLARA', ['~We agree that Anna did not come to the house on the night of the fourteenth.', '~We were at supper until midnight. We did not quarrel. None of us will say otherwise, now or later, to anyone.', '~Arthur Whitmore. Eleanor Whitmore. James Carter. Margaret Ellis. Daniel Whitmore.'], 'Five signatures under one lie. Each of them needed it.'),
    jamesnote: E('Letter', 'Torn note, signed “E.”', 'Archive', ['~[name torn off] — She knows about the reference. She has the copy. She means to send it to your firm on Monday. I am only telling you because I care. Come Saturday. — E.'], 'Somebody’s whole future in one paragraph. “She has the copy.” Did she?'),
    dannote: E('Letter', 'Letter never posted', 'Archive', ['~Father, you were right to worry. Eleanor says the girl has been to Uncle’s solicitor twice and asked about the will. He is being worked on. I will not let our name be picked clean. — [blotted]'], 'The writer believed they were defending a family. Their only source was Eleanor.'),
    margletter: E('Letter', 'Unsent note in pencil', 'Piano stool, ballroom', ['~Anna, Eleanor says you mean to tell them about my little girl. I told you that because I thought you were the one person who would keep it. Please. I will do anything. Don’t make me come on Saturday and ask you in front of them. — [torn]'], 'Never sent. Did the writer come on Saturday instead?'),
    tracing: E('Document', 'Tracing paper and a draft', 'Desk in the kept room', ['A “draft” to the Gazette, offering the Whitmore private papers for money, signed “Anna”.', 'Beneath it, a sheet of tracing paper covered in single words lifted from real notes. The same words, in the same order, pressed over and over until the hand was smooth.', 'The tracing paper is Eleanor’s stationery.'], 'Somebody was meant to see this.'),
    fourlies: E('Reconstruction', 'The four lies', 'Archive table', [
      'Paper I, Margaret Ellis: told that Anna meant to reveal her daughter. She came to plead.',
      'Paper II, Daniel Whitmore: told that Anna was working her way into the will. He came to defend the name.',
      'Paper III, Arthur Whitmore: shown a forged offer of Clara’s papers, on 11 October. He said nothing until supper.',
      'Paper IV, James Carter: told that Anna held proof of his forged reference. He came to stop her.',
      'Early October: Eleanor speaks to James, Daniel and Margaret one at a time. 11 October: she shows Arthur the forgery. 14 October, 8 pm: all of them are waiting when Anna arrives.'],
      'Four different reasons to be angry at one person, and one author.'),
    notebook: E('Document', 'Anna’s notebook', 'The kept room', ['Catalogue of Clara Whitmore’s letters, in Anna’s hand.', 'Small, upright writing. Every seven crossed with a short bar. The letter “g” left open.', 'Last entry: “14th. A. wants to talk at supper. I think he is going to ask me about the portrait.”'], 'She thought she was going to be asked to stand beside him.'),
    repair: E('Record', 'Unpaid repair estimate', 'Archive box', ['“Top rail, west stair: rotten through at both posts. Do not lean. Same fault as the balcony rail replaced November 2006.”', 'Across it, Arthur’s writing: “Later.”'], 'A balcony rail, replaced a month after she vanished.')
  };

  const whole = { jamesnote: 'Note to James Carter', dannote: 'Daniel’s letter home', margletter: 'Margaret’s unsent note', tracing: 'The forgery Arthur was shown' };
  for (const id in whole) { const torn = evidence[id].title; Object.defineProperty(evidence[id], 'title', { enumerable: true, get: () => G.flag('reconstructed') ? whole[id] : torn }); }

  const statements = {
    r_anna: { who: 'arthur', text: 'She catalogued my wife’s letters. She was a guest of this house. That summer ended and she left it.' },
    r_night: { who: 'arthur', text: 'The fourteenth was a family supper. She was not expected.' },
    r_call: { who: 'arthur', text: 'In September I told you to leave it. Something has happened since. You will hear it at dinner.' },
    e_anna: { who: 'eleanor', text: 'Anna was lovely to everyone who could do something for her.' },
    e_night: { who: 'eleanor', text: 'She didn’t come that night. We waited supper a little, that’s all.' },
    e_today: { who: 'eleanor', text: 'I took my pills at eleven and heard nothing until Margaret knocked.' },
    j_anna: { who: 'james', text: 'I barely knew her. She was Eleanor’s friend, then she wasn’t.' },
    j_night: { who: 'james', text: 'I left before supper on the fourteenth. Had a train.' },
    j_today: { who: 'james', text: 'I was in my room all night. Didn’t move.' },
    m_anna: { who: 'margaret', text: 'She listened. People told her things because she never looked pleased to hear them.' },
    m_night: { who: 'margaret', text: 'I don’t remember the end of that week very clearly. I’ve worked at not remembering it.' },
    m_today: { who: 'margaret', text: 'Around one I heard the third stair. Someone who knows this house steps over it. Someone did not.' },
    d_anna: { who: 'daniel', text: 'She was getting her feet under the table. Uncle couldn’t see it. Somebody had to.' },
    d_night: { who: 'daniel', text: 'We were at supper until midnight. No quarrel. Nothing.' },
    d_today: { who: 'daniel', text: 'I drank in the library until half past twelve. I saw Carter on the stairs in his socks.' }
  };

  const characters = {
    victoria: { when: () => true, get links() { return G.flag('revealed') ? 'Eleanor’s friend, the summer of 2006. She telephoned Arthur twice: once as a journalist, once as herself.' : 'No connection to the family. Invited by Arthur as an independent witness.'; }, profile: () => G.flag('revealed') ? 'Anna. She was here the night of 14 October 2006.' : 'Independent journalist. Telephoned Arthur Whitmore in September about the Anna case. He told her to leave it, then asked her to the house.' },
    arthur: { when: () => G.flag('met_arthur'), links: 'Father of Eleanor. Widower of Clara. Uncle of Daniel. Treated Anna almost as a second daughter.', profile: () => G.flag('arthurDead') ? 'Owner of Blackpine House. Found dead in his study on 14 October 2026.' : 'Owner of Blackpine House. Seventy-six. His eyes are failing and he pretends otherwise.' },
    eleanor: { when: () => G.flag('met_eleanor'), links: 'Arthur’s daughter. Was Anna’s closest friend before the summer of 2006.', profile: () => G.flag('reconstructed') ? 'Forty-two. She told James, Margaret, Daniel and her father four different lies about Anna.' : 'Forty-two. Runs the house now. A perfect hostess, right up to one particular name.' },
    james: { when: () => G.flag('met_james'), links: 'Old friend of Eleanor’s from university. Barrister.', profile: () => 'Forty-three. Answers questions as though billing for them.' },
    margaret: { when: () => G.flag('met_margaret'), links: 'Eleanor’s school friend. Grew fond of Anna that summer. A nurse.', profile: () => 'Forty-two. Watches faces. Says less than she notices.' },
    daniel: { when: () => G.flag('met_daniel'), links: 'Arthur’s nephew. Cousin to Eleanor.', profile: () => 'Forty-four. Sells the family name by the glass and defends it by the bottle.' }
  };

  const X = (who, when, text) => ({ who, when, text });
  const inconsistencies = [
    X('arthur', () => said('r_night') && has('register'), 'Says she was not expected. The register shows someone signing in at 8 o’clock — and that page was cut out.'),
    X('arthur', () => said('r_anna') && has('ledger'), '“A guest of this house.” His own diary says he favoured her over his daughter.'),
    X('eleanor', () => said('e_night') && has('statement'), 'Her account matches the signed agreement almost word for word.'),
    X('eleanor', () => said('e_anna') && has('initials'), 'Speaks of Anna as a climber. Somebody carved “E + A” in the woods.'),
    X('james', () => said('j_night') && has('statement'), 'Says he left before supper. He signed that they were all at supper until midnight.'),
    X('james', () => said('j_today') && (has('burnt') || said('d_today') || said('m_today')), 'Says he never left his room. He was on the stairs, and the missing page was in his case.'),
    X('james', () => said('j_anna') && has('photo'), '“Barely knew her.” He is standing beside her on the pier.'),
    X('margaret', () => said('m_night') && G.flag('reconstructed'), 'Remembers more than she allows: she came on Saturday to beg Anna to keep a secret.'),
    X('daniel', () => said('d_night') && has('statement'), '“No quarrel.” The agreement was written to say exactly that.'),
    X('daniel', () => said('d_anna') && has('tracing'), 'His whole case against her rests on things Eleanor said.')
  ];

  const T = (when, date, text) => [when, date, text];
  const timeline2006 = [
    T(() => has('photo'), 'Summer', 'Anna spends the summer at Blackpine House among Eleanor’s friends.'),
    T(() => has('ledger'), '2 August', 'Anna catalogues Clara Whitmore’s letters. Arthur comes to rely on her.'),
    T(() => has('ledger'), '30 September', 'Eleanor tells her father he favours the girl.'),
    T(() => has('jamesnote') || has('dannote') || has('margletter'), 'Early October', 'Eleanor speaks to James, Daniel and Margaret separately.'),
    T(() => has('ledger'), '11 October', () => has('tracing') ? 'Eleanor shows Arthur a forged letter in Anna’s hand.' : 'Eleanor shows Arthur “something” he does not want to believe.'),
    T(() => has('register'), '14 October, 8 pm', 'Someone signs the register. The page is later cut out.'),
    T(() => has('statement'), '14 October, night', () => G.flag('reconstructed') ? 'The five confront Anna on the upper balcony.' : 'Something happens that five people agree never to mention.'),
    T(() => has('article'), '17 October', 'The Gazette reports Anna missing.'),
    T(() => has('repair'), 'November', 'The balcony rail is replaced.')
  ];
  const timeline2026 = [
    T(() => true, '2 September', 'Victoria telephones Arthur about the Anna case. He tells her to leave it alone.'),
    T(() => G.flag('dinnerDone'), '7 October', () => G.flag('revealed') ? 'Victoria telephones Arthur again, as Anna.' : 'A woman telephones Arthur and says she is Anna.'),
    T(() => has('letterInvite'), '8 October', 'Arthur telephones Victoria and asks her to the house.'),
    T(() => G.flag('metAll'), '13 October, dusk', 'Victoria arrives. A storm brings down a pine across the only road.'),
    T(() => G.flag('dinnerDone'), '13 October, dinner', 'Arthur tells the table that a caller said she was Anna, and sends everyone to their rooms.'),
    T(() => G.flag('arthurDead'), '14 October', () => G.flag('revealed') ? 'After midnight Anna tells Arthur who she is. His heart stops.' : 'Arthur is found dead in his study. Twenty years to the day.'),
    T(() => has('claranote'), '14 October', 'Arthur’s last note points to the lake.'),
    T(() => G.flag('reconstructed'), '14 October, evening', 'The four lies are laid side by side.'),
    T(() => G.flag('jamesDead'), '14 October, night', 'James falls from the top of the west stair.'),
    T(() => G.flag('fireDead'), '14 October, night', 'Daniel and Margaret are lost in the archive fire.'),
    T(() => G.flag('revealed'), '15 October', 'Victoria says who she is.'),
    T(() => G.flag('eleanorDead'), '15 October, dawn', 'On the pier, Eleanor winds the strap of Anna’s bag round her wrist and throws it. It takes her with it.')
  ];
  G.journalData = { evidence, statements, characters, inconsistencies, timeline2006, timeline2026 };
})();
