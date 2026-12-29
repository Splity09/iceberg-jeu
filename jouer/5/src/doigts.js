export const heure = { t: null };      // l'heure de l'image en cours, lissée : celle du processeur tremble et ferait trembler la glace
export function doigts() {
  const L = new Map(), D = new Map(); let chef = null, A = null, B = null, pose = 0, va = 0;      // D : où était chaque doigt au dernier changement de main ; va : jusqu'où celui qui mène s'en est éloigné
  const mener = (id) => { chef = id; va = 0; D.clear(); for (const [k, x] of L) D.set(k, x); A = B = null; };
  return {
    tient: (id) => L.has(id),
    poser(id, x, t = performance.now()) { L.set(id, x); pose = t; mener(id); },
    bouger(id, x, t = performance.now()) { if (!L.has(id)) return 0; const d = x - L.get(id); L.set(id, x); if (id !== chef) { if (va > 8 || t - pose < 150 || Math.abs(x - D.get(id)) < 12) return 0; mener(id); } va = Math.max(va, Math.abs(x - D.get(id))); if (B && t <= B.t) B.x = x; else { A = B; B = { x, t }; } return d; },
    ecart(t = (heure.t ?? performance.now()) - 8) { if (!A || !B) return 0; const v = (B.x - A.x) / (B.t - A.t), a = t - B.t; if (B.t - A.t > 40) return 0; return a < 0 ? v * Math.max(a, A.t - B.t) : v * (a < 16 ? a : Math.max(0, 32 - a)); },
    lever(id) { const la = L.delete(id); if (chef === id) { const r = [...L.keys()]; mener(r.length ? r[r.length - 1] : null); } return la && !L.size; },
  };
}
