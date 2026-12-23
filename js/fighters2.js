'use strict';
// นักสู้ชุดที่สอง: ข้อมูล ท่าสกิล และส่วนวาดเฉพาะตัว (โครงร่าง/ท่าพื้นฐานใช้ร่วมกับ fighters.js)
{
  const w = K.w, P = K.POSES, I = P.idle, CR = P.crouch, J = P.jump;
  Object.assign(K.ROSTER, {
    nil: {
      name: 'นิลกาฬ', en: 'NILKAN', from: 'วานรศึกแห่งพงไพร', home: 'jungle', col: '#f2b01e', col2: '#fff0b0', pitch: 205, say: .8,
      s: .96, m: .95, hp: 1.07, pow: 1.12, spd: 1.16, stat: [7, 7, 9],
      sk: 'dive', skName: 'เหินฟ้าถีบทะลวง', ult: 'quakes', ultName: 'วานรพลิกปฐพี', el: 'wind',
      bio: 'กระโดดสูงแล้วพุ่งถีบลงมา ข้ามท่ายิงไกลได้',
      skin: '#2c3550', skinL: '#56648c', skinD: '#181e30', shirt: null, pants: '#b5121f', pantsD: '#6e0b14', bare: true, trim: '#f2b632', glove: '#e8c8a0', gloved: true, belt: '#f2b632', boot: null
    },
    nakin: {
      name: 'นาคิน', en: 'NAKIN', from: 'ธิดาบาดาลลำน้ำโขง', home: 'jungle', col: '#16b8c9', col2: '#d6fbff', pitch: 235, say: .95,
      s: .99, m: .88, fem: true, hp: 1.04, pow: 1.07, spd: 1.04, stat: [7, 6, 7],
      sk: 'pillar', skName: 'เสาน้ำบาดาล', ult: 'storm', ultName: 'นาคาถล่มหกสาย', el: 'water',
      bio: 'เรียกเสาน้ำพุ่งใต้เท้าศัตรู ยืนนิ่งเมื่อไรโดนเมื่อนั้น',
      skin: '#cf9468', skinL: '#f2c096', skinD: '#8d5a3a', shirt: '#0e6f68', shirtL: '#28a89a', shirtD: '#073f3d', pants: '#0b4f55', pantsL: '#1f8a8a', pantsD: '#06292e', trim: '#f0bf3e', glove: '#f0bf3e', belt: '#f0bf3e', boot: null
    },
    yami: {
      name: 'ยามิโตะ', en: 'YAMITO', from: 'เงาสังหารไร้นาย', home: 'town', col: '#9b4dff', col2: '#eadbff', pitch: 150, say: .3,
      s: 1, m: .93, hp: .98, pow: 1.14, spd: 1.18, stat: [5, 8, 9],
      sk: 'blink', skName: 'ก้าวเงาฟันหลัง', ult: 'barrage', ultName: 'พันเงาปลิดวิญญาณ', el: 'shadow',
      bio: 'หายตัวไปโผล่ข้างหลังแล้วฟัน เลือดน้อยแต่ตีแรง',
      skin: '#c9a184', skinL: '#e6c6ab', skinD: '#7d5b47', shirt: '#1c1826', shirtL: '#443a60', shirtD: '#0f0d16', long: true, pants: '#1c1826', pantsL: '#3a3252', pantsD: '#0f0d16', loose: 1.1, trim: '#9b4dff', glove: '#2b2440', gloved: true, belt: '#6b2fc0', boot: '#0f0d16'
    },
    sorn: {
      name: 'ช่างศร', en: 'CHANG SORN', from: 'หัวหน้าช่างซ่อมบำรุง', home: 'wall', col: '#ffc81e', col2: '#dff4ff', pitch: 125, say: .4,
      s: 1.05, m: 1.16, hp: 1.02, pow: .96, spd: .95, stat: [8, 7, 6],
      sk: 'wrench', skName: 'ประแจบูมเมอแรง', ult: 'storm', ultName: 'ไฟฟ้าแรงสูงลัดวงจร', el: 'volt',
      bio: 'ขว้างประแจออกไปแล้ววนกลับ โดนได้ทั้งขาไปและขากลับ',
      skin: '#c98a5a', skinL: '#ecb585', skinD: '#855433', shirt: '#24406e', shirtL: '#4a71ad', shirtD: '#152746', long: true, pants: '#24406e', pantsL: '#4a71ad', pantsD: '#152746', trim: '#ff7a1a', glove: '#d9a441', gloved: true, belt: '#6b4423', boot: '#2a1a12'
    },
    akh: {
      name: 'อัคเมน', en: 'AKHMEN', from: 'ราชันสุสานทราย', home: 'cave', col: '#e8a832', col2: '#fff2c4', pitch: 102, say: .1,
      s: 1.09, m: 1.02, hp: 1.02, pow: .98, spd: .9, stat: [8, 7, 5],
      sk: 'twist', skName: 'พายุทรายกลืนวิญญาณ', ult: 'beam', ultName: 'สุริยะพิพากษา', el: 'sand',
      bio: 'ปล่อยพายุทรายเคลื่อนช้า บีบพื้นที่แล้วตามซ้ำ',
      skin: '#cdb88c', skinL: '#eddcb4', skinD: '#8d7a52', shirt: null, pants: '#efe6cf', pantsD: '#a89a78', bare: true, trim: '#e8a832', glove: '#cdb88c', belt: '#1f4f9e', boot: null
    }
  });
  K.IDS = ['sing', 'wei', 'gorak', 'vesna', 'nil', 'nakin', 'yami', 'sorn', 'akh', 'krod'];

  // ---------- ท่าสกิลใหม่ ----------
  const none = { a: [99, 99], box: [0, 0, 0, 0], type: 'skill' };
  Object.assign(K.MOVES, {
    dive: { dur: 54, a: [18, 43], box: [6, 0, 84, 92], dmg: 17, st: 30, kb: 9, up: 8, tip: 'b', type: 'skill', heavy: 1, k: [[0, w(CR, { cx: 20, cy: 70, dx: -10, dy: 60 })], [5, w(J, { hy: 88, t: 34, ax: 18, ay: 62, bx: 6, by: 58, cx: 30, cy: 118, dx: 14, dy: 108 })], [17, w(J, { hy: 90, t: -18, n: 12, ax: 14, ay: 62, bx: 78, by: 22, cx: 26, cy: 150, dx: -40, dy: 150 })], [44, w(CR, { hy: 46, cx: 50, cy: 60 })], [50, I]] },
    pillar: { ...none, dur: 42, dmg: 17, st: 30, kb: 3, up: 11, tip: 'c', fire: 13, shot: 'pillar', k: [[0, w(I, { hy: 74, t: 14, cx: 40, cy: 70, dx: 20, dy: 66 })], [10, w(I, { hy: 70, t: 18, cx: 46, cy: 58, dx: 28, dy: 54 })], [13, w(I, { hy: 90, t: -8, n: -10, cx: 62, cy: 204, dx: 20, dy: 212 })], [32, I]] },
    blink: { dur: 40, a: [17, 21], box: [10, 84, 98, 74], dmg: 18, st: 30, kb: 9, up: 7, tip: 'd', type: 'skill', heavy: 1, k: [[0, w(I, { hy: 72, t: 24, cx: 30, cy: 158, dx: 24, dy: 148 })], [12, w(I, { hy: 70, t: -4, dx: -34, dy: 158, cx: 40, cy: 130 })], [17, w(I, { hx: 18, hy: 76, t: 34, cx: 10, cy: 116, dx: 98, dy: 116 })], [30, I]] },
    wrench: { ...none, dur: 38, dmg: 9, st: 22, kb: 5, tip: 'd', fire: 12, shot: 'wrench', k: [[0, w(I, { t: -8, dx: -36, dy: 150, cx: 48, cy: 140 })], [9, w(I, { hx: -4, t: -16, dx: -44, dy: 176, cx: 54, cy: 136 })], [12, w(I, { hx: 14, hy: 78, t: 30, dx: 92, dy: 138, cx: 6, cy: 118 })], [26, I]] },
    twist: { ...none, dur: 44, dmg: 5, st: 20, kb: 2, up: 5, tip: 'c', fire: 15, shot: 'twist', k: [[0, w(I, { hy: 72, t: 6, cx: 10, cy: 84, dx: -34, dy: 92 })], [11, w(I, { hy: 68, t: 0, cx: 0, cy: 70, dx: -40, dy: 84 })], [15, w(I, { hx: 10, hy: 76, t: 18, ax: 48, bx: -40, cx: 88, cy: 158, dx: 80, dy: 100 })], [34, I]] }
  });

  // ---------- ผ้า ผม หาง ----------
  Object.assign(K.CHAINS, {
    nil: [{ at: 'hip', o: [-13, -2], n: 9, l: 10, w: [8, 5], c: '#2c3550', edge: '#56648c' }],
    nakin: [{ at: 'head', o: [-10, -4], n: 8, l: 9, w: [13, 4], c: '#14101a', edge: '#28a89a' }, { at: 'hip', o: [-8, -3], n: 5, l: 11, w: [10, 18], c: '#28a89a', edge: '#f0bf3e' }],
    yami: [{ at: 'chest', o: [-8, -6], n: 8, l: 11, w: [9, 13], c: '#6b2fc0', edge: '#b98aff' }, { at: 'chest', o: [-10, 0], n: 6, l: 11, w: [8, 11], c: '#46207e' }],
    sorn: [],
    akh: [{ at: 'hip', o: [-12, -4], n: 6, l: 11, w: [7, 5], c: '#cdb88c', edge: '#8d7a52' }, { at: 'chest', o: [-14, 6], n: 4, l: 11, w: [6, 4], c: '#b7a273' }]
  });

  // ---------- วาดเฉพาะตัว (H = ชุดเครื่องมือจาก drawFighter) ----------
  const band = (H, p, q, a, b, r, col, hi) => H.limb([[H.mix(p, q, a), H.mix(p, q, b), r, r, r, col, hi]]);
  const cross = (H, p, q, r, col, ks) => { const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1; for (const k of ks) { const o = H.mix(p, q, k); H.dl(1.8, col, [o.x - dy / l * r + dx / l * 3, o.y + dx / l * r + dy / l * 3, o.x + dy / l * r, o.y - dx / l * r]); } };
  K.SKIN = {
    nil: {
      arm(H, s, e, q, far) { const g = far ? '#a87a18' : H.L.trim; band(H, s, e, .42, .6, 11, g, far ? null : '#ffe28a'); band(H, e, q, .62, .9, 9, g, far ? null : '#ffe28a'); },
      leg(H, h, k, ft, far) { H.limb([[h, H.mix(h, k, .6), 16, 18, 16.5, far ? H.L.pantsD : H.L.pants, far ? null : '#e2323c']]); band(H, k, ft, .74, .94, 8.4, far ? '#a87a18' : H.L.trim, far ? null : '#ffe28a'); },
      torso(H, sw) { H.c.fillStyle = '#d9b48c'; H.c.globalAlpha *= .9; H.c.beginPath(); H.c.ellipse(7, -34, sw * .55, 25, 0, 0, 7); H.c.fill(); H.c.globalAlpha /= .9; H.dl(2, '#a07850', [-3, -42, 6, -36, 9, -42], [9, -42, 14, -36, 20, -42], [9, -38, 10, -14]); H.flat(H.L.trim, [-24, -62, 24, -62, 14, -48, 4, -54, -8, -48]); H.flat('#b5121f', [4, -60, 9, -53, 4, -47, -1, -53]); },
      front(H) { H.shape('#d42430', [0, 0, 18, 0, 20, 30, 10, 42, 1, 30]); H.dl(3, H.L.trim, [1, 27, 10, 38], [10, 38, 19, 27]); H.dot(H.L.trim, 9, -2, 6.5, 3); },
      head(H, { eyes, hurt }) {
        const c = H.c; H.dot(H.L.skin, -9, -1, 9, 4.5); H.dot('#d9b48c', -9, -1, 5); // หู
        c.beginPath(); c.moveTo(3, -12); c.quadraticCurveTo(15, -14, 17, -3); c.quadraticCurveTo(25, 2, 23, 10); c.quadraticCurveTo(16, 19, 4, 15); c.quadraticCurveTo(-3, 4, 3, -12); c.closePath(); H.st(4); H.fill('#e8c8a0'); eyes('#ffe28a', '#5a1208'); H.dl(2.2, K.INK, [20, 4, 22.5, 4.6], [10, 11, 17, hurt || H.f.shout ? 8 : 13, 22, 9]); if (hurt || H.f.shout) H.flat('#fff', [12, 9.5, 15, 9.5, 13.5, 14.5]);
        H.shape(H.L.trim, [-15, -9, -13, -19, -7, -17, -4, -30, 1, -21, 5, -42, 9, -21, 14, -27, 15, -16, 18, -9, 2, -14]); H.dl(2, '#a87a18', [-13, -11, 2, -17, 16, -11]); H.dot('#d42430', 6, -17, 3);
      }
    },
    nakin: {
      back(H) { const c = H.c; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-34, 22, -46, -16, -30, -40); c.quadraticCurveTo(-18, -58, -2, -54); c.quadraticCurveTo(18, -50, 14, -20); c.closePath(); H.st(5); H.fill('#0e6f68'); H.dl(3, '#f0bf3e', [-6, 8, -32, 2, -34, -18], [-4, -6, -24, -20, -26, -38], [-2, -14, -10, -34, -6, -48]); H.dot('#d6fbff', -30, -24, 3); H.dot('#d6fbff', -17, -43, 3); },
      arm(H, s, e, q, far) { const g = far ? '#a5801f' : H.L.trim; band(H, e, q, .45, .95, 7.6, g, far ? null : '#fff0b0'); cross(H, e, q, 7, '#8a6514', [.58, .74]); },
      leg(H, h, k, ft, far) { cross(H, h, k, 11, far ? '#0b4f55' : '#46c2b4', [.25, .42, .59, .76]); band(H, k, ft, .7, .95, 7.6, far ? '#a5801f' : H.L.trim, far ? null : '#fff0b0'); },
      torso(H) { for (let y = -46, i = 0; y < -6; y += 8, i++) for (let x = -20 + (i % 2) * 4; x < 22; x += 8) H.dl(1.6, '#28a89a', [x, y, x + 4, y + 6, x + 8, y]); H.flat(H.L.trim, [-24, -64, 22, -64, 18, -50, 5, -44, -14, -50]); H.flat('#16b8c9', [5, -58, 10, -52, 5, -46, 0, -52]); },
      front(H) { H.shape('#28a89a', [-4, 0, 19, 0, 22, 34, 11, 52, -3, 36]); H.dl(3, H.L.trim, [-2, 32, 11, 47], [11, 47, 21, 31]); H.dot('#d6fbff', 9, -2, 6, 3); },
      head(H, { eyes }) {
        const c = H.c; eyes('#eafff8', '#0b7a5a'); H.dl(2.4, '#c02a4a', [8, 10, 13.5, 9]); H.dl(1.8, '#0e6f68', [3, 2, 7, 4.5]);
        c.beginPath(); c.moveTo(-15, 8); c.bezierCurveTo(-24, -24, 8, -32, 17, -10); c.quadraticCurveTo(6, -13, 3, -3); c.quadraticCurveTo(-3, 2, -7, 12); c.closePath(); H.st(4); H.fill('#14101a');
        H.shape(H.L.trim, [-16, -10, -12, -22, -4, -21, -3, -32, 1, -31, 3, -52, 7, -31, 10, -31, 11, -20, 17, -17, 18, -8, 2, -14]); H.dl(1.8, '#a5801f', [-13, -13, 2, -19, 16, -11], [-4, -23, 11, -22]); H.dot('#16b8c9', 9, -15, 3.4); H.dot(H.L.trim, -7, 8, 3.6, 2.5);
      }
    },
    yami: {
      arm(H, s, e, q, far) { cross(H, e, q, 8, far ? '#46207e' : '#9b4dff', [.3, .46, .62, .78]); if (!far) { H.shape('#7a7f94', [s.x - 13, s.y + 4, s.x - 6, s.y - 13, s.x + 11, s.y - 9, s.x + 10, s.y + 6]); H.dl(2, '#c9cfe2', [s.x - 5, s.y - 10, s.x + 9, s.y - 7]); } },
      leg(H, h, k, ft, far) { cross(H, k, ft, 9, far ? '#46207e' : '#6b2fc0', [.45, .58, .71, .84]); },
      torso(H) { H.flat('#2f2745', [2, -66, 26, -58, 12, -8, -2, -8]); H.dl(3, '#9b4dff', [-14, -62, 12, -10], [22, -60, 0, -10]); },
      front(H) { H.shape('#1c1826', [-6, 0, 18, 0, 15, 26, 5, 20, -5, 28]); H.dl(2.4, '#9b4dff', [-4, 24, 5, 17], [5, 17, 14, 23]); },
      head(H, { hurt }) {
        const c = H.c; c.beginPath(); c.moveTo(-14, 14); c.bezierCurveTo(-26, -8, -22, -24, -30, -34); c.bezierCurveTo(-8, -32, 16, -30, 18, -8); c.lineTo(20, 2); c.lineTo(17, 13); c.lineTo(6, 19); c.closePath(); H.st(5); H.fill('#1c1826');
        H.flat(H.L.skin, [0, -7, 18, -5, 19, 3, 2, 3]); H.flat('#7d5b47', [0, -7, 5, -6.4, 5, 3, 2, 3]); if (hurt) H.dl(2.4, K.INK, [7, -3, 15, 1], [7, 2, 15, -2]); else { H.flat('#d9b3ff', [6, -3, 16.5, -.5, 14, 2.4, 8, 1.8]); H.flat('#7a1fff', [10.5, -1.8, 14, -.8, 13, 2, 11, 2]); } H.dl(3, K.INK, [3, -7, 18, -3]);
        H.shape('#8d93a8', [-2, -17, 17, -15, 18, -8, -1, -9], 3); H.dl(2.2, '#46207e', [6, -16, 9, -9]); H.dl(2, '#443a60', [-16, 2, -14, -14, -4, -22]);
        H.shape('#6b2fc0', [-17, 12, -4, 13, 14, 12, 17, 20, 6, 27, -12, 26]); H.dl(2, '#b98aff', [-13, 17, 2, 19, 14, 16]);
      }
    },
    sorn: {
      arm(H, s, e, q, far) { band(H, s, e, .38, .52, 13, far ? '#8a8f98' : '#eef6ff'); if (!far) band(H, e, q, .72, .98, 11, '#b07d28', '#f0c878'); },
      leg(H, h, k, ft, far) { H.dot(far ? '#2a2f38' : '#3d4552', k.x, k.y, 12, 4); if (!far) H.dot('#6a7484', k.x - 1, k.y - 3, 5); band(H, k, ft, .5, .62, 11, far ? '#8a8f98' : '#eef6ff'); band(H, k, ft, .74, 1, 10.5, H.L.boot, far ? null : '#5a3a26'); },
      torso(H, sw) { H.flat('#ff7a1a', [-34, -70, 34, -70, 28, 0, -28, 0]); H.flat('#24406e', [3, -70, 13, -70, 11, 0, 5, 0]); H.flat('#d95f0c', [-34, -70, -14, -70, -16, 0, -28, 0]); H.flat('#eef6ff', [-34, -30, 34, -30, 33, -22, -34, -22]); H.flat('#eef6ff', [-15, -70, -7, -70, -9, -30, -16, -30]); H.flat('#eef6ff', [18, -70, 25, -70, 23, -30, 16, -30]); H.flat('#ffc81e', [-34, -27.5, 34, -27.5, 34, -24.5, -34, -24.5]); H.dl(1.6, '#dfe8f5', [8, -58, 8, -4]); },
      front(H, sw, hw) { H.shape('#8a5a30', [-hw + 2, -2, -4, -2, -5, 19, -hw + 3, 19]); H.dl(3, '#c9d2de', [-13, 4, -13, -13], [-8, 4, -8, -9]); H.dl(3, '#ff4a2e', [-13, 5, -13, 14]); H.shape('#c9d2de', [2, -8, 13, -8, 13, 3, 2, 3], 3); },
      head(H, { eyes, hurt }) {
        const c = H.c; eyes(); H.dl(3, '#3a241a', [-6, 12, 4, 17, 13, 13]); H.dl(4, '#2b1a12', [8, 6.5, 12, 5, 17, 6.6]);
        c.beginPath(); c.moveTo(-14, 6); c.lineTo(-13, -8); c.lineTo(-3, -8); c.lineTo(-6, 6); c.closePath(); H.fill('#2b1a12');
        c.beginPath(); c.moveTo(-19, -8); c.bezierCurveTo(-21, -34, 14, -38, 18, -11); c.lineTo(28, -8); c.lineTo(27, -4.5); c.lineTo(-19, -6); c.closePath(); H.st(5); H.fill('#ff8a1e'); if (!H.T) { c.fillStyle = '#ffc06a'; c.beginPath(); c.ellipse(2, -24, 9, 4.5, .15, 0, 7); c.fill(); } H.dl(3, '#d95f0c', [-12, -10, -13, -26, 0, -29]); H.dl(2.4, '#c25208', [-18, -8, 26, -6.5]);
        H.dot('#e9f7ff', 17, -17, 5, 3.5); H.dot('#ffc81e', 17, -17, 2.4); H.dot('#ffc81e', -9, 1, 7.5, 4); H.dot('#8a6a10', -9, 1, 3.4);
      }
    },
    akh: {
      back(H) { H.shape('#1f4f9e', [-4, -16, -22, -8, -31, 30, -14, 36, 2, 20], 5); H.dl(3.4, H.L.trim, [-19, -2, -6, 2], [-23, 8, -8, 11], [-26, 18, -10, 21], [-28, 28, -12, 31]); },
      arm(H, s, e, q, far) { const g = far ? '#75653f' : '#a08c60'; cross(H, s, e, 9, g, [.3, .5, .7]); band(H, e, q, .55, .95, 9, far ? '#9a6c18' : H.L.trim, far ? null : '#ffe6a0'); H.dl(2.4, '#1f4f9e', [H.mix(e, q, .74).x - 6, H.mix(e, q, .74).y, H.mix(e, q, .74).x + 6, H.mix(e, q, .74).y]); },
      leg(H, h, k, ft, far) { cross(H, k, ft, 9, far ? '#75653f' : '#a08c60', [.15, .32, .49, .66, .83]); H.limb([[h, H.mix(h, k, .74), 17, 20, 18, far ? H.L.pantsD : H.L.pants, far ? null : '#fffdf5']]); const e = H.mix(h, k, .74), dx = k.x - h.x, dy = k.y - h.y, l = Math.hypot(dx, dy) || 1; H.dl(4, far ? '#9a6c18' : H.L.trim, [e.x - dy / l * 19, e.y + dx / l * 19, e.x + dy / l * 19, e.y - dx / l * 19]); },
      torso(H, sw) { H.dl(2.2, '#a08c60', [-26, -40, 26, -28], [-24, -26, 24, -38], [-22, -16, 22, -22], [-20, -10, 20, -10]); H.flat('#1f4f9e', [-30, -70, 30, -70, 25, -47, 4, -38, -22, -47]); H.dl(3.4, H.L.trim, [-24, -58, 4, -45, 26, -58], [-23, -50, 4, -39, 25, -50]); H.dot('#3fe0c8', 5, -51, 4); },
      front(H) { H.shape(H.L.trim, [0, 0, 18, 0, 22, 40, 10, 46, -1, 40]); H.dl(3, '#1f4f9e', [1, 10, 19, 10], [1, 20, 20, 20], [0, 30, 21, 30]); H.dot('#3fe0c8', 9, -2, 6, 3); },
      head(H, { hurt }) {
        const c = H.c; H.dl(2, '#a08c60', [-6, -4, 16, -8], [0, 7, 15, 4], [-4, 12, 12, 13]); H.flat('#1b130c', [3, -6, 16, -3.5, 14, 4, 5, 3.5]); const gl = .75 + .25 * Math.sin(performance.now() / 240); if (!H.T) { c.save(); c.globalAlpha *= hurt ? .5 : gl; c.fillStyle = '#3fffe0'; c.beginPath(); c.ellipse(11, -.4, 3.6, hurt ? 1 : 2.6, .15, 0, 7); c.fill(); c.restore(); } if (H.f.shout || hurt) H.flat('#1b130c', [8, 8, 15, 7, 13, 13, 8, 13]);
        c.beginPath(); c.moveTo(-16, 16); c.bezierCurveTo(-26, -14, -18, -34, 4, -29); c.quadraticCurveTo(17, -26, 18, -9); c.quadraticCurveTo(8, -13, 1, -8); c.quadraticCurveTo(-5, 4, -3, 20); c.closePath(); H.st(5); H.fill('#1f4f9e'); H.dl(3.2, H.L.trim, [-15, 10, -5, 10], [-17, 1, -5, 1], [-18, -8, -3, -7], [-15, -18, 2, -14], [-7, -26, 9, -18]);
        H.shape(H.L.trim, [-1, -13, 17, -15, 19, -8, 0, -7], 3.5); H.shape(H.L.trim, [13, -14, 13, -24, 19, -32, 25, -25, 19, -22, 19, -13], 3.5); H.dot('#e02a2a', 19, -27, 1.8); H.shape('#1f4f9e', [8, 15, 13, 14, 14, 30, 9, 32], 3); H.dl(1.8, H.L.trim, [9, 20, 13.5, 19], [9.4, 26, 14, 25]);
      }
    }
  };
}
