// tanah, jalan, air
plane(620, 141, m.grass, -110, 0, -49.5, -Math.PI / 2);
const waterM = M(0x5f8a85, { roughness: .25, metalness: .1 });
plane(363, 300, waterM, -238.5, -3, 130, -Math.PI / 2);   // timur bendung (hilir), lebih rendah
plane(257, 300, waterM, 71.5, -1.5, 130, -Math.PI / 2);   // barat bendung (hulu), lebih tinggi
m.road.color.set(0x565a60); plane(620, 7, m.road, -110, .056, 12, -Math.PI / 2);
plane(410, .9, m.conc, -140, .04, 18.5, -Math.PI / 2);
const a = Math.atan(3 / 7), stone = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#6b675f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const v = 90 + rnd() * 70 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 6, 4 + rnd() * 4, 0, 0, 7); g.fill() } });
stone.wrapS = stone.wrapT = T.RepeatWrapping; stone.repeat.set(60, 1.2);
const emb = plane(620, Math.hypot(7, 3), new T.MeshStandardMaterial({ map: stone, side: T.DoubleSide }), -110, -1.5, 24.5, -Math.PI / 2 + a);
// pagar
function grid(rx, ry) { return canvasTex(64, 64, g => { g.strokeStyle = 'rgba(235,240,245,.95)'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke() }) }
function fence(z, h, cap, step, x0, x1) {
    x0 = x0 === undefined ? -65 : x0; x1 = x1 === undefined ? 65 : x1; const L = x1 - x0, cx = (x0 + x1) / 2, t = grid(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(L / .8, h / .8);
    const p = new T.Mesh(new T.PlaneGeometry(L, h), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide })); p.position.set(cx, .2 + h / 2, z); scene.add(p);
    for (let x = x0; x <= x1; x += step) { box(.35, h + .3, .35, cap ? m.cream : m.conc, x, 0, z); if (cap) box(.5, .2, .5, m.blue, x, h + .3, z) }
}
[[-345, -196], [-192, -178], [-174, -160], [-156, -142], [-138, -124], [-120, -60]].forEach(s => fence(7.5, 1.3, true, 3, s[0], s[1])); fence(7.5, 1.3, true, 3, -54, 87); fence(16, 1.5, false, 3, -345, -60.8); fence(16, 1.5, false, 3, -49, 65);
for (let x = -345; x <= 65; x += 2.5) { if (x > -61.5 && x < -48) continue; box(.15, 1.1, .15, m.bluer, x, 0, 20.8) }
[1.0, .55].forEach(yy => { box(284.4, .08, .08, m.yellow, -202.8, yy, 20.8); box(114, .08, .08, m.yellow, 8, yy, 20.8) });
plane(26, 20, M(0x8a6b4a), 31, .02, -8, -Math.PI / 2);
function lamp(x, z) { cyl(.09, 6, m.conc, x, 0, z, 8); box(.12, .12, 1.6, m.conc, x, 6, z + .7); box(.3, .15, .5, lampM, x, 5.9, z + 1.4); addPL(x, 5.6, z + 1.4, 22) }
lamp(-24, 7.9); lamp(16, 7.9);
// struktur silinder biru
cyl(3.2, .25, m.conc, -20, 0, 18, 32); cyl(2.2, 2.6, m.bluer, -20, .25, 18, 32); cyl(1.9, .08, m.conc, -20, 2.85, 18, 32); box(.9, 1.5, .1, m.roof, -18, .25, 18.1);
