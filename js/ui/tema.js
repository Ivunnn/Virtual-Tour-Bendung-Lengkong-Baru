/* Mode siang/malam dengan transisi halus, genangan cahaya lampu, dan efek tilt-shift. */
const tema = (function () {
    const night = document.getElementById('night'), tilt = document.getElementById('tilt');
    const c = new T.Color();
    const lerpHex = (target, a, b, k) => target.setHex(a).lerp(c.setHex(b), k);
    const lerp = (a, b, k) => a + (b - a) * k;

    // genangan cahaya di tanah di bawah setiap halo lampu: satu InstancedMesh, satu draw call
    const genangan = (function () {
        const titik = [], v = new T.Vector3();
        scene.updateMatrixWorld(true);
        nightOnly.forEach((o) => {
            if (!o.isSprite) return;
            o.getWorldPosition(v);
            titik.push([v.x, v.z, o.scale.x]);
        });
        const tex = canvasTex(128, 128, (g) => {
            const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
            gr.addColorStop(0, 'rgba(255,214,140,.7)');
            gr.addColorStop(0.45, 'rgba(255,196,120,.25)');
            gr.addColorStop(1, 'rgba(255,190,110,0)');
            g.fillStyle = gr;
            g.fillRect(0, 0, 128, 128);
        });
        const geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
        const mat = new T.MeshBasicMaterial({
            map: tex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending,
            polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
        });
        const o = new T.InstancedMesh(geo, mat, titik.length), d = new T.Object3D();
        titik.forEach(([x, z, s], i) => {
            d.position.set(x, 0.2, z);
            d.scale.setScalar(s * 1.25);
            d.updateMatrix();
            o.setMatrixAt(i, d.matrix);
        });
        o.visible = false;
        o.frustumCulled = false;
        scene.add(o);
        return o;
    })();

    // bahan bertekstur tanpa cahaya (papan nama, buih, pagar) ikut diredupkan saat malam
    const tanpaCahaya = new Set();
    scene.traverse((o) => {
        if (o.isMesh && o.material.isMeshBasicMaterial && o.material.map && o !== genangan) tanpaCahaya.add(o.material);
    });

    let k = 0, tuju = 0;
    function terap() {
        lerpHex(hemi.color, 0xd4e8ff, 0x5c74b0, k);
        lerpHex(hemi.groundColor, 0x86956a, 0x18222e, k);
        hemi.intensity = lerp(0.66, 0.5, k);
        lerpHex(sun.color, 0xffecd2, 0x9db4ea, k);
        sun.intensity = lerp(0.8, 0.3, k);
        isi.intensity = lerp(0.16, 0.06, k);
        glowMats.forEach((mt) => lerpHex(mt.emissive, mt.userData.glow.day, mt.userData.glow.night, k));
        haloM.opacity = k;
        nightOnly.forEach((o) => (o.visible = k > 0.01));
        genangan.visible = k > 0.01;
        genangan.material.opacity = k * 0.6;
        tanpaCahaya.forEach((mt) => mt.color.setScalar(lerp(1, 0.45, k)));
        langit.setMalam(k);
        bahanAir.setMalam(k);
    }
    night.onclick = () => {
        const on = night.classList.toggle('on');
        tuju = on ? 1 : 0;
        document.body.classList.toggle('night', on);
    };
    const setTilt = (on) => {
        tilt.classList.toggle('on', on);
        document.body.classList.toggle('tiltshift', on);
    };
    tilt.onclick = () => setTilt(!tilt.classList.contains('on'));
    setTilt(!isTouch);
    terap();

    return {
        get malam() {
            return k;
        },
        update(dt) {
            if (k === tuju) return;
            k = tuju > k ? Math.min(tuju, k + dt / 1.2) : Math.max(tuju, k - dt / 1.2);
            terap();
        },
    };
})();
