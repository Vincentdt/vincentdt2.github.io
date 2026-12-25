// Mémoire hors ligne. Le nom change à chaque version, ce qui remplace l'ancienne d'un bloc.
const NOM = 'ciel-49205afcdd';
const FICHIERS = ["./", "index.html", "histoires.js", "ciel.js", "hors-ligne.js", "astronomy.js", "ciel.json", "voie-lactee.jpg", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png", "jost-latin-400-normal.woff2", "jost-latin-500-normal.woff2", "jost-latin-600-normal.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(NOM).then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('ciel-') && n !== NOM).map(n => caches.delete(n)))).then(() => caches.delete('voixciel')).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NOM).then(async c => (await c.match(e.request, {ignoreSearch: true})) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
