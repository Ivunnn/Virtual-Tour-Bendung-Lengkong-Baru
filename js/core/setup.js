function fail(msg, err) {
    document.getElementById('fbMsg').textContent = msg;
    document.getElementById('fallback').hidden = false;
    document.body.classList.add('failed');
    throw err || new Error(msg);
}
if (!window.THREE || !THREE.OrbitControls) fail('Komponen 3D gagal diunduh. Periksa koneksi internet Anda, lalu coba lagi.');
const T = THREE, app = document.getElementById('app');
const dark = false;
const sky = dark ? 0x16253a : 0xbfe1f6;
const scene = new T.Scene(); scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 100, 240);
const cam = new T.PerspectiveCamera(45, 1, .1, 900); cam.position.set(-48, 26, 22);
let ren; try { ren = new T.WebGLRenderer({ antialias: true }) } catch (e) { fail('Peramban atau perangkat ini tidak dapat menampilkan grafis 3D (WebGL). Coba perbarui peramban, aktifkan akselerasi perangkat keras, atau buka di perangkat lain.', e) }
ren.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.5 : 2));
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; app.appendChild(ren.domElement);
const ctl = new T.OrbitControls(cam, ren.domElement); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * .49; ctl.minDistance = 6; ctl.maxDistance = 130; ctl.target.set(0, 3, -8); ctl.autoRotateSpeed = .8;
const hemi = new T.HemisphereLight(0xffffff, 0x6a8a4a, 1.05); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff2dc, 1.15); sun.position.set(-30, 45, 40); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 150 }); scene.add(sun);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let host = scene; const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9 }, o || {}));
const m = { white: M(0xffffff, { emissive: 0x34383d }), blue: M(0x1a3fb0), terra: M(0xb5694a), orange: M(0xc9743f), roof: M(0x2f3235), road: M(0x7b7e83), cream: M(0xe9e2b8), grass: M(0x6aa840), conc: M(0x9aa0a5), yellow: M(0xe0c030), tank: M(0xd9b64a), bluer: M(0x2a56c8) };
const lampM = M(0xf5f0c0, { emissive: 0x000000 }), nightLights = [];
function addPL(x, y, z, d) { const pl = new T.PointLight(0xffe2a8, 0, d); pl.position.set(x, y, z); pl.visible = false; scene.add(pl); nightLights.push(pl) }
function box(w, h, d, mt, x, y, z) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mt); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; host.add(o); return o }
function cyl(r, h, mt, x, y, z, s) { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, s || 20), mt); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; host.add(o); return o }
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t }
let seed2 = 11; const rnd2 = () => (seed2 = (seed2 * 16807) % 2147483647) / 2147483647;
const skyDay = canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fd6'); gr.addColorStop(.55, '#8fc4ee'); gr.addColorStop(1, '#d6ebf8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) { const cx = rnd2() * w, cy = h * (.1 + rnd2() * .5), rx = 60 + rnd2() * 160, ry = 8 + rnd2() * 16; g.save(); g.translate(cx, cy); g.scale(rx / ry, 1); const rg = g.createRadialGradient(0, 0, 0, 0, 0, ry); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, ry, 0, 7); g.fill(); g.restore() }
});
scene.background = skyDay;
const skyNight = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02050f'); gr.addColorStop(.6, '#0d1a33'); gr.addColorStop(1, '#1f3354'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
const starG = new T.BufferGeometry(), spos = []; for (let i = 0; i < 500; i++) { const u = rnd2() * Math.PI * 2, v = Math.acos(rnd2() * .95 + .05); spos.push(600 * Math.sin(v) * Math.cos(u), 600 * Math.cos(v), 600 * Math.sin(v) * Math.sin(u)) }
starG.setAttribute('position', new T.Float32BufferAttribute(spos, 3));
const stars = new T.Points(starG, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })); stars.visible = false; scene.add(stars);
const moon = new T.Mesh(new T.SphereGeometry(14, 16, 12), new T.MeshBasicMaterial({ color: 0xfff4d8, fog: false })); moon.position.set(-200, 230, 300); moon.visible = false; scene.add(moon);
scene.fog.color.set(0xcfe6f5);
function plane(w, h, mt, x, y, z, rx) { const o = new T.Mesh(new T.PlaneGeometry(w, h), mt); o.rotation.x = rx; o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o }
function bulb(x, y, z) { box(.4, .06, .4, lampM, x, y, z) }
