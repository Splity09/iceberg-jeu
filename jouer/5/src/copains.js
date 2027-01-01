import { BOUCLE, PERCHE } from './regles.js';
export function marches(score) { const n = Math.max(PERCHE.min, score - PERCHE.sous), m = Math.max(PERCHE.min, Math.round(score * BOUCLE.copains.mi)); return n - m > BOUCLE.copains.pres ? [n, m] : [n]; }
export function accueillir(nuages, score, amis) {
  const R = BOUCLE.copains, L = nuages.map((c) => ({ n: c.n, L: [...c.L] })), M = marches(score);
  amis.forEach((ami, i) => { const n = M[i]; if (!n || !ami) return; const v = L.filter((c) => Math.abs(c.n - n) <= R.pres).sort((a, b) => Math.abs(a.n - n) - Math.abs(b.n - n))[0]; if (v) { v.n = Math.min(v.n, n); v.L = [...v.L, ami].slice(-R.par); } else L.push({ n, L: [ami] }); });
  return L.sort((a, b) => a.n - b.n).slice(-R.nuages);
}
