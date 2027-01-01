import * as Audio from './audio.js';
import { aplatir } from './mp4.js';
const MOTS = 5e6, IMAGES = 400, AVANT = [1.2, 2.2], APRES = .8, RALENTI = .4, LENT = .5, COURT = 4.2, NOM = 1.4;      // 20 Mo ; secondes montrées avant la bascule, au moins et au plus, et après l'arrivée à la mer ; durée et vitesse du ralenti ; un film ne dure pas moins que COURT, quitte à commencer plus tôt ; et il finit sur le nom du jeu, en grand
let W = null, B = null, O8 = null, scene = null, fond = null, etat = 0;      // etat : 0 rien, 1 on garde, 2 le film est prêt
let note = false, tete = 0, seuil = 0, a = 0, z = 0, t = 0, der = 0, tB = 0, tL = 0, tF = 0, iP = -1, nappe = 0, isole = false;      // isole : la photo a été dessinée à part (la tour entière), le film la saute ; a..z : images gardées ; tB : tout bascule ; tL : le ralenti commence ; tF : la mer ; iP : l'image de la photo
const deb = new Float64Array(IMAGES), fin = new Float64Array(IMAGES), quand = new Float64Array(IMAGES), points = new Int32Array(IMAGES), tailles = new Int16Array(IMAGES * 4), nappes = new Uint8Array(IMAGES), vises = new Float32Array(IMAGES * 3);
const tex = [], bases = [], lues = [1e9, 1e9], lisse = (x) => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x);
export const oublier = () => { etat = 0; note = false; petite = null; };      // `note` aussi : sinon la carte continuerait d'écrire dans un anneau déjà rendu
const moi = { trace, etat: marquer, degrade, perdre: () => { oublier(); if (G) arreter(null); } };

