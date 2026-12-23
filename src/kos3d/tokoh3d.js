/* Studio Kos 3D · pemeran. Semua tokoh ikut di dalam kode, jadi muncul di perangkat apa pun tanpa pustaka gambar.
   Tinggi Dodo ± 3,2 satuan. Tiap tokoh punya: p (bagian badan), tangan(sisi, titik) = arahkan tangan ke satu titik di ruang
   dada (siku menekuk sendiri), wajah(e), dan bawaan (barang khas di tangan kiri yang hilang saat tangan itu dipakai). */
import { T, PI, sin, cos, min, max, G, at, tex, K, mesh, E, L, lock, helai, wrapG, latG, wajah, kapsul, cincin, B, C, TINTA, jepit } from './bentuk.js?v=22';

const L1 = .46, L2 = .45, BAWAH = new T.Vector3(0, -1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion();

/* ---------- tangan: kepal, terbuka, menunjuk ---------- */
function tanganBentuk(c) {
  const g = new T.Group(), kepal = new T.Group(), buka = new T.Group(), tunjuk = new T.Group();
  kepal.add(E(.15, .175, .135, c, 0, -.04, 0, 2.2, .018)); const j = E(.055, .11, .06, c, 0, .0, .125, 2, .014); j.rotation.x = .45; kepal.add(j);
  buka.add(E(.145, .145, .085, c, 0, -.04, 0, 2.3, .018)); [-.105, -.035, .035, .105].forEach((x, i) => { const f = kapsul(.036, .13 - abs2(x) * .25, c, .014); f.position.set(x * 1.12, -.215 + abs2(x) * .25, 0); f.rotation.z = x * 2.2; buka.add(f); });
  [-1, 1].forEach(s => { const t = kapsul(.04, .1, c, .014); t.position.set(s * .165, -.03, .02); t.rotation.z = s * 1.0; t.name = 'jempol' + s; buka.add(t); });
  tunjuk.add(E(.14, .15, .135, c, 0, -.03, 0, 2.2, .018)); const f = kapsul(.042, .2, c, .014); f.position.set(0, -.24, .02); tunjuk.add(f);
  g.add(kepal, buka, tunjuk); g.userData.bentuk = n => { kepal.visible = n === 'kepal'; buka.visible = n === 'buka'; tunjuk.visible = n === 'tunjuk'; }; g.userData.bentuk('kepal'); g.userData.buka = buka; return g;
}
const abs2 = x => Math.abs(x);

export function manusia(o) {
  const r = new T.Group(), sk = o.skin, badan = new T.Group(); r.add(badan);
  const mk = (x, y) => { const g = new T.Group(); g.position.set(x, y, 0); badan.add(g); return g; };
  const LL = mk(-.21, .95), LR = mk(.21, .95), lw = o.lw || 1;
  [LL, LR].forEach(g => { g.add(L([[0, .12], [.2 * lw, .06], [.225 * lw, -.2], [.195 * lw, -.55], [.19 * lw, -.8], [0, -.82]], o.legM || o.leg, 1, 1.02)); g.add(E(.19, .125, .3, o.shoe || '#5b4636', 0, -.85, .09, 2.5)); if (o.sol) g.add(E(.2, .04, .31, o.sol, 0, -.93, .09, 3, .01)); if (o.sock) g.add(E(.17, .07, .17, o.sock, 0, -.76, 0)); if (o.sandal) g.add(at(cincin(.16, .035, o.sandal, .012), 0, -.8, .16, 1.1)); });
  const TO = new T.Group(); TO.position.y = .95; badan.add(TO); const b = o.belly || 1;
  if (!o.noTorso) TO.add(L([[0, -.1], [.4 * b, -.1], [.475 * b, -.03], [.485 * b, .22], [.46 * (b * .5 + .5), .6], [.4, .88], [.22, 1.02], [0, 1.04]], o.topM || o.top, 1.06, .68));
  TO.add(L([[0, .85], [.19, .86], [.17, 1.0], [.19, 1.14], [0, 1.16]], sk, 1, 1));
  // lengan dua ruas
  const A = {}; const am = o.armM || o.topM || o.top, pendek = o.sleeve === 'short';
  [['L', -1], ['R', 1]].forEach(([n, s]) => {
    const bahu = new T.Group(), siku = new T.Group(), tg = tanganBentuk(sk), sh = o.bahu || .43; bahu.position.set(s * sh, .8, 0); siku.position.y = -L1; tg.position.y = -L2; bahu.add(siku); siku.add(tg); TO.add(bahu);
    if (pendek) { bahu.add(L([[0, .1], [.125, .06], [.135, -.2], [.125, -.42], [.1, -.52], [0, -.57]], sk)); bahu.add(L([[0, .17], [.13, .13], [.2, 0], [.225, -.22], [.215, -.33], [.16, -.34], [0, -.33]], am)); siku.add(L([[0, .12], [.1, .09], [.125, 0], [.115, -.2], [.095, -.36], [0, -.4]], sk)); }
    else { bahu.add(L([[0, .17], [.12, .13], [.185, 0], [.18, -.25], [.165, -.45], [.11, -.57], [0, -.6]], am)); siku.add(L([[0, .16], [.11, .12], [.165, 0], [.165, -.2], [.16, -.3], [0, -.31]], am)); siku.add(L([[0, -.22], [.17, -.24], [.178, -.29], [.16, -.345], [0, -.345]], o.cuff || am, 1, 1, .016)); }
    A[n] = { s, bahu, siku, tg, asal: bahu.position }; tg.userData.buka.children.forEach(m => { if (/^jempol/.test(m.name)) m.visible = m.name === 'jempol' + (-s); });
  });
  const H = new T.Group(); H.position.y = 1.0; TO.add(H); const hr = o.head || [.69, .6, .6, 2.5, .02], hd = new T.Group(); hd.position.y = .62; H.add(hd); hd.add(E(hr[0], hr[1], hr[2], sk, 0, 0, 0, hr[3], undefined, hr[4]));
  if (o.ears !== false) [-1, 1].forEach(s => { const k = o.ear || 1, e = E(.13 * k, .185 * k, .09, sk, s * (hr[0] + .05 * k), -.08, -.02, 2, .02); e.rotation.z = -s * .18; const i = E(.065 * k, .1 * k, .03, o.earIn || '#d98257', s * (hr[0] + .065 * k), -.08, .065, 2, 0); i.rotation.z = -s * .18; hd.add(e, i); });
  const F = wajah({ lid: o.skin, blush: 1, noseD: 1, ...o.face }, hr[0] * 1.72, hr[1] * 1.8, hr[0], hr[1], hr[2], hr[3], hr[4]); hd.add(F);
  r.p = { LL, LR, TO, H, F, badan, hd, A }; r.top = new T.Object3D(); r.top.position.y = 1.72; H.add(r.top); r.mata = new T.Object3D(); r.mata.position.set(0, .6, .6); H.add(r.mata);
  r.manusia = true; r.skala = o.skala || 1; r.scale.setScalar(r.skala); r.tinggi = 3.2 * r.skala; r.rok = !!o.rok;
  r.wajah = e => { F.set(e); return r; };
  /* arahkan tangan ke titik p (ruang dada; x ke kiri layar negatif, y 0 = pinggang, z ke depan). kutub = arah siku */
  r.tangan = (n, p, bentuk = 'kepal', kutub) => {
    const a = A[n]; v1.set(p[0], p[1], p[2]).sub(a.asal); const d = jepit(v1.length(), .16, L1 + L2 - .004); v1.normalize(); v2.set(...(kutub || [a.s * .9, -.7, -.35])); v2.addScaledVector(v1, -v2.dot(v1)); if (v2.lengthSq() < 1e-4) v2.set(a.s, 0, 0); v2.normalize();
    const ca = jepit((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca); v3.copy(v1).multiplyScalar(ca).addScaledVector(v2, sa); v4.copy(v1).multiplyScalar(d).addScaledVector(v3, -L1).normalize();
    q1.setFromUnitVectors(BAWAH, v3.normalize()); a.bahu.quaternion.copy(q1); q2.setFromUnitVectors(BAWAH, v4); a.siku.quaternion.copy(q1.invert().multiply(q2)); a.tg.userData.bentuk(bentuk); a.tg.rotation.set(0, 0, 0); return r;
  };
  if (o.extra) o.extra(r.p, r);
  return r;
}
const sungkup = (c, rx = .735, ry = .6, rz = .62, y = .13, z = -.12) => E(rx, ry, rz, c, 0, y, z, 2.5, .02);
/* belahan rambut rapi: dua gumpalan pipih menempel di dahi, m = letak belahan */
const belah = (H, h, m = 0, y = .44, k = 1) => [-1, 1].forEach(s => { const w = (.62 - s * m) * .62 * k, e = E(w, .19, .2, h, m + s * w * .82, y + .02, .4, 2.1, .016); e.rotation.set(-.35, s * .5, -s * .42); H.add(e); });
const kancing = (T0, c, xs, z = .33) => xs.forEach(([x, y]) => T0.add(E(.032, .032, .02, c, x, y, z, 2, .008)));
const bunga = (dasar, kelopak, pusat, rx = 3, ry = 1.6, r = 14) => tex(512, 512, x => { x.fillStyle = dasar; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = (i + .25 + (j % 2) * .5) * 128, Y = (j + .5) * 128; x.fillStyle = kelopak; for (let a = 0; a < 5; a++) { x.beginPath(); x.ellipse(X + cos(a * 1.257 - PI / 2) * r * 1.5 * .72, Y + sin(a * 1.257 - PI / 2) * r * 1.5, r * .8, r * 1.1, 0, 0, 7); x.fill(); } x.fillStyle = pusat; x.beginPath(); x.ellipse(X, Y, r * .5, r * .68, 0, 0, 7); x.fill(); } }, rx, ry);
const batik = (dasar, a, b) => tex(256, 256, x => { x.fillStyle = dasar; x.fillRect(0, 0, 256, 256); x.strokeStyle = a; x.lineWidth = 7; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const X = i * 128 + 64, Y = j * 128 + 64; x.save(); x.translate(X, Y); x.rotate(PI / 4); x.strokeRect(-42, -42, 84, 84); x.restore(); x.fillStyle = b; for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(X + cos(k * PI / 2) * 24, Y + sin(k * PI / 2) * 24, 13, 13, 0, 0, 7); x.fill(); } x.fillStyle = a; x.beginPath(); x.arc(X, Y, 9, 0, 7); x.fill(); } }, 5, 2.4);
const kotak = (dasar, gelap, garis) => tex(512, 512, x => { x.fillStyle = dasar; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { x.fillStyle = gelap; x.fillRect(i * 128, 0, 60, 512); x.fillRect(0, i * 128, 512, 60); x.fillStyle = garis; x.fillRect(i * 128 + 90, 0, 9, 512); x.fillRect(0, i * 128 + 90, 512, 9); } }, 3, 1.2);
const daster = (T0, m, kerah, panjang = -.48) => T0.add(L([[0, panjang], [.62, panjang], [.665, panjang + .06], [.6, -.1], [.52, .3], [.49, .6], [.42, .88], [.22, 1.02], [0, 1.04]], m, 1.02, .76), L([[.2, .98], [.27, .96], [.29, 1.02], [.24, 1.08], [.18, 1.06]], kerah, 1.05, .85, .014));
const celemek = (T0, c, dalam, z = .46) => { const a = mesh(wrapG(.56, .5, .56, .9, .4, 2.2, .03), c, .012); a.position.y = .5; const b = mesh(wrapG(.92, .62, .7, 1.3, .54, 2.2, .02), c, .014); b.position.y = -.08; b.rotation.x = -.13; T0.add(a, b); const s = mesh(wrapG(.38, .22, .7, 1.3, .54, 2.2, .045), dalam, .01); s.position.y = -.08; s.rotation.x = -.13; T0.add(s); T0.add(at(cincin(.5, .03, dalam, .01), 0, .22, 0, PI / 2)); };

