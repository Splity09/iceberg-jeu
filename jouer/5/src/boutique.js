import { BOURSES, PRODUITS, S, doublon, ecriture, livrer, pretAcquis, reprendre, sauver } from './donnees.js';
const dansApp = !!window.Capacitor?.isNativePlatform?.(), essaiAndroid = () => { try { return window.IcebergBords?.essai?.() === true; } catch { return false; } }, android = window.Capacitor?.getPlatform?.() === 'android';
export const enTest = dansApp ? essaiAndroid() : ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('boutique') === 'test';
const natif = () => (dansApp && !enTest ? window.Capacitor.Plugins.NativePurchases : null);
let prix = {}, montant = {}, valeur = enTest ? { p: .99, d: 'EUR' } : null, pret = false, essai = false, ecoute = false, occupe = 0, achete = '', tard = null;     // un seul achat à la fois
export const pretes = () => pret || !natif();      // le magasin a répondu : un article sans prix n'y est pas (encore) en vente
export const disponible = () => !!natif() || enTest;
export const prixDe = (x) => window.KOALASKA_PORTAIL ? '' : prix[x.produit] || (natif() ? '' : x.prix);
const argent = (n) => { const l = document.documentElement.lang, lieu = [...(navigator.languages || []), navigator.language].find((x) => x && x.toLowerCase().startsWith(l)) || l || undefined; try { return new Intl.NumberFormat(lieu, { style: 'currency', currency: valeur.d }).format(n); } catch { return ''; } };
export function environ(n) { return valeur ? argent(n * valeur.p / BOURSES[0].n) : ''; }
export function aLUnite(L, tout) { const de = (x) => (natif() ? montant[x.produit] : parseFloat(x.prix.replace(',', '.'))), V = L.map(de).filter((q) => q > 0), n = V.reduce((a, q) => a + q, 0); if (!valeur || !V.length || !(n > 1.5 * de(tout))) return ''; return argent(n); }
function crediter(id) { S.rendus = S.rendus.filter((x) => x !== id); if (PRODUITS.includes(id) && !S.achats.includes(id)) { S.achats.push(id); pretAcquis(); sauver(); return true; } return false; }
const bourse = (id) => BOURSES.find((x) => x.produit === id), numero = (t) => (android ? t.purchaseToken || t.orderId || t.transactionId : t.transactionId || t.purchaseToken);
const valable = (t) => {
  if (!t || !(PRODUITS.includes(t.productIdentifier) || bourse(t.productIdentifier)) || t.revocationDate) return false;
  return t.purchaseState === undefined || String(t.purchaseState) === '1' || String(t.purchaseState).toUpperCase() === 'PURCHASED';
};
async function recevoir(t) {
  const b = bourse(t?.productIdentifier); if (b && t.revocationDate) { reprendre(b, numero(t)); if (await ecriture()) fermer(t, true).catch(() => {}); return null; }
  if (!valable(t)) return null; let neuf = null; if (b) { if (livrer(b, numero(t))) neuf = { n: b.n }; } else if (crediter(t.productIdentifier)) { neuf = { n: doublon(t.productIdentifier), article: true }; sauver(); }
  if (await ecriture()) fermer(t, !!b).catch((e) => console.warn('boutique', e)); return neuf;      // pas écrit (mémoire pleine) : la transaction reste ouverte et revient au prochain lancement
}
async function fermer(t, consomme) {
  const N = natif(); if (!N) return;
  if (android) { if (!t.purchaseToken) return; if (consomme) await N.consumePurchase({ purchaseToken: t.purchaseToken }); else if (!t.isAcknowledged) await N.acknowledgePurchase({ purchaseToken: t.purchaseToken }); }
  else if (t.transactionId) await N.finishTransaction({ transactionId: String(t.transactionId) });
}
let changer = () => {};
export async function demarrer(surChangement, garder = true) {
  const N = natif(); if (!N) return; if (garder) changer = surChangement;
  if (!ecoute) try { await N.addListener?.('transactionUpdated', async (t) => { const neuf = await recevoir(t); if (!neuf) return; if (occupe && t.productIdentifier !== achete) { tard = { n: (tard?.n || 0) + neuf.n, article: tard?.article || neuf.article }; surChangement(null); } else surChangement(occupe ? null : neuf); }); ecoute = true; } catch (e) { console.warn('boutique', e); }
  const neuf = {}; await Promise.race([synchroniser(neuf).then(() => surChangement(neuf.n || neuf.article ? neuf : null)).catch((e) => console.warn('boutique', e)), new Promise((ok) => setTimeout(ok, 3000))]);
  try { const { products } = await N.getProducts({ productIdentifiers: [...PRODUITS, ...BOURSES.map((x) => x.produit)], productType: 'inapp' }); for (const p of products) { prix[p.identifier] = p.priceString; if (p.price > 0) montant[p.identifier] = +p.price; if (p.identifier === BOURSES[0].produit && p.price > 0 && p.currencyCode) valeur = { p: +p.price, d: p.currencyCode }; } pret = products.length > 0; surChangement(); } catch (e) { console.warn('boutique', e); }
}
export function reessayer(surChangement) { if (!natif() || pret || essai) return; essai = true; demarrer(surChangement).catch(() => {}); setTimeout(() => { essai = false; }, 8000); }
async function synchroniser(neuf = {}) {      // `neuf` : ce qui avait été payé et n'arrive que maintenant
  const prendre = async (t) => { const r = await recevoir(t); if (r) { neuf.n = (neuf.n || 0) + r.n; neuf.article ||= !!r.article; } };
  try { const { transactions } = await natif().getUnfinishedTransactions(); for (const t of transactions || []) await prendre(t); } catch (e) { console.warn('boutique', e); }
  const { purchases } = await natif().getPurchases({ productType: 'inapp' }), miens = purchases.filter((t) => !bourse(t.productIdentifier));
  for (const t of purchases) if (bourse(t.productIdentifier) && (android || t.revocationDate)) await prendre(t);      // sur Android, un paquet encore dans la liste n'a pas été consommé : on finit le travail
  const ids = [...new Set(miens.filter(valable).map((t) => t.productIdentifier))];
  const rendus = miens.filter((t) => t.revocationDate).map((t) => t.productIdentifier).filter((i) => !ids.includes(i));
  if (rendus.some((i) => S.achats.includes(i) || !S.rendus.includes(i))) { S.achats = S.achats.filter((i) => !rendus.includes(i)); S.rendus = [...new Set([...S.rendus, ...rendus])]; sauver(); }
  for (const i of ids) if (crediter(i)) { S.habitue = 1; sauver(); neuf.article = true; }      // le jeu réinstallé : ce qui était payé revient, on le dit, et la boutique s'ouvre tout de suite
  return ids.length;
}
export async function acheter(x, la = () => true) {
  if (occupe && Date.now() - occupe < 180000) return 'occupe'; occupe = Date.now(); achete = x.produit; try { return await payer(x, la); } finally { occupe = 0; achete = ''; if (tard) { setTimeout(changer, 0, tard); tard = null; } }
}
async function payer(x, la) {
  if (enTest) { await new Promise((r) => setTimeout(r, 500)); if (bourse(x.produit)) livrer(x, `essai${Date.now()}`); else crediter(x.produit); return 'ok'; }
  const N = natif(); if (!N) return 'indispo';
  if (!prix[x.produit]) { let tard = false; await Promise.race([demarrer((a) => { if (tard) changer(a); }, false), new Promise((ok) => setTimeout(() => { tard = true; ok(); }, 6000))]); if (!prix[x.produit]) { if (!pret) return 'indispo'; setTimeout(changer, 0); return 'absent'; } if (!la()) return 'annule'; }
  const avant = S.livrees.length;
  try {
    const t = await N.purchaseProduct({ productIdentifier: x.produit, productType: 'inapp', quantity: 1, isConsumable: false, autoAcknowledgePurchases: false });
    if (valable(t)) { await recevoir(t); return 'ok'; }
    return 'attente';
  } catch (e) {
    const m = `${e?.message || e} ${e?.code || ''}`.toLowerCase();
    if (m.includes('cancel')) return 'annule';
    if (m.includes('pending')) return 'attente';
    try { await synchroniser(); if (S.achats.includes(x.produit) || bourse(x.produit) && S.livrees.length > avant) return 'ok'; } catch {}
    return 'erreur';
  }
}
export async function restaurer(neuf = {}) { if (enTest) return S.achats.length; const N = natif(); if (!N) return -1; let ko = 0; try { await N.restorePurchases(); } catch (e) { ko = /cancel|annul|abgebroch|abbruch/i.test(e?.message || e) ? -2 : -1; } try { const n = await synchroniser(neuf); return ko === -2 ? ko : n || ko; } catch { return ko || -1; } }      // -1 : panne, -2 : le joueur a refermé la fenêtre
