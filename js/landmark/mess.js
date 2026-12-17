/* Mess karyawan dan bekas kolam renang */
group(() => {
const self = host;
const rd = M(0x5a5e64);
// ===== bagian timur kawasan (dari peta Google Maps): 5 rumah mess karyawan, bekas kolam renang, pagar batas =====
const MS = 2.5, mx = px => -57 - (px - 645) / MS, mz = (py, ry) => 12 - (py - ry) / MS;   // MS = piksel peta per meter (perkiraan; satu angka untuk kalibrasi)
function fenceRun(x1, z1, x2, z2, hh, step) {
    const Ln = Math.hypot(x2 - x1, z2 - z1), t2 = grid(); t2.wrapS = t2.wrapT = T.RepeatWrapping; t2.repeat.set(Ln / .8, hh / .8);
    const p = new T.Mesh(new T.PlaneGeometry(Ln, hh), new T.MeshBasicMaterial({ map: t2, transparent: true, side: T.DoubleSide }));
    p.position.set((x1 + x2) / 2, .15 + hh / 2, (z1 + z2) / 2); p.rotation.y = -Math.atan2(z2 - z1, x2 - x1); host.add(p);
    const n = Math.max(1, Math.round(Ln / step)); for (let i = 0; i <= n; i++) box(.12, hh + .2, .12, m.conc, x1 + (x2 - x1) * i / n, 0, z1 + (z2 - z1) * i / n)
}
const messGlow = M(0xbfd6ea, { roughness: .2 }), tile = M(0xa4482c), wallC = [M(0xefe6cf), M(0xe6ecef), M(0xf1e2c4)], doorC = M(0x6a3a2a), concL = M(0xb9bcbc);
const roofG = new T.ExtrudeGeometry(shp([[-4.6, 0], [4.6, 0], [0, 2.4]]), { depth: 11.2, bevelEnabled: false });
function mess(x, z, k) {   // rumah/mess karyawan ukuran sedang, menghadap utara (jalan)
    box(10, 3.2, 8, wallC[k % 3], x, 0, z); box(10.2, .35, 8.2, concL, x, 0, z);
    const r = new T.Mesh(roofG, tile); r.rotation.y = -Math.PI / 2; r.position.set(x + 5.6, 3.2, z); r.castShadow = true; host.add(r);
    [-3, 3].forEach(dx => { box(1.5, 1.2, .06, messGlow, x + dx, 1.0, z + 4.03); box(1.7, .08, .18, m.white, x + dx, .92, z + 4.1) });
    box(1.0, 2.1, .06, doorC, x, .15, z + 4.03);[-5.03, 5.03].forEach(sx => box(.06, 1.2, 1.5, messGlow, x + sx, 1.0, z));
    box(4.4, .12, 2.6, concL, x, 0, z + 5.2); box(4.6, .14, 2.8, tile, x, 2.7, z + 5.3);[-2, 2].forEach(dx => box(.18, 2.7, .18, m.white, x + dx, 0, z + 6.4));
    bulb(x, 2.6, z + 5.2); tree(x + 7.5, z - 5, 1.1)
}
[0, 1, 2, 3, 4].forEach(i => mess(-122 - i * 18, -10, i));   // satu baris rapi, jarak antar rumah sama (18 m), mulai ~65 m di timur gerbang
// jalan aspal dari jalan melingkar kantor ke mess: turun ke selatan, ke timur di selatan kolam, naik ke utara, lalu menyusuri BELAKANG (selatan) deretan rumah
box(4.5, .06, 22, rd, -57, 0, -41); box(57.5, .06, 4.5, rd, -83.5, 0, -50); box(4.5, .06, 34.5, rd, -110, 0, -35); box(99.5, .06, 4.5, rd, -157.5, 0, -20);
// depan mess: hanya akses ke jalan raya (jalur beton tiap rumah menembus pagar), tanpa sambungan ke jalan kantor
[0, 1, 2, 3, 4].forEach(i => box(3, .05, 12, concL, -122 - i * 18, 0, 2.6));
// bekas kolam renang (air hijau berlumut, pagar kawat)
const pX = -87, pZ = -24, poolW = M(0x4f7a3f, { roughness: .35, metalness: .1 });
box(28, .12, 38, concL, pX, 0, pZ);
[[17.6, .45, .8, 0, 12.4], [17.6, .45, .8, 0, -12.4]].forEach(r => box(r[0], r[1], r[2], concL, pX + r[3], .12, pZ + r[4]));[-8.4, 8.4].forEach(dx => box(.8, .45, 24, concL, pX + dx, .12, pZ));
plane(16, 24, poolW, pX, .38, pZ, -Math.PI / 2);
for (let i = 0; i < 14; i++) { const al = new T.Mesh(new T.SphereGeometry(.7 + rnd2() * .8, 7, 5), M(0x6a9a3a)); al.scale.y = .12; al.position.set(pX + (rnd2() - .5) * 14, .4, pZ + (rnd2() - .5) * 22); host.add(al) }
for (let i = 0; i < 16; i++) { const bs = new T.Mesh(new T.IcosahedronGeometry(.45 + rnd2() * .5, 0), M(0x4f8f35, { flatShading: true })); bs.position.set(pX + (rnd2() - .5) * 27, .4, pZ + (rnd2() < .5 ? -1 : 1) * (16 + rnd2() * 3)); host.add(bs) }
[[-15, -20, 15, -20], [15, -20, 15, 20], [15, 20, -15, 20], [-15, 20, -15, -20]].forEach(q => fenceRun(pX + q[0], pZ + q[1], pX + q[2], pZ + q[3], 1.6, 5));
// pagar batas kawasan penuh Perum Jasa Tirta I (garis putih pada peta) + pepohonan area timur
const WBx = mx(285), EBx = mx(1370), SBz = mz(750, 490);
fenceRun(WBx, SBz, EBx, SBz, 2, 6); fenceRun(WBx, SBz, WBx, 7.5, 2, 6); fenceRun(EBx, SBz, EBx, 7.5, 2, 6);
for (let i = 0; i < 70; i++) tree(-215 - rnd2() * 135, -90 + rnd2() * 95, 1 + rnd2() * .7);

glow(messGlow);
});