/* ---------- lima pemeran utama ---------- */
export function Dodo() {
  return manusia({ skin: '#f8b27e', top: '#e59a22', cuff: '#d99119', leg: '#355f96', shoe: '#4a4452', sol: '#efe9e2', face: { browC: '#2b2230', bw: 10, eyeY: 262, mouthY: 408, gap: 98 }, extra: p => {
    const h = '#382e3e', H = p.hd, T0 = p.TO;
    H.add(sungkup(h, .755, .64, .65, .15, -.14));
    // poni menyapu ke samping dengan belahan di kanan
    helai(H, h, [[-.6, .4, .3, PI - .22, .46, .2, .22, -.12, .5], [-.4, .5, .5, PI - .5, .5, .2, .2, -.24, .45], [-.16, .56, .56, PI - .72, .52, .2, .16, -.26, .42], [.1, .6, .56, PI - .95, .5, .19, .1, -.24, .42], [.42, .5, .5, PI + .55, .46, .2, -.2, -.22, .45], [.62, .4, .3, PI + .22, .44, .19, -.2, -.12, .5]]);
    // jurai samping dan puncak yang bergelombang
    helai(H, h, [[-.7, .3, .04, PI / 2 + .55, .3, .19, .45], [-.72, .06, -.05, PI / 2 + .85, .3, .18, .45], [-.62, .5, 0, PI / 2 + .1, .34, .2, .35], [.7, .3, .04, -PI / 2 - .55, .3, .19, -.45], [.72, .06, -.05, -PI / 2 - .85, .3, .18, -.45], [.62, .5, 0, -PI / 2 - .1, .34, .2, -.35], [-.4, .64, .06, PI / 2 - .5, .36, .22, .3], [.36, .66, .06, -PI / 2 + .5, .36, .22, -.3], [-.4, .4, -.5, PI - .2, .4, .22, .1], [.4, .4, -.5, PI + .2, .4, .22, -.1], [0, .4, -.55, PI, .42, .24, 0]]);
    helai(H, h, [[.05, .73, .1, .25, .5, .06, -.7, 0, .9]], .014);
    const y = '#d8921c', hood = cincin(.33, .125, y, .022, 40); hood.scale.set(1.12, .95, 1); hood.rotation.x = PI / 2 + .22; hood.position.set(0, .98, -.04); T0.add(hood, E(.4, .3, .2, y, 0, .86, -.3, 2.3));
    [-.15, .15].forEach(x => { const s = kapsul(.024, .32, '#fff6e6', .012); s.position.set(x, .68, .335); s.rotation.x = -.12; const t = kapsul(.032, .05, '#2b2230', .01); t.position.set(x, .5, .36); T0.add(s, t); });
    const pk = mesh(wrapG(.6, .3, .515, .6, .335, 2.2, .012), y, .012); pk.position.y = .2; T0.add(pk); T0.add(L([[0, -.12], [.475, -.12], [.5, -.05], [.48, .03], [0, .03]], y, 1.06, .69, .016));
  } });
}
export function Tata() {
  return manusia({ skin: '#fbc49c', top: '#e2cda4', cuff: '#e0c898', leg: '#2f2b38', shoe: '#7a4b3a', ears: false, head: [.62, .58, .6, 2.3, .03], face: { glasses: 1, kaca: '#4a3530', kacaT: 9, bo: 1.1, eyeY: 262, mouthY: 402, gap: 100, browC: '#3a2530', bw: 8, lentik: 1 }, extra: p => {
    const h = '#1c8f8b', d = '#157a77', H = p.hd, T0 = p.TO; H.add(E(.8, .82, .66, h, 0, .06, -.2, 2.15));
    const rg = cincin(.585, .075, h, .018, 48); rg.scale.set(1, 1.02, 1); rg.position.set(0, .01, .27); H.add(rg); const lp = cincin(.66, .04, d, .012, 48); lp.scale.set(1, 1.02, 1); lp.position.set(0, .03, .16); H.add(lp);
    const a = cincin(.36, .16, h, .022, 40); a.rotation.x = PI / 2 + .12; a.scale.set(1.1, .86, 1); a.position.set(0, .96, 0); const b = cincin(.4, .13, d, .022, 40); b.rotation.set(PI / 2 + .2, .12, 0); b.scale.set(1.08, .84, 1); b.position.set(0, .8, .03); T0.add(b, a);
    const s = mesh(wrapG(.34, .78, .5, .75, .335, 2.2, .014), '#fffdf8', .01); s.position.y = .34; T0.add(s); T0.add(L([[0, -.12], [.49, -.12], [.51, -.05], [.49, .0], [0, .0]], '#e0c898', 1.06, .69, .016)); kancing(T0, '#8a6a4a', [[-.25, .42], [-.25, .2]], .315);
  } });
}
export function Tagih() {
  const fl = K('#ffffff', { map: bunga('#8450a8', '#d592cf', '#8450a8', 2, 1.8, 20) });
  const r = manusia({ skin: '#f7b183', noTorso: 1, topM: fl, armM: '#8450a8', leg: '#f7b183', shoe: '#d9487d', sleeve: 'short', rok: 1, bahu: .46, ear: 1.15, head: [.7, .62, .6, 2.35, .02], face: { bw: 12, browC: '#3a2230', bo: .6, eyeY: 262, mouthY: 402, gap: 100, kerut: 1, es: .78 }, extra: p => {
    const h = '#40323f', H = p.hd, pk = '#ea86a8', T0 = p.TO; daster(T0, fl, '#dc9fd6');
    [-1, 1].forEach(s => { const k = E(.17, .14, .05, '#dc9fd6', s * .16, .92, .3, 2, .014); k.rotation.set(-.5, s * .25, s * .5); T0.add(k); }); // kerah bundar
    // rambut: gumpalan bergelombang dengan sanggul depan, rol pink menghadap depan
    H.add(sungkup(h, .77, .6, .63, .16, -.14)); H.add(E(.3, .34, .3, h, 0, .72, .2, 2, .02)); H.add(E(.2, .18, .2, h, -.16, .5, .46, 2, .016), E(.2, .18, .2, h, .16, .5, .46, 2, .016));
    const gump = [[-.36, .68, .16, .27], [.38, .68, .16, .27], [-.64, .5, .1, .26], [.66, .5, .1, .26], [-.78, .2, .04, .25], [.8, .2, .04, .25], [-.76, -.14, -.08, .23], [.78, -.14, -.08, .23], [-.62, -.4, -.12, .22], [.64, -.4, -.12, .22], [-.3, .74, -.24, .3], [.3, .74, -.24, .3], [0, .4, -.6, .4]];
    gump.forEach(([x, y, z, k]) => H.add(E(k, k * .95, k, h, x, y, z, 2, .018)));
    const rol = (x, y, z, ry, rx = 0, k = 1) => { const g = new T.Group(); g.add(at(mesh(latG([[.075, -.1], [.13, -.1], [.15, -.06], [.15, .06], [.13, .1], [.075, .1]], 1, 1, 22), pk, .014), 0, 0, 0, PI / 2), at(mesh(new T.CylinderGeometry(.085, .085, .12, 18), '#b8446f', 0), 0, 0, 0, PI / 2), at(mesh(new T.CircleGeometry(.055, 14), '#5a1f3a', 0), 0, 0, .075)); g.position.set(x, y, z); g.rotation.set(rx, ry, 0); g.scale.setScalar(k); H.add(g); };
    rol(-.42, .74, .42, -.2, -.3, 1.05); rol(.45, .74, .42, .2, -.3, 1.05); rol(-.72, .52, .34, -.4, -.1); rol(.74, .52, .34, .4, -.1); rol(-.87, .2, .27, -.5, 0, .95); rol(.89, .2, .27, .5, 0, .95);
    [-1, 1].forEach(s => H.add(E(.045, .045, .03, '#ffd34d', s * .8, -.3, .07, 2, .012)));
  } });
  const bk = G(E(.2, .27, .05, '#fff1cf', 0, 0, 0, 8, .014), E(.21, .05, .06, '#8a3f3a', 0, .25, 0, 6, .012)); r.bawaan = bk; r.p.TO.add(bk); r.posBawaan = [.36, .34, .47]; bk.position.set(.34, .4, .56); bk.rotation.set(-.2, -.2, -.08); r.sisiBawaan = 'R'; return r;
}
export function Irit() {
  const m = K('#ffffff', { map: kotak('#8a5530', 'rgba(70,38,18,.4)', '#d9a866') });
  return manusia({ skin: '#efa873', top: '#ece6dd', leg: '#efa873', shoe: '#3c6e9e', sleeve: 'short', belly: 1.2, ear: 1.25, bahu: .47, rok: 1, head: [.7, .62, .6, 3, 0], face: { bw: 15, bo: 1.7, eyeY: 235, mouthY: 438, gap: 100, browC: '#3a3640', noseD: 0, es: .72, kerut: 1 }, extra: p => {
    const h = '#4b4954', g = '#a9a7b0', H = p.hd, T0 = p.TO;
    T0.add(L([[0, -.76], [.5, -.76], [.55, -.7], [.57, -.3], [.6, 0], [.56, .1], [0, .12]], m, 1.02, .76), L([[0, 0], [.6, 0], [.62, .06], [.58, .13], [0, .13]], '#6e4224', 1.02, .77, .016)); const f = mesh(lock(.62, .12, 0, .35), '#7a4a2a', .014); f.rotation.z = PI; f.position.set(.04, .06, .46); T0.add(f);
    const pt = E(.1, .1, .02, '#f2a96c', .3, .72, .3, 3, .012); pt.rotation.set(-.2, .4, .2); T0.add(pt);
    H.add(E(.74, .5, .62, h, 0, .3, -.12, 2.6), E(.755, .4, .42, g, 0, .08, -.2, 2.5)); helai(H, h, [[-.3, .6, .32, PI / 2 + .35, .42, .17, .1, .1], [0, .64, .34, PI / 2 + .15, .42, .18, 0, .1], [.34, .62, .3, -PI / 2 - .1, .4, .17, -.1, .1], [.42, .72, .12, -.65, .36, .09, .35], [.36, .76, .12, -.2, .3, .07, .4]]);
    H.add(E(.115, .1, .1, '#e39a63', 0, -.08, .62, 2.1, .014)); [-1, 1].forEach(s => { const a = mesh(lock(.46, .135, -s * .18, .75), '#2d2a33', .016); a.rotation.set(0, -s * .35, -s * (PI / 2 + .18)); a.position.set(s * .03, -.25, .62); H.add(a); });
  } });
}
export function PakRT() {
  const r = new T.Group(), o = '#fb963c', d = '#d9702a', c = '#fff0d6', b = new T.Group(); r.add(b);
  const garis = (x, X, Y, l, w, a) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = d; x.beginPath(); x.moveTo(0, -w); x.quadraticCurveTo(l * .7, -w * .6, l, 0); x.quadraticCurveTo(l * .7, w * .6, 0, w); x.fill(); x.restore(); };
  const dua = (x, daftar) => [0, 1].forEach(m => { x.save(); if (m) { x.translate(512, 0); x.scale(-1, 1); } daftar.forEach(s => garis(x, ...s)); x.restore(); });
  const bs = [.74, .74, .58, 2.2, .2]; b.add(E(bs[0], bs[1], bs[2], o, 0, .72, 0, bs[3], undefined, bs[4]));
  const bt = tex(512, 512, x => { x.fillStyle = c; x.beginPath(); x.moveTo(150, 40); x.bezierCurveTo(120, 170, 150, 330, 256, 430); x.bezierCurveTo(362, 330, 392, 170, 362, 40); x.closePath(); x.fill(); dua(x, [[20, 150, 95, 17, .15], [8, 250, 115, 19, .05], [20, 350, 105, 19, -.1]]); });
  const bahanTempel = t => { const m = new T.MeshToonMaterial({ map: t, gradientMap: K('#ffffff').gradientMap, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }); return m; };
  const bm = new T.Mesh(wrapG(1.24, 1.24, ...bs.slice(0, 4), .004, bs[4]), bahanTempel(bt)); bm.position.y = .72; bm.receiveShadow = true; b.add(bm);
  const kaki = [-1, 1].map(s => { const l = L([[0, .62], [.13, .55], [.16, .3], [.15, .1], [0, .05]], o), g = new T.Group(); l.position.set(s * .24, 0, .42); g.add(l, E(.17, .115, .21, c, s * .24, .1, .5, 2.4)); b.add(g, E(.24, .13, .3, o, s * .58, .12, .2, 2.3), E(.17, .1, .12, c, s * .6, .1, .42, 2.3));[.32, .46].forEach(y => g.add(E(.08, .022, .02, d, s * .31, y, .575, 2, 0))); return g; });
  const tail = new T.Group(); tail.position.set(.55, .2, -.12); const cu = new T.CatmullRomCurve3([[0, 0, 0], [.35, -.03, .02], [.62, .0, .2], [.66, .02, .5], [.42, .03, .66]].map(a => new T.Vector3(...a))), tt = tex(256, 32, x => { x.fillStyle = o; x.fillRect(0, 0, 256, 32); x.fillStyle = d; for (let i = 0; i < 5; i++) x.fillRect(24 + i * 50, 0, 20, 32); }); tail.add(mesh(new T.TubeGeometry(cu, 36, .14, 14), K('#ffffff', { map: tt })), E(.14, .14, .14, d, .42, .03, .66, 2)); b.add(tail);
  const H = new T.Group(); H.position.y = 1.22; b.add(H); const hs = [.8, .62, .62, 2.3, .06], hd = new T.Group(); hd.position.y = .56; H.add(hd); hd.add(E(hs[0], hs[1], hs[2], o, 0, 0, 0, hs[3], undefined, hs[4]));
  [-1, 1].forEach(s => { const g = new T.Group(); g.add(mesh(latG([[0, -.1], [.27, -.05], [.25, .12], [.13, .38], [.05, .48], [0, .5]], 1, .55), o)); const i = mesh(latG([[0, 0], [.16, .03], [.14, .13], [.07, .29], [0, .36]], 1, .3), '#ffa9a0', 0); i.position.z = .1; g.add(i); g.position.set(s * .48, .44, .02); g.rotation.z = -s * .26; hd.add(g); });
  const pre = x => {
    x.fillStyle = c; x.beginPath(); x.moveTo(256, 255); x.bezierCurveTo(300, 265, 315, 305, 372, 325); x.bezierCurveTo(420, 360, 400, 470, 330, 495); x.lineTo(182, 495); x.bezierCurveTo(112, 470, 92, 360, 140, 325); x.bezierCurveTo(197, 305, 212, 265, 256, 255); x.fill();
    x.fillStyle = d; [[256, 20, 20, 105], [196, 28, 16, 88], [316, 28, 16, 88]].forEach(s => { x.beginPath(); x.moveTo(s[0] - s[2], s[1]); x.lineTo(s[0] + s[2], s[1]); x.quadraticCurveTo(s[0] + s[2] * .6, s[1] + s[3] * .7, s[0], s[1] + s[3]); x.quadraticCurveTo(s[0] - s[2] * .6, s[1] + s[3] * .7, s[0] - s[2], s[1]); x.fill(); });
    dua(x, [[2, 250, 76, 13, .12], [2, 315, 84, 13, .02], [8, 380, 70, 12, -.12]]); x.fillStyle = '#f0887c'; x.strokeStyle = '#23150f'; x.lineWidth = 6; x.beginPath(); x.moveTo(234, 322); x.quadraticCurveTo(256, 312, 278, 322); x.quadraticCurveTo(272, 344, 256, 350); x.quadraticCurveTo(240, 344, 234, 322); x.fill(); x.stroke();
  };
  const F = wajah({ lid: o, eyeY: 252, gap: 112, mouthY: 398, browC: '#4a2410', bw: 8, noseD: 0, pre, es: .86, kucing: 1 }, 1.36, 1.12, ...hs); hd.add(F);
  [-1, 1].forEach(s => [0, 1].forEach(k => { const w = new T.Mesh(new T.CapsuleGeometry(.008, .36, 4, 6), new T.MeshBasicMaterial({ color: TINTA })); w.rotation.z = PI / 2 + s * (k ? .14 : -.08); w.position.set(s * .82, -.2 + k * .1, .3); hd.add(w); }));
  r.p = { H, F, tail, badan: b, hd, kaki }; r.top = new T.Object3D(); r.top.position.y = 1.5; H.add(r.top); r.mata = new T.Object3D(); r.mata.position.set(0, .55, .6); H.add(r.mata); r.kucing = true; r.skala = .72; r.scale.setScalar(.72); r.tinggi = 2.4 * .72;
  r.wajah = e => { F.set({ L: .55, R: .55, ps: 1.15, m: 'cat', brow: .05, by: -.1, ...e }); return r; }; return r;
}

