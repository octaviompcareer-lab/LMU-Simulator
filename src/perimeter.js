// perimeter.js: what closes the campus off from its neighbours, from Google's satellite photo and Street View (2025):
// the cream steel picket fence and gate at W 78th St and Fordham Rd, the block wall and hedge behind the McConnell Ave
// houses, the hedges and dark windscreen fence on W 80th St, the wall along University Hall's east terrace, and the
// chain-link fences round Lot H and along the top of the bluff. The back gate's own walls are in sullivan.js.
// Lines are [x, z] points; each piece follows the ground and stops the player (records added to the buildings' grid).
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';
import { at } from './landmarks/universityHall.js';

const PICKET = [
  { pts: [[1276, -335.5], [1283, -332.8], [1299, -336], [1325, -337.8], [1344, -344.5], [1361, -350], [1373, -350.6], [1390, -348.6]], h: 2.3 },
  { pts: [[1398.4, -347.4], [1406, -344.5], [1412, -339.5], [1415.4, -331]], h: 2.3 },
  { pts: [[1415.4, -331], [1415.4, -92]], h: 2.1 },
];
const GATE = [[1390, -348.6], [1398.4, -347.4]]; // the gate across Hughes Terrace, kept shut to cars
const LINK = [ // see-through chain link
  { pts: [[1276, -335.5], [1262, -318], [1240, -297], [1217, -287.5], [1187, -280], [1173, -276], [1166.7, -257], [1158, -222], [1150.5, -177], [1146, -150], [1143, -92]], h: 1.9 },   // the slope above W 78th St and Altavan Ave
  { pts: [[1097.9, -470], [1099.4, -500], [1103.6, -530], [1117.4, -553], [1135, -566], [1175, -573], [1210, -590], [1250, -611], [1290, -634], [1331, -651.6], [1340, -668], [1349.7, -686.6], [1358.5, -708], [1373.5, -724], [1393.5, -759]], h: 1.5 }, // the bluff from O'Malley to Xavier
  { pts: [[1766, -873], [1800, -877.5], [1843, -881.5], [1851, -874], [1860.5, -838], [1867, -800]], h: 1.9 },  // Lot H
];
const SCREEN = [ // dark windscreen over chain link
  { pts: [[1540, -87], [1570.6, -87]], h: 1.9 }, { pts: [[1691.5, -88.6], [1703.5, -88.6]], h: 1.9 },
];
const WALLS = [
  { pts: [[1875.4, -84], [1875.4, -878]], h: 2, col: '#d6ccba', cap: '#c4b9a5' },                       // the houses on McConnell Ave
  { pts: [at(133, 76), at(158, 76)], h: 1.7, col: '#d9d3c5', cap: '#e6e1d6' }, { pts: [at(162.5, 76), at(221.5, 76)], h: 1.7, col: '#d9d3c5', cap: '#e6e1d6' }, { pts: [at(226, 76), at(263, 76)], h: 1.7, col: '#d9d3c5', cap: '#e6e1d6' }, // University Hall's east terrace, with two gateways
  { pts: [[1331, -650.4], [1363.5, -651.2]], h: 1.2, col: '#d9d0c0', cap: '#e6dfd2' },
];
const HEDGES = [
  { pts: [[1872.7, -100], [1872.7, -872]], h: 2.7, w: 1.9 },
  { pts: [[1637, -88.6], [1691, -88.6]], h: 1.9, w: 1.3 }, { pts: [[1704, -88.6], [1866, -88.6]], h: 1.9, w: 1.3 },
];

function picketTexture() { // 1.2 m of fence: eight round pickets between two rails
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#e4dfd0'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 11, 6, 9, 250);
  g.fillStyle = '#d8d2c1'; g.fillRect(0, 26, 256, 11); g.fillRect(0, 222, 256, 11);
  return tile(c);
}
function linkTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(60,66,64,.8)'; g.lineWidth = 3; for (let i = -4; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 128, 128); g.moveTo(i * 32, 0); g.lineTo(i * 32 - 128, 128); g.stroke(); }
  return tile(c);
}
const tile = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

