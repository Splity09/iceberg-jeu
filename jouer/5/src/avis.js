import { S, cumul, sauver, jourISO } from './donnees.js';
const MINI = 8, JOURS = 120, G = () => window.Capacitor?.getPlatform?.() === 'ios' ? window.Capacitor.Plugins.IcebergClassement : window.__avis;
let fier = 0;
export const record = () => { if (cumul('parties') >= MINI) fier = Date.now(); };
export function demander(libre) {
  const g = G(), vieux = !((Date.parse(jourISO()) - Date.parse(S.avis)) / 864e5 < JOURS); if (!g || !fier || Date.now() - fier > 18e4 || !vieux) return;
  setTimeout(() => { if (!fier || !libre()) return; fier = 0; S.avis = jourISO(); sauver(); g.noter?.().catch(() => {}); }, 1100);
}
