const R = globalThis.KOALASKA_PORTAIL || null, crazy = R?.site === 'crazy', poki = R?.site === 'poki';
export const actif = !!R;
export let langue = '';
let sdk = null, bloque = false, joueVu = false, commence = false, enPub = false, derniere = performance.now(), ecouteSon = () => {}, ecoutePub = () => {};
const ENTRE = 180000;      // CrazyGames : une pub entre deux parties, au plus toutes les trois minutes (Poki décide lui-même)
const limite = (p, t) => Promise.race([p, new Promise((_, non) => setTimeout(() => non(new Error('trop long')), t))]), doux = (f) => { try { const r = f(); r?.catch?.(() => {}); return r; } catch { return undefined; } };

async function brancher() {
  if (crazy) {
    const K = window.CrazyGames?.SDK; if (!K) return; await limite(K.init(), 20000); if (!['crazygames', 'local'].includes(K.environment)) return; sdk = K; doux(() => sdk.game.loadingStart());
    langue = String(doux(() => sdk.user.systemInfo.locale) || '').slice(0, 2).toLowerCase(); if (R.pubs) bloque = !!(await limite(sdk.ad.hasAdblock(), 2500).catch(() => false));
    doux(() => sdk.game.addSettingsChangeListener((s) => ecouteSon(!!s?.muteAudio)));
  } else if (poki) { const K = window.PokiSDK; if (!K) return; sdk = K; await limite(K.init(), 4000).catch(() => { bloque = true; }); doux(() => sdk.movePill?.(25, 0)); }      // sur téléphone, la pastille de Poki descend dans le décor, sous nos boutons du haut
}
const branche = R ? brancher().catch((e) => { console.warn('portail', e?.message || e); }) : null;
export const ouvrir = () => branche;
export function brancherSon(f) { ecouteSon = f; if (crazy && sdk) f(!!doux(() => sdk.game.settings.muteAudio)); }
export const brancherPub = (f) => { ecoutePub = f; };
export const chargee = () => { if (sdk) doux(() => (crazy ? sdk.game.loadingStop() : sdk.gameLoadingFinished())); };
export function joue(oui) { if (!sdk || oui === joueVu) return; joueVu = oui; commence ||= oui; const G = crazy ? sdk.game : sdk; doux(() => (oui ? G.gameplayStart() : G.gameplayStop())); }
export const fete = () => { if (crazy && sdk) doux(() => sdk.game.happytime()); };
export const coffre = () => (crazy && sdk?.data ? sdk.data : null);

export const videos = () => !!(R?.pubs && sdk && !bloque);
export const relever = () => !(crazy && videos());
export const occupe = () => enPub;
const demander = (genre, avant) => new Promise((ok) => {
  let fini = false, ouverte = false, minuteur = 0; const rendre = (r) => { if (fini) return; fini = true; clearTimeout(minuteur); derniere = performance.now(); ok(r); }; minuteur = setTimeout(rendre, genre === 'rewarded' ? 1e9 : 6000); const tard = (oui) => { if (fini && enPub !== oui) { enPub = oui; ecoutePub(oui); } };
  try { sdk.ad.requestAd(genre, { adStarted: () => { ouverte = true; clearTimeout(minuteur); if (fini) return tard(true); avant(); minuteur = setTimeout(() => rendre(false), 180000); }, adFinished: () => { tard(false); rendre(true); }, adError: (e) => { tard(false); if (e?.code === 'adblock' || e?.code === 'adsDisabled') bloque = true; rendre(ouverte ? false : undefined); } }); } catch { rendre(); }
});
export async function video(avant) { if (!videos()) return {}; if (crazy) return { vu: await demander('rewarded', avant) }; let ouverte = false; const vu = await sdk.rewardedBreak(() => { ouverte = true; avant(); }); return { vu: vu ? true : ouverte ? false : undefined }; }
export async function entracte(avant, apres) {
  if (enPub || !videos() || (crazy && performance.now() - derniere < ENTRE)) return; joue(false); enPub = true; try { await (crazy ? demander('midgame', avant) : limite(sdk.commercialBreak(avant), 180000)); } catch {} finally { enPub = false; apres(); }
}
export const aussiIci = () => poki && commence && videos();
export const toucheRetour = (e) => /^p$/i.test(e.key) || (poki && e.key === 'Escape');
if (R) {
  const defile = (n, dy) => { for (; n && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true; return false; };
  addEventListener('wheel', (e) => { if (!defile(e.target, e.deltaY)) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', ' '].includes(e.key) && !e.target.closest?.('input, button')) e.preventDefault(); });
}
