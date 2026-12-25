// Mémoire hors ligne. Le nom change à chaque version, ce qui remplace l'ancienne d'un bloc.
const NOM = 'ciel-06c6e3cda9';
const FICHIERS = ["./", "index.html", "histoires.js", "voix.json", "ciel.js", "hors-ligne.js", "astronomy.js", "ciel.json", "voie-lactee.jpg", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png", "jost-latin-400-normal.woff2", "jost-latin-500-normal.woff2", "jost-latin-600-normal.woff2"];
const VOIX = ["voix-femme-8ea42d2f.mp3", "voix-homme-3a143a80.mp3"];
self.addEventListener('install', e => e.waitUntil(caches.open(NOM).then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('ciel-') && n !== NOM).map(n => caches.delete(n)))).then(() => caches.open('voixciel')).then(async c => { for (const q of await c.keys()) if (!VOIX.some(v => q.url.endsWith(v))) await c.delete(q); }).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/voix-[^/]*[.]mp3$/.test(e.request.url)) { e.respondWith(caches.open('voixciel').then(async c => (await c.match(e.request)) || fetch(e.request))); return; }
  e.respondWith(caches.open(NOM).then(async c => (await c.match(e.request, {ignoreSearch: true})) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
