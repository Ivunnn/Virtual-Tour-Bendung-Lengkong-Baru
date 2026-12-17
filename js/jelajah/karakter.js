/* Karakter pemain untuk mode jelajah. Model dari world/model-orang.js (sama dengan pengendara NPC, pakaian berbeda).
 * Warna kulit, baju, celana, dan penutup kepala bisa dipilih.
 * Animasi prosedural dengan pencampuran bobot: diam, jalan/lari (langkah dihitung dari jarak tempuh), melayang,
 * mendarat, berenang, dan duduk di motor atau perahu. Bobot dihaluskan sehingga perpindahan gerak tidak patah-patah. */
const karakter = (function () {
    const PILIHAN = {
        kulit: [0xf3cfae, 0xdcae86, 0xbb8762, 0x8f5d3d, 0x5f3b27],
        baju: [0x2f6fd6, 0xd8432f, 0xf2b134, 0x3c9a5f, 0xf4f1e8, 0x7a4fc4, 0xf07f2e, 0x2b2f36],
        celana: [0x2f3e5c, 0x3a3a3d, 0x8b6f4e, 0x55613a, 0xd9d2c0],
        topi: ['Tanpa', 'Topi pet', 'Helm proyek', 'Caping', 'Peci'],
    };
    const NAMA_TOPI = ['tanpa', 'pet', 'helmProyek', 'caping', 'peci'];
    const bahan = (w) => new T.MeshStandardMaterial({ color: w, roughness: 0.8, flatShading: true });
    const mt = {
        kulit: bahan(0xdcae86), baju: bahan(0x2f6fd6), celana: bahan(0x2f3e5c), rambut: bahan(0x231c18), sepatu: bahan(0x2a2622), mata: bahan(0x1a1a1a),
        topi_pet: bahan(0xd8432f), topi_helmProyek: bahan(0xf2c230), topi_caping: bahan(0xd8b96a), topi_peci: bahan(0x1d1d22),
    };
    const o = modelOrang.buat({ bahan: mt });
    const akar = o.akar;

    // bayangan bulat: peta bayangan hanya dihitung sekali, jadi karakter tidak bisa membuat bayangan sendiri
    const bayang = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
        map: canvasTex(64, 64, (g) => {
            const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            gr.addColorStop(0, 'rgba(0,0,0,.45)');
            gr.addColorStop(0.6, 'rgba(0,0,0,.25)');
            gr.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = gr;
            g.fillRect(0, 0, 64, 64);
        }),
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    }));
    akar.visible = bayang.visible = false;
    scene.add(akar, bayang);

    // ===== pilihan tersimpan =====
    const KUNCI = 'jelajah.karakter';
    let pilihan = { kulit: 1, baju: 0, celana: 0, topi: 2 }, tersimpan = false;
    try {
        const s = JSON.parse(localStorage.getItem(KUNCI));
        if (s) { pilihan = { ...pilihan, ...s }; tersimpan = true; }
    } catch (e) { /* localStorage tidak tersedia: pakai bawaan */ }
    function terapkan() {
        mt.kulit.color.setHex(PILIHAN.kulit[pilihan.kulit]);
        mt.baju.color.setHex(PILIHAN.baju[pilihan.baju]);
        mt.celana.color.setHex(PILIHAN.celana[pilihan.celana]);
        o.pakaiTopi(NAMA_TOPI[pilihan.topi]);
    }
    terapkan();

    // ===== animasi =====
    const P = modelOrang.POSE, KOSONG = modelOrang.KOSONG;
    const kunci = Object.keys(KOSONG);
    const pose = { ...KOSONG }, tmp = { ...KOSONG };
    const w = { gerak: 0, lari: 0, udara: 0, renang: 0, motor: 0, perahu: 0 };
    let fase = 0, napas = 0, mendarat = 0, diUdara = false, kecHalus = 0, putarHalus = 0;
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    const halus = (a, b, laju, dt) => a + (b - a) * (1 - Math.exp(-laju * dt));
    const campur = (bobot, sumber) => { if (bobot > 0.001) for (const k of kunci) pose[k] += (sumber[k] - pose[k]) * bobot; };

    /* keadaan: { kec (m/s), status: 'darat' | 'udara' | 'renang' | 'motor' | 'perahu', putar (rad/s, + = belok kiri) } */
    function animasi(dt, keadaan) {
        const { kec = 0, status = 'darat', putar = 0 } = keadaan;
        napas += dt;
        kecHalus = halus(kecHalus, kec, 10, dt);
        putarHalus = halus(putarHalus, putar, 6, dt);
        if (status === 'udara') diUdara = true;
        else if (diUdara) {
            diUdara = false;
            if (status === 'darat') mendarat = 1;
        }
        mendarat = Math.max(0, mendarat - dt * 4.5);
        w.gerak = halus(w.gerak, status === 'darat' || status === 'udara' ? clamp(kec / 1.4, 0, 1) : 0, 8, dt);
        w.lari = halus(w.lari, clamp((kec - 4.6) / 3.5, 0, 1), 5, dt);
        w.udara = halus(w.udara, status === 'udara' ? 1 : 0, 10, dt);
        w.renang = halus(w.renang, status === 'renang' ? 1 : 0, 6, dt);
        w.motor = halus(w.motor, status === 'motor' ? 1 : 0, 9, dt);
        w.perahu = halus(w.perahu, status === 'perahu' ? 1 : 0, 9, dt);

        // diam: napas pelan, lengan sedikit terbuka
        Object.assign(pose, KOSONG);
        const nf = Math.sin(napas * 1.9);
        pose.dx = nf * 0.012;
        pose.by = nf * 0.004;
        pose.b0z = -0.07 - nf * 0.01;
        pose.b1z = 0.07 + nf * 0.01;
        pose.s0 = pose.s1 = -0.12;
        pose.l0 = pose.l1 = 0.04;
        pose.ky = Math.sin(napas * 0.37) * 0.12;

        // jalan dan lari: satu siklus dua langkah sepanjang 1,5 m (jalan) sampai 2,7 m (lari)
        const r = w.lari, langkah = 1.5 + 1.2 * r;
        fase += (kecHalus / langkah) * Math.PI * 2 * dt;
        Object.assign(tmp, KOSONG);
        const ayunKaki = 0.42 + 0.4 * r, tekukLutut = 0.75 + 0.75 * r, ayunLengan = 0.32 + 0.45 * r;
        let turun = 0;
        for (let i = 0; i < 2; i++) {
            const f = fase + i * Math.PI, sf = Math.sin(f), cf = Math.cos(f);
            tmp['p' + i + 'x'] = -sf * ayunKaki;
            // lutut menekuk saat kaki diayun ke depan, sedikit saat menapak
            tmp['l' + i] = Math.max(0, cf) * tekukLutut + 0.1 + 0.25 * r;
            tmp['p' + i + 'z'] = (i ? 1 : -1) * 0.03;
            tmp['b' + i + 'x'] = sf * ayunLengan;
            tmp['b' + i + 'z'] = (i ? 1 : -1) * (0.07 + 0.05 * r);
            tmp['s' + i] = -0.25 - 1.0 * r - Math.max(0, -sf) * 0.3; // siku menekuk saat lengan diayun ke depan
            turun = Math.max(turun, 0.86 * (1 - Math.cos(sf * ayunKaki)));
        }
        // badan naik turun dua kali per siklus; saat lari ada fase melayang kecil
        tmp.by = -turun * 0.8 + r * 0.05 * Math.max(0, Math.sin(fase * 2));
        tmp.dy = Math.sin(fase) * (0.1 + 0.08 * r);
        tmp.bx = 0.05 + 0.16 * r;
        tmp.kx = -tmp.bx * 0.6;
        tmp.bz = clamp(-putarHalus * kecHalus * 0.012, -0.22, 0.22); // condong ke arah belokan
        campur(w.gerak, tmp);

        // melayang: satu kaki ke depan, lengan terbuka ke samping
        Object.assign(tmp, KOSONG, { p0x: -0.55, l0: 0.85, p1x: 0.35, l1: 0.35, b0x: -0.35, b0z: -0.95, s0: -0.45, b1x: -0.35, b1z: 0.95, s1: -0.45, bx: 0.06, by: 0.02 });
        campur(w.udara, tmp);

        // berenang: badan rebah, lengan mengayuh, kaki menendang kecil
        Object.assign(tmp, KOSONG, { bx: 1.25, by: 0.9, bpz: -1.0, kx: -0.9 });
        for (let i = 0; i < 2; i++) {
            tmp['b' + i + 'x'] = -(napas * 5 + i * Math.PI) % (Math.PI * 2);
            tmp['p' + i + 'x'] = Math.sin(napas * 10 + i * Math.PI) * 0.35;
        }
        campur(w.renang, tmp);
        campur(w.motor, P.motor);
        campur(w.perahu, P.perahu);

        // mendarat: lutut menekuk dan badan merendah sesaat
        if (mendarat > 0) {
            const k = Math.sin(mendarat * Math.PI) * (1 - w.udara);
            pose.by -= 0.13 * k;
            pose.l0 += 0.55 * k;
            pose.l1 += 0.55 * k;
            pose.p0x -= 0.3 * k;
            pose.p1x -= 0.3 * k;
            pose.bx += 0.12 * k;
        }
        modelOrang.terapkanPose(o, pose);
    }

    let induk = null;
    return {
        PILIHAN,
        akar,
        get pilihan() {
            return { ...pilihan };
        },
        get tersimpan() {
            return tersimpan;
        },
        atur(baru) {
            pilihan = { ...pilihan, ...baru };
            terapkan();
        },
        simpan() {
            tersimpan = true;
            try { localStorage.setItem(KUNCI, JSON.stringify(pilihan)); } catch (e) { /* abaikan */ }
        },
        tampil(on) {
            akar.visible = on;
            bayang.visible = on && !induk;
        },
        /* posisi kaki (x, y, z), arah hadap (rad), tinggi tanah di bawahnya untuk bayangan */
        letak(x, y, z, arah, tanah) {
            if (induk) return;
            akar.position.set(x, y, z);
            akar.rotation.set(0, arah, 0);
            const h = Math.max(0, y - tanah);
            bayang.position.set(x, tanah + 0.04, z);
            bayang.scale.setScalar(Math.max(0.5, 1.1 - h * 0.12));
            bayang.material.opacity = Math.max(0.2, 1 - h * 0.15);
        },
        /* Duduk di kendaraan: karakter menempel pada objek induk di titik (x, y, z), menghadap +x induk */
        naik(objek, x, y, z) {
            induk = objek;
            objek.add(akar);
            akar.position.set(x, y, z);
            akar.rotation.set(0, Math.PI / 2, 0);
            bayang.visible = false;
        },
        turun() {
            if (!induk) return;
            induk = null;
            scene.add(akar);
            bayang.visible = akar.visible;
        },
        animasi,
    };
})();
