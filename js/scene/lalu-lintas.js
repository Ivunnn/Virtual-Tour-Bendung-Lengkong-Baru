// ===== lalu lintas: mobil & motor; di pertigaan jembatan bisa belok kiri atau kanan =====
bikes.splice(0).forEach(b => scene.remove(b));
const NB = WX + 1.75, SB = WX - 1.75, ZE = 13.75, ZW = 10.25, ZNE = 115.75, ZNW = 112.25;    // lajur utara/selatan jembatan; lajur timur/barat jalan raya (lajur kiri)
function mkPath(pts, r) {
    const out = [new T.Vector2(pts[0][0], pts[0][1])];
    for (let i = 1; i < pts.length - 1; i++) {
        const p0 = new T.Vector2(...pts[i - 1]), p1 = new T.Vector2(...pts[i]), p2 = new T.Vector2(...pts[i + 1]), d1 = p1.clone().sub(p0), d2 = p2.clone().sub(p1);
        const rr = Math.min(r, d1.length() / 2, d2.length() / 2), A = p1.clone().sub(d1.normalize().multiplyScalar(rr)), B = p1.clone().add(d2.normalize().multiplyScalar(rr));
        for (let k = 0; k <= 10; k++) { const u = k / 10, w = 1 - u; out.push(new T.Vector2(w * w * A.x + 2 * w * u * p1.x + u * u * B.x, w * w * A.y + 2 * w * u * p1.y + u * u * B.y)) }
    }
    out.push(new T.Vector2(pts[pts.length - 1][0], pts[pts.length - 1][1]));
    const c = [0]; for (let i = 1; i < out.length; i++) c.push(c[i - 1] + out[i].distanceTo(out[i - 1]));
    return { p: out, c, len: c[c.length - 1] }
}
const tmpS = { x: 0, z: 0, h: 0 };
function samp(P, s) {
    let i = 1; while (i < P.c.length - 1 && P.c[i] < s) i++;
    const t = Math.min(1, Math.max(0, (s - P.c[i - 1]) / Math.max(1e-6, P.c[i] - P.c[i - 1]))), a = P.p[i - 1], b = P.p[i];
    tmpS.x = a.x + (b.x - a.x) * t; tmpS.z = a.y + (b.y - a.y) * t; if (b.distanceTo(a) > 1e-4) tmpS.h = Math.atan2(-(b.y - a.y), b.x - a.x)
}
const VP = {
    E: [mkPath([[130, ZE], [-130, ZE]], 0), mkPath([[130, ZE], [-130, ZE]], 0), mkPath([[130, ZE], [NB, ZE], [NB, ZNW], [136, ZNW]], 4), mkPath([[130, ZE], [NB, ZE], [NB, ZNE], [-130, ZNE]], 4)],   // dari barat: lurus, atau naik jembatan lalu ke barat (Mlirip) / ke timur
    W: [mkPath([[-130, ZW], [130, ZW]], 0), mkPath([[-130, ZW], [130, ZW]], 0), mkPath([[-130, ZW], [NB, ZW], [NB, ZNW], [136, ZNW]], 5), mkPath([[-130, ZW], [NB, ZW], [NB, ZNE], [-130, ZNE]], 5)],   // dari timur
    NE: [mkPath([[136, ZNE], [-130, ZNE]], 0), mkPath([[136, ZNE], [SB, ZNE], [SB, ZE], [-130, ZE]], 4), mkPath([[136, ZNE], [SB, ZNE], [SB, ZW], [130, ZW]], 5)],   // jalan utara arah timur: lurus atau turun jembatan
    NW: [mkPath([[-130, ZNW], [136, ZNW]], 0), mkPath([[-130, ZNW], [SB, ZNW], [SB, ZE], [-130, ZE]], 5), mkPath([[-130, ZNW], [SB, ZNW], [SB, ZW], [130, ZW]], 4)]    // jalan utara arah barat (menuju Mlirip): lurus atau turun jembatan
};
const mc = {}, cm = c => mc[c] || (mc[c] = M(c)), pick = a => a[(rnd2() * a.length) | 0];
const dkM = M(0x1b1d20), rimM = M(0xb8bcc0), glowM = new T.MeshBasicMaterial({ color: 0xfff3c0 }), redM = new T.MeshBasicMaterial({ color: 0xff2a2a }), glsM = M(0x20303c, { roughness: .2, metalness: .2 });
const carCols = [0xf2f2f2, 0x1c1f24, 0xb9bec4, 0xb02a2a, 0x2a4a7a, 0x4b5057, 0x7a2b2b, 0xe8dcc0], bikeCols = [0xc02a2a, 0x2a4ac8, 0x222a33, 0xe0a020, 0x2a7a4a, 0xe8e8e8], helmCols = [0xf0f0f0, 0xc02a2a, 0x2a4ac8, 0x1c1f24, 0xe0a020];
const shirts = [0x2a4a7a, 0xb02a2a, 0x3a7a4a, 0xe8e8e8, 0xe0a020, 0x6a4a8a, 0x1c1f24, 0xd8794a], pantsC = [0x1c2430, 0x2b2f35, 0x4a4036, 0x203a5a], skins = [0xf1c9a5, 0xd9a47c, 0xb97f58, 0x8a5a3a], hairs = [0x151210, 0x2a1c14, 0x3a2a1a];
const tireG = new T.CylinderGeometry(.3, .3, .1, 14), rimG = new T.CylinderGeometry(.17, .17, .12, 10), ctG = new T.CylinderGeometry(.33, .33, .22, 14), crG = new T.CylinderGeometry(.2, .2, .24, 8);
// geometry kendaraan & pengendara dipakai ulang: kalau dibuat baru tiap spawn, memori GPU naik terus
const gc = {}, shared = (k, make) => gc[k] || (gc[k] = make());
const gBox = (...a) => shared("b" + a, () => new T.BoxGeometry(...a)), gCyl = (...a) => shared("c" + a, () => new T.CylinderGeometry(...a)), gSph = (...a) => shared("s" + a, () => new T.SphereGeometry(...a));
const mk = (g, w, hh, d, mt, x, y, z, rz) => { const o = new T.Mesh(gBox(w, hh, d), mt); o.position.set(x, y, z); if (rz) o.rotation.z = rz; o.castShadow = true; g.add(o); return o };
function wheel(g, x, y, z, tg, rg, wl) { const hd = new T.Group(); hd.position.set(x, y, z); const t = new T.Mesh(tg, dkM), r = new T.Mesh(rg, rimM); t.rotation.x = r.rotation.x = Math.PI / 2; t.castShadow = true; hd.add(t, r); g.add(hd); wl.push(hd) }
function mkPerson(o) {
    const g = new T.Group(), L = [], A = [];
    const seg = (r1, r2, len, c) => { const q = new T.Mesh(gCyl(r1, r2, len, 6), cm(c)); q.position.y = -len / 2; q.castShadow = true; return q };
    [-.1, .1].forEach(z => {
        const th = new T.Group(); th.position.set(0, .86, z); th.add(seg(.075, .06, .43, o.pants));
        const sh = new T.Group(); sh.position.y = -.43; sh.add(seg(.06, .05, .43, o.pants));
        const ft = new T.Mesh(gBox(.26, .07, .11), dkM); ft.position.set(.06, -.45, 0); sh.add(ft); th.add(sh); g.add(th); L.push([th, sh])
    });
    const tr = new T.Mesh(gCyl(.19, .16, .56, 8), cm(o.shirt)); tr.scale.x = .62; tr.position.y = 1.16; tr.castShadow = true; g.add(tr);
    [-.25, .25].forEach(z => { const ar = new T.Group(); ar.position.set(0, 1.4, z); ar.add(seg(.05, .04, .6, o.shirt)); const hd = new T.Mesh(gSph(.05, 6, 5), cm(o.skin)); hd.position.y = -.62; ar.add(hd); g.add(ar); A.push(ar) });
    const hd = new T.Mesh(gSph(.12, 10, 8), cm(o.skin)); hd.position.y = 1.6; hd.castShadow = true; g.add(hd);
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
const shp = pts => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return s };
const xg = (pts, d) => { const ge = new T.ExtrudeGeometry(shp(pts), { depth: d, bevelEnabled: false }); ge.translate(0, 0, -d / 2); return ge };
const carBody = xg([[-2.1, .3], [2.1, .3], [2.12, .72], [1.5, .86], [.85, 1.38], [-1.1, 1.4], [-1.9, .96], [-2.1, .86]], 1.75), carGls = xg([[1.3, .9], [.82, 1.34], [-1.05, 1.36], [-1.72, .94]], 1.79), carRoof = xg([[.84, 1.34], [-1.07, 1.36], [-1.1, 1.43], [.78, 1.41]], 1.77);
function mkCar(col) {
    const g = new T.Group(), wl = [];[[carBody, cm(col)], [carGls, glsM], [carRoof, cm(col)]].forEach(q => { const o = new T.Mesh(q[0], q[1]); o.castShadow = true; g.add(o) });
    [[1.3, .8], [1.3, -.8], [-1.3, .8], [-1.3, -.8]].forEach(p => wheel(g, p[0], .33, p[1], ctG, crG, wl));
    [.62, -.62].forEach(z => { mk(g, .05, .14, .3, glowM, 2.13, .6, z); mk(g, .05, .12, .3, redM, -2.12, .72, z) });
    g.userData.wl = wl; g.userData.r = .33; return g
}
const veh = [], tV = { E: 1.5, W: 2.5, NE: 3.5, NW: 4.5 };
function spawnVeh(k, s0) {
    const P = pick(VP[k]); if (s0 > P.len - 5) return; let m;
    if (rnd2() < .6) {
        m = mkScooter(pick(bikeCols)); const r = mkPerson({ shirt: pick(shirts), pants: pick(pantsC), skin: pick(skins), hair: pick(hairs), helmet: pick(helmCols) });
        r.userData.L.forEach(l => { l[0].rotation.z = 1.2; l[1].rotation.z = -1.05 }); r.userData.A.forEach(a => a.rotation.z = 1.1); r.position.set(-.3, -.03, 0); m.add(r)
    } else m = mkCar(pick(carCols));
    m.position.y = .06; scene.add(m); veh.push({ m, P, s: s0 })
}
['E', 'W', 'NE', 'NW'].forEach(k => [14, 46, 80, 118, 160, 205].forEach(s => spawnVeh(k, s + rnd2() * 8)));
