/* Balok diorama: daratan, air bertingkat, pintu air kecil, gosong pasir, danau, dan alas.
 * Daratan dan air disusun dari garis tepi yang sama di CONFIG.tepi, jadi selalu pas tanpa celah. */
const world = {};

(function buildTerrain() {
    const B = CONFIG.bounds, W = CONFIG.water;
    const t = Object.fromEntries(Object.entries(CONFIG.tepi).map(([k, v]) => [k, chaikin(v)]));
    const rev = (a) => [...a].reverse();
    const join = (...parts) => {
        const out = [];
        parts.flat().forEach((q) => {
            const l = out[out.length - 1];
            if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 1e-6) out.push(q);
        });
        const f = out[0], l = out[out.length - 1];
        if (Math.hypot(f[0] - l[0], f[1] - l[1]) < 1e-6) out.pop();
        return out;
    };
    // sudut papan (x+ = barat, z+ = utara)
    const NW = [B.x1, B.z1], NE = [B.x0, B.z1], SW = [B.x1, B.z0], SE = [B.x0, B.z0];

    world.island = join(t.pulauSelatan, t.pulauTimur, rev(t.alurDalam));
    world.land = [
        join(t.brantasSelatan, t.brantasSelatanHilir, [SE, SW]),                                          // selatan
        join([NW], t.brantasUtaraBarat, t.ksBaratBawah, t.ksBaratAtas),                                   // barat Kali Surabaya
        join(rev(t.ksTimurAtas), rev(t.ksTimurBawah), t.brantasUtara, t.alurLuar, rev(t.anakBarat)),       // utara tengah (masjid)
        join(t.anakTimur, t.porongUtara, [NE]),                                                           // timur laut
        world.island,                                                                                     // pulau
    ];
    const water = [
        { y: W.hulu, poly: join(t.alurLuar, rev(t.anakBarat), t.anakTimur, rev(t.alurDalam), t.pulauSelatan, rev(t.brantasSelatan), t.brantasUtaraBarat, t.ksBaratBawah, rev(t.ksTimurBawah), t.brantasUtara) },
        { y: W.hilir, poly: join(t.pulauTimur, t.porongUtara, rev(t.brantasSelatanHilir)) },
        { y: W.kaliSurabaya, poly: join(t.ksBaratAtas, rev(t.ksTimurAtas)) },
    ];

    function prism(poly, top, mats) {
        const g = new T.ExtrudeGeometry(shp(poly.map(([x, z]) => [x, -z])), { depth: top + B.depth, bevelEnabled: false });
        g.rotateX(-Math.PI / 2);
        g.translate(0, -B.depth, 0);
        const o = new T.Mesh(g, mats);
        o.receiveShadow = true;
        return add(o);
    }

    const soil = M(0xb07d55, { flatShading: true });
    world.land.forEach((p) => prism(p, 0, [m.grass, soil]));
    const waterTop = bahanAir.mat, waterSide = M(0x2d7f9d, { roughness: 0.6 });
    water.forEach((w) => prism(w.poly, w.y, [waterTop, waterSide]));
    world.air = water; // dipakai core/tabrakan.js untuk berenang

    // pintu air kecil di ujung timur alur utara pulau: air hulu turun ke hilir
    (function pintuKecil(a, b) {
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx), n = 5;
        const pier = M(0xb9b6ad), door = M(0x2450c4);
        for (let i = 0; i <= n; i++) box(1.4, 4.2, 3, pier, a[0] + (dx * i) / n, -4, a[1] + (dz * i) / n).rotation.y = ang;
        for (let i = 0; i < n; i++) box(len / n - 1.4, 2.2, 0.4, door, a[0] + (dx * (i + 0.5)) / n, -3.2, a[1] + (dz * (i + 0.5)) / n).rotation.y = ang;
        box(len, 0.5, 3, pier, (a[0] + b[0]) / 2, -0.4, (a[1] + b[1]) / 2).rotation.y = ang;
    })(t.anakTimur[t.anakTimur.length - 1], t.alurDalam[t.alurDalam.length - 1]);

    const L = CONFIG.danau;
    [[1.12, 0.3, M(0xe6d6a3)], [1, 0.75, waterTop]].forEach(([s, y, mt]) => {
        const o = new T.Mesh(new T.CircleGeometry(1, 48), mt);
        o.rotation.x = -Math.PI / 2;
        o.scale.set(L.rx * s, L.rz * s, 1);
        o.position.set(L.x, y, L.z);
        o.receiveShadow = true;
        add(o);
    });

    const sand = M(0xd4bd7e, { flatShading: true });
    CONFIG.gosongPasir.forEach(([x, z, rx, rz]) => {
        const o = new T.Mesh(new T.CylinderGeometry(1, 1.15, 0.7, 14), sand);
        o.scale.set(rx, 1, rz);
        o.position.set(x, W.hilir + 0.1, z);
        o.rotation.y = 0.15;
        o.receiveShadow = true;
        add(o);
    });

    // masker jarak ke tepi untuk shader air: 0 = air terbuka, naik sampai 1 di garis tepi
    (function masker() {
        const lebar = B.x1 - B.x0, tinggi = B.z1 - B.z0, Wm = 1024, Hm = Math.round((Wm * tinggi) / lebar);
        const elips = ([x, z, rx, rz], k) => Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2;
            return [x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k];
        });
        const tex = canvasTex(Wm, Hm, (g) => {
            const jalur = (poly) => {
                g.beginPath();
                poly.forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](((x - B.x0) / lebar) * Wm, (1 - (z - B.z0) / tinggi) * Hm));
                g.closePath();
            };
            // tepi landai: garis putih tipis bertumpuk, makin dekat ke tepi makin terang
            const landai = (polys, maks) => {
                g.lineJoin = "round";
                g.strokeStyle = "rgba(255,255,255,0.12)";
                for (let w = maks; w >= 2; w -= 2) {
                    g.lineWidth = w;
                    polys.forEach((p) => { jalur(p); g.stroke(); });
                }
            };
            const darat = [...world.land, ...CONFIG.gosongPasir.map((p) => elips(p, 1.1))];
            g.fillStyle = "#000";
            g.fillRect(0, 0, Wm, Hm);
            landai(darat, 24);
            g.fillStyle = "#fff";
            darat.forEach((p) => { jalur(p); g.fill(); });
            // danau di pulau
            const danau = elips([CONFIG.danau.x, CONFIG.danau.z, CONFIG.danau.rx, CONFIG.danau.rz], 1);
            g.fillStyle = "#000";
            jalur(danau);
            g.fill();
            landai([danau], 10);
        });
        tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
        bahanAir.setMasker(tex, [B.x0, B.z0, lebar, tinggi]);
    })();

    // alas kayu + papan nama
    const w = B.x1 - B.x0, d = B.z1 - B.z0, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
    box(w + 24, 14, d + 24, M(0x5b4636), cx, -B.depth - 14, cz);
    box(w + 44, 8, d + 44, M(0x3f3027), cx, -B.depth - 22, cz);
    const plate = new T.Mesh(new T.PlaneGeometry(230, 12), new T.MeshBasicMaterial({
        map: canvasTex(2048, 107, (g, W2, H2) => {
            g.fillStyle = '#d8b76a'; g.fillRect(0, 0, W2, H2);
            g.fillStyle = '#3f3027'; g.font = '700 62px Arial, sans-serif';
            g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText('BENDUNG LENGKONG BARU  ·  MOJOKERTO', W2 / 2, H2 / 2 + 3);
        }),
    }));
    plate.rotation.y = Math.PI;
    plate.position.set(cx, -B.depth - 7, B.z0 - 12.2);
    add(plate);
})();

function diDarat(x, z) {
    return world.land.some((p) => inPolygon(x, z, p));
}
function dalamTerlarang(x, z, jarak = 0) {
    return CONFIG.terlarang.some(([x0, x1, z0, z1]) => x > x0 - jarak && x < x1 + jarak && z > z0 - jarak && z < z1 + jarak);
}
/* Benar jika titik ada di daratan, di luar jalan, danau, dan area terlarang */
function bisaDibangun(x, z, jarak) {
    const B = CONFIG.bounds, L = CONFIG.danau;
    if (x < B.x0 + jarak || x > B.x1 - jarak || z < B.z0 + jarak || z > B.z1 - jarak) return false;
    if (dalamTerlarang(x, z, jarak)) return false;
    if (((x - L.x) / (L.rx + jarak + 6)) ** 2 + ((z - L.z) / (L.rz + jarak + 5)) ** 2 < 1) return false;
    if (![[0, 0], [jarak, 0], [-jarak, 0], [0, jarak], [0, -jarak]].every(([dx, dz]) => diDarat(x + dx, z + dz))) return false;
    return !world.roads.some((r) => distToLine(x, z, r.pts) < r.width / 2 + jarak);
}