/* ---------- tujuh figuran ---------- */
export function MbahKapan() {
  const kb = K('#ffffff', { map: bunga('#458c60', '#93cfa3', '#f5e3a0', 3, 1.9, 15) }), jr = K('#ffffff', { map: batik('#6b4426', '#e2b878', '#3e2413') });
  return manusia({ skin: '#f3b98d', noTorso: 1, armM: '#458c60', leg: '#f3b98d', shoe: '#7a4b3a', rok: 1, skala: .9, bahu: .4, cuff: '#f5e3a0', head: [.66, .58, .58, 2.3, .02], face: { bw: 8, browC: '#b9b4bb', bo: .9, eyeY: 262, mouthY: 402, gap: 98, kerut: 2, es: .72, glasses: 1, kaca: '#c9973a', kacaT: 8, kacaR: 70, kacaY: 14 }, extra: p => {
    const T0 = p.TO, H = p.hd, h = '#e9e6ee'; T0.add(L([[0, -.78], [.4, -.78], [.44, -.7], [.5, -.3], [.5, .06], [0, .08]], jr, 1.02, .78), L([[0, -.14], [.5, -.14], [.53, -.08], [.5, .25], [.45, .6], [.4, .86], [.22, 1.02], [0, 1.04]], kb, 1.04, .74), L([[0, -.17], [.52, -.17], [.55, -.12], [.52, -.07], [0, -.07]], '#f5e3a0', 1.04, .75, .014));
    const v = mesh(wrapG(.3, .6, .48, .75, .36, 2.2, .014), '#f3b98d', .01); v.position.y = .62; v.scale.set(.6, .6, 1); T0.add(v); T0.add(E(.05, .06, .03, '#ffd34d', 0, .42, .36, 2, .01));
    // selendang di bahu
    const sl = cincin(.42, .075, '#e8604c', .016, 36); sl.scale.set(1.02, .8, 1); sl.rotation.set(PI / 2 + .25, .5, 0); sl.position.set(0, .72, 0); T0.add(sl);
    H.add(sungkup(h, .71, .58, .6, .13, -.12), E(.28, .25, .25, h, 0, .72, -.28, 2, .018), at(cincin(.2, .03, '#c9c4d2', .008), 0, .66, -.24, PI / 2 + .3)); H.add(at(kapsul(.03, .5, '#8a5228', .01), .1, .8, -.3, 0, 0, 1.1), E(.06, .06, .06, '#e8463c', .36, .92, -.3, 2, .01));
    belah(H, h, 0, .4, .94); helai(H, h, [[-.64, .16, .2, PI - .1, .34, .13, .1], [.64, .16, .2, PI + .1, .34, .13, -.1]]);
  } });
}
export function Pipit() {
  return manusia({ skin: '#fcbc8e', top: '#f7bd2e', cuff: '#ff8f5c', leg: '#fcbc8e', shoe: '#e8463c', sol: '#fff', sock: '#fff', sleeve: 'short', skala: .72, bahu: .38, belly: .92, rok: 1, head: [.76, .68, .66, 2.4, .02], face: { bw: 8, browC: '#4a2b1a', bo: 2, eyeY: 266, mouthY: 398, gap: 106, es: .98, lentik: 1, iris: '#6b3f22' }, extra: p => {
    const T0 = p.TO, H = p.hd, h = '#5a3420'; T0.add(L([[0, -.34], [.6, -.34], [.63, -.28], [.48, .06], [.44, .16], [0, .17]], '#f0609a', 1.04, .8), L([[0, -.36], [.61, -.36], [.65, -.31], [.61, -.25], [0, -.25]], '#fff', 1.04, .8, .012));
    const st = mesh(wrapG(.34, .34, .46, .6, .32, 2.2, .014), '#ff6b4a', .01); st.scale.set(.8, .8, 1); st.position.y = .55; T0.add(st); T0.add(E(.07, .07, .02, '#fff', 0, .56, .34, 2, 0));
    H.add(sungkup(h, .8, .66, .68, .15, -.13)); helai(H, h, [[-.5, .46, .46, PI - .15, .4, .2, .15, -.2, .42], [-.24, .56, .56, PI - .1, .38, .2, .05, -.24, .42], [.04, .6, .58, PI, .36, .2, 0, -.24, .42], [.3, .55, .55, PI + .1, .38, .2, -.05, -.24, .42], [.54, .44, .44, PI + .2, .4, .19, -.15, -.2, .42]]);
    [-1, 1].forEach(s => { H.add(E(.12, .12, .12, '#ff4d6d', s * .78, .42, -.1, 2, .014)); const k = mesh(lock(.72, .24, s * -.25, .85), h, .018); k.position.set(s * .84, .4, -.12); k.rotation.z = -s * 2.35; H.add(k); });
  } });
}
export function BuSigap() {
  const m = K('#ffffff', { map: batik('#e8813a', '#ffd9a0', '#b8501f') });
  return manusia({ skin: '#f7b487', noTorso: 1, topM: m, armM: '#e8813a', leg: '#f7b487', shoe: '#3fa79d', sleeve: 'short', rok: 1, bahu: .45, head: [.67, .6, .6, 2.35, .02], face: { bw: 11, browC: '#3a2018', bo: .2, eyeY: 260, mouthY: 402, gap: 100, lentik: 1 }, extra: p => {
    const T0 = p.TO, H = p.hd, h = '#4a2a1e'; daster(T0, m, '#ffd9a0', -.52); celemek(T0, '#efe4cf', '#3fa79d');
    H.add(sungkup(h, .73, .6, .62, .14, -.13), E(.33, .3, .3, h, 0, .5, -.6, 2, .018), E(.24, .2, .22, h, .05, .82, -.2, 2, .018)); belah(H, h, 0); helai(H, h, [[-.66, .16, .22, PI - .05, .4, .12, .2], [.66, .16, .22, PI + .05, .4, .12, -.2]]);
    const bd = cincin(.7, .05, '#3fa79d', .012, 40); bd.scale.set(1.02, .9, 1); bd.rotation.x = -.5; bd.position.set(0, .3, -.05); H.add(bd); [-1, 1].forEach(s => H.add(E(.05, .06, .03, '#fff', s * .74, -.3, .06, 2, .012)));
  } });
}
export function BangOjol() {
  const r = manusia({ skin: '#dd9f6c', top: '#1f9d4d', cuff: '#15803b', leg: '#2e3440', shoe: '#23262e', sol: '#e8e4dc', face: { bw: 13, browC: '#241a18', bo: 1.3, eyeY: 256, mouthY: 392, gap: 98, masker: 1 }, extra: p => {
    const T0 = p.TO, H = p.hd, h = '#2a2024';
    const z = kapsul(.02, .8, '#d7f5e1', .01); z.position.set(0, .42, .345); z.scale.z = .6; T0.add(z); const st = L([[0, .32], [.498, .32], [.504, .37], [.496, .42], [0, .42]], '#e6ff7a', 1.06, .7, .01); T0.add(st); T0.add(L([[0, -.12], [.475, -.12], [.5, -.05], [.48, .03], [0, .03]], '#15803b', 1.06, .69, .016)); const kr = cincin(.27, .09, '#15803b', .018, 32); kr.scale.set(1.1, .9, 1); kr.rotation.x = PI / 2 + .15; kr.position.y = .99; T0.add(kr);
    H.add(sungkup(h, .725, .56, .61, .17, -.13)); helai(H, h, [[-.44, .5, .46, PI / 2 + .6, .3, .16, -.2, -.1, .5], [-.2, .58, .5, PI / 2 - .2, .34, .17, .2, -.1, .5], [.1, .6, .5, .5, .3, .17, -.2, -.1, .5], [.36, .56, .46, -PI / 2 + .3, .34, .16, .2, -.1, .5]]);
  } });
  r.bawaan = Helm(); r.p.TO.add(r.bawaan); r.bawaan.position.set(.72, .02, .22); r.bawaan.scale.setScalar(.62); r.bawaan.rotation.set(.2, .5, 0); r.posBawaan = [.62, .3, .3]; r.sisiBawaan = 'R'; return r;
}
export const Helm = () => G(mesh(latG([[0, .52], [.3, .46], [.5, .25], [.56, 0], [.55, -.22], [.46, -.24], [.44, 0]], 1, 1.05), '#1f9d4d', .02), E(.42, .2, .16, '#26303f', 0, .02, .46, 3, .014), E(.5, .04, .24, '#15803b', 0, .22, .4, 2.6, .012), at(mesh(new T.TorusGeometry(.565, .03, 8, 32), '#e6ff7a', .008), 0, -.05, 0, PI / 2));
export function PakHansip() {
  const r = manusia({ skin: '#e0a674', top: '#4c6b3c', cuff: '#3b5530', leg: '#3b5530', shoe: '#1f1c20', sleeve: 'short', belly: 1.14, bahu: .46, face: { bw: 14, browC: '#2a2226', bo: .5, eyeY: 256, mouthY: 412, gap: 98, kumis: 1, kerut: 1, es: .78 }, extra: p => {
    const T0 = p.TO, H = p.hd; T0.add(L([[0, -.06], [.555, -.06], [.57, .0], [.555, .07], [0, .07]], '#1f1c20', 1.05, .69, .014), E(.09, .075, .03, '#ffd34d', 0, .0, .4, 6, .012)); [-1, 1].forEach(s => { T0.add(at(B(.2, .19, .04, '#3b5530', 0, 0, 0, .03), s * .24, .52, .36, -.08, s * .5)); const ep = E(.15, .03, .09, '#ffd34d', s * .38, .93, .02, 4, .012); ep.rotation.z = -s * .4; T0.add(ep); T0.add(E(.13, .06, .04, '#5d7f4a', s * .13, .93, .27, 2.4, .012)); }); kancing(T0, '#ffd34d', [[0, .68], [0, .46], [0, .24]], .355); T0.add(E(.06, .075, .02, '#ffd34d', -.23, .72, .325, 2, .01));
    // pet
    H.add(sungkup('#2a2226', .71, .42, .6, .1, -.13)); H.add(L([[0, .74], [.5, .74], [.76, .62], [.78, .52], [.68, .44], [.0, .42]], '#4c6b3c', 1, .95), L([[0, .32], [.7, .32], [.72, .4], [.7, .48], [0, .48]], '#1f1c20', 1, .93, .016)); const lid = E(.5, .045, .3, '#1f1c20', 0, .34, .6, 2.4, .014); lid.rotation.x = .28; H.add(lid, E(.09, .11, .03, '#ffd34d', 0, .57, .72, 2, .012));
  } });
  r.bawaan = Senter(); r.p.TO.add(r.bawaan); r.bawaan.position.set(.55, .3, .5); r.bawaan.rotation.set(.25, -.25, 0); r.posBawaan = [.55, .28, .3]; r.sisiBawaan = 'R'; return r;
}
export const Senter = () => G(at(mesh(new T.CylinderGeometry(.075, .075, .42, 16), '#33363f', .014), 0, 0, 0, PI / 2), at(mesh(new T.CylinderGeometry(.15, .085, .16, 18), '#ffc43d', .014), 0, 0, .27, PI / 2), at(mesh(new T.CircleGeometry(.125, 18), new T.MeshBasicMaterial({ color: '#fff7cf' }), 0), 0, 0, .352), E(.03, .02, .04, '#e8463c', 0, .085, .05, 2, .008));
export function MbakLaundry() {
  const r = manusia({ skin: '#f9b88a', top: '#f5839d', cuff: '#f0708e', leg: '#f9b88a', shoe: '#fff', sol: '#ff8fa8', sleeve: 'short', rok: 1, head: [.67, .6, .6, 2.35, .02], bahu: .42, face: { bw: 9, browC: '#3a2018', bo: 1.6, eyeY: 262, mouthY: 402, gap: 100, lentik: 1 }, extra: p => {
    const T0 = p.TO, H = p.hd, h = '#3e2a2c'; T0.add(L([[0, -.6], [.56, -.6], [.6, -.53], [.52, .02], [.47, .14], [0, .15]], '#4d5b86', 1.03, .78)); celemek(T0, '#4aa3e0', '#fff');
    H.add(sungkup(h, .73, .6, .62, .14, -.13)); belah(H, h, .16); helai(H, h, [[-.66, .1, .26, PI - .05, .42, .11, .2], [.66, .1, .26, PI + .05, .42, .11, -.2]]);
    H.add(E(.13, .13, .12, '#ffd34d', .3, .74, -.42, 2, .014)); const k = mesh(lock(1.05, .28, -.35, .8), h, .02); k.position.set(.36, .72, -.5); k.rotation.set(-.5, 0, -2.5); H.add(k);
  } });
  const kr = Keranjang(); r.bawaan = kr; r.p.TO.add(kr); kr.position.set(0, .1, .62); kr.scale.setScalar(.82); r.posBawaan = [.5, .16, .5]; r.posBawaanL = [-.5, .16, .5]; r.sisiBawaan = 'LR'; return r;
}
export const Keranjang = () => { const g = G(mesh(latG([[0, -.24], [.4, -.24], [.44, -.2], [.55, .16], [.58, .2], [.52, .2], [.5, .1]], 1.1, .8, 28), '#fff3d8', .018), L([[.5, .13], [.58, .13], [.61, .18], [.57, .23], [.5, .22]], '#e8b85a', 1.1, .8, .014)); [['#e8604c', -.25, .2, .05], ['#4aa3e0', .12, .24, -.05], ['#ffd34d', .32, .18, .12], ['#fff', -.05, .26, .16]].forEach(([c, x, y, z]) => g.add(E(.24, .13, .2, c, x, y, z, 2.2, .014))); return g; };
export function KohKonter() {
  return manusia({ skin: '#fbc294', top: '#d8433a', cuff: '#fff', leg: '#3a3f52', shoe: '#2a2830', sleeve: 'short', belly: 1.12, bahu: .46, head: [.68, .61, .6, 2.6, .01], face: { bw: 10, browC: '#241c22', bo: .8, eyeY: 256, mouthY: 404, gap: 100, glasses: 1, kaca: '#1d1a20', kacaT: 12, kacaR: 78, es: .72 }, extra: p => {
    const T0 = p.TO, H = p.hd, h = '#241c22'; [-1, 1].forEach(s => { const k = E(.17, .07, .06, '#fff', s * .14, .96, .24, 2.4, .012); k.rotation.set(-.4, 0, -s * .5); T0.add(k); }); kancing(T0, '#fff', [[0, .8], [0, .66]], .335); T0.add(L([[0, -.12], [.53, -.12], [.555, -.05], [.53, .03], [0, .03]], '#b83229', 1.05, .69, .014));
    T0.add(E(.13, .15, .025, '#b83229', .22, .5, .345, 6, .012), B(.16, .2, .04, '#2f3b4c', .22, .6, .37, .02), B(.12, .06, .045, '#a8e6b0', .22, .65, .372, .01));
    H.add(sungkup(h, .725, .56, .61, .18, -.13)); belah(H, h, .24, .46);
  } });
}

