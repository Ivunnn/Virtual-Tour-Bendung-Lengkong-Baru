// label
const L = [['Kantor Sub Divisi Pengelolaan Air WS Brantas 3, Perum Jasa Tirta I', 0, 8.6, -4], ['Gerbang', -57, 8.5, 5], ['Pintu ke gedung utama', -10.1, 3.1, -10.55], ['Bendung Lengkong Baru (Rolak Songo)', -57, 7.6, 54], ['Laboratorium Lingkungan', 7.75, 4.8, -20.5], ['Pertigaan: kiri (barat) Pintu Air Mlirip', -57, 6.2, 114], ['Pintu Air Mlirip (Kali Surabaya)', 152, 8.4, 125], ['Jembatan Mlirip', 152, 2.8, 134]];
const lb = document.getElementById('labels'); L.forEach(l => { const d = document.createElement('div'); d.textContent = l[0]; lb.appendChild(d) });
let showL = true;
document.getElementById('lab').onclick = e => { showL = !showL; e.target.classList.toggle('on', showL); lb.style.display = showL ? '' : 'none' };
document.getElementById('rot').onclick = e => { ctl.autoRotate = !ctl.autoRotate; e.target.classList.toggle('on', ctl.autoRotate) };
const V = [[[-48, 26, 22], [0, 3, -8]], [[-44, 10, -8], [0, 3, -9]], [[0, 95, .5], [-8, 0, -8]], [[-10, 9, 38], [0, 3, -6]], [[-14.5, 3.2, -29], [-8, 2.6, -12]], [[-100, 26, 58], [-57, 1, 56]], [[-95, 62, 42], [-135, 0, -16]], [[165, 9, 92], [152, 3.5, 125]]]; let goal = null;
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = V[b.dataset.v]; goal = { p: new T.Vector3(...v[0]), t: new T.Vector3(...v[1]) } });
ctl.addEventListener('start', () => goal = null);
ctl.screenSpacePanning = false; ctl.listenToKeyEvents(window); ctl.keyPanSpeed = 14;
const cB = document.getElementById('c1'), cC = document.getElementById('c2'), cD = document.getElementById('c3'), pB = document.getElementById('pan');
const CEN = [new T.Vector3(0, 3, -8), new T.Vector3(-57, 1, 56), new T.Vector3(152, 3, 125)];
function centerOn(i) {
    const off = cam.position.clone().sub(ctl.target); if (off.length() > 70) off.setLength(55);
    goal = { p: CEN[i].clone().add(off), t: CEN[i].clone() };
    cB.classList.toggle('on', i === 0); cC.classList.toggle('on', i === 1); cD.classList.toggle('on', i === 2)
}
cB.onclick = () => centerOn(0); cC.onclick = () => centerOn(1); cD.onclick = () => centerOn(2);
pB.onclick = () => { const on = !pB.classList.contains('on'); pB.classList.toggle('on', on); ctl.mouseButtons.LEFT = on ? T.MOUSE.PAN : T.MOUSE.ROTATE; ctl.mouseButtons.RIGHT = on ? T.MOUSE.ROTATE : T.MOUSE.PAN; ctl.touches.ONE = on ? T.TOUCH.PAN : T.TOUCH.ROTATE; ctl.domElement.style.cursor = on ? 'move' : '' };
document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { cB.classList.remove('on'); cC.classList.remove('on'); cD.classList.remove('on') }));
const ctgt = new T.Vector3();
function clampT() { const t0 = ctl.target; ctgt.set(Math.min(200, Math.max(-340, t0.x)), Math.min(30, Math.max(0, t0.y)), Math.min(150, Math.max(-60, t0.z))); if (!ctgt.equals(t0)) { cam.position.add(ctgt.clone().sub(t0)); t0.copy(ctgt) } }
