'use strict';
// เสียงทั้งหมดสังเคราะห์ด้วย WebAudio ไม่มีไฟล์เสียง จึงไม่มีเรื่องลิขสิทธิ์และเล่นออฟไลน์ได้
// หลักคิด: เสียงใส ไม่ผ่าน distortion ความหนักมาจากเนื้อเสียงย่านกลาง (300-1500Hz) ที่ลำโพงมือถือออกได้ ซ้อนกับเสียงทุ้มและเสียงก้อง
{
  let ac, sfx, mus, duck, body, vox, str, room, noise, chargeNode = null, timer = null, step = 0, nextT = 0, song = null, heat = 0;
  const A = K.audio = {}, R = K.rnd;
  // กันยอดเสียงเกิน: เส้นตรงถึง 0.8 แล้วค่อยโค้ง ระดับปกติจึงไม่ถูกแตะ
  const safety = () => { const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, m = Math.abs(x); c[i] = m < .8 ? x : Math.sign(x) * (.8 + .17 * Math.tanh((m - .8) / .3)); } const w = ac.createWaveShaper(); w.curve = c; return w; };
  const filt = (type, f, q = .7, g = 0) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const chain = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[0]; };

  const init = ctx => {
    ac = ctx;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .16; comp.knee.value = 14;
    chain(comp, gain(.33), safety(), ac.destination); // 0.33 = ครึ่งหนึ่งชดเชยสเกลเส้นโค้ง (±2) ที่เหลือเผื่อหัวเสียง
    sfx = gain(1); sfx.connect(comp); mus = gain(1); duck = gain(1); chain(mus, duck, comp);
    body = gain(1); chain(body, filt('highpass', 60), filt('peaking', 850, .7, 5), filt('lowpass', 5200), gain(1.55), sfx);  // เนื้อกระแทก
    vox = gain(1); chain(vox, filt('highpass', 120), filt('lowpass', 4200), gain(.85), sfx);                             // เสียงคน
    str = gain(1); chain(str, filt('highpass', 70), filt('peaking', 500, .7, 3), filt('lowpass', 2600), gain(.5), mus);   // เครื่องสายต่ำ
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // เสียงก้องสนามประลอง
    const n = Math.floor(ac.sampleRate * .95), ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * (.55 - .4 * k); b[i] = lp * Math.pow(1 - k, 3.2) * (i < 500 ? i / 500 : 1); } }
    const cv = ac.createConvolver(); cv.buffer = ir; room = gain(1); chain(room, cv, gain(.85), sfx);
    A.apply();
  };
  A.unlock = () => {
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; init(new AC()); }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
    prime();
  };
  A.apply = () => { if (!ac) return; sfx.gain.value = K.save.set.sfx ? 1 : 0; mus.gain.value = K.save.set.mus ? .16 : 0; };
  A.suspend = () => { A.charge(false); A.hush(); if (ac && ac.state === 'running') ac.suspend().catch(() => {}); };
  A.resume = () => { if (ac && !document.hidden && ac.state !== 'running') ac.resume().catch(() => {}); };

  // ---------- ชิ้นส่วนเสียง ----------
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const out = (g, to) => { for (const n of Array.isArray(to) ? to : [to]) g.connect(n); };
  const tone = (type, f0, f1, v, d, t, to = sfx, a = .002) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d);
    env(g, t, v, a, d); o.connect(g); out(g, to); o.start(t); o.stop(t + a + d + .02);
  };
  const hiss = (ft, f0, f1, q, v, d, t, to = sfx, a = .001) => {
    const s = ac.createBufferSource(), b = filt(ft, f0, q), g = ac.createGain(); s.buffer = noise; s.loop = true;
    b.frequency.setValueAtTime(f0, t); if (f1 !== f0) b.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    env(g, t, v, a, d); s.connect(b).connect(g); out(g, to); s.start(t, Math.random()); s.stop(t + a + d + .02);
  };
  const dip = (v, d) => { const t = ac.currentTime, g = duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .008); g.setTargetAtTime(1, t + d, .16); };
  // กระดูกลั่น: เสียงแตกสั้น ๆ ถี่ ๆ
  const bones = (t, n, v) => { for (let i = 0; i < n; i++) hiss('bandpass', R(1100, 2200), R(700, 1100), 2, v * R(.3, .5), R(.012, .025), t + R(.002, .04), body); };
  // เสียงคน: ฟันเลื่อยซ้อน + ความหยาบในลำคอ + formant ที่อ้าปากแล้วหุบ
  const voice = (pitch, dur, v, t, bend = [1, 1.4, .68], rough = .16, send = .35) => {
    const src = gain(1), am = gain(1 - rough * .5), lfo = ac.createOscillator(), depth = gain(rough * .5), g = ac.createGain(), hi = pitch > 200 ? 1.2 : 1, end = t + dur + .05;
    lfo.type = 'sine'; lfo.frequency.setValueAtTime(R(24, 30), t); lfo.frequency.linearRampToValueAtTime(R(16, 20), t + dur); lfo.connect(depth).connect(am.gain); lfo.start(t); lfo.stop(end);
    for (const [m, w, type] of [[1, .6, 'sawtooth'], [1.008, .4, 'sawtooth'], [.5, .3, 'triangle']]) { const o = ac.createOscillator(), k = gain(w); o.type = type; o.frequency.setValueAtTime(pitch * m * bend[0], t); o.frequency.linearRampToValueAtTime(pitch * m * bend[1], t + dur * .28); o.frequency.exponentialRampToValueAtTime(pitch * m * bend[2], t + dur); o.connect(k).connect(src); o.start(t); o.stop(end); }
    const br = ac.createBufferSource(), bg = gain(.22); br.buffer = noise; br.loop = true; br.connect(bg).connect(src); br.start(t, Math.random()); br.stop(end); src.connect(am);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, dur * .15)); g.gain.setValueAtTime(v, t + dur * .45); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    for (const [f, q, w] of [[[480, 860, 430], 5, 2.2], [[980, 1450, 850], 6, 1.7], [[2500, 2900, 2300], 6, .8]]) { const b = filt('bandpass', f[0] * hi, q), k = gain(w); b.frequency.setValueAtTime(f[0] * hi, t); b.frequency.linearRampToValueAtTime(f[1] * hi, t + dur * .3); b.frequency.linearRampToValueAtTime(f[2] * hi, t + dur); chain(am, b, k, g); }
    g.connect(vox); if (send) chain(g, gain(send), room);
  };
  const taiko = (t, v = 1, f = 1) => { tone('sine', 230 * f, 62 * f, v * .7, .28, t); tone('triangle', 460 * f, 150 * f, v * .3, .09, t, body); hiss('lowpass', 1400, 180, 1, v * .4, .06, t, body); hiss('highpass', 2500, 2500, .7, v * .25, .015, t); tone('sine', 120 * f, 60 * f, v * .5, .25, t, room); };
  const chordHit = (f, d, v, t) => { const b = filt('lowpass', 1500, .6); b.frequency.setValueAtTime(1900, t); b.frequency.exponentialRampToValueAtTime(500, t + d); b.connect(sfx); for (const m of [1, 1.498, 2.003, 3]) tone('sawtooth', f * m, f * m, v * .55, d, t, b, .012); };
  const boom = (t, v = 1) => { tone('sine', 190, 28, v * .75, .9, t); tone('triangle', 360, 70, v * .3, .3, t, body); hiss('bandpass', 1300, 260, .5, v * .75, .55, t, body); hiss('bandpass', 900, 220, .6, v * .6, .5, t, room); };

  const S = {
    punch(p = 1) { const t = ac.currentTime, v = R(.9, 1.12); tone('triangle', 620 * v, 170 * v, .85 * p, .06, t, body); hiss('bandpass', 1250 * v, 600, .8, 1.5 * p, .05, t, body); tone('sine', 210 * v, 62, 1, .13, t); hiss('lowpass', 1200, 300, .7, .35, .06, t, room); },
    kick(p = 1) { const t = ac.currentTime, v = R(.9, 1.1); tone('triangle', 470 * v, 120, 1.05 * p, .1, t, body); hiss('bandpass', 880 * v, 340, .7, 1.9 * p, .09, t, body); tone('sine', 165, 42, 1.2, .22, t); bones(t, 1, .8); hiss('lowpass', 900, 200, .7, .5, .1, t, room); },
    heavy() { const t = ac.currentTime; dip(.4, .12); tone('triangle', 540, 85, 1.4, .17, t, body); hiss('bandpass', 1000, 240, .6, 2.6, .17, t, body); tone('sine', 175, 30, 1.6, .42, t); bones(t + .01, 3, 1); hiss('lowpass', 1300, 160, .7, 1.1, .15, t, room); },
    whoosh(p = 1) { const t = ac.currentTime; hiss('bandpass', 380 * p, 2600 * p, 1.1, 2, .085, t, [sfx], .035); hiss('bandpass', 220 * p, 900 * p, 1.4, 2, .1, t, sfx, .03); },
    block() { const t = ac.currentTime; for (const f of [523, 871, 1390, 2130]) tone('triangle', f * R(.98, 1.02), f * .985, .34, R(.1, .24), t, body); hiss('bandpass', 2400, 2000, .8, .5, .025, t); tone('triangle', 260, 80, .9, .09, t, body); hiss('bandpass', 2200, 1500, 2, .5, .08, t, room); },
    crack() { const t = ac.currentTime; dip(.4, .2); bones(t, 6, 1); for (const f of [640, 1035, 1730]) tone('triangle', f, f * .5, .4, .3, t, body); hiss('highpass', 1500, 700, .7, .8, .35, t, [sfx, room]); tone('sine', 140, 34, .9, .3, t); },
    jump() { const t = ac.currentTime; hiss('bandpass', 260, 1100, 1, 1.3, .11, t, sfx, .02); hiss('lowpass', 500, 160, 1, .5, .05, t, body); },
    land() { const t = ac.currentTime; tone('triangle', 260, 70, .9, .1, t, body); hiss('lowpass', 1100, 200, 1, .9, .09, t, body); },
    fall() { const t = ac.currentTime; tone('sine', 180, 36, 1, .24, t); hiss('lowpass', 1300, 160, .8, 1, .2, t, body); bones(t, 4, .45); hiss('lowpass', 900, 150, .7, .7, .1, t, room); },
    fire() { const t = ac.currentTime; hiss('bandpass', 300, 1600, .6, .8, .42, t, body, .03); for (let i = 0; i < 5; i++) hiss('lowpass', R(900, 1800), 200, 1, .8, .06, t + .04 + i * R(.05, .075), body); tone('sawtooth', 62, 175, .6, .36, t, body, .03); hiss('highpass', 2800, 1200, .7, .3, .3, t, room); },
    ice() { const t = ac.currentTime; for (let i = 0; i < 8; i++) tone('triangle', R(1500, 4800), R(900, 1700), .16, .16, t + i * .018, [sfx, room]); bones(t, 9, .9); hiss('highpass', 2600, 4600, .8, .5, .2, t); tone('triangle', 230, 60, .8, .14, t, body); },
    quake() { const t = ac.currentTime; dip(.35, .35); boom(t, 1.25); for (let i = 0; i < 7; i++) { const q = t + .05 + i * R(.05, .085); hiss('lowpass', R(500, 1300), 120, 1.2, R(.6, 1.1), .09, q, body); } bones(t, 8, .8); },
    water() { const t = ac.currentTime; hiss('bandpass', 420, 1700, .7, 1.1, .3, t, body, .03); hiss('lowpass', 1500, 300, .7, .7, .4, t + .06, [body, room]); tone('sine', 120, 46, .8, .35, t); for (let i = 0; i < 5; i++) tone('sine', R(380, 720), R(800, 1300), .16, .05, t + .06 + i * .045, body); },
    zap() { const t = ac.currentTime; dip(.45, .15); for (let i = 0; i < 6; i++) hiss('bandpass', R(1500, 3400), R(700, 1500), 1.2, R(.7, 1.2), .03, t + i * R(.018, .034), body); tone('triangle', 900, 110, .7, .16, t, body); tone('sine', 165, 32, 1.1, .5, t + .02); hiss('lowpass', 900, 120, .7, 1, .45, t + .04, [body, room]); },
    blink() { const t = ac.currentTime; hiss('bandpass', 2600, 260, 1.2, 1.4, .16, t, sfx, .02); tone('sine', 520, 90, .5, .2, t, [sfx, room]); hiss('bandpass', 300, 2600, 1.2, 1.2, .1, t + .12, sfx, .06); },
    clang() { const t = ac.currentTime; for (const f of [612, 1010, 1660, 2480]) tone('triangle', f, f * .99, .3, R(.16, .34), t, [body]); tone('sine', 612, 606, .25, .4, t, room); },
    wind() { const t = ac.currentTime; hiss('bandpass', 300, 900, 1.1, 1.3, .35, t, sfx, .1); hiss('lowpass', 500, 260, .7, .7, .4, t, body, .08); },
    ready() { const t = ac.currentTime; hiss('bandpass', 500, 4200, 1.4, .4, .16, t, sfx, .1); chordHit(110, .42, .12, t + .13); chordHit(165, .5, .12, t + .27); taiko(t + .13, .7); },
    ult() { const t = ac.currentTime; dip(.15, 1.1); hiss('bandpass', 180, 6200, 1.6, 1, .1, t, [sfx], .6); for (const m of [1, 1.5, 2]) tone('sawtooth', 55 * m, 330 * m, .12, .12, t, body, .58); for (let i = 0; i < 6; i++) taiko(t + .62 * (1 - Math.pow(1 - i / 6, 1.6)), .35 + i * .09, 1 + i * .05); boom(t + .7, 1.05); chordHit(55, 1, .5, t + .7); bones(t + .7, 10, 1); },
    gong() { const t = ac.currentTime; [92, 139, 197, 268, 351, 497, 688].forEach((f, i) => tone(i < 2 ? 'triangle' : 'sine', f * 1.015, f, .42 / (1 + i * .28), 2.5 - i * .25, t, i < 4 ? sfx : sfx)); taiko(t, 1); hiss('bandpass', 1300, 400, .7, .6, .5, t, [sfx, room]); },
    fight() { const t = ac.currentTime; dip(.3, .3); taiko(t, 1.2); taiko(t + .09, .9, 1.15); boom(t + .19, 1); chordHit(82.4, .75, .5, t + .19); hiss('highpass', 4500, 3500, .7, .5, .7, t + .19, [sfx, room]); },
    ko() { const t = ac.currentTime; dip(.05, 1.3); S.heavy(); boom(t + .03, .8); tone('sine', 120, 24, .5, 1.5, t + .08); chordHit(46.25, 1.6, .5, t + .04); chordHit(65.4, 1.4, .3, t + .04); hiss('highpass', 5200, 2600, .7, .7, 1.3, t, [sfx, room]); taiko(t + .5, 1); taiko(t + 1, 1.2, .9); },
    ui() { const t = ac.currentTime; tone('triangle', 620, 210, 1, .05, t, body); hiss('bandpass', 2400, 1200, 1.5, .4, .02, t); },
    buy() { const t = ac.currentTime; for (const f of [523, 1187, 1871, 2790]) tone('sine', f, f * .99, .2, .5, t, [sfx, room]); hiss('highpass', 3000, 3000, 1, .6, .025, t); taiko(t, .9); chordHit(110, .35, .3, t + .11); },
    no() { const t = ac.currentTime; tone('triangle', 466, 311, .7, .16, t, body); },
    win() { const t = ac.currentTime; [[82.4, 0], [98, .2], [110, .4], [123.5, .6]].forEach(([f, d], i) => { chordHit(f, i === 3 ? 1.3 : .2, .22, t + d); taiko(t + d, 1); }); hiss('highpass', 5000, 3500, .7, .6, 1.2, t + .6, [sfx, room]); },
    lose() { const t = ac.currentTime; [[82.4, 0], [77.8, .32], [58.3, .64]].forEach(([f, d], i) => { chordHit(f, i === 2 ? 1.6 : .34, .45, t + d); taiko(t + d, .9, .8); }); },
    kiai(pitch = 150, p = 1) { voice(pitch * R(.95, 1.08), .15 + .11 * p, .85, ac.currentTime); },
    pain(pitch = 150, p = 1) { voice(pitch * R(1.05, 1.25), .16 + .1 * p, .75, ac.currentTime, [1.45, 1.2, .6], .2); },
    roar(pitch = 90, d = 1.1) { const t = ac.currentTime; voice(pitch * .85, d, 2, t, [.75, 1.3, .55], .4, .8); voice(pitch * .57, d * 1.05, 1.6, t + .015, [.8, 1.25, .6], .4, .5); }
  };
  A.play = (n, ...a) => { if (!ac || ac.state !== 'running' || !K.save.set.sfx) return; try { S[n](...a); } catch (e) {} };
  // เสียงพูดภาษาไทยใช้เสียงที่มีในเครื่อง (iPhone มีมาให้) ถ้าไม่มีเสียงไทยจะขึ้นแค่ข้อความ
  const sy = window.speechSynthesis; let primed = false;
  const thai = () => { const v = sy.getVoices(); return v.length ? v.find(x => /^th/i.test(x.lang)) || null : undefined; };
  const prime = () => { if (!sy || primed) return; primed = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'th-TH'; sy.speak(u); sy.getVoices(); } catch (e) {} };
  A.say = (text, pitch) => {
    if (!sy || !K.save.set.sfx) return false; const v = thai(); if (v === null) return false;
    try { sy.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'th-TH'; if (v) u.voice = v; u.pitch = K.clamp(pitch, .1, 1.4); u.rate = 1.02; u.volume = 1; if (ac) dip(.35, 2.6); u.onend = () => A.resume(); sy.speak(u); return true; } catch (e) { return false; }
  };
  A.hush = () => { if (sy) try { sy.cancel(); } catch (e) {} };
  A.charge = on => {
    if (!ac || (on && ac.state !== 'running')) return;
    if (on && !chargeNode) {
      const t = ac.currentTime, b = filt('lowpass', 200, 2), g = gain(0), am = gain(.6), l = ac.createOscillator(), ld = gain(.4), os = [];
      for (const [type, f, v] of [['sawtooth', 55, .5], ['sawtooth', 58.3, .45], ['square', 27.5, .4]]) { const o = ac.createOscillator(), k = gain(v); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 3.4, t + 3.8); o.connect(k).connect(b); o.start(); os.push(o); }
      const n = ac.createBufferSource(), nk = gain(.15); n.buffer = noise; n.loop = true; n.connect(nk).connect(b); n.start(); os.push(n);
      l.type = 'sine'; l.frequency.setValueAtTime(6, t); l.frequency.linearRampToValueAtTime(15, t + 3.8); l.connect(ld).connect(am.gain); l.start(); os.push(l);
      b.frequency.setValueAtTime(240, t); b.frequency.exponentialRampToValueAtTime(2000, t + 3.8); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.42, t + .1); chain(b, am, g, body); chargeNode = { os, g };
    } else if (!on && chargeNode) { const n = chargeNode, t = ac.currentTime; chargeNode = null; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .025); for (const o of n.os) o.stop(t + .2); }
  };

  // ---------- ดนตรี: กลองศึก + เครื่องสายต่ำ ----------
  // g/h = ริฟฟ์ท่อน A/B (ตัวเลข = ขั้นในสเกล; go/ho: 'o' = ลากเสียง นอกนั้นตัดสั้น), k/s = กระเดื่อง/สแนร์, l = ทำนอง
  const SONGS = {
    menu:   { bpm: 96, root: 73.4, sc: [0, 1, 5, 7, 8], g: '0.....0.1...0...0.....0.3...1...', go: 'o.......o.......o.......o...o...', h: '0.....0.1...0...4.....3.1...0...', ho: 'o.....o.o...o...o.....o.o...o...', k: 'x.....x.x.......x.....x.x..x....', s: '........x...............x.....xx', l: '....4...3.......4...5...3.......', w: 'sawtooth', slow: 1 },
    wall:   { bpm: 152, root: 82.4, sc: [0, 3, 5, 7, 10], g: '00.000.00.002.1.00.000.03.2.1.2.', go: '............o.o.........o.o.o.o.', h: '0.....0.2.....1.3.....2.1...2...', ho: 'o.....o.o.....o.o.....o.o...o...', k: 'x..xx..xx..xx...x..xx..xx.x.x.x.', s: '....x.......x.......x.......x..x', l: '4...3.4.5...4.3.2...3...4.......', w: 'sawtooth' },
    jungle: { bpm: 160, root: 77.8, sc: [0, 1, 4, 5, 7, 8], g: '0.00.00.0.00.01.0.00.00.2.1.3.1.', go: '..............o.........o.o.o.o.', h: '000.000.1...2...000.000.3.2.1...', ho: '........o...o...........o.o.o...', k: 'x.xx.xx.x.xx.x..x.xx.xx.x.x.x.x.', s: '....x..x....x.......x..x....x.xx', l: '5.4.5...6.5.4...3.4.5...2...1...', w: 'square', tom: 1 },
    cave:   { bpm: 128, root: 69.3, sc: [0, 1, 3, 7, 8], g: '0...0.0.....1...0...0.0.4...3...', go: 'o...........o...o.......o...o...', h: '0.0.0.0.1.1.1.1.3.3.3.3.1...0...', ho: '........................o...o...', k: 'x...x.x.....x...x...x.x.x...x.xx', s: '........x...............x.......', l: '7.......6...5...4.......6.......', w: 'triangle' },
    town:   { bpm: 156, root: 73.4, sc: [0, 2, 3, 5, 7, 8], g: '0.000.000.0002..0.000.005.4.2...', go: '.............o..........o.o.o...', h: '0...0...5...5...3...3...4...4.2.', ho: 'o...o...o...o...o...o...o...o.o.', k: 'x.xxx.xxx.xxx...x.xxx.xxx.x.x...', s: '....x.......x.......x.......x.x.', l: '4...6...7...6.4.5...4...3...2...', w: 'sawtooth' },
    final:  { bpm: 172, root: 65.4, sc: [0, 1, 4, 5, 7, 8], g: '0000.000.00001..0000.0005.4.1...', go: '.............o..........o.o.o...', h: '0..0..0.1..1..1.5..5..5.4..4..1.', ho: 'o..o..o.o..o..o.o..o..o.o..o..o.', k: 'xxxx.xxxxxxxx.x.xxxx.xxxxxx.x.x.', s: '....x.......x.......x.......x.xx', l: '7...6.7.8...7...6...5...4...1...', w: 'sawtooth', tom: 1 }
  };
  const hz = (s, d, oct = 0) => s.root * Math.pow(2, oct + Math.floor(d / s.sc.length) + s.sc[d % s.sc.length] / 12);
  const pluck = (f, d, t, open) => { const b = filt('lowpass', 1600, .8), g = ac.createGain(); b.frequency.setValueAtTime(open ? 1500 : 2000, t); b.frequency.exponentialRampToValueAtTime(open ? 900 : 420, t + (open ? d : .12)); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(open ? .4 : .55, t + (open ? .02 : .006)); if (open) g.gain.setValueAtTime(.4, t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); for (const [m, v] of open ? [[1, .7], [1.498, .4], [2.006, .5]] : [[1, .8], [2.004, .6]]) { const o = ac.createOscillator(), k = gain(v); o.type = 'sawtooth'; o.frequency.value = f * m; o.connect(k).connect(b); o.start(t); o.stop(t + d + .01); } b.connect(g).connect(str); tone('triangle', f, f, .4, d, t, mus); };
  const lead = (f, d, t, w) => { const o = ac.createOscillator(), v = ac.createOscillator(), vd = gain(f * .012), b = filt('bandpass', 1500, .6), g = ac.createGain(); o.type = w; o.frequency.setValueAtTime(f * .94, t); o.frequency.linearRampToValueAtTime(f, t + .04); v.frequency.value = 6; v.connect(vd).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(w === 'triangle' ? .24 : .26, t + .02); g.gain.setValueAtTime(w === 'triangle' ? .24 : .26, t + d * .5); g.gain.exponentialRampToValueAtTime(.0001, t + d); chain(o, b, g, mus); for (const x of [o, v]) { x.start(t); x.stop(t + d + .02); } };
  const beat = (s, n, t) => {
    const i = n % 32, bar = Math.floor(n / 32) % 4, B = bar > 1, d = 60 / s.bpm / 4, G = B ? s.h : s.g, O = B ? s.ho : s.go, fill = bar === 3 && i >= 24;
    if (s.k[i] === 'x' || (heat && i % 2 === 0) || (heat && s.bpm < 165 && i % 8 > 5)) { tone('sine', 185, 46, 1.1, .16, t, mus); hiss('bandpass', 3200, 2400, 1, .4, .012, t, mus); tone('triangle', 260, 70, .5, .05, t, mus); }
    if (s.s[i] === 'x') { hiss('bandpass', 2100, 1300, .5, 1.15, .13, t, mus); tone('triangle', 290, 160, .9, .1, t, mus); hiss('highpass', 5200, 4200, .7, .35, .07, t, mus); }
    if (fill || (s.tom && i % 8 === 3) || (s.tom && i % 16 === 14)) { const f = fill ? 260 - (i - 24) * 21 : i % 16 > 8 ? 120 : 165; tone('sine', f * 1.5, f * .6, .95, .17, t, mus); hiss('lowpass', 1200, 300, 1, .5, .04, t, mus); }
    if (i === 0 && bar % 2 === 0) hiss('highpass', 4600, 6500, .6, .5, 1.1, t, mus); if (i % 4 === 0) hiss('highpass', 7200, 7200, .8, heat ? .34 : .2, heat ? .1 : .04, t, mus);
    if (G[i] !== '.') { let len = 1; while (len < 8 && G[(i + len) % 32] === '.') len++; const op = O[i] === 'o'; pluck(hz(s, +G[i]), op ? d * len * .97 : Math.min(.13, d * 1.3), t, op); }
    if (B && s.l[i] !== '.') { let len = 1; while (len < 8 && s.l[(i + len) % 32] === '.') len++; lead(hz(s, +s.l[i], 2), d * len * .95, t, s.w); }
    return d;
  };
  const tick = () => {
    if (!ac || ac.state !== 'running' || !song || !K.save.set.mus) { if (ac) nextT = ac.currentTime + .05; return; }
    if (nextT < ac.currentTime - .2) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .18) nextT += beat(song, step++, nextT);
  };
  A.music = n => { const s = n ? SONGS[n] : null; if (s === song) return; song = s; step = 0; heat = 0; if (ac) nextT = ac.currentTime + .08; if (!timer) timer = setInterval(tick, 45); };
  A.heat = v => { heat = v; };
  A.state = () => ac ? ac.state : 'none';
  // สำหรับทดสอบ: เรนเดอร์ลง OfflineAudioContext
  A.bench = { init, S, songs: SONGS, beat };
}