/* ---------- tokoh tamu: dibaca dari tulisan "tampilan" ---------- */
const WARNA = { merah: '#e0463c', biru: '#3f86d6', hijau: '#3f9b57', kuning: '#ffc83d', putih: '#f6f1ea', hitam: '#3a3742', ungu: '#8a57ad', oranye: '#f0823a', jingga: '#f0823a', pink: '#ff8fb0', abu: '#8d93a0', cokelat: '#9a6a42', coklat: '#9a6a42', krem: '#ecd9b4', tosca: '#1c8f8b' };
export function Tamu(t = {}, ke = 0) {
  const d = `${t.tampilan || ''} ${t.nama || ''}`.toLowerCase(), pr = /perempuan|wanita|\bibu\b|\bbu\b|mbak|gadis|cewek|nenek|kakak pr/.test(d) || (!/pria|laki|bapak|\bpak\b|mas\b|cowok|kakek|abang|bang\b/.test(d) && ke === 1), tua = /tua|kakek|nenek|lansia|beruban/.test(d), anak = /\banak\b|bocah|balita|\bsd\b/.test(d), hijab = /hijab|kerudung|jilbab/.test(d), seragam = /kasir|minimarket|penjaga|pegawai|karyawan/.test(d);
  const ws = Object.keys(WARNA).filter(w => new RegExp(w).test(d)), baju = ws.length ? WARNA[ws[0]] : seragam ? '#3f86d6' : ['#4aa3e0', '#ff8fa8', '#5cb85a'][ke % 3], ram = tua ? '#cfccd6' : ['#3a2a24', '#4a2b1a', '#2b2230'][ke % 3], kulit = ['#efb283', '#f9b98c', '#d08f5c'][ke % 3];
  return manusia({ skin: kulit, top: baju, cuff: '#fff', leg: pr && !seragam ? '#5a4a6a' : '#4a5264', shoe: '#4a4650', sleeve: 'short', skala: anak ? .72 : 1, bahu: .42, ears: !hijab, head: hijab ? [.62, .58, .6, 2.3, .03] : anak ? [.75, .67, .65, 2.4, .02] : undefined, face: { bo: .4 + ke * .7, eyeY: 262, mouthY: 406, gap: 99, browC: ram, bw: pr ? 9 : 12, lentik: pr ? 1 : 0, kerut: tua ? 2 : 0, kumis: /kumis/.test(d) ? 1 : 0, glasses: /kacamata/.test(d) ? 1 : 0, kacaR: 76, kacaT: 9 }, extra: p => {
    const H = p.hd, T0 = p.TO; T0.add(L([[0, -.12], [.475, -.12], [.5, -.05], [.48, .03], [0, .03]], baju, 1.06, .69, .016));
    if (seragam) { T0.add(L([[0, .5], [.475, .5], [.478, .56], [.468, .62], [0, .62]], '#ffc83d', 1.07, .7, .01)); T0.add(B(.2, .1, .03, '#fff', -.2, .74, .32, .02)); }
    if (hijab) { const h = ws[1] ? WARNA[ws[1]] : '#c76b8f'; H.add(E(.8, .82, .66, h, 0, .06, -.2, 2.15)); const rg = cincin(.585, .075, h, .018, 40); rg.position.set(0, .01, .27); H.add(rg); const a = cincin(.38, .17, h, .022, 36); a.rotation.x = PI / 2 + .12; a.scale.set(1.1, .86, 1); a.position.set(0, .92, 0); T0.add(a); return; }
    const sk = anak ? 1.08 : 1; H.add(sungkup(ram, .735 * sk, .58 * sk, .61 * sk, .15, -.13));
    if (seragam) { H.add(L([[0, .72], [.4, .7], [.66, .52], [.74, .3], [.7, .26], [0, .26]], baju, 1, .95)); const lid = E(.42, .04, .34, '#ffc83d', 0, .32, .66, 2.4, .014); lid.rotation.x = .2; H.add(lid); if (!pr) return; }
    if (pr) { belah(H, ram, .08); helai(H, ram, [[-.7, .1, .04, PI - .05, .95, .24, .08], [.7, .1, .04, PI + .05, .95, .24, -.08], [-.4, 0, -.46, PI, 1.0, .3, 0], [.4, 0, -.46, PI, 1.0, .3, 0]]); }
    else helai(H, ram, [[-.42, .5, .5, PI - .85, .42, .17, .1, -.2, .4], [-.12, .55, .56, PI - .8, .42, .17, .1, -.2, .4], [.2, .55, .56, PI - .8, .42, .17, .1, -.2, .4], [.48, .48, .46, PI - .6, .34, .16, 0, -.2, .4], [-.1, .7, 0, .4, .26, .18, .3], [.2, .7, -.05, -.2, .26, .18, .2]]);
  } });
}
/* tamu rinci (paket v2.2 ke atas): rambut, penutup kepala, baju, badan, dan satu ciri dibaca dari "tampilan". Paket lama tetap memakai Tamu() di atas */
const WARNA2 = { ...WARNA, navy: '#33507f', marun: '#8f3040', 'biru tua': '#33507f', 'biru muda': '#8fc7ea', 'hijau tua': '#2f6b4f', 'hijau muda': '#8fd08a', lilac: '#c7a2e8', lavender: '#c7a2e8', mustard: '#e0a52e', peach: '#ffb994', toska: '#1c8f8b', salem: '#ffa38f' };
const warnaDekat = (d, kata) => { const u = Object.keys(WARNA2).sort((a, b) => b.length - a.length).join('|'), k = kata.source, a = d.match(new RegExp(`(?:${k})[a-z ]{0,14}?\\b(${u})\\b`)) || d.match(new RegExp(`\\b(${u})\\b[a-z ]{0,4}(?:${k})`)); return a ? WARNA2[a[1]] : ''; };
export function TamuRinci(t = {}, ke = 0) {
  const d = `${t.tampilan || ''} ${t.nama || ''}`.toLowerCase().replace(/[-,.;]+/g, ' ').replace(/\s+/g, ' '), ada = r => r.test(d), umur = +(d.match(/(\d{1,2})\s*(tahun|th|an\b)/) || [])[1] || 0;
  const hijab = ada(/hijab|kerudung|jilbab/), lk = ada(/laki|pria|bapak|\bpak\b|\bmas\b|cowok|kakek|abang|\bbang\b|pemuda/), pr = hijab || ada(/perempuan|wanita|\bibu\b|\bbu\b|mbak|gadis|cewek|nenek|tante/) || (!lk && ke === 1), tua = umur >= 58 || ada(/kakek|nenek|lansia|beruban|\btua\b(?! muda)/) && !ada(/biru tua|hijau tua|merah tua|cokelat tua|abu tua/), anak = (umur > 0 && umur < 13) || ada(/\banak (kecil|sd|laki|perempuan)|bocah|balita|\bsd\b/), dewasa = umur >= 38 || ada(/paruh baya|bapak|\bpak\b|\bibu\b|\bbu\b|dosen|\bbos\b/);
  const ATAS = /kaos|kaus|kemeja|jaket|hoodie|blazer|jas|baju|blus|sweter|sweater|kebaya|gamis|dress|gaun|seragam|batik|rompi|cardigan|kardigan|daster|polo/, SER = ada(/kasir|minimarket|barista|pelayan|pegawai toko|petugas|satpam|kurir/), satpam = ada(/satpam|sekuriti|security/), dokter = ada(/dokter|jas putih|perawat/);
  const baju = warnaDekat(d, ATAS) || (dokter ? '#f6f1ea' : satpam ? '#33507f' : SER ? '#3f86d6' : (Object.keys(WARNA2).filter(w => new RegExp(`\\b${w}\\b`).test(d.replace(/(rambut|kerudung|hijab|jilbab|topi|kulit|tas|ransel|kacamata) \w+/g, ''))).map(w => WARNA2[w])[0])) || ['#4aa3e0', '#ff8fa8', '#5cb85a'][ke % 3];
  const ram = ada(/pirang/) ? '#e0b257' : ada(/beruban|rambut (putih|abu|uban)/) || tua ? '#cfccd6' : ada(/rambut (cokelat|coklat|merah)/) ? '#8a4f2b' : ['#2b2230', '#3a2a24', '#4a2b1a'][ke % 3], kulit = ada(/kulit (gelap|hitam|sawo matang|cokelat)/) ? '#b9794a' : ada(/kulit (putih|cerah|terang|kuning)/) ? '#ffd0a8' : ['#efb283', '#f9b98c', '#d08f5c'][ke % 3];
  const jas = ada(/\bjas\b|blazer|setelan/) && !dokter, jaket = ada(/jaket|hoodie|cardigan|kardigan|sweter|sweater|jas\b|blazer|jubah|kemeja panjang|gamis|kebaya/), panjang = ada(/gamis|dress|gaun|daster|jubah|rok panjang|kebaya|pengantin/) && pr, gemuk = ada(/gemuk|gendut|gempal|buncit|tambun/), kurus = ada(/kurus|ceking|langsing/), tinggi = ada(/\btinggi|jangkung/), pendek = ada(/\bpendek\b/) && !ada(/rambut (hitam |cokelat |lurus )?pendek|celana pendek|lengan pendek/), botak = ada(/botak|gundul|plontos/), kriting = ada(/keriting|kribo|ikal|bergelombang/), topi = ada(/\btopi\b|\bcap\b/) || satpam || (SER && !hijab && ada(/seragam/)), peci = ada(/\bpeci\b|kopiah|songkok/), helm = ada(/\bhelm\b/), caping = ada(/caping/);
  const topiW = warnaDekat(d, /topi|peci|helm/) || (peci ? '#2b2830' : satpam ? '#26406a' : SER ? '#ffc83d' : baju), badan = gemuk ? 1.24 : kurus ? .9 : dewasa ? 1.06 : 1;
  const r = manusia({ skin: kulit, top: jas ? '#3a3f52' : baju, cuff: jas ? '#3a3f52' : jaket ? baju : '#fff', leg: jas || satpam ? '#33363f' : pr ? '#5a4a6a' : ['#4a5264', '#5b6b4a', '#6a5542'][ke % 3], shoe: '#4a4650', sleeve: jaket || jas || dokter ? 'long' : 'short', rok: panjang ? 1 : 0, noTorso: panjang, belly: badan, skala: anak ? .72 : tinggi ? 1.08 : pendek ? .9 : 1, bahu: gemuk ? .47 : .43, ears: !hijab, head: hijab ? [.62, .58, .6, 2.3, .03] : anak ? [.75, .67, .65, 2.4, .02] : [[.68, .61, .6, 2.5, .02], [.67, .6, .6, 2.35, .02], [.71, .58, .6, 2.7, .01]][ke % 3], face: { bo: .4 + ke * .7, eyeY: tua ? 256 : 262, mouthY: 406, gap: 99, browC: ram, bw: pr ? 9 : 12, lentik: pr ? 1 : 0, kerut: tua ? 2 : dewasa && !pr && umur > 45 ? 1 : 0, kumis: ada(/kumis/) ? 1 : 0, glasses: ada(/kacamata/) ? 1 : 0, kaca: '#2b2230', kacaR: 76, kacaT: 10 }, extra: p => {
    const H = p.hd, T0 = p.TO, bz = .33 * (badan > 1 ? badan * .98 : 1); if (panjang) daster(T0, baju, warnaDekat(d, /renda|kerah/) || '#fff'); else if (!jas) T0.add(L([[0, -.12], [.475 * badan, -.12], [.5 * badan, -.05], [.48 * badan, .03], [0, .03]], baju, 1.06, .69, .016));
    if (jas) { T0.add(at(E(.13, .26, .03, '#fffaf0', 0, .74, bz + .005, 3, .008), 0, .74, bz + .005, -.12), at(E(.045, .2, .02, warnaDekat(d, /dasi/) || '#d9544c', 0, 0, 0, 2.6, .008), 0, .68, bz + .035, -.12)); [-1, 1].forEach(s => T0.add(at(E(.06, .24, .03, '#2b3042', 0, 0, 0, 2.6, .01), s * .15, .72, bz + .02, -.12, 0, -s * .32))); kancing(T0, '#1d2030', [[0, .3], [0, .14]], bz + .045); }
    else if (ada(/kemeja|polo|batik/) || satpam) { [-1, 1].forEach(s => { const k = E(.16, .065, .055, satpam ? '#26406a' : '#fff', s * .14, .96, .24, 2.4, .012); k.rotation.set(-.4, 0, -s * .5); T0.add(k); }); kancing(T0, '#fff', [[0, .76], [0, .56], [0, .36]], bz + .012); if (satpam) T0.add(B(.2, .12, .03, '#ffd34d', -.2, .72, bz + .01, .02)); }
    else if (ada(/jaket|cardigan|kardigan/)) { T0.add(B(.05, .92, .03, '#fff6df', 0, .44, bz + .025, .01)); [-1, 1].forEach(s => T0.add(at(E(.13, .02, .02, '#2a1622', 0, 0, 0, 3, 0), s * .24, .2, bz + .005, 0, 0, s * .3))); }
    else if (ada(/hoodie/)) { T0.add(at(cincin(.3, .1, baju, .018, 26), 0, .96, .02, PI / 2 + .15)); [-1, 1].forEach(s => T0.add(B(.022, .2, .022, '#fff', s * .09, .76, bz + .03, .008))); }
    if (SER && !satpam && !hijab && !ada(/kurir/)) T0.add(L([[0, .5], [.475 * badan, .5], [.478 * badan, .56], [.468 * badan, .62], [0, .62]], '#ffc83d', 1.07, .7, .01), B(.2, .1, .03, '#fff', -.2, .74, bz, .02)); if (ada(/celemek|apron|koki|barista/) ) { const c = warnaDekat(d, /celemek|apron/) || (panjang ? '#ffd98a' : '#e8604c'), q = panjang ? 1.12 : 1; T0.add(L([[0, -.3], [.5 * badan * q, -.3], [.525 * badan * q, -.24], [.51 * badan * q, .1], [.49 * badan * q, .34], [0, .35]], c, 1.07, panjang ? .76 : .72, .014), E(.24, .22, .03, c, 0, .5, bz + (panjang ? .05 : .03), 4, .012), E(.13, .09, .02, '#fff6df', 0, .02, bz + (panjang ? .1 : .06), 4, .01)); }
    if (ada(/lanyard|id card|kartu nama|name ?tag|magang/)) { [-1, 1].forEach(s => T0.add(at(B(.03, .42, .015, '#e8463c', 0, 0, 0, .006), s * .1, .76, bz + .02, -.1, 0, s * .28))); T0.add(B(.17, .22, .025, '#fff', 0, .47, bz + .045, .02), B(.1, .09, .03, '#4aa3e0', 0, .5, bz + .047, .01)); }
    if (ada(/ransel|tas punggung/)) { const c = warnaDekat(d, /ransel|tas punggung/) || '#e0463c'; T0.add(E(.38 * badan, .42, .2, c, 0, .48, -.46 * badan, 3, .016)); [-1, 1].forEach(s => T0.add(at(E(.06, .34, .05, c, 0, 0, 0, 3, .012), s * .27 * badan, .62, bz - .005, -.1))); }
    if (ada(/kalung|mutiara/)) for (let i = 0; i < 7; i++) T0.add(E(.034, .034, .034, '#fff8e8', -.18 + i * .06, .94 - .06 * sin(i * PI / 6), .24 + .04 * sin(i * PI / 6), 2, .006)); if (ada(/dasi/) && !jas) T0.add(E(.05, .22, .02, warnaDekat(d, /dasi/) || '#d9544c', 0, .66, bz + .03, 2.6, .008)); if (ada(/syal/)) T0.add(at(cincin(.27, .1, warnaDekat(d, /syal/) || '#d9544c', .016, 26), 0, 1.0, 0, PI / 2));
    if (ada(/jenggot|brewok|janggut/)) { H.add(at(E(.42, .2, .2, ram, 0, -.42, .34, 2.4, .014), 0, -.45, .34)); }
    if (hijab) { const h = warnaDekat(d, /kerudung|hijab|jilbab/) || '#c76b8f'; H.add(E(.8, .82, .66, h, 0, .06, -.2, 2.15)); const rg = cincin(.585, .075, h, .018, 40); rg.position.set(0, .01, .27); H.add(rg); const a = cincin(.38, .17, h, .022, 36); a.rotation.x = PI / 2 + .12; a.scale.set(1.1, .86, 1); a.position.set(0, .92, 0); T0.add(a); return; }
    if (helm) { H.add(L([[0, .84], [.42, .78], [.72, .52], [.82, .2], [.8, .12], [0, .12]], topiW, 1, .95), at(E(.7, .05, .3, '#2b2830', 0, 0, 0, 2.6, .012), 0, .2, .52, .15), E(.09, .5, .7, '#fff6df', 0, .35, -.02, 2.2, 0)); if (!pr) return; }
    const sk = anak ? 1.08 : 1; if (botak) { [-1, 1].forEach(s => H.add(E(.09, .2, .3, ram, s * .66, -.02, -.12, 2.2, .012))); } else if (kriting) { const R = pr ? 1 : .86, U = [[-.5, .36, .2], [-.22, .56, .3], [.1, .6, .3], [.42, .46, .24], [-.6, .12, 0], [.6, .14, 0], [-.3, .66, -.1], [.2, .68, -.12], [.5, .5, -.2], [-.54, .44, -.22], [0, .5, -.42], [.36, .2, -.5], [-.36, .2, -.5]]; H.add(sungkup(ram, .74 * sk, .6 * sk, .62 * sk, .16, -.14)); U.forEach(([x, y, z]) => H.add(E(.24 * R, .23 * R, .22 * R, ram, x * sk, y * sk, z, 2, .016))); if (pr) [[-.72, -.2], [.72, -.2], [-.68, -.5], [.68, -.5]].forEach(([x, y]) => H.add(E(.2, .22, .22, ram, x, y, -.1, 2, .016))); }
    else if (!pr && (topi || peci || caping)) H.add(sungkup(ram, .725 * sk, .5 * sk, .6 * sk, .1, -.13)); else { H.add(sungkup(ram, .735 * sk, .58 * sk, .61 * sk, .15, -.13)); if (pr) { const kuncir = ada(/kuncir|kepang|diikat|ekor kuda/), sanggul = ada(/sanggul|cepol|gelung|konde/), pdk = ada(/rambut[a-z ]{0,12}(pendek|sebahu)|\bbob\b/), bd = pdk ? .56 : .95; belah(H, ram, [.08, .16, -.14][ke % 3]); if (ada(/\bponi\b/)) H.add(at(E(.5, .16, .16, ram, 0, 0, 0, 3, .014), 0, .36, .5, -.2)); if (sanggul) H.add(E(.3, .27, .27, ram, 0, .76, -.3, 2, .016)); else if (kuncir) { H.add(E(.1, .1, .1, '#ffd34d', .22, .66, -.46, 2, .012)); const k = mesh(lock(1.0, .26, -.3, .8), ram, .02); k.position.set(.28, .64, -.52); k.rotation.set(-.5, 0, -2.5); H.add(k); } else if (pdk) H.add(E(.8, .62, .56, ram, 0, -.02, -.26, 2.5, .02)); else helai(H, ram, [[-.7, .1, .04, PI - .05, bd, .24, .08], [.7, .1, .04, PI + .05, bd, .24, -.08], [-.4, 0, -.46, PI, bd + .05, .3, 0], [.4, 0, -.46, PI, bd + .05, .3, 0]]); if (panjang && ada(/pengantin/)) { const v = E(.78, 1.05, .3, new T.MeshToonMaterial({ color: '#fff', transparent: true, opacity: .55 }), 0, -.1, -.5, 2.2, 0); H.add(v); [-.3, -.1, .1, .3].forEach((x, i) => H.add(E(.09, .09, .09, ['#ff9dbb', '#fff', '#fff', '#ff9dbb'][i], x, .68 - Math.abs(x) * .2, .3, 2, .01))); } }
      else if (ada(/belah|klimis|rapi/) || jas || dewasa) belah(H, ram, .22, .45); else if (ada(/cepak/)) H.add(E(.6, .16, .2, ram, 0, .47, .36, 2.6, .014)); else if (ada(/gondrong/)) { belah(H, ram, 0); H.add(E(.77, .74, .5, ram, 0, -.12, -.36, 2.4, .02)); } else helai(H, ram, ke % 2 ? [[-.4, .52, .5, PI - .5, .36, .18, -.1, -.2, .4], [-.05, .58, .56, PI - .2, .36, .18, 0, -.2, .4], [.3, .55, .52, PI + .3, .36, .18, .1, -.2, .4], [0, .7, 0, .2, .24, .18, .3]] : [[-.42, .5, .5, PI - .85, .42, .17, .1, -.2, .4], [-.12, .55, .56, PI - .8, .42, .17, .1, -.2, .4], [.2, .55, .56, PI - .8, .42, .17, .1, -.2, .4], [.48, .48, .46, PI - .6, .34, .16, 0, -.2, .4], [-.1, .7, 0, .4, .26, .18, .3], [.2, .7, -.05, -.2, .26, .18, .2]]); }
    if (peci) H.add(L([[0, .42], [.62, .42], [.6, .84], [.54, .88], [0, .88]], topiW, 1, .9, .018)); else if (caping) H.add(at(mesh(new T.ConeGeometry(1.15, .62, 28), '#e8c07a', .018), 0, .72, 0)); else if (topi) { H.add(L([[0, .74], [.4, .72], [.68, .54], [.76, .3], [.72, .26], [0, .26]], topiW, 1, .95)); const l = E(.42, .04, .34, SER && !satpam ? '#ffc83d' : topiW, 0, .32, .66, 2.4, .014); l.rotation.x = .2; H.add(l); }
  } }); return r;
}
export const PEMERAN = { dodo: Dodo, tata: Tata, bu_tagih: Tagih, pak_irit: Irit, pak_rt: PakRT, mbah_kapan: MbahKapan, pipit: Pipit, bu_sigap: BuSigap, bang_ojol: BangOjol, pak_hansip: PakHansip, mbak_laundry: MbakLaundry, koh_konter: KohKonter };
/* tokoh dari Kitab: yang dikenal memakai model sendiri, sisanya (tamu atau tokoh buatan Bapak) dibuat dari tulisan tampilannya */
export function buatTokoh(id, data) { const f = PEMERAN[id]; if (f) return f(); const n = +(String(id).match(/\d+/) || [0])[0]; return (data?.rinci ? TamuRinci : Tamu)(data || {}, max(0, n - 1)); }
