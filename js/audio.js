'use strict';
/* All sound is synthesised with the Web Audio API: ambience beds, effects, and composed music loops. */
G.audio = (function () {
  let ac = null, master, musicBus, sfxBus, ambBus, noiseBuf, verb;
  let ambNodes = [], ambTimers = [], ambName = '', musicName = '', musicTimer = null, muted = false;
  const want = { amb: '', music: '' };

  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    musicBus = ac.createGain(); sfxBus = ac.createGain(); ambBus = ac.createGain();
    [musicBus, sfxBus, ambBus].forEach(b => b.connect(master));
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; d[i] = last; }
    // simple generated room reverb
    verb = ac.createConvolver();
    const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); }
    verb.buffer = ir;
    const wet = ac.createGain(); wet.gain.value = 0.35; verb.connect(wet); wet.connect(master);
    volumes();
    const a = want.amb, m = want.music; ambName = musicName = '';
    ambience(a); music(m);
  }

  function volumes() {
    if (!ac) return;
    musicBus.gain.value = G.settings.music * 0.55;
    sfxBus.gain.value = G.settings.sfx;
    ambBus.gain.value = G.settings.ambient;
  }

  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  function tone(freq, o = {}) {
    if (!ac) return;
    const t = ac.currentTime + (o.at || 0), os = ac.createOscillator(), g = ac.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(freq, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + (o.dec || 0.3));
    env(g, t, o.a || 0.005, o.vol || 0.2, o.dec || 0.3);
    os.connect(g); g.connect(o.bus || sfxBus); if (o.verb) g.connect(verb);
    os.start(t); os.stop(t + (o.a || 0.005) + (o.dec || 0.3) + 0.05);
  }
  function noise(o = {}) {
    if (!ac) return;
    const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.freq || 800, t); f.Q.value = o.q || 1;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.dec || 0.2));
    env(g, t, o.a || 0.004, o.vol || 0.3, o.dec || 0.2);
    s.connect(f); f.connect(g); g.connect(o.bus || sfxBus); if (o.verb) g.connect(verb);
    s.start(t, Math.random() * 1.5); s.stop(t + (o.a || 0.004) + (o.dec || 0.2) + 0.05);
  }

  const fx = {
    step(surface) {
      const r = 0.85 + Math.random() * 0.3;
      if (surface === 'grass') noise({ freq: 2400 * r, q: 0.7, vol: 0.09, dec: 0.09 });
      else if (surface === 'stone') { noise({ freq: 1500 * r, q: 2, vol: 0.12, dec: 0.05 }); tone(130 * r, { vol: 0.05, dec: 0.05 }); }
      else if (surface === 'carpet') noise({ filter: 'lowpass', freq: 420 * r, vol: 0.14, dec: 0.08 });
      else if (surface === 'water') noise({ freq: 700 * r, to: 300, q: 1.5, vol: 0.12, dec: 0.14 });
      else {
        noise({ filter: 'lowpass', freq: 700 * r, vol: 0.2, dec: 0.07 }); tone(95 * r, { vol: 0.07, dec: 0.07 });
        if (Math.random() < 0.06) fx.creak();
      }
    },
    creak() { tone(180 + Math.random() * 80, { type: 'sawtooth', to: 120, vol: 0.025, a: 0.08, dec: 0.4, verb: true }); },
    door() { noise({ filter: 'lowpass', freq: 500, vol: 0.35, dec: 0.18, verb: true }); tone(210, { type: 'sawtooth', to: 140, vol: 0.03, a: 0.05, dec: 0.3, at: 0.05 }); tone(70, { vol: 0.2, dec: 0.2, at: 0.25 }); },
    locked() { [0, 0.11].forEach(at => { noise({ freq: 1900, q: 6, vol: 0.25, dec: 0.05, at }); tone(160, { vol: 0.12, dec: 0.08, at }); }); },
    paper() { [0, 0.07, 0.13].forEach(at => noise({ filter: 'highpass', freq: 2600, vol: 0.09, dec: 0.08, a: 0.02, at })); },
    page() { noise({ filter: 'highpass', freq: 1800, to: 5000, vol: 0.12, a: 0.05, dec: 0.18 }); },
    blip(pitch) { tone(pitch, { type: 'triangle', vol: 0.035, dec: 0.035 }); },
    select() { tone(660, { type: 'triangle', vol: 0.07, dec: 0.08 }); },
    confirm() { tone(523, { type: 'triangle', vol: 0.09, dec: 0.2, verb: true }); tone(784, { type: 'triangle', vol: 0.07, dec: 0.3, at: 0.07, verb: true }); },
    discover() { [587, 740, 880].forEach((f, i) => tone(f, { vol: 0.09, dec: 0.9, at: i * 0.11, verb: true })); },
    ring() { [0, 0.5].forEach(at => { for (let i = 0; i < 8; i++) { tone(880, { vol: 0.06, dec: 0.04, at: at + i * 0.045 }); tone(1100, { vol: 0.04, dec: 0.04, at: at + i * 0.045 + 0.022 }); } }); },
    static() { noise({ freq: 2200, q: 0.4, vol: 0.09, a: 0.05, dec: 0.7 }); },
    click() { noise({ freq: 1400, q: 4, vol: 0.25, dec: 0.03 }); },
    thunder() { noise({ filter: 'lowpass', freq: 260, to: 70, vol: 0.9, a: 0.08, dec: 2.8, verb: true }); noise({ filter: 'lowpass', freq: 900, to: 150, vol: 0.3, dec: 0.7, at: 0.05 }); },
    sting() { tone(62, { type: 'sawtooth', to: 40, vol: 0.18, a: 0.02, dec: 1.6, verb: true }); tone(466, { to: 440, vol: 0.05, a: 0.3, dec: 1.4, verb: true }); tone(493, { vol: 0.04, a: 0.3, dec: 1.4, verb: true }); },
    thud() { tone(80, { to: 35, vol: 0.5, dec: 0.5, verb: true }); noise({ filter: 'lowpass', freq: 300, vol: 0.4, dec: 0.3, verb: true }); },
    crack() { [0, 0.06, 0.2].forEach(at => noise({ freq: 1100, q: 3, vol: 0.5, dec: 0.08, at, verb: true })); },
    fire() { for (let i = 0; i < 30; i++) noise({ freq: 1200 + Math.random() * 2000, q: 2, vol: 0.05 + Math.random() * 0.1, dec: 0.04, at: Math.random() * 3 }); noise({ filter: 'lowpass', freq: 500, vol: 0.25, a: 0.8, dec: 2.4 }); },
    murmur(pitch) { tone(pitch || 180, { type: 'triangle', to: (pitch || 180) * 0.86, vol: 0.022, a: 0.05, dec: 0.22, verb: true }); },
    chair() { noise({ filter: 'lowpass', freq: 380, vol: 0.22, dec: 0.22, verb: true }); tone(120, { type: 'sawtooth', to: 80, vol: 0.03, a: 0.06, dec: 0.35, at: 0.04, verb: true }); },
    heart() { tone(58, { to: 40, vol: 0.34, a: 0.02, dec: 0.22 }); tone(52, { to: 36, vol: 0.24, a: 0.02, dec: 0.26, at: 0.3 }); },
    splash() { noise({ filter: 'lowpass', freq: 1400, to: 250, vol: 0.34, a: 0.02, dec: 0.8, verb: true }); noise({ filter: 'bandpass', freq: 600, q: 2, vol: 0.14, a: 0.1, dec: 0.6, at: 0.25 }); },
    piano(n = 0) { const f = [220, 261.6, 329.6, 415.3, 440][n % 5]; tone(f, { type: 'triangle', vol: 0.12, dec: 2, verb: true }); tone(f * 2, { vol: 0.03, dec: 1.2 }); }
  };

  /* ---------- ambience beds ---------- */
  function loop(filter, freq, vol, q = 0.7, lfoRate = 0, lfoDepth = 0) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = filter; f.frequency.value = freq; f.Q.value = q;
    g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(vol, ac.currentTime + 1.5);
    s.connect(f); f.connect(g); g.connect(ambBus); s.start();
    ambNodes.push({ s, g });
    if (lfoRate) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = lfoRate; lg.gain.value = lfoDepth; l.connect(lg); lg.connect(f.frequency); l.start(); ambNodes.push({ s: l }); }
  }
  function drone(freq, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq; g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(vol, ac.currentTime + 3);
    o.connect(g); g.connect(ambBus); o.start(); ambNodes.push({ s: o, g });
  }
  function every(min, max, fn) {
    const id = ambTimers.length;
    const go = () => { ambTimers[id] = setTimeout(() => { if (ac && ac.state === 'running') fn(); go(); }, (min + Math.random() * (max - min)) * 1000); };
    ambTimers.push(null); go();
  }
  const B = () => ambBus;
  const beds = {
    forest() { loop('bandpass', 420, 0.16, 0.6, 0.09, 220); loop('highpass', 3500, 0.015, 0.5, 0.23, 900);
      every(4, 11, () => { const f = 1800 + Math.random() * 1400; [0, 0.14, 0.3].forEach((at, i) => tone(f * (1 + i * 0.07), { to: f * 0.85, vol: 0.02, dec: 0.1, at, bus: B(), verb: true })); });
      every(3, 8, () => noise({ filter: 'highpass', freq: 3000, vol: 0.05, a: 0.2, dec: 0.5, bus: B() })); },
    house() { loop('lowpass', 180, 0.2); drone(55, 0.025); every(6, 16, () => fx.creak()); every(14, 30, () => tone(110, { vol: 0.05, a: 0.4, dec: 2, bus: B(), verb: true })); },
    rainroom() { loop('highpass', 1600, 0.06); loop('lowpass', 500, 0.12); every(9, 20, () => fx.thunder()); },
    storm() { loop('highpass', 1300, 0.09); loop('bandpass', 380, 0.14, 0.7, 0.15, 180); drone(49, 0.02); every(10, 24, () => fx.thunder()); every(8, 18, () => fx.creak()); },
    lake() { loop('bandpass', 300, 0.09, 0.5, 0.07, 120); loop('lowpass', 600, 0.07, 1, 0.31, 300);
      every(2, 5, () => noise({ filter: 'bandpass', freq: 500, to: 250, q: 2, vol: 0.06, a: 0.15, dec: 0.5, bus: B() }));
      every(9, 20, () => { tone(620, { to: 700, vol: 0.035, a: 0.25, dec: 0.8, bus: B(), verb: true }); tone(560, { vol: 0.03, a: 0.2, dec: 1, at: 1, bus: B(), verb: true }); }); },
    stairs() { loop('bandpass', 240, 0.13, 1.4, 0.05, 90); drone(58, 0.04); drone(87.3, 0.018); every(5, 12, () => fx.creak()); every(12, 25, () => noise({ filter: 'lowpass', freq: 200, vol: 0.2, dec: 1, bus: B(), verb: true })); },
    dream() { loop('bandpass', 700, 0.04, 3, 0.04, 350); drone(73.4, 0.03); drone(110.5, 0.015); },
    silence() {}
  };
  function ambience(name) {
    want.amb = name;
    if (!ac || name === ambName) return;
    ambName = name;
    ambTimers.forEach(clearTimeout); ambTimers = [];
    const old = ambNodes; ambNodes = [];
    old.forEach(n => { if (n.g) n.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.3); try { n.s.stop(ac.currentTime + 1.4); } catch (e) { /* already stopped */ } });
    if (beds[name]) beds[name]();
  }

  /* ---------- composed music loops (MIDI note numbers, null = rest) ---------- */
  const _ = null;
  const tracks = {
    title:  { bpm: 63, chords: [[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,61]], lead: [74,_,_,77,_,76,74,_, 70,_,_,74,_,_,72,_, 67,_,70,_,74,_,_,_, 73,_,_,_,69,_,_,_] },
    forest: { bpm: 56, chords: [[45,52,57,60],[41,48,53,57],[43,50,55,59],[40,47,52,55]], lead: [_,_,69,_,72,_,_,_, _,_,_,69,_,65,_,_, _,_,67,_,_,71,_,_, 64,_,_,_,_,_,_,_] },
    house:  { bpm: 66, chords: [[48,55,60,63],[44,51,56,60],[41,48,53,56],[43,50,55,59]], lead: [75,_,74,_,72,_,_,_, _,_,68,_,72,_,_,_, 65,_,68,_,72,_,70,_, 71,_,_,_,_,_,_,_] },
    dinner: { bpm: 84, waltz: true, chords: [[50,57,60,65],[55,58,62,67],[45,52,55,61],[50,57,62,65]], lead: [74,_,72,69,_,_, 70,_,74,67,_,_, 73,_,76,69,_,_, 74,_,_,_,_,_] },
    lake:   { bpm: 52, chords: [[52,59,62,67],[48,55,59,64],[45,52,55,60],[47,54,57,62]], lead: [_,_,79,_,_,_,78,_, _,_,76,_,_,_,_,_, _,_,72,_,74,_,76,_, _,_,71,_,_,_,_,_] },
    stairs: { bpm: 72, chords: [[41,48,49,56],[41,47,50,56],[39,46,49,55],[40,47,50,55]], lead: [65,_,_,_,66,_,_,_, 62,_,_,_,_,_,_,_, 63,_,_,_,61,_,_,_, 59,_,_,_,_,_,_,_] },
    dream:  { bpm: 48, chords: [[49,56,61,65],[45,52,57,61],[42,49,54,58],[44,51,56,60]], lead: [77,_,_,73,_,_,80,_, 76,_,_,_,73,_,_,_, 78,_,_,73,_,_,70,_, 72,_,_,_,75,_,_,_] },
    truth:  { bpm: 44, chords: [[38,45,53,57],[38,46,53,58],[36,43,52,55],[37,45,52,57]], lead: [_,_,_,_,69,_,_,_, 70,_,_,_,_,_,_,_, _,_,67,_,_,_,64,_, _,_,_,_,_,_,_,_] },
    ending: { bpm: 58, chords: [[46,53,58,62],[53,57,60,65],[43,50,55,58],[51,55,58,63]], lead: [74,_,77,_,82,_,81,_, 77,_,_,_,72,_,_,_, 74,_,70,_,67,_,70,_, 75,_,_,74,_,_,_,_] }
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function music(name) {
    want.music = name;
    if (!ac || name === musicName) return;
    musicName = name;
    clearInterval(musicTimer); musicTimer = null;
    const tr = tracks[name];
    if (!tr) return;
    const step = 60 / tr.bpm / 2, bar = tr.waltz ? 6 : 8;
    let i = 0, next = ac.currentTime + 0.25;
    musicTimer = setInterval(() => {
      if (next < ac.currentTime) next = ac.currentTime + 0.1;
      while (next < ac.currentTime + 0.35) {
        const at = next - ac.currentTime, ch = tr.chords[Math.floor(i / bar) % tr.chords.length], pos = i % bar;
        if (pos === 0) {
          tone(hz(ch[0] - 12), { at, vol: 0.14, a: 0.1, dec: step * bar, bus: musicBus });
          ch.slice(1).forEach(n => tone(hz(n), { at, type: 'triangle', vol: 0.028, a: step * 2, dec: step * (bar - 1), bus: musicBus, verb: true }));
        }
        if (tr.waltz ? (pos === 2 || pos === 4) : (pos % 2 === 0)) {
          const n = ch[1 + ((pos / 2) % 3)];
          tone(hz(n + 12), { at, type: 'triangle', vol: 0.03, dec: step * 2.4, bus: musicBus, verb: true });
        }
        const L = tr.lead[i % tr.lead.length];
        if (L != null) { tone(hz(L), { at, vol: 0.085, dec: step * 4, bus: musicBus, verb: true }); tone(hz(L) * 2.001, { at, vol: 0.012, dec: step * 2, bus: musicBus }); }
        next += step; i++;
      }
    }, 100);
  }

  return {
    unlock, volumes, ambience, music,
    sfx(n, a) { if (ac && !muted && fx[n]) fx[n](a); },
    get state() { return { ambience: want.amb, music: want.music, ready: !!ac }; }
  };
})();
