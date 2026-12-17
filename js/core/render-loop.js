const clk = new T.Clock(), v3 = new T.Vector3(), dial = document.getElementById('dial');
(function loop() {
    requestAnimationFrame(loop); const dt = clk.getDelta(), tm = clk.elapsedTime;
    if (goal) { cam.position.lerp(goal.p, .07); ctl.target.lerp(goal.t, .07); if (cam.position.distanceTo(goal.p) < .1) goal = null }
    bikes.forEach(b => { b.position.x += b.userData.sp * dt; if (b.position.x > 75) b.position.x = -75; if (b.position.x < -75) b.position.x = 75 });
    updateExtra(dt, tm);
    hy.forEach((o, i) => o.position.y = -1.4 + Math.sin(tm * .8 + i) * .03);
    const ar = ctl.autoRotate; if (goal) ctl.autoRotate = false; ctl.update(); ctl.autoRotate = ar; clampT(); cam.getWorldDirection(v3); dial.setAttribute('transform', 'rotate(' + (Math.atan2(v3.x, v3.z) * 180 / Math.PI) + ')'); ren.render(scene, cam);
    if (showL) { const w = app.clientWidth, h = app.clientHeight; L.forEach((l, i) => { v3.set(l[1], l[2], l[3]).project(cam); const d = lb.children[i]; d.style.display = v3.z > 1 ? 'none' : ''; d.style.left = (v3.x * .5 + .5) * w + 'px'; d.style.top = (-v3.y * .5 + .5) * h + 'px' }) }
})();
