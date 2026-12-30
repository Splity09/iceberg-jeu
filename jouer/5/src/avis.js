import { S, cumul, sauver, jourISO } from './donnees.js';
const MINI = 8, JOURS = 120, ENCORE = 3, age = (j) => (Date.parse(jourISO()) - Date.parse(j)) / 864e5, G = () => { const C = window.Capacitor, n = { ios: 'IcebergClassement', android: 'IcebergPubs' }[C?.getPlatform?.()]; return n ? (C.isPluginAvailable?.(n) ? C.Plugins[n] : null) : window.__avis; };
let fier = 0;
export const record = () => { if (cumul('parties') >= MINI) { fier = Date.now(); S.fier = jourISO(); } };
export function demander(libre) {
  const g = G(), vif = fier && Date.now() - fier <= 18e4; if (!g || !(vif || age(S.fier) <= ENCORE) || age(S.avis) < JOURS) return;
  setTimeout(() => { if (!S.fier || !libre()) return; fier = 0; S.fier = ''; S.avis = jourISO(); sauver(); g.noter?.().catch(() => {}); }, vif ? 1100 : 2600);
}
