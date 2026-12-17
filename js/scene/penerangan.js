// ===== penerangan seluruh jalan raya: tiang lampu + kolam cahaya di jalan (tanpa menambah PointLight) =====
const poolT = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,232,165,.9)'); gr.addColorStop(.5, 'rgba(255,214,130,.35)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h) });
const poolM = new T.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); poolM.userData.keep = true;
const haloM = new T.SpriteMaterial({ map: poolT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
const nightFX = [];
function streetLamp(x, z, dx, dz) {   // tiang di (x,z), lengan ke arah (dx,dz) di atas jalan
    cyl(.08, 6.2, m.conc, x, 0, z, 8); box(Math.abs(dx) ? 1.7 : .1, .1, Math.abs(dz) ? 1.7 : .1, m.conc, x + dx * .85, 6.1, z + dz * .85); box(.45, .1, .45, lampM, x + dx * 1.6, 6.0, z + dz * 1.6);
    const pl = new T.Mesh(new T.PlaneGeometry(11, 11), poolM); pl.rotation.x = -Math.PI / 2; pl.position.set(x + dx * 3.2, .095, z + dz * 3.2); pl.visible = false; scene.add(pl); nightFX.push(pl);
    const hl = new T.Sprite(haloM); hl.scale.set(2.6, 2.6, 1); hl.position.set(x + dx * 1.6, 6.0, z + dz * 1.6); hl.visible = false; scene.add(hl); nightFX.push(hl)
}
{
    const drv = [-122, -140, -158, -176, -194];
    for (let x = -330; x <= 170; x += 28) { if ((x > -66 && x < -48) || Math.abs(x + 24) < 6 || Math.abs(x - 16) < 6 || drv.some(c => Math.abs(x - c) < 4)) continue; streetLamp(x, 7.9, 0, 1) }   // jalan raya selatan
    for (let x = -330; x <= 128; x += 28) { if (x > -66 && x < -48) continue; streetLamp(x, 119.2, 0, -1) }   // jalan utara (Jl. Rolak Songo / Mlirip Rowo)
    [36, 46, 66, 76].forEach(z => streetLamp(-60.25, z, 1, 0));   // jembatan bendung
    [142, 164, 186].forEach(z => streetLamp(133, z, 1, 0));[96, 118, 140, 162, 184].forEach(z => streetLamp(171, z, -1, 0));   // jalan tepi saluran Mlirip
    [146, 158].forEach(x => streetLamp(x, 130.9, 0, 1))   // jembatan Mlirip
}
// ===== titik cahaya malam =====
bulb(-13.85, 3.08, -12.5); bulb(-13.85, 3.08, -7.5); addPL(-13.85, 2.6, -10, 16);
bulb(-20.5, 2.82, -24); bulb(-20.5, 2.82, -16.5); addPL(-20.5, 2.5, -20.2, 18);
bulb(-13.5, 2.82, -36); addPL(-13.5, 2.5, -36, 16);
bulb(-7.5, 2.97, -28); bulb(-7.5, 2.97, -20); addPL(-7.5, 2.7, -24, 18);
// tulisan "LABORATORIUM LINGKUNGAN" di atap aula penghubung (area bertanda LAB)
Object.assign(FONT, { T: [4, [[0, 6, 4, 1], [1.5, 0, 1, 6]]], I: [3, [[0, 0, 3, 1], [1, 0, 1, 7], [0, 6, 3, 1]]], M: [5, [[0, 0, 1, 7], [4, 0, 1, 7], [1, 5, 1, 2], [2, 3.5, 1, 2], [3, 5, 1, 2]]] });
function roofText(txt, xc, zb, su2, mt) {
    let w = -1; for (const ch of txt) w += FONT[ch][0] + 1;
    const x0 = xc + w * su2 / 2; let cur = 0;
    for (const ch of txt) { const f = FONT[ch]; f[1].forEach(r => box(r[2] * su2, .05, r[3] * su2, mt, x0 - (cur + r[0] + r[2] / 2) * su2, 3.64, zb + (r[1] + r[3] / 2) * su2)); cur += f[0] + 1 }
}
roofText('LABORATORIUM', 7.75, -19.4, .08, sWhite); roofText('LINGKUNGAN', 7.75, -21.6, .08, sWhite);
// penerangan malam: pos penjagaan & teras/interior utara kantor
const boothGlow = M(0xbfd6ea, { roughness: .2 }), lobbyGlow = M(0xe6d3b0, { roughness: .3 });
box(1.6, 1.0, .06, boothGlow, -62.5, 1.1, 6.53); box(1.6, 1.0, .06, boothGlow, -62.5, 1.1, 3.47); box(.06, 1.0, 1.6, boothGlow, -60.97, 1.1, 5); box(.06, 1.0, 1.6, boothGlow, -64.03, 1.1, 5);
bulb(-62.5, 2.93, 6.7); bulb(-62.5, 2.93, 3.3); addPL(-62.5, 2.6, 7.4, 15); addPL(-62.5, 2.6, 2.6, 12);
[-7.6, -3.8, 0, 3.8, 7.6].forEach(x => bulb(x, 3.4, 2.9));[-6, 0, 6].forEach(x => box(2.2, 1.7, .05, lobbyGlow, x, .8, 1.62));
addPL(-5, 2.9, 3, 16); addPL(5, 2.9, 3, 16);
[26, 56, 84].forEach(z => { cyl(.07, 5.4, m.conc, -60.25, .05, z, 8); box(1.0, .08, .08, m.conc, -59.75, 5.4, z); box(.4, .08, .3, lampM, -59.3, 5.36, z); addPL(-59.3, 5.0, z, 24) });
