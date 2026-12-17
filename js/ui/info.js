/* Kartu info landmark: dibuka dari label, dari tombol preset, atau dengan mengetuk bangunan. */
const info = (function () {
    const L = CONFIG.landmark, panel = document.getElementById('info');
    const judul = document.getElementById('infoJudul'), ringkas = document.getElementById('infoRingkas');
    const daftar = document.getElementById('infoFakta'), tutupBtn = document.getElementById('infoTutup');
    const canvas = ren.domElement, panBtn = document.getElementById('pan');

    // Area ketuk berupa kotak, bukan mesh: mesh statis sudah digabung per material oleh core/optimasi.js.
    const kotak = L.filter((l) => l.kotak).map((l) => {
        const [x0, x1, z0, z1, h] = l.kotak;
        return { l, box: new T.Box3(new T.Vector3(x0, 0, z0), new T.Vector3(x1, h, z1)) };
    });
    const ray = new T.Raycaster(), ndc = new T.Vector2(), hit = new T.Vector3();
    function pilih(x, y) {
        const r = canvas.getBoundingClientRect();
        ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, cam);
        let best = null, jarak = Infinity;
        kotak.forEach((k) => {
            if (!ray.ray.intersectBox(k.box, hit)) return;
            const d = hit.distanceTo(ray.ray.origin);
            if (d < jarak) { jarak = d; best = k.l; }
        });
        return best;
    }

    // penanda: cincin berdenyut di tanah landmark yang sedang dibuka
    const cincin = new T.Mesh(new T.RingGeometry(0.95, 1, 72), new T.MeshBasicMaterial({ color: 0xc8f04a, transparent: true, depthWrite: false }));
    cincin.rotation.x = -Math.PI / 2;
    cincin.renderOrder = 2;
    cincin.visible = false;
    scene.add(cincin);

    // teks [lengkapi] ditandai agar mudah ditemukan saat dikoreksi
    function isi(el, teks) {
        el.textContent = '';
        teks.split('[lengkapi]').forEach((bag, i) => {
            if (i) { const m = document.createElement('mark'); m.textContent = '[lengkapi]'; el.appendChild(m); }
            el.appendChild(document.createTextNode(bag));
        });
    }

    let aktif = null, bolehTerbang = true; // mode jelajah mematikan terbang kamera
    function buka(id, terbang = true) {
        const l = L.find((x) => x.id === id);
        if (!l) return;
        aktif = l;
        judul.textContent = l.nama;
        isi(ringkas, l.ringkas);
        daftar.textContent = '';
        l.fakta.forEach((f) => isi(daftar.appendChild(document.createElement('li')), f));
        daftar.hidden = !l.fakta.length;
        panel.hidden = false;
        panel.scrollTop = 0;
        labels.aktif(id);
        if (l.kotak) {
            const [x0, x1, z0, z1] = l.kotak;
            cincin.position.set((x0 + x1) / 2, 0.35, (z0 + z1) / 2);
            // elips tipis mengikuti bentuk area landmark
            cincin.userData.rx = (x1 - x0) * 0.62 + 4;
            cincin.userData.rz = (z1 - z0) * 0.62 + 4;
            cincin.visible = true;
        } else cincin.visible = false;
        if (terbang && bolehTerbang) {
            if (l.preset != null) kamera.preset(l.preset);
            else kamera.terbang(l.view.pos, l.view.target);
        }
        if (typeof setMenu === 'function') setMenu(false);
        tutupBtn.focus({ preventScroll: true });
    }
    function tutup() {
        if (!aktif) return;
        aktif = null;
        panel.hidden = true;
        cincin.visible = false;
        labels.aktif(null);
    }
    tutupBtn.addEventListener('click', tutup);
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && aktif) tutup(); });

    // tombol preset: landmark yang sama ikut dibuka, preset lain menutup kartu
    document.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
        const l = L.find((x) => x.preset === +b.dataset.v);
        if (l) buka(l.id, false);
        else tutup();
    }));

    // ketukan (bukan seretan) di adegan
    let turun = null;
    canvas.addEventListener('pointerdown', (e) => { turun = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
    canvas.addEventListener('pointerup', (e) => {
        const d = turun;
        turun = null;
        if (!d || !e.isPrimary || e.button > 0) return;
        if (e.pointerType === 'mouse' && typeof jelajah !== 'undefined' && jelajah.aktif) return; // klik dipakai mengunci kursor
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 400) return;
        const l = pilih(e.clientX, e.clientY);
        if (l) buka(l.id);
        else tutup();
    });

    // kursor tangan saat mouse berada di atas landmark
    let gerak = null;
    canvas.addEventListener('pointermove', (e) => { gerak = e.pointerType === 'mouse' && !e.buttons ? e : null; });
    canvas.addEventListener('pointerleave', () => { gerak = null; });

    return {
        buka,
        tutup,
        bolehTerbang(on) {
            bolehTerbang = on;
        },
        update(t) {
            if (gerak && typeof jelajah !== 'undefined' && jelajah.aktif) gerak = null;
            if (gerak) {
                const di = pilih(gerak.clientX, gerak.clientY);
                canvas.style.cursor = di ? 'pointer' : panBtn.classList.contains('on') ? 'move' : '';
                gerak = null;
            }
            if (cincin.visible) {
                const k = 1 + 0.04 * Math.sin(t * 2.5);
                cincin.scale.set(cincin.userData.rx * k, cincin.userData.rz * k, 1);
                cincin.material.opacity = (0.45 + 0.25 * Math.sin(t * 2.5)) * (1 - 0.6 * tema.malam);
            }
        },
    };
})();