export function preparer(s, f) { scene = s; fond = f; if (W || !s.g.gl || !f.g.gl || navigator.deviceMemory < 4) return; try { W = new Uint32Array(MOTS); } catch { return; } W.fill(0); B = new Int8Array(W.buffer); O8 = new Uint8Array(W.buffer); [f.g, s.g].forEach((g, c) => { bases[c] = new Uint32Array(65536); g.cote = c; g.film = moi; }); }
export function couper() { oublier(); W = B = O8 = null; tex.length = 0; }      // téléphone à la peine : on rend tout
export function commencer() { if (!W) return; etat = 1; note = false; tete = seuil = a = z = t = tB = tL = tF = nappe = nb = 0; der = -1; iP = -1; tex.length = 0; petite = null; bases.forEach((b, c) => b.set((c ? scene : fond).g.table)); lues.fill(1e9); }
export const basculer = (d = 0) => { if (etat === 1) tL = (tB = t) + d; };      // `d` : à Glisse, la vue recule d'abord, d'un coup ; le ralenti tient ensuite la tour entière
export const vient = () => etat === 1 && tB > 0;      // tout tombe, ou vient de tomber : le film sera prêt dans un instant
export const pret = () => etat === 2 && z - a > 20 && tB > 0 && !scene.g.perdu && !fond.g.perdu;
export function tic(dt, P, joue, photo) {
  if (etat !== 1) return; if (note) clore(); note = false; if (!joue) return; t += dt; if (P.phase === 'fini' && !tF && (P.arrive && P.pluie || t > tB + 6)) tF = t; if (tF && t > tF + APRES) { etat = 2; return; }
  if (!photo && t - der < (tB && t < tL + RALENTI + .1 ? 1 / 60 : 1 / 30) - .004) return; note = true; der = t; if (z - a >= IMAGES) jeter(); const i = z % IMAGES; deb[i] = seuil; quand[i] = t; points[i] = Math.max(P.tour.score, P.compte || 0); vises[i * 3 + 2] = 0; if (photo) { iP = z; isole = !dt; }
}
export const viser = (x, y, r) => { if (!note) return; const i = z % IMAGES * 3; vises[i] = x; vises[i + 1] = y; vises[i + 2] = r; };
function clore() { const i = z++ % IMAGES; fin[i] = seuil = tete; nappes[i] = nappe; nappe = 0; tailles[i * 4] = fond.g.w; tailles[i * 4 + 1] = fond.g.h; tailles[i * 4 + 2] = scene.g.w; tailles[i * 4 + 3] = scene.g.h; }
function jeter() { const i = a++ % IMAGES; if (nappes[i]) degrades(i, (c, r, p) => { const b = bases[c]; for (let k = 0; k < 256; k++) b[r * 256 + k] = W[p + k]; }); }
function place(n) { let p = tete % MOTS; if (p + n > MOTS) { W[p] = 0; tete += MOTS - p; p = 0; } while (a < z && deb[a % IMAGES] < tete + n - MOTS) jeter(); return p; }
function marquer(g, q, n) { if (!note) return; const p = place(3); W[p] = q | g.cote << 4; W[p + 1] = 3; W[p + 2] = n; tete += 3; }
function degrade(g, r) { if (etat !== 1) return; const p = place(259); W[p] = 9 | g.cote << 4; W[p + 1] = 259; W[p + 2] = r; for (let k = 0; k < 256; k++) W[p + 3 + k] = g.table[r * 256 + k]; tete += 259; nappe = 1; }
const numero = (e) => (tex[e.no] === e ? e.no : (e.no = tex.push(e) - 1));
function trace(g) {
  if (!note) return; const nv = g.nv, ni = g.ni, ns = g.ns, U = g.U, I = g.I, p = place(6 + ns + (nv >> 3) + nv * 9 + (ni * 3 >> 2)); W[p] = 1 | g.cote << 4 | ns << 8 | g.fusion << 12; W[p + 2] = nv; W[p + 3] = ni; for (let k = 0; k < ns; k++) W[p + 4 + k] = numero(g.slots[k]);
  let f = p + 4 + ns, q = f + (nv + 7 >> 3), d = 0; for (let v = 0, i = 0; v < nv; v++, i += 9) {
    let k = 0; W[q++] = U[i]; W[q++] = U[i + 1]; if (v < 2 || U[i + 2] !== U[i - 16] || U[i + 3] !== U[i - 15]) { k = 1; W[q++] = U[i + 2]; W[q++] = U[i + 3]; } if (v < 2 || U[i + 4] !== U[i - 14] || U[i + 5] !== U[i - 13]) { k |= 2; W[q++] = U[i + 4]; W[q++] = U[i + 5]; }
    if (!v || U[i + 8] !== U[i - 1] || U[i + 6] !== U[i - 3] || U[i + 7] !== U[i - 2]) { k |= 4; W[q++] = U[i + 6]; W[q++] = U[i + 7]; W[q++] = U[i + 8]; } d |= k << (v & 7) * 4; if ((v & 7) === 7) { W[f++] = d; d = 0; }
  } if (nv & 7) W[f] = d;
  let b = q * 4, av = 0; for (let i = 0; i < ni; i++) { const x = I[i], e = x - av; av = x; if (e > -128 && e < 128) B[b++] = e; else { B[b++] = -128; B[b++] = x; B[b++] = x >> 8; } } W[p + 1] = (b + 3 >> 2) - p; tete += W[p + 1];
}

