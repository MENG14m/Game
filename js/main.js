'use strict';
// จัดจอแนวนอน, loop หลัก, เริ่ม/จบแมตช์
{
  const st = document.getElementById('stage'), cv = document.getElementById('cv'), c = cv.getContext('2d', { alpha: false }), A = K.audio;
  const app = K.app = { match: null, scene: 'title', mode: '', ctl: new K.Ctl(), em: 16, pw: 0, ph: 0, sl: 0, sr: 0, sb: 0, st: 0, rot: false };
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(probe);
  let q = 2, box = { x: 0, y: 0 }, sig = '';
  const insets = () => { const p = getComputedStyle(probe); return [p.paddingTop, p.paddingRight, p.paddingBottom, p.paddingLeft].map(v => parseFloat(v) || 0); };
  // iPhone แนวตั้ง: เว็บซ่อนนาฬิกา/แบตไม่ได้ จึงคืนระยะแถบสถานะเพื่อเลื่อนเกมลงมาให้พ้น
  // บางครั้ง iOS รายงานขอบจอเป็น 0 ทั้งที่หน้าเว็บอยู่ใต้แถบสถานะ จึงต้องมีค่าสำรอง
  const statusBar = top => {
    if (top > 0 || !/iPhone|iPod/.test(navigator.userAgent)) return top;
    const app = navigator.standalone || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || self !== self.top;
    return app && innerHeight >= screen.height - 70 ? (screen.height >= 812 ? 56 : 20) : 0;
  };

  const layout = () => {
    const w = innerWidth, h = innerHeight, coarse = matchMedia('(pointer:coarse)').matches; if (!w || !h) return;
    // มือถือแนวตั้ง: หมุนเกมให้เป็นแนวนอนเอง ไม่ต้องปลดล็อกการหมุนจอ
    const I = insets(), rot = app.rot = coarse && h > w, bar = rot ? statusBar(I[0]) : 0, W = rot ? h - bar : w, H = rot ? w : h; sig = [w, h, ...I].join();
    K.W = K.clamp(Math.round(W / H * K.H), 900, 1300); const k = Math.min(W / K.W, H / K.H), pw = K.W * k, ph = K.H * k, ox = (W - pw) / 2, oy = (H - ph) / 2; Object.assign(app, { pw, ph, em: ph / 24 });
    st.style.width = pw + 'px'; st.style.height = ph + 'px'; st.style.fontSize = app.em + 'px'; box = { x: bar + ox, y: oy, w };
    if (rot) { st.style.left = (w - oy) + 'px'; st.style.top = (bar + ox) + 'px'; st.style.transform = 'rotate(90deg)'; } else { st.style.left = ox + 'px'; st.style.top = oy + 'px'; st.style.transform = 'none'; }
    const [t, r, b, l] = rot ? [I[1], I[2], I[3], 0] : I;
    app.sl = Math.max(0, l - ox); app.sr = Math.max(0, r - ox); app.sb = Math.max(0, b - oy) * .5; app.st = Math.max(0, t - oy); for (const n of ['sl', 'sr', 'sb', 'st']) st.style.setProperty('--' + n, app[n] + 'px'); K.safe = Math.max(app.sl, app.sr) / k; st.style.setProperty('--hs', K.safe * k + 'px');
    const d = Math.min(devicePixelRatio || 1, q), px = Math.min(pw * d, 1900); cv.width = Math.round(px); cv.height = Math.round(px * K.H / K.W); K.ui.layout();
  };
  app.pt = e => app.rot ? { x: e.clientY - box.x, y: box.w - box.y - e.clientX } : { x: e.clientX - box.x, y: e.clientY - box.y };
  addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 250));
  // iOS เปลี่ยนขนาดจอ/ขอบจอหลังเปิดแอปโดยไม่ส่ง event จึงเช็กเองเป็นระยะ
  setInterval(() => { if ([innerWidth, innerHeight, ...insets()].join() !== sig) layout(); }, 500);

  // ---------- ฉากหน้าแรก ----------
  let doll, boss, tt = 0;
  app.titleDoll = () => { doll = K.doll(K.save.char); }; app.titleDoll(); boss = K.doll('krod', 'charge');
  const drawTitle = dt => {
    tt += dt / 60; const b = K.stageLoad('final'), G = K.GROUND, cam = 250 + Math.sin(tt * .12) * 60; K.stageBack(c, b, cam, tt);
    c.save(); c.globalAlpha = .34; c.fillStyle = '#4a0814'; c.fillRect(0, 0, K.W, K.H); c.restore();
    const an = (f, base) => { const s = Math.sin(tt * 2.4 + (f === boss ? 1 : 0)); f.pose = { ...base, hy: base.hy + s * 2.2, cy: base.cy + s * 3, dy: base.dy + s * 2.6 }; f.rigd = K.rig(f.pose); K.stepCloth(f, -.45 - Math.sin(tt) * .15); };
    an(boss, { ...K.POSES.charge, hy: 84, cx: 58, cy: 120 }); an(doll, K.POSES.idle);
    c.save(); c.translate(K.W * .845, 694); c.scale(-2.75, 2.75); K.drawFighter(c, boss, { tint: '#ff3322' }); c.translate(1.3, 1.6); K.drawFighter(c, boss, { tint: '#16040a', flat: true }); const h = boss.rigd.head, s = K.ROSTER.krod.s; c.globalCompositeOperation = 'lighter'; const X = h.x * s, Y = h.y * s; const g = c.createRadialGradient(X + 12, Y, 0, X + 12, Y, 26); g.addColorStop(0, '#ff3a1a'); g.addColorStop(1, '#ff3a1a00'); c.globalAlpha = .75 + .25 * Math.sin(tt * 3); c.fillStyle = g; c.fillRect(X - 20, Y - 28, 64, 56); c.fillStyle = '#ffe0a0'; c.beginPath(); c.moveTo(X + 7, Y - 3); c.lineTo(X + 20, Y + 1); c.lineTo(X + 9, Y + 3); c.fill(); c.restore();
    c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(K.W * .62, 520, 150, 17, 0, 0, 7); c.fill(); c.translate(K.W * .62, 518); c.scale(1.72, 1.72); K.drawFighter(c, doll, { light: 1 }); c.restore(); K.ambient(c, 'ember', tt, dt);
  };

  // ---------- เริ่ม/จบแมตช์ ----------
  const full = () => { if (!matchMedia('(pointer:coarse)').matches || document.fullscreenElement || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches) return; const r = document.documentElement; if (r.requestFullscreen) r.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); };
  app.fight = mode => {
    const s = K.save; app.mode = mode; full(); let o; if (mode === 'path') { if (!s.camp) s.camp = { stage: 0, loop: s.clears }; const [foe, stage, lv] = K.PATH[s.camp.stage]; o = { p2: foe, stage, lv: lv + s.camp.loop * 2, title: s.camp.stage === K.PATH.length - 1 ? 'ศึกตัดสิน' : `ศึกที่ ${s.camp.stage + 1}` }; } else o = { p2: s.quick.foe, stage: s.quick.stage, lv: K.LVS[s.quick.lv][1] };
    app.ctl.clear(); app.match = new K.Match({ p1: s.char, up: s.up, ctl: app.ctl, onEnd: finish, ...o }); app.scene = 'fight'; app.paused = false; K.store(); K.ui.hide(); acc = 0;
  };
  const finish = m => {
    const s = K.save, r = { win: m.win, score: m.score, mode: app.mode, combo: m.stats.combo, perfect: m.stats.perfect, gain: m.win ? m.score : Math.round(m.score / 2) };
    if (m.win) { s.wins++; if (app.mode === 'path') { if (++s.camp.stage >= K.PATH.length) { r.clear = true; r.first = !s.unlocked; r.gain += 10000; s.unlocked = true; s.clears++; s.camp = null; } } } else s.losses++;
    r.record = m.score > s.best; if (r.record) s.best = m.score; s.combo = Math.max(s.combo, r.combo); s.pts += r.gain; s.career += r.gain; K.store(); K.ui.releaseAll(); A.charge(false); K.ui.go('result', r);
  };
  app.pause = on => { if (!app.match || app.match.phase === 'over' || app.scene !== 'fight') return; app.paused = on; K.ui.releaseAll(); A.charge(false); A.hush(); if (on) { A.music(null); K.ui.go('pause'); } else { A.unlock(); A.music(app.match.stage.song); K.ui.hide(); last = 0; } };
  app.quit = () => { app.match = null; app.paused = false; K.ui.go('title'); };
  // สลับแอป/ล็อกจอ/ไฟเขียวแล้ว: หยุดเกมให้อัตโนมัติ
  const hide = () => { if (app.match && !app.paused) app.pause(true); K.store(); A.suspend(); };
  document.addEventListener('visibilitychange', () => document.hidden ? hide() : A.resume()); addEventListener('pagehide', hide); addEventListener('blur', () => { if (app.match && !app.paused) app.pause(true); });
  addEventListener('pointerdown', A.unlock); addEventListener('touchend', A.unlock); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());

  // ---------- loop 60Hz คงที่ ----------
  let last = 0, acc = 0, slow = 0; const DT = 1000 / 60;
  const frame = now => {
    requestAnimationFrame(frame); const d = last ? Math.min(100, now - last) : DT; last = now; const dt = d / DT, m = app.match;
    if (app.paused) return;
    if (app.scene === 'fight' && m) { acc += d; let n = 0; while (acc >= DT - .5 && n++ < 5) { acc -= DT; if (m.phase !== 'over') m.step(); else { m.t++; K.fx.step(); m.a.animate(m); m.e.animate(m); } } if (acc > DT * 5) acc = 0; K.ui.sync(m); }
    c.setTransform(cv.width / K.W, 0, 0, cv.height / K.H, 0, 0); app.scene === 'fight' && m ? m.draw(c, dt) : drawTitle(dt);
    // เครื่องช้า: ลดความละเอียดเอง
    slow = d > 25 ? slow + 1 : Math.max(0, slow - .5); if (slow > 50 && q > 1) { q = q > 1.5 ? 1.5 : 1; slow = 0; layout(); }
  };
  layout(); K.ui.go('title'); requestAnimationFrame(frame);
  if (document.fonts) for (const f of ['italic 800 20px Kanit', '500 20px Kanit']) document.fonts.load(f, 'กA').catch(() => {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const had = navigator.serviceWorker.controller; let wait = 0;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    // มีเวอร์ชันใหม่: โหลดใหม่เองเมื่อไม่ได้อยู่ในแมตช์
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !wait) wait = setInterval(() => { if (!app.match) { clearInterval(wait); location.reload(); } }, 400); });
  }
}
