// Garde toute l'app dans le téléphone et dit quand elle peut se passer de réseau.
{
const etat = document.getElementById('etat');
const dit = (s, ms) => self.direCiel?.(s, ms);
const rate = () => { etat.textContent = 'Pas encore disponible hors ligne. Rouvre la page avec du réseau.'; };
async function complet() {
  for (const n of await caches.keys()) if (n.startsWith('ciel-')) { const c = await caches.open(n); if (await c.match('ciel.json') && await c.match('voie-lactee.jpg') && await c.match('index.html')) return true; }
  return false;
}
const pret = annonce => { etat.textContent = 'Prêt hors ligne : tout le ciel est dans ton iPhone.'; if (annonce) dit('Prêt hors ligne : tu peux couper le réseau.', 6000); };
(async () => {
  if (!('serviceWorker' in navigator)) return rate();
  const deja = await complet(), pilote = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (pilote) dit('Nouvelle version prête : ferme l’app et rouvre-la.', 9000); });
  if (deja) pret(false);
  try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!deja) { if (await complet()) pret(true); else rate(); } }
  catch (e) { if (!deja) rate(); }
  navigator.storage?.persist?.().catch(() => {});
})();
}