function degrades(i, faire) { for (let s = deb[i]; s < fin[i];) { const p = s % MOTS, q = W[p]; if (!q) { s += MOTS - p; continue; } if ((q & 15) === 9) faire(q >> 4 & 1, W[p + 2], p + 3); s += W[p + 1]; } }
function caler(g, i) {
  const c = g.cote, gl = g.gl; if (!g.lutFilm) { g.lutFilm = g.nappe(); lues[c] = 1e9; } gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, g.lutFilm); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (i < lues[c]) { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(bases[c].buffer)); lues[c] = a - 1; }
  for (let j = lues[c] + 1; j <= i; j++) if (nappes[j % IMAGES]) degrades(j % IMAGES, (k, r, p) => { if (k === c) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, O8.subarray(p * 4, p * 4 + 1024)); }); lues[c] = i;
}
function retracer(g, p) {
  const q = W[p], nv = W[p + 2], ni = W[p + 3], ns = q >> 8 & 15, U = g.U, I = g.I; for (let k = 0; k < ns; k++) { const e = tex[W[p + 4 + k]]; if (!e || e.mort) return false; e.vu = g.image; g.slots[k] = e; }      // une image jetée depuis (on a changé de monde) : plus de film
  let f = p + 4 + ns, r = f + (nv + 7 >> 3), d = 0, b, x = 0; for (let v = 0, i = 0; v < nv; v++, i += 9) {
    if (!(v & 7)) d = W[f++]; const k = d >>> (v & 7) * 4; U[i] = W[r++]; U[i + 1] = W[r++]; if (k & 1) { U[i + 2] = W[r++]; U[i + 3] = W[r++]; } else { U[i + 2] = U[i - 16]; U[i + 3] = U[i - 15]; } if (k & 2) { U[i + 4] = W[r++]; U[i + 5] = W[r++]; } else { U[i + 4] = U[i - 14]; U[i + 5] = U[i - 13]; }
    if (k & 4) { U[i + 6] = W[r++]; U[i + 7] = W[r++]; U[i + 8] = W[r++]; } else { U[i + 6] = U[i - 3]; U[i + 7] = U[i - 2]; U[i + 8] = U[i - 1]; }
  } b = r * 4; for (let i = 0; i < ni; i++) { const e = B[b++]; if (e === -128) { x = B[b] & 255 | (B[b + 1] & 255) << 8; b += 2; } else x += e; I[i] = x; }
  g.nv = nv; g.ni = ni; g.ns = ns; g.melange(q >> 12 & 3); g.envoyer(); return true;
}
export function rejouer(g, i, l, h, D, fb = null) {
  const n = i % IMAGES, gl = g.gl, c = g.cote, w0 = tailles[n * 4 + c * 2], h0 = tailles[n * 4 + c * 2 + 1]; if (g.perdu || !w0 || i < a || i >= z) return false; g.envoyer(); g.cadre(); const L = Math.round(l / D.w), H = Math.round(h / D.h); let bon = true; if (fb) g.lacher(g.vitre.t);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(Math.round(-D.x * L), Math.round(h - H + D.y * H), L, H); gl.uniform2f(g.uEch, 2 / w0, 2 / h0); caler(g, i); g.etat(2);
  for (let s = deb[n]; s < fin[n] && bon;) { const p = s % MOTS, q = W[p]; if (!q) { s += MOTS - p; continue; } s += W[p + 1]; if ((q >> 4 & 1) !== c) continue; const k = q & 15; if (k === 1) bon = retracer(g, p); else if (k !== 9) g.etat(k, W[p + 2]); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.STENCIL_TEST); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, g.lut); g.w = g.h = 0; g.cadre(); if (!bon) oublier(); return bon;
}
export const vue = () => ({ etat, note, a, z, t, tB, tF, iP, nb, octets: tete - (z > a ? deb[a % IMAGES] : tete), der: z ? quand[(z - 1) % IMAGES] : 0, prem: quand[a % IMAGES] });      // pour l'atelier
const imageA = (s, i = a) => { i = Math.max(a, i); while (i > a && quand[i % IMAGES] > s) i--; while (i + 1 < z && quand[(i + 1) % IMAGES] <= s) i++; return i; };

const bruits = Array.from({ length: 300 }, () => ({ t: 0, f: null, a: 0, b: 0 })); let nb = 0;
const noter = (f) => (x, y) => { if (etat === 1) { const q = bruits[nb++ % 300]; q.t = t; q.f = f; q.a = x; q.b = y; } return f(x, y); };
export const Son = { ...Audio, jouer: noter(Audio.jouer), note: noter(Audio.note), noteOla: noter(Audio.noteOla), monter: noter(Audio.monter), voix: noter(Audio.voix) };

