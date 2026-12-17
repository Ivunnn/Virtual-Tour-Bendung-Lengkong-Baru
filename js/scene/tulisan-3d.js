for (let i = 0; i < 9; i++) tree(-150 + rnd() * 80, 119.5 + rnd() * 9, 1 + rnd() * .6, 0x4a8a30);
// tulisan 3D "BENDUNG LENGKONG BARU" di sebelah struktur silinder biru, menghadap ke selatan (terbaca dari jalan)
const FONT = {
    B: [4, [[0, 0, 1, 7], [0, 6, 3, 1], [0, 3, 3, 1], [0, 0, 3, 1], [3, 4, 1, 2], [3, 1, 1, 2]]],
    E: [4, [[0, 0, 1, 7], [0, 6, 4, 1], [0, 3, 3, 1], [0, 0, 4, 1]]],
    N: [4, [[0, 0, 1, 7], [3, 0, 1, 7], [1, 4.5, 1, 2], [2, 2.5, 1, 2]]],
    D: [4, [[0, 0, 1, 7], [0, 6, 3, 1], [0, 0, 3, 1], [3, 1, 1, 5]]],
    U: [4, [[0, 1, 1, 6], [3, 1, 1, 6], [0, 0, 4, 1]]],
    G: [4, [[0, 1, 1, 5], [1, 6, 3, 1], [1, 0, 3, 1], [3, 1, 1, 3], [2, 3, 2, 1]]],
    L: [4, [[0, 0, 1, 7], [0, 0, 4, 1]]],
    K: [4, [[0, 0, 1, 7], [1, 3, 1, 1], [2, 4, 1, 3], [2, 0, 1, 3]]],
    O: [4, [[0, 1, 1, 5], [3, 1, 1, 5], [1, 6, 2, 1], [1, 0, 2, 1]]],
    A: [4, [[0, 0, 1, 6], [3, 0, 1, 6], [1, 6, 2, 1], [1, 3, 2, 1]]],
    R: [4, [[0, 0, 1, 7], [0, 6, 3, 1], [0, 3, 3, 1], [3, 4, 1, 2], [2, 1.5, 1, 1.5], [3, 0, 1, 1.5]]],
    ' ': [3, []]
};
const sTxt = 'BENDUNG LENGKONG BARU', su = .15, sWhite = M(0xffffff, { emissive: 0x555555 }), sYel = M(0xe8c92a, { emissive: 0x403500 });
let stw = -1; for (const ch of sTxt) stw += FONT[ch][0] + 1;
const sx0 = -31.8 + stw * su / 2; let scur = 0;
for (const ch of sTxt) {
    const f = FONT[ch]; f[1].forEach(r => {
        const wx = sx0 - (scur + r[0] + r[2] / 2) * su, wy = .08 + r[1] * su, w = r[2] * su, h = r[3] * su;
        box(w + .03, h + .03, .24, sYel, wx, wy - .015, 19.82);
        box(w, h, .08, sWhite, wx, wy, 19.66)
    }); scur += f[0] + 1
}
lamp(-27, 20.2);
