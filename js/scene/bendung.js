// ===== BENDUNG LENGKONG BARU: jalan ke utara dari depan gerbang, 9 menara pintu air =====
const WX = -57, wConc = M(0xc9cdd0), wDark = M(0x6b6f73), wYel = M(0xe6b422), wTow = M(0x1f4fc4, { emissive: 0x0a1a40 }), wDeck = M(0x6f7379), wGlass = M(0x2a323b, { roughness: .2 });
const TWX = -51.6, TR = 4.0, wAsph = m.road, wLine = M(0xf2f2f2, { emissive: 0x555555 });
box(7, .5, 72.5, wDeck, WX, -.45, 51.75);                // dek jalur kendaraan
box(4.4, .5, 72.5, wDeck, TWX, -.45, 51.75);               // dek jalur menara (terpisah di sisi hulu)
plane(7, 72.5, wAsph, WX, .056, 51.75, -Math.PI / 2);                // aspal jembatan
// marka seragam jalan raya & jembatan: garis tepi + garis putus-putus tengah
box(500, .02, .1, wLine, -95, .056, 8.8); box(284, .02, .1, wLine, -203, .056, 15.2); box(243, .02, .1, wLine, 68.5, .056, 15.2);
for (let x = -345; x <= 190; x += 4) { if (x > -64 && x < -50) continue; box(1.8, .02, .12, wLine, x, .056, 12) }
for (let z = 20; z < 87; z += 4) box(.12, .02, 1.8, wLine, WX, .056, z);
[-3.3, 3.3].forEach(dx => box(.1, .02, 72.5, wLine, WX + dx, .056, 51.75));
box(11, 2.7, 8.5, wConc, -55, -3, 25.25); box(11, 2.7, 8.5, wConc, -55, -3, 84.25); box(11, 2.7, 1.5, wConc, -55, -3, 79.4);
const wTeal = M(0x2a7490, { emissive: 0x08202c }), wCol = M(0xb8aa96), wRoof = M(0x4f6f78), wDoor = M(0x1d3b44), wBlue = M(0x1f5fd0, { emissive: 0x081a40 });
// rumah pintu air: kabin teal berjendela, atap menjorok, di atas kolom beton tinggi
// tangga baja: menara paling selatan (st='S') di sisi selatan, menara paling utara (st='N') di sisi utara
function weirTower(z, st) {
    const cx = TWX, R = TR;
    box(2.0, 3.15 + R, 2.0, wCol, cx, .05, z);
    box(3.1, .2, 3.3, wCol, cx, 3.2 + R, z);
    box(2.8, 1.0, 3.0, wTeal, cx, 3.4 + R, z);
    box(2.86, .95, 3.06, wGlass, cx, 4.4 + R, z);
    [[-1.43, -1.53], [1.43, -1.53], [-1.43, 1.53], [1.43, 1.53]].forEach(p => box(.1, .95, .1, wTeal, cx + p[0], 4.4 + R, z + p[1]));
    box(3.7, .16, 3.9, wRoof, cx, 5.35 + R, z); box(3.3, .08, 3.5, wTeal, cx, 5.51 + R, z);
    box(.7, .95, .05, wDoor, cx, 3.4 + R, z - 1.51); box(.7, .95, .05, wDoor, cx, 3.4 + R, z + 1.51);
    if (st) {
        const s = st === 'S' ? -1 : 1, H = 3.35 + R, N = 26, rise = H / N, run = .27, B = 9.2;
        for (let k = 0; k < N; k++) box(.9, .05, run, wTeal, cx, .05 + (k + 1) * rise - .05, z + s * (B - (k + .5) * run));
        const L = Math.hypot(N * run, H), ang = Math.atan2(H, N * run), zm = z + s * (B - N * run / 2), ym = .05 + H / 2;
        [cx - .45, cx + .45].forEach(xx => {
            [[.3, -.15], [.05, 1.0], [.05, .5]].forEach(q => { const r = new T.Mesh(new T.BoxGeometry(q[0] > .1 ? .06 : .05, q[0], L), wTeal); r.position.set(xx, ym + q[1], zm); r.rotation.x = s * ang; scene.add(r) })
        })
    }
}
// platform seperti jembatan kecil penghubung antar menara (setinggi lantai kabin)
function weirLink(z) {
    const cx = TWX, zc = z + 3, R = TR;
    box(1.5, .18, 2.9, wTeal, cx, 3.22 + R, zc);
    [-.7, .7].forEach(dx => { box(.05, .05, 2.9, wTeal, cx + dx, 3.9 + R, zc); box(.05, .05, 2.9, wTeal, cx + dx, 4.4 + R, zc);[-1.35, 0, 1.35].forEach(o => box(.05, 1.0, .05, wTeal, cx + dx, 3.4 + R, zc + o)) })
}
function wingWall(xmax, zTop, zBot) {
    const s = new T.Shape(); s.moveTo(zTop, .4); s.lineTo(zBot, -2.7); s.lineTo(zBot, -3.1); s.lineTo(zTop, -3.1);
    const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .35, bevelEnabled: false }), wConc); o.rotation.y = -Math.PI / 2; o.position.set(xmax, 0, 0); o.castShadow = o.receiveShadow = true; scene.add(o)
}
[-60.5, -49.05].forEach(xm => { wingWall(xm, 20.5, 28.7); wingWall(xm, 88.5, 80.3) });
for (let i = 0; i < 9; i++) {
    const z = 30 + i * 6;
    box(11, 5.05, 1.4, wConc, -55, -5.5, z);
    [-2.85, 2.85].forEach(dx => box(.08, 2.6, .5, wDark, WX + dx, -3.2, z));
    if (i < 8) box(.3, 2.9, 4.6, wBlue, WX, -3.2, z + 3);
    weirTower(z, i === 0 ? 'S' : i === 8 ? 'N' : ''); if (i < 8) weirLink(z);


}
[-3.5, 3.5, 7.5].forEach(dx => { box(.07, .07, 71.5, wYel, WX + dx, .55, 52.25); box(.07, .07, 71.5, wYel, WX + dx, 1.0, 52.25); for (let z = 17; z <= 87.5; z += 2) box(.08, 1.0, .08, wYel, WX + dx, .05, z) });
{ // pagar kawat pemisah antara jalur kendaraan dan jalur menara
    const ft2 = grid(); ft2.wrapS = ft2.wrapT = T.RepeatWrapping; ft2.repeat.set(71.5 / .8, 1.6 / .8);
    const fp = new T.Mesh(new T.PlaneGeometry(71.5, 1.6), new T.MeshBasicMaterial({ map: ft2, transparent: true, side: T.DoubleSide }));
    fp.rotation.y = Math.PI / 2; fp.position.set(WX + 3.5, .85, 52.25); scene.add(fp);
    for (let z = 16.5; z <= 88; z += 3) box(.12, 1.7, .12, wYel, WX + 3.5, .05, z); box(.1, .1, 71.5, wYel, WX + 3.5, 1.65, 52.25)
}
plane(560, Math.hypot(7, 3), emb.material, -140, -1.5, 84.5, -Math.PI / 2 - a); plane(36, Math.hypot(7, 3), emb.material, 182, -1.5, 84.5, -Math.PI / 2 - a);   // celah x 140..164 = muara saluran Kali Surabaya
plane(560, 112, m.grass, -140, 0, 144, -Math.PI / 2); plane(36, 112, m.grass, 182, 0, 144, -Math.PI / 2);
