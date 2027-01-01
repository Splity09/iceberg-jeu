import { S, sauver, cumul, videosRestantes, videoOeuf } from './donnees.js';
import { T } from './textes.js';
import { I } from './icones.js';
import * as O from './oeuf.js';
import { X } from './oeuftextes.js';

let B = null; export const relier = (b) => { B = b; }; const actif = () => !!B && !B.ferme && O.OEUF.actif && S.geste === 'glisse' && cumul('parties') >= O.OEUF.des;
const q = (s, r) => r.querySelector(s), dessin = (x, taille = 1.5, humeur = 'joie') => `<canvas data-animal="${x.rang}" data-look='${JSON.stringify(x.look)}' data-humeur="${humeur}" data-taille="${taille}" data-dy=".1"></canvas>`, jauge = (k) => `<div class="jauge"><i style="width:${Math.max(4, k * 100)}%"></i></div>`;
export const pret = actif, neufs = () => actif() && S.bebesNeufs.length > 0;

function animer(c, sorte, de, a, apres) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), t0 = performance.now(); let cligne = 1.6, der = t0, dit = false; O.charger(sorte); (function image(t = performance.now()) {
    if (!c.isConnected) return; requestAnimationFrame(image); const dt = Math.min(.05, (t - der) / 1000), s = (t - t0) / 1000; der = t; if (!O.pret(sorte) || !c.clientWidth) return; const l = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (c.width !== l || c.height !== h) { c.width = l; c.height = h; }
    const u = Math.max(0, Math.min(1, (s - .55) / .7)), k = de + (a - de) * (1 - (1 - u) ** 2); if (u >= 1 && !dit) { dit = true; apres?.(); } if ((cligne -= dt) < -.13) cligne = 1.2 + Math.random() * 2.6; const vif = u > 0 && u < 1 ? 1 : O.reste() <= O.OEUF.bientot ? Math.max(0, Math.sin(s * 2.4)) : 0, g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, l, h); g.translate(l / 2, h * .97); g.rotate(Math.sin(s * 1.7) * .05 + Math.sin(s * 34) * .07 * vif); const p = Math.sin(s * 2.3) * .012; g.scale(1 + p, 1 - p); O.dessiner(g, sorte, h * .78, k, { cligne: cligne < 0 ? 1 : 0, vx: Math.sin(s * .8), vy: .3 });
  })();
}
const sorte = () => O.sorteDe(O.preparer());

export function coin(P) {
  if (!actif() || P.mode !== 'solo' || !P.oeuf) return ''; if (P.nes?.length) return `<button class="couvee ne" data-a="nid" aria-label="${X().titre}">${dessin(P.nes.at(-1).x)}<b>${O.nes()}/${O.BEBES.length}</b></button>`;
  return `<button class="couvee" data-a="nid" aria-label="${O.reste() > 0 ? X().encore(O.reste()) : X().pres}"><canvas class="oeufV"></canvas>${jauge(P.oeuf.k0 || 0)}<b>${O.reste()}</b>${offre() ? `<em>${I.video}</em>` : ''}</button>`;
}
const offre = () => O.part() >= O.OEUF.pub && O.reste() > 0 && videosRestantes('oeuf') > 0 && B.video();
export function montrer(v, P) {
  const c = q('.couvee', v); if (!c || c.matches('.ne')) return; setTimeout(() => { if (c.isConnected && !c.matches('.ne') && !q('em', c) && offre()) c.insertAdjacentHTML('beforeend', `<em>${I.video}</em>`); }, 2500); const k = O.part(); setTimeout(() => { if (c.isConnected) q('.jauge i', c).style.width = `${Math.max(4, k * 100)}%`; }, 550); animer(q('canvas', c), P.oeuf.sorte, P.oeuf.k0 || 0, k, () => { if (k > (P.oeuf.k0 || 0)) { B.son.jouer('pose1', { v: .35, r: 1.5, min: 0 }); c.classList.add('chaud'); } });
}
export const phrase = (P) => (!actif() || P.mode !== 'solo' || !P.oeuf ? '' : P.nes?.length ? (P.nes.length > 1 ? X().nes : P.nes[0].neuf ? X().ne : X().connu) : O.reste() <= 0 ? X().pres : O.reste() <= Math.max(12, P.tour.score * .5) ? X().encore(O.reste()) : '');

