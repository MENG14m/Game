'use strict';
// ค่ากลาง + helper + ระบบเซฟ (localStorage)
const K = window.K = {};
K.H = 540;          // ความสูงของฉากในหน่วยเสมือน
K.W = 1168;         // ความกว้างที่มองเห็น (ปรับตามจอ)
K.GROUND = 432;     // ระดับพื้นที่ตัวละครยืน
K.WORLD = 1700;     // ความกว้างของสนาม

K.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
K.lerp = (a, b, t) => a + (b - a) * t;
K.rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
K.pick = a => a[Math.floor(Math.random() * a.length)];
K.fmt = n => Math.round(n).toLocaleString('en-US');
// สุ่มแบบกำหนด seed ให้ฉากหน้าตาเหมือนเดิมทุกครั้ง
K.seed = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- อัปเกรด ----------
K.UP_MAX = 10;
K.UPS = [
  { id: 'punch',  name: 'หมัดเหล็ก',   desc: 'ดาเมจหมัด +5% ต่อระดับ' },
  { id: 'kick',   name: 'แข้งพิฆาต',   desc: 'ดาเมจเตะ +5% ต่อระดับ' },
  { id: 'skill',  name: 'วิชาลับ',     desc: 'ดาเมจสกิลและอัลติ +6% ต่อระดับ' },
  { id: 'hp',     name: 'กายทรหด',     desc: 'เลือดสูงสุด +5% ต่อระดับ' },
  { id: 'guard',  name: 'หนังเหนียว',  desc: 'รับดาเมจน้อยลง 3% ต่อระดับ' },
  { id: 'charge', name: 'ลมปราณ',      desc: 'เกจพลังขึ้นเร็วขึ้น 8% ต่อระดับ' }
];
K.upCost = lv => Math.round(2500 * Math.pow(1.36, lv) / 100) * 100;

// ---------- เซฟ ----------
const SAVE_KEY = 'krodhan.save.v1';
const fresh = () => ({
  pts: 0, career: 0, best: 0, wins: 0, losses: 0, combo: 0, clears: 0, unlocked: false,
  char: 'sing', up: { punch: 0, kick: 0, skill: 0, hp: 0, guard: 0, charge: 0 },
  camp: null, pv: 2, quick: { foe: 'wei', stage: 'wall', lv: 1 },
  set: { sfx: true, mus: true, vib: true, big: false }
});
K.save = fresh();
K.saveOK = true;
K.load = () => {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (d && typeof d === 'object') {
      const f = fresh();
      K.save = { ...f, ...d, up: { ...f.up, ...d.up }, set: { ...f.set, ...d.set }, quick: { ...f.quick, ...d.quick }, pv: 2 };
      // เส้นทางเดิมมี 5 ศึก บอสอยู่ศึกที่ 5 ตอนนี้ย้ายไปศึกที่ 10
      if (d.pv !== 2 && K.save.camp && K.save.camp.stage >= 4) K.save.camp.stage = 9;
    }
  } catch (e) { K.saveOK = false; }
};
K.store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(K.save)); K.saveOK = true; } catch (e) { K.saveOK = false; } };
K.wipe = () => { const set = K.save.set; K.save = fresh(); K.save.set = set; K.store(); };
K.buzz = ms => { if (K.save.set.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
K.load();
