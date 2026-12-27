'use strict';
/* The archive table: four papers, four people. Pick a paper, decide whose it is, then what that
   person had been told. Progress is kept in the save, so nothing ever has to be solved twice. */
(function () {
  const PEOPLE = [
    { id: 'james', name: 'James Carter', who: 'Barrister. Then, a law placement.', concern: 'a career in the law' },
    { id: 'margaret', name: 'Margaret Ellis', who: 'Nurse. Then, a student.', concern: 'a child' },
    { id: 'daniel', name: 'Daniel Whitmore', who: 'Arthur’s nephew.', concern: 'the family’s name and money' },
    { id: 'arthur', name: 'Arthur Whitmore', who: 'Widower of Clara.', concern: 'his wife’s papers' }
  ];
  const PAPERS = [
    { id: 'margletter', num: 'I', owner: 'margaret', kind: 'Pencil on lined paper', from: 'Signature torn off', to: '“Anna”', where: 'Piano stool, ballroom', clue: 'Look at what the writer is begging Anna not to tell.' },
    { id: 'dannote', num: 'II', owner: 'daniel', kind: 'Blue ink, never posted', from: 'Signature blotted', to: '“Father”', where: 'Household accounts, archive', clue: 'Look at what the writer says must not be picked clean.' },
    { id: 'tracing', num: 'III', owner: 'arthur', kind: 'Draft and tracing paper', from: 'Signed “Anna”', to: 'The Gazette', where: 'Desk, the kept room', clue: 'Ask who would be hurt most if this had been sent. The visitors’ book may help.' },
    { id: 'jamesnote', num: 'IV', owner: 'james', kind: 'Folded note, black ink', from: 'Signed “E.”', to: 'Name torn off', where: 'Bundle of letters, archive', clue: 'Look at where the writer says the copy will be sent.' }
  ];
  const LIES = {
    james: 'Anna has a copy of a forged reference, and means to send it to the firm.',
    margaret: 'Anna means to tell them all about the daughter given up.',
    daniel: 'Anna is working on Arthur to get into the will.',
    arthur: 'Anna means to sell Clara’s private papers to a newspaper.'
  };
  const DECOYS = ['Anna has been taking Clara’s jewellery.', 'Anna has been laughing at them behind their backs.'];
  const LIE_LIST = [LIES.daniel, DECOYS[0], LIES.james, LIES.arthur, DECOYS[1], LIES.margaret];
  const text = id => G.journalData.evidence[id].body.map(t => t.replace(/^~/, ''));
  const done = p => G.flag('solved_' + p.id);
  G.puzzleData = { PEOPLE, PAPERS, LIES };

  G.ui.board = function () {
    const E = G.ui.el, esc = G.ui.esc;
    return new Promise(finish => {
      const L = G.ui.layer('table');
      const box = E('div', 'desk');
      L.node.appendChild(box);
      let paper = null, person = null, note = '', good = false, nav = null;
      const leave = ok => { L.close(); finish(ok); };
      const count = () => PAPERS.filter(done).length;
      const button = (cls, html, data, fn) => { const b = E('button', cls, html); for (const k in data) b.dataset[k] = data[k]; b.onclick = fn; return b; };
      const face = who => { const cv = G.canvas(48, 56); cv.getContext('2d').drawImage(G.portrait(who), 0, 0); return cv; };

      function paint(focus) {
        box.innerHTML = '';
        if (count() === 4) return summary();
        box.appendChild(E('div', 'head', '<h2>Four papers, four people</h2><em>' + count() + ' of 4 connected</em>'));
        const row = E('div', 'papers');
        for (const p of PAPERS) {
          const owner = PEOPLE.find(q => q.id === p.owner);
          const card = button('card' + (done(p) ? ' solved' : '') + (paper === p ? ' on' : ''),
            '<b>Paper ' + p.num + '</b><span>' + esc(p.kind) + '</span><span><i>From</i> ' + esc(p.from.replace(/^Signed /, '')) + '</span><span><i>To</i> ' + esc(p.to) + '</span>' + (done(p) ? '<u>✓ ' + esc(owner.name.split(' ')[0]) + '</u>' : ''),
            { paper: p.id }, () => { paper = p; person = null; note = ''; G.audio.sfx('paper'); paint('person'); });
          row.appendChild(card);
        }
        box.appendChild(row);
        const mid = E('div', 'work'), left = E('div', 'leaf'), right = E('div', 'pick');
        if (!paper) {
          left.appendChild(E('p', 'hintline', 'Each paper was part of what one person was told in October 2006. Names have been torn or blotted, but what is written still says whose it is.'));
          right.appendChild(E('h3', '', 'Choose a paper'));
        } else {
          left.appendChild(E('div', 'meta', 'Paper ' + paper.num + ' · found: ' + esc(paper.where) + ' · October 2006'));
          for (const t of text(paper.id)) left.appendChild(E('p', '', esc(t)));
          if (done(paper)) {
            const owner = PEOPLE.find(q => q.id === paper.owner);
            right.appendChild(E('h3', '', 'Connected'));
            right.appendChild(E('p', 'linked', '<b>' + esc(owner.name) + '</b><br>was told: ' + esc(LIES[owner.id])));
          } else if (!person) {
            right.appendChild(E('h3', '', '1. Whose paper is this?'));
            const grid = E('div', 'people');
            for (const q of PEOPLE) {
              if (PAPERS.some(p => done(p) && p.owner === q.id)) continue;
              const b = button('person', '<b>' + esc(q.name) + '</b><span>' + esc(q.who) + '</span>', { person: q.id }, () => {
                if (q.id !== paper.owner) { G.audio.sfx('locked'); good = false; note = 'Nothing in Paper ' + paper.num + ' is about ' + q.concern + '. ' + paper.clue; return paint('person'); }
                person = q; good = true; note = 'That fits. Paper ' + paper.num + ' belongs with ' + q.name + '.'; G.audio.sfx('confirm'); paint('lie');
              });
              b.prepend(face(q.id));
              grid.appendChild(b);
            }
            right.appendChild(grid);
          } else {
            right.appendChild(E('h3', '', '2. What had Eleanor told ' + esc(person.name.split(' ')[0]) + '?'));
            LIE_LIST.forEach((t, i) => {
              if (PAPERS.some(p => done(p) && LIES[p.owner] === t)) return;
              right.appendChild(button('lie', esc(t), { lie: i }, () => {
                if (t !== LIES[person.id]) { G.audio.sfx('locked'); good = false; note = 'That is not the fear in this paper. Read what it says she is about to do.'; return paint('lie'); }
                G.set('solved_' + paper.id); G.audio.sfx('discover'); good = true; note = 'Connected: Paper ' + paper.num + ', ' + person.name + '.'; person = null; paint('paper');
              }));
            });
          }
        }
        mid.append(left, right);
        box.appendChild(mid);
        const foot = E('div', 'foot');
        foot.appendChild(E('p', good ? 'msg good' : 'msg', esc(note || (paper ? 'Read the paper, then choose.' : 'Start with any paper.'))));
        foot.appendChild(button('leave', 'Step back  (Esc)', {}, () => leave(false)));
        box.appendChild(foot);
        refocus(focus);
      }

      function summary() {
        box.appendChild(E('div', 'head', '<h2>What Eleanor did</h2><em>All four connected</em>'));
        const list = E('div', 'chain');
        for (const q of PEOPLE) {
          const p = PAPERS.find(p => p.owner === q.id);
          const item = E('div', 'link', '<div><b>' + esc(q.name) + ' — Paper ' + p.num + '</b><span>' + esc(LIES[q.id]) + '</span></div>');
          item.prepend(face(q.id));
          list.appendChild(item);
        }
        box.appendChild(list);
        box.appendChild(E('p', 'when', 'Early October: three lies, told one person at a time. 11 October: the forged draft, shown to Arthur. 14 October, eight o’clock: all of them in one place.'));
        box.appendChild(button('leave go', 'Gather the papers', { done: 1 }, () => leave(true)));
        refocus('done');
      }

      function refocus(kind) {
        if (!nav) return;
        const all = Array.from(box.querySelectorAll('button'));
        const i = all.findIndex(b => kind === 'paper' ? b.dataset.paper && !b.classList.contains('solved') : kind === 'person' ? b.dataset.person : kind === 'lie' ? b.dataset.lie != null : b.dataset.done);
        nav.to(Math.max(0, i));
      }

      nav = G.ui.menuKeys(L, box, () => { if (person) { person = null; note = ''; paint('person'); } else leave(false); });
      const inner = L.key;
      L.key = k => inner(k === 'left' ? 'up' : k === 'right' ? 'down' : k);
      paint('paper');
    });
  };
})();
