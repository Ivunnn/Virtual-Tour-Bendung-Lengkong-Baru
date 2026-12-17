/* Kendaraan yang bisa dikendarai di mode jelajah: motor dan mobil di halaman parkir kantor, perahu di dermaga.
 * Fisika sederhana gaya arkade (model sepeda untuk belok). Tabrakan memakai core/tabrakan.js, lalu lintas, dan kendaraan lain.
 * Kendaraan darat tidak bisa masuk air; perahu hanya bergerak di air setinggi tempat ia ditambatkan (tidak bisa melewati bendung). */
const kendaraan = (function () {
    const J = CONFIG.jelajah, B = CONFIG.bounds, D = J.dermaga, MK = modelKendaraan;
    const SPEK = {
        motor: {
            nama: 'motor', maks: 16, mundur: 3, gas: 7.5, rem: 14, hambat: 2.2, setir: 0.75, jarakRoda: 1.24, tinggi: 1.6,
            lingkar: [[0.6, 0.38], [-0.55, 0.38]], kursi: [-0.3, 0.08], bidik: 1.55, jarakKamera: 6, turun: [[0, 1.0], [0, -1.0], [-1.7, 0]],
        },
        mobil: {
            nama: 'mobil', maks: 15, mundur: 5, gas: 6, rem: 12, hambat: 1.8, setir: 0.6, jarakRoda: 2.85, tinggi: 1.8,
            lingkar: [[1.55, 0.88], [0.5, 0.88], [-0.6, 0.88], [-1.6, 0.88]], bidik: 1.7, jarakKamera: 9, turun: [[0.4, 1.6], [0.4, -1.6], [-3.1, 0], [3.1, 0]],
        },
        perahu: {
            nama: 'perahu', maks: 8, mundur: 2.5, gas: 3.4, rem: 4, hambat: 0.9, setir: 0.85, tinggi: 0.75, air: true,
            lingkar: [[2.0, 0.45], [1.0, 0.7], [0, 0.78], [-1.2, 0.75], [-2.2, 0.6]], kursi: [-1.9, -0.55], bidik: 1.3, jarakKamera: 9.5,
        },
    };
    const tanah = (x, z, batas) => {
        const d = tabrakan.dasar(x, z);
        return Math.max(d.air ? -Infinity : d.y, tabrakan.permukaan(x, z, batas));
    };
    const airTerlarang = (x, z, kaki) => {
        const d = tabrakan.dasar(x, z);
        return d.air && tabrakan.permukaan(x, z, kaki + 0.5) < d.y;
    };
    const diLuarPapan = (x, z) => x < B.x0 + 1 || x > B.x1 - 1 || z < B.z0 + 1 || z > B.z1 - 1;

    // bayangan bulat lonjong untuk motor dan mobil
    const bayangTex = canvasTex(64, 64, (g) => {
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(0,0,0,.5)');
        gr.addColorStop(0.7, 'rgba(0,0,0,.3)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
    });
    // jejak buih di belakang perahu
    const buihTex = canvasTex(128, 128, (g) => {
        g.strokeStyle = 'rgba(255,255,255,.9)';
        g.lineCap = 'round';
        for (let i = 0; i < 26; i++) {
            const t = i / 26, a = 1 - t;
            g.globalAlpha = a * 0.8;
            g.lineWidth = 9 * a + 2;
            [-1, 1].forEach((s) => {
                g.beginPath();
                g.moveTo(64 + s * (8 + t * 50), t * 128);
                g.lineTo(64 + s * (8 + (t + 0.04) * 50), (t + 0.04) * 128);
                g.stroke();
            });
        }
        g.globalAlpha = 0.5;
        g.fillStyle = '#fff';
        g.fillRect(52, 0, 24, 40);
    });

    const daftar = [];
    function buat(jenis, model, x, z, h) {
        const S = SPEK[jenis], akar = new T.Group();
        akar.rotation.order = 'YZX';
        const roda = (model.userData.roda || []).map((r) => {
            model.remove(r);
            const piv = new T.Group(), m = new T.Mesh(MK.panggang(r), MK.bahan);
            piv.position.copy(r.position);
            piv.add(m);
            akar.add(piv);
            return piv;
        });
        const depan = (model.userData.rodaDepan || []).map((r) => roda[model.userData.roda.indexOf(r)]);
        akar.add(new T.Mesh(MK.panggang(model), MK.bahan));
        scene.add(akar);
        const k = { jenis, spek: S, akar, roda, depan, x, z, h, y: 0, v: 0, vx: 0, vz: 0, w: 0, setir: 0, miring: 0, angguk: 0, vy: 0, awal: [x, z, h], aktif: false };
        if (!S.air) {
            const b = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({
                map: bayangTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
            }));
            b.scale.set(model.userData.panjang * 1.1, 1, model.userData.lebar * 1.5);
            scene.add(b);
            k.bayang = b;
            // lampu depan saat malam: halo kecil di depan kendaraan
            k.lampu = (jenis === 'mobil' ? [-0.62, 0.62] : [0]).map((zz) => {
                const s = new T.Sprite(haloM);
                s.scale.set(2.2, 2.2, 1);
                s.position.set(jenis === 'mobil' ? 2.3 : 0.75, jenis === 'mobil' ? 0.68 : 1.07, zz);
                s.visible = false;
                akar.add(s);
                return s;
            });
        } else {
            const bh = new T.Mesh(new T.PlaneGeometry(4, 7).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: buihTex, transparent: true, depthWrite: false, opacity: 0 }));
            bh.rotation.y = -Math.PI / 2; // ujung sempit jejak di buritan
            bh.position.set(-2.4 - 3.4, 0.03, 0);
            akar.add(bh);
            k.buih = bh;
            k.airY = tabrakan.dasar(x, z).y;
        }
        taruh(k);
        daftar.push(k);
        return k;
    }
    function taruh(k) {
        [k.x, k.z, k.h] = k.awal;
        k.v = k.vx = k.vz = k.w = k.setir = k.miring = k.angguk = k.vy = 0;
        k.y = k.spek.air ? k.airY : tanah(k.x, k.z, 0.6);
        pasang(k, 0);
    }
    function pasang(k, t) {
        const a = k.akar;
        if (k.spek.air) {
            // perahu mengapung: naik turun dan bergoyang pelan
            a.position.set(k.x, k.y + 0.08 + Math.sin(t * 1.7 + k.x) * 0.04, k.z);
            a.rotation.set(k.miring + Math.sin(t * 1.3) * 0.03, k.h - Math.PI / 2, k.angguk + Math.sin(t * 1.1) * 0.015);
        } else {
            a.position.set(k.x, k.y, k.z);
            a.rotation.set(k.miring, k.h - Math.PI / 2, k.angguk);
            k.bayang.position.set(k.x, k.y + 0.03, k.z);
            k.bayang.rotation.y = k.h - Math.PI / 2;
        }
    }

    // ===== tabrakan =====
    function dorongLain(q, r, kecuali) {
        let kena = false;
        for (const o of daftar) {
            if (o === kecuali || o.aktif) continue;
            const sh = Math.sin(o.h), ch = Math.cos(o.h);
            for (const [off, rr] of o.spek.lingkar) {
                const cx = o.x + sh * off, cz = o.z + ch * off, dx = q.x - cx, dz = q.z - cz, d = Math.hypot(dx, dz), min = r + rr;
                if (d >= min) continue;
                const s = d > 1e-6 ? min / d : 1;
                q.x = cx + (d > 1e-6 ? dx * s : min);
                q.z = cz + (d > 1e-6 ? dz * s : 0);
                kena = true;
            }
        }
        return kena;
    }
    /* Coba pindahkan kendaraan ke (nx, nz, nh). Hasil: posisi setelah didorong, atau null bila terhalang air/tepi/daratan */
    function coba(k, nx, nz, nh) {
        const S = k.spek, sh = Math.sin(nh), ch = Math.cos(nh);
        let px = 0, pz = 0, kena = false;
        for (const [off, r] of S.lingkar) {
            const cx = nx + sh * off, cz = nz + ch * off;
            if (diLuarPapan(cx, cz)) return null;
            const d = tabrakan.dasar(cx, cz);
            if (S.air) {
                if (!d.air || Math.abs(d.y - k.airY) > 0.25) return null; // daratan, gosong, atau beda muka air (bendung)
            } else if (d.air && tabrakan.permukaan(cx, cz, k.y + 0.6) < d.y) return null;
            const q = { x: cx, z: cz };
            if (S.air) tabrakan.dorong(q, r, k.airY + 0.05, k.airY + S.tinggi);
            else {
                tabrakan.dorong(q, r, k.y + 0.45, k.y + S.tinggi);
                lalulintas.dorong(q, r, k.y);
            }
            dorongLain(q, r, k);
            // dorongan terbesar dipakai untuk seluruh kendaraan agar badannya tidak masuk ke dinding
            const ex = q.x - cx, ez = q.z - cz;
            if (ex * ex + ez * ez > px * px + pz * pz) {
                px = ex;
                pz = ez;
                kena = true;
            }
        }
        return { x: nx + px, z: nz + pz, kena, px, pz };
    }

    // ===== fisika =====
    function gerakkan(k, dt, inp) {
        const S = k.spek, maju = inp.y, rem = inp.rem;
        // gas, rem, mundur
        if (rem) k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), S.rem * 1.3 * dt);
        else if (maju > 0.05) k.v = k.v < -0.3 ? k.v + S.rem * maju * dt : Math.min(S.maks, k.v + S.gas * maju * (1 - Math.max(0, k.v) / (S.maks * 1.15)) * dt);
        else if (maju < -0.05) k.v = k.v > 0.3 ? k.v + S.rem * maju * dt : Math.max(-S.mundur, k.v + S.gas * 0.6 * maju * dt);
        else k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), S.hambat * dt);

        let putar;
        if (S.air) {
            // perahu: belok lebih lambat saat pelan, buritan sedikit tergelincir
            const arah = k.v >= 0 ? 1 : -1;
            const tuju = -inp.x * S.setir * Math.min(1, 0.25 + Math.abs(k.v) / 3) * arah;
            k.w += (tuju - k.w) * Math.min(1, dt * 2.5);
            putar = k.w;
        } else {
            const maksSetir = S.setir / (1 + Math.abs(k.v) / 9);
            k.setir += (inp.x * maksSetir - k.setir) * Math.min(1, dt * 7);
            putar = (-k.v * Math.tan(k.setir)) / S.jarakRoda;
        }

        // gerak dipecah per 0,4 m agar tidak menembus dinding tipis
        const jarak = Math.abs(k.v) * dt, n = Math.max(1, Math.ceil(jarak / 0.4));
        let tabrak = false;
        for (let i = 0; i < n; i++) {
            const nh = k.h + (putar * dt) / n;
            let vx = Math.sin(nh) * k.v, vz = Math.cos(nh) * k.v;
            if (S.air) {
                // kecepatan perahu menyusul arah haluan dengan lambat (gaya hanyut)
                k.vx += (vx - k.vx) * Math.min(1, (dt / n) * 2.2);
                k.vz += (vz - k.vz) * Math.min(1, (dt / n) * 2.2);
                [vx, vz] = [k.vx, k.vz];
            }
            const hasil = coba(k, k.x + (vx * dt) / n, k.z + (vz * dt) / n, nh);
            if (!hasil) {
                // terhalang air, daratan, atau tepi papan: berhenti dan memantul sedikit
                k.v *= -0.2;
                k.vx *= -0.2;
                k.vz *= -0.2;
                tabrak = true;
                break;
            }
            if (hasil.kena) {
                // terdorong benda: kecepatan berkurang sebanding dengan arah benturan
                const L = Math.hypot(hasil.px, hasil.pz) || 1, frontal = -(Math.sin(nh) * hasil.px + Math.cos(nh) * hasil.pz) / L;
                k.v *= frontal > 0.5 ? 0.25 : 0.85;
                tabrak = true;
                if (S.air) { k.vx *= 0.6; k.vz *= 0.6; }
            }
            const cek = coba(k, hasil.x, hasil.z, nh);
            if (!cek) { k.v *= -0.2; break; }
            k.x = hasil.x;
            k.z = hasil.z;
            k.h = nh;
        }

        // tinggi, angguk, dan miring
        if (!S.air) {
            const g = tanah(k.x, k.z, k.y + 0.6);
            if (g > k.y) { k.y = g; k.vy = 0; } else {
                k.vy -= 25 * dt;
                k.y = Math.max(g, k.y + k.vy * dt);
                if (k.y === g) k.vy = 0;
            }
            const L = (S.jarakRoda || 2) / 2, sh = Math.sin(k.h), ch = Math.cos(k.h);
            const hf = tanah(k.x + sh * L, k.z + ch * L, k.y + 0.6), hb = tanah(k.x - sh * L, k.z - ch * L, k.y + 0.6);
            const tuju = isFinite(hf) && isFinite(hb) ? Math.atan2(hf - hb, L * 2) : 0;
            k.angguk += (tuju - k.angguk) * Math.min(1, dt * 8);
            const miring = k.jenis === 'motor' ? Math.max(-0.5, Math.min(0.5, -putar * k.v * 0.055)) : Math.max(-0.05, Math.min(0.05, putar * k.v * 0.006));
            k.miring += (miring - k.miring) * Math.min(1, dt * 6);
        } else {
            k.angguk += (Math.min(0.08, Math.abs(k.v) * 0.012) - k.angguk) * Math.min(1, dt * 2);
            k.miring += (Math.max(-0.12, Math.min(0.12, putar * Math.abs(k.v) * 0.03)) - k.miring) * Math.min(1, dt * 3);
            k.buih.material.opacity = Math.min(0.85, Math.abs(k.v) / 5);
            k.buih.scale.set(1, 1, 0.5 + Math.min(1, Math.abs(k.v) / k.spek.maks));
        }
        // roda berputar, roda depan ikut berbelok
        k.roda.forEach((r) => (r.children[0].rotation.z -= (k.v * dt) / 0.3));
        k.depan.forEach((r) => (r.rotation.y = -k.setir * 1.6));
        return { putar, tabrak };
    }

    // ===== kendaraan awal =====
    const [mx, mz, mh] = J.parkir.motor, [cx, cz, ch] = J.parkir.mobil;
    buat('motor', MK.buatMotor(0xc8202a, true), mx, mz, mh);
    buat('mobil', MK.buatMobil('mpv', 0xf2f2f2, true), cx, cz, ch);
    buat('perahu', MK.buatPerahu(true), D.x - D.lebar / 2 - 0.98, D.z1 - 3, 0);

    let waktu = 0;
    return {
        daftar,
        SPEK,
        /* Kendaraan terdekat yang bisa dinaiki dari posisi kaki p (x, y, z) */
        dekat(p) {
            let best = null, jarak = Infinity;
            for (const k of daftar) {
                const sh = Math.sin(k.h), ch = Math.cos(k.h);
                let d = Infinity;
                for (const [off, r] of k.spek.lingkar) d = Math.min(d, Math.hypot(p.x - k.x - sh * off, p.z - k.z - ch * off) - r);
                const batas = k.spek.air ? 2.6 : 1.4;
                if (k.spek.air && p.y < -0.3) continue; // naik perahu dari dermaga
                if (d < batas && d < jarak) { jarak = d; best = k; }
            }
            return best;
        },
        naik(k) {
            k.aktif = true;
            k.v = k.vx = k.vz = 0;
        },
        /* Titik turun yang aman, atau null. Perahu hanya bisa ditinggalkan di dekat dermaga. */
        titikTurun(k) {
            if (k.spek.air) {
                const x = Math.max(D.x - D.lebar / 2 + 0.45, Math.min(D.x + D.lebar / 2 - 0.45, k.x));
                const z = Math.max(D.z0 + 0.6, Math.min(D.z1 - 0.5, k.z));
                return Math.hypot(x - k.x, z - k.z) < 4.2 ? { x, y: 0.15, z } : null;
            }
            const sh = Math.sin(k.h), ch = Math.cos(k.h);
            for (const [fx, sz] of k.spek.turun) {
                // sz > 0 = sisi kanan kendaraan
                const x = k.x + sh * fx - ch * sz, z = k.z + ch * fx + sh * sz;
                if (diLuarPapan(x, z) || airTerlarang(x, z, k.y)) continue;
                const y = Math.max(0, tanah(x, z, k.y + 0.6));
                if (!isFinite(y) || tabrakan.didalam(x, z, y + 0.3, y + 1.7)) continue;
                const q = { x, z };
                if (lalulintas.dorong(q, 0.4, y)) continue;
                return { x, y, z };
            }
            return null;
        },
        turun(k) {
            k.aktif = false;
            k.v = k.vx = k.vz = k.w = 0;
            k.setir = 0;
            k.lampu && k.lampu.forEach((s) => (s.visible = false));
            if (k.buih) k.buih.material.opacity = 0;
        },
        /* Dorong lingkaran (pemain) keluar dari kendaraan yang sedang diparkir */
        dorong(q, r) {
            return dorongLain(q, r, null);
        },
        /* Semua kendaraan kembali ke tempat parkir (saat keluar dari mode jelajah) */
        reset() {
            daftar.forEach((k) => {
                k.aktif = false;
                taruh(k);
                k.lampu && k.lampu.forEach((s) => (s.visible = false));
                if (k.buih) k.buih.material.opacity = 0;
            });
        },
        /* Lingkaran tabrakan kendaraan k di dunia: dipakai lalu lintas untuk berhenti di belakangnya */
        lingkaran(k) {
            const sh = Math.sin(k.h), ch = Math.cos(k.h);
            return k.spek.lingkar.map(([off, r]) => ({ x: k.x + sh * off, y: k.y, z: k.z + ch * off, r }));
        },
        /* aktif: kendaraan yang sedang dikendarai (atau null); inp dari kontrol.baca() */
        update(dt, aktif, inp) {
            waktu += dt;
            let hasil = null;
            const malam = typeof tema !== 'undefined' && tema.malam > 0.4;
            for (const k of daftar) {
                if (k === aktif) {
                    hasil = gerakkan(k, dt, inp);
                    k.lampu && k.lampu.forEach((s) => (s.visible = malam));
                }
                pasang(k, waktu);
            }
            return hasil;
        },
    };
})();