let petite = null; const PENCHE = -5 * Math.PI / 180;
function vitre(g, l, h) {
  if (g.vitre?.l === l && g.vitre.h === h) return g.vitre; const gl = g.gl, v = g.vitre || (g.vitre = { t: gl.createTexture(), p: gl.createRenderbuffer(), fb: gl.createFramebuffer(), src: {} }); v.l = v.src.width = l; v.h = v.src.height = h; gl.activeTexture(gl.TEXTURE0); g.liees[0] = null; gl.bindTexture(gl.TEXTURE_2D, v.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, l, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [q, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, x);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindRenderbuffer(gl.RENDERBUFFER, v.p); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, l, h); gl.bindFramebuffer(gl.FRAMEBUFFER, v.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, v.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, v.p); v.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); g.tex.set(v.src, { t: v.t, w: l, h, v: 0, o: 0, vu: 0 }); return v;
}
export function animer(im, C, dt) {
  if (!pret() || iP < a) return im.parentNode.classList.remove('vit'); const p = petite || (petite = { u: isole ? -1.3 : -.25, i: -1, s: quand[iP % IMAGES] }), s0 = quand[iP % IMAGES], s1 = quand[(z - 1) % IMAGES], D = s1 - s0, k = 2.4; p.u += dt; const vit = p.u > 0 && p.u < D + .45 + D / k; if (vit !== p.vit) im.parentNode.classList.toggle('vit', p.vit = vit); if (p.u > D + D / k + 2.6) p.u = 0; if (p.u < 0 || p.u > D + D / k + .7) return;
  const s = p.u < D ? s0 + p.u : Math.max(s0, s1 - Math.max(0, p.u - D - .45) * k), i = s <= s0 ? iP : imageA(s, p.i), G = [fond.g, scene.g], l = Math.min(520, Math.round(im.clientWidth * scene.dpr)), h = Math.round(l * im.height / im.width);
  p.r = (p.r || 0) + dt; if (i !== p.i && (p.i < 0 || p.r > .03)) { p.r = 0; p.i = i; const q = lisse((s - s0 - .1) / (tB + 1.15 - s0)), Q = p.Q || (p.Q = {}); Q.w = C.w; Q.h = C.h; Q.x = C.x + ((1 - C.w) / 2 - C.x) * q; Q.y = C.y + (Math.min(1 - C.h, .575 - .56 * C.h) - C.y) * q; for (const g of G) { const v = vitre(g, l, h); if (!v.ok || !rejouer(g, i, l, h, Q, v.fb)) { oublier(); im.parentNode.classList.remove('vit'); return; } } }
  const r = im.getBoundingClientRect(), A = scene.c.getBoundingClientRect(), c = Math.cos(PENCHE), e = r.width / (im.clientWidth * c + im.clientHeight * -Math.sin(PENCHE));
  for (const g of G) { const k = g.canvas.width / A.width, L = im.clientWidth * e * k + 2, H = im.clientHeight * e * k + 2; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate((r.left + r.width / 2 - A.left) * k, (r.top + r.height / 2 - A.top) * k); g.rotate(PENCHE); g.globalAlpha = 1; if (g.cote) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(-L / 2, -H / 2, L, H); } g.globalCompositeOperation = 'source-over'; g.scale(1, -1); g.drawImage(g.vitre.src, -L / 2, -H / 2, L, H); g.restore(); }
}

