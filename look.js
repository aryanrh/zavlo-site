// The finish picked on the front page, worn by every page. It is kept in this browser and sent nowhere. Runs before the page is drawn, so no other colour shows first.
'use strict';
const LOOKS = { gold: '#0b0907', sapphire: '#070a13', rose: '#0d0909', platinum: '#0a0b0d', ruby: '#0e070a', amethyst: '#0b0812' }; // Each with its --canvas in style.css, for the browser's own bar
function wear(look) {
  const root = document.documentElement;
  if (LOOKS[look]) root.dataset.look = look; else delete root.dataset.look;
  document.querySelector('meta[name=theme-color]').content = LOOKS[look] ?? '#070709';
  document.querySelectorAll('.dot').forEach(b => b.setAttribute('aria-pressed', b.dataset.look === (root.dataset.look ?? 'emerald')));
}
function wearKept() {
  let look;
  try { look = localStorage.getItem('look'); } catch { /* Storage is blocked: the look lasts for this page only. */ }
  if (look) wear(look);
}
wearKept();
addEventListener('pageshow', e => { if (e.persisted) wearKept(); }); // Back to a page the browser had put aside
