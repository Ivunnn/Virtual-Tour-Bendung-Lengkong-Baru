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
    g.position.set(x, .45, z); scene.add(g)
}
[-4.2, -1.1].forEach(z => sTree(-11.0, z, 2.3));
host = scene; scene.add(mainG);
// sayap (selatan, menghadap timur)
const wingG = new T.Group(); host = wingG;
box(16, 3.5, 11, m.white, -18, 0, 1); box(15.6, .12, 10.6, m.roof, -18, 3.5, 1);
[[16, .5, .15, -18, 3.62, 6.45], [16, .5, .15, -18, 3.62, -4.45], [.15, .5, 11, -26, 3.62, 1]].forEach(p => box(p[0], p[1], p[2], m.white, p[3], p[4], p[5]));
box(8, 1.8, 4, m.white, -17, 3.6, -2.5); box(8.2, .2, 4.2, m.blue, -17, 5.3, -2.5);
box(3, 2.6, 3, m.white, -8, 5.7, -14.5); box(3.4, .25, 3.4, m.blue, -8, 8.3, -14.5); cyl(.6, 1.3, m.tank, -8, 8.55, -14.5, 14);
host = scene; wingG.rotation.y = -Math.PI / 2; wingG.position.set(.5, 0, -6); scene.add(wingG);
// gerbang & jalan melingkar
const rd = M(0x5a5e64);
box(46.5, .06, 4.5, rd, -36, 0, 2); box(46.5, .06, 4.5, rd, -36, 0, -30); box(4.5, .06, 36.5, rd, -15, 0, -14); box(4.5, .06, 36.5, rd, -57, 0, -14); box(6.75, .06, 15.5, rd, -9.4, 0, -23.75); box(4.5, .06, 7, rd, -57, 0, 5.2);
[-59.7, -54.3].forEach(px => { box(1.2, 6.5, 1.2, M(0x5b5853), px, 0, 5); box(1.5, .25, 1.5, m.cream, px, 5.7, 5) });
box(7.8, .6, .8, m.blue, -57, 6.5, 5); box(7.8, .14, .85, m.yellow, -57, 7.1, 5);
const gt = new T.Mesh(new T.PlaneGeometry(7, .5), new T.MeshBasicMaterial({ map: canvasTex(1024, 72, (g, w, h) => { g.fillStyle = '#e8c92a'; g.fillRect(0, 0, w, h); g.fillStyle = '#14349a'; g.font = '800 48px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAMAN WISATA LENGKONG', w / 2, h / 2 + 2) }) })); gt.position.set(-57, 6.8, 5.43); scene.add(gt);
box(3, 3, 3, M(0x4a4742), -62.5, 0, 5); box(3.8, .3, 3.8, m.blue, -62.5, 3, 5);

// bangunan belakang & kecil
box(9, 5.5, 20, m.white, 15, 0, -16); box(9.4, .2, 20.4, m.white, 15, 5.5, -16);
cyl(.2, 2.4, m.conc, 17, 5.7, -10, 8); cyl(.2, 2.4, m.conc, 18, 5.7, -10, 8);
box(9, 3, 5.5, m.white, 24, 0, -8);
const ps = new T.Shape(); ps.moveTo(-3.4, 0); ps.lineTo(3.4, 0); ps.lineTo(0, 1.8);
const pg = new T.ExtrudeGeometry(ps, { depth: 9.4, bevelEnabled: false }); const roofm = new T.Mesh(pg, m.bluer); roofm.rotation.y = -Math.PI / 2; roofm.position.set(28.7, 3, -8); roofm.castShadow = true; scene.add(roofm);
// menara
function bar(p, q, r) { const d = new T.Vector3().subVectors(q, p), o = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 5), m.conc); o.position.copy(p).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; scene.add(o) }
const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], pt = (i, k) => { const w = 1.1 - .1 * i; return new T.Vector3(19 + cs[k][0] * w, i * 4, -3 + cs[k][1] * w) };
for (let i = 0; i < 7; i++)for (let k = 0; k < 4; k++) { if (i < 6) bar(pt(i, k), pt(i + 1, k), .07); bar(pt(i, k), pt(i, (k + 1) % 4), .05); if (i < 6) bar(pt(i, k), pt(i + 1, (k + 1) % 4), .04) }
