/* Mode jelajah: turun ke papan sebagai karakter. Jalan, lari, lompat, menyeberang lewat jembatan,
 * dan mengendarai motor, mobil, atau perahu (jelajah/kendaraan.js). Sungai tidak bisa dimasuki dengan berjalan kaki.
 * Tabrakan dari core/tabrakan.js, karakter dari jelajah/karakter.js, masukan dari jelajah/kontrol.js.
 * Kamera memakai OrbitControls: targetnya kepala karakter (atau kendaraan), dan kamera ikut bergeser bersamanya.
 * Di desktop kursor dikunci di kanvas sehingga gerakan mouse langsung memutar kamera. */
const jelajah = (function () {
    const J = CONFIG.jelajah, B = CONFIG.bounds;
    const TINGGI = 1.75, R = 0.35, LANGKAH = 0.5, G = 25, V_LOMPAT = Math.sqrt(2 * G * 1.2), MATA = 1.45;
    const KEC = { jalan: 4.5, lari: 9, renang: 2.5, renangLari: 3.6 };
    const SENS = 0.0026; // radian per piksel gerakan mouse
    const $ = (id) => document.getElementById(id);
    const hud = $('hud'), pilihEl = $('pilih'), infoBtn = $('hudInfo'), aksiBtn = $('hudAksi'), petunjuk = $('hudPetunjuk');
    const infoEl = $('info'), jedaEl = $('hudJeda'), kecEl = $('hudKec'), pesanEl = $('hudPesan'), lompatBtn = $('lompatBtn');
    const tiltBtn = $('tilt'), rotBtn = $('rot'), nightBtn = $('night'), labBtn = $('lab');

    const p = { x: 0, y: 0, z: 0 }, v = { x: 0, y: 0, z: 0 };
    let arah = 0, diTanah = true, renang = false, airY = null, tanahY = 0;
    let status = 'mati'; // mati | pilih | main
    let naik = null; // kendaraan yang sedang dikendarai
    let simpan = null, transisi = null, dekat = null, dekatK = undefined, waktuDekat = 0, timerPetunjuk = 0, timerPesan = 0;
    let jam = 0, waktuPutar = -9, menyeret = false;
    const f = new T.Vector3(), kamAsli = new T.Vector3(), tgt = new T.Vector3(), off = new T.Vector3(), sph = new T.Spherical();

    // ===== fisika berjalan =====
    const batasKaki = () => (renang ? airY + 1.0 : p.y + LANGKAH);
    function tanahDi(x, z) {
        const d = tabrakan.dasar(x, z);
        return { padat: Math.max(d.air ? -Infinity : d.y, tabrakan.permukaan(x, z, batasKaki())), air: d.air ? d.y : null };
    }
    /* air tanpa pijakan (jembatan atau dermaga) tidak boleh dimasuki dengan berjalan kaki */
    function airTerlarang(x, z) {
        const d = tabrakan.dasar(x, z);
        return d.air && tabrakan.permukaan(x, z, p.y + LANGKAH) < d.y;
    }
    // geser ke (nx, nz); tepian dipanjat: dari air sampai 3,6 m, dari talud atau gosong sampai 1,6 m
    function geser(nx, nz) {
        if (!renang) {
            // titik tengah dan titik di depan badan (searah gerak) harus berpijak
            const dx = nx - p.x, dz = nz - p.z, L = Math.hypot(dx, dz);
            if (L > 1e-6) {
                const k = (R + 0.2) / L;
                if (airTerlarang(nx, nz) || airTerlarang(nx + dx * k, nz + dz * k)) return false;
            }
        }
        const d = tabrakan.dasar(nx, nz);
        if (!d.air && d.y > batasKaki()) {
            if (renang ? d.y - airY > 3.6 : d.y - p.y > 1.6) return false;
            // jangan memanjat bila di atas tepian ada pagar yang akan mendorong balik ke air
            const q = { x: nx, z: nz };
            tabrakan.dorong(q, R, d.y + LANGKAH, d.y + TINGGI);
            if (tabrakan.dasar(q.x, q.z).air) return false;
            renang = false;
            p.y = d.y;
            v.y = 0;
        }
        p.x = nx;
        p.z = nz;
        return true;
    }
    function gerak(dt, inp) {
        // arah gerak mengikuti arah pandang kamera
        cam.getWorldDirection(f);
        f.y = 0;
        f.normalize();
        const mx = f.x * inp.y - f.z * inp.x, mz = f.z * inp.y + f.x * inp.x;
        const kec = renang ? (inp.lari ? KEC.renangLari : KEC.renang) : inp.lari ? KEC.lari : KEC.jalan;
        // percepatan sedikit lebih lembut daripada sebelumnya agar mulai dan berhenti tidak tersentak
        const k = Math.min(1, dt * (diTanah || renang ? 8 : 2.5));
        v.x += (mx * kec - v.x) * k;
        v.z += (mz * kec - v.z) * k;

        // horizontal, dipecah per 0,3 m agar tidak menembus dinding tipis
        const jarak = Math.hypot(v.x, v.z) * dt, n = Math.max(1, Math.ceil(jarak / 0.3));
        for (let i = 0; i < n; i++) {
            const nx = p.x + (v.x * dt) / n, nz = p.z + (v.z * dt) / n;
            if (!geser(nx, nz) && !geser(nx, p.z)) geser(p.x, nz);
            const sx = p.x, sz = p.z;
            tabrakan.dorong(p, R, batasKaki(), renang ? airY + 0.2 : p.y + TINGGI);
            lalulintas.dorong(p, R, p.y);
            kendaraan.dorong(p, R);
            // dorongan tidak boleh menjatuhkan ke sungai
            if (!renang && airTerlarang(p.x, p.z)) { p.x = sx; p.z = sz; }
            p.x = Math.min(B.x1 - 1, Math.max(B.x0 + 1, p.x));
            p.z = Math.min(B.z1 - 1, Math.max(B.z0 + 1, p.z));
        }

        // vertikal
        const t = tanahDi(p.x, p.z);
        airY = t.air;
        tanahY = t.air !== null ? Math.max(t.padat, t.air) : t.padat;
        if (t.air !== null && t.padat < t.air - 0.9) {
            // cadangan bila karakter tetap berada di air dalam: berenang dengan bahu di muka air
            if (renang || p.y <= t.air - 0.3) {
                renang = true;
                diTanah = false;
                v.y = 0;
                p.y += (t.air - 1.3 - p.y) * Math.min(1, dt * 6);
            } else {
                v.y -= G * dt;
                p.y += v.y * dt;
            }
            return;
        }
        renang = false;
        if (inp.lompat && diTanah) {
            v.y = V_LOMPAT;
            diTanah = false;
        }
        v.y -= G * dt;
        p.y += v.y * dt;
        if (p.y <= t.padat) {
            p.y = t.padat;
            v.y = 0;
            diTanah = true;
        } else diTanah = p.y - t.padat < 0.05 && v.y <= 0;
    }

    // ===== kamera =====
    // sudut pandang diorama (28°) terlalu sempit untuk berjalan; layar tegak memakai sudut lebih lebar
    const fovJelajah = () => (app.clientWidth < app.clientHeight ? 68 : 50);
    // pemilih karakter: di layar sempit panel berada di bawah, jadi karakter ditaruh di separuh atas layar
    const lembarBawah = () => typeof mq !== 'undefined' && mq.matches;
    const tinggiBidik = () => (lembarBawah() ? -0.15 : 1.0);
    /* titik yang diikuti kamera: kepala karakter atau kendaraan yang dikendarai */
    const subjek = () => (naik ? { x: naik.x, y: naik.y + naik.spek.bidik, z: naik.z } : { x: p.x, y: p.y + (status === 'pilih' ? tinggiBidik() : MATA), z: p.z });
    function pandang(jenis) {
        if (jenis === 'kendaraan' && naik) {
            const k = naik, s = Math.sin(k.h), c = Math.cos(k.h), d = k.spek.jarakKamera, ty = k.y + k.spek.bidik;
            return { pos: new T.Vector3(k.x - s * d, ty + d * 0.3, k.z - c * d), t: new T.Vector3(k.x, ty, k.z) };
        }
        const s = Math.sin(arah), c = Math.cos(arah);
        if (jenis === 'depan') {
            const ty = tinggiBidik(), d = (lembarBawah() ? 4.4 : 3.5) / (2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2)));
            return { pos: new T.Vector3(p.x + s * d, p.y + ty + 0.5, p.z + c * d), t: new T.Vector3(p.x, p.y + ty, p.z) };
        }
        return { pos: new T.Vector3(p.x - s * 7, p.y + MATA + 2.2, p.z - c * 7), t: new T.Vector3(p.x, p.y + MATA, p.z) };
    }
    function terbangKe(jenis, lama = 1.1) {
        const tuju = pandang(jenis);
        transisi = { a: cam.position.clone(), at: ctl.target.clone(), b: tuju.pos, bt: tuju.t, w: 0, lama, jenis };
        ctl.enabled = false;
        ctl.autoRotate = false;
        Object.assign(ctl, { minDistance: 0, maxDistance: Infinity, maxPolarAngle: Math.PI });
    }
    function selesaiTransisi() {
        const jenis = transisi.jenis;
        transisi = null;
        ctl.enabled = true;
        Object.assign(ctl, jenis === 'kendaraan'
            ? { minDistance: 4, maxDistance: 30, maxPolarAngle: Math.PI * 0.47 }
            : { minDistance: 2.5, maxDistance: 25, maxPolarAngle: Math.PI * (jenis === 'depan' ? 0.5 : 0.47) });
        if (jenis === 'depan') {
            ctl.autoRotate = true;
            ctl.autoRotateSpeed = 1.6;
        }
    }
    /* putar kamera mengelilingi targetnya (dipakai gerakan mouse saat kursor terkunci dan kamera kendaraan) */
    function putarKamera(dTheta, dPhi) {
        off.copy(cam.position).sub(ctl.target);
        sph.setFromVector3(off);
        sph.theta += dTheta;
        sph.phi = Math.max(0.12, Math.min(ctl.maxPolarAngle, sph.phi + dPhi));
        off.setFromSpherical(sph);
        cam.position.copy(ctl.target).add(off);
    }
    ctl.addEventListener('start', () => { menyeret = true; waktuPutar = jam; });
    ctl.addEventListener('end', () => { menyeret = false; waktuPutar = jam; });

    // ===== kursor terkunci (desktop) =====
    const pakaiKunci = !isTouch;
    function perbaruiJeda() {
        const tampil = pakaiKunci && status === 'main' && !kontrol.terkunci;
        jedaEl.hidden = !tampil;
        // saat kursor terkunci, seret mouse tidak dipakai OrbitControls (gerakannya sudah memutar kamera)
        ctl.enableRotate = !kontrol.terkunci;
    }
    document.addEventListener('pointerlockchange', perbaruiJeda);
    const kunci = () => { if (pakaiKunci && status === 'main') kontrol.kunci(); };
    ren.domElement.addEventListener('click', kunci);
    jedaEl.addEventListener('click', kunci);

    // ===== pemilih karakter =====
    const baris = {};
    ['kulit', 'baju', 'celana', 'topi'].forEach((jenis) => {
        const el = pilihEl.querySelector(`[data-jenis="${jenis}"]`);
        baris[jenis] = karakter.PILIHAN[jenis].map((nilai, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            if (jenis === 'topi') b.textContent = nilai;
            else {
                b.className = 'warna';
                b.style.background = '#' + nilai.toString(16).padStart(6, '0');
                b.setAttribute('aria-label', `${el.dataset.nama} ${i + 1}`);
            }
            b.addEventListener('click', () => {
                karakter.atur({ [jenis]: i });
                tandai();
            });
            return el.appendChild(b);
        });
    });
    function tandai() {
        const pl = karakter.pilihan;
        for (const jenis in baris) baris[jenis].forEach((b, i) => {
            b.classList.toggle('on', i === pl[jenis]);
            b.setAttribute('aria-pressed', i === pl[jenis]);
        });
    }
    function bukaPilih() {
        if (naik) return;
        status = 'pilih';
        kontrol.aktif = false;
        kontrol.lepasKunci();
        tandai();
        pilihEl.hidden = false;
        hud.classList.add('memilih');
        document.body.classList.add('memilih-karakter');
        perbaruiJeda();
        terbangKe('depan');
        $('pilihMulai').focus({ preventScroll: true });
    }
    function mulaiMain() {
        karakter.simpan();
        pilihEl.hidden = true;
        hud.classList.remove('memilih');
        document.body.classList.remove('memilih-karakter');
        status = 'main';
        kontrol.aktif = true;
        terbangKe('belakang', 0.9);
        if (document.activeElement) document.activeElement.blur();
        tampilkanPetunjuk();
        kunci();
        perbaruiJeda();
    }
    $('pilihMulai').addEventListener('click', mulaiMain);
    $('karakterBtn').addEventListener('click', () => status === 'main' && bukaPilih());

    // halo lampu dibuat besar agar terlihat dari jauh; dari dekat ukurannya menutupi layar, jadi diperkecil saat jelajah
    const halo = nightOnly.filter((o) => o.isSprite);
    halo.forEach((o) => (o.userData.skala = o.scale.x));
    const skalaHalo = (k) => halo.forEach((o) => o.scale.set(o.userData.skala * k, o.userData.skala * k, 1));

    // ===== naik dan turun kendaraan =====
    const NAMA = { motor: 'motor', mobil: 'mobil', perahu: 'perahu' };
    function naikKendaraan(k) {
        naik = k;
        kendaraan.naik(k);
        v.x = v.y = v.z = 0;
        if (k.jenis === 'mobil') karakter.tampil(false);
        else karakter.naik(k.akar, k.spek.kursi[0], k.spek.kursi[1], 0);
        hud.classList.add('berkendara');
        lompatBtn.textContent = 'Rem';
        dekatK = undefined;
        terbangKe('kendaraan', 0.8);
        tampilkanPetunjuk();
    }
    /* Lepas kendaraan tanpa memeriksa tempat turun (keluar mode atau pindah) dan kembalikan HUD ke keadaan berjalan */
    function lepasPaksa() {
        if (naik) {
            kendaraan.turun(naik);
            naik = null;
        }
        karakter.turun();
        karakter.tampil(true);
        hud.classList.remove('berkendara');
        lompatBtn.textContent = 'Lompat';
        kecEl.hidden = true;
        aksiBtn.hidden = true;
        dekatK = undefined;
    }
    function turunKendaraan() {
        const k = naik, t = kendaraan.titikTurun(k);
        if (!t) {
            pesan(k.spek.air ? 'Perahu hanya bisa ditinggalkan di dermaga' : 'Tidak ada ruang untuk turun di sini');
            return;
        }
        kendaraan.turun(k);
        naik = null;
        karakter.turun();
        karakter.tampil(true);
        [p.x, p.y, p.z] = [t.x, t.y, t.z];
        v.x = v.y = v.z = 0;
        renang = false;
        diTanah = true;
        arah = k.h;
        hud.classList.remove('berkendara');
        lompatBtn.textContent = 'Lompat';
        kecEl.hidden = true;
        dekatK = undefined;
        terbangKe('belakang', 0.7);
        tampilkanPetunjuk();
    }
    function pesan(teks) {
        pesanEl.textContent = teks;
        pesanEl.hidden = false;
        timerPesan = 2.6;
    }
    aksiBtn.addEventListener('click', () => kontrol.tekanAksi());

    // ===== masuk dan keluar =====
    function masuk() {
        if (status !== 'mati') return;
        ctl.dispatchEvent({ type: 'start' }); // batalkan terbang preset yang sedang berjalan
        ctl.dispatchEvent({ type: 'end' });
        info.tutup();
        info.bolehTerbang(false);
        if (typeof setMenu === 'function') setMenu(false);
        simpan = {
            near: cam.near, fov: cam.fov, min: ctl.minDistance, max: ctl.maxDistance, polar: ctl.maxPolarAngle, pan: ctl.enablePan,
            speed: ctl.autoRotateSpeed, left: ctl.mouseButtons.LEFT, right: ctl.mouseButtons.RIGHT, one: ctl.touches.ONE,
            tilt: tiltBtn.classList.contains('on'), rot: rotBtn.classList.contains('on'),
        };
        if (simpan.tilt) tiltBtn.click();
        if (simpan.rot) rotBtn.click();
        Object.assign(ctl, { enablePan: false, autoRotate: false });
        ctl.mouseButtons.LEFT = T.MOUSE.ROTATE;
        ctl.mouseButtons.RIGHT = T.MOUSE.ROTATE;
        ctl.touches.ONE = T.TOUCH.ROTATE;
        cam.near = 0.25;
        cam.fov = fovJelajah();
        cam.updateProjectionMatrix();
        kamera.bebas = true;
        skalaHalo(0.32);

        [p.x, p.z] = J.mulai;
        p.y = 0;
        renang = false;
        v.x = v.y = v.z = 0;
        arah = J.arah;
        const t = tanahDi(p.x, p.z);
        p.y = tanahY = t.padat;
        karakter.letak(p.x, p.y, p.z, arah, tanahY);
        karakter.tampil(true);

        document.body.classList.add('jelajah');
        hud.hidden = false;
        if (karakter.tersimpan) mulaiMain();
        else bukaPilih();
    }
    function keluar() {
        if (status === 'mati') return;
        status = 'mati';
        transisi = null;
        kontrol.aktif = false;
        kontrol.lepasKunci();
        lepasPaksa();
        kendaraan.reset();
        infoBtn.hidden = petunjuk.hidden = true;
        dekat = null;
        lalulintas.penghalang.length = 0;
        hud.hidden = pilihEl.hidden = jedaEl.hidden = pesanEl.hidden = true;
        hud.classList.remove('memilih');
        document.body.classList.remove('memilih-karakter');
        document.body.classList.remove('jelajah');
        karakter.tampil(false);
        info.tutup();
        info.bolehTerbang(true);
        ctl.enabled = true;
        ctl.enableRotate = true;
        Object.assign(ctl, { minDistance: simpan.min, maxDistance: simpan.max, maxPolarAngle: simpan.polar, enablePan: simpan.pan, autoRotateSpeed: simpan.speed, autoRotate: false });
        ctl.mouseButtons.LEFT = simpan.left;
        ctl.mouseButtons.RIGHT = simpan.right;
        ctl.touches.ONE = simpan.one;
        cam.near = simpan.near;
        cam.fov = simpan.fov;
        cam.updateProjectionMatrix();
        kamera.bebas = false;
        skalaHalo(1);
        if (simpan.tilt) tiltBtn.click();
        if (simpan.rot) rotBtn.click();
        kamera.preset(0);
    }
    document.querySelectorAll('.jelajah-btn').forEach((b) => b.addEventListener('click', masuk));
    $('keluarBtn').addEventListener('click', keluar);
    addEventListener('keydown', (e) => {
        if (status === 'pilih' && e.key === 'Escape') mulaiMain();
    });

    // tombol Malam dan Label di HUD meneruskan ke tombol aslinya
    [['hudMalam', nightBtn], ['hudLabel', labBtn]].forEach(([id, asli]) => {
        const b = $(id), sync = () => {
            b.classList.toggle('on', asli.classList.contains('on'));
            b.setAttribute('aria-pressed', asli.classList.contains('on'));
        };
        b.addEventListener('click', () => asli.click());
        new MutationObserver(sync).observe(asli, { attributes: true, attributeFilter: ['class'] });
        sync();
    });
    function tampilkanPetunjuk() {
        petunjuk.textContent = isTouch
            ? naik
                ? 'Joystick: gas, mundur, dan belok · Rem: berhenti · seret layar: putar kamera'
                : 'Joystick: bergerak · tekan penuh atau Lari: berlari · seret layar: putar kamera'
            : naik
                ? 'W/S: gas dan rem/mundur · A/D: belok · Spasi: rem · E: turun · mouse: putar kamera'
                : 'WASD: bergerak · Shift: lari · Spasi: lompat · E: naik kendaraan · Q: info · mouse: putar kamera · Esc: tampilkan kursor';
        petunjuk.hidden = false;
        timerPetunjuk = 8;
    }

    // landmark terdekat: tombol info muncul saat karakter berada di sekitarnya
    const sekitar = CONFIG.landmark.filter((l) => l.kotak);
    function cariDekat() {
        let best = null, jarak = Infinity;
        sekitar.forEach((l) => {
            const [x0, x1, z0, z1] = l.kotak;
            if (p.x < x0 - 12 || p.x > x1 + 12 || p.z < z0 - 12 || p.z > z1 + 12) return;
            const d = Math.hypot(p.x - (x0 + x1) / 2, p.z - (z0 + z1) / 2);
            if (d < jarak) { jarak = d; best = l; }
        });
        if (best !== dekat) {
            dekat = best;
            infoBtn.hidden = !best;
            if (best) infoBtn.textContent = `Info: ${best.nama}${isTouch ? '' : ' (Q)'}`;
        }
        // kendaraan yang bisa dinaiki, atau tombol turun
        const k = naik ? null : kendaraan.dekat(p);
        if (k === dekatK) return;
        dekatK = k;
        aksiBtn.hidden = !k && !naik;
        aksiBtn.textContent = naik ? `Turun${isTouch ? '' : ' (E)'}` : k ? `Naik ${NAMA[k.jenis]}${isTouch ? '' : ' (E)'}` : '';
    }
    infoBtn.addEventListener('click', () => dekat && info.buka(dekat.id, false));

    /* Isi penghalang lalu lintas: kendaraan di jalan berhenti di belakang pemain atau kendaraannya */
    function isiPenghalang() {
        const h = lalulintas.penghalang;
        h.length = 0;
        if (status !== 'main') return;
        if (naik) kendaraan.lingkaran(naik).forEach((c) => h.push(c));
        else h.push({ x: p.x, y: p.y, z: p.z, r: 0.45 });
    }

    return {
        get aktif() {
            return status !== 'mati';
        },
        get posisi() {
            return { ...p, renang, diTanah, naik: naik ? naik.jenis : null };
        },
        get kendaraan() {
            return naik;
        },
        masuk,
        keluar,
        /* Pindahkan karakter ke (x, z) menghadap arah; kamera langsung di belakangnya */
        pindah(x, z, arahBaru = arah) {
            if (status === 'mati') return;
            if (naik) lepasPaksa();
            [p.x, p.z, arah] = [x, z, arahBaru];
            v.x = v.y = v.z = 0;
            renang = false;
            const d = tabrakan.dasar(x, z);
            p.y = Math.max(d.y, tabrakan.permukaan(x, z, Math.max(d.y, 0) + LANGKAH)); // permukaan setinggi tanah, bukan atap
            if (d.air && p.y <= d.y) { renang = true; airY = d.y; p.y = d.y - 1.3; }
            const t = pandang('belakang');
            cam.position.copy(t.pos);
            ctl.target.copy(t.t);
        },
        update(dt) {
            jam += dt;
            if (status === 'mati') {
                kendaraan.update(dt, null, null);
                return;
            }
            const awal = subjek();
            const inp = status === 'main' && !transisi ? kontrol.baca() : { x: 0, y: 0, lari: false, lompat: false, rem: false, info: false, aksi: false };

            let kec = 0, putar = 0;
            if (naik) {
                const h = kendaraan.update(dt, naik, inp);
                [p.x, p.y, p.z] = [naik.x, naik.y, naik.z];
                kecEl.hidden = false;
                kecEl.textContent = `${Math.round(Math.abs(naik.v) * 3.6)} km/j`;
                karakter.animasi(dt, { status: naik.jenis === 'perahu' ? 'perahu' : 'motor', kec: 0 });
                if (inp.aksi) turunKendaraan();
                putar = h ? h.putar : 0;
            } else {
                kendaraan.update(dt, null, null);
                gerak(dt, inp);
                kec = Math.hypot(v.x, v.z);
                const arahLama = arah;
                if (kec > 0.3) {
                    const tuju = Math.atan2(v.x, v.z);
                    let d = tuju - arah;
                    d = Math.atan2(Math.sin(d), Math.cos(d));
                    arah += d * Math.min(1, dt * 10);
                }
                putar = (Math.atan2(Math.sin(arah - arahLama), Math.cos(arah - arahLama))) / Math.max(dt, 1e-3);
                karakter.letak(p.x, p.y, p.z, arah, tanahY);
                karakter.animasi(dt, { kec, status: renang ? 'renang' : diTanah ? 'darat' : 'udara', putar });
                if (inp.aksi && status === 'main') {
                    const k = kendaraan.dekat(p);
                    if (k) naikKendaraan(k);
                }
            }

            // gerakan mouse saat kursor terkunci memutar kamera
            const [mx, my] = kontrol.ambilPutar();
            if (status === 'main' && !transisi && (mx || my)) {
                putarKamera(-mx * SENS, -my * SENS);
                waktuPutar = jam;
            }

            if (transisi) {
                transisi.w = Math.min(1, transisi.w + dt / transisi.lama);
                const e = transisi.w < 0.5 ? 2 * transisi.w * transisi.w : 1 - (-2 * transisi.w + 2) ** 2 / 2;
                // tujuan ikut bergeser bila karakter bergerak selama transisi
                const tuju = pandang(transisi.jenis);
                cam.position.lerpVectors(transisi.a, tuju.pos, e);
                ctl.target.lerpVectors(transisi.at, tuju.t, e);
                if (transisi.w >= 1) selesaiTransisi();
            } else {
                // kamera ikut bergeser sejauh subjek bergerak
                const akhir = subjek();
                cam.position.x += akhir.x - awal.x;
                cam.position.y += akhir.y - awal.y;
                cam.position.z += akhir.z - awal.z;
                ctl.target.set(akhir.x, akhir.y, akhir.z);
                // di kendaraan, kamera kembali ke belakang setelah sebentar tidak diputar
                if (naik && !menyeret && jam - waktuPutar > 1.2 && Math.abs(naik.v) > 1) {
                    off.copy(cam.position).sub(ctl.target);
                    const sekarang = Math.atan2(off.x, off.z), tujuan = naik.h + (naik.v >= 0 ? Math.PI : 0);
                    const d = Math.atan2(Math.sin(tujuan - sekarang), Math.cos(tujuan - sekarang));
                    putarKamera(d * Math.min(1, dt * 2.2), 0);
                }
            }

            if (status === 'main') {
                waktuDekat -= dt;
                if (waktuDekat <= 0) {
                    waktuDekat = 0.15;
                    cariDekat();
                }
                // Q membuka info landmark terdekat; ditekan lagi menutupnya
                if (inp.info) {
                    if (!infoEl.hidden) info.tutup();
                    else if (dekat) info.buka(dekat.id, false);
                }
                if (timerPetunjuk > 0 && (timerPetunjuk -= dt) <= 0) petunjuk.hidden = true;
                if (timerPesan > 0 && (timerPesan -= dt) <= 0) pesanEl.hidden = true;
            }
            isiPenghalang();
        },
        /* Sebelum render: tarik kamera ke depan penghalang agar tidak masuk ke dalam rumah. Dipulihkan setelah render. */
        kameraTabrak() {
            kamAsli.copy(cam.position);
            if (status === 'mati' || transisi) return;
            tgt.copy(ctl.target);
            const t = tabrakan.potong(tgt, cam.position);
            if (t < 1) cam.position.lerpVectors(tgt, kamAsli, Math.max(0.1, t - 0.05));
        },
        kameraPulih() {
            cam.position.copy(kamAsli);
        },
    };
})();
