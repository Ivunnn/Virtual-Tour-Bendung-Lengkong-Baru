/* Alat bantu bersama: material, bentuk dasar, tekstur, pohon, pagar, lampu. */
let host = scene; // objek baru dimasukkan ke sini; diganti sementara oleh group()

function rng(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const rnd = rng(7);
const rnd2 = rng(11);

const M = (color, opts) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.95 }, opts));

/* Material yang menyala saat mode malam */
const glowMats = [];
function glow(mat, night = 0xffd488) {
    mat.userData.glow = { night, day: mat.emissive.getHex() };
    glowMats.push(mat);
    return mat;
}
const nightOnly = []; // objek yang hanya tampil saat malam

/* Bahan dengan shader tambahan. core/optimasi.js tidak boleh menggantinya dengan bahan lain. */
const bahanKhusus = [];
const GLSL_NOISE = `
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}`;
/* Tambahkan varying vPosDunia (posisi dunia) dan fungsi noise ke shader bawaan */
function denganPosDunia(sh) {
    sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vPosDunia;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvPosDunia = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPosDunia;\n" + GLSL_NOISE);
}
/* Belang halus menurut posisi dunia, supaya bidang luas seperti rumput tidak tampak datar. */
function belang(mat, kuat = 0.12, skala = 0.018) {
    mat.onBeforeCompile = (sh) => {
        denganPosDunia(sh);
        sh.fragmentShader = sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
            float bl = vnoise(vPosDunia.xz * ${skala.toFixed(4)}) * 0.65 + vnoise(vPosDunia.xz * ${(skala * 4.3).toFixed(4)}) * 0.35;
            diffuseColor.rgb *= ${(1 - kuat).toFixed(3)} + ${(2 * kuat).toFixed(3)} * bl;`);
    };
    mat.customProgramCacheKey = () => "belang" + kuat + "/" + skala;
    bahanKhusus.push(mat);
    return mat;
}

const m = {
    white: glow(M(0xfffaf0, { emissive: 0x2a2a28 }), 0x0c0e12), blue: M(0x2450c4), terra: M(0xc7775a), orange: M(0xe08a54),
    roof: M(0x44484f), road: M(0x6e7480), cream: M(0xf0e8bf), grass: belang(M(0x8fbe58), 0.1, 0.018), conc: M(0xb4b9bd),
    yellow: M(0xf0cf3c), tank: M(0xe6c65a), bluer: M(0x3566d6),
};
const lampM = glow(M(0xf5f0c0, { emissive: 0x000000 }), 0xffe9a8);

function add(o) {
    host.add(o);
    return o;
}
function group(build, x = 0, z = 0) {
    const g = new T.Group(), prev = host;
    host = g;
    build();
    host = prev;
    g.position.set(x, 0, z);
    host.add(g);
    return g;
}
function box(w, h, d, mt, x, y, z) {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), mt);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    return add(o);
}
function cyl(r, h, mt, x, y, z, sides = 20) {
    const o = new T.Mesh(new T.CylinderGeometry(r, r, h, sides), mt);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    return add(o);
}
function plane(w, h, mt, x, y, z, rx) {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), mt);
    o.rotation.x = rx;
    o.position.set(x, y, z);
    o.receiveShadow = true;
    return add(o);
}
function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
}
function shp(pts) {
    const s = new T.Shape();
    pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
    return s;
}

/* Cahaya lampu malam: sprite aditif, jauh lebih ringan daripada PointLight */
const haloTex = canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,232,165,.7)');
    gr.addColorStop(0.5, 'rgba(255,214,130,.2)');
    gr.addColorStop(1, 'rgba(255,200,110,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
});
const haloM = new T.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
function addPL(x, y, z, size) {
    const s = new T.Sprite(haloM);
    s.scale.set(size * 0.7, size * 0.7, 1);
    s.position.set(x, y, z);
    s.visible = false;
    nightOnly.push(s);
    return add(s);
}
function bulb(x, y, z) {
    box(0.4, 0.06, 0.4, lampM, x, y, z);
}
function lamp(x, z) {
    cyl(0.09, 6, m.conc, x, 0, z, 8);
    box(0.12, 0.12, 1.6, m.conc, x, 6, z + 0.7);
    box(0.3, 0.15, 0.5, lampM, x, 5.9, z + 1.4);
    addPL(x, 5.6, z + 1.4, 22);
}

/* Pagar kawat */
const meshTex = () => canvasTex(64, 64, (g) => {
    g.strokeStyle = 'rgba(235,240,245,.95)';
    g.lineWidth = 3;
    g.strokeRect(0, 0, 64, 64);
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(64, 64);
    g.moveTo(64, 0); g.lineTo(0, 64);
    g.stroke();
});
const grid = meshTex;
function fenceRun(x1, z1, x2, z2, h, step, postM = m.conc, cap = false) {
    const len = Math.hypot(x2 - x1, z2 - z1), t = meshTex();
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(len / 0.8, h / 0.8);
    const p = new T.Mesh(new T.PlaneGeometry(len, h), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide }));
    p.position.set((x1 + x2) / 2, 0.15 + h / 2, (z1 + z2) / 2);
    p.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    add(p);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) {
        const x = x1 + ((x2 - x1) * i) / n, z = z1 + ((z2 - z1) * i) / n;
        box(cap ? 0.35 : 0.12, h + 0.3, cap ? 0.35 : 0.12, postM, x, 0, z);
        if (cap) box(0.5, 0.2, 0.5, m.blue, x, h + 0.3, z);
    }
}
function fence(z, h, cap, step, x0, x1) {
    fenceRun(x0, z, x1, z, h, step, cap ? m.cream : m.conc, cap);
}

/* Pohon low-poly. Geometri dan material dipakai ulang. */
const trunkG = new T.CylinderGeometry(0.22, 0.36, 1, 6);
const crownG = new T.IcosahedronGeometry(1, 0);
const trunkM = M(0x8a6248);
const leafM = [0x6fb04a, 0x8cc152, 0x57a05a, 0xa8cf5a, 0x4f8f4a].map((c) => M(c, { flatShading: true }));
function tree(x, z, s) {
    const g = new T.Group();
    const tr = new T.Mesh(trunkG, trunkM);
    tr.scale.set(s, 3 * s, s);
    tr.position.y = 1.5 * s;
    tr.castShadow = true;
    g.add(tr);
    for (let i = 0; i < 3; i++) {
        const f = new T.Mesh(crownG, leafM[(rnd2() * leafM.length) | 0]);
        f.scale.setScalar((1.9 - i * 0.4) * s);
        f.position.set((rnd2() - 0.5) * s, (3.6 + i * 1.2) * s, (rnd2() - 0.5) * s);
        f.rotation.y = rnd2() * 3;
        f.castShadow = true;
        g.add(f);
    }
    g.position.set(x, 0, z);
    return add(g);
}
function palm(x, z, h) {
    const g = new T.Group(), leaf = leafM[2];
    const tr = new T.Mesh(trunkG, trunkM);
    tr.scale.set(0.6, h, 0.6);
    tr.position.y = h / 2;
    g.add(tr);
    for (let i = 0; i < 7; i++) {
        const l = new T.Mesh(new T.BoxGeometry(0.25, 0.05, 2.6), leaf);
        l.position.set(Math.sin(i * 0.9) * 1.1, h, Math.cos(i * 0.9) * 1.1);
        l.rotation.y = i * 0.9;
        l.rotation.x = 0.45;
        l.castShadow = true;
        g.add(l);
    }
    g.position.set(x, 0, z);
    return add(g);
}
