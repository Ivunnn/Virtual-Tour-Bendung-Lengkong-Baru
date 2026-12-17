/* Kompleks kantor Perum Jasa Tirta I */
group(() => {
const self = host;
// ----- halaman depan: pagar, railing, lampu, silinder biru
// pagar
[[-345, -196], [-192, -178], [-174, -160], [-156, -142], [-138, -124], [-120, -60]].forEach(s => fence(7.5, 1.3, true, 3, s[0], s[1])); fence(7.5, 1.3, true, 3, -54, 87); fence(16, 1.5, false, 3, -345, -60.8); fence(16, 1.5, false, 3, -49, 65);
for (let x = -345; x <= 65; x += 2.5) { if (x > -61.5 && x < -48) continue; box(.15, 1.1, .15, m.bluer, x, 0, 20.8) }
[1.0, .55].forEach(yy => { box(284.4, .08, .08, m.yellow, -202.8, yy, 20.8); box(114, .08, .08, m.yellow, 8, yy, 20.8) });
plane(26, 20, M(0x8a6b4a), 31, .02, -8, -Math.PI / 2);
lamp(-24, 7.9); lamp(16, 7.9);
// struktur silinder biru
cyl(3.2, .25, m.conc, -20, 0, 18, 32); cyl(2.2, 2.6, m.bluer, -20, .25, 18, 32); cyl(1.9, .08, m.conc, -20, 2.85, 18, 32); box(.9, 1.5, .1, m.roof, -18, .25, 18.1);

// gedung utama
const mainG = new T.Group(); host = mainG;
box(20, 3.5, 16.5, m.white, 0, 0, -6.75); box(19.6, 3.2, .1, m.terra, 0, .2, 1.55); box(20, .2, 3, m.orange, 0, 0, 3);
for (let x = -9.5; x <= 9.6; x += 3.8)box(.5, 3.5, .5, m.white, x, 0, 3.7);
box(20.3, .3, .4, m.blue, 0, 3.3, 4.1);
const sh = new T.Shape(); sh.moveTo(-15, 0); sh.lineTo(4, 0); sh.lineTo(5.2, 3.6); sh.lineTo(-15, 3.6);
const up = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 20, bevelEnabled: false }), m.white); up.rotation.y = -Math.PI / 2; up.position.set(10, 3.5, 0); up.castShadow = up.receiveShadow = true; host.add(up);
function logo(g, x, y, h) {
    const s = h / 1070; g.save(); g.translate(x - 370 * s, y - 45 * s); g.scale(s, s);
    [['#035cff', 'M815 45 C880 45 915 90 930 160 C945 230 965 300 1010 340 C1050 380 1100 385 1140 385 L1340 385 C1400 385 1430 410 1450 440 L1530 570 L1150 570 C1090 570 1040 545 1000 500 C950 440 930 340 880 285 C840 245 790 232 740 230 L695 230 Z'], ['#5be0bc', 'M670 277 L770 277 C840 277 880 310 920 360 C960 420 975 480 1010 530 C1050 590 1100 622 1180 622 L1630 622 C1690 622 1730 650 1760 690 L1860 840 L1230 840 C1150 840 1100 800 1060 750 C1010 690 990 610 940 540 C900 490 860 474 810 474 L548 474 Z'], ['#035cff', 'M512 519 L800 519 C870 519 910 550 950 600 C990 655 1010 720 1050 780 C1090 840 1140 897 1210 897 L1810 897 C1870 897 1910 925 1930 960 L2010 1115 L1280 1115 C1200 1115 1160 1070 1120 1015 C1080 960 1050 880 1000 820 C950 765 900 738 840 738 L372 738 Z']].forEach(a => { g.fillStyle = a[0]; g.fill(new Path2D(a[1])) }); g.restore()
}
const ft = canvasTex(2048, 388, (g, w, h) => {
    g.fillStyle = '#f3f5f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a3fb0'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34);
    g.fillStyle = '#1a1d22'; g.fillRect(70, 190, w - 140, 140); for (let x = 70; x < w - 70; x += 64) { g.fillStyle = '#3b4f63'; g.fillRect(x + 4, 194, 56, 132) }
    logo(g, 250, 53, 90);
    g.fillStyle = '#1a3fb0'; g.font = '800 92px Arial,sans-serif'; g.textBaseline = 'middle'; g.fillText('PERUM JASA TIRTA I', 430, 98)
});
const t = Math.atan(1.2 / 3.6), fl = Math.hypot(1.2, 3.6);
const fem = canvasTex(2048, 388, (g, w, hh) => {   // peta emisif: tiap kaca jendela menyala hangat (beberapa redup)
    g.fillStyle = '#000'; g.fillRect(0, 0, w, hh); const warm = ['#ffd9a0', '#ffcf8a', '#fff0c8', '#ffbf70', '#ffe2b0', '#5a4630'];
    for (let x = 70; x < w - 70; x += 64) { g.fillStyle = warm[(rnd2() * warm.length) | 0]; g.fillRect(x + 4, 194, 56, 132); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 4, 194, 56, 14) }
});
const faceM = new T.MeshStandardMaterial({ map: ft, roughness: .6, emissiveMap: fem, emissive: 0x000000 });
const face = new T.Mesh(new T.PlaneGeometry(20.2, fl), faceM); face.rotation.x = t;
face.position.set(0, 5.3 - Math.sin(t) * .03, 4.6 + Math.cos(t) * .03); host.add(face);
box(19.6, .15, 20.2, m.roof, 0, 7.1, -4.9);
[[20, .5, .15, 0, 7.25, 5.15], [20, .5, .15, 0, 7.25, -14.95], [.15, .5, 20.2, -9.95, 7.25, -4.9], [.15, .5, 20.2, 9.95, 7.25, -4.9]].forEach(p => box(p[0], p[1], p[2], m.white, p[3], p[4], p[5]));
cyl(.7, 1.4, m.bluer, -8.5, 7.2, -2, 16);
const et = canvasTex(2048, 360, (g, w, h) => { g.fillStyle = '#f3f5f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a3fb0'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34); logo(g, 240, 111, 90); g.fillStyle = '#1a3fb0'; g.font = '800 92px Arial,sans-serif'; g.textBaseline = 'middle'; g.fillText('PERUM JASA TIRTA I', 420, 156) });
const es = new T.Mesh(new T.PlaneGeometry(19.4, 3.6), new T.MeshStandardMaterial({ map: et, roughness: .6 })); es.rotation.y = -Math.PI / 2; es.position.set(-10.03, 5.3, -4.9); host.add(es);
box(.4, .3, 19.8, m.blue, -10.1, 3.3, -4.9);
// dinding timur lantai dasar: kaca gelap, plint biru tua, tritisan, bedeng tanaman (mengacu video)
const glass = M(0x1b2a3a, { roughness: .15, metalness: .25 }), navy = M(0x21385a), dkroof = M(0x484c52);
box(.1, 3.2, 16, m.white, -10.05, .2, -7);
box(.16, .45, 16.2, navy, -10.08, 0, -7);
for (let i = 0; i < 6; i++) {
    const zc = -13.2 + i * 2.65; if (i === 2) continue;
    box(.1, 1.7, 2.5, m.white, -10.1, .95, zc);
    box(.08, 1.5, 2.26, glass, -10.16, 1.05, zc);
    box(.1, 1.5, .06, m.white, -10.18, 1.05, zc);
    box(.28, .07, 2.6, m.conc, -10.2, .9, zc)
}
box(.1, 2.4, 2.2, m.white, -10.1, .15, -10.55);[-.52, .52].forEach(d => box(.08, 2.1, .95, glass, -10.17, .2, -10.55 + d)); box(.1, 2.1, .06, m.white, -10.18, .2, -10.55);
box(1.15, .1, 16.4, dkroof, -10.55, 3.3, -7);
box(.1, .3, 16.4, m.white, -11.1, 3.3, -7);
box(2.2, .15, 16, m.orange, -11.1, 0, -7);
box(1.7, .3, 6.3, M(0x5e8f3a), -10.95, .15, -2.25);
for (let k = 12; k < 20; k++) box(.2, .32, .8, k % 2 ? m.white : m.blue, -11.9, 0, -14.5 + k * .8);
function sTree(x, z, h) {
    const g = new T.Group(), bark = M(0x9a8f7c);
    [[-.06, 0], [.07, .05]].forEach((o, i) => { const tr = new T.Mesh(new T.CylinderGeometry(.035, .06, h, 5), bark); tr.position.set(o[0], h / 2, o[1]); tr.rotation.z = i ? -.08 : .1; tr.castShadow = true; g.add(tr) });
    for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.IcosahedronGeometry(.28 + rnd2() * .12, 0), M(0x5f9d34 + ((rnd2() * 24) | 0) * 0x000100, { flatShading: true })); f.scale.y = .6; f.position.set((rnd2() - .5) * 1.1, h - .15 + rnd2() * .45, (rnd2() - .5) * 1.1); f.castShadow = true; g.add(f) }
    g.position.set(x, .45, z); host.add(g)
}
[-4.2, -1.1].forEach(z => sTree(-11.0, z, 2.3));
host = self; host.add(mainG);
// sayap (selatan, menghadap timur)
const wingG = new T.Group(); host = wingG;
box(16, 3.5, 11, m.white, -18, 0, 1); box(15.6, .12, 10.6, m.roof, -18, 3.5, 1);
[[16, .5, .15, -18, 3.62, 6.45], [16, .5, .15, -18, 3.62, -4.45], [.15, .5, 11, -26, 3.62, 1]].forEach(p => box(p[0], p[1], p[2], m.white, p[3], p[4], p[5]));
box(8, 1.8, 4, m.white, -17, 3.6, -2.5); box(8.2, .2, 4.2, m.blue, -17, 5.3, -2.5);
box(3, 2.6, 3, m.white, -8, 5.7, -14.5); box(3.4, .25, 3.4, m.blue, -8, 8.3, -14.5); cyl(.6, 1.3, m.tank, -8, 8.55, -14.5, 14);
host = self; wingG.rotation.y = -Math.PI / 2; wingG.position.set(.5, 0, -6); host.add(wingG);
// gerbang & jalan melingkar
const rd = M(0x5a5e64);
box(46.5, .06, 4.5, rd, -36, 0, 2); box(46.5, .06, 4.5, rd, -36, 0, -30); box(4.5, .06, 36.5, rd, -15, 0, -14); box(4.5, .06, 36.5, rd, -57, 0, -14); box(6.75, .06, 15.5, rd, -9.4, 0, -23.75); box(4.5, .06, 7, rd, -57, 0, 5.2);
[-59.7, -54.3].forEach(px => { box(1.2, 6.5, 1.2, M(0x5b5853), px, 0, 5); box(1.5, .25, 1.5, m.cream, px, 5.7, 5) });
box(7.8, .6, .8, m.blue, -57, 6.5, 5); box(7.8, .14, .85, m.yellow, -57, 7.1, 5);
const gt = new T.Mesh(new T.PlaneGeometry(7, .5), new T.MeshBasicMaterial({ map: canvasTex(1024, 72, (g, w, h) => { g.fillStyle = '#e8c92a'; g.fillRect(0, 0, w, h); g.fillStyle = '#14349a'; g.font = '800 48px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAMAN WISATA LENGKONG', w / 2, h / 2 + 2) }) })); gt.position.set(-57, 6.8, 5.43); host.add(gt);
box(3, 3, 3, M(0x4a4742), -62.5, 0, 5); box(3.8, .3, 3.8, m.blue, -62.5, 3, 5);

