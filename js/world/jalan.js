/* Jalan dari CONFIG.roads: aspal, marka, lampu, jembatan otomatis di atas air, dan jalan tol layang. */
world.roads = CONFIG.roads.map((r) => ({ ...r, pts: chaikin(r.pts) }));

(function buildRoads() {
    function ribbon(pts, width, y, mt) {
        const L = offsetLine(pts, width / 2), R = offsetLine(pts, -width / 2), pos = [], idx = [];
        pts.forEach((_, i) => pos.push(L[i][0], y, L[i][1], R[i][0], y, R[i][1]));
        for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        const o = new T.Mesh(g, mt);
        o.receiveShadow = true;
        return add(o);
    }
    // polygonOffset: aspal selalu menang di atas dek/tanah yang hampir sebidang (cegah z-fighting)
    const asphalt = M(0x6e7480, { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), mark = M(0xf7f4e8, { side: T.DoubleSide, emissive: 0x333333 }), rail = M(0xf2f2f2);

    world.roads.forEach((r) => {
        const y = (r.elevated || 0) + 0.14, half = r.width / 2;
        ribbon(r.pts, r.width, y, asphalt);
        walkAlong(r.pts, 9, (x, z, ang) => {
            const dash = box(3, 0.12, 0.28, mark, x, y, z);
            dash.rotation.y = ang;
            dash.castShadow = false;
        });

        // dek + pagar di bawah jalan layang, atau di ruas yang melintas di atas air
        for (let i = 1; i < r.pts.length; i++) {
            const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], len = Math.hypot(bx - ax, bz - az);
            const mx = (ax + bx) / 2, mz = (az + bz) / 2, ang = -Math.atan2(bz - az, bx - ax);
            if (!r.elevated && (diDarat(mx, mz) || dalamTerlarang(mx, mz))) continue;
            // puncak dek 0,3 m di bawah aspal: tidak sebidang, tidak saling berkedip
            const dek = box(len + 0.4, 1.1, r.width + 1.2, m.conc, mx, y - 1.4, mz);
            dek.rotation.y = ang;
            dek.castShadow = false;   // bayangan dek jatuh tepat di aspal di atasnya dan membuat belang
            const nx = (bz - az) / len, nz = -(bx - ax) / len;
            [-1, 1].forEach((s) => box(len + 0.4, 0.9, 0.35, rail, mx + nx * s * (half + 0.45), y, mz + nz * s * (half + 0.45)).rotation.y = ang);
            if (r.elevated) box(len + 0.4, 0.8, 0.5, rail, mx, y, mz).rotation.y = ang;
        }
        if (r.elevated) {
            walkAlong(r.pts, 32, (x, z, ang, ux, uz) => {
                [-1, 1].forEach((s) => {
                    const px = x + uz * s * half * 0.5, pz = z - ux * s * half * 0.5;
                    // tiang tidak boleh berdiri di jalan yang lewat di bawahnya
                    if (world.roads.some((o) => !o.elevated && distToLine(px, pz, o.pts) < o.width / 2 + 2)) return;
                    box(2.4, y + 2.9, 2.4, m.conc, px, -4, pz);
                });
            });
            return;
        }
        if (r.width < 6) return;
        walkAlong(r.pts, 55, (x, z, ang, ux, uz) => {
            const lx = x - uz * (half + 1), lz = z + ux * (half + 1);
            if (!diDarat(lx, lz) || dalamTerlarang(lx, lz)) return;
            cyl(0.14, 7, m.conc, lx, 0, lz, 6);
            box(0.9, 0.3, 0.9, lampM, lx, 7, lz);
            addPL(lx, 6.6, lz, 34);
        });
    });
})();
