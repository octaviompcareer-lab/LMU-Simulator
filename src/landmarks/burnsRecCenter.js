// Fritz B. Burns Recreation Center on Ignatian Circle (Street View, 2025): a pale grey mass that curves round its west
// end, a glazed ground floor under a band of tall slot windows, a blue glass bay beside a taller entry block hung with a
// big crimson GO LIONS! banner, a vaulted maroon canopy on blue columns, and the gym hall rising behind with a grid of
// windows. On its west side, between the building and Loyola Blvd: the sand volleyball courts, palms between them, tall black
// posts and a hedge along the curb. Placed from its OSM footprint (w1377085429); details approximate.
import * as THREE from 'three';
import { kit, offset } from './kit.js';

const C = { wall: '#dcdbd6', wall2: '#cfd0cc', trim: '#eeede8', glass: '#4a6478', glassBlue: '#3f6a9a', roof: '#c9c7c0',
  maroon: '#86353a', column: '#3e6390', sand: '#e3d2ad', line: '#2f5fa8', post: '#1f2224', hedge: '#4f6b3a', red: '#b3242f' };

function bannerTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = C.red; x.fillRect(0, 0, 256, 320);
  x.fillStyle = '#f4f1ea'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 34px Georgia, serif'; x.fillText('LMU', 128, 52);
  x.font = 'bold 78px Helvetica, Arial, sans-serif'; x.fillText('GO', 128, 150); x.fillText('LIONS!', 128, 232);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function palm(add, x, y, z, H) {
  add(new THREE.CylinderGeometry(0.2, 0.3, H, 7).translate(x, y + H / 2, z), '#8a7a63');
  for (let j = 0; j < 11; j++) { const q = j / 11 * Math.PI * 2;
    add(new THREE.ConeGeometry(0.5, 3.6, 4).scale(1, 1, 0.25).translate(0, 1.8, 0).rotateX(Math.PI / 2 + 0.55).rotateY(-q + Math.PI / 2).translate(x, y + H, z), j % 2 ? '#6d8a45' : '#5d7d3c'); }
}

