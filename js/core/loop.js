/* Loop render utama. */
(function () {
    kamera.start();
    const clock = new T.Clock(), dir = new T.Vector3(), dial = document.getElementById('dial');
    function frame() {
        requestAnimationFrame(frame);
        const dt = Math.min(clock.getDelta(), 0.1);
        updateTraffic(dt);
        updateWater(dt, clock.elapsedTime);
        tema.update(dt);
        langit.update(dt, clock.elapsedTime);
        bahanAir.update(clock.elapsedTime);
        jelajah.update(dt);
        kamera.update();
        jelajah.kameraTabrak();
        cam.getWorldDirection(dir);
        // dilihat tegak lurus dari atas, arah kompas diambil dari vektor "atas" layar
        if (Math.abs(dir.y) > 0.995) dir.set(0, 1, 0).applyQuaternion(cam.quaternion);
        dial.setAttribute('transform', 'rotate(' + (Math.atan2(dir.x, dir.z) * 180) / Math.PI + ')');
        ren.render(scene, cam);
        labels.update();
        info.update(clock.elapsedTime);
        jelajah.kameraPulih();
    }
    frame();
})();
