/* Renderer, kamera, kontrol, dan cahaya. Juga menampilkan fallback jika Three.js atau WebGL gagal. */
function fail(msg, err) {
    document.getElementById('fbMsg').textContent = msg;
    document.getElementById('fallback').hidden = false;
    document.body.classList.add('failed');
    throw err || new Error(msg);
}
if (!window.THREE || !THREE.OrbitControls) fail('Komponen 3D gagal diunduh. Periksa koneksi internet Anda, lalu coba lagi.');

const T = THREE;
const app = document.getElementById('app');
const isTouch = matchMedia('(pointer:coarse)').matches;

let ren;
try {
    ren = new T.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
    fail('Peramban atau perangkat ini tidak dapat menampilkan grafis 3D (WebGL). Coba perbarui peramban, aktifkan akselerasi perangkat keras, atau buka di perangkat lain.', e);
}
ren.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFSoftShadowMap;
// Matahari dan bangunan tidak bergerak, jadi bayangan cukup dihitung sekali.
ren.shadowMap.autoUpdate = false;
app.appendChild(ren.domElement);

const scene = new T.Scene();
const cam = new T.PerspectiveCamera(28, 1, 6, 6000);
cam.position.set(...CONFIG.views[0].pos);

const ctl = new T.OrbitControls(cam, ren.domElement);
Object.assign(ctl, { enableDamping: true, maxPolarAngle: Math.PI * 0.48, minDistance: 30, maxDistance: 1900, autoRotateSpeed: 0.6, screenSpacePanning: false, keyPanSpeed: 14 });
ctl.target.set(...CONFIG.views[0].target);
ctl.listenToKeyEvents(window);

// Cahaya siang. Nilai malam dan transisinya diatur di ui/tema.js.
const hemi = new T.HemisphereLight(0xd4e8ff, 0x86956a, 0.66);
const sun = new T.DirectionalLight(0xffecd2, 0.8);
// cahaya isi dari arah berlawanan: sisi bayangan tidak terlalu gelap dan bentuk lebih terbaca
const isi = new T.DirectionalLight(0xb9d3ff, 0.16);
isi.position.set(420, 260, 380);
sun.position.set(-222, 520, -276);
sun.target.position.set(108, 0, 49);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(isTouch ? 2048 : 4096);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.6;
Object.assign(sun.shadow.camera, { left: -540, right: 540, top: 450, bottom: -450, near: 100, far: 1400 });
sun.shadow.camera.updateProjectionMatrix();
scene.add(hemi, sun, sun.target, isi);
