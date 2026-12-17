// pohon & palem
function tree(x, z, s, c) {
    const g = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.18 * s, .3 * s, 3 * s, 6), M(0x5a4332)); tr.position.y = 1.5 * s; g.add(tr);
    for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.IcosahedronGeometry((1.2 - i * .2) * s, 1), M(c + (rnd() * 18 | 0) * 0x000100, { flatShading: true })); f.position.set((rnd() - .5) * s, (3.6 + i * .9) * s, (rnd() - .5) * s); f.castShadow = true; g.add(f) }
    g.position.set(x, 0, z); scene.add(g)
}
function palm(x, z, h) {
    const g = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.12, .2, h, 6), M(0x7a6a50)); tr.position.y = h / 2; g.add(tr);
    for (let i = 0; i < 7; i++) { const l = new T.Mesh(new T.BoxGeometry(.25, .05, 2.6), M(0x3d8a3a)); l.position.set(Math.sin(i * .9) * 1.1, h, Math.cos(i * .9) * 1.1); l.rotation.y = i * .9; l.rotation.x = .45; l.castShadow = true; g.add(l) } g.position.set(x, 0, z); scene.add(g)
}
function slim(x, z, h) { const g = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.2, .35, h * .5, 6), M(0x5a4332)); tr.position.y = h * .25; g.add(tr); for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.IcosahedronGeometry(1.5 - i * .16, 1), M(0x7ab52e + (rnd() * 20 | 0) * 0x000100, { flatShading: true })); f.position.set((rnd() - .5) * .8, h * .35 + i * h * .09, (rnd() - .5) * .8); f.scale.y = .7; f.castShadow = true; g.add(f) } g.position.set(x, 0, z); scene.add(g) }
for (let i = 0; i < 40; i++) { const tx = -100 + rnd() * 155, tz = -52 + rnd() * 14, s = .9 + rnd() * .6; if (!(tz > -55 && tz < -45 && tx < -53 && tx > -113) && !(Math.abs(tx + 57) < 4 && tz > -55)) tree(tx, tz, s, 0x3f7a2c) }   // hindari jalan ke mess
for (let i = 0; i < 7; i++)tree(-52 + rnd() * 22, -26 + rnd() * 22, .9 + rnd() * .5, 0x4a8a30);
for (let i = 0; i < 8; i++)tree(46 + rnd() * 22, -22 + rnd() * 14, 1 + rnd() * .6, 0x6a9a2c);
for (let i = 0; i < 9; i++)tree(36 + rnd() * 34, 17 + rnd() * 3.5, .9 + rnd() * .4, 0x9ac030);
slim(-25, -3, 13); slim(-21, -8, 10); tree(-24, -11, 1.3, 0x3f7a2c); tree(-28, -20, 1.2, 0x4a8a30); slim(-30, -24, 11); tree(-9, 6, 1, 0x5a9a30);
[[-20, -3], [-20, -10], [-26, -9], [-23, -2], [12, 1], [12, 5], [-6.5, 6], [-1, 6]].forEach(p => palm(p[0], p[1], 3.5 + rnd() * 2));
// eceng gondok & motor
const hy = []; for (let i = 0; i < 16; i++) { const o = new T.Mesh(new T.SphereGeometry(1.4 + rnd() * 1.6, 8, 5), M(0x6fa83a)); o.scale.y = .15; o.position.set(15 + rnd() * 50, -1.4, 28 + rnd() * 8); scene.add(o); hy.push(o) }
const bikes = []; function bike(z, sp, col) {
    const g = new T.Group();[[1.6, .5, .45, 0x25282c, 0, .55, 0], [.45, .9, .4, col, -.1, 1.1, 0]].forEach(p => { const b = new T.Mesh(new T.BoxGeometry(p[0], p[1], p[2]), M(p[3])); b.position.set(p[4], p[5], p[6]); b.castShadow = true; g.add(b) });
    const h = new T.Mesh(new T.SphereGeometry(.28, 10, 8), M(0xf0f0f0)); h.position.set(-.1, 1.75, 0); g.add(h); g.position.set(-70 + rnd() * 140, 0, z); g.userData.sp = sp; if (sp < 0) g.rotation.y = Math.PI; scene.add(g); bikes.push(g)
}
bike(10.5, 6, 0xcc2b2b); bike(10.5, 5, 0x2a7a4a); bike(13.8, -5.5, 0x2a4ac8); bike(13.8, -6.5, 0xe0a020);
