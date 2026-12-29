const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', V = 5;      // V : la version du jeu. Une autre version donne une autre tour pour la même graine : son code est refusé
const somme = (L) => L.reduce((s, v, i) => (s * 7 + v + i) % 31, 5);
export const GRAINES = 2 ** 30;
export const nouvelleGraine = () => Math.floor(Math.random() * GRAINES);
export function coder(graine, score) { const L = [V]; for (let i = 5; i >= 0; i--) L.push(Math.floor(graine / 32 ** i) % 32); const s = Math.max(0, Math.min(1023, score)); L.push(s >> 5, s & 31); L.push(somme(L)); const t = L.map((v) => A[v]).join(''); return t.slice(0, 5) + '-' + t.slice(5); }
export let ancien = false;      // le dernier code lu était juste, mais fait par une autre version du jeu
export function decoder(txt) {
  ancien = false;
  const lire = (t) => { const L = [...t].map((c) => A.indexOf(c)); if (L.length !== 10 || L.includes(-1) || somme(L.slice(0, 9)) !== L[9]) return null; if (L[0] !== V) { ancien ||= L[0] > 0 && L[0] < 9; return null; } return { graine: L.slice(1, 7).reduce((n, v) => n * 32 + v, 0), score: L[7] * 32 + L[8] }; };
  const net = (t) => t.toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0'), m = String(txt).match(/[0-9A-Za-z]{5}\s*[-–]\s*[0-9A-Za-z]{5}/g) || []; for (const x of m) { const r = lire(net(x).replace(/[^0-9A-Z]/g, '')); if (r) return r; }
  return lire(net(String(txt)).replace(/[^0-9A-Z]/g, ''));
}