export const LARGE = 720, HAUT = 1280; const FORMATS = ['video/mp4;codecs=avc1.640020,mp4a.40.2', 'video/mp4;codecs=avc1.42e01f,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
let format; export const formatVideo = () => { if (format === undefined) try { format = (HTMLCanvasElement.prototype.captureStream && window.MediaRecorder && FORMATS.find((f) => MediaRecorder.isTypeSupported(f))) || ''; } catch { format = ''; } return format; };
let G = null; export const enGrand = () => !!G; const ralenti = (s) => Math.max(0, Math.min(RALENTI, s - tL)) * (1 / LENT - 1), dernier = () => quand[(z - 1) % IMAGES], debut = () => Math.max(quand[a % IMAGES], tB - Math.max(AVANT[0], Math.min(AVANT[1], COURT - dernier() + tB - ralenti(dernier())))), ecoule = (s) => s - debut() + ralenti(s);
export function tourner({ toile, fil, photo, score }) {
  arreter(null); toile.width = LARGE; toile.height = HAUT; const g = toile.getContext('2d', { alpha: false }); photo(g); return new Promise((ok) => { G = { toile, fil, g, score, ok, s: 0, i: -1, vu: -1, attend: .24, n: 0, nu: 9, b: 0, der: 9 }; });
}
export function arreter(v) { const F = G; if (!F) return; G = null; clearTimeout(F.garde); for (const q of [F.chauffe, F.rec]) try { if (q && q.state !== 'inactive') q.stop(); } catch {} F.son?.fin(); F.flux?.getTracks().forEach((q) => q.stop()); scene.mesurer(); F.ok(v); }
export function passer() { const F = G; if (!F || F.i < 0) return; if (F.s < tB - .1) { F.s = tB - .1; while (F.b < nb && bruits[F.b % 300].t < F.s) F.b++; } else F.vite = 1.6; }
function filmer(F) {
  F.flux = F.toile.captureStream(); F.son = Audio.ecouter(); F.son?.flux.getAudioTracks().forEach((q) => F.flux.addTrack(q)); const reglage = { mimeType: formatVideo(), videoBitsPerSecond: 6e6, audioBitsPerSecond: 128000 }, L = [], R = F.rec = new MediaRecorder(F.flux, reglage), garde = (f, ms) => { clearTimeout(F.garde); F.garde = setTimeout(() => { if (G === F) f(); }, ms); };
  R.ondataavailable = (e) => { if (e.data?.size) L.push(e.data); }; R.onerror = () => { if (G === F) arreter(null); }; R.onstop = async () => { if (G !== F) return; const type = reglage.mimeType.split(';')[0]; let b = new Blob(L, { type }); if (type.includes('mp4') && b.size) try { b = new Blob([aplatir(new Uint8Array(await b.arrayBuffer()))], { type }); } catch (e) { console.warn(e); } if (G === F) arreter(b.size > 3e4 ? b : null); };
  const vrai = () => { if (F.lance) return; F.lance = true; try { R.start(); } catch { return arreter(null); } R.onstart = () => { F.part = true; }; garde(() => { F.part = true; }, 500); }; if (!navigator.userAgentData) return vrai();
  const C = F.chauffe = new MediaRecorder(F.flux, reglage); C.onstart = () => { if (G === F) { try { C.stop(); } catch {} vrai(); } }; C.start(); garde(vrai, 1500);      // à froid, l'encodeur de Chrome perd une demi-seconde d'images : un premier enregistreur, à blanc, le réveille
}
export function montrer(dt) {
  const F = G; if (!F.toile.isConnected || !etat) { arreter(null); return false; }
  if (F.i < 0) { F.attend -= dt; if (F.attend > 0 || etat === 1) return false; if (!pret()) { arreter(null); return false; } F.i = a; F.s = debut(); F.b = Math.max(0, nb - 300); while (F.b < nb && bruits[F.b % 300].t < F.s) F.b++; for (const c of [fond.c, scene.c]) { c.width = LARGE; c.height = HAUT; } }
  if (F.fini) return; F.der += dt; F.nu += dt; const fin = dernier();
  if (F.part) { F.s += dt * (F.vite || (F.s > tL && F.s < tL + RALENTI ? LENT : 1)); while (F.b < nb && bruits[F.b % 300].t <= F.s) { const q = bruits[F.b++ % 300]; q.f(q.a, q.b); } F.fil.style.transform = `scaleX(${Math.min(1, ecoule(F.s) / ecoule(fin))})`; }
  if (F.s > fin + .1) { F.fini = true; try { F.rec.stop(); } catch { return arreter(null); } F.garde = setTimeout(() => { if (G === F) arreter(null); }, 4000); return; }
  let i = imageA(F.s, F.i); if (i === iP && isole) i = Math.max(a, i - 1); const n = i % IMAGES; if (i === F.vu && (F.der < .03 || F.part)) return; F.der = 0;      // tant que la caméra ne tourne pas, on repeint la première image : jamais de début noir
  const w = tailles[n * 4 + 2], h = tailles[n * 4 + 3], q = LARGE / HAUT * h / w, D = F.D || (F.D = {}); D.w = Math.min(1, q); D.h = Math.min(1, 1 / q); D.x = (1 - D.w) / 2; D.y = (1 - D.h) * .62; for (const c of [fond, scene]) if (!rejouer(c.g, i, LARGE, HAUT, D)) return arreter(null); F.i = F.vu = i;
  F.g.drawImage(fond.c, 0, 0, LARGE, HAUT); F.g.drawImage(scene.c, 0, 0, LARGE, HAUT); if (points[n] !== F.n) { if (F.n) F.nu = 0; F.n = points[n]; } const k = n * 3, L = LARGE / D.w; F.score(F.g, F.n, F.nu, Math.max(0, Math.min(1, (F.s - fin + NOM) * 2.6)), vises[k + 2] && { x: (vises[k] - D.x) * L, y: (vises[k + 1] - D.y) * HAUT / D.h, r: vises[k + 2] * L, t: F.s - tB }); if (!F.rec) try { filmer(F); } catch (e) { console.warn(e); arreter(null); }
}
