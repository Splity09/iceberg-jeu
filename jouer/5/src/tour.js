import { AMPLEUR, ANIMAUX, AUDACE, AVANCE, AVERSE, BOUCLE, CHAINE, CHOIX, CHUTE, DEBUT, DEPART, ETAGES, ETOILES, FACE, GEANT, GLACE, GUIRLANDE, LUNE, NET, OUVERTURES, POSE, PRISE, TEMPS, TOUR, VAGUE, creerPioche, etageDe, hasard, ouvertureDe } from './regles.js';
export const PAS = 1 / 120;
const REPRISE = .4;      // remise debout, la partie redevient un peu plus douce : cette part de l'effort est oubliée. Mesuré : 20 à 35 doudous de plus, jamais une chute aussitôt
const SEUIL = (m) => (m.net ? NET.seuil : TOUR.seuil);
const un = ({ rang, sort }) => ({ rang, sort });
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), signe = (v) => (v < 0 ? -1 : 1), melange = ([a, b], k) => a + (b - a) * k;

export class Tour {
  constructor(graine = 1, ecoute = () => {}, { genres = 3, fil = true, face = false, cran = 0, rodage = false, premiere = false, debout = 1, perche = null, perches = null, forme = 0, seul = false, choix = true, ouverture = face ? '' : ouvertureDe(graine) } = {}) {
    this.ouverture = ouverture; this.vif = !!ouverture && ouverture !== 'habituelle';
    this.face = face; this.rodage = rodage || face; this.debut = this.rodage ? 0 : 1; this.dur0 = DEPART.dur[this.debut] + (this.rodage ? 0 : DEPART.elan * Math.min(1, forme / DEPART.enForme)); this.perche = perche; this.eveil = this.rodage ? 0 : DEPART.eveil[2] * borne((forme - DEPART.eveil[0]) / (DEPART.eveil[1] - DEPART.eveil[0]), 0, 1); this.menue = seul ? Math.min(AMPLEUR.seul, 1 - (1 - AMPLEUR.bornes[0]) * this.eveil / DEPART.eveil[2]) : AMPLEUR.bornes[0]; this.cranFace = cran; this.haut = face ? FACE.etage : etageDe(0);      // face-à-face : règles plus vives, voir FACE
    this.net = NET.actif && !face; this.vagues = BOUCLE.actif && seul && !face && !premiere; if (perches) { this.perches = [...perches]; this.perche = this.perches.shift() || null; this.file = []; this.partis = []; }      // `vagues` : chaque dizaine finit par un gros qui couche la tour (BOUCLE.gros) ; `perches` : tous ceux qui attendent là-haut (BOUCLE.copains), `file` : ceux qui vont sauter
    this.graine = graine; this.ecoute = ecoute; this.pioche = creerPioche(graine, genres, ouverture); this.lieu = hasard(graine ^ 0x5bd1e995); this.piochePluie = creerPioche(graine ^ 0x3c6ef372, 0); this.lieuPluie = hasard(graine ^ 0x1b873593);      // l'averse a ses propres tirages : à graine égale, la suite des doudous est la même pour tout le monde
    this.attente = []; this.enchaine = 0; this.repit = 0; this.premiere = premiere; this.silence = 0;      // `silence` : tant qu'on fête quelque chose de grand, aucune autre surprise n'arrive
    this.L = [];                     // la tour, de bas en haut : { id, rang, sort, dx (écart avec celui du dessous) }
    this.ancre = -1; this.yAncre = GLACE.surface;   // le véhicule : l'iceberg, puis le dernier géant
    this.X = 0; this.V = 0; this.A = 0; this.cible = 0;      // le pied de la tour suit le doigt
    this.th = 0; this.om = 0; this.fl = 0; this.fv = 0;      // penchée, et ondulation de la tour molle
    this.temps = 0; this.tm = 0; this.score = 0; this.fige = this.figeX = 0; this.etat = 'joue'; this.prochainId = 1; this.serie = 0; this.etoiles = face ? 0 : ouverture === 'pluie' ? OUVERTURES.etoiles : AVANCE; this.rates = 0; this.averse = 0; this.pic = 0; this.solide = 0;
    this.chutes = []; this.fouet = 0; this.xPrec = 0; this.sensPrec = this.lieu() < .5 ? -1 : 1; this.arrivee = (this.rodage ? 3 : 2) * TEMPS;       // instant de la prochaine arrivée, toujours sur un temps ou un demi-temps
    this.stats = { parfaits: 0, serieMax: 0, rates: 0, sauves: 0, penche: 0, geants: 0, averses: 0, repeches: 0, guirlandes: 0, audaces: 0 }; this.fil = null; this.fils = []; const premierFil = GUIRLANDE.des + Math.floor(this.lieu() * 3); this.prochainFil = !fil ? 1e9 : ouverture === 'guirlande' ? OUVERTURES.tot : premierFil;
    this.tirage = hasard(graine ^ 0x4cf5ad43); this.nes = 0; this.bonus = this.enlaces = 0; this.preparer(); this.bande = this.former(); this.prochainChoix = !choix || face ? 1e9 : (premiere ? CHOIX.premiere : CHOIX.des) + Math.floor(this.tirage() * 3);
    const offerts = this.rodage ? 1 : debout, don = hasard(graine ^ 0x6a09e667); this.L.push({ id: this.prochainId++, ...un(this.pioche()), dx: 0 }); for (let i = 1; i < offerts; i++) this.L.push({ id: this.prochainId++, rang: [1, 2, 0, 3][i % 4], sort: don(), dx: 0 }); this.offerts = offerts - 1;      // ceux-là ne comptent ni dans le score, ni avant le premier géant
    if (ouverture === 'baleine') { this.ancre = 0; this.yAncre += ANIMAUX[GEANT].hauteur * .5 * .94; } this.depart = this.ancre;      // l'iceberg porte la baleine, qui porte la tour
    this.mesurer(); this.traine = 0; this.tangue = this.dure = 0; this.appui = 1;
  }
  get prix() { return this.face ? FACE.etoiles : ETOILES + AVERSE.cher * this.stats.averses; }      // étoiles à réunir pour la prochaine averse
  get abandon() { return !this.face && this.fige > CHUTE.fige[0] && !(this.premiere && !this.stats.geants); }      // plus personne ne mène la tour
  get novice() { return this.premiere && !this.stats.geants && this.stats.rates < DEBUT.rates; }      // la toute première montée du joueur, de la glace à la première baleine
  get surGlace() { return this.ancre === this.depart; }      // le pied de la tour est encore l'iceberg
  get dessus() { return this.L.length - 1 - Math.max(0, this.ancre) - this.offerts; }      // doudous posés depuis le dernier géant
  get effort() { return this.score - this.bonus - (this.rendu || 0); }      // ce qui durcit la partie : les prises. Les doudous gagnés en plus par un choix osé sont tout bénéfice. `enlaces` : ceux qui se sont ajoutés depuis la dernière baleine ; bras dessus bras dessous, ils tiennent bien
  get etage() { return this.stats.geants; }
  get cran() { return this.face ? this.cranFace : Math.min(CHUTE.crans, this.etage); }
  get vite() { return CHUTE.cran ** this.cran; }
  get hate() { return this.face ? Math.max(FACE.hate[2], 1 - Math.max(0, this.temps - FACE.hate[0]) * FACE.hate[1]) : Math.max(CHUTE.hateMin, 1 - Math.max(0, this.effort - CHUTE.hateDes) * CHUTE.hate); }
  vagueDe(r) { if (this.face) return .5; const v = borne(r / (this.haut - 2), 0, 1); return this.surGlace && !this.rodage ? VAGUE.lancee + (1 - VAGUE.lancee) * v : v; }      // où l'on en est de la dizaine au doudou `r` : 0 sur le dos de la baleine, 1 au dernier avant la suivante
  get vague() { return this.vagueDe(this.dessus); }
  dureeDe(r) { return melange(CHUTE.duree, this.dur) * this.hate * (this.face ? 1 : melange(VAGUE.duree, this.vagueDe(r))); }      // temps de musique où un doudou est visible avant d'arriver
  get mur() { return Math.min(2, (this.effort / LUNE) ** (this.net ? NET.mur : TOUR.mur)) * Math.min(1, (this.M.n + 1) / TOUR.petite); }      // 0 en bas, 1 à la lune, 2 bien plus loin : ce que la hauteur enlève à la tour (voir TOUR.mur)
  get seuil() { return this.face ? melange(FACE.seuil, this.dur) : this.novice ? DEBUT.seuil : SEUIL(this)[0] * (SEUIL(this)[1] / SEUIL(this)[0]) ** Math.max(this.mur, this.eveil * Math.min(1, this.effort / ETAGES[0])); }      // de proportion en proportion : il ne touche jamais zéro, donc aucun plafond
  get dur() { return Math.min(this.face ? 2 : 1, this.face ? FACE.dur + this.temps / FACE.monte : this.dur0 + (1 - this.dur0) * this.effort / DEPART.plein[this.debut]); }

