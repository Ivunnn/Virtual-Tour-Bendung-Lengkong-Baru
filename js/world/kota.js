/* Kampung, pabrik, pengolahan air, sawah, masjid, dan pepohonan. Semuanya diacak dengan seed tetap. */
(function buildTown() {
    const K = CONFIG.kota, B = CONFIG.bounds;
    const r = rng(31);
    const pick = (a) => a[(r() * a.length) | 0];
    const walls = [0xfbf3e2, 0xf3e3c8, 0xe8efe9, 0xf7e0d6, 0xe3eaf2].map((c) => M(c));
    const roofs = [0xd9694c, 0xc4553d, 0xe58a5a, 0xa94f3f, 0x8f6b5e].map((c) => M(c, { flatShading: true }));
    const win = glow(M(0x54708a), 0xffc96e), winDark = M(0x54708a);
    const roofG = new T.ExtrudeGeometry(shp([[-0.6, 0], [0.6, 0], [0, 1]]), { depth: 1.14, bevelEnabled: false });
    roofG.translate(0, 0, -0.57);
    const pusat = ([x0, x1, z0, z1]) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 });

    // area khusus: tidak diisi rumah
    const P2 = K.pengolahan, [mx, mz] = K.masjid;
    const khusus = [...K.pabrik, ...K.sawah, ...K.hutan, ...P2.kolam, ...P2.gedung, [P2.tangki[0] - 14, P2.tangki[0] + 14, P2.tangki[1] - 14, P2.tangki[1] + 14]];
    const bebas = (x, z, j) => !khusus.some(([x0, x1, z0, z1]) => x > x0 - j && x < x1 + j && z > z0 - j && z < z1 + j);

    function house(x, z, rot) {
        const w = 7 + r() * 3.5, d = 7 + r() * 3, h = 3.2 + (r() < 0.22 ? 2.8 : 0) + r() * 0.8;
        const g = group(() => {
            box(w, h, d, pick(walls), 0, 0, 0);
            const roof = new T.Mesh(roofG, pick(roofs));
            roof.scale.set(w, 2.2 + r(), d);
            roof.position.y = h;
            roof.castShadow = roof.receiveShadow = true;
            add(roof);
            const wm = r() < 0.65 ? win : winDark;
            [-1, 1].forEach((s) => box(w * 0.55, 1.1, 0.12, wm, 0, h * 0.42, s * (d / 2 + 0.04)));
        }, x, z);
        g.rotation.y = rot;
    }

    // kampung: isi seluruh daratan yang masih kosong
    for (let x = B.x0 + 8; x < B.x1 - 6; x += 14.5) {
        for (let z = B.z0 + 8; z < B.z1 - 6; z += 13.5) {
            const px = x + (r() - 0.5) * 3, pz = z + (r() - 0.5) * 3, roll = r(), rot = (r() - 0.5) * 0.25 + (r() < 0.3 ? Math.PI / 2 : 0);
            if (!bebas(px, pz, 6) || inPolygon(px, pz, world.island) || !bisaDibangun(px, pz, 7)) continue;
            if (roll < 0.13) tree(px, pz, 1.5 + r());
            else house(px, pz, rot);
        }
    }

    // pabrik beratap gergaji
    const shed = M(0xd5dce2, { flatShading: true }), shedRoof = M(0x8fa3b3, { flatShading: true });
    K.pabrik.map(pusat).forEach((p) => {
        box(p.w, 11, p.d, shed, p.x, 0, p.z);
        const n = Math.max(1, Math.round(p.w / 16)), sw = p.w / n;
        for (let i = 0; i < n; i++) {
            const roof = new T.Mesh(roofG, shedRoof);
            roof.scale.set(sw / 1.2, 4, p.d / 1.14);
            roof.position.set(p.x - p.w / 2 + sw * (i + 0.5), 11, p.z);
            roof.castShadow = roof.receiveShadow = true;
            add(roof);
        }
    });

    // instalasi pengolahan: kolam pasir, tangki bundar, gedung
    const conc = M(0xc4c6c4), sandBed = M(0xd9c08a), clear = M(0x6fbfc4, { roughness: 0.4 });
    P2.kolam.map(pusat).forEach((p) => {
        box(p.w, 1.2, p.d, conc, p.x, 0, p.z);
        box(p.w - 3, 0.1, p.d - 3, sandBed, p.x, 1.2, p.z);
    });
    cyl(12, 3.5, conc, P2.tangki[0], 0, P2.tangki[1], 32);
    cyl(11, 0.1, clear, P2.tangki[0], 3.5, P2.tangki[1], 32);
    P2.gedung.map(pusat).forEach((p) => box(p.w, 6, p.d, m.white, p.x, 0, p.z));

    // sawah
    const petak = [0xc7dd6b, 0xa9cf5f, 0xe2d670, 0x8fbf58].map((c) => M(c));
    K.sawah.forEach(([x0, x1, z0, z1]) => {
        for (let x = x0 + 3; x + 30 <= x1; x += 34) {
            for (let z = z0 + 3; z + 24 <= z1; z += 28) {
                if (diDarat(x + 15, z + 12) && bisaDibangun(x + 15, z + 12, 1)) box(31, 0.35, 25, pick(petak), x + 15, 0, z + 12);
            }
        }
    });

    // Masjid Darussalam
    group(() => {
        const dome = M(0x2f9e73, { flatShading: true }), wall = M(0xfffaf0);
        box(34, 9, 28, wall, 0, 0, 0);
        box(24, 4, 20, wall, 0, 9, 0);
        const d = new T.Mesh(new T.SphereGeometry(9.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), dome);
        d.position.y = 13;
        d.castShadow = true;
        add(d);
        cyl(1.7, 25, wall, 20, 0, -11, 10);
        cyl(2.5, 2, wall, 20, 19, -11, 10);
        const cap = new T.Mesh(new T.ConeGeometry(2.6, 6, 10), dome);
        cap.position.set(20, 28, -11);
        cap.castShadow = true;
        add(cap);
        [-10, 0, 10].forEach((x) => box(5, 5, 0.3, win, x, 2, -14.1));
    }, mx, mz);

    // rimbun: pulau dan hutan kecil di simpang susun tol
    const rimbun = (x0, x1, z0, z1, cek) => {
        for (let x = x0; x < x1; x += 13) {
            for (let z = z0; z < z1; z += 12) {
                const px = x + (r() - 0.5) * 10, pz = z + (r() - 0.5) * 9, roll = r(), s = 1.5 + r() * 1.3, h = 7 + r() * 4;
                if (roll < 0.15 || !cek(px, pz) || !bisaDibangun(px, pz, 4)) continue;
                if (roll < 0.3) palm(px, pz, h);
                else tree(px, pz, s);
            }
        }
    };
    const I = world.island, xs = I.map((p) => p[0]), zs = I.map((p) => p[1]);
    rimbun(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), (x, z) => inPolygon(x, z, I));
    K.hutan.forEach(([x0, x1, z0, z1]) => rimbun(x0, x1, z0, z1, () => true));
})();
