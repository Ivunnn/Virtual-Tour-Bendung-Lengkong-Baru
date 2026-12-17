/*
 * Tata letak diorama, diambil dari citra satelit tegak lurus (utara = atas gambar).
 * Semua posisi ditulis dalam PIKSEL peta itu [px, py], lalu diubah ke meter dunia dengan P().
 *
 *   Peta acuan : 971 x 571 piksel; 1 piksel = 0,9 m di diorama.
 *   Titik ikat : ujung selatan Bendung Lengkong Baru, piksel (695, 316) = dunia (-57, 21).
 *   Sumbu dunia: x+ = barat, z+ = utara. Gedung kantor ada di dunia (0, 0).
 *
 * Untuk menggeser sungai, jalan, atau bangunan: buka peta, baca pikselnya, ubah angkanya di sini.
 */
const PETA = { skala: 0.9, px: 695, py: 316, x: -57, z: 21 };
const P = (px, py) => [PETA.x - (px - PETA.px) * PETA.skala, PETA.z - (py - PETA.py) * PETA.skala];
const peta = (pts) => pts.map((p) => P(...p));
/* Kotak piksel [px0, px1, py0, py1] -> kotak dunia [x0, x1, z0, z1] */
function zona(px0, px1, py0, py1) {
    const a = P(px0, py0), b = P(px1, py1);
    return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])];
}

/* Pintu Air Mlirip: as daun pintu, saluran selebar 24 m mengalir ke utara (Kali Surabaya) */
const MLIRIP = [180, 305];
const ksBarat = [MLIRIP[0] - 12 / PETA.skala, MLIRIP[1]], ksTimur = [MLIRIP[0] + 12 / PETA.skala, MLIRIP[1]];