  mesurer() {
    let h = this.ancre < 0 ? 0 : ANIMAUX[GEANT].hauteur * .5 * POSE.tasse, x = 0, m = 0, n = 0, hp = 0, e = 0; for (let i = this.ancre + 1; i < this.L.length; i++) { const q = this.L[i], k = ANIMAUX[q.rang].hauteur * .5 * POSE.tasse; h += hp + k; hp = k; x += q.dx; m += x; n++; e += this.face ? 1 : melange(PRISE.soude, q.mou ?? 0); }
    return this.M = { H: h + hp / POSE.tasse, x, m: n ? m / n : 0, n, e };
  }
  chaine(f) {
    const L = this.L, g = this.ancre, H = Math.max(1.6, (this.M || this.mesurer()).H), tete = g >= 0 ? ANIMAUX[GEANT].hauteur * .5 * POSE.tasse : 0, E = Math.max(1, this.M.e); let u = 0, x = this.X, y = this.yAncre + tete, h = tete, hp = 0, p = 0, k = 0;
    for (let i = g + 1; i < L.length; i++) {
      k = ANIMAUX[L[i].rang].hauteur * .5; const d = hp + (i === g + 1 && g < 0 ? k * .96 : k * POSE.tasse), v = this.face ? 0 : melange(PRISE.soude, L[i].mou ?? 0), s = this.face ? (h + d * .5) / H : (u + v * .5) / E; u += v; p = Math.atan(this.th * 1.5 * Math.min(1, s) ** .5 + this.fl * Math.cos(Math.PI * Math.min(1, s)) * 1.2); const q = L[i].dx;
      x += Math.sin(p) * d + Math.cos(p) * q; y += Math.cos(p) * d - Math.sin(p) * q; h += d; hp = k * POSE.tasse; if (f) f(i, x, y, -p * .9 - (this.face || !q ? 0 : signe(q) * (L[i].mou || 0) * PRISE.penche));
    }
    return { x: x + Math.sin(p) * k, y: y + Math.cos(p) * k, a: -p * .9 };
  }
  sommet() { return this.chaine(); }
  placer(i0 = 0) {
    const R = [], g = this.ancre, L = this.L; if (g >= 0) {
      if (g >= i0) R.push({ i: g, x: this.X, y: this.yAncre, a: Math.max(-.12, Math.min(.12, -this.V * .012)) });
      let Y = this.yAncre, hq = ANIMAUX[GEANT].hauteur * .5 * POSE.tasse; for (let i = g - 1, j = 1; i >= i0; i--, j++) { const q = L[i], k = ANIMAUX[q.rang].hauteur * .5 * POSE.tasse; Y -= hq + k; hq = k; R.unshift({ i, x: this.X - this.traine * Math.min(1, j * .16) + (q.x0 || 0) * .5, y: Y, a: this.traine * .05 }); }     // l'ancienne tour pend sous le géant et traîne un peu
    }
    this.chaine((i, x, y, a) => { if (i >= i0) R.push({ i, x, y, a }); }); return R;
  }
  prise(rang) { const b = this.L.at(-1); return (ANIMAUX[b.rang].largeur * (b.ampleur || 1) + ANIMAUX[rang].largeur) / 2 * POSE.prise; }
  bouger(d) { this.cible = borne(this.cible + d, -TOUR.bord, TOUR.bord); }

