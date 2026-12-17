/* Label lokasi yang mengikuti kamera. */
const labels = (function () {
    const root = document.getElementById('labels'), btn = document.getElementById('lab'), v = new T.Vector3();
    const els = CONFIG.labels.map(([text]) => {
        const d = document.createElement('div');
        d.textContent = text;
        return root.appendChild(d);
    });
    let show = true;
    btn.onclick = () => {
        show = !show;
        btn.classList.toggle('on', show);
        root.style.display = show ? '' : 'none';
    };
    return {
        update() {
            if (!show) return;
            const w = app.clientWidth, h = app.clientHeight;
            CONFIG.labels.forEach(([, x, y, z], i) => {
                v.set(x, y, z).project(cam);
                const d = els[i];
                d.style.display = v.z > 1 ? 'none' : '';
                d.style.left = (v.x * 0.5 + 0.5) * w + 'px';
                d.style.top = (-v.y * 0.5 + 0.5) * h + 'px';
            });
        },
    };
})();
