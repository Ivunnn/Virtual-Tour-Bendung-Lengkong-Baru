/* Mode siang/malam dan efek tilt-shift. */
(function () {
    const night = document.getElementById('night'), tilt = document.getElementById('tilt');
    function setNight(on) {
        document.body.classList.toggle('night', on);
        hemi.color.set(on ? 0x6079b0 : 0xffffff);
        hemi.groundColor.set(on ? 0x1a2430 : 0x8a9a6a);
        hemi.intensity = on ? 0.48 : 0.68;
        sun.color.set(on ? 0x8fa8e0 : 0xfff0d6);
        sun.intensity = on ? 0.26 : 0.72;
        glowMats.forEach((mt) => mt.emissive.set(on ? mt.userData.glow.night : mt.userData.glow.day));
        nightOnly.forEach((o) => (o.visible = on));
        scene.traverse((o) => {
            if (o.isMesh && o.material.isMeshBasicMaterial && o.material.map) o.material.color.setScalar(on ? 0.45 : 1);
        });
    }
    night.onclick = () => setNight(night.classList.toggle('on'));
    const setTilt = (on) => {
        tilt.classList.toggle('on', on);
        document.body.classList.toggle('tiltshift', on);
    };
    tilt.onclick = () => setTilt(!tilt.classList.contains('on'));
    setTilt(!isTouch);
})();
