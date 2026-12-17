// ===== performa: gabungkan mesh statis per material & per petak 100 m agar draw call jauh berkurang =====
// Objek yang bergerak harus dikecualikan di sini. Material yang diubah setNight() tidak boleh disatukan dengan material lain.
(function mergeStatic() {
    const moving = new Set([moon, ...hy]); veh.forEach(v => v.m.traverse(o => moving.add(o)));
    const keep = new Set([m.white, cream, glass, wGlass, boothGlow, lobbyGlow, messGlow, mlGlow, faceM, lampM]), same = {}, groups = {};
    const canon = mt => {
        if (!mt.isMeshStandardMaterial || mt.map || mt.emissiveMap || keep.has(mt)) return mt;
        const k = [mt.color.getHex(), mt.emissive.getHex(), mt.roughness, mt.metalness, mt.flatShading, mt.side].join();
        return same[k] || (same[k] = mt)
    };
    scene.updateMatrixWorld(true);
    const c = new T.Vector3();
    scene.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || !o.visible || moving.has(o) || Array.isArray(o.material) || o.material.transparent) return;
        const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
        c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
        const mt = canon(o.material), k = [mt.uuid, o.castShadow, o.receiveShadow, Math.floor(c.x / 100), Math.floor(c.z / 100)].join();
        (groups[k] || (groups[k] = { mt, list: [] })).list.push(o)
    });
    for (const k in groups) {
        const { mt, list } = groups[k]; if (list.length < 2) { list[0].material = mt; continue }
        let nv = 0, ni = 0;
        list.forEach(o => { const g = o.geometry, n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n });
        const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
        let v0 = 0, i0 = 0;
        list.forEach(o => {
            const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, ix = g.index ? g.index.array : null, cnt = ix ? ix.length : n;
            pos.set(g.attributes.position.array, v0 * 3); nor.set(g.attributes.normal.array, v0 * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, v0 * 2);
            const flip = o.matrixWorld.determinant() < 0;
            for (let i = 0; i < cnt; i++) { const j = flip ? i - i % 3 + [0, 2, 1][i % 3] : i; idx[i0 + i] = v0 + (ix ? ix[j] : j) }
            v0 += n; i0 += cnt; o.parent.remove(o)
        });
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1));
        const merged = new T.Mesh(g, mt); merged.castShadow = list[0].castShadow; merged.receiveShadow = list[0].receiveShadow; scene.add(merged)
    }
})();
