// Garde toute l'app dans le téléphone et dit quand elle peut se passer de réseau.
{
const etat = document.getElementById('etat');
const pret = nouveau => { etat.textContent = 'Prêt hors ligne : tout le ciel est dans ton iPhone.'; if (nouveau) self.direCiel?.('Prêt hors ligne : tu peux couper le réseau.', 6000); };
const rate = () => { etat.textContent = 'Pas encore disponible hors ligne. Rouvre la page avec du réseau.'; };
async function complet() {
  for (const n of await caches.keys()) if (n.startsWith('ciel-')) { const c = await caches.open(n); if (await c.match('ciel.json') && await c.match('voie-lactee.jpg') && await c.match('index.html')) return true; }
  return false;
}
(async () => {
  if (!('serviceWorker' in navigator)) return rate();
  const deja = await complet(), pilote = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (pilote) self.direCiel?.('Nouvelle version prête : ferme l’app et rouvre-la.', 9000); });
  if (deja && navigator.serviceWorker.controller) pret(false);
  try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (await complet()) { if (!deja) pret(true); else pret(false); } else rate(); }
  catch (e) { if (!deja) rate(); }
  navigator.storage?.persist?.().catch(() => {});
})();
}