export function buildPerimeter(heightAt, material, grid) {
  const k = kit(), { box, add } = k, group = new THREE.Group(), hy = heightAt;
  const pieces = (pts, step, f) => { for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step));
    for (let j = 0; j < n; j++) f([ax + (bx - ax) * j / n, az + (bz - az) * j / n], [ax + (bx - ax) * (j + 1) / n, az + (bz - az) * (j + 1) / n], L / n, Math.atan2(bz - az, bx - ax)); } };
  const block = (p0, q0, h, half = 0.4) => { // a solid the player walks into, a little longer than its piece so corners stay shut
    const l = 0.05 / Math.hypot(q0[0] - p0[0], q0[1] - p0[1]), ex = (q0[0] - p0[0]) * l, ez = (q0[1] - p0[1]) * l, p = [p0[0] - ex, p0[1] - ez], q = [q0[0] + ex, q0[1] + ez];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L * half, nz = (q[0] - p[0]) / L * half, base = Math.min(hy(...p), hy(...q)) - 0.5, top = Math.max(hy(...p), hy(...q)) + h;
    const ring = [[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]];
    grid.add({ id: 'x_perimeter', rings: [ring], base, top, h: top - base }, Math.min(...ring.map(v => v[0])), Math.min(...ring.map(v => v[1])), Math.max(...ring.map(v => v[0])), Math.max(...ring.map(v => v[1]))); };
  // an upright panel that follows the ground, for the textured fences
  const panels = (lists, tex, unit, opts) => { const pos = [], uv = [];
    for (const { pts, h } of lists) { let s = 0; pieces(pts, 2.4, (p, q, L) => { const a = hy(...p) + 0.08, b = hy(...q) + 0.08, u0 = s / unit, u1 = (s += L) / unit, v = opts.square ? h / unit : 1;
      pos.push(p[0], a, p[1], q[0], b, q[1], q[0], b + h, q[1], p[0], a, p[1], q[0], b + h, q[1], p[0], a + h, p[1]); uv.push(u0, 0, u1, 0, u1, v, u0, 0, u1, v, u0, v); }); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    group.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, fog: true }))); };
  const posts = (lists, step, w, col, over = 0.1) => { for (const { pts, h } of lists) pieces(pts, step, (p, q, L, a) => { box(...p, w, w, hy(...p) - 0.3, hy(...p) + h + over, col, a); block(p, q, h); }); };

  panels([...PICKET, { pts: GATE, h: 2.1 }], picketTexture(), 1.2, {}); posts(PICKET, 2.4, 0.1, '#dcd6c6');
  // the gate: two leaves on heavy posts with a chain in the middle
  { const [p, q] = GATE, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (const v of [p, q]) box(...v, 0.26, 0.26, hy(...v) - 0.3, hy(...v) + 2.6, '#cfc8b6', a); box(...m, 0.16, 0.16, hy(...m), hy(...m) + 2.2, '#cfc8b6', a); block(p, q, 2.1); }
  panels(LINK, linkTexture(), 0.5, { square: true }); posts(LINK, 3, 0.07, '#7d8380', 0.03);
  for (const { pts, h } of LINK) pieces(pts, 3, (p, q, L, a) => { const y0 = hy(...p) + h, y1 = hy(...q) + h; add(new THREE.BoxGeometry(L, 0.05, 0.05).rotateZ(Math.atan2(y1 - y0, L)).rotateY(-a).translate((p[0] + q[0]) / 2, (y0 + y1) / 2, (p[1] + q[1]) / 2), '#7d8380'); });
  for (const { pts, h } of SCREEN) pieces(pts, 2.6, (p, q, L, a) => { const y = hy((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L, 0.05, y + 0.05, y + h, '#24423a', a); box(...p, 0.09, 0.09, y - 0.2, y + h + 0.08, '#59615d'); block(p, q, h); });
  for (const { pts, h, col, cap } of WALLS) pieces(pts, 4.8, (p, q, L, a) => { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, y = Math.max(hy(...p), hy(...q)), lo = Math.min(hy(...p), hy(...q)) - 0.4; // stepped, a pier at each step
    box(mx, mz, L + 0.02, 0.2, lo, y + h, col, a); box(mx, mz, L + 0.06, 0.3, y + h, y + h + 0.08, cap, a); box(...p, 0.42, 0.42, lo, y + h + 0.16, col, a); block(p, q, h); });
  const leaf = ['#46622f', '#527038', '#4c6934'];
  for (const { pts, h, w } of HEDGES) { let i = 0; pieces(pts, 3, (p, q, L, a) => { const y = hy((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L + 0.05, w + (i % 3) * 0.12, y - 0.3, y + h + ((i * 7) % 4) * 0.12, leaf[i++ % 3], a); block(p, q, h, w / 2); }); }
  group.add(k.mesh(material, 0)); group.name = 'perimeter';
  return group;
}
