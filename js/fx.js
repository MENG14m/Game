'use strict';
// เอฟเฟกต์: ประกาย ฝุ่น คลื่นกระแทก การสั่นของจอ
{
  const L = []; const FX = K.fx = { shake: 0, flash: 0, flashCol: '#fff' };
  FX.clear = () => { L.length = 0; FX.shake = FX.flash = 0; };
  const add = o => { if (L.length > 420) L.shift(); o.t = 0; L.push(o); };
  FX.sparks = (x, y, n, cols, v = 9, dir = 0) => { for (let i = 0; i < n; i++) { const a = dir ? (dir > 0 ? 0 : Math.PI) + K.rnd(-1.1, 1.1) : K.rnd(6.28), s = K.rnd(.3, 1) * v; add({ k: 'line', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, g: .28, life: K.rnd(12, 26), w: K.rnd(1.6, 4), c: K.pick(cols) }); } };
  FX.burst = (x, y, r, c, c2) => add({ k: 'burst', x, y, r, c, c2, life: 9, a: K.rnd(6), n: 6 + (Math.random() * 3 | 0), j: Array.from({ length: 20 }, () => K.rnd(.55, 1)) });
  FX.ring = (x, y, r, c, w = 7, flat = 1) => add({ k: 'ring', x, y, r, c, w, flat, life: 18 });
  FX.dust = (x, n, c, dir = 0) => { for (let i = 0; i < n; i++) add({ k: 'puff', x: x + K.rnd(-14, 14), y: K.GROUND - K.rnd(6), vx: K.rnd(-2.6, 2.6) + dir * 2, vy: -K.rnd(.2, 1.5), g: 0, life: K.rnd(18, 34), w: K.rnd(6, 14), c }); };
  FX.rise = (x, c, n = 1) => { for (let i = 0; i < n; i++) add({ k: 'line', x: x + K.rnd(-46, 46), y: K.GROUND - K.rnd(20), vx: 0, vy: -K.rnd(5, 12), g: 0, life: K.rnd(14, 26), w: K.rnd(2, 4.5), c }); };
  FX.shard = (x, y, n, cols, v = 9) => { for (let i = 0; i < n; i++) add({ k: 'shard', x, y, vx: K.rnd(-v, v) * .7, vy: -K.rnd(.3, 1) * v, g: .42, life: K.rnd(26, 46), w: K.rnd(5, 13), a: K.rnd(6), va: K.rnd(-.3, .3), c: K.pick(cols) }); };
  FX.flame = (x, y, c, w = 14) => add({ k: 'glow', x: x + K.rnd(-8, 8), y: y + K.rnd(-8, 8), vx: K.rnd(-.8, .8), vy: -K.rnd(.4, 2), g: 0, life: K.rnd(10, 20), w, c });
  FX.pop = (x, y, s, c) => add({ k: 'txt', x, y, vx: 0, vy: -1.1, g: 0, life: 46, s, c });
  FX.shakeIt = v => { FX.shake = Math.max(FX.shake, v); };
  FX.flashIt = (v, c = '#fff') => { FX.flash = v; FX.flashCol = c; };
  FX.step = () => {
    FX.shake *= .86; if (FX.shake < .3) FX.shake = 0; FX.flash = Math.max(0, FX.flash - .09);
    for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; if (++p.t >= p.life) { L.splice(i, 1); continue; } if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .96; if (p.va) p.a += p.va; if (p.y > K.GROUND + 34) p.y = K.GROUND + 34; } }
  };
  FX.draw = c => {
    c.save(); c.lineCap = 'round';
    for (const p of L) {
      const k = 1 - p.t / p.life; c.globalAlpha = Math.min(1, k * 1.6); c.fillStyle = c.strokeStyle = p.c;
      if (p.k === 'line') { c.lineWidth = p.w * k; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4); c.stroke(); }
      else if (p.k === 'puff') { c.globalAlpha = k * .45; c.beginPath(); c.arc(p.x, p.y, p.w * (1.7 - k * .8), 0, 7); c.fill(); }
      else if (p.k === 'glow') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * .55; c.beginPath(); c.arc(p.x, p.y, p.w * k, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
      else if (p.k === 'ring') { const e = 1 - k * k; c.lineWidth = p.w * k; c.beginPath(); c.ellipse(p.x, p.y, p.r * e, p.r * e * p.flat, 0, 0, 7); c.stroke(); }
      else if (p.k === 'shard') { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.beginPath(); c.moveTo(-p.w * .5, p.w * .3); c.lineTo(0, -p.w); c.lineTo(p.w * .5, p.w * .4); c.fill(); c.restore(); }
      else if (p.k === 'burst') { const e = p.t < 3 ? .6 + p.t * .18 : 1.1 * k + .25; for (const [col, m] of [[p.c, 1], [p.c2, .55]]) { c.fillStyle = col; c.globalAlpha = 1; c.beginPath(); for (let i = 0; i < p.n * 2; i++) { const a = p.a + i * Math.PI / p.n, r = p.r * e * m * (i % 2 ? .3 : p.j[i]); c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } c.fill(); } }
      else if (p.k === 'txt') { c.font = "italic 800 22px Kanit, sans-serif"; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#0b0708'; c.lineJoin = 'round'; c.strokeText(p.s, p.x, p.y); c.fillText(p.s, p.x, p.y); }
    }
    c.restore();
  };
}
