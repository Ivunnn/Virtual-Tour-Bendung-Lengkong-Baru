function updateExtra(dt, tm) {
    for (const k in tV) { tV[k] -= dt; if (tV[k] <= 0) { spawnVeh(k, 0); tV[k] = 3.2 + rnd2() * 3.5 } }
    for (let i = veh.length - 1; i >= 0; i--) {
        const a = veh[i]; a.s += 7 * dt; if (a.s >= a.P.len) { scene.remove(a.m); veh.splice(i, 1); continue }
        samp(a.P, a.s); a.m.position.set(tmpS.x, .06, tmpS.z); a.m.rotation.y = tmpS.h; const U = a.m.userData; U.wl.forEach(w => w.rotation.z -= 7 * dt / U.r)
    }
    foams.forEach(f => f[0].offset.x += f[1] * dt);
    bub.forEach((b, i) => {
        b.x -= b.v * dt; if (b.x < -57.5 - b.L) { b.x = -57.6 - rnd2() * 2; b.z = 31 + rnd2() * 50 }
        bd.position.set(b.x, -2.9 + Math.abs(Math.sin(tm * 6 + b.ph)) * .14, b.z); bd.scale.set(b.s * 1.3, b.s * .6, b.s); bd.updateMatrix(); bubI.setMatrixAt(i, bd.matrix)
    });
    bubI.instanceMatrix.needsUpdate = true;
    foamsN.forEach(f => f[0].offset.y += f[1] * dt);   // aliran Kali Surabaya menuju utara
    bubNs.forEach((b, i) => {
        b.z += b.v * dt; if (b.z > 125.8 + b.L) { b.z = 125.8 + rnd3() * 1.5; b.x = 140.8 + rnd3() * 22.4 }
        bdN.position.set(b.x, NLV + .06 + Math.abs(Math.sin(tm * 6 + b.ph)) * .12, b.z); bdN.scale.set(b.s * 1.2, b.s * .6, b.s * 1.2); bdN.updateMatrix(); bubN.setMatrixAt(i, bdN.matrix)
    });
    bubN.instanceMatrix.needsUpdate = true

}
