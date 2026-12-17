/* Pagar pengaman di sepanjang tepi sungai dan kolam pulau: tiang biru dengan dua pipa kuning, sama seperti pagar di depan kantor.
 * Dibuat setelah core/optimasi.js sebagai satu mesh (1 draw call). Pagar dilewati di jalan/jembatan, dermaga, bangunan di tepi air,
 * dan tepi yang sudah berpagar (CONFIG.jelajah.tanpaPembatas). Larangan masuk air untuk pemain sendiri ada di jelajah/mode.js. */
const pembatas = (function () {
    const J = CONFIG.jelajah, D = J.dermaga, JARAK = 3, TINGGI = 1.1;
    const lewati = (x, z) =>
        (J.tanpaPembatas || []).some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1) ||
        (Math.abs(x - D.x) < D.lebar / 2 + 1.2 && z > D.z0 - 3 && z < D.z1 + 1) ||
        world.roads.some((r) => !r.elevated && distToLine(x, z, r.pts) < r.width / 2 + 1.5) ||
        tabrakan.didalam(x, z, 0.2, 1.2);

    /* titik-titik tiap JARAK meter di sepanjang garis tertutup; ok = berbatasan dengan air di satu sisi */
    function susur(titik, uji) {
        const hasil = [], n = titik.length;
        let sisa = 0;
        for (let i = 0; i < n; i++) {
            const [ax, az] = titik[i], [bx, bz] = titik[(i + 1) % n], L = Math.hypot(bx - ax, bz - az);
            if (L < 1e-6) continue;
            const tx = (bx - ax) / L, tz = (bz - az) / L;
            for (let s = sisa; s < L; s += JARAK) hasil.push(uji(ax + tx * s, az + tz * s, -tz, tx));
            sisa = (((sisa - L) % JARAK) + JARAK) % JARAK;
        }
        return hasil;
    }
    const deret = [];
    world.land.forEach((poly) => deret.push(susur(poly, (x, z, nx, nz) => {
        for (const s of [1, -1]) {
            const ax = x + s * nx * 1.2, az = z + s * nz * 1.2;
            if (tabrakan.dasar(ax, az).air && !tabrakan.dasar(x - s * nx * 1.2, z - s * nz * 1.2).air) {
                const px = x - s * nx * 0.3, pz = z - s * nz * 0.3; // sedikit ke darat dari garis tepi
                return { x: px, z: pz, ok: !lewati(px, pz) };
            }
        }
        return { x, z, ok: false };
    })));
    // kolam di pulau (elips CONFIG.danau)
    const K = CONFIG.danau, n = Math.max(12, Math.round((Math.PI * (K.rx + K.rz)) / JARAK)), elips = [];
    for (let i = 0; i < n; i++) elips.push([K.x + Math.cos((i / n) * Math.PI * 2) * (K.rx + 0.4), K.z + Math.sin((i / n) * Math.PI * 2) * (K.rz + 0.4)]);
    deret.push(elips.map(([x, z]) => ({ x, z, ok: !lewati(x, z) })));

    // ===== satu geometri berwarna per-vertex =====
    const kotak = new T.BoxGeometry(1, 1, 1).toNonIndexed(), kp = kotak.attributes.position.array, kn = kotak.attributes.normal.array;
    const biru = new T.Color(0x3566d6), kuning = new T.Color(0xf0cf3c);
    const pos = [], nor = [], col = [], mx = new T.Matrix4(), q = new T.Quaternion(), sb = new T.Vector3(), v = new T.Vector3(), nv = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    /* sisi kotak (urutan BoxGeometry): 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z. Sisi yang tak pernah terlihat tidak dibuat:
     * alas tiang (tertanam) serta alas dan ujung pipa (bertemu pipa berikutnya di tiang). */
    const SISI_TIANG = [0, 1, 2, 4, 5], SISI_PIPA = [2, 4, 5];
    function tambah(cx, cy, cz, sx, sy, sz, sudut, warna, sisi) {
        mx.compose(sb.set(cx, cy, cz), q.setFromAxisAngle(Y, sudut), v.set(sx, sy, sz));
        const rot = new T.Matrix3().setFromMatrix4(mx);
        for (let i = 0; i < kp.length; i += 3) {
            if (!sisi.includes(Math.floor(i / 18))) continue;
            v.set(kp[i], kp[i + 1], kp[i + 2]).applyMatrix4(mx);
            pos.push(v.x, v.y, v.z);
            nv.set(kn[i], kn[i + 1], kn[i + 2]).applyMatrix3(rot).normalize();
            nor.push(nv.x, nv.y, nv.z);
            col.push(warna.r, warna.g, warna.b);
        }
    }
    let tiang = 0;
    deret.forEach((d) => d.forEach((a, i) => {
        if (!a.ok) return;
        tambah(a.x, TINGGI / 2, a.z, 0.13, TINGGI, 0.13, 0, biru, SISI_TIANG);
        tiang++;
        const b = d[(i + 1) % d.length];
        const L = Math.hypot(b.x - a.x, b.z - a.z);
        if (!b.ok || L > JARAK * 1.7 || L < 0.1) return;
        const sudut = -Math.atan2(b.z - a.z, b.x - a.x);
        [0.55, 1.0].forEach((y) => tambah((a.x + b.x) / 2, y, (a.z + b.z) / 2, L, 0.07, 0.07, sudut, kuning, SISI_PIPA));
    }));
    const ge = new T.BufferGeometry();
    ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    ge.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    ge.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    ge.computeBoundingSphere();
    const mesh = new T.Mesh(ge, new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.7 }));
    mesh.receiveShadow = true;
    scene.add(mesh);
    return { tiang, mesh };
})();
