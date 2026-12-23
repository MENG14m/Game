'use strict';
// เก็บเกมทั้งเกมไว้ในเครื่อง เล่นได้ตอนไม่มีเน็ต (เปลี่ยนเลขเวอร์ชันเมื่อแก้ไฟล์)
const V = 'krodhan-6';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['core', 'audio', 'fighters', 'fighters2', 'stages', 'fx', 'fight', 'ui', 'main'].map(n => `js/${n}.js`),
  ...['thai-500-normal', 'latin-500-normal', 'thai-800-italic', 'latin-800-italic'].map(n => `fonts/kanit-${n}.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('krodhan-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