// bangunan belakang & kecil
box(9, 5.5, 20, m.white, 15, 0, -16); box(9.4, .2, 20.4, m.white, 15, 5.5, -16);
cyl(.2, 2.4, m.conc, 17, 5.7, -10, 8); cyl(.2, 2.4, m.conc, 18, 5.7, -10, 8);
box(9, 3, 5.5, m.white, 24, 0, -8);
const ps = new T.Shape(); ps.moveTo(-3.4, 0); ps.lineTo(3.4, 0); ps.lineTo(0, 1.8);
const pg = new T.ExtrudeGeometry(ps, { depth: 9.4, bevelEnabled: false }); const roofm = new T.Mesh(pg, m.bluer); roofm.rotation.y = -Math.PI / 2; roofm.position.set(28.7, 3, -8); roofm.castShadow = true; host.add(roofm);
// menara
function bar(p, q, r) { const d = new T.Vector3().subVectors(q, p), o = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 5), m.conc); o.position.copy(p).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; host.add(o) }
const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], pt = (i, k) => { const w = 1.1 - .1 * i; return new T.Vector3(19 + cs[k][0] * w, i * 4, -3 + cs[k][1] * w) };
for (let i = 0; i < 7; i++)for (let k = 0; k < 4; k++) { if (i < 6) bar(pt(i, k), pt(i + 1, k), .07); bar(pt(i, k), pt(i, (k + 1) % 4), .05); if (i < 6) bar(pt(i, k), pt(i + 1, (k + 1) % 4), .04) }

