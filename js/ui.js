'use strict';
// เมนูทุกหน้า + ปุ่มสัมผัส + คีย์บอร์ด
{
  const $ = s => document.querySelector(s), ui = $('#ui'), A = K.audio, S = () => K.save;
  const U = K.ui = { scr: '' };
  // ลำดับศึกในเส้นทางนักสู้
  K.PATH = [['wei', 'wall', 0], ['sing', 'jungle', 1], ['gorak', 'cave', 2], ['vesna', 'town', 3], ['nil', 'jungle', 3], ['yami', 'town', 4], ['sorn', 'wall', 4], ['nakin', 'cave', 5], ['akh', 'final', 5], ['krod', 'final', 6]];
  K.LVS = [['ง่าย', 1], ['ปกติ', 4], ['โหด', 7], ['นรกแตก', 10]];

  // ภาพหน้านักสู้ วาดครั้งเดียวแล้วเก็บไว้
  const faces = {}; const copy = o => { const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); return c; };
  const face = (id, w = 150, h = 130, z = 1.5) => { const key = id + w; if (!faces[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = K.doll(id), q = d.rigd.head, s = d.R.s; x.translate(w * .47 - q.x * s * z, h * (h > w ? .4 : .5) - q.y * s * z); x.scale(z, z); K.drawFighter(x, d, { light: -1 }); faces[key] = c; } return copy(faces[key]); };
  const thumbs = {}; const thumb = id => { if (!thumbs[id]) { const c = document.createElement('canvas'); c.width = 330; c.height = 130; K.thumb(c, id); thumbs[id] = c; } const c = document.createElement('canvas'); c.width = 330; c.height = 130; c.getContext('2d').drawImage(thumbs[id], 0, 0); return c; };
  const open = id => id !== 'krod' || S().unlocked;
  const head = t => `<div class="top"><button class="back" data-go="title" aria-label="กลับ"></button><h2>${t}</h2><div class="pts">${K.fmt(S().pts)} <small>แต้ม</small></div></div>`;
  const show = (name, html, cls = '') => { U.scr = name; ui.innerHTML = `<section class="scr ${cls}" id="${name}">${html}</section>`; };
  const chips = (row, ids, sel, lock) => ids.map(id => `<button class="chip ${row} ${id === sel ? 'sel' : ''}" data-${row}="${id}" ${lock && !open(id) ? 'disabled' : ''}><span>${row === 'map' ? K.STAGES[id].name : lock && !open(id) ? 'ล็อก' : K.ROSTER[id].name}</span></button>`).join('');
  const fill = () => { ui.querySelectorAll('.chip').forEach(b => { const d = b.dataset, id = d.char || d.foe; b.prepend(id ? face(id) : thumb(d.map)); }); ui.querySelectorAll('.rung').forEach(b => b.prepend(face(b.dataset.id, 151, 330, 1.42))); };

  const V = {
    title() {
      const s = S(); K.app.scene = 'title'; A.music('menu');
      show('title', `<div><h1 class="logo" aria-label="KRODHAN"><b aria-hidden="true">KRODHAN</b><b aria-hidden="true">KRODHAN</b></h1><p class="tag">กำปั้นพิโรธ</p></div>
        <div class="menu"><button class="btn hot" data-go="path">${s.camp ? `สู้ต่อ ศึกที่ ${s.camp.stage + 1}` : 'เส้นทางนักสู้'}</button><button class="btn" data-go="quick">สู้ด่วน</button><button class="btn" data-go="ups">อัปสกิล</button><div class="row"><button class="btn" data-go="help">วิธีเล่น</button><button class="btn" data-go="sets">ตั้งค่า</button></div></div>
        <div class="foot"><span>แต้ม <b>${K.fmt(s.pts)}</b></span><span>สถิติสูงสุด <b>${K.fmt(s.best)}</b></span><span>ชนะ <b>${s.wins}</b> แพ้ <b>${s.losses}</b></span></div>`);
    },
    path() {
      const s = S(), c = s.camp || { stage: 0, loop: s.clears }; if (!open(s.char)) s.char = 'sing'; const R = K.ROSTER[s.char];
      show('path', head(`เส้นทางนักสู้${c.loop ? ` รอบที่ ${c.loop + 1}` : ''}`) + `<div class="ladder">${K.PATH.map(([id, st], i) => `<div class="rung ${i < c.stage ? 'done' : i === c.stage ? 'now' : 'later'}" data-id="${id}"><div><b>${K.ROSTER[id].name}</b><span>${K.STAGES[st].name}</span></div></div>`).join('')}</div>
        <div class="chips ten" style="--ch:4.4em">${chips('char', K.IDS, s.char, true)}</div><div class="act2"><p><b>${R.name}</b> ${R.bio}${s.unlocked ? '' : '<br>ชนะบอสศึกที่ 10 เพื่อปลดล็อกโครธัน'}</p><button class="btn hot" data-act="path">เข้าศึกที่ ${c.stage + 1}</button></div>`, 'full'); fill();
    },
    quick() {
      const s = S(), q = s.quick; if (!open(s.char)) s.char = 'sing'; if (!open(q.foe)) q.foe = 'wei';
      show('quick', head('สู้ด่วน') + `<div class="setup"><h3>ตัวเรา</h3><div class="chips ten">${chips('char', K.IDS, s.char, true)}</div><h3>คู่ต่อสู้</h3><div class="chips ten">${chips('foe', K.IDS, q.foe, true)}</div><h3>สนาม</h3><div class="chips">${chips('map', K.MAPS, q.stage)}</div><h3>ความโหด</h3><div class="seg">${K.LVS.map(([n], i) => `<button class="btn ${i === q.lv ? 'sel' : ''}" data-lv="${i}">${n}</button>`).join('')}</div></div>
        <div class="act2"><p><b>${K.ROSTER[s.char].name}</b> ${K.ROSTER[s.char].bio}<br>สกิล ${K.ROSTER[s.char].skName} / อัลติ ${K.ROSTER[s.char].ultName}</p><button class="btn hot" data-act="quick">เริ่มสู้</button></div>`, 'full'); fill();
    },
    ups() {
      const s = S(); show('ups', head('อัปสกิล') + `<div class="ups">${K.UPS.map(u => { const l = s.up[u.id], c = K.upCost(l), mx = l >= K.UP_MAX; return `<div class="up"><div><h3>${u.name}</h3><p>${u.desc}</p><div class="pips" aria-label="ระดับ ${l} จาก ${K.UP_MAX}">${Array.from({ length: K.UP_MAX }, (_, i) => `<i class="${i < l ? 'f' : ''}"></i>`).join('')}</div></div><button class="btn ${!mx && s.pts >= c ? 'gold' : ''}" data-up="${u.id}" ${mx ? 'disabled' : ''}>${mx ? 'เต็ม' : `อัป<small>${K.fmt(c)} แต้ม</small>`}</button></div>`; }).join('')}</div><div class="act2"><p>ผลอัปเกรดใช้กับนักสู้ทุกตัว ได้แต้มจากการแข่งทุกครั้ง แพ้ก็ยังได้ครึ่งหนึ่ง</p></div>`, 'full');
    },
    help() {
      const M = [['ดันจอยซ้าย/ขวา', 'เดินหน้า ถอยหลัง'], ['ดันซ้ำ 2 ครั้งเร็ว ๆ', 'พุ่งเข้าใส่ หรือดีดตัวหลบ'], ['ดันจอยขึ้น / ลง', 'กระโดด / ย่อตัว'], ['หมัด หมัด หมัด', 'คอมโบ 3 จังหวะ'], ['หมัด หมัด เตะ เตะ', 'คอมโบปิดด้วยเตะเหวี่ยง'], ['ลง + หมัด', 'อัปเปอร์คัต เสยลอย'], ['ลง + เตะ', 'กวาดขาล้ม'], ['กระโดด + หมัด/เตะ', 'โจมตีกลางอากาศ'], ['กัน (กดค้าง)', 'ลดดาเมจ 88% กันนานเกินการ์ดจะแตก'], ['สกิล', 'ใช้เกจพลัง 30%'], ['ชาร์จ (กดค้าง)', 'รวมพลัง ระวังโดนสวน'], ['อัลติ', 'เกจเต็ม 100% ปุ่มชาร์จจะเปลี่ยนเป็นอัลติ']];
      show('help', head('วิธีเล่น') + `<div class="cols">${M.map(([a, b]) => `<div class="mv"><b>${a}</b><span>${b}</span></div>`).join('')}</div><div class="act2"><p>ชนะ 2 ใน 3 ยก ต่อสกิลหรืออัลติได้ทันทีหลังหมัดเตะโดน บนคอม: WASD, J หมัด, K เตะ, L กัน, U สกิล, I ชาร์จ/อัลติ</p></div>`, 'full');
    },
    sets() {
      const t = S().set, T = (k, n) => `<button class="tog" data-set="${k}" aria-pressed="${t[k]}">${n}<i>${t[k] ? 'เปิด' : 'ปิด'}</i></button>`;
      show('sets', head('ตั้งค่า') + `<div class="sets">${T('sfx', 'เสียงต่อสู้')}${T('mus', 'ดนตรี')}${T('vib', 'สั่นเมื่อโดน (Android)')}${T('big', 'ปุ่มใหญ่พิเศษ')}</div><div class="act2"><p>${K.app.rot ? 'ปลดล็อกการหมุนจอแล้วถือแนวนอน จะได้ภาพเต็มจอและไม่มีแถบนาฬิกา<br>' : ''}${K.saveOK ? 'แต้ม อัปเกรด และความคืบหน้าบันทึกไว้ในเครื่องนี้อัตโนมัติ' : 'เบราว์เซอร์นี้ไม่ยอมให้บันทึกข้อมูล แต้มจะหายเมื่อปิดเกม ลองออกจากโหมดไม่ระบุตัวตน'}</p><button class="btn" data-act="wipe">ล้างข้อมูลทั้งหมด</button></div>`, 'full');
    },
    pause() { show('pause', `<div class="box"><h2>หยุดเกม</h2><button class="btn hot" data-act="resume">สู้ต่อ</button><div class="row"><button class="btn" data-act="quit">ออกจากเกม</button><button class="btn" data-act="again">เริ่มแมตช์ใหม่</button><button class="btn" data-act="mute">${S().set.sfx || S().set.mus ? 'ปิดเสียงทั้งหมด' : 'เปิดเสียง'}</button></div><p class="note">ออกแล้วกลับหน้าเมนู แต้มเดิมไม่หาย แต่แมตช์นี้ต้องเริ่มใหม่</p></div>`, 'veil'); },
    result(r) {
      const next = r.mode === 'path';
      show('result', `<h2 class="${r.win ? 'w' : ''}">${r.clear ? 'พิชิตโครธัน' : r.win ? 'ชนะ' : 'พ่ายแพ้'}</h2><dl><dt>คะแนนแมตช์</dt><dd>${K.fmt(r.score)}</dd><dt>คอมโบสูงสุด</dt><dd>${r.combo}</dd>${r.perfect ? `<dt>ยกไร้รอยแผล</dt><dd>${r.perfect}</dd>` : ''}${r.clear ? '<dt>โบนัสจบเส้นทาง</dt><dd>10,000</dd>' : ''}<dt class="t">ได้แต้ม</dt><dd class="t">+${K.fmt(r.gain)}</dd></dl><p>${r.first ? 'ปลดล็อกโครธันเป็นตัวเล่นแล้ว' : r.record ? 'ทำสถิติสูงสุดใหม่' : !r.win ? 'แพ้ได้แต้มครึ่งหนึ่ง เอาไปอัปสกิลแล้วกลับมาเอาคืน' : `แต้มสะสม ${K.fmt(S().pts)}`}</p><div class="row"><button class="btn hot" data-act="${next ? 'path' : 'again'}">${next ? (r.win ? 'ศึกต่อไป' : 'แก้มือ') : 'สู้อีกครั้ง'}</button><button class="btn ${K.UPS.some(u => S().up[u.id] < K.UP_MAX && S().pts >= K.upCost(S().up[u.id])) ? 'gold' : ''}" data-go="ups">อัปสกิล</button><button class="btn" data-go="title">เมนู</button></div>`, 'res');
    }
  };
  U.go = (n, a) => { V[n](a); $('#pad').hidden = true; };
  U.hide = () => { U.scr = ''; ui.innerHTML = ''; $('#pad').hidden = false; $('#pad').classList.toggle('big', S().set.big); U.layout(); };

  let armed = 0;
  ui.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; A.unlock(); const d = b.dataset, s = S(); let snd = 'ui';
    if (d.go) { if (K.app.match && K.app.match.phase === 'over') K.app.match = null; if (d.go !== 'title') K.app.scene = 'title'; A.music('menu'); U.go(d.go); }
    else if (d.char) { s.char = d.char; V[U.scr](); K.app.titleDoll(); } else if (d.foe) { s.quick.foe = d.foe; V.quick(); } else if (d.map) { s.quick.stage = d.map; V.quick(); } else if (d.lv) { s.quick.lv = +d.lv; V.quick(); }
    else if (d.up) { const c = K.upCost(s.up[d.up]); if (s.pts >= c && s.up[d.up] < K.UP_MAX) { s.pts -= c; s.up[d.up]++; snd = 'buy'; V.ups(); } else snd = 'no'; }
    else if (d.set) { s.set[d.set] = !s.set[d.set]; A.apply(); V.sets(); }
    else if (d.act === 'path') K.app.fight('path'); else if (d.act === 'quick') K.app.fight('quick'); else if (d.act === 'again') K.app.fight(K.app.mode);
    else if (d.act === 'resume') K.app.pause(false); else if (d.act === 'quit') K.app.quit();
    else if (d.act === 'mute') { const on = !(s.set.sfx || s.set.mus); s.set.sfx = s.set.mus = on; A.apply(); V.pause(); }
    else if (d.act === 'wipe') { if (Date.now() - armed < 3500) { armed = 0; K.wipe(); V.sets(); snd = 'crack'; } else { armed = Date.now(); b.textContent = 'แตะอีกครั้งเพื่อยืนยัน'; b.classList.add('hot'); snd = 'no'; } }
    K.store(); A.play(snd);
  });

  // ---------- จอยและปุ่ม (รองรับหลายนิ้ว และจอที่หมุน) ----------
  const pad = $('#pad'), joy = $('#joy'), knob = $('#knob'), btns = [...pad.querySelectorAll('.act')], ptr = new Map(); let home, joyId = null, org, geo = [], em = 16;
  U.layout = () => { em = K.app.em; home = { x: K.app.sl + em * 6.3, y: K.app.ph - K.app.sb - em * 5.7 }; if (joyId === null) place(home); geo = btns.map(b => ({ b, k: b.dataset.k, x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight / 2, r: b.offsetWidth / 2 })); };
  const place = p => { joy.style.left = p.x + 'px'; joy.style.top = p.y + 'px'; };
  const C = () => K.app.ctl, DIR = ['l', 'r', 'u', 'd'];
  const dirs = (x, y) => { const c = C(), L = Math.hypot(x, y), dead = em * 1.05, a = Math.atan2(y, x), on = { l: 0, r: 0, u: 0, d: 0 }; if (L > dead) { const cx = Math.cos(a), sy = Math.sin(a); if (cx > .42) on.r = 1; if (cx < -.42) on.l = 1; if (sy < -.55 && L > em * 1.7) on.u = 1; if (sy > .55) on.d = 1; } for (const k of DIR) on[k] ? c.h[k] || c.press(k) : c.release(k); const m = Math.min(1, em * 3 / (L || 1)); knob.style.transform = `translate(${x * m}px,${y * m}px)`; };
  const near = p => { let best = null, bd = 1e9; for (const g of geo) { const d = Math.hypot(p.x - g.x, p.y - g.y) / g.r; if (d < 1.45 && d < bd) { bd = d; best = g; } } return best; };
  const down = g => { g.b.classList.add('on'); const c = C(); if (g.k === 'x') { const m = K.app.match; m && m.a.en >= 100 ? c.press('x') : c.press('c'); } else c.press(g.k); }, up = g => { g.b.classList.remove('on'); const c = C(); if (g.k === 'x') { c.release('x'); c.release('c'); } else c.release(g.k); };
  pad.addEventListener('pointerdown', e => {
    if (e.target.closest('#bPause')) return; e.preventDefault(); A.unlock(); const p = K.app.pt(e), g = near(p); try { pad.setPointerCapture(e.pointerId); } catch (_) {}
    if (g) { ptr.set(e.pointerId, g); down(g); } else if (p.x < K.app.pw * .46 && joyId === null) { joyId = e.pointerId; const dh = Math.hypot(p.x - home.x, p.y - home.y); org = dh < em * 4.6 ? home : { x: Math.max(p.x, K.app.sl + em * 3.4), y: Math.min(p.y, K.app.ph - em * 3.2) }; place(org); dirs(p.x - org.x, p.y - org.y); }
  });
  pad.addEventListener('pointermove', e => { const p = K.app.pt(e); if (e.pointerId === joyId) return dirs(p.x - org.x, p.y - org.y); const g = ptr.get(e.pointerId); if (g) { const n = near(p); if (n && n !== g) { up(g); ptr.set(e.pointerId, n); down(n); } } });
  const end = e => { if (e.pointerId === joyId) { joyId = null; dirs(0, 0); place(home); } const g = ptr.get(e.pointerId); if (g) { ptr.delete(e.pointerId); up(g); } };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  U.releaseAll = () => { for (const g of ptr.values()) g.b.classList.remove('on'); ptr.clear(); if (joyId !== null) { joyId = null; knob.style.transform = ''; place(home); } C().clear(); };
  $('#bPause').addEventListener('click', () => K.app.pause(true));

  let ls = -1, lx = -1; const bS = $('#bS'), bX = $('#bX'), tX = bX.firstElementChild;
  let vs = null; U.sync = m => { const v = m.phase === 'vs'; if (v !== vs) { vs = v; pad.classList.toggle('vs', v); } const en = Math.round(m.a.en); if (en === ls) return; ls = en; bS.style.setProperty('--v', Math.min(100, en / K.SKILL_COST * 100)); bS.classList.toggle('go', en >= K.SKILL_COST); bX.style.setProperty('--v', en); const f = m.a.en >= 100 ? 1 : 0; if (f !== lx) { lx = f; bX.classList.toggle('go', !!f); tX.textContent = f ? 'อัลติ' : 'ชาร์จ'; } };

  const KM = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyJ: 'p', KeyZ: 'p', KeyK: 'k', KeyX: 'k', KeyL: 'b', KeyC: 'b', KeyU: 's', KeyV: 's', KeyI: 'x', KeyB: 'x' };
  addEventListener('keydown', e => { const m = K.app.match; if (!m || U.scr && U.scr !== 'pause') return; if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return K.app.pause(U.scr !== 'pause'); } const k = KM[e.code]; if (!k || U.scr) return; e.preventDefault(); if (e.repeat) return; k === 'x' ? C().press(m.a.en >= 100 ? 'x' : 'c') : C().press(k); });
  addEventListener('keyup', e => { const k = KM[e.code]; if (!k) return; if (k === 'x') { C().release('x'); C().release('c'); } else C().release(k); });
}
