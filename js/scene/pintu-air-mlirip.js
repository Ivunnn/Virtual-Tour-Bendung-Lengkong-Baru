// ===== PINTU AIR MLIRIP: pintu air Kali Surabaya di ujung barat jalan utara (mengacu foto referensi) =====
const MX = 152, MZ = 125, MCX0 = 140, MCX1 = 164;   // sumbu pintu, letak di utara jalan, tepi barat/timur saluran
const mlBlue = M(0x1c4a9a), mlRoof = M(0x1d2a40), mlGlow = M(0xbcd3ec, { roughness: .2 }), mlGray = M(0x8d9298), mlPier = M(0xa7a39a), mlWall = M(0xb9b6ad);
// saluran Kali Surabaya menuju utara: dinding beton di kedua tepi
box(.5, 1.8, 112, mlWall, MCX0 - .25, -1.8, 144); box(.5, 1.8, 112, mlWall, MCX1 + .25, -1.8, 144);
// pilar beton: 2 pilar ujung + 2 pilar tengah; 3 bentang berisi daun pintu baja biru
box(2, 8.2, 3.2, mlPier, 141, -5, MZ); box(2, 8.2, 3.2, mlPier, 163, -5, MZ); box(1.6, 8.2, 3.2, mlPier, 148.4, -5, MZ); box(1.6, 8.2, 3.2, mlPier, 155.6, -5, MZ);
[144.8, 152, 159.2].forEach(cx => {
    box(5.4, 5.2, .35, mlBlue, cx, -3.0, MZ + .2); box(5.6, .35, .7, mlBlue, cx, 2.0, MZ);
    [-1.0, .4, 1.8].forEach(yy => box(5.4, .18, .5, mlBlue, cx, yy, MZ - .15))
});
// dek baja biru + pagar kuning di atas pilar
[-1.35, 1.35].forEach(dz => box(24, .55, .3, mlBlue, MX, 3.05, MZ + dz)); box(24, .12, 2.9, mlGray, MX, 3.5, MZ);
[-1.45, 1.45].forEach(dz => { box(24, .06, .06, wYel, MX, 4.1, MZ + dz); box(24, .06, .06, wYel, MX, 4.6, MZ + dz); for (let x = 140.2; x <= 164; x += 2) box(.06, 1.0, .06, wYel, x, 3.62, MZ + dz) });
// 3 kabin biru berjendela dengan atap menjorok
[148.4, 155.6, 161.8].forEach(x => {
    box(3.0, 2.4, 2.7, mlBlue, x, 3.62, MZ); box(3.5, .16, 3.2, mlRoof, x, 6.02, MZ);
    [-.8, .8].forEach(dx => { box(.7, .6, .06, mlGlow, x + dx, 4.7, MZ - 1.38); box(.7, .6, .06, mlGlow, x + dx, 4.7, MZ + 1.38) });
    [-1.53, 1.53].forEach(sx => box(.06, .6, .7, mlGlow, x + sx, 4.7, MZ))
});
// tangga di sisi barat (naik ke utara) + bordes ke dek
// jalan di kedua tepi saluran + jembatan jalan raya Mlirip (z=134), tangga di kedua ujung pintu air
box(6, .06, 63, rd, 137, 0, 158.5); box(6, .06, 98, rd, 167, 0, 141);          // jalan tepi barat (lanjutan plaza) & tepi timur saluran
[[134.1, 158.5, 63], [139.9, 158.5, 63], [164.1, 141, 98], [169.9, 141, 98]].forEach(q => box(.1, .02, q[2], wLine, q[0], .056, q[1]));
for (let z = 129; z < 190; z += 4) box(.12, .02, 1.8, wLine, 137, .056, z + 1); for (let z = 93; z < 190; z += 4) box(.12, .02, 1.8, wLine, 167, .056, z + 1);
box(24, .5, 6, wDeck, 152, -.45, 134); plane(24, 6, wAsph, 152, .056, 134, -Math.PI / 2);   // jembatan jalan raya di utara pintu air
[130.9, 137.1].forEach(z => box(24, .02, .1, wLine, 152, .056, z)); for (let x = 141; x < 163; x += 4) box(1.8, .02, .12, wLine, x, .056, 134);
[-3.1, 3.1].forEach(dz => { box(24, .07, .07, wYel, 152, .6, 134 + dz); box(24, .07, .07, wYel, 152, 1.05, 134 + dz); for (let x = 140.2; x <= 164; x += 2) box(.07, 1.0, .07, wYel, x, .05, 134 + dz) });
[146.5, 152, 157.5].forEach(x => box(1.0, 2.0, 5.6, mlPier, x, -2.45, 134));
function mlStairs(sx) {
    const N = 14, H = 3.62, rise = H / N, run = .28;
    for (let k = 0; k < N; k++) box(1.0, .06, run, mlBlue, sx, (k + 1) * rise - .06, MZ - 1.5 - (N - k - .5) * run);
    box(2.0, .12, 2.8, mlBlue, sx, H - .12, MZ - .2);
    const SL = Math.hypot(N * run, H), sa = Math.atan2(H, N * run), szm = MZ - 1.5 - N * run / 2;
    [sx - .5, sx + .5].forEach(xx => [[.06, .3, -.15, mlBlue], [.05, .05, 1.0, wYel], [.05, .05, .5, wYel]].forEach(q => { const r = new T.Mesh(new T.BoxGeometry(q[0], q[1], SL), q[3]); r.position.set(xx, H / 2 + q[2], szm); r.rotation.x = -sa; scene.add(r) }))
}
mlStairs(139.2); mlStairs(164.8);
// jalan akses & plaza di ujung jalan utara, papan nama
box(6, .06, 15, rd, 137, 0, 119.5);
const mlT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#14349a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px Arial,sans-serif'; g.fillText('PINTU AIR MLIRIP', w / 2, 100); g.font = '600 56px Arial,sans-serif'; g.fillText('Kali Surabaya', w / 2, 192) });
const mlS = new T.Mesh(new T.PlaneGeometry(5, 1.25), new T.MeshBasicMaterial({ map: mlT })); mlS.rotation.y = -Math.PI / 2; mlS.position.set(132, 2.6, 121.5); scene.add(mlS);   // menghadap barat-ke-timur: terbaca dari jalan
[119.2, 123.8].forEach(z => cyl(.07, 2.3, m.conc, 132, 0, z, 8));
[144, 152, 160].forEach(x => bulb(x, 4.75, MZ - 1.45));
