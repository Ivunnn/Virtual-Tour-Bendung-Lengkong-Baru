/* Mobil dan motor yang berjalan di lajur kiri mengikuti jalan di CONFIG.roads. */
const updateTraffic = (function () {
const mc = {}, cm = c => mc[c] || (mc[c] = M(c)), pick = a => a[(rnd2() * a.length) | 0];
const dkM = M(0x1b1d20), rimM = M(0xb8bcc0), glowM = new T.MeshBasicMaterial({ color: 0xfff3c0 }), redM = new T.MeshBasicMaterial({ color: 0xff2a2a }), glsM = M(0x20303c, { roughness: .2, metalness: .2 });
const carCols = [0xf2f2f2, 0x1c1f24, 0xb9bec4, 0xb02a2a, 0x2a4a7a, 0x4b5057, 0x7a2b2b, 0xe8dcc0], bikeCols = [0xc02a2a, 0x2a4ac8, 0x222a33, 0xe0a020, 0x2a7a4a, 0xe8e8e8], helmCols = [0xf0f0f0, 0xc02a2a, 0x2a4ac8, 0x1c1f24, 0xe0a020];
const shirts = [0x2a4a7a, 0xb02a2a, 0x3a7a4a, 0xe8e8e8, 0xe0a020, 0x6a4a8a, 0x1c1f24, 0xd8794a], pantsC = [0x1c2430, 0x2b2f35, 0x4a4036, 0x203a5a], skins = [0xf1c9a5, 0xd9a47c, 0xb97f58, 0x8a5a3a], hairs = [0x151210, 0x2a1c14, 0x3a2a1a];
const tireG = new T.CylinderGeometry(.3, .3, .1, 14), rimG = new T.CylinderGeometry(.17, .17, .12, 10), ctG = new T.CylinderGeometry(.33, .33, .22, 14), crG = new T.CylinderGeometry(.2, .2, .24, 8);
// geometry kendaraan & pengendara dipakai ulang: kalau dibuat baru tiap spawn, memori GPU naik terus
const gc = {}, shared = (k, make) => gc[k] || (gc[k] = make());
const gBox = (...a) => shared("b" + a, () => new T.BoxGeometry(...a)), gCyl = (...a) => shared("c" + a, () => new T.CylinderGeometry(...a)), gSph = (...a) => shared("s" + a, () => new T.SphereGeometry(...a));
const mk = (g, w, hh, d, mt, x, y, z, rz) => { const o = new T.Mesh(gBox(w, hh, d), mt); o.position.set(x, y, z); if (rz) o.rotation.z = rz;  g.add(o); return o };
function wheel(g, x, y, z, tg, rg, wl) { const hd = new T.Group(); hd.position.set(x, y, z); const t = new T.Mesh(tg, dkM), r = new T.Mesh(rg, rimM); t.rotation.x = r.rotation.x = Math.PI / 2;  hd.add(t, r); g.add(hd); wl.push(hd) }
function mkPerson(o) {
    const g = new T.Group(), L = [], A = [];
    const seg = (r1, r2, len, c) => { const q = new T.Mesh(gCyl(r1, r2, len, 6), cm(c)); q.position.y = -len / 2;  return q };
    [-.1, .1].forEach(z => {
        const th = new T.Group(); th.position.set(0, .86, z); th.add(seg(.075, .06, .43, o.pants));
        const sh = new T.Group(); sh.position.y = -.43; sh.add(seg(.06, .05, .43, o.pants));
        const ft = new T.Mesh(gBox(.26, .07, .11), dkM); ft.position.set(.06, -.45, 0); sh.add(ft); th.add(sh); g.add(th); L.push([th, sh])
    });
    const tr = new T.Mesh(gCyl(.19, .16, .56, 8), cm(o.shirt)); tr.scale.x = .62; tr.position.y = 1.16;  g.add(tr);
    [-.25, .25].forEach(z => { const ar = new T.Group(); ar.position.set(0, 1.4, z); ar.add(seg(.05, .04, .6, o.shirt)); const hd = new T.Mesh(gSph(.05, 6, 5), cm(o.skin)); hd.position.y = -.62; ar.add(hd); g.add(ar); A.push(ar) });
    const hd = new T.Mesh(gSph(.12, 10, 8), cm(o.skin)); hd.position.y = 1.6;  g.add(hd);
    if (o.helmet) { const hm = new T.Mesh(gSph(.15, 10, 8), cm(o.helmet)); hm.position.set(-.01, 1.63, 0); hm.scale.y = .9; g.add(hm); const vz = new T.Mesh(gBox(.05, .07, .2), dkM); vz.position.set(.12, 1.6, 0); g.add(vz) }
    else { const hr = new T.Mesh(gSph(.13, 10, 8, 0, Math.PI * 2, 0, Math.PI * .55), cm(o.hair)); hr.position.set(-.015, 1.62, 0); g.add(hr) }
    g.userData.L = L; g.userData.A = A; return g
}
function mkScooter(col) {   // skuter matic ala Indonesia
    const g = new T.Group(), wl = [], c = cm(col);
    wheel(g, .62, .3, 0, tireG, rimG, wl); wheel(g, -.58, .3, 0, tireG, rimG, wl);
    mk(g, .75, .06, .34, dkM, 0, .3, 0); mk(g, .06, .62, .36, c, .36, .68, 0, -.25); mk(g, .5, .32, .3, c, -.4, .6, 0); mk(g, .55, .1, .3, dkM, -.28, .8, 0);
    mk(g, .06, .55, .06, dkM, .55, .62, 0, -.3); mk(g, .06, .06, .58, dkM, .42, 1.1, 0); mk(g, .05, .12, .2, glowM, .5, .98, 0); mk(g, .05, .08, .16, redM, -.68, .72, 0);
    g.userData.wl = wl; g.userData.r = .3; return g
}
const xg = (pts, d) => { const ge = new T.ExtrudeGeometry(shp(pts), { depth: d, bevelEnabled: false }); ge.translate(0, 0, -d / 2); return ge };
const carBody = xg([[-2.1, .3], [2.1, .3], [2.12, .72], [1.5, .86], [.85, 1.38], [-1.1, 1.4], [-1.9, .96], [-2.1, .86]], 1.75), carGls = xg([[1.3, .9], [.82, 1.34], [-1.05, 1.36], [-1.72, .94]], 1.79), carRoof = xg([[.84, 1.34], [-1.07, 1.36], [-1.1, 1.43], [.78, 1.41]], 1.77);
function mkCar(col) {
    const g = new T.Group(), wl = [];[[carBody, cm(col)], [carGls, glsM], [carRoof, cm(col)]].forEach(q => { const o = new T.Mesh(q[0], q[1]);  g.add(o) });
    [[1.3, .8], [1.3, -.8], [-1.3, .8], [-1.3, -.8]].forEach(p => wheel(g, p[0], .33, p[1], ctG, crG, wl));
    [.62, -.62].forEach(z => { mk(g, .05, .14, .3, glowM, 2.13, .6, z); mk(g, .05, .12, .3, redM, -2.12, .72, z) });
    g.userData.wl = wl; g.userData.r = .33; return g
}

/* Lajur kiri (Indonesia). y = tinggi permukaan jalan. */
function makePath(center, y = 0.16, lane = 1.6) {
    const p = offsetLine(center, lane), c = [0];
    for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return { p, c, len: c[c.length - 1], y };
}
const jalan = (id) => world.roads.find((r) => r.id === id);
const rev = (a) => [...a].reverse();
const bendung = chaikin(CONFIG.ruteBendung), tol = jalan("tol");
/* Potong jalan utama di titik terdekat dengan ujung jalan cabang */
const dekat = (pts, q) => pts.reduce((b, p, i) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(pts[b][0] - q[0], pts[b][1] - q[1]) ? i : b), 0);
const sebelum = (pts, q) => pts.slice(0, dekat(pts, q) + 1), sesudah = (pts, q) => pts.slice(dekat(pts, q));
const raya = jalan("raya").pts, utara = jalan("utara").pts;
const [ksB, ksT, pb, sel] = ["ksBarat", "ksTimur", "pulauBarat", "selatan"].map((id) => jalan(id).pts);
const cabang = [
    [...sebelum(raya, sel[0]), ...sel],                                       // raya barat -> memutari kompleks
    [...sebelum(utara, ksB[0]), ...ksB],                                      // utara -> tepi barat Kali Surabaya
    [...rev(ksT), ...sesudah(utara, ksT[0])],                                 // tepi timur Kali Surabaya -> utara
    [...sebelum(utara, pb[0]), ...pb, ...sesudah(bendung, pb[pb.length - 1])], // utara -> pulau -> timur laut
].flatMap((r) => [makePath(r), makePath(rev(r))]);
cabang.forEach((P) => (P.jeda = 2));   // jalan kecil: kendaraan lebih jarang
const routes = [
    ...[raya, utara].flatMap((pts) => [makePath(pts), makePath(rev(pts))]),
    makePath(bendung), makePath(rev(bendung)),
    makePath(tol.pts, tol.elevated + 0.16, 3.5), makePath(rev(tol.pts), tol.elevated + 0.16, 3.5),
    ...cabang,
];
// Tiap varian kendaraan dipanggang menjadi satu mesh berwarna per-vertex: 1 draw call per kendaraan.
const vehMat = M(0xffffff, { vertexColors: true });
function bake(model) {
    const pos = [], nor = [], col = [];
    model.updateMatrixWorld(true);
    model.traverse((o) => {
        if (!o.isMesh) return;
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
        const c = o.material.color;
        pos.push(...g.attributes.position.array);
        nor.push(...g.attributes.normal.array);
        for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return g;
}
const motor = Array.from({ length: 12 }, () => {
    const v = mkScooter(pick(bikeCols));
    const r = mkPerson({ shirt: pick(shirts), pants: pick(pantsC), skin: pick(skins), hair: pick(hairs), helmet: pick(helmCols) });
    r.userData.L.forEach((l) => { l[0].rotation.z = 1.2; l[1].rotation.z = -1.05; });
    r.userData.A.forEach((a) => (a.rotation.z = 1.1));
    r.position.set(-0.3, -0.03, 0);
    v.add(r);
    return bake(v);
});
const mobil = carCols.map((c) => bake(mkCar(c)));
const veh = [];
function spawn(P, s) {
    const v = new T.Mesh(pick(rnd2() < 0.6 ? motor : mobil), vehMat);
    scene.add(v);
    veh.push({ m: v, P, s });
}
routes.forEach((P) => { for (let s = 10; s < P.len; s += (90 + rnd2() * 60) * (P.jeda || 1)) spawn(P, s); });
const timers = routes.map((_, i) => 2 + i);
return function (dt) {
    timers.forEach((v, i) => {
        if ((timers[i] -= dt) <= 0) { spawn(routes[i], 0); timers[i] = (8 + rnd2() * 7) * (routes[i].jeda || 1); }
    });
    for (let n = veh.length - 1; n >= 0; n--) {
        const a = veh[n], P = a.P;
        a.s += 9 * dt;
        if (a.s >= P.len) { scene.remove(a.m); veh.splice(n, 1); continue; }
        let i = 1;
        while (i < P.c.length - 1 && P.c[i] < a.s) i++;
        const t = (a.s - P.c[i - 1]) / Math.max(1e-6, P.c[i] - P.c[i - 1]), [ax, az] = P.p[i - 1], [bx, bz] = P.p[i];
        a.m.position.set(ax + (bx - ax) * t, P.y, az + (bz - az) * t);
        a.m.rotation.y = -Math.atan2(bz - az, bx - ax);
    }
};
})();
