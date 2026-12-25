// Garde toute l'app dans le téléphone et dit quand elle peut se passer de réseau.
{
const etat = document.getElementById('etat');
const dit = (s, ms) => self.direCiel?.(s, ms);
const rate = () => { etat.textContent = 'Pas encore disponible hors ligne. Rouvre la page avec du réseau.'; };
async function complet() {
  for (const n of await caches.keys()) if (n.startsWith('ciel-')) { const c = await caches.open(n); if (await c.match('ciel.json') && await c.match('voie-lactee.jpg') && await c.match('index.html')) return true; }
  return false;
}
const choix = () => { try { return JSON.parse(localStorage.getItem('ciel.X')) || 'femme'; } catch { return 'femme'; } };
async function voix(annonce) { // la voix choisie est gardée à part : une mise à jour du ciel ne la retélécharge pas
  const v = choix(); if (v === 'iphone') { etat.textContent = 'Prêt hors ligne : tout le ciel est dans ton iPhone.'; if (annonce) dit('Prêt hors ligne : tu peux couper le réseau.', 6000); return; }
  try {
    const f = (await (await fetch('voix.json')).json())[v].fichier, c = await caches.open('voixciel');
    if (!await c.match(f)) { annonce = true; etat.textContent = 'Le ciel est prêt hors ligne. La voix se télécharge…'; await c.add(f); }
    etat.textContent = 'Prêt hors ligne : le ciel et la voix sont dans ton iPhone.'; if (annonce) dit('Prêt hors ligne, voix comprise : tu peux couper le réseau.', 6000);
  } catch { etat.textContent = 'Le ciel est prêt hors ligne, mais pas encore la voix. Rouvre l’app avec du réseau.'; }
}
(async () => {
  if (!('serviceWorker' in navigator)) return rate();
  const deja = await complet(), pilote = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (pilote) dit('Nouvelle version prête : ferme l’app et rouvre-la.', 9000); });
  if (deja) voix(false);
  try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!deja) { if (await complet()) await voix(true); else rate(); } }
  catch (e) { if (!deja) rate(); }
  navigator.storage?.persist?.().catch(() => {});
})();
addEventListener('voixchoisie', () => voix(false));
}
