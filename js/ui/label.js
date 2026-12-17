/* Label lokasi yang mengikuti kamera. Tiap label adalah tombol yang membuka kartu info. */
const labels = (function () {
    const root = document.getElementById('labels'), btn = document.getElementById('lab'), v = new T.Vector3();
    const daftar = CONFIG.landmark.filter((l) => l.label).map((l) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = l.nama;
        b.setAttribute('aria-label', 'Info: ' + l.nama);
        b.addEventListener('click', () => info.buka(l.id));
        root.appendChild(b);
        return { l, b };
    });
    let show = true;
    btn.onclick = () => {
        show = !show;
        btn.classList.toggle('on', show);
        root.style.display = show ? '' : 'none';
    };
    return {
        aktif(id) {
            daftar.forEach(({ l, b }) => b.classList.toggle('aktif', l.id === id));
        },
        update() {
            if (!show) return;
            const w = app.clientWidth, h = app.clientHeight;
            daftar.forEach(({ l, b }) => {
                v.set(...l.label).project(cam);
                b.style.display = v.z > 1 ? 'none' : '';
                b.style.left = (v.x * 0.5 + 0.5) * w + 'px';
                b.style.top = (-v.y * 0.5 + 0.5) * h + 'px';
            });
        },
    };
})();
