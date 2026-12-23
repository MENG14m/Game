'use strict';
// กติกาการต่อสู้: สถานะนักสู้ การชน สกิล อัลติ และการนับยก
{
  const G = K.GROUND, FX = K.fx, A = K.audio, SKILL = 30;
  K.SKILL_COST = SKILL;
  K.TAUNT = 'ฝึกอีกพันปีก็ไม่ชนะข้าหรอก';
  const FREE = { idle: 1, walk: 1, crouch: 1, block: 1, charge: 1 };

  // ---------- ตัวรับคำสั่ง (ใช้ร่วมกันทั้งคนและ AI) ----------
  K.Ctl = class {
    constructor() { this.h = {}; this.b = {}; this.tap = { l: -99, r: -99 }; this.t = 0; }
    press(k) { if (k === 'l' || k === 'r') { if (!this.h[k]) { if (this.t - this.tap[k] < 16) this.b[k === 'l' ? 'dl' : 'dr'] = 5; this.tap[k] = this.t; } this.h[k] = 1; } else { if (!this.h[k]) this.b[k] = 9; this.h[k] = 1; } }
    release(k) { this.h[k] = 0; }
    clear() { this.h = {}; this.b = {}; }
    tick() { this.t++; for (const k in this.b) if (this.b[k] > 0) this.b[k]--; }
    use(k) { if (this.b[k] > 0) { this.b[k] = 0; return true; } return false; }
  };

  class Fighter {
    constructor(id, x, face, mod, side) {
      const R = K.ROSTER[id]; Object.assign(this, { id, R, face, mod, side });
      this.max = Math.round(170 * R.hp * mod.hp); this.en = 0; this.pose = { ...K.POSES.idle }; this.wins = 0; this.reset(x, face);
    }
    reset(x, face) { Object.assign(this, { x, y: 0, vx: 0, vy: 0, face, hp: this.max, hpLag: this.max, gd: 100, st: 'idle', f: 0, mv: null, hitOn: false, hits: 0, inv: 0, stun: 0, jug: 0, combo: 0, comboT: 0, comboDmg: 0, trail: [], hide: false, ghosts: [], pain: false, shout: 0, turn: 1, walk: 0, tint: 0, ko: false, ch: null, ul: null }); this.pose = { ...K.POSES.idle }; this.rigd = K.rig(this.pose); }
    set(st, o) { this.st = st; this.f = 0; this.mv = null; this.turn = 1; this.hide = false; if (o) Object.assign(this, o); }
    attack(n) { this.st = 'atk'; this.f = 0; this.mv = K.MOVES[n]; this.mvn = n; this.hitOn = false; this.hits = 0; this.trail.length = 0; const m = this.mv; if (m.type === 'skill') { A.play('kiai', this.R.pitch, 1.4); this.shout = 26; } else { A.play('whoosh', m.type === 'kick' ? .75 : 1.1); if (m.heavy || Math.random() < .35) { A.play('kiai', this.R.pitch * K.rnd(.95, 1.1), .8); this.shout = 12; } } }
    get air() { return this.y > 0 || this.vy > 0; }
    get h() { return (this.st === 'crouch' || this.crouching ? 118 : 178) * this.R.s; }
    hittable() { return !this.inv && this.st !== 'down' && this.st !== 'getup' && !this.ko; }

    step(m, c, op) {
      this.f++; if (this.inv > 0) this.inv--; if (this.shout > 0) this.shout--; 
      const d = op.x - this.x, dir = d >= 0 ? 1 : -1, R = this.R, H = c.h;
      this.crouching = false;
      if (this.st !== 'block' && this.gd < 100) this.gd = Math.min(100, this.gd + .22);
      if (this.hpLag > this.hp && this.st !== 'hit' && this.st !== 'launch') this.hpLag = Math.max(this.hp, this.hpLag - 1.1);
      if (!m.live) { // ก่อนเริ่ม/หลังจบยก
        if (this.st === 'win') return this.phys(); if (FREE[this.st] || this.st === 'atk' && !this.air && this.f > this.mv.dur) { if (this.st !== 'idle') this.set('idle'); this.vx = 0; return this.phys(); }
      }
      if (FREE[this.st] && !this.air) {
        this.face = dir; const was = this.st; this.vx = 0;
        if (c.b.x > 0 && this.en >= 100) { c.use('x'); return m.startUlt(this); }
        if (c.b.s > 0) { if (this.en >= SKILL) { c.use('s'); this.en -= SKILL; this.attack(R.sk); return this.phys(); } if (c.use('s') && this.side === 0) { A.play('no'); m.need = 40; } }
        if (c.use('p')) { this.attack(H.d ? 'up' : 'p1'); return this.phys(); }
        if (c.use('k')) { this.attack(H.d ? 'sweep' : 'k1'); return this.phys(); }
        if (c.b.dr > 0 || c.b.dl > 0) { const s = c.b.dr > 0 ? 1 : -1; c.b.dr = c.b.dl = 0; this.set(s === this.face ? 'dash' : 'back'); this.vx = s * (s === this.face ? 11 : 10) * R.spd; if (s !== this.face) this.inv = 9; A.play('jump'); FX.dust(this.x, 5, m.stage.dust, -s); return this.phys(); }
        if (H.b) { if (was !== 'block') this.set('block'); this.crouching = !!H.d; return this.phys(); }
        if (c.use('u')) { this.set('jump'); this.vy = 14.6; const s = H.r ? 1 : H.l ? -1 : 0; this.vx = s * 5.4 * R.spd; A.play('jump'); FX.dust(this.x, 5, m.stage.dust); return this.phys(); }
        if (H.c && this.en < 100) { if (was !== 'charge') { this.set('charge'); FX.ring(this.x, G, 110, R.col, 6, .25); } this.gain(.42, m); if (this.f % 2 === 0) FX.rise(this.x, Math.random() > .4 ? R.col : R.col2); if (this.f % 18 === 0) FX.ring(this.x, G, 90, R.col, 4, .25); if (this.f % 7 === 0) FX.shakeIt(1.6); return this.phys(); }
        const s = (H.r ? 1 : 0) - (H.l ? 1 : 0);
        if (H.d) { if (was !== 'crouch') this.set('crouch'); this.crouching = true; }
        else if (s) { if (was !== 'walk') this.set('walk'); const v = (s === this.face ? 4.5 : 3.7) * R.spd; this.vx = s * v; this.walk += .235 * R.spd * (s === this.face ? 1 : -1); }
        else if (was !== 'idle') this.set('idle');
        return this.phys();
      }
      switch (this.st) {
        case 'jump': if (c.use('p')) { this.keepAir('ap'); } else if (c.use('k')) { this.keepAir('ak'); } break;
        case 'dash': if (this.f % 3 === 0) this.ghost(); this.vx *= .93; if (c.use('p')) this.attack('p2'); else if (c.use('k')) this.attack('k1'); else if (this.f > 13) this.set('idle'); break;
        case 'back': this.vx *= .9; if (this.f > 13) this.set('idle'); break;
        case 'atk': this.stepAtk(m, c, op, H); break;
        case 'hit': case 'stun': this.vx *= .86; if (this.f >= this.stun) { this.pain = false; this.set('idle'); op.combo = 0; } break;
        case 'launch': break;
        case 'down': this.vx *= .8; if (this.f === 1) op.comboEnd = 40; if (!this.ko && this.f > 26) { this.set('getup'); this.inv = 34; this.pain = false; op.combo = 0; } break;
        case 'getup': this.vx = 0; if (this.f > 17) this.set('idle'); break;
        case 'ult': m.stepUlt(this, op); break;
        case 'held': break;
      }
      this.phys();
    }
    keepAir(n) { const { vx, vy } = this; this.attack(n); this.vx = vx; this.vy = vy; }
    gain(v, m) { if (this.st === 'ult') return; const was = this.en; this.en = Math.min(100, this.en + v * this.mod.charge); if (was < 100 && this.en >= 100) { if (this.side === 0) A.play('ready'); FX.ring(this.x, G - 90, 130, this.R.col, 9); FX.sparks(this.x, G - 100, 18, [this.R.col, this.R.col2], 9); } }
    ghost() { this.ghosts.push({ rigd: this.rigd, x: this.x, y: this.y, face: this.face, turn: this.turn, t: 14 }); }

    stepAtk(m, c, op, H) {
      const v = this.mv, f = this.f, s = this.face;
      if (v.air) { if (!this.air) { this.set('idle'); A.play('land'); return; } }
      else if (this.mvn === 'rush') { if (f === 7) { this.vy = 5.4; this.y = .1; A.play(this.R.el === 'fire' ? 'fire' : 'ice'); } if (f >= 7 && f < 22) { this.vx = s * 14.5; if (f % 2) this.ghost(); FX.flame(this.x - s * 10, G - this.y - 90, this.R.col, 22); } else this.vx *= .8; }
      else if (this.mvn === 'spin') { if (f === 5) { this.vy = 6.2; this.y = .1; A.play('ice'); } if (f > 5 && f < 37) { this.vx = s * 5.6; this.y = Math.max(this.y, 14); this.vy = Math.max(this.vy, -.4); this.turn = Math.cos((f - 5) * .8); if (Math.abs(this.turn) < .25) this.turn = .25 * Math.sign(this.turn || 1); if (f % 4 === 0) { this.ghost(); A.play('whoosh', 1.3); } FX.flame(this.x + K.rnd(-60, 60), G - this.y - 96, this.R.col2, 9); } else { this.vx *= .7; this.turn = 1; } }
      else { this.vx = v.step && f >= v.a[0] - 3 && f <= v.a[0] + 2 ? s * v.step * 1.5 : this.vx * .75; }
      if (this.mvn === 'proj') { if (f < 14 && f % 2 === 0) FX.flame(this.x - s * 24, G - 104, this.R.col, 13); if (f === v.fire) { m.shots.push({ k: 'ball', o: this, x: this.x + s * 84, y: 124, vx: s * 10.5, t: 0, life: 110, r: 27, mv: v }); A.play('fire'); FX.burst(this.x + s * 96, G - 124, 54, this.R.col, this.R.col2); FX.shakeIt(4); } }
      if (v.shot) { if (f < v.fire && f % 2 === 0) FX.flame(this.x + s * 18, G - 90, this.R.col, 11); if (f === v.fire) m.cast(this, op, v); }
      if (this.mvn === 'blink') {
        if (f === 6) { this.hide = true; this.inv = 9; A.play('blink'); FX.dust(this.x, 12, '#46207e'); FX.sparks(this.x, G - 100, 14, [this.R.col, '#46207e'], 8); FX.ring(this.x, G - 90, 80, this.R.col, 7); }
        if (f === 13) { const b = op.x - op.face * 74; this.x = K.clamp(b < 70 || b > K.WORLD - 70 ? op.x + op.face * 74 : b, 60, K.WORLD - 60); this.face = op.x >= this.x ? 1 : -1; this.hide = false; this.ch = null; FX.dust(this.x, 12, '#46207e'); FX.ring(this.x, G - 90, 90, this.R.col, 7); }
        if (f > 15 && f < 22) this.ghost();
      }
      if (this.mvn === 'dive') {
        if (f === 5) { this.vy = 14; this.y = .1; A.play('jump'); FX.dust(this.x, 8, m.stage.dust); } if (f >= 5 && f < 18) this.vx = s * 3.5;
        if (f === 17) { this.face = op.x >= this.x ? 1 : -1; A.play('wind'); } if (f === 18) this.vy = -11;
        if (f >= 18 && this.air) { this.vx = this.face * 15.5; if (f % 2) this.ghost(); FX.flame(this.x - this.face * 20, G - this.y - 60, this.R.col, 17); }
        if (f > 18 && !this.air && f < 44) { this.f = 44; this.vx *= .3; A.play('land'); FX.dust(this.x, 12, m.stage.dust); FX.shakeIt(5); }
      }
      if (this.mvn === 'quake') { if (f === 13) this.ghost(); if (f === v.slam) this.slam(m, v, 34, 74); }
      // กล่องโจมตี
      const act = f >= v.a[0] && f <= v.a[1], fresh = v.multi ? act && (f - v.a[0]) % v.multi === 0 : act && !this.hitOn;
      if (fresh && m.live) {
        const b = v.box, k = this.R.s, x0 = this.x + (s > 0 ? b[0] : -b[0] - b[2]) * k, x1 = x0 + b[2] * k, y0 = this.y + b[1] * k, y1 = y0 + b[3] * k, w = 25 * op.R.m;
        if (op.hittable() && x1 > op.x - w && x0 < op.x + w && y1 > op.y && y0 < op.y + op.h) { this.hitOn = true; m.hit(this, op, v, (x0 + x1) / 2 * .35 + op.x * .65 - s * 8, K.clamp((y0 + y1) / 2, op.y + 20, op.y + op.h - 10)); }
      }
      // ต่อคอมโบ / ยกเลิกท่า
      if (!v.air && v.type !== 'skill' && !this.air) {
        const ok = this.hitOn ? f >= v.a[0] + 3 : f >= v.a[1] + 4;
        if (ok) {
          if (this.hitOn && c.b.x > 0 && this.en >= 100) { c.use('x'); return m.startUlt(this); }
          if (this.hitOn && c.b.s > 0 && this.en >= SKILL) { c.use('s'); this.en -= SKILL; this.face = op.x >= this.x ? 1 : -1; return this.attack(this.R.sk); }
          if (v.next && c.b[v.type === 'punch' ? 'p' : 'k'] > 0) { c.use(v.type === 'punch' ? 'p' : 'k'); return this.attack(H.d && this.hitOn ? (v.type === 'punch' ? 'up' : 'sweep') : v.next); }
          if (v.type === 'punch' && !v.heavy && this.hitOn && c.use('k')) return this.attack(H.d ? 'sweep' : 'k1');
        }
      }
      if (f >= v.dur && (!this.air || v.type !== 'skill')) this.set(this.air ? 'jump' : 'idle');
    }
    slam(m, v, life, h) { FX.shakeIt(15); A.play('quake'); if (this.R.el === 'ice') A.play('ice'); const x = this.x + this.face * 74; FX.ring(x, G, 170, this.R.col2, 12, .28); FX.dust(x, 14, m.stage.dust); K.buzz(40); m.shots.push({ k: 'wave', o: this, x: x - this.face * 30, y: 0, vx: this.face * 10, t: 0, life, h, mv: v, sp: [] }); }

    phys() {
      if (this.air) { this.vy -= .74; this.y += this.vy; if (this.y <= 0) { this.y = 0; const v = this.vy; this.vy = 0; if (this.st === 'launch') { A.play('fall'); FX.dust(this.x, 12, '#cbb'); FX.shakeIt(v < -9 ? 8 : 4); if (v < -11 && !this.bounced) { this.bounced = true; this.vy = 4.6; this.y = .1; } else { this.set('down'); this.bounced = false; this.jug = 0; } } else if (this.st === 'jump') { this.set('idle'); this.vx = 0; A.play('land'); } } }
      this.x += this.vx;
    }

    // ---------- เลือกท่าทางที่จะแสดง ----------
    animate(m) {
      const P = K.POSES, t = m.t; let to, sp = .34;
      switch (this.st) {
        case 'idle': { const b = Math.sin(t * .11 + this.side * 2); to = { ...P.idle, hy: 83 + b * 2.4, cy: 150 + b * 3.6, dy: 142 + b * 3, t: 12 + b, cx: 50 + b * 1.5 }; break; }
        case 'walk': { const w = this.walk, a = Math.sin(w), b = Math.sin(w + Math.PI); to = { ...P.idle, hy: 82 + Math.abs(Math.cos(w)) * 4, ax: 30 + a * 24, ay: Math.max(0, Math.cos(w)) * 13, bx: -26 + b * 24, by: Math.max(0, -Math.cos(w)) * 13, t: 14 }; sp = .5; break; }
        case 'atk': to = K.sample(this.mv.k, this.f + 1); sp = this.f < this.mv.a[1] ? .56 : .34; break;
        case 'jump': to = P.jump; sp = .3; break;
        case 'hit': to = this.lowHit ? P.hitlow : P.hit; sp = this.f < 6 ? .6 : .2; if (this.f > this.stun - 6) to = P.idle; break;
        case 'launch': to = { ...P.launch, r: K.clamp(-40 - this.f * 3.4, -96, 0) }; sp = .3; break;
        case 'down': to = P.down; sp = .4; break;
        case 'charge': { const j = Math.sin(t * 1.4) * 1.6; to = { ...P.charge, hy: 68 + j, cy: 96 + j, dy: 92 - j }; break; }
        case 'stun': to = { ...P.stun, t: 18 + Math.sin(t * .16) * 9, n: 24 + Math.sin(t * .13) * 12 }; sp = .2; break;
        case 'block': to = this.crouching ? P.cblock : P.block; sp = .5; break;
        case 'ult': to = this.ulPose || P.charge; sp = .6; break;
        case 'held': to = m.t % 10 < 5 ? P.hit : P.hitlow; sp = .6; break;
        default: to = P[this.st] || P.idle;
      }
      K.blend(this.pose, to, sp); this.rigd = K.rig(this.pose);
      const v = this.mv; if (this.st === 'atk' && this.f >= v.a[0] - 3 && this.f <= v.a[1] + 3 && v.a[0] < 90) { const q = this.rigd[{ a: 'fa', b: 'fb', c: 'wa', d: 'wb' }[v.tip]]; this.trail.push({ x: this.x + q.x * this.R.s * this.face * this.turn, y: G - this.y + q.y * this.R.s }); if (this.trail.length > 8) this.trail.shift(); } else if (this.trail.length) this.trail.shift();
      for (let i = this.ghosts.length - 1; i >= 0; i--) if (--this.ghosts[i].t <= 0) this.ghosts.splice(i, 1);
      K.stepCloth(this, this.st === 'charge' ? -this.face * .1 : -this.face * .12); if (this.st === 'charge' && this.ch) for (const c of this.ch) for (const q of c) q.y -= .85;
    }
  }

  // ---------- AI ----------
  K.AI = class {
    constructor(lv) { this.lv = K.clamp(lv, 0, 12); this.p = null; this.wait = 20; }
    plan(dur, hold = '', press = []) { this.p = { t: 0, dur, hold, press }; }
    step(me, op, m, c) {
      c.tick(); const lv = this.lv, r = Math.random, d = Math.abs(op.x - me.x), F = op.x > me.x ? 'r' : 'l', B = F === 'r' ? 'l' : 'r';
      c.h = {}; if (!m.live) return;
      // ปฏิกิริยาป้องกัน ตรวจครั้งเดียวต่อการโจมตี
      const shot = m.shots.find(s => s.o === op && Math.abs(s.x - me.x) < 250 && (me.x - s.x) * s.vx > 0);
      if (FREE[me.st]) {
        if (op.st === 'atk' && op.f === 3 + Math.max(0, 3 - (lv / 3 | 0)) && d < 165) { if (r() < .1 + .068 * lv) this.plan(14 + r() * 14, 'b' + (op.mvn === 'sweep' ? 'd' : '')); }
        else if (op.st === 'ult' && op.f % 10 === 1 && r() < .1 + .08 * lv) this.plan(30, 'b');
        else if (shot && !shot.seen) { shot.seen = true; if (r() < .25 + .065 * lv) r() < .4 ? this.plan(6, F, [[1, 'u']]) : this.plan(26, 'b'); }
      }
      const geyser = m.shots.find(q => q.k === 'pillar' && q.o === op && !q.seen && q.t > 3 && Math.abs(q.x - me.x) < 70); if (geyser && FREE[me.st]) { geyser.seen = true; const z = r(); if (z < .1 + .045 * lv) this.plan(26, 'b'); else if (z < .2 + .075 * lv) this.plan(3, '', [[0, r() < .5 ? 'dl' : 'dr']]); }
      if (this.p) { const p = this.p; for (const [t, k] of p.press) if (t === p.t) c.b[k] = 9; for (const k of p.hold) c.h[k] = 1; if (++p.t > p.dur || (me.st === 'hit' || me.st === 'launch')) { this.p = null; this.wait = Math.max(1, (22 - lv * 2.1) * r()); } return; }
      if (this.wait-- > 0) return;
      const q = r(), agg = .4 + .05 * lv, sk = me.R.sk, uk = me.R.ult;
      if (me.en >= 100 && !op.air && op.hittable() && d < (uk === 'barrage' ? 380 : 620) && r() < .3 + .05 * lv) return this.plan(8, '', [[0, 'x']]);
      if (me.en >= SKILL && r() < .08 + .035 * lv && op.hittable() && (sk === 'proj' ? d > 190 : sk === 'rush' ? d > 90 && d < 280 : sk === 'quake' ? d < 330 : sk === 'pillar' ? d > 110 : sk === 'blink' ? d > 60 && d < 520 : sk === 'wrench' ? d > 90 && d < 370 : sk === 'twist' ? d > 150 : sk === 'dive' ? d > 90 && d < 290 : d < 190)) return this.plan(12, '', [[0, 's']]);
      if (op.st === 'down' || op.st === 'getup') { if (me.en < 100 && d > 90 && q < .3 + .05 * lv) return this.plan(24, 'c'); if (q < .6) return this.plan(14, d < 120 ? B : F); }
      if (d > 135) {
        if (d > 330 && me.en < 100 && q < .3) return this.plan(26 + r() * 40, 'c');
        if (q < .16 + .02 * lv) return this.plan(12, '', [[0, F === 'r' ? 'dr' : 'dl'], [10, r() < .5 ? 'p' : 'k']]);
        if (q < .3 && d < 300) return this.plan(34, F, [[0, 'u'], [18, r() < .6 ? 'k' : 'p']]);
        if (q < .42 - .02 * lv) return this.plan(14 + r() * 14, r() < .4 ? B : '');
        return this.plan(8 + r() * 10, F);
      }
      if (q < agg) { const n = r();
        if (n < .3) return this.plan(34, '', [[0, 'p'], [8, 'p'], ...(r() < agg ? [[17, 'p']] : [])]);
        if (n < .5) return this.plan(34, '', [[0, 'p'], [8, 'p'], [17, 'k']]);
        if (n < .7) return this.plan(26, '', [[0, 'k'], ...(r() < agg ? [[13, 'k']] : [])]);
        if (n < .84) return this.plan(24, 'd', [[1, 'k']]);
        if (n < .93) return this.plan(24, 'd', [[1, 'p']]);
        return this.plan(26, F, [[0, 'u'], [14, 'k']]);
      }
      if (q < agg + .16) return this.plan(12 + r() * 18, 'b'); if (q < agg + .28) return this.plan(12, B); this.plan(6 + r() * 12);
    }
  };

  // ---------- แมตช์ ----------
  K.Match = class {
    constructor(o) {
      this.o = o; this.b = K.stageLoad(o.stage); this.stage = this.b.s; this.t = 0; this.round = 1; this.score = 0; this.stats = { combo: 0, hits: 0, perfect: 0, ultKO: 0, roundsLost: 0 };
      const u = o.up, lv = o.lv, me = { hp: 1 + .05 * u.hp, punch: 1 + .05 * u.punch, kick: 1 + .05 * u.kick, skill: 1 + .06 * u.skill, def: 1 - .03 * u.guard, charge: 1 + .08 * u.charge };
      const e = { hp: .8 + .055 * lv, punch: .66 + .055 * lv, kick: .66 + .055 * lv, skill: .66 + .055 * lv, def: 1, charge: .8 + .04 * lv };
      this.a = new Fighter(o.p1, 0, 1, me, 0); this.e = new Fighter(o.p2, 0, -1, e, 1); this.e.alt = o.p1 === o.p2;
      this.ca = o.ctl || new K.Ctl(); this.ce = new K.Ctl(); this.ai = new K.AI(lv); this.ai1 = o.auto != null ? new K.AI(o.auto) : null;
      this.cam = 0; this.zoom = 1; this.shots = []; this.phase = 'vs'; this.pf = 0; this.live = false; this.need = 0; this.dolls = [K.doll(o.p1), K.doll(o.p2)]; this.place(); FX.clear();
      A.music(this.stage.song);
    }
    place() { const c = K.WORLD / 2; this.a.reset(c - 170, 1); this.e.reset(c + 170, -1); this.shots.length = 0; this.time = 60 * 60; this.stopF = 0; this.cine = null; this.slow = 0; this.ca.b = {}; this.cam = c - K.W / 2; for (const f of [this.a, this.e]) f.animate(this); }
    go(p) { this.phase = p; this.pf = 0; }
    add(n, label, f) { const v = Math.round(n * (1 + .12 * this.o.lv) / 10) * 10; this.score += v; if (label) FX.pop((f || this.a).x, G - 215 - (f || this.a).y, `${label} +${v}`, '#ffe08a'); }

    // ---------- การโดนโจมตี ----------
    hit(at, de, mv, x, y, o = {}) {
      const s = de.x >= at.x ? 1 : -1, heavy = mv.heavy || o.heavy, R = at.R, sy = G - y, ty = mv.type;
      let dmg = mv.dmg * R.pow * (ty === 'punch' ? at.mod.punch : ty === 'kick' ? at.mod.kick : at.mod.skill) * de.mod.def;
      if (de.st === 'block' && !de.air) {
        const c = Math.min(dmg * .12, de.hp - 1); de.hp -= Math.max(0, c); de.gd -= dmg * (heavy ? 2.3 : 1.7); de.gain(dmg * .3, this); at.gain(dmg * .25, this); de.vx = s * 4; at.vx -= s * 2; de.x += s * 5;
        FX.sparks(x, sy, 9, ['#fff', '#9fd4ff', '#ffe9a0'], 8, s); FX.ring(x, sy, 40, '#cfe8ff', 5); A.play('block'); this.stopF = 4; FX.shakeIt(3);
        if (de.gd <= 0) { de.gd = 60; de.set('stun', { stun: 74, pain: true }); FX.pop(de.x, G - 205, 'การ์ดแตก', '#ff5a4a'); FX.shard(de.x, G - 110, 16, ['#9fd4ff', '#fff'], 9); A.play('crack'); FX.shakeIt(9); if (at.side === 0) this.add(300); }
        return false;
      }
      at.combo++; at.comboT = 70; dmg *= Math.max(.4, 1 - (at.combo - 1) * .07); if (de.st === 'atk' && !de.hitOn && de.f <= de.mv.a[1] && ty !== 'ult') { dmg *= 1.2; if (at.combo === 1) FX.pop(de.x, G - 205 - de.y, 'สวนกลับ', '#fff'); }
      de.hp = Math.max(0, de.hp - dmg); de.pain = true; de.tint = this.t + (o.held ? 2 : 5); de.lowHit = y - de.y < 90 * de.R.s; at.gain(dmg * (ty === 'skill' ? .45 : 1.15), this); de.gain(dmg * .75, this);
      if (at.side === 0) { this.stats.hits++; this.stats.combo = Math.max(this.stats.combo, at.combo); this.add(dmg * 14); if (at.combo >= 3) this.add(at.combo * 25); K.buzz(heavy ? 35 : 14); } else K.buzz(heavy ? 60 : 25);
      this.stopF = o.stop ?? (heavy ? 9 : 5); FX.shakeIt(heavy ? 10 : 4);
      FX.burst(x, sy, heavy ? 74 : 48, heavy ? R.col : '#ffd98a', '#fff'); FX.sparks(x, sy, heavy ? 20 : 10, ['#fff', '#ffd24a', R.col], heavy ? 13 : 9, s); if (heavy) FX.ring(x, sy, 90, R.col2, 9); if (R.el === 'ice' && ty !== 'punch') FX.shard(x, sy, 7, ['#eaffff', '#5ad1ff'], 7);
      A.play(heavy ? 'heavy' : ty === 'punch' ? 'punch' : 'kick'); if (Math.random() < .5 || heavy) A.play('pain', de.R.pitch, heavy ? 1.5 : .6);
      const dead = de.hp <= 0; if (de.x < 130 || de.x > K.WORLD - 130) at.vx = -s * 5;
      if (o.held && !dead) return true;
      if (dead || mv.up || de.air || mv.low) {
        if (de.air) de.jug++; const up = dead ? 11 : mv.up || 6; de.set('launch', { pain: true }); de.vy = de.jug > 3 ? 4 : up; de.y = Math.max(de.y, .1); de.vx = s * (mv.kb + (dead ? 3 : 0)) * .72; de.bounced = false; if (de.jug > 4 && !o.free) de.inv = 50;
      } else { de.set('hit', { stun: mv.st, pain: true }); de.vx = s * mv.kb; }
      if (dead) this.knock(at, de, ty);
      return true;
    }
    knock(at, de, ty) {
      de.ko = true; this.live = false; this.slow = 64; this.stopF = 16; FX.flashIt(1, '#fff'); FX.shakeIt(20); A.charge(false); A.play('ko'); A.play('roar', de.R.pitch * 1.1, .9); K.buzz([90, 40, 160]); this.koBy = ty; this.winner = at;
      if (at.side === 0) { this.add(1000, 'น็อก'); if (ty === 'ult') { this.stats.ultKO++; this.add(1500); } } this.go('ko');
    }

    // ---------- อัลติ ----------
    startUlt(f) { f.set('ult'); f.en = 0; f.vx = 0; f.inv = 999; f.hitOn = false; f.ul = { n: 0, lock: 0 }; f.ulPose = K.POSES.charge; f.face = (f === this.a ? this.e : this.a).x >= f.x ? 1 : -1; this.cine = { f: 0, who: f, doll: K.doll(f.id, 'block', { t: 14, cx: 62, cy: 104, dx: 30, dy: 96 }) }; A.charge(false); A.play('ult'); A.play('roar', f.R.pitch, .95); K.buzz(80); }
    stepUlt(f, op) {
      const u = f.ul, R = f.R, s = f.face, M = { type: 'ult', dmg: 0, st: 20, kb: 3 }, end = () => { f.inv = 14; f.ulPose = null; f.set('idle'); f.turn = 1; if (op.st === 'held') op.set('hit', { stun: 10 }); };
      if (f.f > 240) return end();
      if (R.ult === 'barrage') {
        if (!u.lock) {
          f.ulPose = K.POSES.dash; f.vx = s * 25; f.ghost(); FX.flame(f.x, G - 90, R.col, 26); if (f.f % 3 === 0) FX.dust(f.x, 2, R.col2);
          if (op.hittable() && op.y < 130 && Math.abs(op.x - f.x) < 78) { if (op.st === 'block') { this.hit(f, op, { ...M, dmg: 32, heavy: 1 }, op.x, 120); f.vx = -s * 6; return end(); } u.lock = 1; f.vx = 0; op.set('held', { pain: true }); op.vx = op.vy = 0; op.y = 0; }
          else if (f.f > 24) { f.vx = 0; f.inv = 0; f.ulPose = null; f.set('stun', { stun: 24 }); } return;
        }
        u.lock++; f.vx = 0; op.vx = 0; op.y = Math.max(0, op.y); op.x = K.lerp(op.x, f.x + s * 66, .4); const seq = ['p1', 'p2', 'k1', 'p1', 'up', 'k2', 'p2'], N = 13, i = Math.floor(u.lock / 5), mv = K.MOVES[seq[i % 7]];
        if (i < N) { f.ulPose = mv.k[mv.k.length > 3 ? 2 : 1][1]; if (u.lock % 5 === 2) f.ghost(); if (u.lock % 5 === 3) { this.hit(f, op, { ...M, dmg: 4.6 }, op.x + K.rnd(-22, 22), K.rnd(70, 170), { held: 1, stop: 1 }); if (op.ko) return end(); FX.sparks(op.x, G - 120, 6, [R.col, R.col2], 14); } }
        else if (i < N + 4) { f.ulPose = K.MOVES.up.k[1][1]; if (u.lock % 3 === 0) FX.rise(f.x, R.col, 3); }
        else if (!u.fin) { u.fin = 1; f.ulPose = K.MOVES.up.k[2][1]; f.vy = 8; f.y = .1; FX.flashIt(.8, R.col); this.hit(f, op, { ...M, dmg: 27, heavy: 1, up: 15, kb: 11 }, op.x, 130, { free: 1, stop: 14 }); FX.shard(op.x, G - 100, 22, [R.col, R.col2, '#fff'], 14); } else if (!f.air) end();
      } else if (R.ult === 'beam') {
        const k = K.MOVES.proj.k; f.ulPose = f.f < 16 ? k[1][1] : k[2][1]; if (f.f < 16) { FX.flame(f.x - s * 24, G - 104, R.col, 30); return; }
        if (f.f === 16) { A.play('quake'); A.play('fire'); FX.flashIt(.8, R.col2); f.ul.beam = 1; } FX.shakeIt(9); if (f.f % 8 === 0) A.play('fire'); for (let i = 0; i < 3; i++) FX.flame(f.x + s * K.rnd(90, 900), G - 124 + K.rnd(-50, 50), R.col, 26); if (f.f % 4 === 0) FX.dust(f.x + s * K.rnd(100, 700), 1, R.col2);
        if (f.f % 6 === 0 && f.f < 78) { const fin = f.f >= 72, dx = (op.x - f.x) * s; if (dx > 0 && op.y < 178 && op.hittable()) this.hit(f, op, { ...M, dmg: fin ? 22 : 7.2, heavy: fin, up: fin ? 13 : 0, kb: fin ? 12 : 2 }, op.x - s * 14, op.y + 118, { free: 1, held: !fin && !op.air, stop: fin ? 12 : 1 }); if (op.st !== 'block' && !op.air && !op.ko && op.hittable() && dx > 0 && !fin) { op.set('held', { pain: true }); op.vx = s * 1.6; } if (op.ko) f.ul.koed = 1; }
        if (f.f > 82) end();
      } else if (R.ult === 'storm') { // สายฟ้า/นาคาถล่มตามตำแหน่งศัตรู
        f.ulPose = K.MOVES.pillar.k[f.f < 12 ? 1 : 2][1]; if (f.f % 3 === 0) FX.rise(f.x, R.col, 1); const g = f.f - 14, N = 6;
        if (g >= 0 && g % 13 === 0 && g / 13 < N) { const last = g / 13 === N - 1; this.shots.push({ k: 'pillar', o: f, x: K.clamp(op.x + op.vx * 5, 60, K.WORLD - 60), vx: 0, y: 0, t: 0, wait: 7, life: 34, w: last ? 62 : 46, ult: 1, seed: Math.random() * 99, mv: { ...M, dmg: last ? 24 : 9.5, heavy: 1, up: last ? 14 : 7, kb: last ? 9 : 1.5, st: 26 } }); if (last) FX.flashIt(.7, R.col2); }
        if (f.f > 14 + 13 * N + 18) end();
      } else { // แผ่นดินไหวสามระลอก
        const k = K.MOVES.quake.k; if (f.f < 14) f.ulPose = k[1][1]; if (f.f === 6) { f.vy = 13; f.y = .1; f.vx = s * 7; A.play('jump'); } if (f.f > 6 && !u.n && !f.air) { u.n = f.f; f.vx = 0; }
        if (u.n) { f.ulPose = k[2][1]; const g = f.f - u.n; if (g % 16 === 0 && g <= 32) { FX.flashIt(.5, R.col2); f.slam(this, { ...M, dmg: 24, heavy: 1, up: g === 32 ? 14 : 9, kb: 3, st: 40 }, 78, 230); this.shots[this.shots.length - 1].vx = s * 15; this.shots[this.shots.length - 1].ult = 1; } if (g > 62) end(); }
      }
    }

    // ปล่อยสกิลที่เป็นวัตถุ
    cast(f, op, v) {
      const s = f.face, k = v.shot, b = { k, o: f, vx: 0, y: 0, t: 0, mv: v, seed: Math.random() * 99, n: 0 };
      if (k === 'pillar') { A.play('water'); this.shots.push({ ...b, x: op.x, wait: 19, life: 48, w: 42 }); }
      else if (k === 'wrench') { A.play('whoosh', .7); this.shots.push({ ...b, x: f.x + s * 76, y: 128, vx: s * 13.5, dir: s, life: 100 }); }
      else { A.play('wind'); FX.dust(f.x + s * 70, 14, f.R.col); this.shots.push({ ...b, x: f.x + s * 84, vx: s * 4.8, dir: s, life: 88 }); }
      FX.shakeIt(4);
    }
    // คืน true เมื่อวัตถุหมดอายุ
    stepSpecial(p, op) {
      const R = p.o.R, live = this.live && op.hittable(), near = w => Math.abs(op.x - p.x) < w + 14 * op.R.m;
      if (p.k === 'pillar') {
        if (p.t < p.wait) { if (p.t % 2) FX.rise(p.x, R.col, 1); if (p.t === 1) FX.ring(p.x, G, 74, R.col, 6, .25); return false; }
        if (p.t === p.wait) { A.play(R.el === 'volt' ? 'zap' : 'water'); FX.shakeIt(p.ult ? 9 : 7); FX.ring(p.x, G, 130, R.col2, 10, .28); FX.sparks(p.x, G - 20, 14, [R.col, R.col2, '#fff'], 11); FX.dust(p.x, 8, R.col2); }
        if (live && !p.done && p.t < p.wait + 11 && near(p.w) && op.y < 235) { p.done = 1; this.hit(p.o, op, { ...p.mv, heavy: 1 }, p.x, op.y + 80, { free: p.ult }); }
        return p.t > p.life;
      }
      if (p.k === 'wrench') {
        p.vx -= p.dir * .44; if (p.t % 7 === 0) A.play('whoosh', 1.2); const back = p.vx * p.dir < 0; if (back && !p.back) { p.back = 1; p.done = 0; }
        if (live && !p.done && near(24) && op.y < p.y + 22 && op.y + op.h > p.y - 22) { p.done = 1; A.play('clang'); this.hit(p.o, op, p.mv, p.x, p.y); }
        if (back && Math.abs(p.x - p.o.x) < 44) { A.play('ui'); return true; } if (back) p.x = K.lerp(p.x, p.o.x, .02); return p.t > p.life;
      }
      // พายุทราย: เคลื่อนช้า ดูดเข้าหาแล้วโดนหลายครั้ง
      if (p.t % 2) FX.dust(p.x + K.rnd(-30, 30), 1, R.col); if (p.t % 20 === 0) A.play('wind');
      if (live && p.n < 4 && near(46) && op.y < 150 && p.t - (p.last || -99) >= 9) { p.last = p.t; p.n++; const h = this.hit(p.o, op, { ...p.mv, up: p.n > 3 ? 11 : 5, kb: p.n > 3 ? 7 : 1.2 }, op.x, op.y + 80, { stop: 2, free: 1 }); if (h && p.n < 4) op.vx = p.vx; }
      return p.t > p.life || p.n > 3 && p.t - p.last > 8;
    }

    stepShots() {
      for (let i = this.shots.length - 1; i >= 0; i--) {
        const p = this.shots[i], op = p.o === this.a ? this.e : this.a; p.t++; p.x += p.vx; let dead = p.t > p.life || p.x < -60 || p.x > K.WORLD + 60;
        if (p.k === 'pillar' || p.k === 'wrench' || p.k === 'twist') { if (this.stepSpecial(p, op) || p.x < -60 || p.x > K.WORLD + 60) this.shots.splice(this.shots.indexOf(p), 1); continue; }
        if (p.k === 'ball') { FX.flame(p.x - Math.sign(p.vx) * 14, G - p.y, p.o.R.col, 20); const o = this.shots.find(q => q.k === 'ball' && q.o !== p.o && Math.abs(q.x - p.x) < 34); if (o) { FX.burst(p.x, G - p.y, 90, p.o.R.col, '#fff'); FX.ring(p.x, G - p.y, 110, o.o.R.col, 9); A.play('heavy'); this.shots = this.shots.filter(q => q !== p && q !== o); return; } }
        else if (p.t % 3 === 1) p.sp.push({ x: p.x, h: p.h * K.rnd(.7, 1.1), t: 0, a: K.rnd(-.25, .25) });
        if (this.live && !p.done && op.hittable() && Math.abs(op.x - p.x) < (p.k === 'ball' ? 27 : 32) + 14 * op.R.m && (p.k === 'ball' ? op.y < p.y + 20 && op.y + op.h > p.y - 20 : op.y < p.h * .8)) { p.done = 1; this.hit(p.o, op, p.mv.type === 'skill' ? { ...p.mv, heavy: 1 } : p.mv, p.x, p.k === 'ball' ? p.y : op.y + 60, { free: p.ult }); if (p.k === 'ball') { dead = true; FX.burst(p.x, G - p.y, 80, p.o.R.col, p.o.R.col2); } }
        if (dead && (p.k === 'ball' || p.t > p.life + 26)) this.shots.splice(i, 1);
      }
    }

    // ---------- 1 เฟรม (60Hz) ----------
    step() {
      this.t++; const { a, e } = this;
      if (this.phase === 'vs') { this.ca.tick(); if (++this.pf === 1) A.play('gong'); if (this.pf > 130) this.go('intro'); return; }
      if (this.cine) { this.ca.tick(); if (++this.cine.f > 46) { this.cine = null; FX.flashIt(.6, '#fff'); } FX.step(); return; }
      FX.step(); if (this.need) this.need--;
      if (this.slow > 0) { this.slow--; if (this.t % 3) return; }
      this.ca.tick(); if (this.stopF > 0) { this.stopF--; return; }
      this.pf++;
      if (this.phase === 'intro') { if (this.pf === 1) A.play('gong'); if (this.pf === 66) { A.play('fight'); if (this.e.R.boss) A.play('roar', this.e.R.pitch, 1.3); FX.shakeIt(8); } if (this.pf > 84) { this.live = true; this.go('fight'); this.ca.b = {}; } }
      if (this.ai1) this.ai1.step(a, e, this, this.ca); this.ai.step(e, a, this, this.ce);
      a.step(this, this.ca, e); if (this.cine) return; e.step(this, this.ce, a); if (this.cine) return; this.stepShots();
      for (const f of [a, e]) { if (f.comboT > 0 && --f.comboT === 0) f.combo = 0; }
      // ดันตัวไม่ให้ซ้อน + ขอบสนาม
      const dx = e.x - a.x, gap = 27 * (a.R.m + e.R.m), solid = f => f.st !== 'down' && f.st !== 'launch' && f.st !== 'getup'; if (Math.abs(dx) < gap && Math.abs(a.y - e.y) < 110 && solid(a) && solid(e)) { const q = (gap - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1) * .5; a.x -= q; e.x += q; }
      const span = K.W - 110; for (const [f, o] of [[a, e], [e, a]]) { f.x = K.clamp(f.x, 60, K.WORLD - 60); if (Math.abs(f.x - o.x) > span) f.x = o.x + Math.sign(f.x - o.x) * span; }
      for (const f of [a, e]) f.animate(this); A.charge(a.st === 'charge' || e.st === 'charge'); A.heat(this.live && Math.min(a.hp / a.max, e.hp / e.max) < .35 ? 1 : 0);
      const tx = K.clamp((a.x + e.x) / 2 - K.W / 2, 0, K.WORLD - K.W); this.cam += (tx - this.cam) * .12;
      if (this.live && --this.time <= 0) { this.live = false; const x = a.hp / a.max, y = e.hp / e.max; this.winner = Math.abs(x - y) < .005 ? null : x > y ? a : e; this.koBy = 'time'; A.play('gong'); this.go('ko'); }
      if (this.phase === 'ko') this.stepKO();
    }
    stepKO() {
      const w = this.winner; if (this.pf === 1) this.posed = false; if (this.pf === 46 && w) { A.play(w === this.a ? 'win' : 'lose'); }
      if (this.pf >= 46 && w && !this.posed && !w.air && FREE[w.st]) { this.posed = true; w.inv = 0; w.set('win'); }
      if (this.pf === 78 && w === this.a && !A.say(K.TAUNT, w.R.say)) A.play('kiai', w.R.pitch, 2);
      if (this.pf === 50 && w === this.a) { if (w.hp >= w.max - .5) { this.stats.perfect++; this.add(2000, 'ไร้รอยแผล'); } if (this.time > 0) this.add(this.time / 60 * 20, 'เวลา'); }
      const long = w === this.a, skip = long && this.pf > 95 && (this.ca.use('p') || this.ca.use('k')); if (this.pf < (long ? 260 : 140) && !skip) return; A.hush();
      if (w) { w.wins++; if (w === this.e) this.stats.roundsLost++; }
      if (w && w.wins >= 2) { this.go('over'); this.win = w === this.a; this.o.onEnd && this.o.onEnd(this); return; }
      if (w) this.round++; const ea = this.a.en, ee = this.e.en; this.place(); this.a.en = ea; this.e.en = ee; this.go('intro');
    }

    // ---------- วาด ----------
    draw(c, dt) {
      const time = this.t / 60, { a, e } = this; if (this.phase === 'vs') return this.drawVS(c);
      const zt = this.cine ? 1.16 : this.slow > 0 ? 1.12 : 1; this.zoom += (zt - this.zoom) * .14; const sh = FX.shake, sx = K.rnd(-sh, sh), sy = K.rnd(-sh, sh) * .6, fx = this.cine ? this.cine.who.x : this.slow ? (a.x + e.x) / 2 : this.cam + K.W / 2;
      c.save(); if (this.zoom > 1.003) { const px = K.clamp(fx - this.cam, K.W * .25, K.W * .75); c.translate(px, G - 70); c.scale(this.zoom, this.zoom); c.translate(-px, -(G - 70)); } if (sh) { const k = 1 + sh * 2.4 / K.W; c.translate(K.W / 2 + sx, K.H / 2 + sy); c.scale(k, k * 1.004); c.translate(-K.W / 2, -K.H / 2); }
      K.stageBack(c, this.b, this.cam, time);
      const st = this.stage, order = e.st === 'atk' || e.st === 'ult' ? [a, e] : [e, a];
      const dark = this.cine || a.st === 'ult' || e.st === 'ult'; if (dark) { c.fillStyle = 'rgba(8,2,4,.62)'; c.fillRect(-40, -40, K.W + 80, K.H + 80); }
      c.translate(-this.cam, 0);
      if (st.mirror) { c.save(); c.beginPath(); c.rect(this.cam - 40, G - 2, K.W + 80, 130); c.clip(); c.translate(0, G * 2); c.scale(1, -1); c.translate(0, G); for (const f of order) if (!f.hide) K.drawFighter(c, { ...f, rigd: f.rigd, y: f.y }, { alpha: st.mirror, flat: true, light: st.light }); c.restore(); }
      for (const f of order) { if (f.hide) continue; c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); const k = K.clamp(1 - f.y / 340, .35, 1), wide = f.st === 'down' ? 92 : 50; c.ellipse(f.x + (f.st === 'down' ? -f.face * 10 : 0), G + 5, wide * f.R.m * k, 9 * k, 0, 0, 7); c.fill(); }
      this.drawShots(c, 0);
      for (const f of order) {
        c.save(); c.translate(0, G);
        if (!f.hide && (f.st === 'charge' || (f.en >= 100 && f.st !== 'down'))) { const p = f.st === 'charge' ? .7 : .3; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, -f.y - 88, 10, f.x, -f.y - 88, 132); g.addColorStop(0, f.R.col); g.addColorStop(1, f.R.col + '00'); c.globalAlpha = p * (.75 + .25 * Math.sin(this.t * .5)); c.fillStyle = g; c.fillRect(f.x - 140, -f.y - 230, 280, 270); c.restore(); }
        for (const g of f.ghosts) K.drawFighter(c, { id: f.id, R: f.R, ...g }, { tint: f.R.col, alpha: g.t / 14 * .42, flat: true });
        if (!f.hide) K.drawFighter(c, f, { tint: f.tint > this.t ? '#fff' : null, light: st.light }); if (f.alt && !(f.tint > this.t)) K.drawFighter(c, { ...f, ch: null }, { tint: '#2b0a3a', alpha: .42, flat: true });
        c.restore(); this.trail(c, f);
      }
      this.drawShots(c, 1); FX.draw(c); c.translate(this.cam, 0); K.stageFore(c, this.b, this.cam); K.ambient(c, st.amb, time, dt); c.restore();
      if (FX.flash > 0) { c.save(); c.globalAlpha = FX.flash * .75; c.fillStyle = FX.flashCol; c.fillRect(0, 0, K.W, K.H); c.restore(); }
      if (this.cine) this.drawCine(c); if (this.phase !== 'over') { this.hud(c); this.banner(c); }
    }
    trail(c, f) { const T = f.trail; if (T.length < 3) return; const heavy = f.mv && (f.mv.heavy || f.mv.type === 'skill'); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (const [col, w, al] of [[f.R.col, heavy ? 38 : 24, .4], ['#fff', heavy ? 15 : 9, .75]]) { c.strokeStyle = col; for (let i = 1; i < T.length; i++) { c.globalAlpha = al * i / T.length; c.lineWidth = w * i / T.length; c.beginPath(); c.moveTo(T[i - 1].x, T[i - 1].y); c.lineTo(T[i].x, T[i].y); c.stroke(); } } c.restore(); }
    drawShots(c, front) {
      for (const p of this.shots) {
        if (front && this.drawSpecial(c, p)) continue; const R = p.o.R, y = G - p.y; if (p.k === 'ball' && front) { c.save(); c.translate(p.x, y); c.scale(Math.sign(p.vx), 1); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 4, 0, 0, 72); g.addColorStop(0, R.col); g.addColorStop(1, R.col + '00'); c.fillStyle = g; c.fillRect(-72, -72, 144, 144); for (let i = 0; i < 3; i++) { c.globalAlpha = .7 - i * .18; c.fillStyle = i ? R.col : R.col2; const w = Math.sin(this.t * .6 + i * 2) * 6; c.beginPath(); c.moveTo(p.r, 0); c.quadraticCurveTo(0, -p.r - 9 + i * 3, -58 - i * 24, -10 + w + i * 8); c.quadraticCurveTo(-30, 0, -64 - i * 20, 12 - w); c.quadraticCurveTo(0, p.r + 9 - i * 3, p.r, 0); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(4, 0, 13 + Math.sin(this.t) * 2, 0, 7); c.fill(); c.restore(); }
        if (p.k === 'wave') for (const s of p.sp) { if (front) continue; s.t++; const h = s.h * (s.t < 5 ? s.t / 5 : s.t > 20 ? Math.max(0, 1 - (s.t - 20) / 9) : 1); if (h <= 0) continue; const w = 13 + s.h * .1; c.save(); c.translate(s.x, G + 5); c.rotate(s.a); c.fillStyle = R.col; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w * .2, -h); c.lineTo(w, 0); c.fill(); c.fillStyle = R.col2; c.beginPath(); c.moveTo(-w * .2, 0); c.lineTo(-w * .2, -h); c.lineTo(w, 0); c.fill(); c.restore(); }
      }
      if (front) for (const f of [this.a, this.e]) if (f.st === 'ult' && f.ul && f.ul.beam) { const x = f.x + f.face * 92, L = f.face * 1500, k = Math.min(1, (f.f - 15) / 5) * Math.min(1, (84 - f.f) / 8); c.save(); c.globalCompositeOperation = 'lighter'; for (const [col, h, al] of [[f.R.col, 74, .5], [f.R.col, 50, .8], [f.R.col2, 30, .9], ['#fff', 15, 1]]) { const hh = Math.max(0, h * k * (1 + .12 * Math.sin(this.t * 1.7 + h))); c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(x, G - 124 - hh * .6); c.lineTo(x + L, G - 124 - hh); c.lineTo(x + L, G - 124 + hh); c.lineTo(x, G - 124 + hh * .6); c.fill(); c.beginPath(); c.arc(x, G - 124, hh * .95, 0, 7); c.fill(); } c.strokeStyle = f.R.col2; c.lineWidth = 6; c.globalAlpha = .9; for (let j = 0; j < 2; j++) { c.beginPath(); for (let i = 0; i < 46; i++) c.lineTo(x + f.face * i * 26, G - 124 + Math.sin(i * .55 - this.t * .75 + j * Math.PI) * 58 * k); c.stroke(); } c.restore(); }
    }
    drawSpecial(c, p) {
      const R = p.o.R, t = this.t;
      if (p.k === 'pillar') {
        if (p.t < p.wait) { c.save(); c.globalAlpha = .35 + .4 * p.t / p.wait; c.fillStyle = R.col; c.beginPath(); c.ellipse(p.x, G + 4, p.w * (.5 + .6 * p.t / p.wait), 9, 0, 0, 7); c.fill(); c.restore(); return true; }
        const q = p.t - p.wait, L = p.life - p.wait, k = Math.min(1, q / 4) * K.clamp((L - q) / 9, 0, 1); if (k <= 0) return true; c.save();
        if (R.el === 'volt') { // สายฟ้าจากฟ้า
          c.globalCompositeOperation = 'lighter'; const rn = K.seed(p.seed * 100 + (q >> 1)); for (const [col, lw, al] of [[R.col, 26, .35], [R.col2, 11, .8], ['#ffffff', 5, 1]]) { c.strokeStyle = col; c.lineWidth = lw * k; c.globalAlpha = al * k; c.lineJoin = 'round'; const z = K.seed(p.seed * 100 + (q >> 1)); c.beginPath(); c.moveTo(p.x + (z() - .5) * 60, -20); for (let i = 1; i < 10; i++) c.lineTo(p.x + (z() - .5) * 74, -20 + i * (G + 20) / 10); c.lineTo(p.x, G); c.stroke(); } c.globalAlpha = .8 * k; c.lineWidth = 3; for (let j = 0; j < 4; j++) { c.beginPath(); let x = p.x, y = G - rn() * 200; c.moveTo(x, y); for (let i = 0; i < 4; i++) c.lineTo(x += (rn() - .5) * 80, y += (rn() - .4) * 40); c.stroke(); }
        } else { // เสาน้ำหัวนาค
          const h = 250 * Math.min(1, q / 5) * (q > L - 9 ? k : 1), w = p.w * .72; c.globalAlpha = .92; const wob = i => Math.sin(i * 1.1 + t * .45 + p.seed) * 7; c.fillStyle = '#0b6f86'; const col = (ww, o) => { c.beginPath(); c.moveTo(p.x - ww * 1.35 + o, G + 6); for (let i = 0; i <= 8; i++) c.lineTo(p.x - ww + wob(i) + o, G - h * i / 8); for (let i = 8; i >= 0; i--) c.lineTo(p.x + ww + wob(i) + o, G - h * i / 8); c.lineTo(p.x + ww * 1.35 + o, G + 6); c.closePath(); c.fill(); }; col(w, 0); c.fillStyle = R.col; col(w * .72, 3); c.fillStyle = R.col2; col(w * .24, -w * .3);
          c.strokeStyle = '#ffffffb0'; c.lineWidth = 3; for (let j = 0; j < 5; j++) { const y = G - ((j * 53 + t * 13) % Math.max(20, h)); c.beginPath(); c.ellipse(p.x + wob(j), y, w * .95, 7, 0, .2, 2.7); c.stroke(); }
          const X = p.x + wob(8), Y = G - h, z = w / 30 * p.o.face; c.translate(X, Y); c.scale(z, Math.abs(z)); c.lineJoin = 'round'; c.strokeStyle = '#063a48'; c.lineWidth = 5; c.fillStyle = R.col; c.beginPath(); c.moveTo(-28, 18); c.quadraticCurveTo(-40, -22, -12, -34); c.lineTo(-20, -66); c.lineTo(2, -40); c.quadraticCurveTo(30, -38, 50, -16); c.lineTo(46, -7); c.lineTo(22, -8); c.lineTo(44, 6); c.lineTo(32, 13); c.quadraticCurveTo(10, 8, 26, 22); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff'; for (const x of [26, 34, 42]) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x + 6, -8); c.lineTo(x + 3, 1); c.fill(); } c.fillStyle = '#ffe28a'; c.beginPath(); c.moveTo(6, -25); c.lineTo(22, -20); c.lineTo(9, -15); c.fill();
        }
        c.restore(); return true;
      }
      if (p.k === 'wrench') {
        c.save(); c.translate(p.x, G - p.y); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4; c.strokeStyle = R.col; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 30, t * .7, t * .7 + 3.6); c.stroke(); c.restore(); c.rotate(p.dir * p.t * .62); c.lineJoin = 'round';
        const shape = () => { c.beginPath(); c.moveTo(-7, -20); c.lineTo(-6, 20); c.quadraticCurveTo(-17, 26, -14, 38); c.lineTo(-5, 31); c.lineTo(5, 31); c.lineTo(14, 38); c.quadraticCurveTo(17, 26, 6, 20); c.lineTo(7, -20); c.quadraticCurveTo(18, -26, 13, -39); c.lineTo(5, -30); c.lineTo(-5, -30); c.lineTo(-13, -39); c.quadraticCurveTo(-18, -26, -7, -20); c.closePath(); }; shape(); c.strokeStyle = '#0b0708'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#b8c4d2'; c.fill(); c.fillStyle = '#f4f9ff'; c.fillRect(-3.5, -19, 3.5, 38); c.fillStyle = '#ff7a1a'; c.fillRect(-6, -7, 12, 14); c.restore(); return true;
      }
      if (p.k === 'twist') {
        const a = Math.min(1, p.t / 8) * K.clamp((p.life - p.t) / 10, 0, 1) * (p.n > 3 ? .6 : 1); c.save(); c.translate(p.x, G); for (let i = 0; i < 11; i++) { const k = i / 10, y = -k * 178, w = 17 + k * 47 + Math.sin(t * .3 + i) * 5, x = Math.sin(t * .22 + i * .6) * (5 + k * 13); c.globalAlpha = a * .62; c.fillStyle = i % 2 ? '#a56c1c' : R.col; c.beginPath(); c.ellipse(x, y, w, 12, 0, 0, 7); c.fill(); c.globalAlpha = a; c.strokeStyle = i % 3 ? R.col2 : '#7a4d10'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, w, 12, 0, t * .5 + i, t * .5 + i + 2.4); c.stroke(); } c.restore(); return true;
      }
      return false;
    }
    drawCine(c) {
      const { f, who } = this.cine, R = who.R, s = who.side ? -1 : 1, k = K.clamp(f / 7, 0, 1) * K.clamp((47 - f) / 6, 0, 1), W = K.W, y = 168, h = 176 * k; c.save(); c.translate(0, y + 88);
      c.beginPath(); c.moveTo(0, -h / 2 + 26 * s); c.lineTo(W, -h / 2 - 26 * s); c.lineTo(W, h / 2 - 26 * s); c.lineTo(0, h / 2 + 26 * s); c.closePath(); c.fillStyle = R.col; c.fill(); c.save(); c.clip(); c.fillStyle = '#0b0708'; c.globalAlpha = .82; c.fillRect(0, -140, W, 280); c.globalAlpha = 1;
      c.fillStyle = R.col; for (let i = 0; i < 26; i++) { const x = ((i * 137 + f * 46 * s) % (W + 300) + W + 300) % (W + 300) - 200; c.globalAlpha = .25 + (i % 4) * .18; c.fillRect(x, -110 + (i * 53) % 220, 90 + (i % 5) * 60, 2 + i % 4 * 2); } c.globalAlpha = 1;
      c.save(); c.translate(s > 0 ? W * .24 + f * 1.4 : W * .76 - f * 1.4, 436); c.scale(2.75 * s, 2.75); K.drawFighter(c, this.cine.doll, { light: -1 }); c.restore(); c.restore();
      if (k > .6) { c.font = 'italic 800 50px Kanit, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const x = s > 0 ? W * .63 : W * .37; let z = 50; const w = c.measureText(R.ultName).width; if (w > W * .54) { z = 50 * W * .54 / w; c.font = `italic 800 ${z}px Kanit, sans-serif`; } c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#0b0708'; c.strokeText(R.ultName, x, 8); c.fillStyle = '#fff6e6'; c.fillText(R.ultName, x, 8); } c.restore();
    }
    drawVS(c) {
      const W = K.W, H = K.H, k = Math.min(1, this.pf / 14), q = 1 - Math.pow(1 - k, 3), out = K.clamp((130 - this.pf) / 8, 0, 1), [d1, d2] = this.dolls, A1 = d1.R, B1 = d2.R; c.save(); c.fillStyle = '#0b0708'; c.fillRect(0, 0, W, H); c.globalAlpha = out;
      const half = (s, R, d, n) => { c.save(); c.translate(s * (1 - q) * W * .6, 0); c.beginPath(); s < 0 ? (c.moveTo(0, 0), c.lineTo(W * .57, 0), c.lineTo(W * .43, H), c.lineTo(0, H)) : (c.moveTo(W * .58, 0), c.lineTo(W, 0), c.lineTo(W, H), c.lineTo(W * .44, H)); c.closePath(); c.clip(); c.fillStyle = s < 0 ? '#8f101b' : '#1d1216'; c.fillRect(0, 0, W, H); c.globalAlpha *= .5; c.fillStyle = R.col; for (let i = 0; i < 12; i++) { c.beginPath(); const x = s < 0 ? W * .24 : W * .78, a = i / 12 * 6.28 + this.pf * .004; c.moveTo(x, 330); c.lineTo(x + Math.cos(a) * 900, 330 + Math.sin(a) * 900); c.lineTo(x + Math.cos(a + .2) * 900, 330 + Math.sin(a + .2) * 900); c.fill(); } c.globalAlpha /= .5; c.translate(s < 0 ? W * .23 : W * .77, 660); c.scale(-s * 2.55, 2.55); K.drawFighter(c, d, { light: -1 }); c.restore(); }; half(-1, A1, d1); half(1, B1, d2);
      const T = (t, x, y, z, al, col = '#fff6e6') => { c.font = `italic 800 ${z}px Kanit, sans-serif`; c.textAlign = al; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = '#0b0708'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }; const sl = (1 - q) * 300, P = 40 + (K.safe || 0); T(A1.name, P - sl, H - 74, 62, 'left'); T(A1.from, P - sl, H - 34, 22, 'left', '#ffd24a'); T(B1.name, W - P + sl, H - 74, 62, 'right'); T(B1.from, W - P + sl, H - 34, 22, 'right', '#ffd24a');
      if (this.pf > 12) { const z = this.pf < 20 ? 150 + (20 - this.pf) * 22 : 150; c.save(); c.translate(W / 2, H * .44); c.rotate(-.08); T('VS', 0, 50, z, 'center', '#ffd24a'); c.restore(); } T(this.o.title || this.stage.name, W / 2, 46, 26, 'center'); c.restore();
    }

    hud(c) {
      // เว้นมุมขวาบนไว้ให้ปุ่มหยุด (#bPause) แล้วเลื่อนแถบเลือดกับเวลาทั้งชุดมาทางซ้าย
      const W = K.W - 67, S = 22 + (K.safe || 0), bw = W / 2 - S - 52, F = (z, w = 800) => `${w === 800 ? 'italic ' : ''}${w} ${z}px Kanit, sans-serif`; c.save(); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
      const g = c.createLinearGradient(0, 0, 0, 116); g.addColorStop(0, 'rgba(8,2,4,.72)'); g.addColorStop(1, 'rgba(8,2,4,0)'); c.fillStyle = g; c.fillRect(0, 0, K.W, 116);
      const txt = (t, x, y, al, col) => { c.textAlign = al; c.lineWidth = 5; c.strokeStyle = '#0b0708'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
      const bar = (x, y, w, h, sk) => { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w + sk, y); c.lineTo(x + w - sk, y + h); c.lineTo(x - sk, y + h); c.closePath(); };
      for (const f of [this.a, this.e]) {
        c.save(); if (f.side) { c.translate(W, 0); c.scale(-1, 1); } const x = S, y = 17, h = 25, r = f.hp / f.max, rl = f.hpLag / f.max, low = r < .28; const sx = f.side ? 0 : 0;
        bar(x - 4, y - 4, bw + 8, h + 8, -5); c.fillStyle = '#0b0708'; c.fill(); bar(x, y, bw, h, -4); c.fillStyle = '#4a141a'; c.fill(); c.save(); c.clip();
        // เลือดหดเข้าหานาฬิกากลางจอ
        c.fillStyle = '#fff2d8'; c.fillRect(x + bw * (1 - rl) - 6, y, bw * rl + 12, h); const q = c.createLinearGradient(0, y, 0, y + h); const [c1, c2] = low ? (this.t % 20 < 10 ? ['#ff5a4a', '#c4101c'] : ['#ffb09a', '#e0303a']) : ['#ffd24a', '#e2261f']; q.addColorStop(0, c1); q.addColorStop(1, c2); c.fillStyle = q; c.fillRect(x + bw * (1 - r) - (r ? 6 : 0), y, bw * r + 12, h); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x, y + 3, bw, 4); c.restore();
        // เกจพลัง
        const ew = Math.min(bw * .62, bw - 178), ex = x + 6, ey = y + h + 41, eh = 13, full = f.en >= 100; bar(ex - 3, ey - 3, ew + 6, eh + 6, -3); c.fillStyle = '#0b0708'; c.fill(); bar(ex, ey, ew, eh, -2); c.fillStyle = '#2b2026'; c.fill(); c.save(); c.clip(); c.fillStyle = full ? (this.t % 12 < 6 ? '#fff' : f.R.col2) : f.R.col; c.fillRect(ex - 4, ey, (ew + 8) * f.en / 100, eh); if (!full) { c.fillStyle = '#0b0708'; for (const k of [.3, .6, .9]) c.fillRect(ex + ew * k, ey, 2.5, eh); } c.restore(); if (!f.side && this.need > 0 && this.need % 10 > 4) { c.strokeStyle = '#ff3b2e'; c.lineWidth = 3; bar(ex - 3, ey - 3, ew + 6, eh + 6, -3); c.stroke(); }
        if (f.gd < 99) { c.fillStyle = '#0b0708'; c.fillRect(ex, ey + 18, ew * .5 + 4, 7); c.fillStyle = f.gd < 35 ? '#ff5a4a' : '#9fd4ff'; c.fillRect(ex + 2, ey + 20, ew * .5 * Math.max(0, f.gd) / 100, 3); }
        for (let i = 0; i < 2; i++) { const px = x + bw - 14 - i * 26, py = y + h + 23; c.save(); c.translate(px, py); c.rotate(Math.PI / 4); c.fillStyle = '#0b0708'; c.fillRect(-10, -10, 20, 20); c.fillStyle = i < f.wins ? '#ffd24a' : '#4b3338'; c.fillRect(-6.5, -6.5, 13, 13); c.restore(); } c.restore();
        c.font = F(20); txt(f.R.name + (f.alt ? ' (เงา)' : ''), f.side ? W - S - 2 : S + 2, 72, f.side ? 'right' : 'left', '#fff6e6'); if (full) { c.font = F(19); txt('อัลติพร้อม', f.side ? W - S - ew - 18 : S + ew + 18, ey + 13, f.side ? 'right' : 'left', this.t % 20 < 10 ? '#ffd24a' : '#fff'); }
        if (f.combo > 1 && f.comboT > 0) { const X = f.side ? W - S - 6 : S + 6, z = 1 + Math.max(0, f.comboT - 62) * .05; c.save(); c.translate(X, 172); c.scale(z, z); c.font = F(56); txt(f.combo, 0, 0, f.side ? 'right' : 'left', f.R.col2); const w = c.measureText(f.combo).width; c.font = F(24); txt('คอมโบ', f.side ? -w - 14 : w + 14, 0, f.side ? 'right' : 'left', '#fff6e6'); c.restore(); }
      }
      const s = Math.ceil(this.time / 60); c.font = F(46); txt(String(s).padStart(2, '0'), W / 2 - 2, 50, 'center', s <= 10 && this.t % 30 < 15 ? '#ff5a4a' : '#fff6e6'); c.font = F(17); txt(K.fmt(this.score), W / 2, 78, 'center', '#ffd24a'); c.restore();
    }
    banner(c) {
      const W = K.W, p = this.phase, f = this.pf; let t, sub, k = 1, big = 0; if (p === 'intro') { if (f < 60) { t = this.a.wins === 1 && this.e.wins === 1 ? 'ยกตัดสิน' : `ยกที่ ${this.round}`; sub = this.stage.name; k = Math.min(1, f / 8) * Math.min(1, (60 - f) / 6); } else { t = 'สู้!'; k = Math.min(1, (f - 60) / 5); } }
      else if (p === 'ko' && f < (this.winner === this.a ? 250 : 130)) { if (this.koBy === 'time') { t = 'หมดเวลา'; sub = this.winner ? `${this.winner.R.name} ชนะยกนี้` : 'เสมอ แข่งยกนี้ใหม่'; } else if (f < 56) { t = 'K.O.'; big = 1; } else if (f > 77 && this.winner === this.a) { t = K.TAUNT; sub = this.winner.R.name; k = Math.min(1, (f - 77) / 5); } else { t = `${this.winner.R.name} ชนะ`; sub = this.winner === this.a && this.winner.hp >= this.winner.max - .5 ? 'ไร้รอยแผล' : ''; } if (t !== K.TAUNT) k = Math.min(1, f / 5); }
      if (!t || k <= 0) return; c.save(); c.translate(W / 2, t === K.TAUNT ? 164 : 236); c.globalAlpha = k; c.fillStyle = 'rgba(143,16,27,.92)'; c.beginPath(); c.moveTo(-W * .6, -44 * k + 16); c.lineTo(W * .6, -44 * k - 16); c.lineTo(W * .6, 44 * k - 16); c.lineTo(-W * .6, 44 * k + 16); c.fill(); c.rotate(-Math.atan2(32, W * 1.2)); const z = 1 + (1 - k) * 1.2; c.scale(z, z); c.textAlign = 'center'; c.lineJoin = 'round'; let px = big ? 168 : 72; c.font = `italic 800 ${px}px Kanit, sans-serif`; const w = c.measureText(t).width; if (w > W * .84) { px *= W * .84 / w; c.font = `italic 800 ${px}px Kanit, sans-serif`; } const y = big ? 58 : sub ? 17 : 24; c.lineWidth = big ? 30 : 15; c.strokeStyle = '#0b0708'; c.strokeText(t, 0, y); c.fillStyle = big ? '#ffd24a' : '#fff6e6'; c.fillText(t, 0, y); if (sub) { c.font = '500 21px Kanit, sans-serif'; c.lineWidth = 6; c.strokeText(sub, 0, 52); c.fillStyle = '#ffd24a'; c.fillText(sub, 0, 52); } c.restore();
    }
  };
}