  pas(dt = PAS) {
    const T = TOUR; this.temps += dt; if (this.etat === 'perdu') return this.degringoler(dt);
    if (Math.abs(this.cible - this.figeX) > CHUTE.fige[1]) { this.figeX = this.cible; this.fige = 0; } else this.fige += dt;
    if (!this.doux) { const d = this.cible - (this.coin ?? 0), c = this.coude || 1; if (d * c > 0) this.coin = this.cible; else if (Math.abs(d) > T.fouet[3]) { this.coude = -c; this.coin = this.cible; if (this.temps - (this.tCoude ?? -9) < T.fouet[5]) this.fouet = Math.min(7, this.fouet + T.fouet[4]); this.tCoude = this.temps; } }
    const M = this.M || this.mesurer(), H = Math.max(1.6, M.H), bras = T.bras + H * T.levier, seuil = this.seuil, entrain = melange(this.face ? FACE.entrain : T.entrain, this.dur) * (1 - (this.face ? FACE.calee : DEPART.calee[this.debut]) * Math.max(0, 1 - (M.e - 1) / T.caleeDe));      // une petite tour est bien calée : c'est la hauteur qui fait peur, jamais le départ
    const mur = this.mur, bascule = this.face ? melange(FACE.bascule, Math.min(1, this.dessus / FACE.etage)) : melange(T.bascule, mur) * melange(VAGUE.pardon, this.vague) * this.appui * CHOIX.tient ** this.enlaces * (this.pousse && !this.net ? melange(BOUCLE.gros.tient, Math.min(1, mur)) : 1), fouet = this.face ? 0 : Math.max(0, (this.fouet = Math.max(0, this.fouet - dt * T.fouet[1])) - T.fouet[0]) * T.fouet[2], fuite = this.face ? (T.chute - seuil) / FACE.voir : melange(T.fuite, mur) * (this.pousse ? melange(BOUCLE.gros.tient, Math.min(1, mur)) : 1) * (1 + fouet) * (this.sursis > 0 ? 1 - (1 - T.suspens[0]) * this.sursis / T.suspens[1] : 1); if (this.sursis > 0) this.sursis -= dt; this.serein = this.etat === 'critique' ? 0 : (this.serein || 0) + dt;
    this.tm += dt * this.vite;
    const v0 = this.V; this.V += (T.doigt ** 2 * (this.cible - this.X) - 2 * T.doigt * this.V) * dt; this.V = borne(this.V, -T.vmax, T.vmax); this.X += this.V * dt; this.A = (this.V - v0) / dt; this.traine = (this.traine || 0) + (this.V * .10 - (this.traine || 0)) * Math.min(1, dt * 6);
    const w = T.raide / (1 + T.lourd * Math.max(0, M.e - 1) ** .5);
    const eq = borne(M.m / H * T.charge * T.monte, -.24, .24), k = this.th / seuil, pluie = this.averse > 0 || this.chutes.some((c) => c.pluie && c.etat === 'vole'), sur = pluie || this.solide > 0, folle = pluie && !this.face && this.solide <= 0;
    const doux = this.doux = this.rodage && this.surGlace && this.stats.rates < DEBUT.rates && (this.face ? this.temps < DEBUT.face : this.score < DEBUT.jusqua);
    const net = this.net, hors = Math.abs(this.th) - seuil, tombe = net && !sur && !doux && hors > 0 && !(this.releve > 0), force = tombe ? melange(NET.force, Math.min(1, mur)) * borne(melange(VAGUE.pardon, this.vague) * this.appui * CHOIX.tient ** this.enlaces, NET.bornes[0], NET.bornes[1]) * (1 + NET.fouet * fouet) : 0; if (this.releve > 0) this.releve -= dt;
    let acc = -this.A / bras * entrain - 2 * T.frein * w * this.om * (tombe ? .4 : 1) + (tombe ? signe(this.th) * force * hors : 0) - w * w * (this.th - eq) * (tombe ? 0 : net && (sur || this.releve > 0) ? 1.6 + NET.mou * Math.max(0, Math.abs(this.th) / seuil - .55) : sur ? folle ? AVERSE.souple[0] : 1.6 : doux ? Math.max(DEBUT.ressort, 1 - k * k) : Math.max(-bascule * (1 + T.fouet[6] * fouet), 1 - k * k * (1 + T.fouet[6] * fouet)));
    if (sur) acc -= (folle ? AVERSE.souple[1] : 3.2) * w * this.om; if (this.solide > 0) this.solide -= dt;
    this.om += acc * dt; if (tombe && (this.om * this.th > 0 || fouet > 0)) { const v = Math.hypot(melange(NET.elan, Math.min(1, mur)) * (1 + fouet) * melange(NET.dos, this.vague), force ** .5 * hors); if (Math.abs(this.om) > v) this.om += (signe(this.om) * v - this.om) * Math.min(1, dt / NET.frein); } else if (!net && Math.abs(this.th) > seuil && this.om * this.th > 0) this.om = borne(this.om, -fuite, fuite); this.th += this.om * dt; if (net && (doux || this.novice) && Math.abs(this.th) > NET.debut[0] && this.om * this.th > 0) { this.om *= -.4; this.releve = NET.debut[1]; }
    const trop = net ? 0 : sur ? Math.abs(this.th) - seuil * (folle ? AVERSE.souple[2] : .8) : 0; if (trop > 0) { const c = signe(this.th); this.th -= c * trop * Math.min(1, dt * 11); if (this.om * c > 0) this.om = 0; }      // une averse commence alors qu'elle penche fort : elle se redresse vite, sans saut
    else if (!net && (doux || this.novice) && Math.abs(this.th) > DEBUT.limite) { this.th = signe(this.th) * DEBUT.limite; this.om *= -.15; }      // toute première montée : la tour se couche, tout le monde crie, et elle reste suspendue jusqu'à ce que la baleine la sauve
    this.fv += (-this.A / bras * .5 - 2 * .16 * 11 * this.fv - 121 * this.fl) * dt; this.fl += this.fv * dt;
    const la = Math.abs(this.th); this.frisson = Math.max(la / seuil, (this.frisson || 0) - dt * AUDACE.oubli); this.pic = Math.max(this.pic, la);
    if (this.etat === 'joue' && la > seuil * 1.02) { if (!this.face && this.serein > T.suspens[2]) this.sursis = T.suspens[1]; this.etat = 'critique'; this.repit = 0; if (!doux && this.versant !== signe(this.th)) { this.versant = signe(this.th); this.fouet++; } this.jeu = doux; this.ecoute('critique', { sens: signe(this.th), doux: doux && !this.face }); }
    else if (this.etat === 'critique' && la < seuil * .80) { this.etat = 'joue'; const rire = this.jeu && !this.face; this.ecoute('calme', { doux: rire }); if (this.pic > seuil * 1.16 && !rire) { this.eveil = 0; this.repit = TOUR.repit; this.stats.penche = Math.max(this.stats.penche, this.pic); } this.pic = 0; }
    if (this.etat === 'critique' && this.jeu && !doux && !this.face) { this.jeu = false; this.ecoute('critique', { sens: signe(this.th) }); }      // la protection finit alors qu'elle penche : cette fois, c'est pour de vrai
    if (this.repit > 0 && (this.repit -= dt) <= 0) { this.stats.sauves++; this.ecoute('sauve', {}); }      // on ne fête que ce qui tient : une vraie seconde sans rebasculer
    if (la > (net ? NET.chute : T.chute)) return this.chavirer();
    if (sur && this.averse <= 0 && this.solide <= 0) this.solide = (this.face ? 1.2 : AVERSE.reste) * +this.chutes.some((c) => c.pluie && c.etat === 'vole' && c.r < .1);
    if (!sur) { this.tangue += la * dt; this.dure += dt; } this.prevoir(); this.tomber(dt);
  }
  rythme(r) { return r > this.haut - 1 - VAGUE.rafale && r < this.haut ? 0 : melange(VAGUE.ecart, this.vagueDe(r % this.haut)) * (this.novice ? DEBUT.ecart : 1); }
  prevoir() {
    const pluie = this.averse > 0; while (this.chutes.filter((c) => c.etat === 'vole' || c.etat === 'pile').length < 9) {      // ceux qu'on a ratés finissent de tomber sans retenir le suivant : après une averse perdue, il arrivait trop tard pour être pris
      const vol = this.chutes.filter((c) => c.etat === 'vole'), nv = vol.reduce((n, c) => n + (c.pile ? c.pile.length : 1), this.chutes.filter((c) => c.etat === 'pile').length), s = this.score + nv, rang10 = this.dessus + vol.reduce((n, c) => n + (c.pile ? Math.max(0, c.pile.length - CHOIX.enPlus) : 1), 0), vue = this.vagueDe(rang10), solo = !this.face, crete = solo && rang10 >= this.haut - 1 - VAGUE.rafale;      // `crete` : les derniers avant la baleine, en escalier
      if (this.nes && this.arrivee - this.tm >= (pluie ? 1.9 : solo && rang10 + 1 >= this.haut ? melange(VAGUE.suspens, this.dur) : this.dureeDe(rang10)) * TEMPS) return;
      if (this.perches && this.perche && s >= this.perche.n && !this.sauteur && !this.reserve) this.appeler();      // il saute de son nuage pour se poser pile quand la tour y arrive
      let q; const lieu = pluie ? this.lieuPluie : this.lieu; if (this.reserve) q = this.reserve; else if (this.sauteur && !this.fil) { q = this.reserve = this.sauteur; this.sauteur = this.file?.shift() || null; } else if (pluie) { q = this.reserve = un(this.piochePluie()); q.genre = ''; } else {      // un doudou rare mérite un ciel dégagé : pendant une averse ou une guirlande, il patiente
        const calme = !this.fil && !vol.some((c) => c.pluie || c.pile) && this.temps >= this.silence && !(this.premiere && s < DEBUT.rare); q = calme && this.attente.length ? this.attente.shift() : this.pioche(); if (this.face && q.genre === 'rare') q.genre = ''; if (q.genre === 'rare' && !calme) { this.attente.push(q); q = { ...un(this.piochePluie()), genre: '' }; } if (q.genre && q.genre !== 'rare' && (this.temps < this.silence || vol.some((c) => c.pile) || (this.premiere && s < DEBUT.invite))) q.genre = ''; if (q.genre === 'rare') this.silence = Math.max(this.silence, this.temps + 3); this.reserve = q;
      }
      if (rang10 + 1 >= this.haut) { if (nv || this.chutes.some((c) => c.etat === 'monte' || (c.etat === 'rate' && c.t < .8))) { this.arrivee += .5 * TEMPS; return; } q = { rang: GEANT, sort: q.sort, genre: '' }; } else this.reserve = null;
      if (!pluie && !this.fil && q.rang !== GEANT && q.genre !== 'rare' && !q.saut && s >= this.prochainFil && !(this.perches && this.perche && this.perche.n - s < GUIRLANDE.nombre) && this.temps >= this.silence && rang10 > (this.face || s < GUIRLANDE.des ? 0 : 3) && rang10 + GUIRLANDE.nombre < this.haut && !vol.some((c) => c.pile)) { this.fil = { n: GUIRLANDE.nombre, prevus: 0, pris: 0, membres: [], x0: borne(this.xPrec, -1.2, 1.2), ecart: s < GUIRLANDE.des ? OUVERTURES.ecart : GUIRLANDE.ecart, sens: this.lieu() < .5 ? -1 : 1 }; this.fils.push(this.fil); if (this.fils.length > 3) this.fils.shift(); this.prochainFil = s + GUIRLANDE.tous + Math.floor(this.lieu() * 5); }
      const deux = !pluie && !this.fil && !q.genre && !q.saut && q.rang !== GEANT && this.nes >= this.prochainChoix && this.temps >= this.silence && !crete && rang10 + Math.max(1, this.bande.length - CHOIX.enPlus) < this.haut && !vol.some((c) => c.pluie) && !this.chutes.some((c) => c.pile); if (deux) this.arrivee += CHOIX.avant * TEMPS; if (!pluie) this.nes++;
      const fil = !pluie && q.rang !== GEANT ? this.fil : null, r = lieu(), t = lieu(), delai = this.arrivee - (this.derniere ?? 0); let x;
      if (q.rang === GEANT) x = this.xPrec * .3; else if (fil) x = borne(fil.x0 + fil.sens * Math.sin((fil.prevus + 1) * GUIRLANDE.pas) * GUIRLANDE.large, -CHUTE.champ, CHUTE.champ); else if (pluie) x = borne(this.xPrec + this.sensPrec * (AVERSE.pas[0] + AVERSE.pas[1] * r), -AVERSE.champ - .8, AVERSE.champ + .8);
      else { const d = Math.min(CHUTE.loin, delai / this.vite * melange(CHUTE.allure, this.dur) * (solo ? melange(VAGUE.allure, vue) : 1) * (crete ? melange(VAGUE.bond, this.dur) : .55 + .95 * r) + .25); if (crete) { if (!this.crete) this.sensPrec = this.xPrec > 0 ? -1 : 1; } else if (t < .28) this.sensPrec *= -1; this.crete = crete; x = this.xPrec + this.sensPrec * d; if (!crete && Math.abs(x) > CHUTE.champ) { this.sensPrec *= -1; x = this.xPrec + this.sensPrec * d; } x = borne(x, -CHUTE.champ, CHUTE.champ); if (q.genre === 'presse' || (q.saut && this.perches)) x = this.xPrec + (x - this.xPrec) * .5; if (deux) x = borne(this.xPrec + (this.xPrec > 0 ? 1 : -1) * Math.min(CHOIX.pres, Math.abs(x - this.xPrec)), -CHUTE.champ, CHUTE.champ); }      // le pressé ne se voit qu'un instant, et qui saute de son nuage vient de côté : ils arrivent près de la tour
      const lourd = (this.novice || (this.vagues && q.genre !== 'rare' && !q.saut)) && !pluie && !fil && !deux && rang10 === this.haut - 2; if (lourd) { q.rang = 3; q.genre = ''; }      // le tout premier ciel noir : un gros arrive en glissade, se pose de tout son poids, et la tour se couche. Il traverse le ciel dans le sens de l'escalier et pousse dans ce sens
      if (pluie && Math.abs(x) > AVERSE.champ) this.sensPrec *= -1;
      if (this.abandon && !pluie && !fil && !deux && !lourd && q.rang !== GEANT) { const o = this.X + this.M.x, m = CHUTE.fige[2] * (x < o ? -1 : 1); if (Math.abs(x - o) < CHUTE.fige[2]) x = Math.abs(o + m) > CHUTE.champ ? o - m : o + m; }
      if (q.rang !== GEANT) x = borne(x, this.M.x - TOUR.bord + .5, this.M.x + TOUR.bord - .5);      // jamais plus loin que ce que l'iceberg peut atteindre avec la colonne telle qu'elle est
      const c = { ...q, genre: (pluie || fil) && q.genre !== 'rare' ? '' : q.genre, fil, id: this.prochainId++, x0: x, x, cote: x > 0 ? -1 : 1, a: 0, tA: this.arrivee, v: CHUTE.haut / ((solo && q.rang === GEANT ? VAGUE.plonge : this.dureeDe(rang10)) * TEMPS) * (q.genre === 'presse' && !pluie && !fil ? 1.6 : 1), etat: 'vole', pluie, glisse: lourd ? this.sensPrec * (this.novice ? DEBUT.glisse : BOUCLE.gros.glisse) : 0 }; this.chutes.push(c); const ici = this.xPrec; this.xPrec = x; this.derniere = this.arrivee; this.ecoute('tombe', c); if (deux) this.proposer(c, ici);
      if (fil) { fil.membres.push(c.id); this.arrivee += fil.ecart * TEMPS; if (++fil.prevus >= fil.n) { this.fil = null; this.arrivee += 1 * TEMPS; } continue; }
      const u = lieu(), e = pluie ? AVERSE.ecart : Math.round((melange(this.vif ? OUVERTURES.vif : CHUTE.ecart, Math.sqrt(this.dur)) * this.hate * (solo ? this.rythme(rang10 + 1) : 1) + (s < CHUTE.lents && !this.vif ? CHUTE.plus : 0) + (u - .5) * .7) * 2) / 2; this.arrivee += Math.max(pluie ? AVERSE.ecart : 1, e) * TEMPS; if (q.rang === GEANT) this.arrivee += (solo ? melange(VAGUE.repos, this.dur) : 1.5) * TEMPS;
      if (pluie && --this.averse === 0) this.arrivee += 1.5 * TEMPS;
    }
  }
  preparer() { this.loin = melange(CHOIX.loin, this.tirage()); this.neuf = this.tirage(); }
  former() { return Array.from({ length: CHOIX.bande[0] }, (_, i) => ({ rang: 0, sort: (this.neuf + i * .382) % 1 })); }
  proposer(c, ici) {
    const g = this.bande[0], s = ici > 0 ? -1 : 1, x = s * Math.min(CHUTE.champ, s * this.M.x + TOUR.bord - .5, s * ici + this.loin); this.bande.forEach((q) => { q.id = this.prochainId++; });
    this.chutes.push(Object.assign(g, { genre: '', pile: this.bande.slice(1), paire: c, x0: x, x, y: undefined, dy: 0, loin: undefined, cote: -s, a: 0, tA: c.tA, v: c.v, etat: 'vole' })); c.paire = g; this.xPrec = melange([c.x0, x], CHOIX.retour);      // la suite tombe à mi-chemin : elle ne favorise personne
    this.preparer(); this.prochainChoix = this.nes + CHOIX.tous[0] + Math.floor(this.tirage() * CHOIX.tous[1]); this.ecoute('tombe', g);
  }
  partir(c) { if (c?.etat !== 'vole') return; c.etat = 'part'; c.t = 0; if (c.pile && this.bande.length < CHOIX.bande[1]) this.bande.push({ rang: 0, sort: this.neuf }); this.ecoute('part', c); }
  xChute(c, r) { return c.glisse ? c.x0 - c.glisse * Math.max(0, r) : c.genre === 'danseur' ? c.x0 + Math.sin(Math.min(2.2, Math.max(0, r)) * 3.4) * 1.05 : c.genre === 'rare' ? c.x0 + Math.sin(Math.max(0, r) * 2.2) * .55 : c.genre === 'ombrelle' ? c.x0 + c.cote * Math.min(3, Math.max(0, r)) * 1.5 : c.x0; }
  tomber(dt) {
    let s = this.sommet();
    for (const c of [...this.chutes]) {
      if (c.etat === 'vole') {
        const r = c.tA - this.tm, h = ANIMAUX[c.rang].hauteur * .5; if (c.rang === GEANT) { const n = this.face ? 1 : VAGUE.nage, v = borne((s.x - c.x0) * CHUTE.nage * n, -CHUTE.nageMax * n, CHUTE.nageMax * n); c.vn = (c.vn || 0) + (v - (c.vn || 0)) * Math.min(1, dt * 6 * n); c.x0 += c.vn * dt; } c.x = this.xChute(c, r); c.y = s.y + h * .72 + c.v * Math.max(-.2, r) + (c.dy = (c.dy || 0) * (1 - dt * 7)); c.r = r; if (c.loin === undefined && r < AUDACE.delai) c.loin = Math.abs(c.x - s.x);
        if (r <= 0) { const p = this.prise(c.rang), d = c.x - s.x; if (Math.abs(d) <= p) { this.partir(c.paire); this.poser(c, d); s = this.sommet(); } else if (r < -CHUTE.sursis && !c.pile) { this.partir(c.paire); this.manquer(c, d); } if (this.etat === 'perdu') return; }
      } else if (c.etat === 'rate') { c.vy -= 7 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; c.t += dt; if (c.t > CHAINE.attente && c.rang !== GEANT && (this.face || !c.pluie)) this.agripper(c); if (c.etat === 'rate' && !c.pluie && !c.adieu && c.y < this.yAncre - 2) { c.adieu = true; this.etoiles = 0; this.ecoute('envol', c); } if (c.t > 3) this.chutes.splice(this.chutes.indexOf(c), 1); }
      else if (c.etat === 'part') { if ((c.t += dt) > 1.6) this.chutes.splice(this.chutes.indexOf(c), 1); }
      else if (c.etat === 'pile') { if ((c.t -= dt) <= 0) { s = this.sommet(); c.x = s.x; c.y = s.y + ANIMAUX[c.rang].hauteur * .5; this.poser(c, 0); s = this.sommet(); } }
      else { this.passer(c, dt); s = this.sommet(); }
    }
  }
  agripper(c) {
    if (this.abandon) return; const C = ANIMAUX[c.rang]; for (const p of this.placer(Math.max(0, this.ancre))) { const F = ANIMAUX[this.L[p.i].rang]; if (Math.abs(p.y - c.y) < F.hauteur * .55 && Math.abs(p.x - c.x) < (F.largeur + C.largeur) / 2 * CHAINE.portee) { c.etat = 'monte'; c.glisse = 0; c.k = p.i; c.cote = signe(c.x - p.x); c.t = 0; c.vx = c.vy = c.va = 0; this.stats.repeches++; this.ecoute('agrippe', c); return; } }
  }
  recueillir(rang, tenue, cote) {
    const k = this.ancre + 1; if (this.etat === 'perdu' || k >= this.L.length) return null; const p = this.placer(Math.max(0, this.ancre)).find((q) => q.i === k); if (!p) return null;
    const c = { id: this.prochainId++, rang, sort: .5, tenue, genre: '', bebe: true, etat: 'monte', glisse: 0, k, cote, t: -.26, x: p.x + cote * 1.6, y: p.y, a: 0, vx: 0, vy: 0, va: 0, v: 8, r: 0, tA: this.tm }; this.chutes.push(c);
    this.th *= GUIRLANDE.redresse; this.om *= .2; for (let i = k; i < this.L.length; i++) this.L[i].dx *= .3; this.mesurer(); return c;
  }
  passer(c, dt) {
    c.t += dt; if (c.t < CHAINE.passe) return; c.t = 0; if (c.k < this.L.length - 1) { c.k++; this.ecoute('passe', c); } else { c.x = this.sommet().x; c.y = this.sommet().y + ANIMAUX[c.rang].hauteur * .5; c.chaine = true; this.poser(c, c.cote * (POSE.parfait + .06)); }
  }
  manquer(c, d) {
    c.etat = 'rate'; c.vy = -c.v * CHAINE.chute; c.vx = signe(d) * (c.pluie && !this.face ? 2.4 : .6); c.va = signe(d) * 2.4; c.t = 0; if (c.pluie || this.averse > 0) return this.ecoute('rate', { ...c, d, doux: true });
    this.serie = 0; this.enchaine = 0; this.rates++; this.stats.rates++; this.om += (this.abandon && Math.abs(this.th) > .02 ? signe(this.th) : signe(d)) * TOUR.rate[this.face || this.novice ? 0 : 1] * Math.min(TOUR.paniqueMax, 1 + TOUR.panique * (this.rates - 1)) * (Math.min(1, .35 + this.M.n * .09) + (this.face ? 0 : Math.max(0, this.rates - 15) * .1)); this.ecoute('rate', { ...c, d });
  }
  poser(c, d) {
    const depuis = this.temps - (this.pose ?? -9), part = this.face || !POSE.calmeDe ? 1 : Math.min(1, depuis / POSE.calmeDe); this.pose = this.temps; const prix = this.prix;      // une prise ne calme la tour qu'à proportion du temps passé depuis la précédente : en rafale, elle ne la calme presque plus
    const place = this.chutes.indexOf(c); if (place >= 0) this.chutes.splice(place, 1); const parfait = c.suite ? c.net : Math.abs(d) <= POSE.parfait, geant = c.rang === GEANT, bord = !parfait && Math.abs(d) > this.prise(c.rang) * .8; this.rates = parfait ? 0 : Math.max(0, this.rates - (c.chaine ? CHAINE.calme : 1)); this.score++; if (c.suite) { this.bonus++; if (c.k < CHOIX.enPlus) { this.offerts++; this.enlaces++; } } const audace = parfait && !geant && !c.pluie && this.averse <= 0 && !c.chaine && !c.suite && !c.pile && (this.frisson > AUDACE.des || c.loin > AUDACE.loin); if (audace) this.stats.audaces++;
    const haut = this.sommet().y, avant = geant ? null : this.placer(Math.max(0, this.ancre)), a = { id: c.id, rang: c.rang, sort: c.sort, tenue: c.tenue, vid: c.vid, dx: parfait ? 0 : d * POSE.tient * (c.pluie ? AVERSE.tient : 1), mou: parfait || geant || c.pluie && !this.face ? 0 : borne(Math.abs(d) / this.prise(c.rang), 0, 1) * (c.pluie ? AVERSE.tient : 1) };      // l'averse s'empile toute seule : elle ne laisse aucune faute
    let averse = 0; if (parfait) { this.serie++; this.stats.parfaits++; this.stats.serieMax = Math.max(this.stats.serieMax, this.serie); if (!c.pluie && this.averse <= 0) { this.etoiles += audace ? 2 : 1; if (this.face) { if (this.etoiles >= FACE.etoiles) { this.etoiles = 0; this.boule = true; } } else if (this.etoiles >= prix) averse = this.encaisser(); } }
    else if (!c.pluie && !c.bebe) this.serie = 0;
    if (this.perches && this.perche && this.score >= this.perche.n) this.appeler(); const chez = c.ami && this.partis.find((q) => q.L.includes(c.ami)), rejoint = this.perches ? !!chez && !chez.vu : !!this.perche && this.score === this.perche.n; if (rejoint && !this.perches) this.sauteur = { ...un(this.perche), tenue: this.perche.tenue, saut: true, genre: '' };      // celui qui était resté là-haut saute sur la tour
    if (geant) { this.pousse = false;        // nouveau véhicule : la tour repart droite, plus haut dans le ciel
      const s = this.sommet(); for (let i = this.ancre + 1, x = 0; i < this.L.length; i++) { x += this.L[i].dx; this.L[i].x0 = x - this.M.x; } this.offerts = 0; this.enlaces = 0; this.yAncre = s.y + ANIMAUX[GEANT].hauteur * .5 * POSE.tasse; const x = s.x + (parfait ? 0 : d * .5); this.cible = borne(this.cible + x - this.X, -TOUR.bord, TOUR.bord); this.X = x; this.V *= .3; this.L.push(a); this.ancre = this.L.length - 1; this.th = 0; this.om = 0; this.stats.geants++; if (!this.face) { this.haut = etageDe(this.stats.geants); a.ampleur = borne(1 + AMPLEUR.pente * (AMPLEUR.milieu - this.tangue / (this.dure || 1)), this.rodage ? 1 : this.menue, AMPLEUR.bornes[1]); this.appui = a.ampleur ** -AMPLEUR.effet; this.tangue = this.dure = 0; } this.solide = .8;
    } else {
      const avant = Math.max(1.6, this.M.H); this.L.push(a); this.mesurer(); if (c.suite) this.om += c.d0 * TOUR.choc * CHOIX.poids; else this.th *= avant / Math.max(1.6, this.M.H);      // la tour grandit, le sommet ne saute pas ; mal posée, chaque étage d'une bande pousse la tour du côté où elle dépasse
      if (parfait) { this.om *= .45 ** part; if (this.face) for (let i = this.ancre + 1; i < this.L.length; i++) this.L[i].dx *= POSE.serre; else { this.th *= PRISE.cran ** part; if (this.serie >= PRISE.des) this.remettre(); } } else this.om += d * (TOUR.choc + (this.face ? 0 : PRISE.couche));
      if (c.glisse) this.pousse = this.vagues, this.om += this.vagues ? signe(c.glisse) * melange(BOUCLE.gros.force, Math.min(1, this.mur)) * (this.net ? melange(NET.gros, Math.min(1, this.mur)) : 1) * this.seuil * TOUR.raide / (1 + TOUR.lourd * Math.max(0, this.M.e - 1) ** .5) : c.glisse * DEBUT.poids;      // son élan passe dans la tour
    }
    if (c.pile) { this.bande = this.former(); c.pile.forEach((q, i) => this.chutes.push(Object.assign(q, { genre: '', etat: 'pile', k: i, t: CHOIX.suite * (i + 1), v: c.v, a: 0, suite: true, net: parfait, d0: parfait ? 0 : d }))); }      // les autres étages de la bande s'assoient un par un
    let boucle = false; if (c.fil) { c.fil.pris++; if (c.fil.pris >= c.fil.n) { boucle = true; this.stats.guirlandes++; this.th *= GUIRLANDE.redresse; this.om *= .2; for (let i = this.ancre + 1; i < this.L.length; i++) this.L[i].dx *= .3; } }
    if (chez) { chez.vu = true; chez.L.splice(chez.L.indexOf(c.ami), 1); this.th *= GUIRLANDE.redresse; this.om *= .2; for (let i = this.ancre + 1; i < this.L.length; i++) this.L[i].dx *= .3; }      // le câlin des retrouvailles : toute la tour se serre et se redresse
    this.mesurer(); if (averse) this.pleuvoir(averse);
    const saute = this.sommet().y - haut; for (const q of this.chutes) if (q.etat === 'vole' && q.y !== undefined) q.dy = (q.dy || 0) - saute;      // le sommet monte d'un coup, ceux qui tombent encore glissent vers leur nouvelle place
    this.ecoute('pose', { a: c.a, avant, audace, chaine: c.chaine, suite: c.suite, k: c.k, fil: c.fil, boucle, genre: c.genre, bebe: c.bebe, glisse: c.glisse, saut: !!this.perches && c.saut, rare: c.rare, vid: c.vid, pluie: c.pluie, id: a.id, rang: a.rang, d, parfait, bord, boule: this.boule, prix, etoiles: this.etoiles, averse, rejoint, repare: this.repare, serie: this.serie, geant, score: this.score, x: c.x, y: c.y, v: c.v }); this.boule = false; this.repare = null;
  }
  appeler() { const c = this.perche; this.partis.push({ n: c.n, L: [...c.L] }); this.file.push(...c.L.map((q) => ({ ...un(q), tenue: q.tenue, saut: true, genre: '', ami: q }))); this.sauteur ||= this.file.shift(); this.perche = this.perches.shift() || null; }
  restants() { return [...this.partis.filter((c) => c.L.length).map(({ n, L }) => ({ n, L })), ...(this.perche ? [this.perche] : []), ...this.perches].sort((a, b) => a.n - b.n); }
  remettre() { let k = null; for (let i = this.ancre + 1; i < this.L.length; i++) if (this.L[i].mou > (k ? k.mou : 0)) k = this.L[i]; if (k) { k.dx = k.mou = 0; this.repare = k.id; } }
  encaisser() { const n = this.novice ? DEBUT.averse : AVERSE.tailles[Math.min(AVERSE.tailles.length - 1, this.enchaine++)]; this.etoiles = 0; return n; }
  pleuvoir(n) {
    if (this.fil) { this.fil.n = this.fil.prevus; this.fil = null; } if (this.averse > 0) { this.averse += n; return; }
    this.averse = n; this.silence = Math.max(this.silence, this.temps + 4); this.stats.averses++; this.stats.pluies = Math.max(this.stats.pluies || 0, n); this.arrivee = Math.max(this.arrivee, this.tm + 2 * TEMPS);
  }
  frapper(sens) { if (this.etat === 'perdu' || this.solide > 5) return; this.solide = 0; this.om += sens * FACE.force * Math.min(1, .4 + this.M.n * .1); }
  triompher() { this.solide = 1e9; this.arrivee = 1e9; this.reserve = null; }
  chavirer() {
    const s = signe(this.th || .01), P = this.placer(0), H = P.length ? P.at(-1).y : 2; this.etat = 'perdu'; this.sensFin = s; this.tFin = 0; this.gFin = Math.max(24, 2 * H / 1.35 ** 2); this.hFin = H;
    this.corps = P.map((p) => { const q = this.L[p.i], u = p.y / Math.max(6, H); return { id: q.id, rang: q.rang, sort: q.sort, tenue: q.tenue, ampleur: q.ampleur, x: p.x, y: p.y, a: p.a, vx: s * (.8 + 2.6 * u) + (Math.random() - .5) * 2.4, vy: .5 + Math.random() * 3.2 * (.4 + u), va: -s * (1 + Math.random() * 5), t: 0 }; });
    const partis = this.chutes.filter((c) => c.etat === 'part'); for (const c of this.chutes.filter((c) => c.etat !== 'part').flatMap((c) => (c.pile && c.etat !== 'pile' ? [c, ...c.pile.map((q, i) => ({ ...q, x: c.x, y: c.y + (i + 1) * 1.4, etat: c.etat }))] : [c]))) if (c.y < H + 14) this.corps.push({ id: c.id, rang: c.rang, sort: c.sort, tenue: c.tenue, x: c.x, y: c.y, a: c.a || 0, vx: c.vx || 0, vy: c.etat === 'rate' ? c.vy : -4, va: Math.random() * 3 - 1.5, t: 0 }); this.chutes = partis;      // ceux qui s'en allaient sous leur ombrelle finissent de partir
    if (this.net) this.abattre(P, s); this.ecoute('perdu', { sens: s, hauteur: H });
  }
  abattre(P, s) {
    const g = this.ancre, L = this.L, n = L.length; let k = -1, pire = NET.casse; for (let i = g + 2; i < n - 1; i++) if (L[i].dx * s > pire) { pire = L[i].dx * s; k = i; } const R = new Map(P.map((p) => [L[p.i].id, p])), pied = { x: this.X, y: this.yAncre + (g >= 0 ? ANIMAUX[GEANT].hauteur * .5 * POSE.tasse : 0) }, q = k > 0 && R.get(L[k].id), b = q && R.get(L[k - 1].id);
    for (const c of this.corps) { const p = R.get(c.id); if (!p) { c.ciel = true; continue; } c.vx = c.vy = c.va = 0; if (p.i > g) c.axe = { x: p.x, y: p.y, a: p.a, haut: (p.i - g) / Math.max(1, n - 1 - g), plie: !!q && p.i >= k, tourne: Math.random() * 2 - 1 }; }
    this.verse = { t: 0, s, v: borne(Math.abs(this.om) * 1.3, 1.2, 2), b: 0, h: 0, pied, coude: q ? { x: (q.x + b.x) / 2, y: (q.y + b.y) / 2 } : null, id: q ? L[k].id : n - 1 > g + 1 && L[n - 1].dx * s > NET.casse ? L[n - 1].id : null };      // `id` : le mal assis ; tout en haut, la tour ne casse pas là, mais c'est bien lui
  }
  verser(dt) {
    const V = this.verse, tourner = (x, y, o, f) => { const c = Math.cos(f), n = Math.sin(f), X = x - o.x, Y = y - o.y; return { x: o.x + X * c + Y * n, y: o.y - X * n + Y * c }; }; V.t += dt; V.v += (NET.abat[0] + NET.abat[1] * (V.b + V.h)) * dt; const d = V.v * dt; if (V.coude) { V.b += d * .35; V.h += d * .85; } else V.b += d; const C = V.coude && tourner(V.coude.x, V.coude.y, V.pied, V.b * V.s);
    for (const c of this.corps) { const A = c.axe; if (!A && !c.ciel) continue; if (A && V.t < melange(NET.lache, A.haut)) { let p = tourner(A.x, A.y, V.pied, V.b * V.s); if (A.plie) p = tourner(p.x, p.y, C, V.h * V.s); c.vx = borne((p.x - c.x) / dt, -7, 7); c.vy = borne((p.y - c.y) / dt, -12, 6); c.x = p.x; c.y = p.y; c.a = A.a - (V.b + (A.plie ? V.h : 0)) * V.s * .9; c.va = -V.s * (1.2 + V.v) + A.tourne * 2.5; } else { c.vy -= this.gFin * .7 * dt; if (Math.abs(c.x) > 3.6) c.vx -= Math.sign(c.x) * 26 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; } }
    if (V.t >= NET.lache[0]) { this.verse = null; for (const c of this.corps) c.axe = null; }
  }
  redresser(calme = 3) {
    if (this.etat !== 'perdu') return false; this.etat = 'joue'; this.verse = null; this.releve = 0; this.corps = []; this.chutes = []; for (const k of ['X', 'V', 'A', 'cible', 'th', 'om', 'fl', 'fv', 'traine', 'fouet', 'pic', 'repit', 'eveil', 'sursis', 'serein', 'frisson', 'averse', 'rates', 'serie', 'enchaine', 'fige', 'figeX', 'xPrec', 'tFin']) this[k] = 0;
    this.jeu = false; this.versant = this.coin = this.coude = this.tCoude = undefined; if (this.fil) { this.fil.n = this.fil.prevus; this.fil = null; }
    for (let i = this.ancre + 1; i < this.L.length; i++) { this.L[i].dx *= .3; this.L[i].mou = 0; } this.mesurer(); this.rendu = (this.rendu || 0) + this.effort * REPRISE; this.solide = calme; this.derniere = this.tm; this.arrivee = this.tm + 3 * TEMPS; this.silence = Math.max(this.silence, this.temps + calme); return true;
  }
  degringoler(dt) {
    if (this.verse) { for (const c of this.chutes) c.t += dt; return this.verser(dt); }
    this.tFin += dt; this.th += this.sensFin * dt * .5; for (const c of this.chutes) c.t += dt; if (this.chutes[0]?.t > 1.6) this.chutes.shift();
    for (const c of this.corps) { if (c.mouille || (c.tard -= dt) > 0) continue; c.vy -= this.gFin * (c.leger || 1) * dt; if (Math.abs(c.x) > 3.6) c.vx -= Math.sign(c.x) * 26 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; if (c.y < -.2) { c.mouille = true; this.ecoute('plouf', { rang: c.rang, sort: c.sort, tenue: c.tenue, x: c.x, y: 0, fin: true, id: c.id }); } }
  }
}
