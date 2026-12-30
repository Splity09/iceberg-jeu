import { ANIMAUX, BALEINE, GEANT, GLACE, POUCE, TASSE, TOUR, creerPioche, hasard } from './regles.js';
export const PAS = 1 / 240;
const REPRISE = .4;      // remise debout : cette part de la hauteur ne durcit plus la partie
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const largeurDe = (q) => ANIMAUX[q.rang].diametre * (q.rang === GEANT ? BALEINE : 1);
export const epaisseur = (q) => ANIMAUX[q.rang].hauteur * (q.rang === GEANT ? BALEINE : 1) * TASSE;

export const vivacite = (t) => 1 - borne((t - POUCE.vif) / (POUCE.lent - POUCE.vif), 0, 1);

export class Tour {
  constructor(graine, dire, { douceur = [1, 1], sorte = null } = {}) {
    this.pioche = creerPioche(graine); this.dire = dire; this.douceur = douceur; this.sorte = sorte; const h = this.des = hasard(graine ^ 0x5bd1e995);
    this.L = []; this.V = []; this.e = 0; this.v = 0; this.pied = 0; this.lisse = 0; this.tombe = 0; this.vt = 0; this.score = 0; this.temps = 0; this.garde = null; this.etat = 'attend'; this.corps = null; this.tFin = 0; this.chaud = false; this.serie = 0;
    this.stats = { geants: 0, parfaits: 0, serieMax: 0, sauves: 0, rates: 0, penche: 0 }; for (let i = 0; i < TOUR.depart; i++) this.L.push(this.suivant()); this.e = TOUR.pente * (h() < .5 ? -1 : 1);
  }
  suivant() { const q = this.pioche(); q.id = q.n; q.cote = this.des() < .5 ? -1 : 1; this.sorte?.(q); return q; }
  get hauteur() { let h = 0; for (const q of this.L) h += epaisseur(q); return h; }
  elan(H = this.hauteur) { const n = this.score - (this.rendu || 0); return (lerp(TOUR.elan[0], TOUR.elan[1], 1 - Math.exp(-n / TOUR.plein)) + Math.max(0, n - TOUR.loin) * TOUR.suite) * Math.sqrt(TOUR.haut / Math.max(TOUR.bas, H)) * this.aide(1); }
  aide(k) { return lerp(this.douceur[k], 1, borne((this.score - TOUR.doux[0]) / TOUR.doux[1], 0, 1)); }      // la douceur s'efface en montant : le record d'une première partie reste battable
  partir() { if (this.etat === 'attend') this.etat = 'jeu'; }
  chiper(s, t, part = 1) {
    if (this.etat === 'perdu' || this.L.length < 2) return null; if (this.tombe > .25) { this.garde = { s, t, part, age: 0 }; return null; } this.partir();
    const q = this.L.shift(), avant = Math.abs(this.e), S = Math.min(POUCE.gros, largeurDe(q)) * lerp(POUCE.doux[0], 1, borne(this.score / POUCE.doux[1], 0, 1)) * lerp(POUCE.mini, POUCE.maxi, vivacite(t)) * part * this.aide(0);
    this.score++; this.e -= s * S; this.pied += s * S * .5; this.lisse += s * S; this.tombe += epaisseur(q); this.vt = 0; this.V.push({ q: this.suivant(), t: 0 }); if (TOUR.croit.includes(this.score)) this.V.push({ q: this.suivant(), t: -.22 });
    const bien = Math.abs(this.e) < avant - .05 || Math.abs(this.e) < .3; this.serie = bien ? this.serie + 1 : 0; if (bien) this.stats.parfaits++; this.stats.serieMax = Math.max(this.stats.serieMax, this.serie); if (q.rang === GEANT) this.stats.geants++;
    this.dire('part', { q, s, S, bien }); return q;
  }
  avancer(dt) { dt = Math.min(dt, .1); const n = Math.max(1, Math.round(dt / PAS)); for (let i = 0; i < n; i++) this.pas(dt / n); }      // le pas s'ajuste à l'image : la tour avance exactement du temps passé, sans à-coup à 60 comme à 120 Hz
  pas(h) {
    if (this.etat === 'attend') return; if (this.etat === 'perdu') return this.tomber(h); this.temps += h;
    const l = this.elan(); this.v += l * l * (this.e + TOUR.fond * Math.sign(this.e)) * h; this.e += this.v * h; this.pied *= Math.exp(-1.6 * h); this.lisse *= Math.exp(-22 * h);
    if (this.tombe > 0) { this.vt += POUCE.chute * h; this.tombe -= this.vt * h; if (this.tombe <= 0) { this.tombe = 0; this.v *= TOUR.amorti; this.dire('tasse', { vt: this.vt }); } }
    if (this.garde) { const g = this.garde; if ((g.age += h) > POUCE.garde) this.garde = null; else if (this.tombe <= .25) { this.garde = null; this.chiper(g.s, g.t, g.part); } }
    for (const a of this.V) a.t += h; while (this.V.length && this.V[0].t >= POUCE.retour) { const a = this.V.shift(); this.v += TOUR.pose * this.e + TOUR.choc * a.q.cote; this.L.push(a.q); this.dire('pose', a.q); }
    if (this.lecon && this.score >= 4 && Math.abs(this.e) < TOUR.bout * .2) this.lecon = false; if (this.lecon && this.score < 10 && Math.abs(this.e) > TOUR.bout * .8) { this.e = Math.sign(this.e) * TOUR.bout * .8; if (this.v * this.e > 0) this.v = 0; }
    const p = Math.abs(this.e); this.stats.penche = Math.max(this.stats.penche, Math.abs(this.angle(1))); if (p > TOUR.bout * TOUR.chaud) this.chaud = true; else if (this.chaud && p < TOUR.bout * .15) { this.chaud = false; this.stats.sauves++; this.dire('sauve'); }
    if (p > TOUR.bout) {      // la bonne pichenette était donnée, mais la tour n'avait pas encore touché : elle compte
      const g = this.garde; if (g && g.s === Math.sign(this.e)) { const reste = this.tombe; this.garde = null; this.tombe = 0; this.chiper(g.s, g.t, g.part); this.tombe += reste; } if (Math.abs(this.e) > TOUR.bout) this.perdre();
    }
  }
  x(k, H) { return this.pied - this.lisse * .5 + 1.6 * (this.e + this.lisse) * (Math.max(0, k) / H) ** 1.4; }
  angle(u, H = this.hauteur) { return Math.atan(2.24 * (this.e + this.lisse) / Math.max(1, H) * Math.max(0, u) ** .4); }
  placer() { const H = Math.max(1, this.hauteur), R = []; let y = 0; for (let i = 0; i < this.L.length; i++) { const h = epaisseur(this.L[i]), k = y + h / 2; R.push({ i, x: this.x(k, H), y: GLACE.surface + Math.max(0, this.tombe) + k + this.assise(this.L[i], h), a: -this.angle(k / H, H) }); y += h; } return R; }
  assise(q, h) { return (h / TASSE - h) * .5; }      // le milieu dessiné est un peu plus haut que le milieu de sa part de tour
  sommet() { const H = Math.max(1, this.hauteur); return { x: this.x(H, H), y: GLACE.surface + Math.max(0, this.tombe) + H }; }
  perdre() {
    this.etat = 'perdu'; this.tFin = 0; const s = Math.sign(this.e) || 1, H = this.hauteur, R = this.placer(); this.sens = s;
    this.corps = this.L.map((q, i) => { const r = R[i], k = r.y - GLACE.surface; return { ...q, x: r.x, y: r.y, a: r.a, vx: (s * (1 + k * .28) - r.x) / Math.sqrt((2 * k + 1) / 30), vy: 1.2 - i * .1 + (i * .618 % 1) * 1.6, va: -s * (1 + (i * .382 % 1) * 4), mouille: false }; }); this.dire('perdu');
  }
  redresser() { if (this.etat !== 'perdu') return false; this.etat = 'attend'; this.v = this.pied = this.lisse = this.tombe = this.vt = this.tFin = this.serie = 0; this.rendu = this.score * REPRISE; this.garde = this.corps = null; this.chaud = this.lecon = false; for (const a of this.V.splice(0)) this.L.push(a.q); this.e = TOUR.pente * (this.e < 0 ? 1 : -1); return true; }
  tomber(h) { this.tFin += h; for (const c of this.corps) { if (c.mouille) continue; c.vy -= 30 * h; c.x += c.vx * h; c.y += c.vy * h; c.a += c.va * h; if (c.y < -.1) { c.mouille = true; this.dire('plouf', c); } } }
}
