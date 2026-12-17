/* Menu di HP, kartu info, mode layar penuh, dan resize. */
// ===== UI responsif (tablet & handphone) =====
const mq = window.matchMedia('(max-width:640px),(max-height:480px)');
const dock = document.getElementById('dock'), menuBtn = document.getElementById('menuBtn'), card = document.getElementById('card'), cardBtn = document.getElementById('cardToggle');
function setMenu(open) { dock.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.innerHTML = open ? '&#10005; Tutup' : '&#9776; Kontrol' }
menuBtn.onclick = () => setMenu(!dock.classList.contains('open'));
cardBtn.onclick = () => { const mn = card.classList.toggle('min'); cardBtn.setAttribute('aria-expanded', !mn) };
document.querySelectorAll('[data-v],#c1,#c2,#c3').forEach(b => b.addEventListener('click', () => { if (mq.matches) setMenu(false) }));
app.addEventListener('pointerdown', () => { if (mq.matches) setMenu(false) });
function applyMQ() { setMenu(false); card.classList.add('min'); cardBtn.setAttribute('aria-expanded', false) }
applyMQ(); if (mq.addEventListener) mq.addEventListener('change', applyMQ); else mq.addListener(applyMQ);
if (mq.matches && document.getElementById('lab').classList.contains('on')) document.getElementById('lab').click();
['c1', 'c2', 'c3', 'pan', 'rot', 'lab', 'night', 'tilt'].forEach(id => { const b = document.getElementById(id); const sync = () => b.setAttribute('aria-pressed', b.classList.contains('on')); sync(); new MutationObserver(sync).observe(b, { attributes: true, attributeFilter: ['class'] }) });
// ===== Mode layar penuh: sembunyikan semua UI kecuali kompas & tombol ini =====
const uiBtn = document.getElementById('uiBtn'), uiPath = document.getElementById('uiPath');
function setImmersive(on, fs) {
    document.body.classList.toggle('immersive', on);
    uiBtn.setAttribute('aria-pressed', on);
    uiBtn.setAttribute('aria-label', on ? 'Keluar mode layar penuh (tampilkan antarmuka)' : 'Mode layar penuh (sembunyikan antarmuka)');
    uiBtn.title = on ? 'Keluar layar penuh (F / Esc)' : 'Mode layar penuh (F)';
    uiPath.setAttribute('d', on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    if (fs) {
        const el = document.documentElement;
        try {
            if (on && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => { });
            else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => { });
        } catch (e) { }
    }
}
uiBtn.onclick = () => setImmersive(!document.body.classList.contains('immersive'), true);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('immersive')) setImmersive(false, false) });
addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const on = document.body.classList.contains('immersive');
    if (e.key === 'f' || e.key === 'F') uiBtn.click();
    else if (e.key === 'Escape' && on) setImmersive(false, true);
});
function rs() { const w = app.clientWidth, h = app.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
new ResizeObserver(rs).observe(app); rs();
