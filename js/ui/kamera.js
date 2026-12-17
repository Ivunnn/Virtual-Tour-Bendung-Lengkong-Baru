/* Preset sudut pandang, titik tengah, mode geser, dan putar otomatis. */
const kamera = (function () {
    let goal = null;
    const centers = ['c1', 'c2', 'c3'].map((id) => document.getElementById(id));
    const mark = (active) => centers.forEach((b) => b.classList.toggle('on', b === active));
    function viewPosition(i) {
        const p = new T.Vector3(...CONFIG.views[i].pos), t = new T.Vector3(...CONFIG.views[i].target);
        // di layar tegak, mundurkan kamera agar seluruh diorama tetap masuk
        const aspect = app.clientWidth / app.clientHeight;
        if ((i === 0 || i === 7) && aspect < 1.3) p.sub(t).multiplyScalar(Math.min(1.75, 1.3 / aspect)).add(t);
        return { p, t };
    }
    document.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
        goal = viewPosition(+b.dataset.v);
        mark(null);
    }));
    centers.forEach((b) => b.addEventListener('click', () => {
        const t = new T.Vector3(...CONFIG.pusat[b.id]), off = cam.position.clone().sub(ctl.target);
        off.setLength(Math.min(off.length(), 230));
        goal = { p: t.clone().add(off), t };
        mark(b);
    }));
    ctl.addEventListener('start', () => (goal = null));
    document.getElementById('rot').onclick = (e) => {
        ctl.autoRotate = !ctl.autoRotate;
        e.target.classList.toggle('on', ctl.autoRotate);
    };
    const pan = document.getElementById('pan');
    pan.onclick = () => {
        const on = pan.classList.toggle('on');
        ctl.mouseButtons.LEFT = on ? T.MOUSE.PAN : T.MOUSE.ROTATE;
        ctl.mouseButtons.RIGHT = on ? T.MOUSE.ROTATE : T.MOUSE.PAN;
        ctl.touches.ONE = on ? T.TOUCH.PAN : T.TOUCH.ROTATE;
        ctl.domElement.style.cursor = on ? 'move' : '';
    };
    const B = CONFIG.bounds, clamped = new T.Vector3();
    return {
        /* true selama mode jelajah: target boleh turun di bawah 0 (berenang) dan tidak dijepit */
        bebas: false,
        /* Terbang ke preset nomor i (sama seperti menekan tombolnya) */
        preset(i) {
            goal = viewPosition(i);
            mark(null);
        },
        /* Terbang ke posisi kamera p dan titik bidik t (array [x, y, z]) */
        terbang(p, t) {
            goal = { p: new T.Vector3(...p), t: new T.Vector3(...t) };
            mark(null);
        },
        start() {
            const v = viewPosition(0);
            cam.position.copy(v.p);
            ctl.target.copy(v.t);
        },
        update() {
            if (goal) {
                cam.position.lerp(goal.p, 0.07);
                ctl.target.lerp(goal.t, 0.07);
                if (cam.position.distanceTo(goal.p) < 0.5) {
                    cam.position.copy(goal.p);
                    ctl.target.copy(goal.t);
                    goal = null;
                }
            }
            // putar otomatis dijeda selama kamera menuju preset
            const ar = ctl.autoRotate;
            if (goal) ctl.autoRotate = false;
            ctl.update();
            ctl.autoRotate = ar;
            const t = ctl.target;
            if (this.bebas) return;
            clamped.set(Math.min(B.x1, Math.max(B.x0, t.x)), Math.min(40, Math.max(0, t.y)), Math.min(B.z1, Math.max(B.z0, t.z)));
            if (!clamped.equals(t)) {
                cam.position.add(clamped.clone().sub(t));
                t.copy(clamped);
            }
        },
    };
})();
