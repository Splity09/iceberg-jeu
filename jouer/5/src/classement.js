const dansApp = !!window.Capacitor?.isNativePlatform?.(), essai = !dansApp && ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('classement') === 'test';
const TABLEAUX = { tout: 'iceberg.hauteur2', jour: 'iceberg.jour2', pichenette: 'iceberg.pichenette' }, CLE = 'iceberg.monde5', COURT = 12;      // le 5 suit EQUILIBRE : un score d'une version d'avant resté en attente ne part plus. Les tableaux `tout` et `jour` changent aussi de nom quand la difficulté change (ici, et `tout` dans IcebergAmis.swift) : les scores de la version 27 ne pourraient plus être rattrapés
const FAUX = { n: {}, entrer: async () => ({ pret: true, nom: 'Moi' }), poster: async ({ score, tableaux }) => { for (const t of tableaux) FAUX.n[t] = Math.max(FAUX.n[t] || 0, score); }, montrer: async () => {},
  voisins: async ({ tableau: t }) => { const n = FAUX.n[t] || 0, k = t === TABLEAUX.jour ? .8 : 1, E = [['Zoé', 18], ['Maxou_75', 27], ['Lina', 34], ['Doudoumaniaque', 41], ['Sacha', 52], ['Inès', 58], ['Tom', 66], ['Noor', 79], ['Le grand ours', 93], ['Milo', 120]].map(([nom, x], i, L) => ({ nom, n: Math.round(x * k), rang: 40 * (L.length - i) })), D = E.filter((e) => e.n > n).reverse(); return { rang: n ? (D.at(-1)?.rang || 0) + 7 : 0, total: 5210, score: n, devant: D, amis: [{ nom: 'Emma', n: Math.round(47 * k), rang: 1 }] }; } };
const G = () => (essai ? FAUX : dansApp && window.Capacitor.getPlatform?.() === 'ios' ? window.Capacitor.Plugins.IcebergClassement : null);
const vide = () => ({ rang: 0, total: 0, devant: [], amis: [], du: 0, jour: '' });      // `du` : un score pas encore envoyé (hors ligne)
export const monde = { pret: false, tout: vide(), jour: vide(), pichenette: vide() };
const lequel = (quoi) => (!quoi ? 'tout' : quoi === 'pichenette' ? quoi : 'jour');
export const disponible = () => !!G();
export const cote = (quoi = '') => { const k = lequel(quoi); if (k === 'jour' && monde.jour.jour !== quoi) monde.jour = { ...vide(), jour: quoi }; return monde[k]; };      // un nouveau jour, un nouveau tableau
const propre = (L) => (Array.isArray(L) ? L : []).filter((e) => e && e.n > 0 && typeof e.nom === 'string').map((e) => ({ nom: e.nom.trim().length > COURT ? e.nom.trim().slice(0, COURT - 1) + '…' : e.nom.trim() || '?', n: Math.floor(e.n), rang: Math.floor(e.rang) || 0 }));
const poser = (c, o) => Object.assign(c, { rang: Math.max(0, o?.rang | 0), total: Math.max(0, o?.total | 0), devant: propre(o?.devant), amis: propre(o?.amis) });
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(monde)); } catch {} };
let suite = Promise.resolve(); const vite = (p) => Promise.race([p, new Promise((_, non) => setTimeout(non, 8000))]);      // sans réponse en 8 s : on laisse tomber, le score attend le prochain essai
export function rafraichir(quoi = '', relire = true) { return suite = suite.then(async () => { const g = G(); if (!g || !monde.pret) return false; const c = cote(quoi), t = TABLEAUX[lequel(quoi)]; if (c.du) { const n = c.du; await vite(g.poster({ score: n, tableaux: [t] })); if (c.du === n) c.du = 0; garder(); } if (relire) poser(c, await vite(g.voisins({ tableau: t }))); garder(); return true; }).catch(() => false); }
let lu = false;
export async function entrer(best = 0, jour = '', bestJour = 0, demande = false, bestP = 0) {
  const g = G(); if (!g) return false; if (!lu) { lu = true; try { const o = JSON.parse(localStorage.getItem(CLE)); for (const k of ['tout', 'jour', 'pichenette']) if (o?.[k]) { poser(monde[k], o[k]); monde[k].du = Math.max(0, o[k].du | 0); monde[k].jour = String(o[k].jour || ''); } } catch {} }
  try { monde.pret = !!(await g.entrer({ demande })).pret; } catch { monde.pret = false; } if (!monde.pret) { poser(monde.tout); poser(monde.jour); poser(monde.pichenette); return false; }
  const c = cote(jour); c.du = Math.max(c.du, bestJour); monde.tout.du = Math.max(monde.tout.du, best); monde.pichenette.du = Math.max(monde.pichenette.du, bestP); await rafraichir(); if (jour) await rafraichir(jour); if (monde.pichenette.du) await rafraichir('pichenette'); return true;
}
export function poster(n, quoi = '', mieux = true) { if (!G() || !(n > 0)) return Promise.resolve(false); const c = cote(quoi); c.du = Math.max(c.du, n); garder(); return rafraichir(quoi, mieux); }
let renvoi = null;
export const renvoyer = (jour) => renvoi ||= suite.then(() => Promise.all(['', 'pichenette', jour].filter((q) => cote(q).du).map((q) => rafraichir(q)))).finally(() => { renvoi = null; });
export async function montrer(quoi = '') { const g = G(); if (!g) return false; if (!monde.pret && !(await entrer(0, '', 0, true))) return false; const la = lequel(quoi) !== 'pichenette' || cote(quoi).total > 0 || (await rafraichir(quoi)); try { await g.montrer({ tableau: TABLEAUX[la ? lequel(quoi) : 'tout'] }); return true; } catch { return false; } }      // le tableau de la Pichenette n'existe pas encore chez Apple : on ouvre l'autre, jamais une page vide
export function devant(best = 0, quoi = '', ecart = 8) {
  if (!monde.pret) return []; const c = cote(quoi), par = (a, b) => a.n - b.n, L = [];
  const prendre = (E, max, ami) => { for (const e of [...E].sort(par)) if (max > 0 && e.n > best && L.every((q) => Math.abs(q.n - e.n) >= (ami ? 3 : ecart))) { L.push({ ...e, ami }); max--; } }; prendre(c.amis, 5, true); prendre(c.devant, 3, false); return L.sort(par);
}