// ----- pepohonan kompleks
for (let i = 0; i < 30; i++) { const tx = -100 + rnd() * 155, tz = -52 + rnd() * 14, s = 1 + rnd() * .6; if (!(tz < -45 && tx < -53) && Math.abs(tx + 57) > 4) tree(tx, tz, s); }   // jangan di jalan ke mess
for (let i = 0; i < 7; i++) tree(-52 + rnd() * 22, -26 + rnd() * 22, .9 + rnd() * .5);
for (let i = 0; i < 8; i++) tree(46 + rnd() * 22, -22 + rnd() * 14, 1 + rnd() * .6);
[[-25, -3, 1.6], [-21, -8, 1.3], [-24, -11, 1.3], [-28, -20, 1.2], [-30, -24, 1.4], [-9, 6, 1]].forEach(p => tree(...p));
[[-20, -3], [-20, -10], [-26, -9], [-23, -2], [12, 1], [12, 5], [-6.5, 6], [-1, 6]].forEach(p => palm(p[0], p[1], 3.5 + rnd() * 2));
// ===== detail halaman timur (mengacu video) =====
const brickT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9b9a0'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++)for (let c = 0; c < 5; c++) { const v = 150 + (rnd2() * 40 | 0); g.fillStyle = `rgb(${v},${v * .55 | 0},${v * .38 | 0})`; g.fillRect(c * 26 + (r % 2 ? -13 : 0) + 1, r * 16 + 1, 24, 14) } });
brickT.wrapS = brickT.wrapT = T.RepeatWrapping; brickT.repeat.set(2.2, 13);
const brick = new T.MeshStandardMaterial({ map: brickT, roughness: .95 });
const cream = M(0xf0e5c6, { emissive: 0x2b2a22 }), doorM = M(0xb23a2a), blueW = M(0xeef2f6), potM = M(0x3a3a3a);
// aspal halaman + marka hijau bergaris kuning
box(4.2, .05, 16.5, rd, -10.7, 0, -24); box(8, .05, 6, rd, -14, 0, -35.2);

