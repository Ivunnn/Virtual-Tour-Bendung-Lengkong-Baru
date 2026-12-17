// ===== jalan ke utara bendung: pertigaan; ke barat menuju Pintu Air Mlirip, ke timur Jl. Rolak Songo =====
const ZC = 114, JEND = 110.5;   // sumbu jalan utara (barat-timur) & ujung utara jalan jembatan
box(7, .06, JEND - 88, m.road, WX, 0, (88 + JEND) / 2);   // lanjutan jalan jembatan di tepi utara
box(536, .06, 7, m.road, -132, 0, ZC);                    // jalan utara, arah barat-timur
[WX - 3.3, WX + 3.3].forEach(x => box(.1, .02, JEND - 88, wLine, x, .056, (88 + JEND) / 2));
for (let z = 90; z < JEND - 1; z += 4) box(.12, .02, 1.8, wLine, WX, .056, z + 1);
box(436, .02, .1, wLine, -82, .056, ZC + 3.3);                                         // garis tepi utara
box(239.2, .02, .1, wLine, -180.4, .056, ZC - 3.3); box(189.2, .02, .1, wLine, 41.4, .056, ZC - 3.3);   // garis tepi selatan (terputus di pertigaan)
for (let x = -300; x <= 134; x += 4) { if (x > -63 && x < -51) continue; box(1.8, .02, .12, wLine, x, .056, ZC) }   // garis tengah putus-putus
const dirT = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#0b6b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    g.beginPath(); g.moveTo(w / 2, 24); g.lineTo(w / 2, h - 24); g.stroke(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 84px Arial,sans-serif'; g.fillText('\u2190', w / 4, 66); g.fillText('\u2192', w * .75, 66);
    g.font = '800 46px Arial,sans-serif'; g.fillText('Pintu Air Mlirip', w / 4, 150); g.fillText('Jl. Rolak Songo', w * .75, 150);
    g.font = '600 32px Arial,sans-serif'; g.fillText('Barat', w / 4, 206); g.fillText('Timur', w * .75, 206)
});
const dirS = new T.Mesh(new T.PlaneGeometry(7.2, 1.8), new T.MeshBasicMaterial({ map: dirT })); dirS.rotation.y = Math.PI; dirS.position.set(WX, 4.1, 118.7); scene.add(dirS);   // menghadap selatan (terbaca dari jembatan)
box(7.4, 1.9, .1, M(0x333b40), WX, 3.15, 118.76);[-3.2, 3.2].forEach(dx => cyl(.08, 3.2, m.conc, WX + dx, 0, 118.8, 8));
