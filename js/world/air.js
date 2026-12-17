/* Buih dan aliran air di Bendung Lengkong Baru dan Pintu Air Mlirip. */
const updateWater = (function () {
const NLV = CONFIG.water.kaliSurabaya;
// ===== buih air deras di hilir (timur) pintu bendung =====
const foamTex = canvasTex(512, 512, (g, w, hh) => {
    for (let i = 0; i < 240; i++) {
        const x = rnd2() * w, y = rnd2() * hh, r = 4 + rnd2() * 15, st = 1.8 + rnd2() * 2.6;
        for (const ox of [-w, 0, w]) for (const oy of [-hh, 0, hh]) {
            g.save(); g.translate(x + ox, y + oy); g.scale(st, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
            gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore()
        }
    }
});
const foams = [];
function foamLayer(len, op, rep, sp, y) {
    const t = foamTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, 6);
    const p = new T.Mesh(new T.PlaneGeometry(len, 56), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false }));
    p.rotation.x = -Math.PI / 2; p.position.set(-57.4 - len / 2, y, 56); host.add(p); foams.push([t, sp])
}
foamLayer(10, .95, 1.4, .9, -2.95); foamLayer(24, .6, 3, .6, -2.94); foamLayer(42, .35, 5, .4, -2.93);
for (let i = 0; i < 8; i++) {   // pancuran air dari bawah pintu
    const jt = foamTex.clone(); jt.needsUpdate = true; jt.wrapS = jt.wrapT = T.RepeatWrapping; jt.repeat.set(1.5, 1);
    const jg = new T.Group(); jg.position.set(-59.7, -2.25, 33 + i * 6); jg.rotation.z = .27;
    jg.add(new T.Mesh(new T.BoxGeometry(5, .08, 4.3), glow(new T.MeshStandardMaterial({ color: 0xcfeff2, transparent: true, opacity: .6, roughness: .3, emissive: 0x405058 }), 0x0a1018)));
    const tp = new T.Mesh(new T.PlaneGeometry(5, 4.3), new T.MeshBasicMaterial({ map: jt, transparent: true, depthWrite: false })); tp.rotation.x = -Math.PI / 2; tp.position.y = .05; jg.add(tp); host.add(jg); foams.push([jt, 1.6])
}
const NBUB = 200, bubI = new T.InstancedMesh(new T.SphereGeometry(.16, 6, 5), glow(new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x5a666c, roughness: .4 }), 0x0c1218), NBUB), bd = new T.Object3D(), bub = [];
for (let i = 0; i < NBUB; i++) bub.push({ x: -58 - rnd2() * 30, z: 31 + rnd2() * 50, v: 4 + rnd2() * 5, s: .5 + rnd2() * 1.1, ph: rnd2() * 6, L: 14 + rnd2() * 22 });
bubI.frustumCulled = false; host.add(bubI);

let foamsN, bubN, bdN, bubNs, rnd3x, NBNx;
group(() => {
// ===== air saluran Kali Surabaya: UTARA pintu lebih rendah dari selatan (tinggi = NLV di lingkungan.js); mengalir ke utara dengan buih (seperti di Bendung Lengkong Baru) =====
let seed3 = 23; const rnd3 = () => (seed3 = (seed3 * 16807) % 2147483647) / 2147483647; rnd3x = rnd3;
foamsN = [];
function foamLayerN(len, op, rep, sp, y) {
    const t = foamTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2.6, rep);
    const p = new T.Mesh(new T.PlaneGeometry(24, len), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false }));
    p.rotation.x = -Math.PI / 2; p.position.set(152, y, 125.4 + len / 2); host.add(p); foamsN.push([t, sp])
}
foamLayerN(9.6, .95, 1.4, .9, NLV + .05); foamLayerN(24.6, .6, 3, .6, NLV + .06); 
[144.8, 152, 159.2].forEach(cx => {   // pancuran air dari bawah daun pintu ke utara
    const jt = foamTex.clone(); jt.needsUpdate = true; jt.wrapS = jt.wrapT = T.RepeatWrapping; jt.repeat.set(1.5, 1);
    const jg = new T.Group(); jg.position.set(cx, NLV + .55, 127.2); jg.rotation.x = .28;
    jg.add(new T.Mesh(new T.BoxGeometry(5.2, .08, 3.6), glow(new T.MeshStandardMaterial({ color: 0xcfeff2, transparent: true, opacity: .6, roughness: .3, emissive: 0x405058 }), 0x0a1018)));
    const tp = new T.Mesh(new T.PlaneGeometry(5.2, 3.6), new T.MeshBasicMaterial({ map: jt, transparent: true, depthWrite: false })); tp.rotation.x = -Math.PI / 2; tp.position.y = .05; jg.add(tp); host.add(jg); foamsN.push([jt, 1.6])
});
const NBN = 110; NBNx = NBN; bubN = new T.InstancedMesh(new T.SphereGeometry(.14, 6, 5), glow(new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x5a666c, roughness: .4 }), 0x0c1218), NBN); bdN = new T.Object3D(); bubNs = [];
for (let i = 0; i < NBN; i++) bubNs.push({ x: 140.8 + rnd3() * 22.4, z: 126 + rnd3() * 30, v: 3 + rnd3() * 4, s: .5 + rnd3() * 1, ph: rnd3() * 6, L: 12 + rnd3() * 20 });
bubN.frustumCulled = false; host.add(bubN);

}, ...CONFIG.pintuMlirip.offset);
return function (dt, tm) {
    foams.forEach(f => f[0].offset.x += f[1] * dt);
    bub.forEach((b, i) => {
        b.x -= b.v * dt; if (b.x < -57.5 - b.L) { b.x = -57.6 - rnd2() * 2; b.z = 31 + rnd2() * 50 }
        bd.position.set(b.x, -2.9 + Math.abs(Math.sin(tm * 6 + b.ph)) * .14, b.z); bd.scale.set(b.s * 1.3, b.s * .6, b.s); bd.updateMatrix(); bubI.setMatrixAt(i, bd.matrix);
    });
    bubI.instanceMatrix.needsUpdate = true;
    foamsN.forEach(f => f[0].offset.y += f[1] * dt);
    bubNs.forEach((b, i) => {
        b.z += b.v * dt; if (b.z > 125.8 + b.L) { b.z = 125.8 + rnd3x() * 1.5; b.x = 140.8 + rnd3x() * 22.4 }
        bdN.position.set(b.x, NLV + .06 + Math.abs(Math.sin(tm * 6 + b.ph)) * .12, b.z); bdN.scale.set(b.s * 1.2, b.s * .6, b.s * 1.2); bdN.updateMatrix(); bubN.setMatrixAt(i, bdN.matrix);
    });
    bubN.instanceMatrix.needsUpdate = true;
};
})();
