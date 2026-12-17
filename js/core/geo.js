/* Geometri 2D pada bidang tanah (x, z): kurva halus, garis sejajar, uji titik. */
function smooth(pts, seg = 8) {
    if (pts.length < 3) return pts.map((p) => [...p]);
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], 0, p[1])), false, 'centripetal');
    return c.getPoints((pts.length - 1) * seg).map((v) => [v.x, v.z]);
}
/* Garis sejajar; d > 0 = ke kiri arah jalan */
function offsetLine(pts, d) {
    return pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        return [p[0] + (dz / l) * d, p[1] - (dx / l) * d];
    });
}
function inPolygon(x, z, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, zi] = poly[i], [xj, zj] = poly[j];
        if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
}
function distToLine(x, z, pts) {
    let best = Infinity;
    for (let i = 1; i < pts.length; i++) {
        const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az;
        const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
    }
    return best;
}
/* Penghalus Chaikin: memotong sudut tanpa melampaui garis asli; ujung dan ruas lurus tetap. */
function chaikin(pts, n = 3) {
    for (let k = 0; k < n && pts.length > 2; k++) {
        const out = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
            const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
            if (i > 0) out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25]);
            if (i < pts.length - 2) out.push([ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
        }
        out.push(pts[pts.length - 1]);
        pts = out;
    }
    return pts;
}
/* Jalan di sepanjang garis, berhenti tiap "step" meter */
function walkAlong(pts, step, fn, start = step / 2) {
    let run = 0, next = start;
    for (let i = 1; i < pts.length; i++) {
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i], len = Math.hypot(bx - ax, bz - az);
        while (next < run + len) {
            const t = (next - run) / len;
            fn(ax + (bx - ax) * t, az + (bz - az) * t, -Math.atan2(bz - az, bx - ax), (bx - ax) / len, (bz - az) / len);
            next += step;
        }
        run += len;
    }
}
