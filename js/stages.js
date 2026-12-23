'use strict';
// ฉากต่อสู้: วาดเป็นชั้น parallax เก็บไว้ใน canvas แล้วเติมส่วนเคลื่อนไหวสด ๆ
{
  const H = K.H, WW = K.WORLD, HZ = 372;
  const lin = (c, y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((k, i) => Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (s.length - 1), k)); return g; };
  const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const poly = (c, col, a) => { c.fillStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); c.fill(); };
  const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.length === 7 ? col + '00' : 'rgba(0,0,0,0)'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  const ell = (c, col, x, y, a, b, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  const wave = (x, s, a) => a * (Math.sin(x * .0041 + s) * .5 + Math.sin(x * .0097 + s * 2.3) * .3 + Math.sin(x * .023 + s * 5.1) * .14 + Math.sin(x * .061 + s) * .06);
  const ridge = (c, col, y, amp, s) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= WW; x += 8) c.lineTo(x, y - wave(x, s, amp)); c.lineTo(WW, H); c.fill(); };
  const peaks = (c, R, col, hi, y, h, w) => { for (let x = -w; x < WW + w; x += w * (.45 + R() * .4)) { const ph = h * (.55 + R() * .6), pw = w * (.6 + R() * .5), px = x + pw * (R() - .5) * .3; poly(c, col, [x - pw, y, px, y - ph, x + pw, y]); poly(c, hi, [px, y - ph, x + pw, y, x + pw * .35, y, px + pw * .12, y - ph * .55, px - pw * .05, y - ph * .5]); } };

  // ===== กำแพงเมืองจีน =====
  const wallPal = {
    dusk: { sky: ['#2b0710', '#7c1218', '#d8401f', '#ff9a3f', '#ffd07a'], sun: '#ffe9b0', sr: 92, sg: '#ffb04a', cl: '#5e0f19', r1: '#c04a35', r2: '#7a2226', r3: '#3d0f16', w: '#a83f2c', wd: '#5a1b1e', br: '#8d6350', brL: '#c08c6c', brD: '#4a2a27', fl: ['#7a5347', '#3c2422'], ln: '#2b1716' },
    blood: { sky: ['#050308', '#1a0610', '#4a0814', '#8f1018', '#c22a1c'], sun: '#ff4a38', sr: 128, sg: '#ff2a1a', cl: '#0f0409', r1: '#4d0c14', r2: '#2a080f', r3: '#12050a', w: '#5a1218', wd: '#1d060b', br: '#4e3238', brL: '#7d4a4c', brD: '#22141a', fl: ['#432a30', '#170c11'], ln: '#0d0609' }
  };
  const wallTower = (c, x, y, s, a, b, sky) => {
    poly(c, a, [x - 30 * s, y + 90 * s, x - 25 * s, y - 34 * s, x + 25 * s, y - 34 * s, x + 30 * s, y + 90 * s]); poly(c, b, [x - 30 * s, y + 90 * s, x - 25 * s, y - 34 * s, x - 6 * s, y - 34 * s, x - 9 * s, y + 90 * s]);
    for (let i = -28; i < 28; i += 12) rect(c, i < -6 ? b : a, x + i * s, y - 43 * s, 8 * s, 10 * s);
    for (const i of [-13, 2, 14]) { c.fillStyle = sky; c.beginPath(); c.arc(x + i * s, y - 15 * s, 4 * s, Math.PI, 0); c.lineTo(x + (i + 4) * s, y - 4 * s); c.lineTo(x + (i - 4) * s, y - 4 * s); c.fill(); }
  };
  const wallFar = P => (c, R) => {
    rect(c, lin(c, 0, 372, ...P.sky), 0, 0, WW, H); glow(c, 640, 214, 380, P.sg, .75); ell(c, P.sun, 640, 214, P.sr, P.sr);
    if (P === wallPal.blood) for (const [x, y, r] of [[600, 190, 22], [680, 240, 30], [655, 160, 12], [590, 260, 14]]) ell(c, 'rgba(120,8,12,.45)', x, y, r, r * .85);
    for (let i = 0; i < 26; i++) { const x = R() * WW, y = 60 + R() * 210, w = 90 + R() * 260; c.save(); c.globalAlpha = .28 + R() * .35; for (let j = 0; j < 4; j++) ell(c, P.cl, x + (j - 1.5) * w * .24, y + (R() - .5) * 9, w * .32, 4 + R() * 9); c.restore(); }
    ridge(c, P.r1, 318, 80, 1.3); c.fillStyle = lin(c, 240, 380, P.sg + '00', P.sg + '66'); c.fillRect(0, 240, WW, 140);
  };
  const wallMid = P => (c, R) => {
    const y = x => 292 - wave(x, 4.2, 118); ridge(c, P.r2, 300, 118, 4.2);
    // กำแพงเลื้อยตามสันเขา
    c.fillStyle = P.w; c.beginPath(); for (let x = 0; x <= WW; x += 6) c.lineTo(x, y(x) - 15); for (let x = WW; x >= 0; x -= 6) c.lineTo(x, y(x) + 14); c.fill();
    c.fillStyle = P.wd; c.beginPath(); for (let x = 0; x <= WW; x += 6) c.lineTo(x, y(x) - 2); for (let x = WW; x >= 0; x -= 6) c.lineTo(x, y(x) + 16); c.fill();
    for (let x = 0; x < WW; x += 15) rect(c, P.w, x, y(x) - 21, 8, 8);
    for (const x of [170, 520, 905, 1240, 1560]) wallTower(c, x, y(x) - 16, .95, P.w, P.wd, P.sky[3]);
    ridge(c, P.r3, 352, 56, 8.8); for (let i = 0; i < 90; i++) { const x = R() * WW, yy = 356 - wave(x, 8.8, 56), h = 10 + R() * 20; poly(c, P.r3, [x - h * .3, yy + 6, x, yy - h, x + h * .3, yy + 6]); }
  };
  const wallNear = P => (c, R) => {
    const top = 296; // เชิงเทิน
    for (let x = -20; x < WW; x += 104) { rect(c, P.br, x, top, 68, 60); rect(c, P.brL, x - 3, top - 7, 74, 9); rect(c, P.brD, x + 60, top + 2, 8, 58); rect(c, '#0006', x + 27, top + 20, 13, 20); }
    rect(c, lin(c, 338, HZ, P.br, P.brD), 0, 338, WW, HZ - 338 + 6); rect(c, P.brL, 0, 335, WW, 5);
    c.strokeStyle = P.ln; c.globalAlpha = .55; c.lineWidth = 1.5; for (let y = 303, r = 0; y < HZ; y += 11, r++) for (let x = (r % 2) * 13 - 20; x < WW; x += 26) if (y > 338 || ((x + 20) % 104 + 104) % 104 < 58) c.strokeRect(x, y, 26, 11); c.globalAlpha = 1;
    // ป้อมซ้ายขวา
    for (const [x, d] of [[-70, 1], [1500, -1]]) {
      rect(c, lin(c, 0, HZ, P.brD, P.br), x, 40, 270, HZ - 36); c.strokeStyle = P.ln; c.globalAlpha = .5; for (let y = 60, r = 0; y < HZ; y += 13, r++) for (let i = (r % 2) * 16; i < 270; i += 32) c.strokeRect(x + i, y, 32, 13); c.globalAlpha = 1;
      rect(c, P.brL, x - 8, 150, 286, 9); for (let i = 0; i < 290; i += 52) rect(c, P.br, x - 6 + i, 20, 34, 30); rect(c, P.brL, x - 10, 46, 292, 7);
      const ax = x + (d > 0 ? 170 : 100); c.fillStyle = '#0a0406'; c.beginPath(); c.arc(ax, 262, 40, Math.PI, 0); c.lineTo(ax + 40, HZ + 4); c.lineTo(ax - 40, HZ + 4); c.fill(); c.strokeStyle = P.brL; c.lineWidth = 7; c.beginPath(); c.arc(ax, 262, 43, Math.PI, 0); c.stroke();
      for (const i of [60, 200]) { c.fillStyle = '#0a0406'; c.beginPath(); c.arc(x + i, 100, 13, Math.PI, 0); c.lineTo(x + i + 13, 126); c.lineTo(x + i - 13, 126); c.fill(); }
    }
    // พื้นหิน
    rect(c, lin(c, HZ, H, ...P.fl), 0, HZ, WW, H - HZ); rect(c, '#0005', 0, HZ, WW, 9);
    let y = HZ + 3, h = 13; c.strokeStyle = P.ln; for (let r = 0; y < H; r++) { c.lineWidth = 1.4 + r * .5; c.beginPath(); c.moveTo(0, y); c.lineTo(WW, y); const w = 70 + r * 16; for (let x = (r % 2) * w * .5; x < WW; x += w) { const dx = (x - WW / 2) * .012 * (r + 1); c.moveTo(x, y); c.lineTo(x + dx, y + h); if (R() > .72) { c.save(); c.globalAlpha = .1; rect(c, R() > .5 ? '#fff' : '#000', x, y, w, h); c.restore(); } } c.stroke(); y += h; h *= 1.32; }
    for (let i = 0; i < 26; i++) { let x = R() * WW, yy = HZ + 14 + R() * 140; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, yy); for (let j = 0; j < 4; j++) c.lineTo(x += 8 + R() * 16, yy += (R() - .5) * 14); c.stroke(); }
    for (const x of [430, 1262]) { rect(c, '#1a0d0c', x - 5, 318, 10, 62); poly(c, '#2b1614', [x - 25, 300, x + 25, 300, x + 15, 324, x - 15, 324]); poly(c, '#1a0d0c', [x - 22, 384, x - 4, 366, x + 4, 366, x + 22, 384]); }
    for (const x of [300, 640, 1058, 1398]) { rect(c, '#1f0f0e', x - 4, 92, 8, 284); ell(c, '#c9963a', x, 90, 7, 7); }
  };
  const flames = (c, x, y, s, t, a = '#ff7a1a', b = '#ffe08a') => {
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y - 16 * s, 95 * s, a, .42 + .08 * Math.sin(t * 13 + x));
    for (let i = 0; i < 7; i++) { const k = (t * 1.7 + i / 7) % 1, w = (1 - k) * 13 * s; c.globalAlpha = (1 - k) * .8; ell(c, i % 3 ? a : b, x + Math.sin(i * 2.4 + t * 7) * 9 * s * (1 - k * .4), y - k * 48 * s, w * .75, w * 1.35); } c.restore();
  };
  const banner = (c, x, y, w, h, t, col, trim) => {
    c.beginPath(); const N = 9, f = i => Math.sin(t * 3.1 + i * .75 + x) * (2 + i * 1.9); c.moveTo(x, y); for (let i = 0; i <= N; i++) c.lineTo(x + i * w / N, y + f(i)); for (let i = N; i >= 0; i--) c.lineTo(x + i * w / N, y + h + f(i) * 1.15 + (i % 2 ? 6 : 0)); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = trim; c.lineWidth = 3; c.stroke();
    c.save(); c.globalAlpha *= .9; c.fillStyle = trim; const mx = x + w / 2, my = y + h / 2 + f(5); for (let i = -1; i < 2; i++) { const o = i * 15, k = i ? .8 : 1; c.beginPath(); c.moveTo(mx + o + 9 * k, my - 27 * k); c.quadraticCurveTo(mx + o + 5, my + 4, mx + o - 10 * k, my + 28 * k); c.quadraticCurveTo(mx + o - 5, my - 4, mx + o + 9 * k, my - 27 * k); c.fill(); } c.restore();
  };

  // ===== ป่า =====
  const leafClump = (c, R, x, y, r, cols, n = 26) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, d = R() * r; ell(c, cols[R() * cols.length | 0], x + Math.cos(a) * d, y + Math.sin(a) * d * .6, 13 + R() * 21, 7 + R() * 9, R() * 3); } };
  const fern = (c, R, x, y, s, col) => { c.strokeStyle = col; c.fillStyle = col; for (let i = 0; i < 9; i++) { const a = -2.9 + i * .32 + R() * .12, L = s * (.7 + R() * .5); let px = x, py = y; for (let j = 0; j < 8; j++) { const k = j / 8, q = a + k * (a < -1.57 ? -.8 : .8); px += Math.cos(q) * L / 8; py += Math.sin(q) * L / 8; ell(c, col, px, py, s * .13 * (1 - k * .7), s * .035, q + 1); ell(c, col, px, py, s * .13 * (1 - k * .7), s * .035, q - 1); } } };
  const trunk = (c, R, x, w, y, a, b, moss) => {
    c.fillStyle = a; c.beginPath(); c.moveTo(x - w * .42, 0); c.quadraticCurveTo(x - w * .36, y * .6, x - w * 1.25, y + 14); c.lineTo(x - w * .5, y + 4); c.lineTo(x - w * .1, y + 20); c.lineTo(x + w * .3, y + 4); c.lineTo(x + w * 1.3, y + 16); c.quadraticCurveTo(x + w * .4, y * .6, x + w * .44, 0); c.fill();
    c.fillStyle = b; c.beginPath(); c.moveTo(x + w * .1, 0); c.quadraticCurveTo(x + w * .16, y * .6, x + w * .3, y + 4); c.lineTo(x + w * 1.3, y + 16); c.quadraticCurveTo(x + w * .4, y * .6, x + w * .44, 0); c.fill();
    c.strokeStyle = '#0005'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const o = (R() - .5) * w * .7; c.beginPath(); c.moveTo(x + o, 0); c.quadraticCurveTo(x + o * 1.1, y * .6, x + o * 2, y); c.stroke(); }
    if (moss) for (let i = 0; i < 16; i++) ell(c, moss, x - w * .3 + R() * w * .3, R() * y, 6 + R() * 13, 3 + R() * 7, R());
  };
  const vine = (c, R, x, y, L, col) => { c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (R() - .5) * 40, y + L * .5, x + (R() - .5) * 20, y + L); c.stroke(); for (let i = 0; i < L / 14; i++) ell(c, col, x + (R() - .5) * 16, y + i * 14, 7, 3, R() * 3); };
  const jungleFar = (c, R) => {
    rect(c, lin(c, 0, HZ, '#06201c', '#0e4034', '#3f7f49', '#c8d477'), 0, 0, WW, H); glow(c, 660, 250, 460, '#f3f0a0', .7);
    for (let i = 0; i < 44; i++) { const x = R() * WW, w = 8 + R() * 22; c.save(); c.globalAlpha = .28 + R() * .3; rect(c, R() > .5 ? '#2f6b48' : '#245a40', x, 0, w, HZ); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = 160 + i * 130 + R() * 60, w = 24 + R() * 60; c.globalAlpha = .07 + R() * .1; c.fillStyle = lin(c, 0, HZ, '#f5ffb0', '#f5ffb000'); c.beginPath(); c.moveTo(x + 120, 0); c.lineTo(x + 120 + w, 0); c.lineTo(x - 60 + w * 1.8, HZ); c.lineTo(x - 60, HZ); c.fill(); } c.restore();
    for (let x = 0; x < WW; x += 60) leafClump(c, R, x, 10 + R() * 26, 56, ['#0d3a2c', '#124a35', '#1c5e3c'], 16);
  };
  const jungleMid = (c, R) => {
    ridge(c, '#1c5236', 356, 34, 2.2); // ปราสาทหินร้างกลางป่า
    const X = 700, B = 372, st = ['#5c6a50', '#7f8a66', '#38463a']; for (const [dx, s] of [[-170, .62], [170, .62], [0, 1]]) { const x = X + dx; for (let i = 0; i < 9; i++) { const w = (100 - i * 9.5) * s, y = B - 74 * s - i * 21 * s; rect(c, st[0], x - w / 2, y, w, 22 * s); rect(c, st[1], x - w / 2 + w * .5, y, w * .32, 22 * s); rect(c, st[2], x - w / 2 - 4 * s, y + 17 * s, w + 8 * s, 5 * s); } poly(c, st[0], [x - 9 * s, B - 262 * s, x, B - 296 * s, x + 9 * s, B - 262 * s]); rect(c, st[0], x - 60 * s, B - 56 * s, 120 * s, 62 * s); rect(c, '#0b1712', x - 15 * s, B - 46 * s, 30 * s, 50 * s); poly(c, st[1], [x - 30 * s, B - 46 * s, x, B - 82 * s, x + 30 * s, B - 46 * s]); }
    for (let i = 0; i < 9; i++) vine(c, R, X - 200 + R() * 400, B - 170 + R() * 60, 40 + R() * 70, '#2c7a42');
    for (const [x, w] of [[90, 46], [330, 34], [470, 24], [980, 30], [1130, 48], [1370, 36], [1600, 50]]) trunk(c, R, x, w, 370, '#16382b', '#23523a', '#2f7a45');
    for (let x = 0; x < WW; x += 74) leafClump(c, R, x, -4 + R() * 44, 70, ['#08281f', '#0c3526', '#14492f'], 18); for (let i = 0; i < 40; i++) fern(c, R, R() * WW, 384, 40 + R() * 40, R() > .5 ? '#174a30' : '#1f5f38');
  };
  const jungleNear = (c, R) => {
    rect(c, lin(c, HZ, H, '#3d5a2a', '#2c3a1c', '#161c10'), 0, HZ, WW, H - HZ); for (let i = 0; i < 260; i++) { const y = HZ + 6 + R() * R() * 165; c.save(); c.globalAlpha = .3 + R() * .3; ell(c, K_pick(R, ['#55752f', '#233015', '#6d5630', '#4a3a20']), R() * WW, y, 14 + R() * 60, 2 + R() * 6); c.restore(); }
    for (let i = 0; i < 260; i++) { const x = R() * WW, y = HZ - 2 + R() * 22, h = 8 + R() * 18; poly(c, K_pick(R, ['#4f7d33', '#36602a', '#7da142']), [x - 2, y, x + (R() - .5) * 14, y - h, x + 2, y]); }
    trunk(c, R, 130, 92, 388, '#2a2219', '#4d3d29', '#4e7a34'); trunk(c, R, 1560, 104, 390, '#2a2219', '#4d3d29', '#4e7a34');
    for (const [x, s] of [[290, 1], [1380, 1.15]]) { ell(c, '#59634f', x, 380, 48 * s, 22 * s); ell(c, '#7d8a6a', x + 8, 371, 34 * s, 10 * s); ell(c, '#4e7a34', x - 14, 366, 26 * s, 7 * s); }
    // เศียรหินโบราณล้ม
    c.save(); c.translate(1130, 372); c.rotate(-.16); c.fillStyle = '#5f6a55'; c.beginPath(); c.roundRect(-44, -76, 88, 88, [36, 36, 22, 22]); c.fill(); c.fillStyle = '#86916f'; c.beginPath(); c.roundRect(4, -72, 34, 78, [28, 28, 18, 18]); c.fill(); rect(c, '#38443a', -34, -42, 24, 5); rect(c, '#38443a', 6, -42, 24, 5); poly(c, '#4b5646', [-6, -38, 6, -38, 9, -16, -9, -16]); rect(c, '#38443a', -18, -7, 34, 4); for (let i = -40; i < 40; i += 12) ell(c, '#4b5646', i + 4, -72, 7, 6); c.restore(); leafClump(c, R, 1096, 312, 22, ['#3f6d30', '#4e7a34'], 8);
    for (let i = 0; i < 17; i++) fern(c, R, 40 + i * 104 + R() * 40, HZ + 8, 34 + R() * 26, K_pick(R, ['#3a6a2c', '#4b8036', '#2c5526']));
    for (const x of [130, 1560]) for (let i = 0; i < 6; i++) vine(c, R, x - 60 + R() * 130, 0, 90 + R() * 190, '#35602b');
  };
  const jungleFore = (c, R) => { for (const x of [30, 900, 1640]) { leafClump(c, R, x, 0, 74, ['#04140f', '#061c14'], 26); for (let i = 0; i < 4; i++) vine(c, R, x - 60 + R() * 120, 10, 60 + R() * 60, '#04140f'); } };
  const K_pick = (R, a) => a[R() * a.length | 0];

  // ===== ถ้ำน้ำแข็ง =====
  const spike = (c, x, y, w, h, a, b, hl) => { poly(c, a, [x - w, y, x + w * .1, y + h, x + w, y]); poly(c, b, [x - w * .1, y, x + w * .1, y + h, x + w, y]); if (hl) poly(c, hl, [x - w * .5, y, x - w * .3, y, x + w * .06, y + h * .8]); };
  const crystal = (c, x, y, w, h, r, p) => { c.save(); c.translate(x, y); c.rotate(r); poly(c, p[0], [-w, 0, -w, -h * .75, 0, -h, 0, 0]); poly(c, p[1], [0, 0, 0, -h, w, -h * .7, w, 0]); poly(c, p[2], [-w * .7, 0, -w * .7, -h * .74, -w * .3, -h * .86, -w * .3, 0]); c.restore(); };
  const caveFar = (c, R) => {
    rect(c, lin(c, 0, HZ, '#031420', '#0a3b56', '#2f8fae', '#bff4f5'), 0, 0, WW, H); glow(c, 660, 270, 420, '#dcffff', .85);
    for (let i = 0; i < 70; i++) { const x = R() * WW, y = R() * 330, s = 50 + R() * 120; c.save(); c.globalAlpha = .1 + R() * .15; poly(c, K_pick(R, ['#0a4a68', '#5fc0d4', '#06283c', '#9fe8ee']), [x, y, x + s * (.4 + R()), y + s * (R() - .3), x + s * R(), y + s * (.5 + R() * .7)]); c.restore(); }
    for (let i = 0; i < 24; i++) { const x = R() * WW; spike(c, x, 0, 14 + R() * 24, 60 + R() * 120, '#1b6482', '#2f8dab'); spike(c, x + 40, HZ, 18 + R() * 20, -40 - R() * 80, '#3a9cb7', '#6cc6d6'); }
  };
  const caveMid = (c, R) => {
    c.fillStyle = '#0d425c'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= WW; x += 34) c.lineTo(x, 50 + R() * 54 + 60 * Math.pow(Math.abs(x - 660) / 660, 2)); c.lineTo(WW, 0); c.fill();
    // โครงกระดูกสัตว์ยักษ์ติดในน้ำแข็ง
    c.save(); c.translate(690, 330); c.globalAlpha = .92; const b = '#d8eef0', d = '#5b9db0'; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { c.strokeStyle = i % 2 ? b : '#b5d9de'; c.lineWidth = 9 - i * .5; c.beginPath(); const x = 60 + i * 34; c.moveTo(x, -112 + i * 5); c.quadraticCurveTo(x + 42, -40, x + 6, 26); c.stroke(); } c.strokeStyle = b; c.lineWidth = 15; c.beginPath(); c.moveTo(24, -104); c.quadraticCurveTo(180, -140, 360, -40); c.stroke();
    c.fillStyle = b; c.beginPath(); c.moveTo(-70, -52); c.bezierCurveTo(-74, -138, 34, -150, 42, -84); c.lineTo(30, -40); c.lineTo(-8, -26); c.lineTo(-20, 16); c.lineTo(-54, 14); c.closePath(); c.fill(); ell(c, d, -14, -78, 14, 17); ell(c, '#0d425c', -12, -76, 9, 12); ell(c, d, -48, -40, 7, 12, .3); c.lineWidth = 15; for (const o of [0, 26]) { c.strokeStyle = o ? '#fff' : '#b5d9de'; c.beginPath(); c.moveTo(-46 + o, 2); c.bezierCurveTo(-70 + o, 70, -170 + o, 60, -176 + o, -34); c.stroke(); } c.restore();
    for (let i = 0; i < 46; i++) { const x = R() * WW; spike(c, x, 34 + R() * 40, 10 + R() * 22, 50 + R() * 130, '#17597a', '#2b7f9e', '#7fd6e2'); }
    for (const [x, w] of [[120, 60], [400, 34], [1160, 44], [1420, 66]]) { poly(c, '#1a6384', [x - w, 0, x - w * .45, 190, x - w * 1.1, HZ + 8, x + w * 1.1, HZ + 8, x + w * .4, 190, x + w, 0]); poly(c, '#3f9db9', [x + w * .1, 0, x + w * .05, 190, x + w * .2, HZ + 8, x + w * 1.1, HZ + 8, x + w * .4, 190, x + w, 0]); poly(c, '#a5ecf0', [x + w * .3, 0, x + w * .18, 190, x + w * .5, HZ, x + w * .62, HZ, x + w * .26, 190, x + w * .5, 0]); }
    for (let i = 0; i < 44; i++) crystal(c, R() * WW, HZ + 8, 8 + R() * 12, 30 + R() * 60, (R() - .5) * .7, ['#1d6f90', '#4aabc4', '#a5ecf0']);
  };
  const caveNear = (c, R) => {
    rect(c, lin(c, HZ, H, '#8fdde6', '#3f9fbd', '#12506e'), 0, HZ, WW, H - HZ); for (let i = 0; i < 60; i++) { c.save(); c.globalAlpha = .12 + R() * .2; const x = R() * WW, y = HZ + 4 + R() * 160, s = 60 + R() * 160; poly(c, R() > .4 ? '#e8ffff' : '#0c4460', [x, y, x + s, y + 3 + R() * 8, x + s * .8, y + 10 + R() * 14, x + s * .2, y + 8]); c.restore(); }
    c.strokeStyle = '#eaffff'; for (let i = 0; i < 24; i++) { let x = R() * WW, y = HZ + 12 + R() * 130; c.globalAlpha = .55; c.lineWidth = 1 + R() * 1.8; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) c.lineTo(x += 14 + R() * 30, y += (R() - .5) * 18); c.stroke(); } c.globalAlpha = 1; rect(c, '#eaffff', 0, HZ - 1, WW, 3);
    const p = ['#1b6f92', '#59bfd4', '#e4ffff']; for (const [x, n] of [[70, 9], [1620, 9], [330, 4], [1330, 4]]) for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2); crystal(c, x + o * 19, HZ + 14, 13 + R() * 11, (n > 5 ? 190 : 78) * (1 - Math.abs(o) / n) + R() * 26, o * .13, p); }
  };
  const caveFore = (c, R) => { for (let i = 0; i < 26; i++) { const x = i * 68 + R() * 40; if (R() > .35) spike(c, x, -6, 18 + R() * 20, 30 + R() * 58, '#041824', '#0a2f44'); } };

  // ===== เมืองหิมะ =====
  const house = (c, R, x, y, w, h, wall, wd, roof) => {
    rect(c, wall, x, y - h, w, h); rect(c, wd, x, y - h, w * .26, h); c.strokeStyle = '#0004'; c.lineWidth = 2; for (let i = 10; i < h; i += 11) { c.beginPath(); c.moveTo(x, y - i); c.lineTo(x + w, y - i); c.stroke(); }
    const rh = w * .55; poly(c, roof, [x - 14, y - h + 4, x + w / 2, y - h - rh, x + w + 14, y - h + 4]); poly(c, '#eef3fb', [x - 18, y - h + 2, x + w / 2, y - h - rh - 11, x + w + 18, y - h + 2, x + w + 8, y - h + 5, x + w * .7, y - h - rh * .42, x + w * .55, y - h - rh * .5, x + w * .35, y - h - rh * .44, x + w * .2, y - h - rh * .1, x + 2, y - h + 6]); poly(c, '#b4c2de', [x + w / 2, y - h - rh - 11, x + w + 18, y - h + 2, x + w + 8, y - h + 5, x + w / 2, y - h - rh + 2]);
    const n = Math.max(1, Math.round(w / 46)); for (let f = 0; f < Math.floor(h / 52); f++) for (let i = 0; i < n; i++) { const X = x + (i + .5) * w / n - 9, Y = y - h + 18 + f * 50, on = R() > .22; if (on) glow(c, X + 9, Y + 13, 42, '#ffb24a', .5); rect(c, '#1a1116', X - 3, Y - 3, 24, 32); rect(c, on ? '#ffcf73' : '#28304c', X, Y, 18, 26); rect(c, '#1a1116', X + 8, Y, 2.5, 26); rect(c, '#1a1116', X, Y + 12, 18, 2.5); rect(c, '#f4f7fd', X - 5, Y + 27, 28, 5); }
    rect(c, '#4a3036', x + w * .7, y - h - rh * .72, 15, 34); rect(c, '#eef3fb', x + w * .7 - 2, y - h - rh * .72 - 5, 19, 7);
  };
  const townFar = (c, R) => {
    rect(c, lin(c, 0, HZ, '#070b22', '#1a2150', '#4b3d7a', '#c06a7c'), 0, 0, WW, H); for (let i = 0; i < 150; i++) { c.globalAlpha = .3 + R() * .7; ell(c, '#fff', R() * WW, R() * 220, .7 + R(), .7 + R()); } c.globalAlpha = 1;
    c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) for (let x = 100; x < 1300; x += 7) { const y = 60 + k * 34 + Math.sin(x * .008 + k) * 30 + Math.sin(x * .021) * 9; c.globalAlpha = .085 * (1 + Math.sin(x * .03 + k * 2)); c.fillStyle = lin(c, y, y + 110, '#4affc0', '#3a7aff00'); c.fillRect(x, y, 7, 110); } c.restore();
    glow(c, 880, 96, 190, '#dfe6ff', .5); ell(c, '#f4f6ff', 880, 96, 34, 34); ell(c, '#cfd8f2', 872, 90, 8, 7); ell(c, '#cfd8f2', 890, 106, 6, 5); peaks(c, R, '#4a4f86', '#cfd9f2', HZ, 190, 160); c.fillStyle = lin(c, 250, HZ, '#c06a7c00', '#c06a7c77'); c.fillRect(0, 250, WW, 130);
  };
  const townMid = (c, R) => {
    for (let x = -20, i = 0; x < WW; i++) { const w = 74 + R() * 40; house(c, R, x, HZ + 4, w, 74 + R() * 50, '#3a3358', '#272343', '#2b2646'); x += w + 14; }
    // หอนาฬิกาโดมหัวหอม
    const X = 660, B = HZ; rect(c, '#54415e', X - 38, B - 212, 76, 214); rect(c, '#3a2d48', X - 38, B - 212, 22, 214); rect(c, '#eef3fb', X - 46, B - 216, 92, 8); rect(c, '#6a5270', X - 28, B - 262, 56, 48); rect(c, '#eef3fb', X - 34, B - 266, 68, 7); c.fillStyle = '#a81d3c'; c.beginPath(); c.moveTo(X - 25, B - 264); c.bezierCurveTo(X - 54, B - 300, X - 14, B - 322, X, B - 352); c.bezierCurveTo(X + 14, B - 322, X + 54, B - 300, X + 25, B - 264); c.fill(); c.fillStyle = '#eef3fb'; c.beginPath(); c.moveTo(X, B - 352); c.bezierCurveTo(X + 14, B - 322, X + 54, B - 300, X + 30, B - 268); c.bezierCurveTo(X + 34, B - 296, X + 6, B - 312, X - 10, B - 330); c.fill(); rect(c, '#e0b45a', X - 1.5, B - 372, 3, 24); glow(c, X, B - 172, 74, '#ffb24a', .55); ell(c, '#1a1116', X, B - 172, 28, 28); ell(c, '#ffe3a0', X, B - 172, 24, 24); c.strokeStyle = '#1a1116'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X + 11, B - 162); c.lineTo(X, B - 172); c.lineTo(X - 3, B - 191); c.stroke(); rect(c, '#ffcf73', X - 11, B - 250, 22, 30); rect(c, '#1a1116', X - 1, B - 250, 2, 30);
    for (const [x, w, h] of [[30, 150, 116], [290, 170, 96], [870, 160, 110], [1110, 140, 130], [1330, 180, 100]]) house(c, R, x, HZ + 6, w, h, '#6a4450', '#4a2f3e', '#3b2636');
  };
  const townNear = (c, R) => {
    rect(c, lin(c, HZ, H, '#dfe7f8', '#a9b8dc', '#5f6da0'), 0, HZ, WW, H - HZ); c.fillStyle = '#eef3fc'; c.beginPath(); c.moveTo(0, HZ + 14); for (let x = 0; x <= WW; x += 20) c.lineTo(x, HZ - 3 + Math.sin(x * .021) * 5 + Math.sin(x * .05) * 3); c.lineTo(WW, HZ + 14); c.fill();
    for (let i = 0; i < 90; i++) { c.save(); c.globalAlpha = .25 + R() * .3; ell(c, R() > .5 ? '#7f8fc0' : '#fff', R() * WW, HZ + 18 + R() * 140, 20 + R() * 70, 2 + R() * 5); c.restore(); }
    for (let x = 210; x < 1500; x += 34) { rect(c, '#3b2636', x, HZ - 34, 8, 40); rect(c, '#f4f7fd', x - 2, HZ - 39, 12, 7); } rect(c, '#4a2f3e', 206, HZ - 27, 1300, 6); rect(c, '#4a2f3e', 206, HZ - 12, 1300, 6);
    house(c, R, -80, HZ + 12, 250, 180, '#7a4a46', '#55323a', '#3b2636'); house(c, R, 1530, HZ + 12, 260, 190, '#7a4a46', '#55323a', '#3b2636');
    for (const x of [420, 820, 1240]) { rect(c, '#14121e', x - 3.5, 208, 7, 176); rect(c, '#14121e', x - 10, 374, 20, 11); poly(c, '#14121e', [x - 15, 180, x + 15, 180, x + 9, 212, x - 9, 212]); poly(c, '#ffdf94', [x - 11, 183, x + 11, 183, x + 6, 208, x - 6, 208]); poly(c, '#eef3fb', [x - 19, 181, x, 164, x + 19, 181]); c.save(); c.globalAlpha = .5; ell(c, '#ffd99a', x, HZ + 30, 110, 16); c.restore(); }
    for (const [x, s] of [[320, 1], [350, .8], [1330, 1.1]]) { rect(c, '#5a3a34', x, HZ + 6 - 32 * s, 34 * s, 32 * s); c.strokeStyle = '#2b1a1c'; c.lineWidth = 3; c.strokeRect(x, HZ + 6 - 32 * s, 34 * s, 32 * s); rect(c, '#f4f7fd', x - 3, HZ - 1 - 32 * s, 34 * s + 6, 8); } rect(c, '#2b2230', 1056, HZ - 34, 34, 44); rect(c, '#50404a', 1053, HZ - 36, 40, 6);
  };

  const birds = (c, t, col) => { c.strokeStyle = col; c.lineWidth = 2.4; for (let i = 0; i < 7; i++) { const x = ((t * 22 + i * 47) % 1500) - 100, y = 96 + (i % 3) * 17 + Math.sin(t + i) * 5, f = Math.sin(t * 9 + i) * 5; c.beginPath(); c.moveTo(x - 9, y - f); c.quadraticCurveTo(x - 3, y - 2, x, y); c.quadraticCurveTo(x + 3, y - 2, x + 9, y - f); c.stroke(); } };
  const wallLive = P => (c, t, cam, back) => { if (back === 0) return P === wallPal.dusk ? birds(c, t, '#2b0710') : t % 7 < .16 ? rect(c, 'rgba(255,190,190,.3)', 0, 0, K.W, 330) : 0; for (const x of [300, 640, 1058, 1398]) banner(c, x + 4, 104, 74, 96, t, P === wallPal.dusk ? '#b3121d' : '#5c0712', P === wallPal.dusk ? '#f2b632' : '#ff3b2e'); for (const x of [430, 1262]) flames(c, x, 302, 1, t, P === wallPal.dusk ? '#ff7a1a' : '#ff2a1a'); };

  K.STAGES = {
    wall: { name: 'กำแพงเมืองจีน', sub: 'ตะวันเลือดเหนือสันเขา', song: 'wall', light: -1, amb: 'ember', dust: '#c79a7c', paint: [[.12, wallFar(wallPal.dusk)], [.4, wallMid(wallPal.dusk)], [1, wallNear(wallPal.dusk)]], live: wallLive(wallPal.dusk) },
    jungle: { name: 'ป่าดงดิบ', sub: 'ปราสาทร้างกลางพงไพร', song: 'jungle', light: 1, amb: 'leaf', dust: '#7d8a4a', paint: [[.12, jungleFar], [.42, jungleMid], [1, jungleNear]], fore: jungleFore, live: (c, t, cam, back) => { if (back === 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const x = (i * 211) % WW + Math.sin(t * .7 + i) * 40, y = 220 + (i * 67) % 150 + Math.cos(t * .9 + i * 2) * 22; glow(c, x, y, 13, '#e2ff7a', .45 + .45 * Math.sin(t * 2.4 + i * 1.7)); } c.restore(); } } },
    cave: { name: 'ถ้ำน้ำแข็ง', sub: 'สุสานอสูรดึกดำบรรพ์', song: 'cave', light: 1, amb: 'spark', dust: '#dffaff', mirror: .24, paint: [[.12, caveFar], [.42, caveMid], [1, caveNear]], fore: caveFore, live: (c, t, cam, back) => { if (back === 1) { c.save(); c.globalAlpha = .13; for (let i = 0; i < 7; i++) ell(c, '#eaffff', (i * 290 + t * 14) % (WW + 400) - 200, HZ - 4 + Math.sin(t * .5 + i) * 8, 190, 17); c.restore(); } } },
    town: { name: 'เมืองหิมะ', sub: 'ราตรีเยือกแข็งใต้แสงเหนือ', song: 'town', light: 1, amb: 'snow', dust: '#ffffff', paint: [[.12, townFar], [.4, townMid], [1, townNear]], live: (c, t, cam, back) => { if (back === 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (const x of [420, 820, 1240]) glow(c, x, 196, 120, '#ffb24a', .42 + .05 * Math.sin(t * 9 + x)); c.restore(); flames(c, 1073, HZ - 36, .9, t); } } },
    final: { name: 'จันทร์เลือด', sub: 'กำแพงเมืองจีนยามราตรี', song: 'final', light: -1, amb: 'ember', dust: '#8a4a4a', paint: [[.12, wallFar(wallPal.blood)], [.4, wallMid(wallPal.blood)], [1, wallNear(wallPal.blood)]], live: wallLive(wallPal.blood) }
  };
  K.MAPS = ['wall', 'jungle', 'cave', 'town', 'final'];

  // ---------- โหลด/วาด ----------
  let built = null; const Q = 1.5;
  const layer = (paint, i) => { const cv = document.createElement('canvas'); cv.width = WW * Q; cv.height = H * Q; const c = cv.getContext('2d'); c.scale(Q, Q); paint(c, K.seed(77 + i * 13)); return cv; };
  K.stageLoad = id => { if (built && built.id === id) return built; if (built) for (const l of [...built.ls, built.fore]) if (l) l.cv.width = 0; const s = K.STAGES[id]; built = { id, s, ls: s.paint.map(([p, f], i) => ({ p, cv: layer(f, i) })), fore: s.fore ? { p: 1.3, cv: layer(s.fore, 9) } : null }; amb.length = 0; return built; };
  const blit = (c, l, cam) => c.drawImage(l.cv, K.clamp(cam * l.p, 0, WW - K.W) * Q, 0, K.W * Q, H * Q, 0, 0, K.W, H);
  K.stageBack = (c, b, cam, t) => { b.ls.forEach((l, i) => { if (i === 2) { b.s.live(c, t, cam, 0); } blit(c, l, cam); }); c.save(); c.translate(-cam, 0); b.s.live(c, t, cam, 1); c.restore(); };
  K.stageFore = (c, b, cam) => { if (b.fore) blit(c, b.fore, cam * .75); };
  K.thumb = (cv, id) => { const c = cv.getContext('2d'), k = cv.height / H; c.save(); c.scale(k, k); const w = cv.width / k; K.STAGES[id].paint.forEach(([p, f], i) => { c.save(); c.translate(-(id === 'final' || id === 'wall' ? 640 : 670) * (p === 1 ? 1.25 : 1) + w / 2, 0); f(c, K.seed(77 + i * 13)); c.restore(); }); c.restore(); };

  // อนุภาคบรรยากาศ: หิมะ ใบไม้ สะเก็ดไฟ ละอองน้ำแข็ง
  const amb = [];
  K.ambient = (c, kind, t, dt) => {
    const N = kind === 'snow' ? 90 : kind === 'leaf' ? 16 : 34;
    while (amb.length < N) amb.push({ x: K.rnd(K.W), y: K.rnd(H), s: K.rnd(.5, 1.5), a: K.rnd(7) });
    for (const p of amb) {
      if (kind === 'snow') { p.x += (-.7 * p.s + Math.sin(t + p.a) * .4) * dt; p.y += 1.35 * p.s * dt; c.globalAlpha = .85; ell(c, '#fff', p.x, p.y, 1.9 * p.s, 1.9 * p.s); }
      else if (kind === 'leaf') { p.x += (-.8 + Math.sin(t * 1.4 + p.a)) * dt; p.y += .8 * p.s * dt; c.globalAlpha = .9; ell(c, p.a > 3 ? '#a3b84a' : '#c98a3a', p.x, p.y, 6 * p.s, 2.4 * p.s, t * 2 + p.a); }
      else if (kind === 'ember') { p.x += (.9 + Math.sin(t * 2 + p.a) * .7) * dt; p.y -= 1.2 * p.s * dt; c.globalAlpha = .5 + .5 * Math.sin(t * 8 + p.a); ell(c, '#ffb04a', p.x, p.y, 1.7 * p.s, 1.7 * p.s); }
      else { p.y += .25 * p.s * dt; const k = Math.max(0, Math.sin(t * 2 + p.a * 3)); c.globalAlpha = k; c.fillStyle = '#fff'; c.fillRect(p.x - 4 * k * p.s, p.y - .6, 8 * k * p.s, 1.2); c.fillRect(p.x - .6, p.y - 4 * k * p.s, 1.2, 8 * k * p.s); }
      if (p.y > H + 6) { p.y = -5; p.x = K.rnd(K.W + 60); } if (p.y < -6) { p.y = H; p.x = K.rnd(K.W); } if (p.x < -10) p.x = K.W + 8; if (p.x > K.W + 10) p.x = -8;
    }
    c.globalAlpha = 1;
  };
}
