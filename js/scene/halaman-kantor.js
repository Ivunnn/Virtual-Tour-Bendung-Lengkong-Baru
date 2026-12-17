// ===== detail halaman timur (mengacu video) =====
const brickT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9b9a0'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++)for (let c = 0; c < 5; c++) { const v = 150 + (rnd2() * 40 | 0); g.fillStyle = `rgb(${v},${v * .55 | 0},${v * .38 | 0})`; g.fillRect(c * 26 + (r % 2 ? -13 : 0) + 1, r * 16 + 1, 24, 14) } });
brickT.wrapS = brickT.wrapT = T.RepeatWrapping; brickT.repeat.set(2.2, 13);
const brick = new T.MeshStandardMaterial({ map: brickT, roughness: .95 });
const cream = M(0xf0e5c6, { emissive: 0x2b2a22 }), doorM = M(0xb23a2a), blueW = M(0xeef2f6), potM = M(0x3a3a3a);
// aspal halaman + marka hijau bergaris kuning
box(4.2, .05, 16.5, rd, -10.7, 0, -24); box(8, .05, 6, rd, -14, 0, -35.2);

// selasar sayap: dinding krem, pintu, kanopi biru, tiang belang, paving bata
box(.1, 3.2, 15.8, cream, -6.06, .15, -24); box(.14, .15, 15.8, navy, -6.08, 0, -24);
const bk = new T.Mesh(new T.BoxGeometry(2.6, .06, 16), brick); bk.position.set(-7.3, .03, -24); bk.receiveShadow = true; scene.add(bk);
[-30.2, -27, -23.8, -20.6, -17.6].forEach((z, i) => { box(.12, 2.3, 1.15, m.white, -6.14, .06, z); box(.1, 2.1, .95, i === 1 ? glass : doorM, -6.2, .06, z) });
box(2.9, .12, 16.2, blueW, -7.45, 3.05, -24); box(.18, .42, 16.4, m.blue, -8.9, 2.78, -24);
[-31.2, -28, -24.8, -21.6, -18.4].forEach(z => { cyl(.1, 3.05, m.white, -8.7, 0, z, 10); cyl(.105, 1.0, m.blue, -8.7, 0, z, 10); cyl(.105, .5, m.blue, -8.7, 2.4, z, 10) });
[-26.4, -22.2].forEach(z => { box(.55, .06, 1.7, m.bluer, -7.6, .45, z); box(.05, .45, 1.7, m.bluer, -7.88, .5, z);[-.7, .7].forEach(d => box(.5, .45, .06, m.conc, -7.6, 0, z + d)) });
[-28.6, -19.0].forEach(z => { cyl(.25, .5, potM, -6.6, .06, z, 10); const lf = new T.Mesh(new T.IcosahedronGeometry(.42, 0), M(0x4f8f35, { flatShading: true })); lf.position.set(-6.6, 1.0, z); lf.castShadow = true; scene.add(lf) });
box(.5, .7, .95, M(0xe8ecef), -6.35, 2.1, -16.9); box(.03, .5, .7, M(0x333333), -6.62, 2.2, -16.9);
// motor parkir
function moto(x, z, ry, col) {
    const g = new T.Group(), dk = M(0x1d2024), mk = (w, h, d, mt, px, py, pz) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mt); b.position.set(px, py, pz); b.castShadow = true; g.add(b) };
    mk(1.0, .28, .3, dk, 0, .5, 0); mk(.45, .2, .28, M(0x141414), -.12, .75, 0); mk(.5, .26, .3, M(col), .22, .72, 0); mk(.08, .7, .08, dk, .66, .45, 0); mk(.08, .08, .6, dk, .66, .9, 0);
    [-.55, .6].forEach(px => { const w = new T.Mesh(new T.CylinderGeometry(.27, .27, .12, 14), dk); w.rotation.x = Math.PI / 2; w.position.set(px, .27, 0); w.castShadow = true; g.add(w) });
    g.position.set(x, .06, z); g.rotation.y = ry; scene.add(g)
}
moto(-7.6, -29.4, 1.25, 0xc02a2a); moto(-7.4, -28.3, 1.4, 0x222a33); moto(-7.5, -21.0, 1.3, 0x2a4ac8); moto(-7.6, -18.0, 1.2, 0xe0a020);
// kabin putih beratap menjorok + carport selatan + mobil
box(3.4, 2.8, 3.6, m.white, -6.9, 0, -34.2); box(4.2, .3, 4.4, m.white, -6.9, 2.8, -34.2); box(.1, 1.9, 2.0, M(0xcfd4d9), -8.65, .1, -34.2);
box(7, .12, 6, dkroof, -13.5, 2.9, -36);[[-16.8, -33.2], [-10.2, -33.2], [-16.8, -38.8], [-10.2, -38.8]].forEach(p => box(.18, 2.9, .18, m.blue, p[0], 0, p[1]));
function car(x, z, col) { const g = new T.Group();[[1.8, .7, 4.2, col, 0, .55, 0], [1.55, .55, 2.2, 0x22303c, 0, 1.2, -.1]].forEach(p => { const b = new T.Mesh(new T.BoxGeometry(p[0], p[1], p[2]), M(p[3])); b.position.set(p[4], p[5], p[6]); b.castShadow = true; g.add(b) });[[-.85, 1.4], [.85, 1.4], [-.85, -1.4], [.85, -1.4]].forEach(p => { const w = new T.Mesh(new T.CylinderGeometry(.33, .33, .22, 12), M(0x111111)); w.rotation.z = Math.PI / 2; w.position.set(p[0], .33, p[1]); g.add(w) }); g.position.set(x, 0, z); scene.add(g) }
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
function wire(p, q) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new T.Vector3(p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u - 1.2 * Math.sin(Math.PI * u), p.z + (q.z - p.z) * u)) } scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x2c2c2c }))) }
[[-31, -40], [-31, -14], [-31, 4]].forEach(p => upole(p[0], p[1]));
[-.7, 0, .7].forEach(dx => { wire(new T.Vector3(-31 + dx, 9, -40), new T.Vector3(-31 + dx, 9, -14)); wire(new T.Vector3(-31 + dx, 9, -14), new T.Vector3(-31 + dx, 9, 4)) });
