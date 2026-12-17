/* Model orang low-poly yang dipakai bersama: karakter pemain (jelajah/karakter.js) dan pengendara NPC (world/lalu-lintas.js).
 * Tinggi 1,75 m, kaki di y = 0, menghadap +z lokal.
 * Sendi: pinggul dan lutut (kaki), bahu dan siku (lengan), pinggang (dada), dan leher (kepala).
 * Sudut positif pada pinggul = kaki ke belakang, pada lutut = betis menekuk ke belakang, pada siku negatif = lengan bawah ke depan. */
const modelOrang = (function () {
    const geo = {};
    const G = (k, buat) => geo[k] || (geo[k] = buat());
    const tabung = (r1, r2, h, n = 6) => G(`t${r1}/${r2}/${h}/${n}`, () => new T.CylinderGeometry(r1, r2, h, n));
    const bola = (r, w, h, phi = Math.PI) => G(`b${r}/${w}/${h}/${phi}`, () => new T.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, phi));
    const kotak = (w, h, d) => G(`k${w}/${h}/${d}`, () => new T.BoxGeometry(w, h, d));
    const ico = (r, d) => G(`i${r}/${d}`, () => new T.IcosahedronGeometry(r, d));
    const kerucut = (r, h, n) => G(`c${r}/${h}/${n}`, () => new T.ConeGeometry(r, h, n));

    const cacheBahan = {};
    const bahan = (warna) => cacheBahan[warna] || (cacheBahan[warna] = new T.MeshStandardMaterial({ color: warna, roughness: 0.8, flatShading: true }));

    /* opsi: warna kulit, baju, celana, rambut, sepatu, topi ('tanpa' | 'pet' | 'helmProyek' | 'caping' | 'peci' | 'helmMotor'),
     *       warnaTopi, lenganPanjang (jaket/kemeja), jaket (ritsleting di depan).
     * opsi.bahan: material yang sudah ada (pemain mengganti warnanya tanpa membuat ulang model). */
    function buat(opsi = {}) {
        const b = opsi.bahan || {};
        const mt = {
            kulit: b.kulit || bahan(opsi.kulit ?? 0xdcae86),
            baju: b.baju || bahan(opsi.baju ?? 0x2f6fd6),
            celana: b.celana || bahan(opsi.celana ?? 0x2f3e5c),
            rambut: b.rambut || bahan(opsi.rambut ?? 0x231c18),
            sepatu: b.sepatu || bahan(opsi.sepatu ?? 0x2a2622),
            mata: b.mata || bahan(0x1a1a1a),
        };
        const akar = new T.Group(), badan = new T.Group();
        akar.add(badan);
        const mesh = (g, m, x, y, z, induk) => {
            const o = new T.Mesh(g, m);
            o.position.set(x, y, z);
            o.receiveShadow = true;
            induk.add(o);
            return o;
        };
        const poros = (x, y, z, induk) => {
            const g = new T.Group();
            g.position.set(x, y, z);
            induk.add(g);
            return g;
        };

        // panggul dan kaki: paha 0,42 m, betis 0,38 m, sepatu
        mesh(tabung(0.165, 0.16, 0.14), mt.celana, 0, 0.86, 0, badan).scale.z = 0.72;
        const kaki = [-1, 1].map((s) => {
            const paha = poros(s * 0.1, 0.86, 0, badan);
            mesh(tabung(0.088, 0.075, 0.44), mt.celana, 0, -0.2, 0, paha);
            const lutut = poros(0, -0.42, 0, paha);
            mesh(tabung(0.074, 0.062, 0.4), mt.celana, 0, -0.19, 0, lutut);
            mesh(kotak(0.13, 0.08, 0.25), mt.sepatu, 0, -0.4, 0.045, lutut);
            return { paha, lutut };
        });

        // dada berporos di pinggang (y 0,9) agar bisa condong dan berputar terpisah dari panggul
        const dada = poros(0, 0.9, 0, badan);
        const jaket = !!opsi.jaket;
        mesh(tabung(jaket ? 0.214 : 0.2, jaket ? 0.172 : 0.16, 0.58), mt.baju, 0, 0.2, 0, dada).scale.z = 0.72;
        if (jaket) mesh(kotak(0.03, 0.5, 0.02), mt.sepatu, 0, 0.2, 0.152, dada);
        else mesh(tabung(0.17, 0.2, 0.05), mt.baju, 0, 0.47, 0, dada).scale.z = 0.72; // bahu membulat
        mesh(tabung(0.06, 0.065, 0.1), mt.kulit, 0, 0.53, 0, dada);

        // lengan: lengan atas 0,3 m, lengan bawah 0,26 m, tangan
        const panjang = !!opsi.lenganPanjang;
        const lengan = [-1, 1].map((s) => {
            const bahu = poros(s * 0.25, 0.43, 0, dada);
            mesh(tabung(0.075, 0.068, 0.2), mt.baju, 0, -0.08, 0, bahu);
            mesh(tabung(0.06, 0.056, 0.14), panjang ? mt.baju : mt.kulit, 0, -0.24, 0, bahu);
            const siku = poros(0, -0.3, 0, bahu);
            mesh(tabung(0.056, 0.048, 0.26), panjang ? mt.baju : mt.kulit, 0, -0.12, 0, siku);
            mesh(ico(0.058, 0), mt.kulit, 0, -0.29, 0.01, siku);
            return { bahu, siku };
        });

        // kepala
        const kepala = poros(0, 0.66, 0, dada);
        mesh(ico(0.19, 1), mt.kulit, 0, 0, 0, kepala);
        const rambut = mesh(bola(0.2, 10, 5, Math.PI * 0.52), mt.rambut, 0, 0.015, -0.02, kepala);
        [-1, 1].forEach((s) => mesh(bola(0.024, 6, 4), mt.mata, s * 0.065, 0.02, 0.172, kepala));

        // penutup kepala; hanya satu yang tampil
        const topi = {};
        const tutup = (nama, warna, bikin) => {
            const g = poros(0, 0, 0, kepala), m = b['topi_' + nama] || bahan(warna);
            bikin(g, m);
            g.visible = false;
            topi[nama] = g;
        };
        tutup('pet', opsi.warnaTopi ?? 0xd8432f, (g, m) => {
            mesh(bola(0.205, 10, 5, Math.PI * 0.5), m, 0, 0.03, 0, g);
            mesh(kotak(0.24, 0.025, 0.16), m, 0, 0.04, 0.24, g);
        });
        tutup('helmProyek', opsi.warnaTopi ?? 0xf2c230, (g, m) => {
            mesh(bola(0.218, 10, 6, Math.PI * 0.5), m, 0, 0.04, 0, g);
            mesh(tabung(0.25, 0.25, 0.025, 12), m, 0, 0.045, 0.02, g);
            mesh(kotak(0.05, 0.05, 0.38), m, 0, 0.25, 0, g);
        });
        tutup('caping', opsi.warnaTopi ?? 0xd8b96a, (g, m) => mesh(kerucut(0.44, 0.24, 12), m, 0, 0.21, 0, g));
        tutup('peci', opsi.warnaTopi ?? 0x1d1d22, (g, m) => (mesh(tabung(0.165, 0.175, 0.12, 12), m, 0, 0.12, -0.01, g).scale.z = 0.9));
        tutup('helmMotor', opsi.warnaTopi ?? 0xf0f0f0, (g, m) => {
            mesh(bola(0.235, 10, 7, Math.PI * 0.62), m, 0, 0.01, -0.01, g);
            mesh(kotak(0.3, 0.09, 0.08), mt.mata, 0, 0.02, 0.2, g).rotation.x = -0.25; // kaca helm gelap
        });
        const pakaiTopi = (nama) => {
            for (const k in topi) topi[k].visible = k === nama;
            rambut.visible = !['helmProyek', 'caping', 'helmMotor'].includes(nama);
        };
        pakaiTopi(opsi.topi || 'tanpa');

        return { akar, badan, dada, kepala, kaki, lengan, topi, rambut, bahan: mt, pakaiTopi };
    }

    /* Pose sebagai daftar sudut sendi; dipakai langsung (NPC) atau dicampur bertahap (pemain).
     * p0x/p0z/l0: pinggul dan lutut kaki ke-0; b0x/b0z/s0: bahu dan siku lengan ke-0 (dan seterusnya untuk indeks 1);
     * dx/dy: dada, kx/ky: kepala, by/bpz: geser badan, bx/bz: condong dan miring badan. */
    const KOSONG = { p0x: 0, p0z: 0, l0: 0, p1x: 0, p1z: 0, l1: 0, b0x: 0, b0z: 0, s0: 0, b1x: 0, b1z: 0, s1: 0, dx: 0, dy: 0, kx: 0, ky: 0, by: 0, bpz: 0, bx: 0, bz: 0 };
    const POSE = {
        // duduk di jok motor, kaki di dek, tangan memegang setang
        motor: { ...KOSONG, p0x: -1.25, p0z: -0.08, l0: 1.35, p1x: -1.25, p1z: 0.08, l1: 1.35, b0x: -0.95, b0z: -0.18, s0: -0.55, b1x: -0.95, b1z: 0.18, s1: -0.55, dx: 0.18 },
        // duduk di bangku perahu; tangan kanan memegang kemudi mesin tempel di belakang
        perahu: { ...KOSONG, p0x: -1.45, p0z: -0.18, l0: 1.75, p1x: -1.45, p1z: 0.18, l1: 1.75, b0x: -0.5, b0z: -0.12, s0: -1.3, b1x: 0.35, b1z: 0.35, s1: -0.9, dx: 0.05 },
    };
    function terapkanPose(o, q) {
        o.kaki.forEach(({ paha, lutut }, i) => {
            paha.rotation.set(q["p" + i + "x"], 0, q["p" + i + "z"]);
            lutut.rotation.set(q["l" + i], 0, 0);
        });
        o.lengan.forEach(({ bahu, siku }, i) => {
            bahu.rotation.set(q["b" + i + "x"], 0, q["b" + i + "z"]);
            siku.rotation.set(q["s" + i], 0, 0);
        });
        o.dada.rotation.set(q.dx, q.dy, 0);
        o.kepala.rotation.set(q.kx, q.ky, 0);
        o.badan.position.set(0, q.by, q.bpz);
        o.badan.rotation.set(q.bx, 0, q.bz);
    }
    const poseDuduk = (o, jenis = "motor") => terapkanPose(o, POSE[jenis]);

    return { buat, poseDuduk, terapkanPose, POSE, KOSONG, bahan };
})();
