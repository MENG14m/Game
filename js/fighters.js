'use strict';
// นักสู้: ข้อมูล, ท่า (keyframe + IK) และการวาด
{
  // ---------- รายชื่อนักสู้ (ตัวละครออกแบบใหม่ทั้งหมด) ----------
  K.ROSTER = {
    sing: {
      name: 'สิงห์คำ', en: 'SING KHAM', from: 'มวยป่าแดนสยาม', home: 'jungle', col: '#ff6a1a', col2: '#ffd24a', pitch: 165, say: .5,
      s: 1.02, m: 1, hp: 1.06, pow: 1.08, spd: 1.08, stat: [7, 7, 8],
      sk: 'rush', skName: 'เข่าลอยพยัคฆ์', ult: 'barrage', ultName: 'พยัคฆ์คลั่งแปดทิศ', el: 'fire',
      bio: 'เข้าไว ต่อเนื่องหนัก สกิลพุ่งเข่าทะลุระยะ',
      skin: '#b8703d', skinL: '#e09a5e', skinD: '#7a4224', shirt: null, pants: '#b5121f', trim: '#f2b632', glove: '#e8d9b8', boot: null, hair: '#16100e'
    },
    wei: {
      name: 'เว่ยเถี่ย', en: 'WEI TIE', from: 'ผู้พิทักษ์กำแพงเมืองจีน', home: 'wall', col: '#19c7a0', col2: '#d8fff0', pitch: 135, say: .35,
      s: 1.04, m: 1.1, hp: 1.03, pow: .98, spd: .96, stat: [8, 7, 6],
      sk: 'proj', skName: 'ฝ่ามือมังกรหยก', ult: 'beam', ultName: 'มังกรหยกทลายฟ้า', el: 'jade',
      bio: 'คุมระยะด้วยพลังลมปราณ ยิงไกลกดดันคู่ต่อสู้',
      skin: '#d79d6c', skinL: '#f3c795', skinD: '#965f3c', shirt: '#7c4a22', pants: '#1f2f2b', trim: '#c9963a', glove: '#5a3318', boot: '#120d0b', hair: '#1a1412'
    },
    gorak: {
      name: 'โกรัค', en: 'GORAK', from: 'อสูรแห่งถ้ำน้ำแข็ง', home: 'cave', col: '#5ad1ff', col2: '#eafcff', pitch: 95, say: .1,
      s: 1.13, m: 1.42, hp: 1.2, pow: 1.17, spd: .88, stat: [10, 10, 3],
      sk: 'quake', skName: 'ทุบธรณีเยือกแข็ง', ult: 'quakes', ultName: 'หิมะถล่มกลืนโลก', el: 'ice',
      bio: 'ช้าแต่หนักและอึดที่สุด ทุบพื้นส่งคลื่นน้ำแข็ง',
      skin: '#7f98ab', skinL: '#b5cddb', skinD: '#475d70', shirt: null, pants: '#3a2a20', trim: '#8c6a48', glove: '#33241b', boot: '#2a1d16', hair: '#e6edf2'
    },
    vesna: {
      name: 'เวสนา', en: 'VESNA', from: 'หน่วยล่าแห่งเมืองหิมะ', home: 'town', col: '#ff3f7a', col2: '#ffe0ea', pitch: 260, say: 1.05,
      s: .98, m: .84, hp: 1.05, pow: 1.2, spd: 1.2, stat: [5, 6, 10],
      sk: 'spin', skName: 'พายุแข้งเหมันต์', ult: 'barrage', ultName: 'ล่าสังหารสิบสี่คมหิมะ', el: 'snow',
      bio: 'เร็วที่สุด เตะหมุนโดนหลายครั้งในท่าเดียว',
      skin: '#e8b598', skinL: '#ffdac4', skinD: '#a86d58', shirt: '#232a3d', pants: '#171a26', trim: '#c81e4a', glove: '#0f1119', boot: '#0c0d13', hair: '#d9dee8'
    },
    krod: {
      name: 'โครธัน', en: 'KRODHAN', from: 'จ้าวแห่งความพิโรธ', home: 'final', col: '#ff1d2e', col2: '#ffb199', pitch: 78, say: .1,
      s: 1.16, m: 1.28, hp: 1.1, pow: 1.08, spd: .95, stat: [9, 9, 6], boss: true,
      sk: 'proj', skName: 'เพลิงโลหิต', ult: 'beam', ultName: 'พิโรธดับสูญ', el: 'blood',
      bio: 'บอสสุดท้าย ชนะเส้นทางนักสู้เพื่อปลดล็อก',
      skin: '#4a2226', skinL: '#7d3a3c', skinD: '#250d10', shirt: '#1b1418', pants: '#1b1418', trim: '#c4152a', glove: '#120c0f', boot: '#120c0f', hair: '#0d0709'
    }
  };
  K.IDS = ['sing', 'wei', 'gorak', 'vesna', 'krod']; // ตัวเพิ่มเติมอยู่ใน fighters2.js
  K.SKIN = {}; // ส่วนวาดเฉพาะตัวของนักสู้ที่เพิ่มภายหลัง

  // ---------- ท่าทาง ----------
  // h=สะโพก t=เอียงลำตัว n=ก้มหัว a/b=เท้าหน้า/หลัง c/d=มือหน้า/หลัง r=หมุนทั้งตัว (y ขึ้นบน)
  const IDLE = { hx: 0, hy: 84, t: 12, n: 0, ax: 34, ay: 0, bx: -34, by: 0, cx: 50, cy: 150, dx: 28, dy: 142, r: 0 };
  const CROUCH = { ...IDLE, hy: 50, t: 24, n: -8, ax: 40, bx: -36, cx: 54, cy: 112, dx: 34, dy: 104 };
  const JUMP = { ...IDLE, hy: 94, t: 16, ax: 26, ay: 44, bx: -14, by: 26, cx: 44, cy: 152, dx: 14, dy: 140 };
  const P = K.POSES = {
    idle: IDLE, crouch: CROUCH, jump: JUMP,
    block: { ...IDLE, hy: 78, t: -2, n: 10, ax: 26, bx: -38, cx: 30, cy: 168, dx: 24, dy: 146 },
    cblock: { ...CROUCH, t: 10, n: 10, cx: 36, cy: 126, dx: 30, dy: 104 },
    charge: { ...IDLE, hy: 68, t: 2, n: -10, ax: 48, bx: -48, cx: 36, cy: 96, dx: -36, dy: 92 },
    hit: { ...IDLE, hx: -8, hy: 80, t: -20, n: -22, cx: 36, cy: 128, dx: -12, dy: 112 },
    hitlow: { ...IDLE, hx: -8, hy: 74, t: 38, n: 20, cx: 40, cy: 92, dx: 24, dy: 86 },
    launch: { ...IDLE, hy: 78, t: -14, n: -20, ax: 34, ay: 18, bx: 12, by: -4, cx: 46, cy: 168, dx: 22, dy: 186, r: -66 },
    down: { ...IDLE, hy: 13, t: 0, n: -6, ax: 12, ay: -80, bx: -2, by: -84, cx: -10, cy: 42, dx: 26, dy: 60, r: -88 },
    getup: { ...CROUCH, hy: 40, t: 46, n: -10, cx: 50, cy: 30, dx: 30, dy: 60 },
    stun: { ...IDLE, hy: 76, t: 20, n: 26, cx: 34, cy: 84, dx: 8, dy: 80 },
    win: { ...IDLE, hy: 88, t: -4, n: -14, ax: 24, bx: -22, cx: 26, cy: 98, dx: 8, dy: 218 },
    dash: { ...IDLE, hy: 74, t: 32, n: -12, ax: 44, ay: 10, bx: -48, by: 14, cx: 40, cy: 118, dx: -22, dy: 112 },
    back: { ...IDLE, hy: 78, t: -14, n: 6, ax: 44, ay: 12, bx: -24, by: 4, cx: 40, cy: 146, dx: 22, dy: 140 }
  };
  // ท่าโจมตี: k = [เฟรม, ท่า], a = ช่วงเฟรมที่โดน, box = [x, y, กว้าง, สูง]
  const w = (b, o) => ({ ...b, ...o });
  K.MOVES = {
    p1: { dur: 16, a: [4, 7], box: [20, 116, 78, 48], dmg: 4, st: 15, kb: 3.4, tip: 'c', type: 'punch', next: 'p2', k: [[0, w(IDLE, { t: 6, cx: 30, dx: 26 })], [4, w(IDLE, { hx: 8, t: 20, cx: 94, cy: 154, dx: 20, dy: 148 })], [10, IDLE]] },
    p2: { dur: 18, a: [5, 8], box: [20, 112, 88, 52], dmg: 5, st: 16, kb: 4, tip: 'd', type: 'punch', next: 'p3', step: 4, k: [[0, w(IDLE, { t: 2, dx: 4, dy: 138 })], [5, w(IDLE, { hx: 14, hy: 80, t: 27, bx: -24, by: 0, cx: 30, cy: 146, dx: 102, dy: 150 })], [12, IDLE]] },
    p3: { dur: 30, a: [8, 12], box: [16, 100, 92, 80], dmg: 9, st: 24, kb: 9, tip: 'd', type: 'punch', heavy: 1, step: 7, k: [[0, w(IDLE, { hx: -8, hy: 72, t: -4, dx: -26, dy: 104 })], [6, w(IDLE, { hx: -4, hy: 68, t: 4, dx: -22, dy: 92 })], [8, w(IDLE, { hx: 24, hy: 80, t: 32, bx: -20, cx: 26, cy: 128, dx: 104, dy: 160 })], [17, w(IDLE, { hx: 24, hy: 78, t: 38, bx: -18, dx: 92, dy: 176 })], [23, IDLE]] },
    k1: { dur: 27, a: [8, 12], box: [16, 92, 104, 76], dmg: 9, st: 20, kb: 7, tip: 'b', type: 'kick', next: 'k2', step: 3, k: [[0, w(IDLE, { t: 4, bx: -14, by: 14 })], [5, w(IDLE, { hy: 88, t: -8, ax: 14, bx: 32, by: 66, cx: 40, dx: 6, dy: 136 })], [8, w(IDLE, { hx: 8, hy: 94, t: -28, n: 14, ax: 12, bx: 108, by: 140, cx: 20, cy: 150, dx: -40, dy: 118 })], [14, w(IDLE, { hx: 8, hy: 92, t: -20, ax: 14, bx: 84, by: 104, cx: 24, dx: -34, dy: 116 })], [19, IDLE]] },
    k2: { dur: 32, a: [9, 13], box: [10, 96, 114, 90], dmg: 11, st: 26, kb: 10, up: 7, tip: 'a', type: 'kick', heavy: 1, step: 8, k: [[0, w(IDLE, { hy: 76, t: 20, ax: 10, bx: -10 })], [5, w(IDLE, { hy: 88, t: 6, ax: 30, ay: 60, bx: 0, cx: -10, cy: 130, dx: -30, dy: 130 })], [9, w(IDLE, { hx: 8, hy: 98, t: -36, n: 18, ax: 106, ay: 168, bx: 2, cx: -20, cy: 128, dx: -46, dy: 140 })], [16, w(IDLE, { hx: 8, hy: 92, t: -20, ax: 80, ay: 86, bx: 0 })], [23, IDLE]] },
    up: { dur: 36, a: [6, 13], box: [8, 96, 74, 130], dmg: 10, st: 30, kb: 4, up: 13, tip: 'd', type: 'punch', heavy: 1, step: 4, k: [[0, w(CROUCH, { dx: 4, dy: 62 })], [5, w(CROUCH, { hy: 46, dx: 20, dy: 58 })], [7, w(IDLE, { hx: 14, hy: 100, t: 2, n: -16, ax: 30, bx: -14, by: 12, cx: 20, cy: 118, dx: 46, dy: 226 })], [19, w(IDLE, { hx: 14, hy: 96, t: 0, n: -14, bx: -14, cx: 22, cy: 116, dx: 38, dy: 214 })], [27, IDLE]] },
    sweep: { dur: 34, a: [8, 13], box: [10, 0, 116, 44], dmg: 7, st: 26, kb: 5, up: 5, tip: 'b', type: 'kick', low: 1, k: [[0, w(CROUCH, { hy: 44, bx: -20, by: 6 })], [8, w(CROUCH, { hx: -8, hy: 40, t: -14, n: 16, ax: 4, bx: 110, by: 6, cx: 16, cy: 90, dx: -44, dy: 40 })], [15, w(CROUCH, { hx: -8, hy: 40, t: -10, ax: 4, bx: 98, by: 6, dx: -42, dy: 40 })], [24, CROUCH]] },
    ap: { dur: 26, a: [5, 16], box: [10, 60, 78, 80], dmg: 7, st: 18, kb: 5, tip: 'd', type: 'punch', air: 1, k: [[0, w(JUMP, { dx: -16, dy: 160 })], [5, w(JUMP, { t: 38, cx: 20, dx: 84, dy: 100 })], [18, JUMP]] },
    ak: { dur: 30, a: [6, 20], box: [10, 14, 92, 86], dmg: 9, st: 22, kb: 6, tip: 'b', type: 'kick', air: 1, heavy: 1, k: [[0, w(JUMP, { bx: 14, by: 60 })], [6, w(JUMP, { t: -12, ax: 4, ay: 58, bx: 92, by: 38, cx: 30, cy: 140, dx: -30, dy: 130 })], [22, JUMP]] },
    // --- สกิล ---
    rush: { dur: 38, a: [7, 22], box: [10, 60, 74, 90], dmg: 17, st: 32, kb: 8, up: 9, tip: 'b', type: 'skill', heavy: 1, k: [[0, w(CROUCH, { dx: -10, dy: 90 })], [7, w(IDLE, { hx: 10, hy: 104, t: -10, n: 6, ax: -26, ay: 26, bx: 30, by: 66, cx: 52, cy: 166, dx: 44, dy: 156 })], [23, w(IDLE, { hx: 8, hy: 96, t: 0, ax: -10, ay: 14, bx: 28, by: 56 })], [31, IDLE]] },
    proj: { dur: 40, a: [99, 99], box: [0, 0, 0, 0], dmg: 15, st: 26, kb: 8, tip: 'c', type: 'skill', fire: 14, k: [[0, w(IDLE, { hy: 70, t: 4, ax: 42, bx: -44, cx: -6, cy: 104, dx: -26, dy: 98 })], [11, w(IDLE, { hy: 66, t: -4, ax: 44, bx: -46, cx: -12, cy: 106, dx: -32, dy: 98 })], [14, w(IDLE, { hx: 14, hy: 70, t: 24, ax: 54, bx: -46, cx: 98, cy: 132, dx: 94, dy: 116 })], [28, w(IDLE, { hx: 12, hy: 72, t: 20, ax: 52, bx: -44, cx: 88, cy: 132, dx: 84, dy: 118 })], [34, IDLE]] },
    quake: { dur: 50, a: [99, 99], box: [0, 0, 0, 0], dmg: 19, st: 34, kb: 6, up: 11, tip: 'd', type: 'skill', slam: 20, k: [[0, w(IDLE, { hy: 74, t: 0, cx: 10, cy: 180, dx: -10, dy: 180 })], [13, w(IDLE, { hy: 96, t: -18, n: -12, cx: -6, cy: 226, dx: -20, dy: 220 })], [20, w(IDLE, { hx: 14, hy: 50, t: 66, n: -20, ax: 50, bx: -44, cx: 74, cy: 14, dx: 62, dy: 16 })], [36, w(IDLE, { hx: 14, hy: 52, t: 60, ax: 50, bx: -44, cx: 70, cy: 18, dx: 58, dy: 22 })], [44, IDLE]] },
    spin: { dur: 46, a: [6, 36], box: [-20, 76, 116, 74], dmg: 8, st: 24, kb: 3.4, up: 3, tip: 'b', type: 'skill', multi: 8, spin: 1, k: [[0, w(CROUCH, {})], [6, w(IDLE, { hy: 104, t: -10, ax: 4, ay: 26, bx: 104, by: 112, cx: 30, cy: 150, dx: -30, dy: 150 })], [37, w(IDLE, { hy: 96, t: 0, ax: 10, ay: 10, bx: 70, by: 70 })], [42, IDLE]] }
  };
  const KEYS = Object.keys(IDLE);
  K.sample = (keys, f) => {
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= f) i++;
    return keys[i][1];
  };
  K.blend = (cur, to, t) => { for (const k of KEYS) cur[k] += (to[k] - cur[k]) * t; return cur; };

  // ---------- IK ----------
  const RAD = Math.PI / 180;
  const ik = (a, b, l1, l2, s) => {
    let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01; const mx = l1 + l2 - .5;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } if (d < 14) { dx *= 14 / d; dy *= 14 / d; d = 14; }
    const p = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - p * p));
    return { j: { x: a.x + dx * p / d - dy / d * h * s, y: a.y + dy * p / d + dx / d * h * s }, e: { x: a.x + dx, y: a.y + dy } };
  };
  // คำนวณตำแหน่งข้อต่อ (ผลลัพธ์ y ลงล่างแบบ canvas, จุด 0,0 = พื้นใต้ตัว)
  K.rig = p => {
    const t = p.t * RAD, hip = { x: p.hx, y: p.hy }, chest = { x: p.hx + 58 * Math.sin(t), y: p.hy + 58 * Math.cos(t) };
    const ht = (p.t * .4 + p.n) * RAD, head = { x: chest.x + 27 * Math.sin(ht) + 3, y: chest.y + 27 * Math.cos(ht) };
    const ct = Math.cos(t), st = Math.sin(t), sh = (o, u) => ({ x: chest.x + o * ct + u * st, y: chest.y - o * st + u * ct });
    const sa = sh(9, -5), sb = sh(-9, -6), ha = { x: hip.x + 6, y: hip.y - 2 }, hb = { x: hip.x - 6, y: hip.y - 2 };
    const la = ik(ha, { x: p.ax, y: p.ay + 9 }, 47, 45, 1), lb = ik(hb, { x: p.bx, y: p.by + 9 }, 47, 45, 1);
    const aa = ik(sa, { x: p.cx, y: p.cy }, 35, 35, -1), ab = ik(sb, { x: p.dx, y: p.dy }, 35, 35, -1);
    const R = { hip, chest, head, sa, sb, ha, hb, ka: la.j, fa: la.e, kb: lb.j, fb: lb.e, ea: aa.j, wa: aa.e, eb: ab.j, wb: ab.e };
    const r = p.r * RAD, c = Math.cos(r), s = Math.sin(r);
    for (const k in R) { const q = R[k], x = q.x - p.hx, y = q.y - p.hy; R[k] = { x: p.hx + x * c + y * s, y: -(p.hy - x * s + y * c) }; }
    R.ta = p.t * RAD + r; R.th = ht + r; R.plA = p.ay < 4 && Math.abs(p.r) < 20; R.plB = p.by < 4 && Math.abs(p.r) < 20;
    return R;
  };

  const INK = '#0b0708';
  // ---------- ผ้า/ผม: โซ่ verlet ----------
  const CHAINS = {
    sing: [{ at: 'head', o: [-15, -8], n: 5, l: 9, w: [4, 2], c: '#f2b632', c2: '#b5121f' }],
    wei: [{ at: 'hip', o: [-10, -4], n: 6, l: 11, w: [8, 5], c: '#b3121d' }, { at: 'head', o: [-9, -20], n: 4, l: 8, w: [5, 2], c: '#1a1412' }],
    gorak: [],
    vesna: [{ at: 'head', o: [-12, -12], n: 7, l: 9, w: [7, 2], c: '#d9dee8' }, { at: 'hip', o: [-9, -4], n: 5, l: 10, w: [11, 14], c: '#232a3d', edge: '#c81e4a' }],
    krod: [{ at: 'chest', o: [-15, 0], n: 8, l: 14, w: [16, 34], c: '#6d0c18', edge: '#2a0509' }]
  };
  K.CHAINS = CHAINS; K.w = w; K.INK = INK;
  const anchor = (R, d, k) => { const p = R[d.at], a = d.at === 'head' ? R.th : R.ta, c = Math.cos(a), s = Math.sin(a); return { x: p.x + (d.o[0] * c - d.o[1] * s) * k, y: p.y + (d.o[0] * s + d.o[1] * c) * k }; };
  K.stepCloth = (f, wind = 0) => {
    const def = CHAINS[f.id], s = f.R.s;
    if (!f.ch) f.ch = def.map(() => null);
    def.forEach((d, i) => {
      const a = anchor(f.rigd, d, 1), ax = f.x + a.x * s * f.face, ay = -f.y + a.y * s; let c = f.ch[i];
      if (!c || Math.abs(c[0].x - ax) > 160) c = f.ch[i] = Array.from({ length: d.n }, (_, j) => ({ x: ax - f.face * j * d.l * .5, y: ay + j * d.l * .8, px: ax, py: ay + j * d.l * .8 }));
      for (let j = 1; j < d.n; j++) {
        const q = c[j], vx = (q.x - (q.px ?? q.x)) * .9, vy = (q.y - (q.py ?? q.y)) * .9; q.px = q.x; q.py = q.y;
        q.x += K.clamp(vx, -22, 22) + wind * (.6 + Math.random() * .8); q.y += K.clamp(vy, -22, 22) + .55; if (q.y > -2) q.y = -2;
      }
      c[0].x = c[0].px = ax; c[0].y = c[0].py = ay;
      for (let it = 0; it < 2; it++) for (let j = 1; j < d.n; j++) {
        const p = c[j - 1], q = c[j], dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, k = (L - d.l * s) / L;
        if (j === 1) { q.x -= dx * k; q.y -= dy * k; } else { q.x -= dx * k * .6; q.y -= dy * k * .6; p.x += dx * k * .4; p.y += dy * k * .4; }
      }
    });
  };

  // ---------- วาด ----------
  const seg = (c, p, q, a, b, m) => {
    const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, g = Math.atan2(dy, dx), mx = p.x + dx * .42, my = p.y + dy * .42;
    c.moveTo(p.x + nx * a, p.y + ny * a); c.quadraticCurveTo(mx + nx * m, my + ny * m, q.x + nx * b, q.y + ny * b);
    c.arc(q.x, q.y, b, g + Math.PI / 2, g - Math.PI / 2, true);
    c.quadraticCurveTo(mx - nx * m, my - ny * m, p.x - nx * a, p.y - ny * a); c.arc(p.x, p.y, a, g - Math.PI / 2, g + Math.PI / 2, true); c.closePath();
  };
  const mix = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const poly = (c, a) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); };

  /** f: {id,x,y,face,rigd,ch,R}; o: {tint, alpha, dark, flip, light} */
  K.drawFighter = (c, f, o = {}) => {
    const L = f.R, R = f.rigd, id = f.id, m = L.m, T = o.tint, C = T ? () => T : x => x, lx = (o.light ?? -1) * f.face * .5;
    c.save(); c.translate(f.x, -f.y); if (o.alpha != null) c.globalAlpha *= o.alpha;
    c.scale(L.s * f.face * (f.turn ?? 1), L.s); c.lineJoin = c.lineCap = 'round';
    const line = o.flat ? null : T || INK;
    // แขนขา: เส้นขอบก่อน แล้วระบายสี แล้วแสงด้านบน
    const limb = parts => {
      if (line) { c.strokeStyle = line; c.lineWidth = 5; c.beginPath(); for (const s of parts) seg(c, ...s); c.stroke(); }
      for (const s of parts) { c.fillStyle = C(s[5]); c.beginPath(); seg(c, ...s); c.fill(); }
      if (!T) for (const s of parts) if (s[6]) { const k = s[2] * .34, off = q => ({ x: q.x + lx * k, y: q.y - k * .75 }); c.fillStyle = s[6]; c.beginPath(); seg(c, off(s[0]), off(s[1]), s[2] * .5, s[3] * .45, s[4] * .5); c.fill(); }
    };
    // ผ้า/ผมด้านหลัง
    if (f.ch) CHAINS[id].forEach((d, i) => {
      const ch = f.ch[i]; if (!ch) return; const pt = ch.map(q => ({ x: (q.x - f.x) * f.face / L.s, y: (q.y + f.y) / L.s }));
      const side = z => pt.map((q, j) => { const a = pt[Math.max(0, j - 1)], b = pt[Math.min(pt.length - 1, j + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ww = K.lerp(d.w[0], d.w[1], j / (pt.length - 1)) / 2; return [q.x - dy / l * ww * z, q.y + dx / l * ww * z]; });
      const A = side(1), B = side(-1).reverse();
      c.beginPath(); [...A, ...B].forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
      if (line) { c.strokeStyle = line; c.lineWidth = 4; c.stroke(); } c.fillStyle = C(d.c); c.fill();
      if (!T && (d.edge || d.c2)) { c.strokeStyle = d.edge || d.c2; c.lineWidth = d.edge ? 3 : 1.6; c.beginPath(); (d.edge ? A : pt.map(q => [q.x, q.y])).forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
    });

    const dk = { sing: ['#7a4224', '#6e0b14'], wei: ['#4a2b14', '#101a18'], gorak: ['#52687a', '#241912'], vesna: ['#141927', '#0d0f17'], krod: ['#0e0a0c', '#0e0a0c'] }[id] || [L.shirtD, L.pantsD];
    const X = K.SKIN[id] || {}; let H;
    const sleeve = L.shirt;
    const arm = (s, e, wr, far) => {
      const up = sleeve ? (far ? dk[0] : sleeve) : far ? L.skinD : L.skin, lo = id === 'wei' || id === 'vesna' || id === 'krod' || L.long ? (far ? dk[0] : id === 'krod' ? '#2a1e24' : sleeve) : far ? L.skinD : L.skin;
      const hu = far ? null : sleeve ? { wei: '#a9692f', vesna: '#3f4a6b', krod: '#46323b' }[id] || L.shirtL : L.skinL;
      limb([[s, e, 10.5 * m, 8 * m, 11.5 * m, up, hu], [e, wr, 8.4 * m, 6.4 * m, 9.6 * m, lo, hu]]);
      if (id === 'sing') { limb([[mix(s, e, .5), mix(s, e, .62), 10.6, 10.4, 10.6, L.pants]]); limb([[mix(e, wr, .35), wr, 8.6, 8, 8.8, far ? '#a89a7c' : L.glove, far ? null : '#fffaf0']]); if (!T) { c.strokeStyle = '#8d7a56'; c.lineWidth = 1.3; for (const k of [.5, .68, .86]) { const q = mix(e, wr, k), dx = wr.y - e.y, dy = e.x - wr.x, l = Math.hypot(dx, dy) || 1; c.beginPath(); c.moveTo(q.x + dx / l * 7, q.y + dy / l * 7); c.lineTo(q.x - dx / l * 7, q.y - dy / l * 7); c.stroke(); } } }
      if (id === 'wei' || id === 'krod' || id === 'gorak') limb([[mix(e, wr, .3), mix(e, wr, .92), 9.6 * m, 7.8 * m, 9.8 * m, id === 'krod' ? (far ? '#5c0a14' : L.trim) : far ? '#2f1a0c' : L.glove, far ? null : id === 'wei' ? L.trim : id === 'krod' ? '#ff5a5a' : '#6b4d38']]);
      X.arm && X.arm(H, s, e, wr, far);
      // กำปั้น
      const g = Math.atan2(wr.y - e.y, wr.x - e.x), z = (id === 'vesna' ? 7.4 : 8.6) * Math.min(m, 1.3), fc = { x: wr.x + Math.cos(g) * z * .7, y: wr.y + Math.sin(g) * z * .7 };
      c.save(); c.translate(fc.x, fc.y); c.rotate(g); c.beginPath(); c.roundRect(-z, -z * .92, z * 2, z * 1.84, z * .55);
      if (line) { c.strokeStyle = line; c.lineWidth = 4.5; c.stroke(); } const fcol = id === 'sing' ? L.glove : id === 'krod' || id === 'vesna' || L.gloved ? L.glove : L.skin; c.fillStyle = C(far && !T ? (id === 'sing' ? '#a89a7c' : id === 'wei' || id === 'gorak' || (K.SKIN[id] && !L.gloved) ? L.skinD : fcol) : fcol); c.fill();
      if (!T) { c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.4; c.beginPath(); for (const y of [-.4, .05, .5]) { c.moveTo(z * .25, z * y); c.lineTo(z * .95, z * y); } c.stroke(); if (id === 'krod') { c.fillStyle = L.trim; for (const y of [-.6, 0, .6]) { poly(c, [z * .8, z * (y - .25), z * 1.7, z * y, z * .8, z * (y + .25)]); c.fill(); } } }
      c.restore();
    };
    const leg = (h, k, ft, planted, far) => {
      const bare = !L.pants || id === 'sing' || id === 'gorak' || L.bare, sk = far ? L.skinD : L.skin, pc = far ? dk[1] : L.pants, hi = far ? null : bare ? L.skinL : { wei: '#35504a', vesna: '#30364f', krod: '#3b2c34' }[id] || L.pantsL;
      const loose = id === 'wei' ? 1.18 : L.loose || 1;
      // เท้า
      const g = planted ? 0 : Math.atan2(ft.y - k.y, ft.x - k.x) - Math.PI / 2 + .55, fl = (id === 'gorak' ? 25 : 21) * Math.min(1.15, .6 + m * .4);
      c.save(); c.translate(ft.x, ft.y); c.rotate(g); c.beginPath(); c.moveTo(-8, -6); c.lineTo(5, -7); c.quadraticCurveTo(fl * .7, -2, fl, 4); c.quadraticCurveTo(fl + 2, 9, fl - 3, 9); c.lineTo(-9, 9); c.quadraticCurveTo(-12, 2, -8, -6); c.closePath();
      if (line) { c.strokeStyle = line; c.lineWidth = 5; c.stroke(); } c.fillStyle = C(L.boot || sk); c.fill();
      if (!T && !far) { c.strokeStyle = L.boot ? 'rgba(255,255,255,.22)' : L.skinL; c.lineWidth = 2; c.beginPath(); c.moveTo(3, -4); c.quadraticCurveTo(fl * .6, 0, fl - 3, 5); c.stroke(); } c.restore();
      limb([[h, k, 14.5 * m * loose, 10.5 * m * loose, 15.5 * m * loose, bare ? sk : pc, hi], [k, ft, 10.4 * m * loose, (id === 'wei' ? 9 : 6.6) * m, 12.5 * m * loose, bare ? sk : pc, hi]]);
      if (id === 'sing') { limb([[mix(k, ft, .72), ft, 8.4, 8, 8.4, far ? '#6e0b14' : L.pants, far ? null : '#e2323c']]); const e = mix(h, k, .66); limb([[h, e, 16, 18, 16.5, pc, far ? null : '#e2323c']]); if (!T) { const dx = k.x - h.x, dy = k.y - h.y, l = Math.hypot(dx, dy) || 1; c.strokeStyle = far ? '#8a641a' : L.trim; c.lineWidth = 4; c.beginPath(); c.moveTo(e.x - dy / l * 17, e.y + dx / l * 17); c.quadraticCurveTo(e.x + dx / l * 7, e.y + dy / l * 7, e.x + dy / l * 17, e.y - dx / l * 17); c.stroke(); } }
      X.leg && X.leg(H, h, k, ft, far);
      if (id === 'gorak') { limb([[mix(k, ft, .45), ft, 14.5, 12, 14, far ? '#241912' : '#4a372a', far ? null : '#8c6a48']]); limb([[h, mix(h, k, .62), 21, 24, 22, pc, far ? null : '#5a4433']]); }
      if (id === 'wei') limb([[mix(k, ft, .55), ft, 9.6, 8.8, 10, L.boot, far ? null : '#3a2a22']]);
      if (id === 'vesna') { limb([[mix(k, ft, .1), ft, 9.8, 6.8, 10.4, L.boot, far ? null : '#343a52']]); if (!T && !far) { c.strokeStyle = L.trim; c.lineWidth = 2.6; const q = mix(k, ft, .12), dx = ft.x - k.x, dy = ft.y - k.y, l = Math.hypot(dx, dy) || 1; c.beginPath(); c.moveTo(q.x - dy / l * 9, q.y + dx / l * 9); c.lineTo(q.x + dy / l * 9, q.y - dx / l * 9); c.stroke(); } }
      if (id === 'krod') { limb([[mix(k, ft, .08), mix(k, ft, .9), 14, 10, 14, far ? '#4a0811' : '#8e0f1f', far ? null : '#ff4a4a']]); c.beginPath(); c.arc(k.x, k.y, 10, 0, 7); if (line) { c.lineWidth = 3; c.strokeStyle = line; c.stroke(); } c.fillStyle = C(far ? '#1b1418' : '#3b2c34'); c.fill(); }
    };

    const st = (w = 5) => { if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } };
    const fill = x => { c.fillStyle = C(x); c.fill(); };
    const dl = (w, col, ...pts) => { if (T) return; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const p of pts) { c.moveTo(p[0], p[1]); p.length === 4 ? c.lineTo(p[2], p[3]) : c.quadraticCurveTo(p[2], p[3], p[4], p[5]); } c.stroke(); };
    H = { c, L, T, m, f, limb, st, fill, dl, shape: (col, a, w = 4) => { poly(c, a); st(w); fill(col); }, flat: (col, a) => { if (T) return; poly(c, a); c.fillStyle = col; c.fill(); }, dot: (col, x, y, q, w) => { c.beginPath(); c.arc(x, y, q, 0, 7); if (w) st(w); if (!T || w) fill(col); }, mix };
    if (X.back) { c.save(); c.translate(R.head.x, R.head.y); c.rotate(R.th); X.back(H); c.restore(); }
    arm(R.sa, R.ea, R.wa, true);
    leg(R.ha, R.ka, R.fa, R.plA, true);
    leg(R.hb, R.kb, R.fb, R.plB, false);

    // ---------- ลำตัว ----------
    c.save(); c.translate(R.hip.x, R.hip.y); c.rotate(R.ta);
    // คอ
    c.beginPath(); c.roundRect(-8 * m, -74, 17 * m, 20, 5); st(); fill(id === 'krod' ? '#120c0f' : L.skinD);
    const sw = 24 * m, ww = (id === 'gorak' ? 21 : id === 'vesna' || L.fem ? 15 : 16.5) * m, hw = (id === 'vesna' || L.fem ? 19 : 17) * m;
    const body = () => { c.beginPath(); c.moveTo(-sw, -52); c.quadraticCurveTo(-sw * .7, -66, 0, -64); c.quadraticCurveTo(sw * .8, -66, sw, -51); c.quadraticCurveTo(sw + 5 * m, -36, ww, -16); c.lineTo(hw, 5); c.quadraticCurveTo(0, 13, -hw, 5); c.lineTo(-ww, -16); c.quadraticCurveTo(-sw - 2, -34, -sw, -52); c.closePath(); };
    body(); st(5.5); fill(L.shirt || L.skin);
    if (!T) {
      c.save(); body(); c.clip();
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(-sw * .95, -24, sw * .85, 52, .1, 0, 7); c.fill();
      if (!L.shirt) { // กล้ามอก + หน้าท้อง
        c.fillStyle = L.skinL; c.globalAlpha *= .75; c.beginPath(); c.ellipse(sw * .5, -47, sw * .42, 8, .18, 0, 7); c.ellipse(-sw * .12, -47, sw * .34, 7, -.12, 0, 7); c.fill(); c.globalAlpha /= .75;
        dl(2, L.skinD, [-sw * .4, -39, sw * .05, -33, sw * .22, -40], [sw * .22, -40, sw * .6, -32, sw * .95, -40], [sw * .24, -38, sw * .3, -8], [-ww * .3, -27, ww * .8, -27], [-ww * .3, -18, ww * .8, -18]);
      }
      X.torso && X.torso(H, sw, ww);
      if (id === 'sing') { dl(2.2, 'rgba(25,10,8,.75)', [-20, -56, -10, -50], [-22, -48, -12, -44], [-20, -40, -12, -38], [22, -56, 14, -52], [24, -49, 16, -47]); }
      if (id === 'gorak') { dl(3, '#dff3ff', [4, -56, 14, -42], [12, -58, 22, -44]); dl(3, 'rgba(60,20,30,.6)', [-6, -30, 10, -20]); }
      if (id === 'wei') { // เกราะเกล็ด
        for (let y = -58; y < -8; y += 9) for (let x = -30; x < 32; x += 10) { const ox = (y / 9 | 0) % 2 ? 5 : 0; c.fillStyle = x > 6 ? '#b57a35' : '#8c5726'; c.beginPath(); c.moveTo(x + ox, y); c.lineTo(x + ox + 9, y); c.lineTo(x + ox + 9, y + 5); c.lineTo(x + ox + 4.5, y + 10); c.lineTo(x + ox, y + 5); c.fill(); }
        dl(1, 'rgba(20,8,4,.5)', [-30, -49, 34, -49], [-30, -40, 34, -40], [-30, -31, 34, -31], [-30, -22, 34, -22]);
      }
      if (id === 'vesna') { c.fillStyle = L.trim; poly(c, [4, -66, 10, -66, 13, 12, 5, 12]); c.fill(); c.fillStyle = '#3f4a6b'; poly(c, [12, -62, 22, -56, 15, -20, 14, -20]); c.fill(); c.fillStyle = '#dfe5ee'; for (const y of [-46, -34, -22]) { c.beginPath(); c.arc(1, y, 1.7, 0, 7); c.fill(); } }
      if (id === 'krod') { c.fillStyle = '#8e0f1f'; poly(c, [-6, -62, 26, -62, 22, -34, 8, -26, -6, -36]); c.fill(); c.fillStyle = '#d8283a'; poly(c, [8, -60, 24, -60, 20, -38, 8, -30]); c.fill(); dl(2.4, '#1b0509', [8, -60, 8, -28], [-14, -22, 20, -22], [-14, -12, 18, -12]); const gl = .55 + .45 * Math.sin(performance.now() / 220); c.fillStyle = `rgba(255,170,90,${gl})`; poly(c, [8, -54, 13, -47, 8, -38, 3, -47]); c.fill(); }
      c.restore();
    }
    // เข็มขัด / ชายผ้า
    c.beginPath(); c.roundRect(-hw - 1, -8, hw * 2 + 2, id === 'sing' ? 13 : 11, 4); st(4); fill({ sing: L.trim, wei: '#b3121d', gorak: '#1f1510', vesna: '#0c0d13', krod: '#3b2c34' }[id] || L.belt);
    X.front && X.front(H, sw, hw);
    if (id === 'sing' && !T) dl(2, '#8a5a12', [-hw, -2, hw, -2]);
    if (id === 'wei') { c.beginPath(); c.moveTo(2, 0); c.lineTo(16, 1); c.lineTo(18, 34); c.lineTo(9, 40); c.lineTo(1, 33); c.closePath(); st(4); fill('#b3121d'); dl(2, L.trim, [3, 30, 9, 36], [9, 36, 17, 31]); }
    if (id === 'gorak') { c.beginPath(); c.moveTo(-6, 0); c.lineTo(20, 0); c.lineTo(20, 26); c.lineTo(14, 22); c.lineTo(9, 34); c.lineTo(3, 23); c.lineTo(-4, 30); c.closePath(); st(4); fill('#8c6a48'); c.beginPath(); c.arc(9, -2, 8, 0, 7); st(3); fill('#cfd8dd'); }
    if (id === 'vesna' && !T) { c.fillStyle = '#dfe5ee'; c.fillRect(4, -7, 9, 9); }
    if (id === 'krod') { c.beginPath(); c.moveTo(-4, 2); c.lineTo(20, 2); c.lineTo(17, 30); c.lineTo(8, 42); c.lineTo(-2, 30); c.closePath(); st(4); fill('#8e0f1f'); }
    // เกราะไหล่ / ขนสัตว์
    if (id === 'gorak') { c.beginPath(); c.moveTo(-44, -44); const sp = [-40, -58, -34, -54, -30, -70, -20, -64, -12, -76, -2, -68, 10, -77, 18, -66, 30, -70, 34, -58, 44, -54, 38, -46, 30, -42, 24, -50, 14, -44, 4, -52, -8, -42, -18, -48, -28, -36]; for (let i = 0; i < sp.length; i += 2) c.lineTo(sp[i], sp[i + 1]); c.closePath(); st(5); fill('#cdd7de'); dl(2, '#8496a3', [-32, -46, -24, -58], [-14, -50, -8, -62], [8, -52, 14, -66], [26, -52, 28, -62]); }
    c.restore();

    // ---------- หัว ----------
    c.save(); c.translate(R.head.x, R.head.y); c.rotate(R.th); const hs = id === 'gorak' ? 1.12 : 1; c.scale(hs, hs);
    const face = () => { c.beginPath(); c.moveTo(-15, -3); c.bezierCurveTo(-17, -23, 13, -26, 15, -8); c.lineTo(18.5, 0); c.lineTo(15, 3); c.lineTo(14.5, 10); c.quadraticCurveTo(11, 17, 3, 16); c.lineTo(-8, 10); c.quadraticCurveTo(-15, 6, -15, -3); c.closePath(); };
    const hurt = f.pain;
    const eyes = (ey = '#fff', pu = '#120a08') => {
      if (T) return; if (hurt) { dl(2.2, INK, [6, -4, 14, 0], [6, 1, 14, -1]); } else { c.fillStyle = ey; poly(c, [6, -3, 14.5, -1.5, 13, 2, 7, 1.5]); c.fill(); c.fillStyle = pu; c.beginPath(); c.arc(11.6, -.2, 1.7, 0, 7); c.fill(); }
      dl(3.2, INK, [3, -7, 15.5, -3.2]); if (hurt || f.shout) { c.fillStyle = '#4a0a0c'; c.beginPath(); c.ellipse(10.5, 9.5, 4, 3.2, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(8, 6.6, 6, 1.6); } else dl(2, INK, [7, 10, 13.5, 8.8]);
    };
    const shade = () => { if (T) return; c.save(); face(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(-12, 6, 13, 18, .3, 0, 7); c.fill(); c.fillStyle = L.skinL; c.globalAlpha *= .6; c.beginPath(); c.ellipse(8, -10, 7, 4, .3, 0, 7); c.fill(); c.restore(); };
    if (id !== 'krod') { face(); st(5); fill(L.skin); shade(); }
    X.head && X.head(H, { eyes, hurt });
    if (id === 'sing') {
      c.beginPath(); c.moveTo(-16, 0); c.bezierCurveTo(-21, -27, 14, -32, 16, -9); c.lineTo(4, -12); c.lineTo(-6, -8); c.lineTo(-9, 2); c.closePath(); st(4); fill(L.hair); eyes();
      c.beginPath(); c.moveTo(-17, -7); c.quadraticCurveTo(0, -17, 17, -11); c.lineTo(16.5, -5.5); c.quadraticCurveTo(0, -11, -17, -1); c.closePath(); st(3.5); fill('#e8d9b8'); dl(1.8, '#b5121f', [-13, -5, -11, -9], [-6, -7.5, -4, -11.5], [2, -9, 4, -13], [10, -8, 12, -12]); dl(2, 'rgba(25,10,8,.8)', [2, 4, 7, 5], [1, 8, 5, 8.6]);
    }
    if (id === 'wei') {
      c.beginPath(); c.moveTo(-16, 3); c.bezierCurveTo(-21, -27, 13, -31, 15, -10); c.quadraticCurveTo(2, -17, -5, -7); c.lineTo(-9, 5); c.closePath(); st(4); fill(L.hair); c.beginPath(); c.ellipse(-7, -23, 7.5, 6.5, -.4, 0, 7); st(4); fill(L.hair); if (!T) { c.fillStyle = L.trim; c.fillRect(-13, -19, 10, 3.4); } eyes();
      c.beginPath(); c.moveTo(4, 6.5); c.lineTo(16, 6); c.lineTo(17, 11); c.lineTo(13, 13); c.lineTo(11, 31); c.lineTo(3, 17); c.closePath(); st(3); fill(L.hair); dl(2, '#5a4a42', [9, 14, 10.5, 25]); if (!T) { c.fillStyle = hurt ? '#4a0a0c' : '#8d4a3a'; c.fillRect(9, 9, 5, 2); }
    }
    if (id === 'gorak') {
      c.beginPath(); c.moveTo(-15, 6); c.lineTo(-24, 2); c.lineTo(-19, -6); c.lineTo(-25, -14); c.lineTo(-15, -17); c.lineTo(-13, -28); c.lineTo(-3, -22); c.lineTo(6, -30); c.lineTo(9, -20); c.lineTo(17, -19); c.lineTo(14, -10); c.lineTo(2, -13); c.lineTo(-7, -4); c.closePath(); st(4); fill(L.hair); eyes('#bff3ff', '#0a5f8a');
      c.beginPath(); c.moveTo(-8, 3); c.lineTo(4, 5); c.lineTo(16, 4); c.lineTo(19, 14); c.lineTo(14, 18); c.lineTo(14, 32); c.lineTo(6, 26); c.lineTo(1, 34); c.lineTo(-3, 23); c.lineTo(-11, 22); c.closePath(); st(4); fill(L.hair); dl(2, '#9fb0bd', [6, 14, 6, 24], [-1, 13, -1, 22], [12, 15, 12, 24]); if (!T) { c.fillStyle = '#3a1518'; c.fillRect(8, 9, 8, hurt || f.shout ? 5 : 2.4); }
    }
    if (id === 'vesna') {
      eyes('#fff', '#2b6f9e'); if (!T) { c.strokeStyle = L.trim; c.lineWidth = 2.4; c.beginPath(); c.moveTo(4, 2); c.lineTo(10, 5); c.stroke(); }
      c.beginPath(); c.moveTo(-15, 5); c.bezierCurveTo(-23, -26, 10, -33, 17, -11); c.quadraticCurveTo(12, -13, 9, -15); c.quadraticCurveTo(10, -6, 4, 0); c.quadraticCurveTo(3, -9, -3, -10); c.quadraticCurveTo(-4, 0, -10, 6); c.closePath(); st(4); fill(L.hair); dl(2, '#9aa3b5', [-12, -12, -4, -22, 6, -22], [-14, -4, -10, -12, -4, -14]);
      c.beginPath(); c.moveTo(-14, 9); c.lineTo(-19, 14); c.lineTo(-15, 22); c.lineTo(-4, 21); c.lineTo(5, 24); c.lineTo(12, 18); c.lineTo(4, 15); c.closePath(); st(4); fill('#eef1f6');
    }
    if (id === 'krod') { // หน้ากากเขา
      c.beginPath(); c.moveTo(-10, -16); c.bezierCurveTo(-26, -22, -30, -40, -18, -54); c.bezierCurveTo(-18, -38, -10, -30, 0, -21); c.closePath(); st(4.5); fill('#d9c9b0');
      c.beginPath(); c.moveTo(4, -20); c.bezierCurveTo(10, -30, 22, -34, 26, -50); c.bezierCurveTo(34, -32, 24, -18, 13, -13); c.closePath(); st(4.5); fill('#efe2cc');
      c.beginPath(); c.moveTo(-16, -2); c.bezierCurveTo(-19, -27, 14, -29, 17, -8); c.lineTo(22, 0); c.lineTo(17, 4); c.lineTo(18, 15); c.lineTo(8, 21); c.lineTo(-4, 15); c.lineTo(-15, 11); c.closePath(); st(5); fill('#8e0f1f');
      if (!T) { c.fillStyle = '#c4152a'; poly(c, [4, -20, 16, -8, 21, 0, 15, 3, 8, -4, 2, -10]); c.fill(); c.fillStyle = '#14060a'; poly(c, [3, -5, 17, -1, 14, 4, 5, 3]); c.fill(); c.fillStyle = '#ffd98a'; poly(c, [7, -1.5, 15, .6, 12.5, 2.8, 8, 2]); c.fill(); c.fillStyle = '#14060a'; poly(c, [3, 9, 17, 8, 16, 15, 7, 17]); c.fill(); c.fillStyle = '#efe2cc'; for (const x of [5, 9, 13]) { poly(c, [x, 8.6, x + 3, 8.4, x + 1.5, 13.5]); c.fill(); } }
    }
    c.restore();
    if (id === 'krod' || id === 'wei') { // เกราะไหล่ด้านใกล้
      const s = R.sb; c.save(); c.translate(s.x, s.y); c.rotate(R.ta); c.beginPath(); c.moveTo(-19, 5); c.quadraticCurveTo(-20, -17, 0, -17); c.quadraticCurveTo(18, -15, 17, 6); c.quadraticCurveTo(0, 13, -19, 5); c.closePath(); st(4.5); fill(id === 'krod' ? '#8e0f1f' : '#8c5726');
      if (!T) { dl(3, id === 'krod' ? '#ff4a4a' : L.trim, [-12, -9, 0, -17, 12, -8]); if (id === 'krod') { c.fillStyle = '#d9c9b0'; poly(c, [-14, -10, -22, -30, -4, -15]); c.fill(); dl(2, INK, [-14, -10, -22, -30], [-22, -30, -4, -15]); } }
      c.restore();
    }
    arm(R.sb, R.eb, R.wb, false);
    c.restore();
  };

  // หุ่นสำหรับเมนู/คัตอิน
  K.doll = (id, pose = 'idle', o = {}) => {
    const f = { id, R: K.ROSTER[id], x: 0, y: 0, face: 1, pose: { ...P[pose], ...o }, ch: null }; f.rigd = K.rig(f.pose);
    for (let i = 0; i < 40; i++) K.stepCloth(f, -.25); return f;
  };
}