// selasar sayap: dinding krem, pintu, kanopi biru, tiang belang, paving bata
box(.1, 3.2, 15.8, cream, -6.06, .15, -24); box(.14, .15, 15.8, navy, -6.08, 0, -24);
const bk = new T.Mesh(new T.BoxGeometry(2.6, .06, 16), brick); bk.position.set(-7.3, .03, -24); bk.receiveShadow = true; host.add(bk);
[-30.2, -27, -23.8, -20.6, -17.6].forEach((z, i) => { box(.12, 2.3, 1.15, m.white, -6.14, .06, z); box(.1, 2.1, .95, i === 1 ? glass : doorM, -6.2, .06, z) });
box(2.9, .12, 16.2, blueW, -7.45, 3.05, -24); box(.18, .42, 16.4, m.blue, -8.9, 2.78, -24);
[-31.2, -28, -24.8, -21.6, -18.4].forEach(z => { cyl(.1, 3.05, m.white, -8.7, 0, z, 10); cyl(.105, 1.0, m.blue, -8.7, 0, z, 10); cyl(.105, .5, m.blue, -8.7, 2.4, z, 10) });
[-26.4, -22.2].forEach(z => { box(.55, .06, 1.7, m.bluer, -7.6, .45, z); box(.05, .45, 1.7, m.bluer, -7.88, .5, z);[-.7, .7].forEach(d => box(.5, .45, .06, m.conc, -7.6, 0, z + d)) });
[-28.6, -19.0].forEach(z => { cyl(.25, .5, potM, -6.6, .06, z, 10); const lf = new T.Mesh(new T.IcosahedronGeometry(.42, 0), M(0x4f8f35, { flatShading: true })); lf.position.set(-6.6, 1.0, z); lf.castShadow = true; host.add(lf) });
box(.5, .7, .95, M(0xe8ecef), -6.35, 2.1, -16.9); box(.03, .5, .7, M(0x333333), -6.62, 2.2, -16.9);
// motor parkir
function moto(x, z, ry, col) {
    const g = new T.Group(), dk = M(0x1d2024), mk = (w, h, d, mt, px, py, pz) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mt); b.position.set(px, py, pz); b.castShadow = true; g.add(b) };
    mk(1.0, .28, .3, dk, 0, .5, 0); mk(.45, .2, .28, M(0x141414), -.12, .75, 0); mk(.5, .26, .3, M(col), .22, .72, 0); mk(.08, .7, .08, dk, .66, .45, 0); mk(.08, .08, .6, dk, .66, .9, 0);
    [-.55, .6].forEach(px => { const w = new T.Mesh(new T.CylinderGeometry(.27, .27, .12, 14), dk); w.rotation.x = Math.PI / 2; w.position.set(px, .27, 0); w.castShadow = true; g.add(w) });
    g.position.set(x, .06, z); g.rotation.y = ry; host.add(g)
}
moto(-7.6, -29.4, 1.25, 0xc02a2a); moto(-7.4, -28.3, 1.4, 0x222a33); moto(-7.5, -21.0, 1.3, 0x2a4ac8); moto(-7.6, -18.0, 1.2, 0xe0a020);
// kabin putih beratap menjorok + carport selatan + mobil
box(3.4, 2.8, 3.6, m.white, -6.9, 0, -34.2); box(4.2, .3, 4.4, m.white, -6.9, 2.8, -34.2); box(.1, 1.9, 2.0, M(0xcfd4d9), -8.65, .1, -34.2);
box(7, .12, 6, dkroof, -13.5, 2.9, -36);[[-16.8, -33.2], [-10.2, -33.2], [-16.8, -38.8], [-10.2, -38.8]].forEach(p => box(.18, 2.9, .18, m.blue, p[0], 0, p[1]));
function car(x, z, col) { const g = new T.Group();[[1.8, .7, 4.2, col, 0, .55, 0], [1.55, .55, 2.2, 0x22303c, 0, 1.2, -.1]].forEach(p => { const b = new T.Mesh(new T.BoxGeometry(p[0], p[1], p[2]), M(p[3])); b.position.set(p[4], p[5], p[6]); b.castShadow = true; g.add(b) });[[-.85, 1.4], [.85, 1.4], [-.85, -1.4], [.85, -1.4]].forEach(p => { const w = new T.Mesh(new T.CylinderGeometry(.33, .33, .22, 12), M(0x111111)); w.rotation.z = Math.PI / 2; w.position.set(p[0], .33, p[1]); g.add(w) }); g.position.set(x, 0, z); host.add(g) }
car(-12.5, -36, 0x1c1f24); car(-15.2, -36, 0x2b2f35);

