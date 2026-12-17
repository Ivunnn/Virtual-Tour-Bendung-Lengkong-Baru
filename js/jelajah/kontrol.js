/* Masukan mode jelajah.
 * Desktop: WASD/panah, Shift (lari), Spasi (lompat atau rem), E (naik/turun kendaraan), Q (info).
 *          Kursor dikunci di kanvas (pointer lock): gerakan mouse memutar kamera; Esc melepas kursor.
 * Layar sentuh: joystick, tombol Lompat/Rem, Lari. Joystick dan tombol ada di atas kanvas, jadi tidak ikut memutar kamera. */
const kontrol = (function () {
    const tekan = new Set();
    let aktif = false, mintaLompat = false, mintaInfo = false, mintaAksi = false, lariSentuh = false, remSentuh = false;
    let putarX = 0, putarY = 0;
    const KUNCI = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyQ'];
    const mengetik = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    const kanvas = ren.domElement;

    addEventListener('keydown', (e) => {
        if (!aktif || e.ctrlKey || e.metaKey || e.altKey || mengetik() || !KUNCI.includes(e.code)) return;
        e.preventDefault();
        if (e.repeat) return;
        tekan.add(e.code);
        if (e.code === 'Space') mintaLompat = true;
        if (e.code === 'KeyQ') mintaInfo = true;
        if (e.code === 'KeyE') mintaAksi = true;
    });
    addEventListener('keyup', (e) => {
        tekan.delete(e.code);
        if (aktif && KUNCI.includes(e.code)) e.preventDefault(); // Spasi tidak menekan tombol yang sedang fokus
    });
    addEventListener('blur', () => tekan.clear());

    // ===== kursor terkunci: gerakan mouse memutar kamera =====
    const terkunci = () => document.pointerLockElement === kanvas;
    document.addEventListener('mousemove', (e) => {
        if (!aktif || !terkunci()) return;
        // abaikan lonjakan besar yang kadang muncul tepat setelah kursor dikunci
        if (Math.abs(e.movementX) > 300 || Math.abs(e.movementY) > 300) return;
        putarX += e.movementX;
        putarY += e.movementY;
    });

    // ===== joystick =====
    const stik = document.getElementById('stik'), kenop = document.getElementById('stikKenop');
    const R = 46;
    let jari = null, sx = 0, sy = 0;
    stik.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        stik.setPointerCapture(e.pointerId);
        const r = stik.getBoundingClientRect();
        jari = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
        gerakStik(e);
    });
    function gerakStik(e) {
        if (!jari || e.pointerId !== jari.id) return;
        let dx = e.clientX - jari.cx, dy = e.clientY - jari.cy;
        const d = Math.hypot(dx, dy);
        if (d > R) { dx *= R / d; dy *= R / d; }
        sx = dx / R;
        sy = -dy / R;
        kenop.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    stik.addEventListener('pointermove', gerakStik);
    const lepas = (e) => {
        if (!jari || e.pointerId !== jari.id) return;
        jari = null;
        sx = sy = 0;
        kenop.style.transform = '';
    };
    stik.addEventListener('pointerup', lepas);
    stik.addEventListener('pointercancel', lepas);

    // tombol Lompat menjadi Rem saat berkendara: ditahan selama jari menempel
    const lompatBtn = document.getElementById('lompatBtn'), lariBtn = document.getElementById('lariBtn');
    lompatBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        mintaLompat = true;
        remSentuh = true;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => lompatBtn.addEventListener(t, () => (remSentuh = false)));
    lariBtn.addEventListener('click', () => {
        lariSentuh = !lariSentuh;
        lariBtn.classList.toggle('on', lariSentuh);
        lariBtn.setAttribute('aria-pressed', lariSentuh);
    });

    const ada = (...k) => k.some((c) => tekan.has(c));
    return {
        set aktif(on) {
            aktif = on;
            if (!on) {
                tekan.clear();
                mintaLompat = mintaInfo = mintaAksi = remSentuh = false;
                putarX = putarY = 0;
            }
        },
        get terkunci() {
            return terkunci();
        },
        /* Kunci kursor di kanvas (hanya desktop; harus dipanggil dari klik atau tombol) */
        kunci() {
            if (isTouch || terkunci() || !kanvas.requestPointerLock) return;
            try {
                const janji = kanvas.requestPointerLock();
                if (janji && janji.catch) janji.catch(() => {});
            } catch (e) { /* peramban menolak: kamera tetap bisa diputar dengan seret */ }
        },
        lepasKunci() {
            if (terkunci()) document.exitPointerLock();
        },
        /* Gerakan mouse (piksel) sejak panggilan terakhir */
        ambilPutar() {
            const h = [putarX, putarY];
            putarX = putarY = 0;
            return h;
        },
        /* x: kanan +, y: maju +; panjang 0..1. Lari dari Shift, tombol Lari, atau joystick ditekan penuh.
         * rem: Spasi atau tombol Rem ditahan (dipakai saat berkendara). */
        baca() {
            let x = (ada('KeyD', 'ArrowRight') ? 1 : 0) - (ada('KeyA', 'ArrowLeft') ? 1 : 0);
            let y = (ada('KeyW', 'ArrowUp') ? 1 : 0) - (ada('KeyS', 'ArrowDown') ? 1 : 0);
            let lari = ada('ShiftLeft', 'ShiftRight') || lariSentuh;
            const papan = Math.hypot(x, y);
            if (papan > 1) { x /= papan; y /= papan; }
            if (jari) {
                const d = Math.hypot(sx, sy);
                if (d > 0.12) { x = sx; y = sy; }
                if (d > 0.92) lari = true;
            }
            const hasil = { x, y, lari, lompat: mintaLompat, rem: ada('Space') || remSentuh, info: mintaInfo, aksi: mintaAksi };
            mintaLompat = mintaInfo = mintaAksi = false;
            return hasil;
        },
        /* tombol aksi di layar (naik/turun) meneruskan ke sini */
        tekanAksi() {
            mintaAksi = true;
        },
    };
})();
