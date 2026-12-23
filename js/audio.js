'use strict';
// เสียงทั้งหมดสังเคราะห์ด้วย WebAudio ไม่มีไฟล์เสียง จึงไม่มีเรื่องลิขสิทธิ์และเล่นออฟไลน์ได้
{
  let ac, out, sfx, mus, noise, drive, chargeNode = null, timer = null, step = 0, nextT = 0, song = null, heat = 0;
  const A = K.audio = {};

  A.unlock = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(ac.destination);
      sfx = ac.createGain(); sfx.connect(out);
      mus = ac.createGain(); mus.connect(out);
      drive = ac.createWaveShaper();
      const c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 3.2); }
      drive.curve = c; drive.connect(sfx);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      A.apply();
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  };
  A.apply = () => { if (!ac) return; sfx.gain.value = K.save.set.sfx ? .9 : 0; mus.gain.value = K.save.set.mus ? .34 : 0; };
  A.suspend = () => { A.charge(false); if (ac && ac.state === 'running') ac.suspend().catch(() => {}); };
  A.resume = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); };

  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tone = (type, f0, f1, v, d, t = ac.currentTime, to = sfx, a = .002) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d);
    env(g, t, v, a, d); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + .02);
  };
  const hiss = (ft, f0, f1, q, v, d, t = ac.currentTime, to = sfx, a = .002) => {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true;
    b.type = ft; b.Q.value = q; b.frequency.setValueAtTime(f0, t); if (f1 !== f0) b.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    env(g, t, v, a, d); s.connect(b).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + a + d + .02);
  };
  const S = {
    punch(p = 1) { tone('sine', 190, 55, .8, .11, undefined, drive); hiss('bandpass', 1900, 900, 1, .55 * p, .05); hiss('lowpass', 700, 200, 1, .6, .08); },
    kick(p = 1) { tone('sine', 140, 36, 1, .2, undefined, drive); hiss('bandpass', 1200, 400, .8, .7 * p, .08); hiss('lowpass', 420, 90, 1, .8, .16); },
    heavy() { tone('sine', 120, 28, 1, .34, undefined, drive); tone('square', 90, 30, .25, .14, undefined, drive); hiss('bandpass', 2400, 500, .7, .8, .1); hiss('lowpass', 500, 60, 1, .9, .3); },
    whoosh(p = 1) { hiss('bandpass', 500 * p, 2100 * p, 1.4, .24, .12, undefined, sfx, .03); },
    block() { for (const f of [870, 1330, 2090, 2960]) tone('square', f, f * .97, .055, .13); hiss('highpass', 2600, 2600, 1, .22, .04); tone('sine', 220, 90, .4, .07); },
    crack() { for (const f of [520, 790, 1240]) tone('sawtooth', f, f * .4, .12, .3); hiss('highpass', 1800, 900, 1, .5, .3); },
    jump() { hiss('bandpass', 300, 900, 1, .16, .13, undefined, sfx, .02); },
    land() { tone('sine', 90, 40, .4, .09); hiss('lowpass', 500, 120, 1, .25, .1); },
    fall() { tone('sine', 85, 28, .9, .26, undefined, drive); hiss('lowpass', 600, 80, 1, .6, .25); },
    fire() { hiss('lowpass', 300, 2600, 2, .5, .4, undefined, sfx, .05); tone('sawtooth', 70, 190, .22, .35, undefined, drive, .04); },
    ice() { for (let i = 0; i < 6; i++) tone('triangle', K.rnd(1800, 4600), K.rnd(1200, 2000), .1, .22, ac.currentTime + i * .024); hiss('highpass', 3200, 5200, 1, .3, .25); },
    quake() { tone('sine', 75, 22, 1, .7, undefined, drive); hiss('lowpass', 360, 50, 1, 1, .65); },
    ready() { [392, 587, 784].forEach((f, i) => tone('sawtooth', f, f, .1, .3, ac.currentTime + i * .06, drive)); },
    ult() { const t = ac.currentTime; hiss('bandpass', 200, 5200, 2, .5, .62, t, sfx, .25); tone('sawtooth', 48, 300, .28, .6, t, drive, .2); tone('sine', 110, 24, 1, 1, t + .72, drive); hiss('lowpass', 900, 60, 1, .8, .8, t + .72); },
    gong() { const t = ac.currentTime; [98, 147.6, 203, 271, 366, 522].forEach((f, i) => tone('sine', f * 1.01, f, .3 / (1 + i * .5), 2.6 - i * .3, t)); hiss('bandpass', 900, 300, .8, .22, .5); },
    fight() { S.gong(); tone('sawtooth', 65, 40, .3, .5, undefined, drive); },
    ko() { tone('sine', 100, 20, 1, 1.3, undefined, drive); hiss('lowpass', 1500, 60, 1, .9, 1); S.gong(); },
    ui() { tone('triangle', 520, 240, .25, .07); hiss('bandpass', 1500, 900, 2, .16, .03); },
    buy() { tone('square', 180, 90, .2, .09, undefined, drive); [660, 990].forEach((f, i) => tone('triangle', f, f, .22, .25, ac.currentTime + .07 + i * .07)); },
    no() { tone('square', 130, 85, .14, .16); },
    win() { [196, 233, 294, 392].forEach((f, i) => { tone('sawtooth', f, f, .13, .5, ac.currentTime + i * .13, drive); tone('sine', 70, 34, .7, .2, ac.currentTime + i * .13); }); },
    lose() { [220, 207, 175, 131].forEach((f, i) => tone('sawtooth', f, f * .97, .12, .55, ac.currentTime + i * .2, drive)); },
    // เสียงร้องออกแรง: ฟันเลื่อยผ่าน formant
    kiai(pitch = 150, p = 1) {
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(pitch * 1.25, t); o.frequency.exponentialRampToValueAtTime(pitch * .75, t + .2 * p);
      env(g, t, .55, .015, .19 * p);
      for (const [f, v] of [[720, 1], [1180, .6], [2600, .22]]) { const b = ac.createBiquadFilter(), h = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f * (pitch > 200 ? 1.18 : 1); b.Q.value = 7; h.gain.value = v; o.connect(b).connect(h).connect(g); }
      g.connect(sfx); o.start(t); o.stop(t + .25 * p + .05); hiss('bandpass', 1500, 900, 1, .1, .12 * p);
    }
  };
  A.play = (n, ...a) => { if (!ac || ac.state !== 'running' || !K.save.set.sfx) return; try { S[n](...a); } catch (e) {} };
  A.charge = on => {
    if (!ac || (on && ac.state !== 'running')) return;
    if (on && !chargeNode) {
      const t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o2.type = 'square'; b.type = 'lowpass'; b.Q.value = 7;
      o.frequency.setValueAtTime(55, t); o.frequency.linearRampToValueAtTime(175, t + 3.5); o2.frequency.setValueAtTime(27, t); o2.frequency.linearRampToValueAtTime(88, t + 3.5);
      b.frequency.setValueAtTime(180, t); b.frequency.exponentialRampToValueAtTime(2400, t + 3.5);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .12);
      o.connect(b); o2.connect(b); b.connect(g).connect(sfx); o.start(); o2.start(); chargeNode = { o, o2, g };
    } else if (!on && chargeNode) {
      const n = chargeNode, t = ac.currentTime; chargeNode = null;
      n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .03); n.o.stop(t + .2); n.o2.stop(t + .2);
    }
  };

  // ---------- ดนตรี: กลองศึก + เบสแตก ----------
  const SONGS = {
    menu:   { bpm: 92,  root: 36.71, sc: [0, 1, 5, 7, 8], bass: '0...0..1..0.3.1.', kick: 'x.....x.x.......', sn: '....x.......x..x', lead: '4.......3.......', w: 'triangle' },
    wall:   { bpm: 138, root: 41.2,  sc: [0, 3, 5, 7, 10], bass: '0.00.0.20.00.312', kick: 'x..x..x.x..x..x.', sn: '....x..x....x.xx', lead: '4.3.2...3.4.5...', w: 'triangle' },
    jungle: { bpm: 146, root: 38.89, sc: [0, 1, 4, 5, 7, 8], bass: '0..0..0.0..0.21.', kick: 'x.xx..x.x.xx..x.', sn: '..x..x....x..x.x', lead: '5..4..3.5..6..4.', w: 'square' },
    cave:   { bpm: 126, root: 34.65, sc: [0, 2, 3, 7, 8], bass: '0...0.0.1...0.3.', kick: 'x...x.x.x...x...', sn: '....x.......x...', lead: '4...6...5...3...', w: 'sine' },
    town:   { bpm: 142, root: 36.71, sc: [0, 2, 3, 5, 7, 8], bass: '0.0.3.0.0.0.5.4.', kick: 'x...x...x...x.x.', sn: '....x..x....x..x', lead: '4.5.6.4.3.4.2...', w: 'triangle' },
    final:  { bpm: 156, root: 32.7,  sc: [0, 1, 4, 5, 7, 8], bass: '00.00.1000.00.41', kick: 'xx.xx.x.xx.xx.x.', sn: '....x.x.....x.xx', lead: '7...6...5...6.4.', w: 'sawtooth' }
  };
  const hz = (s, d, oct) => s.root * Math.pow(2, oct + Math.floor(d / s.sc.length) + s.sc[d % s.sc.length] / 12);
  let mdrive;
  const tick = () => {
    if (!ac || ac.state !== 'running' || !song || !K.save.set.mus) { if (ac) nextT = ac.currentTime + .05; return; }
    if (nextT < ac.currentTime - .2) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .16) {
      const s = song, i = step % 16, bar = Math.floor(step / 16) % 8, d = 60 / s.bpm / 4, t = nextT;
      if (!mdrive) { mdrive = ac.createWaveShaper(); mdrive.curve = drive.curve; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; mdrive.connect(lp).connect(mus); }
      if (s.kick[i] === 'x') { tone('sine', 130, 38, 1, .22, t, mus); hiss('lowpass', 900, 100, 1, .35, .05, t, mus); }
      if (s.sn[i] === 'x') { hiss('bandpass', 1700, 1100, .7, .55, .12, t, mus); tone('triangle', 230, 120, .5, .1, t, mus); }
      if (heat && i % 2 === 0) hiss('highpass', 7000, 7000, 1, .16, .035, t, mus);
      const b = s.bass[i]; if (b !== '.') { const f = hz(s, +b + (bar === 7 ? 1 : 0), 1); tone('sawtooth', f, f, .34, d * 1.5, t, mdrive); tone('sawtooth', f * 1.008, f * 1.008, .22, d * 1.4, t, mdrive); }
      const l = s.lead[i]; if (l !== '.' && (bar >= 2 && bar !== 5)) { const f = hz(s, +l, 3 + (bar > 5 ? 1 : 0)); tone(s.w, f, f, .2, d * 3.2, t, mus, .008); tone(s.w, f * 2.003, f * 2.003, .06, d * 2, t, mus); }
      step++; nextT += d;
    }
  };
  A.music = n => { const s = n ? SONGS[n] : null; if (s === song) return; song = s; step = 0; heat = 0; if (ac) nextT = ac.currentTime + .08; if (!timer) timer = setInterval(tick, 45); };
  A.heat = v => { heat = v; };
  A.state = () => ac ? ac.state : 'none';
}