// ===== penyambung: gedung utama + selasar + bangunan belakang jadi satu massa putih =====
box(11, 3.5, 1.4, m.white, -.5, 0, -15.5); box(11, .12, 1.4, m.roof, -.5, 3.5, -15.5);      // celah selasar - gedung utama
box(5.5, 3.5, 11.1, m.white, 7.75, 0, -20.45); box(5.5, .12, 11.1, m.roof, 7.75, 3.5, -20.45); // aula penghubung selasar - bangunan belakang
box(.6, 5.5, 9.2, m.white, 10.25, 0, -10.6);                                               // celah gedung utama - bangunan belakang
// atap carport bergelombang
// carport menempel ke dinding timur gedung utama; pintu masuk di bawahnya; parkir mobil
box(7.5, .14, 9.2, dkroof, -13.85, 3.16, -10); box(.18, .4, 9.4, m.blue, -17.6, 2.95, -10); box(7.5, .4, .18, m.blue, -13.85, 2.95, -14.6); box(7.5, .4, .18, m.blue, -13.85, 2.95, -5.4);
for (let i = 0; i < 22; i++) box(7.5, .06, .1, M(0x5a5f66), -13.85, 3.3, -14.4 + i * .42);
[-14.4, -10, -5.6].forEach(z => box(.18, 3.16, .18, m.blue, -17.4, 0, z));
box(1.9, .07, 9.2, M(0xb8bcc0), -13.15, 0, -10);
car(-15.3, -12.2, 0xd8dce0); car(-15.3, -7.8, 0x2a4a7a);
// parkir mobil beratap di seberang jalan dari selasar; digeser ke utara agar jalan ke barat (z -30) tetap terbuka
box(6.8, .05, 13.8, rd, -20.6, 0, -20.2);[-22.6, -18.2].forEach(z => box(6.4, .065, .08, m.white, -20.6, 0, z)); box(.08, .065, 13.4, m.white, -20.6, 0, -20.2);
box(6.6, .12, 13.6, dkroof, -20.5, 2.9, -20.2); for (let i = 0; i < 16; i++) box(6.6, .06, .1, M(0x5a5f66), -20.5, 3.02, -26.9 + i * .86);
[-23.6, -20.6, -17.5].forEach(x => [-26.8, -20.2, -13.6].forEach(z => box(.16, 2.9, .16, m.blue, x, 0, z)));
[[-22.2, -24.8, 0xd8dce0], [-22.2, -20.4, 0x1c1f24], [-22.2, -16.0, 0x7a2b2b], [-19, -24.8, 0x2a4a7a], [-19, -20.4, 0x2b2f35], [-19, -16.0, 0xc9ccd0]].forEach(c => car(c[0], c[1], c[2]));
// tiang bendera, antena atap, tiang listrik + kabel
cyl(.07, 11, m.white, -11.6, 0, -5.6, 8); cyl(.2, .3, m.conc, -11.6, 0, -5.6, 10); box(1.2, .35, .03, M(0xd8202a), -10.93, 10.55, -5.6); box(1.2, .35, .03, m.white, -10.93, 10.2, -5.6);
cyl(.03, 3.5, m.conc, 6, 7.25, -12, 6); box(.9, .04, .04, m.conc, 6, 9.6, -12); box(.6, .04, .04, m.conc, 6, 9.1, -12);
function upole(x, z) { cyl(.14, 9.5, M(0x8a8f94), x, 0, z, 8); box(1.6, .1, .1, m.conc, x, 8.8, z) }
function wire(p, q) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new T.Vector3(p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u - 1.2 * Math.sin(Math.PI * u), p.z + (q.z - p.z) * u)) } host.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x2c2c2c }))) }
[[-31, -40], [-31, -14], [-31, 4]].forEach(p => upole(p[0], p[1]));
[-.7, 0, .7].forEach(dx => { wire(new T.Vector3(-31 + dx, 9, -40), new T.Vector3(-31 + dx, 9, -14)); wire(new T.Vector3(-31 + dx, 9, -14), new T.Vector3(-31 + dx, 9, 4)) });

