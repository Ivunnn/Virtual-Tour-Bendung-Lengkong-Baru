// ===== pepohonan rindang di sekitar kantor dan di seberang sungai =====
const crownG1 = new T.IcosahedronGeometry(1, 1), crownG0 = new T.IcosahedronGeometry(1, 0), trunkG = new T.CylinderGeometry(.28, .45, 1, 6), trunkM = M(0x5a4332);
const greens = [0x3f7a2c, 0x4a8a30, 0x5a9a30, 0x2f6a28, 0x6aa536].map(c => M(c, { flatShading: true }));
function bigTree(x, z, s, far) {
    const g = new T.Group(), th = (3.0 + rnd2() * .8) * s;
    const tr = new T.Mesh(trunkG, trunkM); tr.scale.set(s, th, s); tr.position.y = th / 2; tr.castShadow = !far; g.add(tr);
    const cg = far ? crownG0 : crownG1, n = far ? 4 : 6, cy = th + .6 * s;
    for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + rnd2(), rr = (1.1 + rnd2() * 1.1) * s, c = new T.Mesh(cg, greens[(rnd2() * greens.length) | 0]);
        c.scale.set((1.9 + rnd2() * .8) * s, (1.3 + rnd2() * .5) * s, (1.9 + rnd2() * .8) * s); c.position.set(Math.cos(a) * rr, cy + rnd2() * .9 * s, Math.sin(a) * rr); c.castShadow = !far; g.add(c)
    }
    const top = new T.Mesh(cg, greens[(rnd2() * greens.length) | 0]); top.scale.set(2.3 * s, 1.7 * s, 2.3 * s); top.position.y = cy + 1.2 * s; top.castShadow = !far; g.add(top);
    g.position.set(x, 0, z); scene.add(g)
}
// area terlarang: bangunan, jalan, parkir, selasar, gerbang, jalan bendung (x1, x2, z1, z2)
const NOGO = [[-13, 30, -33, 6], [18, 44, -18, 2], [-60, -12, -32.5, -27.5], [-17.5, -12.5, -33, 5], [-59.5, -54.5, -33, 5], [-60, -12, -.5, 4.5], [-24.5, -16.5, -28, -13], [-18, -9.5, -40, -32], [-64, -52, 3, 9], [-61, -48, 15, 125], [-41, -16, 13, 22], [-200, 200, 6.5, 17], [-420, 200, 108, 120]];
function plant(x0, x1, z0, z1, sx, sz, s0, s1, far, keep) {
    for (let x = x0; x <= x1; x += sx) for (let z = z0; z <= z1; z += sz) {
        const px = x + (rnd2() - .5) * sx * .7, pz = z + (rnd2() - .5) * sz * .7, s = s0 + rnd2() * (s1 - s0);
        if (keep !== undefined && rnd2() > keep) continue;
        if (NOGO.some(r => px > r[0] - 2 && px < r[1] + 2 && pz > r[2] - 2 && pz < r[3] + 2)) continue;
        bigTree(px, pz, s, far)
    }
}
plant(-12, 60, -52, -36, 10, 9, 1.0, 1.5, false);   // belakang kantor
plant(30, 62, -34, -18, 10, 8, 1.0, 1.4, false);    // sisi barat bangunan belakang
plant(-52, -22, -26, -3, 9, 8, .9, 1.3, false);     // taman dalam jalan melingkar
plant(14, 60, 2.5, 5.5, 10, 3, .9, 1.2, false);     // depan kantor, sisi barat
plant(-72, -62, -28, -4, 8, 8, 1.0, 1.4, false);    // luar jalan melingkar
plant(-155, 110, 96, 175, 11, 10, 1.1, 1.9, true, .55); // seberang sungai
