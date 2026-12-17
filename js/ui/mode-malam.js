// ===== mode malam =====
const nBtn = document.getElementById('night');
function setNight(on) {
    scene.background = on ? skyNight : skyDay; scene.fog.color.set(on ? 0x0d1a2e : 0xcfe6f5);
    hemi.color.set(on ? 0x5d74a8 : 0xffffff); hemi.groundColor.set(on ? 0x151f2c : 0x6a8a4a); hemi.intensity = on ? .5 : 1.05;
    sun.color.set(on ? 0x8fa8e0 : 0xfff2dc); sun.intensity = on ? .3 : 1.15;
    m.white.emissive.set(on ? 0x0c0e12 : 0x34383d); cream.emissive.set(on ? 0x0a0a08 : 0x2b2a22);
    [glass, wGlass, boothGlow, lobbyGlow, messGlow, mlGlow].forEach(g => g.emissive.set(on ? 0xffd488 : 0x000000)); faceM.emissive.set(on ? 0xffffff : 0x000000); lampM.emissive.set(on ? 0xffe9a8 : 0x000000);
    nightLights.forEach(l => { l.visible = on; l.intensity = on ? 1.4 : 0 });
    scene.traverse(o => { if (o.material && o.material.isMeshBasicMaterial && o.material.map && !o.material.userData.keep) o.material.color.setScalar(on ? .4 : 1) });
    stars.visible = moon.visible = on; nightFX.forEach(o => o.visible = on);
    document.documentElement.dataset.theme = on ? 'dark' : 'light'
}
nBtn.onclick = () => { const on = !nBtn.classList.contains('on'); nBtn.classList.toggle('on', on); setNight(on) };