// tulisan 3D "BENDUNG LENGKONG BARU" di sebelah struktur silinder biru, menghadap ke selatan (terbaca dari jalan)
const FONT = {
    B: [4, [[0, 0, 1, 7], [0, 6, 3, 1], [0, 3, 3, 1], [0, 0, 3, 1], [3, 4, 1, 2], [3, 1, 1, 2]]],
    E: [4, [[0, 0, 1, 7], [0, 6, 4, 1], [0, 3, 3, 1], [0, 0, 4, 1]]],
    N: [4, [[0, 0, 1, 7], [3, 0, 1, 7], [1, 4.5, 1, 2], [2, 2.5, 1, 2]]],
    D: [4, [[0, 0, 1, 7], [0, 6, 3, 1], [0, 0, 3, 1], [3, 1, 1, 5]]],
    U: [4, [[0, 1, 1, 6], [3, 1, 1, 6], [0, 0, 4, 1]]],
    G: [4, [[0, 1, 1, 5], [1, 6, 3, 1], [1, 0, 3, 1], [3, 1, 1, 3], [2, 3, 2, 1]]],
    L: [4, [[0, 0, 1, 7], [0, 0, 4, 1]]],
    K: [4, [[0, 0, 1, 7], [1, 3, 1, 1], [2, 4, 1, 3], [2, 0, 1, 3]]],
    O: [4, [[0, 1, 1, 5], [3, 1, 1, 5], [1, 6, 2, 1], [1, 0, 2, 1]]],
    A: [4, [[0, 0, 1, 6], [3, 0, 1, 6], [1, 6, 2, 1], [1, 3, 2, 1]]],
    R: [4, [[0, 0, 1, 7], [0, 6, 3, 1], [0, 3, 3, 1], [3, 4, 1, 2], [2, 1.5, 1, 1.5], [3, 0, 1, 1.5]]],
    ' ': [3, []]
};
const sTxt = 'BENDUNG LENGKONG BARU', su = .15, sWhite = M(0xffffff, { emissive: 0x555555 }), sYel = M(0xe8c92a, { emissive: 0x403500 });
let stw = -1; for (const ch of sTxt) stw += FONT[ch][0] + 1;
const sx0 = -31.8 + stw * su / 2; let scur = 0;
for (const ch of sTxt) {
    const f = FONT[ch]; f[1].forEach(r => {
        const wx = sx0 - (scur + r[0] + r[2] / 2) * su, wy = .08 + r[1] * su, w = r[2] * su, h = r[3] * su;
        box(w + .03, h + .03, .24, sYel, wx, wy - .015, 19.82);
        box(w, h, .08, sWhite, wx, wy, 19.66)
    }); scur += f[0] + 1
}
lamp(-27, 20.2);

