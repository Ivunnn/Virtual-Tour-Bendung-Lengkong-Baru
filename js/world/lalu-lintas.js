/* Mobil, pikap, truk, dan motor yang berjalan di lajur kiri mengikuti jalan di CONFIG.roads.
 * Model dari world/model-kendaraan.js, pengendara dari world/model-orang.js.
 * Tiap kendaraan memakai LOD tiga tingkat: model rinci dari dekat, model sederhana dari jauh,
 * dan beberapa kotak saja dari sudut pandang diorama (tetap 1 draw call per kendaraan).
 * Kendaraan menjaga jarak dengan kendaraan di depannya dan berhenti bila ada penghalang (pemain) di lajurnya. */
const lalulintas = (function () {
    const pick = (a) => a[(rnd2() * a.length) | 0];
    const MK = modelKendaraan;

    // ===== varian kendaraan, dipanggang sekali =====
    const carCols = [0xf2f2f2, 0x1c1f24, 0xb9bec4, 0xb02a2a, 0x2a4a7a, 0x4b5057, 0x7a2b2b, 0xe8dcc0];
    const bikeCols = [0xc02a2a, 0x2a4ac8, 0x222a33, 0xe0a020, 0x2a7a4a, 0xe8e8e8, 0x7a4fc4];
    const helmCols = [0xf0f0f0, 0xc02a2a, 0x2a4ac8, 0x1c1f24, 0xe0a020, 0x3c9a5f];
    // pakaian NPC sengaja berbeda dari pilihan pemain: jaket, kemeja lengan panjang, dan kaos bernada lain
    const jaketCols = [0x1f2a3a, 0x5a2a2a, 0x2f4a32, 0x6a6e74, 0x8a5a2a, 0x2a3f6a, 0x111214, 0x7a1f3a];
    const kaosCols = [0xe9e4d4, 0x9ab8d8, 0xd8a8a0, 0xa8c890, 0xf0d890];
    const celanaCols = [0x1c2430, 0x2b2f35, 0x4a4036, 0x203a5a, 0x5a5a52];
    const kulitCols = [0xf1c9a5, 0xd9a47c, 0xb97f58, 0x8a5a3a];
    function orangNPC() {
        const jaket = rnd2() < 0.6, baju = jaket ? pick(jaketCols) : pick(kaosCols), helm = pick(helmCols);
        const o = modelOrang.buat({
            kulit: pick(kulitCols), baju, celana: pick(celanaCols), rambut: pick([0x151210, 0x2a1c14]),
            jaket, lenganPanjang: jaket || rnd2() < 0.5, topi: 'helmMotor', warnaTopi: helm,
        });
        o.warna = { baju, helm };
        modelOrang.poseDuduk(o, 'motor');
        o.akar.rotation.y = Math.PI / 2; // model orang menghadap +z, kendaraan menghadap +x
        return o;
    }
    /* Model paling sederhana untuk kendaraan yang jauh: beberapa kotak berwarna, lampu tetap menyala saat malam.
     * Ukurannya mengikuti model rinci (+x = depan, y = 0 di jalan). */
    const bahanMini = {};
    const BM = (warna, pijar = 0) => {
        const k = warna + '/' + pijar;
        if (!bahanMini[k]) {
            bahanMini[k] = new T.MeshStandardMaterial({ color: warna });
            bahanMini[k].userData.pijar = pijar;
        }
        return bahanMini[k];
    };
    const kotakMini = (g, x0, x1, y0, y1, l, warna, pijar) => {
        const o = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, l), BM(warna, pijar));
        o.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
        g.add(o);
    };
    const KACA = 0x22303b, KOLONG = 0x1b1d20;
    function mini(jenis, warna, o = {}) {
        const g = new T.Group();
        if (jenis === 'motor') {
            kotakMini(g, -0.95, 0.85, 0.12, 0.62, 0.3, warna);
            kotakMini(g, 0.84, 0.9, 0.62, 0.74, 0.16, 0xfff1c8, 1);
            (o.orang || []).forEach((w, i) => {
                const x = i ? -0.68 : -0.3;
                kotakMini(g, x - 0.17, x + 0.17, 0.62, 1.25, 0.4, w.baju);
                kotakMini(g, x - 0.14, x + 0.14, 1.25, 1.55, 0.28, w.helm);
            });
        } else if (jenis === 'truk') {
            kotakMini(g, -3.15, 3.05, 0.15, 0.6, 1.9, KOLONG);
            kotakMini(g, 1.55, 3.05, 0.6, 2.4, 2.0, warna);
            kotakMini(g, 2.95, 3.06, 1.55, 2.2, 1.7, KACA);
            kotakMini(g, -3.15, 1.4, 0.6, 3.08, 2.16, 0xe6e6e2);
            kotakMini(g, 3.04, 3.08, 0.7, 0.9, 1.7, 0xfff1c8, 1);
            kotakMini(g, -3.18, -3.14, 0.7, 0.9, 1.7, 0xd8201c, 0.8);
        } else {
            // [setengah panjang, tinggi bodi, kaca x0, kaca x1, atap]
            const U = { hatchback: [2.02, 0.95, -1.86, 1.05, 1.51], mpv: [2.23, 1.0, -2.12, 1.28, 1.75], pikap: [2.38, 1.0, -0.02, 1.3, 1.67] }[jenis];
            const [hp, tb, k0, k1, atap] = U, l = 1.7;
            kotakMini(g, -hp, hp, 0.08, 0.3, l - 0.1, KOLONG);
            kotakMini(g, -hp, hp, 0.3, tb, l, warna);
            kotakMini(g, k0, k1, tb, atap - 0.05, l - 0.14, KACA);
            kotakMini(g, k0 + 0.12, k1 - 0.15, atap - 0.06, atap, l - 0.2, warna);
            if (jenis === 'pikap' && o.muatan) kotakMini(g, -hp + 0.2, k0 - 0.15, tb, tb + 0.35, l - 0.3, 0xd9c89a);
            kotakMini(g, hp - 0.04, hp + 0.02, 0.62, 0.8, l - 0.3, 0xfff1c8, 1);
            kotakMini(g, -hp - 0.02, -hp + 0.04, 0.62, 0.8, l - 0.3, 0xd8201c, 0.8);
        }
        const ge = MK.panggang(g);
        g.traverse((m) => m.geometry && m.geometry.dispose());
        return ge;
    }
    const VAR = { motor: [], mobil: [], berat: [] };
    for (let i = 0; i < 12; i++) {
        // pengendara (dan pembonceng) diundi sekali, lalu dipakai oleh model dekat dan model jauh
        const warna = pick(bikeCols), orang = [orangNPC()];
        orang[0].akar.position.set(-0.3, 0.06, 0);
        if (rnd2() < 0.3) {
            const p = orangNPC();
            p.akar.position.set(-0.68, 0.12, 0);
            p.lengan.forEach(({ bahu, siku }) => { bahu.rotation.x = -0.5; siku.rotation.x = -0.6; });
            orang.push(p);
        }
        const dekat = MK.buatMotor(warna, true), jauh = MK.buatMotor(warna, false);
        orang.forEach((o) => dekat.add(o.akar));
        const gDekat = MK.panggang(dekat);
        orang.forEach((o) => jauh.add(o.akar)); // add() memindahkan dari model dekat
        VAR.motor.push({ dekat: gDekat, jauh: MK.panggang(jauh), mini: mini('motor', warna, { orang: orang.map((o) => o.warna) }), panjang: 1.9, lebar: 0.75 });
    }
    [['hatchback', 4], ['mpv', 4], ['pikap', 3]].forEach(([jenis, n]) => {
        for (let i = 0; i < n; i++) {
            const warna = jenis === 'pikap' ? pick([0xf2f2f2, 0x1c1f24, 0xb9bec4, 0x2a4a7a]) : pick(carCols), muatan = rnd2() < 0.6;
            const d = MK.buatMobil(jenis, warna, true, { muatan }), j = MK.buatMobil(jenis, warna, false, { muatan });
            VAR.mobil.push({ dekat: MK.panggang(d), jauh: MK.panggang(j), mini: mini(jenis, warna, { muatan }), panjang: d.userData.panjang, lebar: d.userData.lebar });
        }
    });
    [0x2a6fb0, 0xd8432f].forEach((w) => {
        const d = MK.buatTruk(w, true), j = MK.buatTruk(w, false);
        VAR.berat.push({ dekat: MK.panggang(d), jauh: MK.panggang(j), mini: mini('truk', w), panjang: d.userData.panjang, lebar: d.userData.lebar });
    });

    // ===== rute =====
    /* Lajur kiri (Indonesia). y = tinggi permukaan jalan. */
    function makePath(center, y = 0.16, lane = 1.6) {
        const p = offsetLine(center, lane), c = [0];
        for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        return { p, c, len: c[c.length - 1], y, veh: [] };
    }
    const jalan = (id) => world.roads.find((r) => r.id === id);
    const rev = (a) => [...a].reverse();
    const bendung = chaikin(CONFIG.ruteBendung), tol = jalan('tol');
    /* Potong jalan utama di titik terdekat dengan ujung jalan cabang */
    const dekat = (pts, q) => pts.reduce((b, p, i) => (Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(pts[b][0] - q[0], pts[b][1] - q[1]) ? i : b), 0);
    const sebelum = (pts, q) => pts.slice(0, dekat(pts, q) + 1), sesudah = (pts, q) => pts.slice(dekat(pts, q));
    const raya = jalan('raya').pts, utara = jalan('utara').pts;
    const [ksB, ksT, pb, sel] = ['ksBarat', 'ksTimur', 'pulauBarat', 'selatan'].map((id) => jalan(id).pts);
    const cabang = [
        [...sebelum(raya, sel[0]), ...sel],                                       // raya barat -> memutari kompleks
        [...sebelum(utara, ksB[0]), ...ksB],                                      // utara -> tepi barat Kali Surabaya
        [...rev(ksT), ...sesudah(utara, ksT[0])],                                 // tepi timur Kali Surabaya -> utara
        [...sebelum(utara, pb[0]), ...pb, ...sesudah(bendung, pb[pb.length - 1])], // utara -> pulau -> timur laut
    ].flatMap((r) => [makePath(r), makePath(rev(r))]);
    cabang.forEach((P) => (P.jeda = 2));   // jalan kecil: kendaraan lebih jarang
    const tolP = [makePath(tol.pts, tol.elevated + 0.16, 3.5), makePath(rev(tol.pts), tol.elevated + 0.16, 3.5)];
    tolP.forEach((P) => (P.tol = true));
    const routes = [
        ...[raya, utara].flatMap((pts) => [makePath(pts), makePath(rev(pts))]),
        makePath(bendung), makePath(rev(bendung)),
        ...tolP,
        ...cabang,
    ];

    // ===== kendaraan =====
    const JAUH = isTouch ? 55 : 80; // jarak pindah ke model sederhana
    const MINI = isTouch ? 110 : 160; // jarak pindah ke model kotak
    const semua = [];
    function spawn(P, s) {
        // jalan tol tidak boleh dilewati motor
        const kelas = P.tol ? (rnd2() < 0.3 ? VAR.berat : VAR.mobil) : rnd2() < 0.55 ? VAR.motor : rnd2() < 0.9 ? VAR.mobil : VAR.berat;
        const V = pick(kelas), o = new T.LOD();
        o.addLevel(new T.Mesh(V.dekat, MK.bahan), 0);
        o.addLevel(new T.Mesh(V.jauh, MK.bahan), JAUH);
        o.addLevel(new T.Mesh(V.mini, MK.bahan), MINI);
        scene.add(o);
        const maks = (P.tol ? 15 : 9) * (0.85 + rnd2() * 0.3) * (kelas === VAR.berat ? 0.85 : 1);
        const a = { o, P, s, v: maks, maks, panjang: V.panjang, lebar: V.lebar, x: 0, z: 0, fx: 1, fz: 0 };
        P.veh.push(a);
        semua.push(a);
        letakkan(a);
    }
    function letakkan(a) {
        const P = a.P;
        let i = 1;
        while (i < P.c.length - 1 && P.c[i] < a.s) i++;
        const t = (a.s - P.c[i - 1]) / Math.max(1e-6, P.c[i] - P.c[i - 1]), [ax, az] = P.p[i - 1], [bx, bz] = P.p[i];
        const L = Math.hypot(bx - ax, bz - az) || 1;
        a.x = ax + (bx - ax) * t;
        a.z = az + (bz - az) * t;
        a.fx = (bx - ax) / L;
        a.fz = (bz - az) / L;
        a.y = P.y;
        a.o.position.set(a.x, P.y, a.z);
        a.o.rotation.y = -Math.atan2(a.fz, a.fx);
    }
    routes.forEach((P) => { for (let s = P.len - 10; s > 0; s -= (90 + rnd2() * 60) * (P.jeda || 1)) spawn(P, s); });
    const timers = routes.map((_, i) => 2 + i);

    /* Penghalang dinamis (pemain dan kendaraannya): [{x, y, z, r}], diisi jelajah/mode.js tiap frame */
    const penghalang = [];

    function update(dt) {
        MK.malam = typeof tema !== 'undefined' ? tema.malam : 0;
        routes.forEach((P, i) => {
            if ((timers[i] -= dt) > 0) return;
            const akhir = P.veh[P.veh.length - 1];
            if (akhir && akhir.s < 14) { timers[i] = 1; return; } // pangkal jalan masih penuh
            spawn(P, 0);
            timers[i] = (8 + rnd2() * 7) * (P.jeda || 1);
        });
        routes.forEach((P) => {
            for (let n = 0; n < P.veh.length; n++) {
                const a = P.veh[n], depan = P.veh[n - 1];
                let tuju = a.maks;
                if (depan) {
                    const celah = depan.s - a.s - (depan.panjang + a.panjang) / 2;
                    tuju = Math.min(tuju, a.maks * Math.min(1, Math.max(0, (celah - 3) / 12)));
                }
                for (const h of penghalang) {
                    if (Math.abs(h.y - P.y) > 3) continue; // pemain di bawah jalan tol layang
                    const dx = h.x - a.x, dz = h.z - a.z, maju = dx * a.fx + dz * a.fz, samping = Math.abs(dx * a.fz - dz * a.fx);
                    if (maju > 0 && maju < 18 && samping < a.lebar / 2 + h.r + 0.5) {
                        tuju = Math.min(tuju, a.maks * Math.min(1, Math.max(0, (maju - a.panjang / 2 - h.r - 1.5) / 10)));
                    }
                }
                a.v += Math.max(-9 * dt, Math.min(3 * dt, tuju - a.v));
                a.s += a.v * dt;
            }
            while (P.veh.length && P.veh[0].s >= P.len) {
                const a = P.veh.shift();
                scene.remove(a.o);
                semua.splice(semua.indexOf(a), 1);
            }
            P.veh.forEach(letakkan);
        });
    }

    return {
        update,
        penghalang,
        /* Dorong lingkaran (p.x, p.z, jari-jari r) setinggi y keluar dari badan kendaraan (kapsul searah jalan).
         * Mengembalikan true bila bertabrakan. Kendaraan di jalan tol layang diabaikan bila y jauh berbeda. */
        dorong(p, r, y = 0) {
            let kena = false;
            for (const a of semua) {
                if (Math.abs(a.y - y) > 2.5) continue;
                const dx = p.x - a.x, dz = p.z - a.z;
                if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue;
                const ra = a.lebar / 2, ruas = Math.max(0, a.panjang / 2 - ra);
                const t = Math.max(-ruas, Math.min(ruas, dx * a.fx + dz * a.fz));
                const qx = dx - a.fx * t, qz = dz - a.fz * t, d = Math.hypot(qx, qz), min = ra + r;
                if (d >= min) continue;
                const k = d > 1e-6 ? min / d : 1;
                p.x = a.x + a.fx * t + (d > 1e-6 ? qx * k : a.fz * min);
                p.z = a.z + a.fz * t + (d > 1e-6 ? qz * k : -a.fx * min);
                kena = true;
            }
            return kena;
        },
        get jumlah() {
            return semua.length;
        },
    };
})();
const updateTraffic = lalulintas.update;
