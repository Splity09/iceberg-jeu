import * as D from './donnees.js';
import { S, sauver } from './donnees.js';
import { NUMEROS, codeInvitation, codeMerci, lireAmi } from './code.js';

export const FAMILLE = { id: 'brainrot', liste: () => D.BRAINROT, recevoir: D.donnerChat };
export const PIECES = 1000, MAX = 25;      // après les cinq doudous, mille pièces par ami (le plus gros colis du jour, à peu près cinq parties) ; vingt-cinq amis au plus, dit à l'écran
export const OFFERT = true;      // le premier paquet est pour tout le monde, une fois, invité ou pas : Apple refuse qu'on récompense quelqu'un d'être venu par une invitation
const NOUVEAU = 200;      // vingt parties tiennent dans une première soirée : un ami vraiment invité qui rouvre le lien le lendemain compte encore. Au-delà, on n'est plus un nouveau venu

export const cadeauAmi = (n) => (n <= FAMILLE.liste().length ? { q: 'doudou', c: FAMILLE.liste()[n - 1], n } : { q: 'pieces', x: PIECES, n });
export const prochain = () => { for (let n = 1; ; n++) { const g = cadeauAmi(n); if (g.q === 'pieces' || !D.possede(g.c)) return g; } };

const cle = (t) => { let h = 2166136261; for (const c of String(t)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };      // une empreinte courte : elle ne quitte jamais le téléphone
const ent = (x, max) => (Number.isFinite(+x) ? Math.max(0, Math.min(max, Math.floor(+x))) : 0), liste = (x, max) => (Array.isArray(x) ? x.slice(-max) : []), nom = (t) => (typeof t === 'string' ? [...t].slice(0, 24).join('') : '');
const neuf = () => 1 + Math.floor(Math.random() * (NUMEROS - 1));
let vu = null;
export function M() {
  if (S.invit && S.invit === vu) return vu; const o = S.invit && typeof S.invit === 'object' && !Array.isArray(S.invit) ? S.invit : {}, nombres = (L) => [...new Set(liste(L, 99).filter((x) => Number.isInteger(x) && x > 0 && x < NUMEROS))], mots = (L, max) => [...new Set(liste(L, max).filter((x) => typeof x === 'string' && x && x.length < 9))];
  vu = S.invit = { moi: ent(o.moi, NUMEROS - 1) || neuf(), parrain: ent(o.parrain, NUMEROS - 1), merci: !!o.merci, offert: !!o.offert, n: ent(o.n, MAX), connus: mots(o.connus, 600), comptes: mots(o.comptes, 20), recus: nombres(o.recus), paquets: liste(o.paquets, MAX + 1).filter((p) => p && ['offert', 'ami', 'merci'].includes(p.q)).map((p) => ({ q: p.q, nom: nom(p.nom) })) };
  if (OFFERT && !vu.offert) { vu.offert = true; vu.paquets.unshift({ q: 'offert', nom: '' }); } return vu;
}
const ajouter = (q, qui = '') => { const m = M(); if (m.n >= MAX) return false; m.n++; m.paquets.push({ q, nom: nom(qui) }); return true; };

export function regarder(amis, compte) {
  if (!compte) return 0; const m = M(), k = cle(compte), premiere = !m.comptes.includes(k), N = amis.map((a) => [cle(a.id), a.nom]).filter(([i], j, L) => !m.connus.includes(i) && L.findIndex((x) => x[0] === i) === j); if (!premiere && !N.length) return 0;
  let n = 0; if (premiere) m.comptes.push(k); for (const [i, qui] of N) { m.connus.push(i); if (!premiere && ajouter('ami', qui)) n++; } sauver(); return n;
}

export const invitation = () => codeInvitation(M().moi), merci = () => codeMerci(M().parrain, M().moi);
export const merciPret = () => !!M().parrain && D.cumul('parties') > 0;      // il a joué : son merci vaut quelque chose
export const merciDu = () => merciPret() && !M().merci;
export const merciParti = () => { M().merci = true; sauver(); };
export const lire = lireAmi;
export function recevoirLien({ genre, a, b }) {
  const m = M(); if (genre === 'invitation') {
    if (a === m.moi) return 'soi'; if (m.parrain === a) return merciPret() ? 'merci' : 'joue'; if (m.recus.includes(a)) return 'deja'; if (m.parrain || S.habitue || D.cumul('parties') >= NOUVEAU) return 'ancien';
    m.parrain = a; m.merci = false; sauver(); return merciPret() ? 'merci' : 'joue';
  }
  if (b === m.moi) return 'soi'; if (a !== m.moi) return 'autre'; if (m.recus.includes(b) || m.parrain === b) return 'deja'; if (!ajouter('merci')) return 'plein'; m.recus.push(b); sauver(); return 'paquet';
}

export const attente = () => (D.cumul('parties') > 0 ? M().paquets.length : 0);      // jamais avant la première partie
export function dedans() { const m = M(), p = m.paquets[0]; if (!p) return null; const g = prochain(), k = g.q === 'pieces' ? m.paquets.length : 1; return { ...g, ...(g.q === 'pieces' ? { x: g.x * k } : {}), nom: k > 1 ? '' : p.nom, combien: k }; }
export function ouvrir() { const g = dedans(); if (!g) return null; M().paquets.splice(0, g.combien); if (g.q === 'pieces') { S.pieces += g.x; sauver(); } else FAMILLE.recevoir(g.c); return g; }