// ===== titik cahaya malam =====
bulb(-13.85, 3.08, -12.5); bulb(-13.85, 3.08, -7.5); addPL(-13.85, 2.6, -10, 16);
bulb(-20.5, 2.82, -24); bulb(-20.5, 2.82, -16.5); addPL(-20.5, 2.5, -20.2, 18);
bulb(-13.5, 2.82, -36); addPL(-13.5, 2.5, -36, 16);
bulb(-7.5, 2.97, -28); bulb(-7.5, 2.97, -20); addPL(-7.5, 2.7, -24, 18);
// tulisan "LABORATORIUM LINGKUNGAN" di atap aula penghubung (area bertanda LAB)
Object.assign(FONT, { T: [4, [[0, 6, 4, 1], [1.5, 0, 1, 6]]], I: [3, [[0, 0, 3, 1], [1, 0, 1, 7], [0, 6, 3, 1]]], M: [5, [[0, 0, 1, 7], [4, 0, 1, 7], [1, 5, 1, 2], [2, 3.5, 1, 2], [3, 5, 1, 2]]] });
function roofText(txt, xc, zb, su2, mt) {
    let w = -1; for (const ch of txt) w += FONT[ch][0] + 1;
    const x0 = xc + w * su2 / 2; let cur = 0;
    for (const ch of txt) { const f = FONT[ch]; f[1].forEach(r => box(r[2] * su2, .05, r[3] * su2, mt, x0 - (cur + r[0] + r[2] / 2) * su2, 3.64, zb + (r[1] + r[3] / 2) * su2)); cur += f[0] + 1 }
}
roofText('LABORATORIUM', 7.75, -19.4, .08, sWhite); roofText('LINGKUNGAN', 7.75, -21.6, .08, sWhite);
// penerangan malam: pos penjagaan & teras/interior utara kantor
const boothGlow = M(0xbfd6ea, { roughness: .2 }), lobbyGlow = M(0xe6d3b0, { roughness: .3 });
box(1.6, 1.0, .06, boothGlow, -62.5, 1.1, 6.53); box(1.6, 1.0, .06, boothGlow, -62.5, 1.1, 3.47); box(.06, 1.0, 1.6, boothGlow, -60.97, 1.1, 5); box(.06, 1.0, 1.6, boothGlow, -64.03, 1.1, 5);
bulb(-62.5, 2.93, 6.7); bulb(-62.5, 2.93, 3.3); addPL(-62.5, 2.6, 7.4, 15); addPL(-62.5, 2.6, 2.6, 12);
[-7.6, -3.8, 0, 3.8, 7.6].forEach(x => bulb(x, 3.4, 2.9));[-6, 0, 6].forEach(x => box(2.2, 1.7, .05, lobbyGlow, x, .8, 1.62));
addPL(-5, 2.9, 3, 16); addPL(5, 2.9, 3, 16);

[glass, boothGlow, lobbyGlow].forEach(x => glow(x));
glow(faceM, 0xffffff); glow(cream, 0x0a0a08);
});