const CONFIG = {
    bounds: (() => {
        const a = P(-12, -12), b = P(1036, 581);
        return { x0: b[0], x1: a[0], z0: b[1], z1: a[1], depth: 16 };
    })(),

    water: { hulu: -1.5, hilir: -3, kaliSurabaya: -2.4 },

    /* Garis tepi sungai. Daratan dan air disusun dari garis-garis ini (lihat world/terrain.js). */
    tepi: Object.fromEntries(Object.entries({
        brantasSelatan: [[-12, 472], [100, 440], [200, 415], [300, 405], [400, 395], [470, 380], [495, 352], [515, 328], [535, 316], [560, 316], [695, 316]],
        brantasSelatanHilir: [[695, 316], [1036, 316]],
        brantasUtaraBarat: [[-12, 392], [60, 385], [110, 375], [150, 352]],
        ksBaratBawah: [[150, 352], [160, 330], ksBarat],
        ksBaratAtas: [ksBarat, [ksBarat[0] + 1, 262], [178, 215], [195, 165], [210, 120], [222, 60], [230, -12]],
        ksTimurBawah: [[212, 356], [200, 330], ksTimur],
        ksTimurAtas: [ksTimur, [ksTimur[0] + 1.5, 262], [205, 215], [222, 165], [237, 120], [248, 60], [256, -12]],
        brantasUtara: [[212, 356], [260, 356], [313, 352], [400, 330], [448, 324]],
        alurLuar: [[448, 324], [446, 290], [452, 255], [468, 225], [500, 198], [550, 180], [620, 168], [700, 164], [780, 170], [835, 180], [862, 186]],
        alurDalam: [[484, 312], [478, 285], [486, 255], [505, 228], [545, 208], [610, 196], [700, 192], [780, 196], [840, 205], [868, 214]],
        pulauSelatan: [[484, 312], [500, 292], [530, 276], [570, 266], [610, 258], [650, 250], [680, 244], [695, 241]],
        pulauTimur: [[695, 241], [720, 236], [760, 230], [810, 224], [845, 218], [868, 214]],
        anakBarat: [[700, -12], [712, 30], [745, 75], [790, 115], [830, 155], [862, 186]],
        anakTimur: [[742, -12], [752, 25], [785, 65], [825, 105], [860, 140], [888, 170], [900, 196]],
        porongUtara: [[900, 196], [930, 200], [970, 204], [1036, 210]],
    }).map(([k, v]) => [k, peta(v)])),

    danau: (() => { const [x, z] = P(590, 232); return { x, z, rx: 16, rz: 14 }; })(),

    gosongPasir: [[...P(800, 285), 22, 7], [...P(880, 262), 30, 9], [...P(970, 290), 26, 8], [...P(930, 240), 18, 6]],

    pintuMlirip: { offset: (() => { const g = P(...MLIRIP); return [g[0] - 152, g[1] - 125]; })() },

    roads: [
        { id: 'raya', width: 7, pts: peta([[-12, 505], [150, 482], [300, 458], [420, 428], [470, 410], [495, 378], [508, 350], [522, 332], [534, 326], [560, 326], [600, 326], [695, 326], [1036, 326]]) },
        { id: 'utara', width: 6, pts: peta([[-12, 298], [80, 300], [130, 300], [150, 296], [160, 295], [167, 295], [193, 295], [200, 296], [208, 302], [224, 320], [262, 334], [320, 332], [390, 322], [430, 312], [437, 290], [436, 262], [446, 232], [470, 204], [505, 182], [555, 166], [620, 156], [700, 152], [780, 156], [828, 162], [850, 160], [885, 150], [920, 158], [960, 170], [1036, 178]]) },
        { id: 'pulau', width: 6, pts: peta([[695, 242], [697, 230], [730, 222], [790, 214], [830, 208], [865, 198], [895, 180], [915, 163], [920, 158]]) },
        // tepi barat dan timur Kali Surabaya, dari jalan utara di Mlirip ke tepi papan
        { id: 'ksBarat', width: 6, pts: peta([[156, 296], [156.5, 262], [167, 215], [184, 165], [199, 120], [211, 60], [219, -12]]) },
        { id: 'ksTimur', width: 6, pts: peta([[204, 299], [210, 262], [221, 215], [238, 165], [253, 120], [264, 60], [272, -12]]) },
        // dari jalan utara menyeberang alur ke pulau, menyusuri tepi selatan pulau sampai ujung utara bendung
        { id: 'pulauBarat', width: 6, pts: peta([[432, 306], [446, 296], [462, 292], [480, 288], [494, 281], [515, 270], [545, 262], [585, 256], [625, 248], [660, 241], [685, 236], [696, 234]]) },
        // memutari pagar kompleks Jasa Tirta I: turun di sisi barat, lalu ke timur di sisi selatan
        { id: 'selatan', width: 6, pts: peta([[529.4, 329], [529.4, 380], [529.4, 435], [529.4, 447], [542, 447], [700, 447], [1036, 447]]) },
        { id: 'sisiTol', width: 6, pts: peta([[352, -12], [347, 100], [340, 200], [336, 280], [334, 331]]) },
        { id: 'tol', width: 16, elevated: 7, pts: peta([[205, -12], [228, 55], [258, 125], [290, 190], [308, 245], [316, 300], [319, 360], [320, 440], [322, 581]]) },
    ],

    /* Rute kendaraan dari jalan raya selatan, menyeberang bendung, lewat pulau, ke timur laut */
    ruteBendung: peta([[1036, 326], [740, 326], [712, 326], [700, 322], [695, 312], [695, 300], [695, 250], [695, 242], [697, 230], [730, 222], [790, 214], [830, 208], [865, 198], [895, 180], [915, 163], [920, 158], [960, 170], [1036, 178]]),

    kota: {
        pabrik: [zona(358, 422, 12, 108), zona(352, 412, 118, 172), zona(350, 380, 178, 268), zona(383, 412, 180, 240), zona(440, 505, 15, 108), zona(540, 650, 508, 578), zona(8, 36, 318, 380), zona(58, 86, 330, 372), zona(30, 100, 512, 562)],
        sawah: [zona(-8, 120, -8, 90), zona(905, 1032, 15, 140), zona(702, 790, 455, 578)],
        hutan: [zona(205, 310, 140, 300)],   // simpang susun tol & tepi timur Kali Surabaya
        pengolahan: { kolam: [zona(528, 572, -8, 68), zona(577, 620, -8, 52)], tangki: P(596, 84), gedung: [zona(535, 572, 90, 116), zona(618, 645, 55, 100)] },
        masjid: P(600, 128),
    },

    // Area yang tidak boleh diisi rumah/pohon acak [x0, x1, z0, z1]
    terlarang: [
        [-360, 98, -98, 28],      // kompleks Jasa Tirta I
        [-66, -44, 10, 110],      // bendung
        zona(145, 215, 280, 335), // Pintu Air Mlirip
        zona(570, 630, 100, 155), // masjid
    ],

    views: [
        { nama: 'Diorama', pos: [-370, 560, -740], target: [110, 0, 50] },
        { nama: 'Kantor', pos: [-95, 62, 72], target: [-5, 3, -10] },
        { nama: 'Bendung', pos: [-205, 78, -10], target: [-55, 2, 56] },
        { nama: 'Pintu Mlirip', pos: [470, 58, -60], target: [404, 2, 38] },
        { nama: 'Mess & kolam', pos: [-90, 78, 72], target: [-135, 0, -16] },
        { nama: 'Masjid', pos: [-48, 68, 112], target: [28, 6, 190] },
        { nama: 'Tepi air', pos: [200, 24, 50], target: [-10, 3, 20] },
        { nama: 'Atas', pos: [110, 1150, 20], target: [110, 0, 50] },
    ],
    pusat: { c1: [0, 3, -8], c2: [-55, 2, 54], c3: [...P(180, 300).slice(0, 1), 2, P(180, 300)[1]] },

    labels: [
        ['Kantor Sub Divisi Pengelolaan Air WS Brantas 3, Perum Jasa Tirta I', 0, 16, -5],
        ['Bendung Lengkong Baru (Rolak Songo)', -54, 15, 58],
        ['Pintu Air Mlirip', P(180, 300)[0], 14, P(180, 300)[1]],
        ['Kali Brantas', P(380, 366)[0], 4, P(380, 366)[1]],
        ['Kali Surabaya', P(223, 140)[0], 4, P(223, 140)[1]],
        ['Kali Porong', P(930, 268)[0], 4, P(930, 268)[1]],
    ],
};
