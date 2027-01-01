import { S, nurserie, sauver } from './donnees.js';
import { image } from './fond.js';
import { NET } from './regles.js';

export const OEUF = { get actif() { return NET.actif && !globalThis.ICEBERG_DEFI; }, des: 1, besoins: [12, 25, 45, 65, 85, 100, 120, 140], apres: 150, plein: 200, fele: .34, ouvert: .68, bientot: 6, pub: .6, pubsJour: 3, encore: 60 };      // des : parties jouées avant le premier œuf ; besoins : doudous pour chaque œuf ; pub : à partir de quelle part une vidéo peut le finir ; encore : les pièces d'un bébé déjà connu
const SORTES = ['laine', 'or', 'arcenciel'], b = (id, rang, f, rare = 1, s = '') => ({ id, rang, rare, look: { f, ...(s ? { s } : {}), t: 'coquille' } });
export const BEBES = [
  b('koala', 2, 'koala'), b('pingouin', 0, 'copains'), b('lapin', 1, 'copains'), b('poussin', 0, 'ferme'), b('cochon', 1, 'ferme'), b('grenouille', 0, 'jungle'), b('singe', 1, 'jungle'), b('macareux', 0, 'banquise'), b('phoque', 1, 'banquise'), b('herisson', 0, 'foret'), b('ecureuil', 1, 'foret'), b('ours', 2, 'banquise'), b('mouton', 2, 'ferme'), b('tricera', 1, 'dinos'),
  b('axolotl', 0, 'stars', 2), b('loutre', 1, 'stars', 2), b('suricate', 0, 'savane', 2), b('zebre', 1, 'savane', 2), b('fraise', 0, 'gourmands', 2), b('fantome', 0, 'magie', 2), b('tigre', 2, 'jungle', 2),
  b('koalarc', 2, 'koala', 3, 'arcenciel'), b('licorne', 1, 'magie', 3, 'nuit'), b('renard', 2, 'copains', 3, 'or'),
];
nurserie.voulu = () => OEUF.actif; nurserie.de = (rang) => { const L = OEUF.actif ? BEBES.filter((x) => x.rang === rang && S.bebes[x.id]) : []; return L.length ? [L[Math.floor(Math.random() * L.length)].look] : []; };
export const bebe = (id) => BEBES.find((x) => x.id === id), nes = () => BEBES.filter((x) => S.bebes[x.id]).length;
export const besoin = (n = S.oeuf.n) => OEUF.besoins[n] ?? (nes() < BEBES.length ? OEUF.apres : OEUF.plein);
export const reste = () => Math.max(0, besoin() - S.oeuf.c), part = () => Math.min(1, S.oeuf.c / besoin());
export const sorteDe = (x) => SORTES[(x?.rare || 1) - 1];
function tirer(n) {
  const M = BEBES.filter((x) => !S.bebes[x.id]), L = M.length ? M : BEBES; if (!n && M.includes(BEBES[0])) return BEBES[0]; const d = Math.random(), r = n === 7 || d < .07 ? 3 : n === 2 || d < .32 ? 2 : 1, Q = [r, r - 1, r + 1, 1, 2, 3].map((k) => L.filter((x) => x.rare === k)).find((q) => q.length); return Q[Math.floor(Math.random() * Q.length)];
}
export function preparer() { if (!bebe(S.oeuf.id)) S.oeuf.id = tirer(S.oeuf.n).id; charger(sorteDe(bebe(S.oeuf.id))); return bebe(S.oeuf.id); }
export function eclore() { const x = preparer(), neuf = !S.bebes[x.id], trop = Math.max(0, S.oeuf.c - besoin()); S.bebes[x.id] = (S.bebes[x.id] || 0) + 1; if (neuf) { if (!S.bebesNeufs.includes(x.id)) S.bebesNeufs.push(x.id); } else S.pieces += OEUF.encore; S.oeuf = { n: S.oeuf.n + 1, c: trop, id: '' }; preparer(); sauver(); return { x, neuf }; }

const images = new Map();
export const charger = (sorte) => { if (images.has(sorte)) return images.get(sorte).attente; const q = {}; q.attente = Promise.all(['entier', 'fele', 'bas', 'haut'].map((k) => image(`ui/oeuf_${sorte}_${k}.webp`).then((i) => { q[k] = i; }))).then(() => { q.pret = true; }).catch(() => { setTimeout(() => images.delete(sorte), 5000); }); images.set(sorte, q); return q.attente; };
export const pret = (sorte) => images.get(sorte)?.pret;
const COTE = 1.24;
export function dessiner(g, sorte, h, k, { leve = 0, cligne = 0, vx = 0, vy = 0 } = {}) {
  const I = images.get(sorte); if (!I?.pret) return false; const c = h * COTE, poser = (im) => g.drawImage(im, -c / 2, -h * .5 - c / 2, c, c); if (k < OEUF.ouvert) { poser(k < OEUF.fele ? I.entier : I.fele); return true; }
  const y = -h * (.60 + leve * .04), rx = h * .335, ry = h * (.165 + leve * .05); g.fillStyle = '#33202b'; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { const x = s * h * .135, r = h * .088, o = 1 - cligne * .92; g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x, y, r, r * o, 0, 0, 7); g.fill(); if (o > .3) { g.fillStyle = '#20131c'; g.beginPath(); g.arc(x + vx * r * .42, y - vy * r * .42, r * .62, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + vx * r * .42 + r * .22, y - vy * r * .42 - r * .26, r * .22, 0, 7); g.fill(); } }
  poser(I.bas); g.save(); g.translate(h * .03, -h * (.20 + leve * .16)); g.rotate(.09 + leve * .16); poser(I.haut); g.restore(); return true;
}
export const coquille = (sorte, q) => images.get(sorte)?.[q];