const vignette = (x, neuf) => { const n = S.bebes[x.id]; return `<i class="r${x.rare}${n ? '' : ' ombre'}${neuf ? ' neuf' : ''}">${dessin(x, 1.5, n ? 'joie' : 'calme')}</i>`; };
export function nid() {
  const N = [...S.bebesNeufs], n = O.nes(), s = sorte(); if (N.length) { S.bebesNeufs = []; sauver(); } const w = B.voile(`<h2>${X().titre} ${n}/${O.BEBES.length}</h2><div class="nidV"><canvas class="oeufV"></canvas><div>${jauge(O.part())}<b>${O.reste() > 0 ? X().encore(O.reste()) : X().pres}</b>${offre() ? B.bouton('finir', T.regarder, 'vert petit', I.video) : ''}</div></div><p class="note">${n === O.BEBES.length ? X().plein : X().note}</p><div class="bebes">${O.BEBES.map((x) => vignette(x, N.includes(x.id))).join('')}</div><div class="boutons">${B.bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => w.remove(), finir: () => finir(w) }, 'nid');
  B.portraits(w); animer(q('.oeufV', w), s, O.part(), O.part()); return w;
}
async function finir(w) {
  const donner = () => {      // aussi quand la réponse de la pub arrive en retard : ce qui est à l'écran suit toujours
    const dit = X().encore(O.reste()); videoOeuf(); const r = O.eclore(), mot = r.neuf ? X().ne : X().connu, m = document.querySelector('.bilan .mot'), c = document.querySelector('.bilan .couvee'), l = document.querySelector('.nidL'); if (m?.textContent === dit) m.textContent = mot; if (c) { c.classList.add('ne'); c.innerHTML = `${dessin(r.x)}<b>${O.nes()}/${O.BEBES.length}</b>`; B.portraits(c); }
    if (l) { const n = document.createElement('canvas'); n.className = 'oeufV'; q('canvas', l).replaceWith(n); q('b', l).textContent = `${X().titre} ${O.nes()}/${O.BEBES.length}`; q('.jauge i', l).style.width = `${Math.max(4, O.part() * 100)}%`; q('small', l).textContent = X().encore(O.reste()); animer(n, sorte(), O.part(), O.part()); } return { ...r, mot };
  }; if (await B.regarder(() => donner().mot)) { const r = donner(); w.remove(); naissance(r); }
}
function naissance({ x, neuf }) {
  const w = B.voile(`<h2>${neuf ? X().ne : X().connu}</h2><div class="grandRare naissance r${x.rare}">${dessin(x)}</div><p>${O.nes()}/${O.BEBES.length}</p><div class="boutons">${B.bouton('fermer', T.fermer, 'vert')}</div>`, { fermer: () => w.remove() }); S.bebesNeufs = S.bebesNeufs.filter((i) => i !== x.id); sauver(); B.portraits(w); B.son.jouer('rare', { v: .9 }); B.son.jouer('sauve', { v: .6, delai: .08 }); B.son.voix(x.rang, { v: .7, r: 1.5, delai: .2 }); B.son.vibrer(3); B.fete();
}
export const ligne = () => (actif() ? `<button class="fiche nidL${neufs() ? ' neuf' : ''}" data-a="nid"><canvas class="oeufV"></canvas><div class="milieu"><b>${X().titre} ${O.nes()}/${O.BEBES.length}</b>${jauge(O.part())}<small>${O.reste() > 0 ? X().encore(O.reste()) : X().pres}</small></div></button>` : '');
export const animerLigne = (r) => { const c = r && q('.nidL canvas', r); if (c) animer(c, sorte(), O.part(), O.part()); };

let cligne = 2; export const place = { x: 0, y: 0, r: 0, vu: false };
export function surGlace(g, x, y, h, dt, t) {
  if (!actif() || cumul('parties') < 2) { place.vu = false; return; } const s = sorte(); if (!(place.vu = !!O.pret(s))) return; if ((cligne -= dt) < -.13) cligne = 1.4 + Math.random() * 3; const vif = O.reste() <= O.OEUF.bientot ? Math.max(0, Math.sin(t * 2.2)) : Math.max(0, Math.sin(t * .9) - .93) * 9;
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.6) * .03 + Math.sin(t * 33) * .06 * vif); O.dessiner(g, s, h, O.part(), { cligne: cligne < 0 ? 1 : 0, vx: Math.sin(t * .7), vy: .5 }); g.restore();
}