export default function burnsRecCenter({ building, material, heightAt }) {
  const k = kit(), { prism, box, add } = k, ring = building.rings[0], y0 = building.base, grp = new THREE.Group();
  const g0 = (x, z) => heightAt(x, z) - y0, H = 10.5;
  prism(ring, -1.5, H, C.wall);
  prism(offset(ring, 0.3), H, H + 0.8, C.trim);                    // parapet band
  prism(offset(ring, -0.4), H + 0.8, H + 0.9, C.roof);
  // every wall: a glazed ground floor in white mullions, a band, then tall slot windows in the upper floor
  const out = offset(ring, 0.15);
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 2) continue;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    const at = (t, w, d, ya, yb, col) => add(new THREE.BoxGeometry(w, yb - ya, d).translate(0, (ya + yb) / 2, 0).rotateY(-ang).translate(a[0] + ux * t, 0, a[1] + uz * t), col);
    at(L / 2, L, 0.12, 0.4, 3.9, C.glass); for (let t = 1.5; t < L; t += 3) at(t, 0.12, 0.25, 0.4, 3.9, C.trim);
    at(L / 2, L + 0.1, 0.3, 3.9, 4.9, C.trim);
    for (let t = 1.5; t < L - 0.8; t += 3) at(t, 1.1, 0.2, 5.6, 9.2, C.glassBlue); }
  // the west front on Loyola Blvd: a blue glass bay where the curve ends, the entry block with the banner, and the
  // vaulted canopy on blue columns over the stepped-back south part
  box(1641.2, -339, 2.2, 9, 0, H + 0.5, C.glassBlue);
  for (let z = -343.5; z <= -334.5; z += 1.8) box(1640.05, z, 0.12, 0.1, 0, H + 0.5, C.trim);
  for (let y = 3.6; y < H; y += 3.4) box(1640.05, -339, 0.12, 9, y, y + 0.12, C.trim);
  box(1638.2, -328.6, 4.4, 12.5, 0, H + 3.8, C.wall2); box(1638.2, -328.6, 4.8, 12.9, H + 3.8, H + 4.3, C.trim);
  box(1635.95, -328.6, 0.3, 5, 0.3, 3.2, '#2b3238');                                 // the entrance doors under the banner
  { const v2 = new THREE.CylinderGeometry(9, 9, 12, 28, 1, true, Math.PI - 0.75, 1.5).rotateX(Math.PI / 2);   // a vault along z
    v2.translate(1647, 0, -318.5); add(v2, C.maroon);
    for (let z = -324; z <= -313; z += 3.6) box(1640.6, z, 0.4, 0.4, 0, 6.6, C.column);
    box(1640.6, -318.5, 0.5, 12, 6.3, 6.7, C.column); }
  // the gym halls behind (satellite): a grey hall with two raised cream strips, a maroon vault over its east end, and a
  // second long vault, maroon with a cream middle, on blue columns over the walk to Gersten Pavilion
  const hall = [1664, -360, 1703, -328];
  box((hall[0] + hall[2]) / 2, (hall[1] + hall[3]) / 2, hall[2] - hall[0], hall[3] - hall[1], H, 14.6, C.wall2); box((hall[0] + hall[2]) / 2, (hall[1] + hall[3]) / 2, hall[2] - hall[0] + 0.5, hall[3] - hall[1] + 0.5, 14.6, 15.1, C.trim);
  for (const z of [hall[1] - 0.05, hall[3] + 0.05]) for (let x = hall[0] + 3; x < hall[2] - 2; x += 4.2) box(x, z, 3.2, 0.12, 11.4, 14, C.glass);
  // a shallow vault: along 'x' or 'z' from s0 to s1, centred c across, w wide, springing at y, rise r
  const vault = (ax, s0, s1, c, w, y, r, col) => { const R = (w * w / 4 + r * r) / (2 * r), half = Math.asin(w / 2 / R), n = 14;
    for (let i = 0; i < n; i++) { const t0 = -half + 2 * half * i / n, t1 = t0 + 2 * half / n, t = (t0 + t1) / 2, u = c + R * Math.sin(t), v = y - R + r + R * Math.cos(t), g = new THREE.BoxGeometry(2 * R * Math.sin(half / n) + 0.05, 0.35, s1 - s0);
      add(ax === 'z' ? g.rotateZ(-t).translate(u, v, (s0 + s1) / 2) : g.rotateZ(-t).rotateY(-Math.PI / 2).translate((s0 + s1) / 2, v, u), col); } };
  vault('z', -360, -328, 1671, 7.4, 15.1, 1.2, '#efe6bf'); vault('z', -360, -328, 1689, 7.4, 15.1, 1.2, '#efe6bf');
  box(1715, -344, 23, 32, H, 13.4, C.wall2); vault('z', -361, -327, 1715, 25, 13.4, 3.2, C.maroon);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = -11 + i * 2.75, h = 3.2 * (1 - (u / 12.5) ** 2); box(1715 + u, -344 + s * 16, 2.76, 0.4, 13.3, 13.4 + h, C.trim); }
  for (const [x0, x1, col] of [[1652, 1679.5, C.maroon], [1679.5, 1700.5, '#efe6bf'], [1700.5, 1730, C.maroon]]) vault('x', x0, x1, -308.8, 19.5, 9.6, 2.8, col);
  for (let x = 1654; x <= 1728; x += 9.2) for (const z of [-317.4, -300]) { const g = g0(x, z); box(x, z, 0.45, 0.45, g - 0.3, 9.8, C.column); if (x < 1720) box(x + 4.6, z, 9.2, 0.3, 9.2, 9.7, C.column); }

  // --- the sand volleyball courts between the west front and Loyola Blvd: four courts in a row, nets parallel to the
  // building, palms behind them, tall black posts and a hedge along the road
  const sx0 = 1610.5, sx1 = 1636, sz0 = -359, sz1 = -315, gy = Math.max(g0(1623, -337), g0(1612, -357), g0(1634, -317));
  box((sx0 + sx1) / 2, (sz0 + sz1) / 2, sx1 - sx0, sz1 - sz0, gy - 0.6, gy + 0.12, C.sand);
  for (const x of [sx0 - 0.1, sx1 + 0.1]) box(x, (sz0 + sz1) / 2, 0.3, sz1 - sz0, gy - 0.3, gy + 0.3, C.trim);
  for (const z of [sz0 - 0.1, sz1 + 0.1]) box((sx0 + sx1) / 2, z, sx1 - sx0 + 0.5, 0.3, gy - 0.3, gy + 0.3, C.trim);
  for (const cz of [-353.5, -342.5, -331.5, -320.5]) { const cx = 1622.5, Lc = 16, Wc = 8;
    for (const s of [-1, 1]) { box(cx, cz + s * Wc / 2, Lc, 0.06, gy + 0.12, gy + 0.14, C.line); box(cx + s * Lc / 2, cz, 0.06, Wc, gy + 0.12, gy + 0.14, C.line); }
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6).translate(cx, gy + 1.4, cz + s * (Wc / 2 + 0.8)), '#e8e6e0');
    box(cx, cz, 0.03, Wc + 1.4, gy + 1.45, gy + 2.43, '#2a2d30'); box(cx, cz, 0.05, Wc + 1.4, gy + 2.38, gy + 2.46, '#f4f2ec'); }
  for (const z of [-358, -348, -337, -326, -316]) palm(add, 1633.8, gy, z, 7 + (Math.abs(z) % 3));
  for (let z = sz0 + 0.5; z <= sz1; z += 5.5) add(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 6).translate(sx0 + 0.4, gy + 1.8, z), C.post);
  for (const z of [sz0 + 0.5, sz1 - 0.5]) { add(new THREE.CylinderGeometry(0.1, 0.14, 9, 6).translate(sx0 + 0.4, gy + 4.5, z), '#5c6066'); box(sx0 + 0.4, z, 0.4, 1.4, gy + 8.8, gy + 9.1, '#5c6066'); }
  for (let z = sz0; z < sz1; z += 1.3) add(new THREE.IcosahedronGeometry(0.6, 0).scale(1, 0.7, 1.3).translate(sx0 - 1, g0(sx0 - 1, z) + 0.35, z + 0.65), C.hedge);

  grp.add(k.mesh(material, y0));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 11.5).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: bannerTexture(), toneMapped: false, color: '#e8d8cc' }));
  m.position.set(1635.9, y0 + 9.4, -328.6); grp.add(m);
  return grp;
}
