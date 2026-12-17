/* Dermaga kayu kecil di tepi sungai depan kantor: tempat naik dan turun perahu di mode jelajah.
 * Dibuat sebelum core/tabrakan.js supaya lantainya bisa diinjak dan tiangnya menghalangi. */
(function () {
    const D = CONFIG.jelajah.dermaga, kayu = M(0x9a6a40), tua = M(0x6e4a2c), paving = M(0xb3aca0);
    const panjang = D.z1 - D.z0, cz = (D.z0 + D.z1) / 2, tepiJalan = 15.6;

    // jalan setapak dari jalan raya ke pangkal dermaga
    box(D.lebar - 0.4, 0.04, D.z0 - tepiJalan, paving, D.x, 0, (tepiJalan + D.z0) / 2);
    // lantai dermaga: satu kotak tebal (permukaan injak y 0,15) dengan papan-papan di atasnya
    box(D.lebar, 0.25, panjang, tua, D.x, -0.1, cz);
    for (let z = D.z0 + 0.16; z < D.z1 - 0.1; z += 0.31) box(D.lebar - 0.08, 0.03, 0.25, kayu, D.x, 0.15, z);
    // tiang pancang di kedua sisi, menonjol sedikit di atas lantai sebagai tambatan
    for (let z = D.z0 + 0.6; z <= D.z1; z += 2.3) [-1, 1].forEach((s) => cyl(0.11, 3.9, tua, D.x + s * (D.lebar / 2 - 0.06), -3.3, z, 8));
    // pegangan rendah di sisi barat; sisi timur dibiarkan terbuka untuk naik ke perahu
    box(0.08, 0.08, panjang - 0.6, kayu, D.x + D.lebar / 2 - 0.06, 0.55, cz);
    // tangga turun ke air di sisi timur dekat ujung
    const tx = D.x - D.lebar / 2 - 0.12;
    [-0.25, 0.25].forEach((dz) => box(0.06, 1.75, 0.06, tua, tx, -1.6, D.z1 - 3 + dz));
    for (let y = -1.4; y < 0; y += 0.35) box(0.06, 0.05, 0.5, kayu, tx, y, D.z1 - 3);

    // papan nama kecil di pangkal jalan setapak
    const papan = new T.Mesh(new T.PlaneGeometry(1.4, 0.44), new T.MeshBasicMaterial({
        map: canvasTex(256, 80, (g, w, h) => {
            g.fillStyle = '#6e4a2c';
            g.fillRect(0, 0, w, h);
            g.fillStyle = '#f4ead2';
            g.font = '700 40px Arial,sans-serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText('DERMAGA', w / 2, h / 2 + 2);
        }),
    }));
    const px = D.x + 1.65, pz = tepiJalan + 1.5; // di sela pagar, sebelah barat jalan setapak
    [-0.6, 0.6].forEach((dx) => box(0.08, 1.6, 0.08, tua, px + dx, 0, pz));
    papan.position.set(px, 1.35, pz - 0.05);
    papan.rotation.y = Math.PI;
    add(papan);
})();
