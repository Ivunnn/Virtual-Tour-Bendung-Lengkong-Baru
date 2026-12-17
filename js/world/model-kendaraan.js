/* Model kendaraan low-poly: skuter matic, hatchback, MPV, pikap, truk boks, dan perahu motor kayu.
 * Sumbu lokal: +x = depan, +y = atas, z = samping; ban menyentuh y = 0 (perahu: y = 0 adalah muka air).
 * Kendaraan lalu lintas dipanggang menjadi satu geometri berwarna per-vertex (1 draw call per kendaraan).
 * Lampu ditandai atribut "pijar" dan menyala lebih terang saat malam lewat bahanKendaraan. */
const modelKendaraan = (function () {
    const geoC = {}, G = (k, f) => geoC[k] || (geoC[k] = f());
    const bahanC = {};
    /* warna -> material; pijar > 0 = lampu */
    const B = (warna, pijar = 0) => {
        const k = warna + '/' + pijar;
        if (!bahanC[k]) {
            bahanC[k] = new T.MeshStandardMaterial({ color: warna, roughness: 0.6 });
            bahanC[k].userData.pijar = pijar;
        }
        return bahanC[k];
    };
    const W = {
        ban: B(0x1b1d20), velg: B(0xb8bcc0), krom: B(0xd6dade), kaca: B(0x22303b), hitam: B(0x2a2c30), dalam: B(0x3a3e44),
        lampu: B(0xfff1c8, 1), rem: B(0xd8201c, 0.8), sein: B(0xf0a020, 0.4), plat: B(0x1c1c1e), platTepi: B(0xe8e8e8),
        kayu: B(0x9a6a40), kayuTua: B(0x6e4a2c), karung: B(0xd9c89a), knalpot: B(0x6a6e74),
    };

    function part(g, geo, mt, x, y, z, rx = 0, ry = 0, rz = 0) {
        const o = new T.Mesh(geo, mt);
        o.position.set(x, y, z);
        o.rotation.set(rx, ry, rz);
        g.add(o);
        return o;
    }
    const kt = (g, w, h, d, mt, x, y, z, rx, ry, rz) => part(g, G(`k${w}/${h}/${d}`, () => new T.BoxGeometry(w, h, d)), mt, x, y, z, rx, ry, rz);
    const tb = (g, r1, r2, h, n, mt, x, y, z, rx, ry, rz) => part(g, G(`t${r1}/${r2}/${h}/${n}`, () => new T.CylinderGeometry(r1, r2, h, n)), mt, x, y, z, rx, ry, rz);
    /* profil samping (x, y) diekstrusi selebar "lebar" di sumbu z, berpusat di z = 0 */
    function profil(kunci, pts, lebar, bevel = 0) {
        return G(kunci, () => {
            const s = new T.Shape();
            pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
            const d = Math.max(0.01, lebar - 2 * bevel);
            const ge = new T.ExtrudeGeometry(s, bevel ? { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 } : { depth: d, bevelEnabled: false });
            ge.translate(0, 0, -d / 2);
            return ge;
        });
    }
    /* garis bawah bodi yang melengkung di atas roda (lengkung roda) */
    function bawahBodi(x0, x1, y, roda, r) {
        const pts = [[x0, y]];
        [...roda].sort((a, b) => a - b).forEach((xr) => {
            for (let i = 0; i <= 8; i++) {
                const a = Math.PI - (i / 8) * Math.PI;
                pts.push([xr + Math.cos(a) * r, y + Math.sin(a) * r]);
            }
        });
        pts.push([x1, y]);
        return pts;
    }
    /* bilah miring dari titik a ke b pada bidang samping (kaca depan, pilar), setebal t, selebar l */
    function bilah(g, a, b, t, l, mt, z = 0, geser = 0) {
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
        const s = ny >= 0 ? 1 : -1;
        return kt(g, len, t, l, mt, (a[0] + b[0]) / 2 + nx * s * geser, (a[1] + b[1]) / 2 + ny * s * geser, z, 0, 0, Math.atan2(dy, dx));
    }

    /* roda: ban, velg, dan (bila detail) tutup tengah serta jari-jari; poros di sumbu z */
    function roda(g, x, y, z, r, lebar, detail, sisi = Math.sign(z) || 1) {
        const rd = new T.Group();
        rd.position.set(x, y, z);
        g.add(rd);
        tb(rd, r, r, lebar, detail ? 16 : 10, W.ban, 0, 0, 0, Math.PI / 2);
        tb(rd, r * 0.64, r * 0.64, lebar + 0.02, detail ? 12 : 8, W.velg, 0, 0, 0, Math.PI / 2);
        if (detail) {
            tb(rd, r * 0.18, r * 0.18, lebar + 0.06, 8, W.hitam, 0, 0, 0, Math.PI / 2);
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                kt(rd, r * 0.5, r * 0.13, 0.02, W.krom, Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, sisi * (lebar / 2 + 0.015), 0, 0, a);
            }
        }
        return rd;
    }
    /* plat nomor: hitam bertepi putih */
    function plat(g, x, y, z, ry, detail) {
        kt(g, 0.02, 0.13, 0.42, W.platTepi, x, y, z, 0, ry, 0);
        if (detail) kt(g, 0.022, 0.1, 0.38, W.plat, x, y, z, 0, ry, 0);
    }

    // ===================== mobil =====================
    const JENIS = {
        hatchback: {
            L: 3.95, lebar: 1.68, r: 0.31, roda: [1.25, -1.25], panjang: 4.0, sabuk: 0.93,
            depan: [[1.98, 0.42], [2.0, 0.64], [1.9, 0.77], [1.05, 0.93]], belakang: [[-1.86, 0.93], [-1.97, 0.88], [-2.0, 0.64], [-2.0, 0.42]],
            kaca: [[1.05, 0.93], [0.33, 1.43], [-1.32, 1.46], [-1.78, 1.13], [-1.86, 0.93]], pilarB: -0.38, pilarC: null,
        },
        mpv: {
            L: 4.4, lebar: 1.74, r: 0.32, roda: [1.45, -1.4], panjang: 4.45, sabuk: 1.0, relAtap: true,
            depan: [[2.2, 0.44], [2.22, 0.68], [2.1, 0.82], [1.28, 1.0]], belakang: [[-2.12, 1.0], [-2.2, 0.95], [-2.22, 0.66], [-2.2, 0.44]],
            kaca: [[1.28, 1.0], [0.45, 1.66], [-1.92, 1.7], [-2.1, 1.52], [-2.12, 1.0]], pilarB: -0.12, pilarC: -1.3,
        },
        pikap: {
            L: 4.7, lebar: 1.7, r: 0.33, roda: [1.55, -1.45], panjang: 4.7, sabuk: 1.0, bak: true,
            depan: [[2.32, 0.45], [2.34, 0.7], [2.22, 0.88], [1.3, 1.02]], belakang: [[-2.35, 1.0], [-2.38, 0.46]],
            kaca: [[1.3, 1.02], [0.78, 1.6], [0.02, 1.62], [-0.02, 1.02]], pilarB: null, pilarC: null,
        },
    };
    function buatMobil(jenis, warna, detail = true, opsi = {}) {
        const J = JENIS[jenis], g = new T.Group(), cat = B(warna), w = J.lebar, roda4 = [];
        const pts = [...bawahBodi(J.belakang[J.belakang.length - 1][0], J.depan[0][0], 0.3, J.roda, J.r + 0.06), ...J.depan, ...J.belakang];
        // bodi bawah sampai garis sabuk
        part(g, profil(`bodi-${jenis}-${detail}`, pts, w, detail ? 0.05 : 0), cat, 0, 0, 0);
        // rumah kaca: kaca gelap, atap dan pilar berwarna bodi
        const wk = w - 0.14;
        part(g, profil(`kaca-${jenis}`, J.kaca, wk), W.kaca, 0, 0, 0);
        const K = J.kaca;
        part(g, profil(`atap-${jenis}`, [K[1], K[2], [K[2][0], K[2][1] + 0.05], [K[1][0] + 0.04, K[1][1] + 0.05]], wk + 0.04), cat, 0, 0, 0);
        [-1, 1].forEach((s) => {
            bilah(g, K[0], K[1], 0.05, 0.07, cat, s * (wk / 2 - 0.02), 0.01); // pilar A
            if (K.length > 4) bilah(g, K[2], K[3], 0.05, 0.09, cat, s * (wk / 2 - 0.03), 0.01);
        });
        if (J.pilarB !== null) kt(g, 0.1, K[2][1] - J.sabuk, wk + 0.02, cat, J.pilarB, (K[2][1] + J.sabuk) / 2, 0);
        if (J.pilarC !== null) kt(g, 0.14, K[2][1] - J.sabuk, wk + 0.02, cat, J.pilarC, (K[2][1] + J.sabuk) / 2, 0);
        const xd = J.depan[0][0], xb = J.belakang[J.belakang.length - 1][0];
        // lampu menempel di titik terluar profil agar tidak tenggelam di dalam bodi
        const xdMaks = Math.max(...J.depan.map((p) => p[0])), xbMin = Math.min(...J.belakang.map((p) => p[0]));
        // kolong gelap supaya bodi tidak tampak melayang
        kt(g, J.L - 0.5, 0.12, w - 0.2, W.hitam, (xd + xb) / 2, 0.3, 0);
        // depan: gril, lampu, bemper; belakang: lampu rem, bemper
        kt(g, 0.06, 0.16, w * 0.5, W.hitam, xd + 0.01, 0.52, 0);
        kt(g, 0.08, 0.12, w + 0.02, W.hitam, xd - 0.02, 0.34, 0);
        kt(g, 0.08, 0.12, w + 0.02, W.hitam, xb + 0.02, 0.36, 0);
        [-1, 1].forEach((s) => {
            kt(g, 0.06, 0.11, 0.32, W.lampu, xdMaks - 0.01, J.depan[1][1] - 0.02, s * (w / 2 - 0.22));
            kt(g, 0.06, 0.2, 0.18, W.rem, xbMin + 0.01, (J.belakang[0][1] + 0.62) / 2 + 0.05, s * (w / 2 - 0.12));
        });
        if (detail) {
            plat(g, xd + 0.02, 0.44, 0, 0, true);
            plat(g, xb - 0.03, 0.55, 0, 0, true);
            [-1, 1].forEach((s) => {
                kt(g, 0.04, 0.05, 0.1, W.sein, xd - 0.06, J.depan[1][1] - 0.02, s * (w / 2 - 0.04));
                // spion
                kt(g, 0.12, 0.04, 0.1, W.hitam, K[0][0] - 0.1, J.sabuk + 0.06, s * (w / 2 + 0.03));
                kt(g, 0.08, 0.11, 0.17, cat, K[0][0] - 0.12, J.sabuk + 0.13, s * (w / 2 + 0.1));
                // garis pintu dan gagang
                const pintu = [K[0][0] - 0.1, J.pilarB ?? K[K.length - 1][0] + 0.1];
                pintu.forEach((x) => kt(g, 0.015, J.sabuk - 0.42, 0.012, W.hitam, x, (J.sabuk + 0.42) / 2, s * (w / 2 + 0.002)));
                kt(g, 0.14, 0.03, 0.02, W.krom, (pintu[0] + pintu[1]) / 2 - 0.25, J.sabuk - 0.08, s * (w / 2 + 0.01));
                if (J.pilarB !== null) kt(g, 0.14, 0.03, 0.02, W.krom, J.pilarB - 0.35, J.sabuk - 0.08, s * (w / 2 + 0.01));
                if (J.relAtap) kt(g, J.L * 0.55, 0.04, 0.04, W.hitam, (K[1][0] + K[2][0]) / 2, K[2][1] + 0.09, s * (wk / 2 - 0.08));
            });
        }
        if (J.bak) {
            // bak terbuka: dinding samping, depan, pintu belakang, lantai
            const x0 = xb + 0.04, x1 = -0.08, bx = (x0 + x1) / 2, bl = x1 - x0;
            kt(g, bl, 0.05, w - 0.1, W.hitam, bx, 1.0, 0);
            [-1, 1].forEach((s) => kt(g, bl, 0.42, 0.06, cat, bx, 1.2, s * (w / 2 - 0.03)));
            kt(g, 0.06, 0.42, w, cat, x0, 1.2, 0);
            kt(g, 0.06, 0.5, w, cat, x1, 1.25, 0);
            if (opsi.muatan) {
                for (let i = 0; i < 6; i++) {
                    const k = kt(g, 0.62, 0.32, 0.45, W.karung, x0 + 0.42 + (i % 3) * 0.62, 1.2 + ((i / 3) | 0) * 0.28, ((i / 3) | 0) ? 0.05 : -0.3 + (i % 2) * 0.6);
                    k.rotation.y = (i % 2 ? 0.08 : -0.06);
                }
            }
        }
        J.roda.forEach((x) => [-1, 1].forEach((s) => roda4.push(roda(g, x, J.r, s * (w / 2 - 0.13), J.r, 0.22, detail))));
        g.userData = { roda: roda4, rodaDepan: roda4.slice(0, 2), panjang: J.panjang, lebar: w, r: J.r, jarakRoda: J.roda[0] - J.roda[1] };
        return g;
    }

    // ===================== truk boks =====================
    function buatTruk(warna, detail = true) {
        const g = new T.Group(), cat = B(warna), boks = B(0xe9ecef), w = 2.1, roda4 = [];
        // sasis
        kt(g, 5.6, 0.22, 0.9, W.hitam, -0.1, 0.62, 0);
        // kabin di atas mesin
        part(g, profil('kabin-truk' + detail, [[1.45, 0.75], [2.95, 0.75], [2.98, 1.05], [2.94, 1.65], [2.82, 2.5], [2.6, 2.62], [1.45, 2.62]], w, detail ? 0.05 : 0), cat, 0, 0, 0);
        bilah(g, [2.93, 1.7], [2.8, 2.45], 0.04, w - 0.2, W.kaca, 0, 0.03);
        [-1, 1].forEach((s) => {
            kt(g, 0.75, 0.6, 0.03, W.kaca, 2.3, 2.05, s * (w / 2 + 0.01));
            kt(g, 0.06, 0.14, 0.3, W.lampu, 2.97, 1.15, s * (w / 2 - 0.28));
            kt(g, 0.06, 0.22, 0.16, W.rem, -3.12, 1.1, s * (w / 2 - 0.15));
            if (detail) {
                kt(g, 0.05, 0.4, 0.05, W.hitam, 2.75, 2.0, s * (w / 2 + 0.22));
                kt(g, 0.04, 0.32, 0.16, W.hitam, 2.75, 2.05, s * (w / 2 + 0.3));
            }
        });
        kt(g, 0.1, 0.22, w + 0.04, W.hitam, 3.0, 0.85, 0);
        // boks muatan dengan rusuk
        kt(g, 4.3, 2.15, w + 0.05, boks, -1.0, 2.0, 0);
        if (detail) {
            for (let x = -3.0; x <= 1.0; x += 0.72) [-1, 1].forEach((s) => kt(g, 0.06, 2.1, 0.03, B(0xc9cdd2), x, 2.0, s * (w / 2 + 0.04)));
            kt(g, 0.02, 1.9, 0.02, W.hitam, -3.16, 2.0, 0);
            plat(g, -3.17, 0.75, 0, 0, true);
            plat(g, 3.06, 0.86, 0, 0, true);
        }
        [[2.15, false], [-1.6, true]].forEach(([x, ganda]) => [-1, 1].forEach((s) => {
            roda4.push(roda(g, x, 0.42, s * (w / 2 - 0.2), 0.42, 0.26, detail));
            if (ganda) roda(g, x, 0.42, s * (w / 2 - 0.48), 0.42, 0.26, false);
        }));
        g.userData = { roda: roda4, panjang: 6.3, lebar: w, r: 0.42 };
        return g;
    }

    // ===================== skuter matic =====================
    function buatMotor(warna, detail = true) {
        const g = new T.Group(), cat = B(warna), roda2 = [];
        roda2.push(roda(g, 0.64, 0.27, 0, 0.27, 0.1, detail), roda(g, -0.6, 0.27, 0, 0.27, 0.11, detail));
        // garpu depan dan sepatbor
        [-1, 1].forEach((s) => bilah(g, [0.64, 0.27], [0.5, 1.02], 0.045, 0.045, W.krom, s * 0.075));
        bilah(g, [0.4, 0.6], [0.88, 0.56], 0.05, 0.13, cat, 0, 0.0);
        // pelindung kaki (perisai depan), dek kaki, bodi belakang, jok
        part(g, profil('perisai' + detail, [[0.36, 0.42], [0.5, 0.4], [0.62, 0.62], [0.6, 1.0], [0.48, 1.06], [0.4, 0.96], [0.42, 0.6]], 0.36, detail ? 0.03 : 0), cat, 0, 0, 0);
        kt(g, 0.56, 0.06, 0.3, W.hitam, 0.08, 0.38, 0);
        part(g, profil('bodiBlk' + detail, [[-0.2, 0.36], [0.04, 0.4], [0.06, 0.62], [-0.2, 0.76], [-0.86, 0.8], [-0.97, 0.68], [-0.82, 0.48], [-0.45, 0.36]], 0.3, detail ? 0.03 : 0), cat, 0, 0, 0);
        part(g, profil('jok' + detail, [[0.02, 0.74], [-0.15, 0.84], [-0.76, 0.87], [-0.86, 0.8], [-0.2, 0.75]], 0.27, detail ? 0.025 : 0), W.hitam, 0, 0, 0);
        // kepala setang: tutup, lampu depan, setang, spion
        kt(g, 0.22, 0.14, 0.3, cat, 0.52, 1.08, 0, 0, 0, -0.2);
        kt(g, 0.04, 0.08, 0.2, W.lampu, 0.64, 1.07, 0, 0, 0, -0.2);
        tb(g, 0.018, 0.018, 0.64, 6, W.hitam, 0.47, 1.14, 0, Math.PI / 2);
        kt(g, 0.04, 0.06, 0.16, W.rem, -0.97, 0.72, 0);
        if (detail) {
            [-1, 1].forEach((s) => {
                tb(g, 0.024, 0.024, 0.12, 6, W.hitam, 0.47, 1.14, s * 0.3, Math.PI / 2);
                tb(g, 0.008, 0.008, 0.2, 4, W.hitam, 0.44, 1.24, s * 0.22, s * 0.25);
                tb(g, 0.05, 0.05, 0.015, 8, W.hitam, 0.44, 1.34, s * 0.25, 0, 0, Math.PI / 2).scale.set(1, 1, 0.7);
                kt(g, 0.03, 0.04, 0.06, W.sein, 0.6, 1.02, s * 0.14);
            });
            // knalpot dan penutup mesin (CVT)
            tb(g, 0.045, 0.05, 0.5, 8, W.knalpot, -0.55, 0.36, 0.16, 0, 0, Math.PI / 2 - 0.12);
            kt(g, 0.55, 0.18, 0.05, W.dalam, -0.42, 0.36, -0.14);
            kt(g, 0.3, 0.04, 0.24, W.hitam, -0.88, 0.84, 0);
            plat(g, -0.99, 0.58, 0, 0, true);
        }
        g.userData = { roda: roda2, rodaDepan: [roda2[0]], panjang: 1.9, lebar: 0.7, r: 0.27, jarakRoda: 1.24 };
        return g;
    }

    // ===================== perahu motor kayu =====================
    function lambung(detail) {
        return G('lambung' + detail, () => {
            const n = detail ? 14 : 8, pos = [], col = [];
            const cat = new T.Color(0x2f72b8), putih = new T.Color(0xf2efe6), merah = new T.Color(0xb03a2e);
            const st = [];
            for (let i = 0; i <= n; i++) {
                const t = i / n, x = -2.4 + t * 5.2;
                const w = t > 0.7 ? 0.76 * Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 1.6)) : 0.62 + 0.14 * Math.sin((t / 0.7) * Math.PI * 0.5);
                const dasar = -0.3 + Math.max(0, t - 0.75) * 1.4, tepi = 0.42 + Math.max(0, t - 0.6) ** 2 * 3.4;
                st.push([[x, tepi, w], [x, tepi - 0.05, w * 0.995], [x, tepi - 0.16, w * 0.98], [x, -0.08, w * 0.86], [x, dasar, 0]]);
            }
            const warna = [new T.Color(0x6e4a2c), putih, cat, merah];
            const tri = (a, b, c, k) => {
                pos.push(...a, ...b, ...c);
                for (let j = 0; j < 3; j++) col.push(k.r, k.g, k.b);
            };
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < 4; j++) {
                    [-1, 1].forEach((s) => {
                        const p = (q) => [q[0], q[1], q[2] * s];
                        const a = p(st[i][j]), b = p(st[i + 1][j]), c = p(st[i + 1][j + 1]), d = p(st[i][j + 1]);
                        if (s > 0) { tri(a, d, c, warna[j]); tri(a, c, b, warna[j]); } else { tri(a, b, c, warna[j]); tri(a, c, d, warna[j]); }
                    });
                }
            }
            // buritan datar
            const s0 = st[0];
            for (let j = 0; j < 4; j++) {
                const a = s0[j], b = s0[j + 1];
                tri([a[0], a[1], -a[2]], [b[0], b[1], -b[2]], [b[0], b[1], b[2]], cat);
                tri([a[0], a[1], -a[2]], [b[0], b[1], b[2]], [a[0], a[1], a[2]], cat);
            }
            const ge = new T.BufferGeometry();
            ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
            ge.setAttribute('color', new T.Float32BufferAttribute(col, 3));
            ge.computeVertexNormals();
            ge.userData.stasiun = st;
            return ge;
        });
    }
    function buatPerahu(detail = true) {
        const g = new T.Group(), ge = lambung(detail);
        const luar = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.7, flatShading: true });
        const dalamM = new T.MeshStandardMaterial({ color: 0xa8784a, roughness: 0.9, side: T.BackSide, flatShading: true });
        part(g, ge, luar, 0, 0, 0);
        part(g, ge, dalamM, 0, 0, 0);
        // lantai papan dan bangku
        kt(g, 3.9, 0.04, 1.0, W.kayu, -0.25, -0.12, 0);
        [[1.2, 1.15], [0.0, 1.3], [-1.9, 1.15]].forEach(([x, l]) => kt(g, 0.28, 0.05, l, W.kayu, x, 0.2, 0));
        // mesin tempel: tudung, tangkai, baling-baling, dan kemudi
        kt(g, 0.36, 0.42, 0.3, W.hitam, -2.6, 0.62, 0);
        kt(g, 0.38, 0.06, 0.32, B(0xd8432f), -2.6, 0.72, 0);
        tb(g, 0.04, 0.04, 0.9, 6, W.dalam, -2.62, 0.0, 0);
        kt(g, 0.3, 0.02, 0.18, W.dalam, -2.6, -0.36, 0);
        tb(g, 0.02, 0.02, 0.55, 5, W.hitam, -2.2, 0.6, 0.12, 0, 0, Math.PI / 2 + 0.25);
        if (detail) {
            // ban bekas sebagai bantalan di sisi lambung dan bendera kecil di buritan
            [0.4, -1.0].forEach((x) => [-1, 1].forEach((s) => part(g, G('torus', () => new T.TorusGeometry(0.14, 0.05, 5, 10)), W.ban, x, 0.25, s * 0.79, 0, 0, 0)));
            tb(g, 0.012, 0.012, 1.1, 4, W.kayuTua, -2.25, 0.95, -0.5);
            kt(g, 0.3, 0.1, 0.01, B(0xd8201c), -2.1, 1.43, -0.5);
            kt(g, 0.3, 0.1, 0.01, B(0xf4f1ea), -2.1, 1.33, -0.5);
        }
        g.userData = { roda: [], panjang: 5.3, lebar: 1.6 };
        return g;
    }

    // ===================== panggang =====================
    const uMalam = { value: 0 };
    const bahanKendaraan = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.55, metalness: 0.08 });
    bahanKendaraan.onBeforeCompile = (sh) => {
        sh.uniforms.uMalamKendaraan = uMalam;
        sh.vertexShader = sh.vertexShader
            .replace('#include <common>', '#include <common>\nattribute float pijar;\nvarying float vPijar;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPijar = pijar;');
        sh.fragmentShader = sh.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform float uMalamKendaraan;\nvarying float vPijar;')
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vPijar * (0.3 + 1.6 * uMalamKendaraan);');
    };
    bahanKendaraan.customProgramCacheKey = () => 'kendaraanPijar';

    /* Gabungkan semua mesh model (beserta warna dan tanda lampu) menjadi satu BufferGeometry */
    function panggang(model) {
        const pos = [], nor = [], col = [], pij = [];
        model.updateMatrixWorld(true);
        const inv = new T.Matrix4().copy(model.matrixWorld).invert(), mtx = new T.Matrix4(), c = new T.Color();
        model.traverse((o) => {
            if (!o.isMesh || !o.visible) return;
            let ge = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
            ge.applyMatrix4(mtx.multiplyMatrices(inv, o.matrixWorld));
            const p = ge.attributes.position.array, nm = ge.attributes.normal.array, vc = o.material.vertexColors && ge.attributes.color;
            const sisi = o.material.side === T.BackSide ? [true] : o.material.side === T.DoubleSide ? [false, true] : [false];
            const pj = o.material.userData.pijar || 0;
            for (const balik of sisi) {
                for (let i = 0; i < p.length / 3; i += 3) {
                    const urut = balik ? [0, 2, 1] : [0, 1, 2];
                    for (const k of urut) {
                        const v = i + k;
                        pos.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]);
                        const sg = balik ? -1 : 1;
                        nor.push(nm[v * 3] * sg, nm[v * 3 + 1] * sg, nm[v * 3 + 2] * sg);
                        c.copy(o.material.color);
                        if (vc) c.multiply(new T.Color(vc.getX(v), vc.getY(v), vc.getZ(v)));
                        col.push(c.r, c.g, c.b);
                        pij.push(pj);
                    }
                }
            }
        });
        const ge = new T.BufferGeometry();
        ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        ge.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
        ge.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        ge.setAttribute('pijar', new T.Float32BufferAttribute(pij, 1));
        ge.computeBoundingSphere();
        return ge;
    }

    return {
        buatMobil, buatTruk, buatMotor, buatPerahu, panggang, bahan: bahanKendaraan,
        /* 0..1: dipanggil tiap frame dari lalu lintas */
        set malam(k) {
            uMalam.value = k;
        },
    };
})();
