import { ETAGE, GEANT, hasard, poidsPioche } from '../regles.js';
export { ANIMAUX, ARC, ETAGE, GEANT, GLACE, LUNE, hasard } from '../regles.js';

export const BALEINE = 0.80, TASSE = 0.80;   // la baleine est dessinée un peu plus petite dans la tour ; chaque doudou s'enfonce un peu dans le dos de celui du dessous

export const TOUR = { elan: [0.45, 1.60], plein: 45, loin: 120, suite: 0.002, haut: 12, bas: 2.5, bout: 2.4, chaud: 0.33, amorti: 0.5, pose: 0.2, choc: 0.22, fond: 0.30, depart: 7, doux: [8, 30], croit: [15, 35, 60], pente: 0.55 };
export const POUCE = { seuil: 0.125, petit: 18, vif: 0.05, lent: 0.24, mini: 0.12, maxi: 0.40, doux: [0.55, 15], chute: 95, retour: 1.15, garde: 0.2, gros: 2.6 };
export const DOUCEUR = [0.93, 0.80];
export const CIEL = { etages: [0, 15, 30, 44, 56, 63, 84, 105, 126, 147, 168], suite: 16, elan: 9, libre: .5 };
export const RARES = { des: 9, tous: 34, chances: [.05, .27] };

export function creerPioche(graine) {
  const alea = hasard(graine), rar = hasard(graine ^ 0x71c3a95); let rareA = RARES.des + Math.floor(rar() * 5), n = 0, a = -1, b = -1;
  return () => {
    n++; const sort = alea(), p = poidsPioche(n); if (a === b && a >= 0) p[a] = 0; let x = alea() * p.reduce((s, v) => s + v, 0), r = 0; for (let i = 0; i < 4; i++) if ((x -= p[i]) < 0) { r = i; break; }
    if (n % ETAGE === 0) return { n, rang: GEANT, sort, genre: '', rare: 0 }; b = a; a = r;
    if (n >= rareA) { const h = rar(); rareA = n + RARES.tous + Math.floor(rar() * 9); return { n, rang: r, sort, genre: 'rare', rare: h < RARES.chances[0] ? 3 : h < RARES.chances[1] ? 2 : 1 }; }
    return { n, rang: r, sort, genre: '', rare: 0 };
  };
}
