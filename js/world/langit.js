/* Langit: kubah gradasi dengan matahari, bulan, dan bintang berkelip; kabut jarak;
 * dan awan low-poly di sekeliling papan sehingga diorama tampak melayang di langit. */
const langit = (function () {
    const B = CONFIG.bounds, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
    const W = { // [siang, malam]
        Atas: [0x4b98ee, 0x040918],
        Cakrawala: [0xd8edfb, 0x1a2852],
        Bawah: [0xb4d5ef, 0x081230],
        Kabut: [0xcbe3f5, 0x0f1b3c],
    };
    const u = {
        uMatahari: { value: sun.position.clone().sub(sun.target.position).normalize() },
        uBulan: { value: new T.Vector3(0.5, 0.3, 0.81).normalize() },
        uMalam: { value: 0 },
        uWaktu: { value: 0 },
    };
    for (const n of ['Atas', 'Cakrawala', 'Bawah']) u['u' + n] = { value: new T.Color() };

    const kubah = new T.Mesh(new T.SphereGeometry(2800, 48, 24), new T.ShaderMaterial({
        uniforms: u,
        side: T.BackSide,
        depthWrite: false,
        vertexShader: `
            varying vec3 vArah;
            void main() {
                vArah = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                gl_Position.z = gl_Position.w; // selalu di bidang terjauh
            }`,
        fragmentShader: `
            uniform vec3 uAtas, uCakrawala, uBawah, uMatahari, uBulan;
            uniform float uMalam, uWaktu;
            varying vec3 vArah;
            float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
            void main() {
                vec3 d = normalize(vArah);
                float h = d.y, siang = 1.0 - uMalam;
                vec3 c = h > 0.0 ? mix(uCakrawala, uAtas, pow(h, 0.55)) : mix(uCakrawala, uBawah, pow(-h, 0.45));
                float s = max(dot(d, uMatahari), 0.0);
                // matahari: cakram kecil dan pendar
                c += siang * vec3(1.0, 0.93, 0.76) * (smoothstep(0.9993, 0.9996, s) * 0.8 + pow(s, 24.0) * 0.16);
                // bulan: cakram dengan bayangan sabit tipis dan pendar biru
                float mb = max(dot(d, uBulan), 0.0);
                float cakram = smoothstep(0.99935, 0.99955, mb);
                float sabit = smoothstep(0.9993, 0.99975, max(dot(d, normalize(uBulan + vec3(0.012, 0.006, -0.004))), 0.0));
                c = mix(c, mix(vec3(0.97, 0.96, 0.88), vec3(0.78, 0.8, 0.86), sabit * 0.5), cakram * uMalam);
                c += uMalam * vec3(0.5, 0.62, 1.0) * pow(mb, 90.0) * 0.28;
                // bintang berkelip
                vec3 g = d * 180.0, id = floor(g);
                float r = hash3(id);
                float bintang = step(0.985, r) * smoothstep(0.26, 0.0, length(fract(g) - 0.5));
                bintang *= (0.55 + 0.45 * sin(uWaktu * (1.2 + r * 3.0) + r * 60.0)) * (0.5 + 2.5 * (r - 0.985) / 0.015);
                c += uMalam * bintang * vec3(0.9, 0.94, 1.0) * (1.0 - cakram);
                gl_FragColor = vec4(c, 1.0);
            }`,
    }));
    kubah.frustumCulled = false;
    kubah.renderOrder = -10;
    scene.add(kubah);

    scene.fog = new T.Fog(W.Kabut[0], 1200, 3600);

    // awan low-poly: satu geometri gabungan, berputar pelan mengelilingi pusat papan
    const awan = (function () {
        const r = rng(91), puff = new T.IcosahedronGeometry(1, 1), mx = new T.Matrix4(), pos = [], nor = [];
        const q = new T.Quaternion(), v = new T.Vector3(), sk = new T.Vector3();
        for (let i = 0; i < 18; i++) {
            const a = (i / 18) * Math.PI * 2 + r() * 0.3, tinggi = r() < 0.6 ? -70 - r() * 130 : 30 + r() * 90;
            const x = Math.cos(a) * (640 + r() * 320), z = Math.sin(a) * (440 + r() * 260), s = 26 + r() * 34;
            const n = 5 + ((r() * 4) | 0);
            for (let j = 0; j < n; j++) {
                const t = j / (n - 1) - 0.5, rr = s * (0.55 + 0.45 * Math.cos(t * Math.PI)) * (0.8 + r() * 0.35);
                v.set(x + t * s * 2.6 + (r() - 0.5) * s * 0.4, tinggi + rr * 0.25 + (r() - 0.5) * s * 0.15, z + (r() - 0.5) * s * 0.7);
                q.setFromAxisAngle(sk.set(0, 1, 0), r() * 6);
                mx.compose(v, q, sk.set(rr, rr * 0.62, rr * 0.9));
                const g = puff.clone().applyMatrix4(mx);
                pos.push(...g.attributes.position.array);
                nor.push(...g.attributes.normal.array);
            }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
        const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x75879a, roughness: 1, flatShading: true }));
        o.position.set(cx, 0, cz);
        scene.add(o);
        return o;
    })();

    const c = new T.Color();
    function terap(malam) {
        for (const n of ['Atas', 'Cakrawala', 'Bawah']) u['u' + n].value.setHex(W[n][0]).lerp(c.setHex(W[n][1]), malam);
        u.uMalam.value = malam;
        scene.fog.color.setHex(W.Kabut[0]).lerp(c.setHex(W.Kabut[1]), malam);
        awan.material.color.setHex(0xffffff).lerp(c.setHex(0x5f6b88), malam);
        awan.material.emissive.setHex(0x75879a).lerp(c.setHex(0x0c1424), malam);
    }
    terap(0);

    return {
        setMalam: terap,
        update(dt, t) {
            kubah.position.copy(cam.position);
            u.uWaktu.value = t;
            awan.rotation.y += dt * 0.006;
        },
    };
})();
