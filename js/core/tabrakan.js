/* Bentuk tabrakan untuk mode jelajah (jelajah/mode.js).
 * Dijalankan tepat sebelum core/optimasi.js: setelah itu mesh digabung per material dan bentuk per bangunan hilang.
 * Setiap mesh padat disimpan sebagai kotak tegak yang boleh berputar di sumbu Y (silinder disimpan sebagai elips).
 * Daratan, air, dan jalan tidak disimpan sebagai kotak: ketinggiannya dihitung dari CONFIG dan world. */
const tabrakan = (function () {
    const B = CONFIG.bounds, PETAK = 16, NX = Math.ceil((B.x1 - B.x0) / PETAK) + 1, NZ = Math.ceil((B.z1 - B.z0) / PETAK) + 1;
    const kotak = [], grid = Array.from({ length: NX * NZ }, () => []);
    const ix = (x) => Math.min(NX - 1, Math.max(0, Math.floor((x - B.x0) / PETAK)));
    const iz = (z) => Math.min(NZ - 1, Math.max(0, Math.floor((z - B.z0) / PETAK)));

    // ===== kumpulkan =====
    scene.updateMatrixWorld(true);
    const bb = new T.Box3(), pusat = new T.Vector3(), uk = new T.Vector3();
    const tampak = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    scene.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent || !tampak(o)) return;
        const g = o.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const e = o.matrixWorld.elements, sy = Math.hypot(e[4], e[5], e[6]);
        let x, z, hx, hz, y0, y1, ang = 0;
        if (sy > 0 && Math.abs(e[5]) / sy > 0.999) {
            // tegak: kotak berputar di sumbu Y
            const sx = Math.hypot(e[0], e[1], e[2]), sz = Math.hypot(e[8], e[9], e[10]);
            g.boundingBox.getCenter(pusat).applyMatrix4(o.matrixWorld);
            g.boundingBox.getSize(uk);
            [x, z, hx, hz] = [pusat.x, pusat.z, (uk.x * sx) / 2, (uk.z * sz) / 2];
            [y0, y1] = [pusat.y - (uk.y * sy) / 2, pusat.y + (uk.y * sy) / 2];
            ang = Math.atan2(-e[2], e[0]);
        } else {
            // miring (bidang datar, atap miring): kotak sejajar sumbu dunia
            bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
            bb.getCenter(pusat);
            [x, z, hx, hz, y0, y1] = [pusat.x, pusat.z, (bb.max.x - bb.min.x) / 2, (bb.max.z - bb.min.z) / 2, bb.min.y, bb.max.y];
        }
        if (y1 - y0 < 0.15 || y1 < -3.6 || hx > 150 || hz > 150) return; // bidang dan marka tipis, bawah papan, alas
        const elips = g.type === 'CylinderGeometry';
        const b = { x, z, hx, hz, y0, y1, c: Math.cos(ang), s: Math.sin(ang), elips };
        const ex = Math.abs(b.c) * hx + Math.abs(b.s) * hz, ez = Math.abs(b.s) * hx + Math.abs(b.c) * hz;
        const n = kotak.push(b) - 1;
        for (let i = ix(x - ex); i <= ix(x + ex); i++) for (let j = iz(z - ez); j <= iz(z + ez); j++) grid[i * NZ + j].push(n);
    });

    // ===== kueri =====
    const cap = new Uint32Array(kotak.length);
    let giliran = 0;
    function sekitar(x0, z0, x1, z1, fn) {
        giliran++;
        for (let i = ix(Math.min(x0, x1)); i <= ix(Math.max(x0, x1)); i++) {
            for (let j = iz(Math.min(z0, z1)); j <= iz(Math.max(z0, z1)); j++) {
                for (const n of grid[i * NZ + j]) {
                    if (cap[n] === giliran) continue;
                    cap[n] = giliran;
                    fn(kotak[n]);
                }
            }
        }
    }
    // koordinat lokal kotak (lx, lz); elips dinormalkan menjadi lingkaran berjari-jari hx
    const lokal = (b, x, z) => {
        const dx = x - b.x, dz = z - b.z, lx = b.c * dx - b.s * dz, lz = b.s * dx + b.c * dz;
        return b.elips ? [lx, (lz * b.hx) / b.hz] : [lx, lz];
    };
    const didalam = (b, x, z) => {
        const [lx, lz] = lokal(b, x, z);
        return b.elips ? lx * lx + lz * lz <= b.hx * b.hx : Math.abs(lx) <= b.hx && Math.abs(lz) <= b.hz;
    };

    const D = CONFIG.danau;
    return {
        jumlah: kotak.length,
        /* Apakah titik (x, z) berada di dalam kotak yang menghalangi antara ketinggian bawah..atas */
        didalam(x, z, bawah, atas) {
            let ya = false;
            sekitar(x, z, x, z, (b) => { if (!ya && b.y1 > bawah && b.y0 < atas && didalam(b, x, z)) ya = true; });
            return ya;
        },
        /* Dasar papan di (x, z): darat setinggi 0, atau muka air (air: true). Kolam di pulau juga dihitung air. */
        dasar(x, z) {
            const dx = (x - D.x) / D.rx, dz = (z - D.z) / D.rz;
            if (dx * dx + dz * dz < 0.96) return { y: 0.75, air: true };
            if (world.land.some((p) => inPolygon(x, z, p))) return { y: 0, air: false };
            const w = world.air.find((a) => inPolygon(x, z, a.poly));
            return w ? { y: w.y, air: true } : { y: 0, air: false };
        },
        /* Permukaan padat tertinggi (jalan, jembatan, atau puncak kotak) di (x, z) yang tidak lebih tinggi dari batas */
        permukaan(x, z, batas) {
            let y = -Infinity;
            world.roads.forEach((r) => {
                const h = (r.elevated || 0) + 0.14;
                if (h <= batas && h > y && distToLine(x, z, r.pts) < r.width / 2) y = h;
            });
            sekitar(x, z, x, z, (b) => {
                if (b.y1 <= batas && b.y1 > y && didalam(b, x, z)) y = b.y1;
            });
            return y;
        },
        /* Dorong lingkaran (p.x, p.z, jari-jari r) keluar dari kotak yang menghalangi antara ketinggian bawah..atas */
        dorong(p, r, bawah, atas) {
            for (let it = 0; it < 2; it++) {
                sekitar(p.x - r, p.z - r, p.x + r, p.z + r, (b) => {
                    if (b.y1 <= bawah || b.y0 >= atas) return;
                    let [lx, lz] = lokal(b, p.x, p.z), nx, nz;
                    if (b.elips) {
                        const d = Math.hypot(lx, lz), min = b.hx + r;
                        if (d >= min) return;
                        const k = d > 1e-6 ? min / d : 1;
                        [nx, nz] = d > 1e-6 ? [lx * k, lz * k] : [min, 0];
                        nz = (nz * b.hz) / b.hx;
                    } else {
                        const cx = Math.max(-b.hx, Math.min(b.hx, lx)), cz = Math.max(-b.hz, Math.min(b.hz, lz));
                        const ddx = lx - cx, ddz = lz - cz, d = Math.hypot(ddx, ddz);
                        if (d >= r) return;
                        if (d > 1e-6) [nx, nz] = [cx + (ddx / d) * r, cz + (ddz / d) * r];
                        else if (b.hx - Math.abs(lx) < b.hz - Math.abs(lz)) [nx, nz] = [Math.sign(lx || 1) * (b.hx + r), lz];
                        else [nx, nz] = [lx, Math.sign(lz || 1) * (b.hz + r)];
                    }
                    // kembali ke koordinat dunia
                    p.x = b.x + b.c * nx + b.s * nz;
                    p.z = b.z - b.s * nx + b.c * nz;
                });
            }
        },
        /* Bagian (0..1) ruas a->b sebelum menabrak kotak besar; dipakai agar kamera tidak masuk ke dalam rumah */
        potong(a, b) {
            let t = 1;
            const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
            sekitar(a.x, a.z, b.x, b.z, (k) => {
                if (Math.min(k.hx, k.hz) < 0.6 || k.y1 - k.y0 < 1.5) return;
                // uji slab di koordinat lokal kotak
                const [ax, az] = [k.c * (a.x - k.x) - k.s * (a.z - k.z), k.s * (a.x - k.x) + k.c * (a.z - k.z)];
                const [vx, vz] = [k.c * dx - k.s * dz, k.s * dx + k.c * dz];
                let t0 = 0, t1 = t;
                for (const [o, v, lo, hi] of [[ax, vx, -k.hx, k.hx], [a.y, dy, k.y0, k.y1], [az, vz, -k.hz, k.hz]]) {
                    if (Math.abs(v) < 1e-9) { if (o < lo || o > hi) return; continue; }
                    let ta = (lo - o) / v, tb = (hi - o) / v;
                    if (ta > tb) [ta, tb] = [tb, ta];
                    t0 = Math.max(t0, ta);
                    t1 = Math.min(t1, tb);
                    if (t0 > t1) return;
                }
                if (t0 > 0) t = Math.min(t, t0);
            });
            return t;
        },
    };
})();
