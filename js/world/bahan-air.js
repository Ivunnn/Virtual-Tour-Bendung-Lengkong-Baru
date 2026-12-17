/* Bahan air: gradasi dangkal ke dalam, buih di tepian, riak, kilau, dan pantulan langit.
 * Masker jarak ke tepi digambar di world/terrain.js lalu dipasang lewat bahanAir.setMasker(). */
const bahanAir = (function () {
    const W = { // [siang, malam]
        Dalam: [0x2a8db3, 0x0b2440],
        Dangkal: [0x63d3cd, 0x1a4865],
        Buih: [0xf4fdff, 0x6d8eab],
        Langit: [0xd8edff, 0x24365f],
    };
    const u = {
        uWaktu: { value: 0 },
        uMalam: { value: 0 },
        uMasker: { value: null },
        uBatas: { value: new T.Vector4(0, 0, 1, 1) },
    };
    for (const n in W) u['u' + n] = { value: new T.Color() };

    const mat = new T.MeshStandardMaterial({ color: W.Dalam[0], roughness: 0.36, metalness: 0.05 });
    mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, u);
        denganPosDunia(sh);
        sh.fragmentShader = sh.fragmentShader
            .replace('#include <common>', `#include <common>
                uniform float uWaktu, uMalam;
                uniform sampler2D uMasker;
                uniform vec4 uBatas;
                uniform vec3 uDalam, uDangkal, uBuih, uLangit;`)
            .replace('#include <color_fragment>', `#include <color_fragment>
                vec2 pa = vPosDunia.xz;
                float jauh = smoothstep(1500.0, 350.0, length(vViewPosition)); // riak halus memudar di kejauhan
                float tepi = texture2D(uMasker, vec2((pa.x - uBatas.x) / uBatas.z, (pa.y - uBatas.y) / uBatas.w)).r;
                float n1 = vnoise(pa * 0.03 + vec2(uWaktu * 0.035, -uWaktu * 0.025));
                float n2 = vnoise(pa * 0.12 + vec2(-uWaktu * 0.08, uWaktu * 0.06));
                vec3 air = mix(uDalam, uDangkal, smoothstep(0.06, 0.7, tepi + (n1 - 0.5) * 0.3));
                float arus = sin(pa.x * 0.16 + pa.y * 0.07 + n1 * 8.0 + uWaktu * 0.9);
                air = mix(air, uBuih, smoothstep(0.9, 1.0, arus) * n2 * 0.22 * jauh);
                // buih tipis dan putus-putus di tepian
                float tb = tepi + (n2 - 0.5) * 0.22 + sin(uWaktu * 1.4 + n1 * 10.0) * 0.04;
                float pecah = vnoise(pa * 0.45 + vec2(uWaktu * 0.3, 0.0));
                float buih = smoothstep(0.63, 0.7, tb) * (0.4 + 0.6 * smoothstep(0.3, 0.7, pecah));
                air = mix(air, uBuih, buih * 0.75);
                diffuseColor.rgb = air;`)
            .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
                vec2 q = pa * 0.22 + vec2(uWaktu * 0.25, uWaktu * 0.18);
                float h0 = vnoise(q) + 0.5 * vnoise(q * 2.3 - uWaktu * 0.3);
                float hx = vnoise(q + vec2(0.15, 0.0)) + 0.5 * vnoise((q + vec2(0.15, 0.0)) * 2.3 - uWaktu * 0.3);
                float hz = vnoise(q + vec2(0.0, 0.15)) + 0.5 * vnoise((q + vec2(0.0, 0.15)) * 2.3 - uWaktu * 0.3);
                float riak = 1.6 * (1.0 - buih) * jauh;
                normal = normalize((viewMatrix * vec4(normalize(vec3((h0 - hx) * riak, 1.0, (h0 - hz) * riak)), 0.0)).xyz);`)
            .replace('#include <tonemapping_fragment>', `
                float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
                gl_FragColor.rgb = mix(gl_FragColor.rgb, uLangit, fr * 0.45 * (1.0 - buih));
                gl_FragColor.rgb += uMalam * vec3(1.0, 0.78, 0.45) * smoothstep(0.95, 1.0, arus) * n2 * smoothstep(0.05, 0.45, tepi) * 0.35;
                #include <tonemapping_fragment>`);
    };
    mat.customProgramCacheKey = () => 'air-diorama';
    bahanKhusus.push(mat);

    const c = new T.Color();
    function terap(malam) {
        for (const n in W) u['u' + n].value.setHex(W[n][0]).lerp(c.setHex(W[n][1]), malam);
        u.uMalam.value = malam;
    }
    terap(0);
    return {
        mat,
        setMalam: terap,
        setMasker(tex, batas) {
            u.uMasker.value = tex;
            u.uBatas.value.set(...batas);
        },
        update(t) {
            u.uWaktu.value = t;
        },
    };
})();
