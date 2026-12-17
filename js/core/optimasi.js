/* Gabungkan mesh statis per material dan per petak agar draw call sedikit.
 * Dijalankan sebelum air dan kendaraan dibuat, jadi objek bergerak tidak ikut tergabung. */
(function mergeStatic() {
    const PETAK = 220, same = {}, groups = {}, keep = new Set([...glowMats, ...bahanKhusus]), c = new T.Vector3();
    const canon = (mt) => {
        if (!mt.isMeshStandardMaterial || mt.map || mt.emissiveMap || keep.has(mt)) return mt;
        const k = [mt.color.getHex(), mt.emissive.getHex(), mt.roughness, mt.metalness, mt.flatShading, mt.side].join();
        return same[k] || (same[k] = mt);
    };
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || !o.visible || Array.isArray(o.material) || o.material.transparent) return;
        const g = o.geometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
        const mt = canon(o.material);
        const k = [mt.uuid, o.castShadow, o.receiveShadow, Math.floor(c.x / PETAK), Math.floor(c.z / PETAK)].join();
        (groups[k] || (groups[k] = { mt, list: [] })).list.push(o);
    });
    for (const { mt, list } of Object.values(groups)) {
        if (list.length < 2) { list[0].material = mt; continue; }
        let nv = 0, ni = 0;
        list.forEach((o) => {
            const g = o.geometry, n = g.attributes.position.count;
            nv += n;
            ni += g.index ? g.index.count : n;
        });
        const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
        let v0 = 0, i0 = 0;
        list.forEach((o) => {
            const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count;
            const ix = g.index ? g.index.array : null, cnt = ix ? ix.length : n;
            pos.set(g.attributes.position.array, v0 * 3);
            nor.set(g.attributes.normal.array, v0 * 3);
            if (g.attributes.uv) uv.set(g.attributes.uv.array, v0 * 2);
            const flip = o.matrixWorld.determinant() < 0;
            for (let i = 0; i < cnt; i++) {
                const j = flip ? i - (i % 3) + [0, 2, 1][i % 3] : i;
                idx[i0 + i] = v0 + (ix ? ix[j] : j);
            }
            v0 += n;
            i0 += cnt;
            o.parent.remove(o);
        });
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(pos, 3));
        g.setAttribute('normal', new T.BufferAttribute(nor, 3));
        g.setAttribute('uv', new T.BufferAttribute(uv, 2));
        g.setIndex(new T.BufferAttribute(idx, 1));
        const merged = new T.Mesh(g, mt);
        merged.castShadow = list[0].castShadow;
        merged.receiveShadow = list[0].receiveShadow;
        scene.add(merged);
    }
    ren.shadowMap.needsUpdate = true;
})();
