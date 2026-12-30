const jour = (a, m, j) => Date.UTC(a, m - 1, j) / 864e5;      // le numéro du jour : ni heure d'été ni fuseau
export function paques(a) {
  const g = a % 19, s = Math.floor(a / 100), r = a % 100, h = (19 * g + s - Math.floor(s / 4) - Math.floor((s - Math.floor((s + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (s % 4) + 2 * Math.floor(r / 4) - h - r % 4) % 7, m = Math.floor((g + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return jour(a, Math.floor(n / 31), n % 31 + 1);
}
export const FETES = [
  { id: 'nouvelan', dates: (a) => [jour(a, 12, 31), jour(a + 1, 1, 3)] },
  { id: 'valentin', dates: (a) => [jour(a, 2, 8), jour(a, 2, 16)] },
  { id: 'paques', dates: (a) => [paques(a) - 4, paques(a) + 1] },      // du mercredi au lundi
  { id: 'vacances', dates: (a) => [jour(a, 7, 9), jour(a, 7, 22)] },
  { id: 'halloween', dates: (a) => [jour(a, 10, 24), jour(a, 11, 1)] },
  { id: 'noel', dates: (a) => [jour(a, 12, 18), jour(a, 12, 26)] },
];
export function feteDuJour(d = new Date()) {
  const a = d.getFullYear(), j = jour(a, d.getMonth() + 1, d.getDate());
  for (const an of [a, a - 1]) for (const { id, dates } of FETES) { const [x, y] = dates(an); if (j >= x && j <= y) return { id, an }; }
  return null;
}
