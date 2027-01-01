import { videoUtile } from './donnees.js';
import * as Son from './audio.js';
import * as Portail from './portail.js';
const VRAIS = { ios: '', android: '' }, ESSAI = { ios: '', android: '' };
const dansApp = !!window.Capacitor?.isNativePlatform?.(), os = window.Capacitor?.getPlatform?.(), local = !dansApp && ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('pubs');
const TESTFLIGHT = false, CACHE = 'iceberg.videoEssai', lire = (f) => { try { return f(); } catch { return null; } };
const impose = () => TESTFLIGHT || !!lire(() => window.IcebergBords?.essai?.());
export const enEssai = () => impose() || !!lire(() => localStorage.getItem(CACHE));
export function essayer() { if (Portail.actif || !active() || impose()) return ''; const oui = !enEssai(); lire(() => (oui ? localStorage.setItem(CACHE, '1') : localStorage.removeItem(CACHE))); chargee = echecs = 0; change(); auRepos(); return oui ? '✓' : '✕'; }      // la vraie vidéo déjà prête est oubliée ; le greffon la remplace
const greffon = () => (dansApp && window.Capacitor.isPluginAvailable?.('IcebergPubs') ? window.Capacitor.Plugins.IcebergPubs : null), numero = () => (enEssai() ? ESSAI : VRAIS)[os];
let chargee = 0, charge = false, enCours = 0, passage = 0, dernier = -1e9, echecs = 0, raison = '', minuteur = 0, libre = () => false, change = () => {}, surprise = () => {}, ecoute = false;
export const active = () => !!local || Portail.videos() || !!(greffon() && numero());      // l'app, ou un site de jeux (portail.js)
export const prete = () => !enCours && chargee > 0 && Math.abs(Date.now() - chargee) < 3300000;      // Google périme une vidéo au bout d'une heure
export const enVideo = () => enCours > 0;
export const etat = () => `vidéo ${enEssai() ? 'ESSAI' : 'réelle'} : ${!active() ? 'absente' : prete() ? 'prête' : charge ? 'en route' : raison || 'pas demandée'}`;
export const brancher = (c, s) => { change = c; surprise = s; };
const REPOS = 1800, FIN = 450;      // à l'écran de fin, on attend moins : qui rejoue vite doit trouver sa vidéo prête à la partie suivante
let court = false;
export function auRepos(ou = libre, vite = court) { libre = ou; court = vite; clearTimeout(minuteur); minuteur = active() && !prete() && !charge && !enCours && videoUtile() ? setTimeout(charger, court ? FIN : REPOS) : 0; }
addEventListener('pointerdown', () => { if (minuteur) auRepos(); }, { capture: true, passive: true });
async function charger() {
  minuteur = 0; if (document.hidden) return; const l = libre(); if (!l) { if (l === null) auRepos(); return; }      // `null` : pas maintenant, mais bientôt
  const attente = Math.min(600000, 20000 * 2 ** echecs) - (performance.now() - dernier); if (echecs && attente > 0) { minuteur = setTimeout(charger, attente); return; }      // rien à montrer, ou pas de réseau : on redemande de moins en moins souvent
  if (!local && !Portail.actif && !ecoute) { ecoute = true; greffon().addListener?.('ouverte', ouverte); }
  dernier = performance.now(); charge = true; const n = numero(); let ok = false, fini;
  try { await Promise.race([local ? fausseRecherche() : Portail.actif ? null : greffon().preparer({ numero: n }), new Promise((_, non) => { fini = setTimeout(() => non('trop long'), 45000); })]); ok = n === numero(); } catch (e) { raison = String(e?.message || e).slice(0, 60); } finally { clearTimeout(fini); charge = false; }
  if (ok) { chargee = Date.now(); echecs = 0; change(); } else { if (n === numero()) echecs++; auRepos(); }
}
export async function regarder(rideau, muet = false, tard = () => {}) {
  if (!prete()) { change(); auRepos(); return 'indispo'; }      // périmée pendant que la boutique restait ouverte : les boutons s'en vont, une autre se prépare
  const n = (enCours = ++passage), t0 = performance.now(); let rendu = false, lancee = false; chargee = 0; const taire = () => { lancee = true; Son.suspendre(true); if (rendu && !enCours) { enCours = n; surprise(); } }; if (!Portail.actif) taire();      // un site de jeux dit quand sa pub commence vraiment
  const montree = (async () => (local ? fausse() : Portail.actif ? Portail.video(taire) : greffon().montrer({ muet })))(), issue = new Promise((ok) => { const lache = () => { if (Portail.actif && lancee) return; rendu = true; ok({}); }; rideau?.addEventListener('pointerdown', () => { if (performance.now() - t0 > 5000) setTimeout(lache, 1500); }); if (Portail.actif) setTimeout(lache, 30000); });
  montree.catch(() => ({})).then((r) => { if (!rendu) return; rentrer(n); if (r?.vu) tard(); });
  try { const r = await Promise.race([montree, issue]); return r.vu ? 'vu' : r.vu === false ? 'coupee' : 'indispo'; } catch (e) { raison = String(e?.message || e).slice(0, 60); return 'indispo'; } finally { rentrer(n); }
}
function rentrer(n) { if (enCours !== n) return; enCours = 0; if (!document.hidden) Son.suspendre(false); change(); auRepos(); }
function ouverte() { if (enCours) return; enCours = passage; Son.suspendre(true); surprise(); }
const fausseRecherche = async () => { await new Promise((ok) => setTimeout(ok, 350)); if (local === 'vide') throw 'aucune annonce'; };
async function fausse() { const n = document.createElement('div'); n.className = 'fausseVideo'; n.style.cssText = 'position:fixed;inset:0;z-index:99;background:#111;color:#fff;display:grid;place-items:center;font:30px "Lilita One",sans-serif'; n.textContent = 'VIDÉO D’ESSAI'; document.body.append(n); await new Promise((ok) => setTimeout(ok, 900)); n.remove(); return { vu: local !== 'coupee' }; }
