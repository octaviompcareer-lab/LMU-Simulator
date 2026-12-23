// sullivan.js: the back of campus along Loyola Blvd down to W 80th St (Street View, aerials, 2025).
// - The back gate: a guard booth with a dark hipped roof on the median, black steel gates across both carriageways
//   between white stucco walls (one of them across the median, joining the gates), a light pole hung with LMU banners, and big shade trees and clipped hedges lining the
//   boulevard up to the campus.
// - Sullivan Field: an artificial-turf soccer pitch with its markings and goals, a covered grandstand along its east
//   side, tall light towers, and a black fence with windscreen round it.
// Positions from the OSM roads and the field's outline; sizes approximate.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

const F = { x0: 1615, x1: 1712, z0: -207, z1: -90 };   // Sullivan Field's outline (OSM pitch)

function turfTexture() {
  const W = F.x1 - F.x0, D = F.z1 - F.z0, ppm = 6, c = document.createElement('canvas');
  c.width = Math.ceil(W * ppm); c.height = Math.ceil(D * ppm); const g = c.getContext('2d');
  g.scale(ppm, ppm);
  g.fillStyle = '#3c7a3a'; g.fillRect(0, 0, W, D);
  const cx = W / 2, cz = D / 2, L = 105, Wp = 68;
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'; g.fillRect(cx - Wp / 2 - 3, cz - L / 2 + i * L / 14, Wp + 6, L / 14); }
  g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 0.14;
  g.strokeRect(cx - Wp / 2, cz - L / 2, Wp, L);
  g.beginPath(); g.moveTo(cx - Wp / 2, cz); g.lineTo(cx + Wp / 2, cz); g.stroke();
  g.beginPath(); g.arc(cx, cz, 9.15, 0, Math.PI * 2); g.stroke();
  for (const s of [-1, 1]) { const zg = cz + s * L / 2;
    g.strokeRect(cx - 20.15, s < 0 ? zg : zg - 16.5, 40.3, 16.5); g.strokeRect(cx - 9.16, s < 0 ? zg : zg - 5.5, 18.32, 5.5);
    g.beginPath(); g.arc(cx, zg - s * 11, 9.15, s < 0 ? 0.64 : Math.PI + 0.64, s < 0 ? Math.PI - 0.64 : 2 * Math.PI - 0.64); g.stroke(); }
  g.strokeStyle = 'rgba(240,200,70,.6)'; g.lineWidth = 0.1; g.strokeRect(cx - 27, cz - 50, 54, 100);   // a second set in yellow
  g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 4px sans-serif'; g.textAlign = 'center';
  g.save(); g.translate(cx - Wp / 2 - 1.5, cz); g.rotate(-Math.PI / 2); g.fillText('SULLIVAN FIELD', 0, 0); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function bannerTexture(i) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = i ? '#f2eee6' : '#9e1b32'; x.fillRect(0, 0, 64, 160);
  x.fillStyle = i ? '#9e1b32' : '#f2eee6'; x.font = 'bold 22px Georgia, serif'; x.textAlign = 'center';
  x.save(); x.translate(36, 80); x.rotate(-Math.PI / 2); x.fillText(i ? 'LIONS' : 'GO LIONS', 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildSullivan(heightAt, material, grid) {
  const block = (ring, base, top) => grid.add({ id: 'x_back_gate', rings: [ring], base, top, h: top - base }, Math.min(...ring.map(p => p[0])), Math.min(...ring.map(p => p[1])), Math.max(...ring.map(p => p[0])), Math.max(...ring.map(p => p[1])));
  const k = kit(), { box, add } = k, g = new THREE.Group(), hy = (x, z) => heightAt(x, z);
  const tree = (x, z, s) => { const y = hy(x, z);
    add(new THREE.CylinderGeometry(0.3 * s, 0.45 * s, 3.4 * s, 7).translate(x, y + 1.7 * s, z), '#6b5a46');
    for (let j = 0; j < 4; j++) { const q = j * 1.7 + x * 0.3;
      add(new THREE.IcosahedronGeometry(2.6 * s, 0).scale(1.15, 0.7, 1.15).translate(x + Math.cos(q) * 1.6 * s, y + (4.6 + (j % 2) * 0.9) * s, z + Math.sin(q) * 1.6 * s), j % 2 ? '#4f6e36' : '#5b7b3e'); } };
  const hedge = (x0, z0, x1, z1, hgt, w) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0);
    for (let t = 0; t < L; t += 4) { const x = x0 + (x1 - x0) * (t + 2) / L, z = z0 + (z1 - z0) * (t + 2) / L; box(x, z, Math.min(4, L - t) + 0.05, w, hy(x, z) - 0.2, hy(x, z) + hgt, '#4a6a35', a); } };

  // --- the back gate at W 80th St
  { const zb = -130, xm = 1596, y = hy(xm, zb);
    box(xm, zb - 4, 3.4, 16, y - 0.2, y + 0.18, '#d6d0c4');                                           // the median's curbed island
    box(xm, zb, 2.6, 2.6, y + 0.18, y + 0.5, '#d8d2c6'); box(xm, zb, 2.4, 2.4, y + 0.5, y + 2.9, '#f1eee8');   // the booth
    for (const [dx, dz, w, d] of [[1.22, 0, 0.06, 1.8], [-1.22, 0, 0.06, 1.8], [0, 1.22, 1.8, 0.06], [0, -1.22, 1.8, 0.06]]) box(xm + dx, zb + dz, w || 0.06, d || 0.06, y + 1.4, y + 2.5, '#3c4d59');
    add(new THREE.ConeGeometry(2.3, 1.2, 4).rotateY(Math.PI / 4).translate(xm, y + 3.5, zb), '#3a3f44'); box(xm, zb, 2.8, 2.8, y + 2.9, y + 3.0, '#e8e4dc');
    // a light pole with two LMU banners
    const lp = [xm + 0.6, zb + 14], ly = hy(...lp);
    add(new THREE.CylinderGeometry(0.1, 0.14, 9, 8).translate(lp[0], ly + 4.5, lp[1]), '#5f6368'); box(lp[0] + 0.8, lp[1], 1.8, 0.25, ly + 8.8, ly + 9.05, '#5f6368');
    const gates = [];
    // black slatted gates across each carriageway, white stucco walls and pillars at their ends, black fence beyond
    for (const [xa, xb] of [[1583.4, 1592.9], [1600.3, 1608.3]]) { const zg = -88, yg = hy((xa + xb) / 2, zg);
      for (let x = xa + 0.2; x < xb; x += 0.22) box(x, zg, 0.05, 0.05, yg + 0.1, yg + 2.1, '#1d2023');
      for (const yy of [0.15, 1.1, 2.05]) box((xa + xb) / 2, zg, xb - xa, 0.08, yg + yy, yg + yy + 0.08, '#1d2023');
      for (const x of [xa, xb]) box(x, zg, 0.5, 0.5, yg - 0.1, yg + 2.5, '#1d2023'); }
    // white stucco walls (satellite): one either side of the gates, the east one turning toward the corner, and one
    // across the median that joins the two gates, with a bed of red flowers in front of it
    const wall = (x0, z0, x1, z1, h = 1.9) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, yw = hy(cx, cz), nx = -Math.sin(a) * 0.3, nz = Math.cos(a) * 0.3;
      box(cx, cz, L, 0.5, yw - 0.4, yw + h, '#efebe3', a); box(cx, cz, L + 0.2, 0.62, yw + h, yw + h + 0.15, '#d8d2c6', a); block([[x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]], yw - 0.5, yw + h); };
    wall(1570.4, -88, 1583.1, -88); wall(1608.6, -88, 1628.7, -88); wall(1628.7, -88, 1634.7, -83.4); wall(1593.2, -88, 1600, -88);
    const bed = (x0, x1, z0, z1) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, yb = hy(cx, cz); box(cx, cz, x1 - x0, z1 - z0, yb - 0.3, yb + 0.16, '#6b4a38');
      for (let x = x0 + 0.5, i = 0; x < x1 - 0.2; x += 0.85) for (let z = z0 + 0.5; z < z1 - 0.2; z += 0.85, i++) add(new THREE.IcosahedronGeometry(0.36 + (i % 3) * 0.07, 0).scale(1, 0.8, 1).translate(x, yb + 0.4, z), ['#a8323c', '#5c7440', '#c4473f', '#4f6a36'][(i * 7) % 4]); };
    bed(1593.6, 1599.6, -87.6, -81.8); bed(1571.5, 1577, -87.6, -84.6); bed(1611.5, 1626, -87.6, -84.8);
    // striped barrier arms beside the booth
    for (const [x, d, L] of [[1599.2, 1, 6.6], [1592.8, -1, 6.6]]) { const yb = hy(x, -138); box(x, -138, 0.35, 0.35, yb, yb + 1.1, '#d9a441'); for (let i = 0; i < 8; i++) box(x + d * (i + 0.5) * L / 8, -138, L / 8, 0.09, yb + 0.95, yb + 1.05, i % 2 ? '#f4f2ec' : '#c8332f'); }
    g.userData.banners = [[lp[0] + 0.25, ly + 6.2, lp[1] - 0.5, 0], [lp[0] + 0.25, ly + 6.2, lp[1] + 0.5, 1]];
    // traffic cones by the booth
    for (const dz of [-3.5, -5, -6.5]) add(new THREE.ConeGeometry(0.18, 0.6, 8).translate(1599.6, hy(1599.6, zb + dz) + 0.3, zb + dz), '#e86a2c'); }

  // --- Loyola Blvd: big shade trees down both sides and in the median, tall clipped hedges behind them
  for (let z = -104; z > -300; z -= 11) { tree(1581.6, z, 1 + ((z * 7) % 3) * 0.08); if (z > -205) tree(1612.4, z - 5, 0.95); }
  for (let z = -118; z > -300; z -= 22) tree(1595.2, z, 0.7);
  hedge(1578.2, -92, 1578.6, -246, 2.4, 1.4); hedge(1614.2, -92, 1614.2, -205, 1.6, 1.0);

  // --- Sullivan Field: turf, goals, the grandstand, light towers, fence and windscreen
  const fy = hy((F.x0 + F.x1) / 2, (F.z0 + F.z1) / 2);
  { const geo = new THREE.PlaneGeometry(F.x1 - F.x0, F.z1 - F.z0, 24, 28).rotateX(-Math.PI / 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (F.x0 + F.x1) / 2, z = p.getZ(i) + (F.z0 + F.z1) / 2; p.setY(i, hy(x, z) + 0.08); p.setX(i, x); p.setZ(i, z); }
    geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: turfTexture(), color: '#c9d2bf', toneMapped: false, fog: true }))); }
  const cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2;
  for (const s of [-1, 1]) { const zg = cz + s * 52.5 + s * 1, y = hy(cx, zg);       // goals
    for (const dx of [-3.66, 3.66]) box(cx + dx, zg, 0.12, 0.12, y, y + 2.44, '#f4f2ee');
    box(cx, zg, 7.44, 0.12, y + 2.38, y + 2.5, '#f4f2ee');
    box(cx, zg + s * 1.2, 7.3, 0.04, y, y + 2.4, '#dcdcdc'); }
  // the grandstand on the east side: tiers rising away from the pitch under a white canopy, a press box on top
  { const x0 = 1704, z0 = -192, z1 = -122, y = hy(1708, (z0 + z1) / 2);
    for (let i = 0; i < 9; i++) box(x0 + 0.5 + i * 0.85, (z0 + z1) / 2, 0.85, z1 - z0, y - 0.3, y + 0.45 * (i + 1), i % 2 ? '#c9c5bc' : '#bdb9b0');
    for (let i = 0; i < 9; i++) box(x0 + 0.65 + i * 0.85, (z0 + z1) / 2, 0.4, z1 - z0 - 1, y + 0.45 * (i + 1), y + 0.45 * (i + 1) + 0.42, '#2f5fa8');
    box(x0 + 8.4, (z0 + z1) / 2, 0.4, z1 - z0, y, y + 7, '#e9e6df');
    for (let z = z0; z <= z1; z += 7) box(x0 + 8.1, z, 0.35, 0.35, y + 4, y + 9.2, '#e9e6df');
    box(x0 + 4.6, (z0 + z1) / 2, 10, z1 - z0 + 1, y + 9.2, y + 9.5, '#f4f2ee');
    box(x0 + 7, (z0 + z1) / 2, 4, 14, y + 4.5, y + 7.4, '#e9e6df'); box(x0 + 5, (z0 + z1) / 2, 0.1, 13, y + 5.2, y + 6.9, '#3c4d59'); }
  // light towers with banks of lamps
  for (const [x, z] of [[1617, -197], [1617, -150], [1617, -101], [1711, -98], [1711, -198]]) { const y = hy(x, z);
    add(new THREE.CylinderGeometry(0.22, 0.35, 22, 8).translate(x, y + 11, z), '#9aa0a5');
    box(x, z, 3.2, 0.5, y + 21, y + 23, '#cfd3d6'); box(x + (x < 1660 ? 0.3 : -0.3), z, 0.12, 0.45, y + 21.2, y + 22.8, '#fff4d6'); }
  // a black fence with a dark windscreen round the pitch, gaps for gates on the west side
  const fence = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), a = Math.atan2(zb - za, xb - xa);
    for (let t = 0; t <= L; t += 3) { const x = xa + (xb - xa) * t / L, z = za + (zb - za) * t / L; box(x, z, 0.07, 0.07, hy(x, z), hy(x, z) + 2.4, '#1d2023'); }
    const mx = (xa + xb) / 2, mz = (za + zb) / 2, my = hy(mx, mz); box(mx, mz, L, 0.04, my, my + 1.8, '#25332c', a); box(mx, mz, L, 0.06, my + 2.34, my + 2.42, '#1d2023', a); };
  fence(F.x0 + 1, F.z0 + 1, F.x1 - 1, F.z0 + 1); fence(F.x0 + 1, F.z1 - 1, F.x1 - 1, F.z1 - 1);
  fence(F.x0 + 1, F.z0 + 1, F.x0 + 1, -152); fence(F.x0 + 1, -146, F.x0 + 1, F.z1 - 1);
  fence(F.x1 - 9, F.z0 + 1, F.x1 - 9, F.z1 - 1);

  // --- the lawn bank between Sullivan Field and W 80th St (Google Earth 3D): scattered tall Italian cypress and a few
  // shade trees, and a low stucco planter wall at the corner by the back gate
  for (const [x, z, s] of [[1636, -89.5, 1], [1652, -90.5, 0.85], [1667, -89, 1.1], [1684, -90.5, 0.9], [1697, -89.5, 1.05], [1709, -91, 0.8]]) { const y = hy(x, z), H = 13 * s;
    add(new THREE.CylinderGeometry(0.15, 0.25, 2, 5).translate(x, y + 1, z), '#6b5a46');
    add(new THREE.ConeGeometry(1.3 * s, H, 7).translate(x, y + 1.5 + H / 2, z), '#3e5530'); add(new THREE.IcosahedronGeometry(1.25 * s, 0).scale(1, 1.6, 1).translate(x, y + 3.2, z), '#3e5530'); }
  for (const [x, s] of [[1644, 0.85], [1676, 0.95], [1718, 0.9]]) tree(x, -91.5, s);
  { const y = hy(1626, -90); box(1626, -90, 16, 1.6, y - 0.3, y + 0.9, '#c98a6a'); box(1626, -90, 16.3, 1.8, y + 0.9, y + 1.0, '#d8cfc0'); box(1626, -90, 15.2, 1.0, y + 0.9, y + 1.4, '#55703c'); }

  // --- the campus edge by the ballparks: the black picket fence from the back gate carries on east along W 80th St to
  // the corner, with a pedestrian gate where the walk from the fields comes down; then a tall dark fence with windscreen
  // runs north along the property line, between the ballparks and the back yards of the houses on the east side, with a
  // hedge and a row of trees on the campus side to screen them.
  { const zs = -86, xe = 1872.5, gap = [1726.5, 1731.5];
    const picket = (x0, x1) => { for (let x = x0; x <= x1 + 0.01; x += 2.2) { const yf = hy(x, zs);
      box(x, zs, 0.06, 0.06, yf - 0.1, yf + 2.8, '#1d2023');
      if (x + 2.2 <= x1 + 0.01) { const mx = x + 1.1, my = hy(mx, zs);
        for (const yy of [0.12, 1.4, 2.65]) box(mx, zs, 2.2, 0.05, my + yy, my + yy + 0.07, '#1d2023');
        for (let q = -0.96; q < 1.05; q += 0.16) box(mx + q, zs, 0.025, 0.025, my + 0.12, my + 2.72, '#1d2023'); } } };
    picket(1616.4, gap[0]); picket(gap[1], xe - 0.5);
    for (const x of gap) { const y = hy(x, zs); box(x, zs, 0.3, 0.3, y - 0.1, y + 3.0, '#1d2023'); }   // the gate posts, gate left open
    { const y = hy(gap[0], zs); box(gap[0] + 0.1, zs - 1.1, 0.05, 2.2, y + 0.1, y + 2.65, '#1d2023'); }
    // the east line: posts every 3 m, top, middle and bottom rails, a dark green screen up to 2.6 m
    const z0 = zs, z1 = -462, L = z0 - z1;
    for (let z = z0; z >= z1 - 0.01; z -= 3) { const y = hy(xe, z); box(xe, z, 0.09, 0.09, y - 0.1, y + 4.6, '#1d2023'); }
    for (let z = z0; z > z1; z -= 12) { const zb = Math.max(z1, z - 12), mz = (z + zb) / 2, y = hy(xe, mz), l = z - zb;
      for (const yy of [0.05, 1.7, 3.3, 4.5]) box(xe, mz, 0.06, l, y + yy, y + yy + 0.07, '#1d2023');
      box(xe, mz, 0.03, l, y, y + 3.4, '#25332c'); box(xe, mz, 0.02, l, y + 3.4, y + 4.55, '#3d4a44'); }
    { const y = hy(xe, z0); box(xe, z0, 0.32, 0.32, y - 0.1, y + 4.7, '#1d2023'); }                 // corner post
    hedge(xe - 1.4, z0 - 2, xe - 1.4, z1, 2.6, 1.6);
    for (let z = -230; z > z1; z -= 14) tree(xe - 4.2, z, 0.9 + ((Math.abs(z) * 13) % 5) * 0.05);
    hedge(1745, zs - 1.2, xe - 2.2, zs - 1.2, 1.2, 1.0); }

  g.add(k.mesh(material, 0));
  for (const [x, y, z, i] of g.userData.banners) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), new THREE.MeshBasicMaterial({ map: bannerTexture(i), side: THREE.DoubleSide, toneMapped: false, color: '#e6d6c8' }));
    m.rotation.y = Math.PI / 2; m.position.set(x, y, z); g.add(m); }
  g.add(buildBallparks(heightAt, material));
  return g;
}

// --- the ballparks east of Sullivan Field. Smith Field (softball) to the north, home in its south-west corner.
// Page Stadium (baseball) from Google Earth 3D (2025): home in the north-west corner of the OSM pitch, the left-field line
// running east along the Smith Field side, the right-field line south past the Lion Cage. A straight pale-blue padded
// outfield wall (LOYOLA MARYMOUNT / GO LIONS) with the big blue LMU "Home of the Lions" wall and its green manual
// scoreboard in left-centre; a checkerboard-mown outfield and a grass infield; a covered stand with maroon seats on the
// third-base side, the long light-blue LOYOLA MARYMOUNT stand on the first-base side, white clubhouse blocks behind the
// plate, the clay practice area painted with the LMU lion, the Lion Cage (white walls, blue roof) and a screen of tall
// eucalyptus behind the outfield.
const D2R = Math.PI / 180, PA = 42 * D2R;
const PARKS = [
  { rect: [1728, -224, 1864, -96], H: [1758, -206], u: [Math.cos(PA), Math.sin(PA)], base: 27.43, inf: 29, mound: 18.44, R: 98, soft: false },
  { rect: [1773, -297, 1842, -228], H: [1776.5, -232], u: [Math.SQRT1_2, -Math.SQRT1_2], base: 18.29, inf: 19, mound: 13.1, R: 61, soft: true },
];
const atP = (P, r, th) => { const a = Math.atan2(P.u[1], P.u[0]); return [P.H[0] + Math.cos(a + th) * r, P.H[1] + Math.sin(a + th) * r]; };
// Page's outfield wall, left-field pole round to the right-field pole
const PAGE_WALL = (() => { const P = PARKS[0]; return [atP(P, P.R, -Math.PI / 4), [1856.5, -136], [1854.6, -126], [1850, -117], [1842.5, -110], [1832, -105.6], [1822, -104.4], atP(P, P.R, Math.PI / 4)]; })();
const CLAY = [1734, -166, 1757, -133];   // the clay practice area between the first-base stand and the Lion Cage

function diamondTexture(P) {
  const [X0, Z0, X1, Z1] = P.rect, ppm = 6, c = document.createElement('canvas');
  c.width = Math.ceil((X1 - X0) * ppm); c.height = Math.ceil((Z1 - Z0) * ppm); const g = c.getContext('2d');
  g.scale(ppm, ppm); g.translate(-X0, -Z0);
  g.fillStyle = '#4f8a3c'; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
  const [hx, hz] = P.H, a = Math.atan2(P.u[1], P.u[0]), dirt = P.soft ? '#b9825a' : '#b0654c'; // Page: red clay
  if (P.soft) {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';   // mowing rings
      g.beginPath(); g.arc(hx, hz, P.R * (i + 1) / 16, a - Math.PI / 4, a + Math.PI / 4); g.arc(hx, hz, P.R * i / 16, a + Math.PI / 4, a - Math.PI / 4, true); g.fill(); }
    g.fillStyle = dirt; g.beginPath(); g.arc(hx, hz, P.R, a - Math.PI / 4 - 0.02, a + Math.PI / 4 + 0.02); g.arc(hx, hz, P.R - 4.5, a + Math.PI / 4 + 0.02, a - Math.PI / 4 - 0.02, true); g.fill();
  } else {
    g.fillStyle = '#4a8638'; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);                                 // foul ground a shade darker
    g.save(); g.beginPath(); g.moveTo(hx, hz); for (const [x, z] of PAGE_WALL) g.lineTo(x, z); g.closePath(); g.clip();
    g.fillStyle = '#56953f'; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
    g.save(); g.translate(hx, hz); g.rotate(a);                                                    // checkerboard mowing
    for (let i = -20; i < 20; i++) for (let j = -20; j < 20; j++) { g.fillStyle = (i + j) & 1 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.035)'; g.fillRect(i * 6.5, j * 6.5, 6.5, 6.5); }
    g.restore();
    g.strokeStyle = dirt; g.lineWidth = 8; g.beginPath(); for (const [x, z] of PAGE_WALL) g.lineTo(x, z); g.stroke();   // warning track
    g.restore();
    // the clay practice area with the LMU lion painted in maroon
    const [cx0, cz0, cx1, cz1] = CLAY; g.fillStyle = '#b77e57'; g.fillRect(cx0, cz0, cx1 - cx0, cz1 - cz0);
    g.save(); g.translate((cx0 + cx1) / 2, (cz0 + cz1) / 2); g.rotate(Math.PI / 2);
    g.fillStyle = '#7a1f33'; g.font = 'bold 7px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LMU', 0, -1.5);
    g.font = 'bold 2.4px Helvetica, Arial, sans-serif'; g.fillText('LIONS', 0, 4); g.restore();
    g.fillStyle = '#a77352'; for (const z of [-160, -152, -144]) { g.beginPath(); g.arc(cx0 + 4, z, 1.6, 0, Math.PI * 2); g.fill(); }   // bullpen mounds
    g.fillStyle = '#3f7a33'; g.fillRect(cx0 + 12, cz0 + 2, 9, 6);                                     // a patch of turf with a plate
  }
  g.fillStyle = dirt;                                                                                 // infield dirt
  if (P.soft) { g.beginPath(); g.moveTo(hx, hz); g.arc(hx, hz, P.inf + 0.5, a - Math.PI / 4 - 0.06, a + Math.PI / 4 + 0.06); g.closePath(); g.fill(); }
  else { // a wide arc struck from the mound, kept inside the foul lines
    g.save(); g.translate(hx, hz); g.rotate(a - Math.PI / 4); g.beginPath(); g.rect(-1.6, -1.6, 60, 60); g.clip();
    const m = P.mound * Math.SQRT1_2; g.beginPath(); g.arc(m, m, 29, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.save(); g.translate(hx, hz); g.rotate(a - Math.PI / 4);
  if (!P.soft) { g.fillStyle = '#5a9a44'; g.fillRect(1.8, 1.8, P.base - 3.6, P.base - 3.6);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) & 1) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(1.8 + i * (P.base - 3.6) / 4, 1.8 + j * (P.base - 3.6) / 4, (P.base - 3.6) / 4, (P.base - 3.6) / 4); } }
  g.fillStyle = dirt; g.beginPath(); g.arc(0, 0, 4, 0, Math.PI * 2); g.fill();
  const mx = P.mound * Math.SQRT1_2; g.beginPath(); g.arc(mx, mx, P.soft ? 2.4 : 2.75, 0, Math.PI * 2); g.fill();
  if (!P.soft) for (const [bx, bz] of [[P.base, 0], [0, P.base]]) { g.beginPath(); g.arc(bx, bz, 2.6, 0, Math.PI * 2); g.fill(); }   // cut-outs at first and third
  g.fillStyle = '#f4f2ec'; for (const [bx, bz] of [[P.base, 0], [P.base, P.base], [0, P.base]]) g.fillRect(bx - 0.25, bz - 0.25, 0.5, 0.5);
  g.fillRect(mx - 0.3, mx - 0.08, 0.6, 0.16);
  g.strokeStyle = '#f7f5ef'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(0, 0); g.lineTo(P.R, 0); g.moveTo(0, 0); g.lineTo(0, P.R); g.stroke();
  g.strokeRect(-1.2, -0.9, 0.9, 1.8); g.strokeRect(0.3, -0.9, 0.9, 1.8);
  if (!P.soft) { g.strokeRect(P.base * 0.5, -1.5, P.base * 0.5, 0.9); }                              // the running lane to first
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// the big blue wall in left-centre: LMU / HOME OF THE LIONS over a green manual scoreboard
function lmuWallTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 352; const x = c.getContext('2d');
  x.fillStyle = '#2f53a6'; x.fillRect(0, 0, 1024, 352);
  x.fillStyle = '#1f3f86'; x.fillRect(0, 330, 1024, 22);
  x.fillStyle = '#25479a'; x.fillRect(395, 14, 234, 110);
  x.fillStyle = '#f4f2ee'; x.textAlign = 'center';
  x.font = 'bold 70px Georgia, serif'; x.fillText('LMU', 512, 82); x.fillStyle = '#c8243a'; x.fillText('LMU', 509, 79);
  x.fillStyle = '#f4f2ee'; x.font = 'bold 17px Helvetica, Arial, sans-serif'; x.fillText('HOME OF THE LIONS', 512, 112);
  x.fillStyle = '#e8c33a'; x.fillRect(0, 0, 8, 352);                                                // the foul-pole edge
  // the green manual scoreboard
  x.fillStyle = '#2f7a57'; x.fillRect(372, 146, 280, 176); x.strokeStyle = '#e9efe9'; x.lineWidth = 3; x.strokeRect(372, 146, 280, 176);
  x.fillStyle = '#f4f2ee'; x.font = 'bold 15px Helvetica, Arial, sans-serif'; x.fillText('WEST COAST CONFERENCE', 512, 168);
  x.font = 'bold 13px monospace'; x.textAlign = 'left';
  x.fillText('    1 2 3 4 5 6 7 8 9  R H E', 384, 196);
  x.fillText('XX  0 0 0 0 0 0 0 0 0  0 0 0', 384, 226); x.fillText('LMU 0 0 0 0 0 0 0 0 0  0 0 0', 384, 256);
  x.fillText('BALL 0  STRIKE 0  OUT 0', 400, 300);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// a padded wall's face: pale blue with white lettering, repeated along its length
function padTexture(words) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = '#a9c4d6'; x.fillRect(0, 0, 1024, 96); x.fillStyle = '#93b1c6'; x.fillRect(0, 0, 1024, 8); x.fillRect(0, 88, 1024, 8);
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(i * 256, 8, 2, 80); }
  x.fillStyle = '#f7f6f2'; x.font = 'bold 40px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  words.forEach((w, i) => x.fillText(w, (i + 0.5) * 1024 / words.length, 50, 1024 / words.length - 30));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function signTexture(text, bg, fg, w = 1024, h = 96) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `bold ${Math.round(h * 0.55)}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (x.letterSpacing !== undefined) x.letterSpacing = '6px'; x.fillText(text, w / 2, h * 0.54, w - 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildBallparks(heightAt, material) {
  const k = kit(), { box, add } = k, g = new THREE.Group(), hy = (x, z) => heightAt(x, z);
  const planes = [];   // textured faces: [texture, width, height, x, y, z, facing angle (0 faces +z), repeat]
  const face = (tex, w, h, x, y, z, ry, rep = 1) => planes.push([tex, w, h, x, y, z, ry, rep]);
  // a wall segment from (xa,za) to (xb,zb), its field side facing the point (fx,fz)
  const wall = (xa, za, xb, zb, h, col, fx, fz) => { const L = Math.hypot(xb - xa, zb - za), ang = Math.atan2(zb - za, xb - xa), mx = (xa + xb) / 2, mz = (za + zb) / 2, y = Math.min(hy(xa, za), hy(xb, zb), hy(mx, mz));
    box(mx, mz, L + 0.05, 0.35, y - 0.3, y + h, col, ang);
    const nx = -Math.sin(ang), nz = Math.cos(ang), s = (fx - mx) * nx + (fz - mz) * nz > 0 ? 1 : -1;
    return { L, mx: mx + nx * s * 0.19, mz: mz + nz * s * 0.19, y, ry: Math.atan2(nx * s, nz * s) }; };
  const euc = (x, z, s) => { const y = hy(x, z), H = 17 * s;                                         // a tall eucalyptus
    add(new THREE.CylinderGeometry(0.28 * s, 0.5 * s, H, 6).translate(x, y + H / 2, z), '#cdbfa8');
    for (let j = 0; j < 5; j++) { const q = j * 2.1 + x * 0.7 + z * 0.3, r = (j % 3) * 1.1 * s;
      add(new THREE.IcosahedronGeometry(2.8 * s, 0).scale(0.9, 1.6, 0.9).translate(x + Math.cos(q) * r, y + H * (0.62 + j * 0.09), z + Math.sin(q) * r), j % 2 ? '#56693f' : '#4a5e38'); } };

  for (const P of PARKS) {
    const [X0, Z0, X1, Z1] = P.rect, [hx, hz] = P.H, ux = P.u[0], uz = P.u[1], a = Math.atan2(uz, ux);
    const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 28, 28).rotateX(-Math.PI / 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (X0 + X1) / 2, z = p.getZ(i) + (Z0 + Z1) / 2; p.setXYZ(i, x, hy(x, z) + 0.09, z); }
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: diamondTexture(P), color: '#cfd6c4', toneMapped: false, fog: true })));
    const at = (r, th) => atP(P, r, th), hgt = P.soft ? 1.8 : 3.0;
    // the outfield wall: Smith's an arc of dark green padding; Page's straight runs of pale-blue padding with lettering
    if (P.soft) { const n = Math.round(P.R * Math.PI / 2 / 3.5);
      for (let i = 0; i < n; i++) { const t0 = -Math.PI / 4 + i / n * Math.PI / 2, t1 = t0 + Math.PI / 2 / n, [xa, za] = at(P.R + 0.3, t0), [xb, zb] = at(P.R + 0.3, t1);
        const mx = (xa + xb) / 2, mz = (za + zb) / 2, y = hy(mx, mz), L = Math.hypot(xb - xa, zb - za), ang = Math.atan2(zb - za, xb - xa);
        box(mx, mz, L + 0.05, 0.3, y - 0.2, y + hgt, '#24452f', ang); box(mx, mz, L + 0.05, 0.34, y + hgt, y + hgt + 0.1, '#e8c33a', ang); } }
    else { const pad = padTexture(['LOYOLA MARYMOUNT', 'GO LIONS']);
      for (let i = 0; i + 1 < PAGE_WALL.length; i++) { const [xa, za] = PAGE_WALL[i], [xb, zb] = PAGE_WALL[i + 1], w = wall(xa, za, xb, zb, hgt, '#9fbcd0', hx, hz);
        box((xa + xb) / 2, (za + zb) / 2, w.L + 0.1, 0.4, w.y + hgt, w.y + hgt + 0.12, '#e8c33a', Math.atan2(zb - za, xb - xa));
        face(pad, w.L, hgt - 0.6, w.mx, w.y + 0.3 + (hgt - 0.6) / 2, w.mz, w.ry, w.L / 24); }
      // the side wall down the left-field line, along the Smith Field side, and a low one down the right-field line
      const sideL = [at(24, -Math.PI / 4 - 0.2), PAGE_WALL[0]], sideR = [at(36, Math.PI / 4 + 0.26), PAGE_WALL[PAGE_WALL.length - 1]];
      { const [[xa, za], [xb, zb]] = sideL, w = wall(xa, za, xb, zb, 2.4, '#9fbcd0', hx + ux * 50, hz + uz * 50); face(padTexture(['GO LIONS', 'LMU BASEBALL']), w.L, 1.9, w.mx, w.y + 1.2, w.mz, w.ry, w.L / 24); }
      { const [[xa, za], [xb, zb]] = sideR; wall(xa, za, xb, zb, 1.2, '#9fbcd0', hx + ux * 50, hz + uz * 50); }
      // the big blue wall in left-centre, standing just behind the outfield wall
      { const za = -190, zb = -150, xw = 1858.5, y = hy(xw, -170), H = 11.5;
        box(xw + 0.4, (za + zb) / 2, 0.6, zb - za, y - 0.3, y + H, '#2c4f9f');
        for (const z of [za + 2, (za + zb) / 2, zb - 2]) box(xw + 1.6, z, 0.4, 0.4, y, y + H - 0.5, '#555b60');
        face(lmuWallTexture(), zb - za, H * 0.98, xw, y + H * 0.49, (za + zb) / 2, -Math.PI / 2); }
    }
    for (const th of [-Math.PI / 4, Math.PI / 4]) { const [x, z] = at(P.R + 0.6, th), y = hy(x, z); box(x, z, 0.2, 0.2, y, y + (P.soft ? 7 : 14), '#e8c33a'); }
    // the netted backstop behind home: tall posts on an arc, a low wall, rails
    const rb = P.soft ? 9 : 14, nh = P.soft ? 6 : 10;
    for (let i = 0; i <= 8; i++) { const th = Math.PI * 0.6 + i / 8 * Math.PI * 0.8, [x, z] = at(rb, th), y = hy(x, z);
      box(x, z, 0.2, 0.2, y, y + nh, '#3a3f44');
      if (i < 8) { const [x2, z2] = at(rb, th + Math.PI * 0.1), mx = (x + x2) / 2, mz = (z + z2) / 2, L = Math.hypot(x2 - x, z2 - z), ang = Math.atan2(z2 - z, x2 - x);
        box(mx, mz, L, 0.3, y - 0.2, y + 1.0, P.soft ? '#2f5fa8' : '#9fbcd0', ang);
        for (let yy = 2; yy < nh; yy += 1) box(mx, mz, L, 0.05, y + yy, y + yy + 0.05, '#3a3f44', ang);
        for (let q = -L / 2 + 0.5; q < L / 2; q += 0.5) box(mx + Math.cos(ang) * q, mz + Math.sin(ang) * q, 0.02, 0.02, y + 1, y + nh, '#55606a'); } }
    // dugouts along each line: a sunken bench under a flat roof
    for (const s of [-1, 1]) { const th = s * Math.PI / 4, ox = Math.cos(a + th + s * Math.PI / 2) * 5, oz = Math.sin(a + th + s * Math.PI / 2) * 5;
      const [x, z] = at(P.soft ? 13 : 18, th), cx = x + ox, cz = z + oz, y = hy(cx, cz), ang = a + th, L = P.soft ? 10 : 14;
      box(cx, cz, L, 2.6, y - 0.6, y + 0.9, '#cfd0cc', ang); box(cx, cz, L, 2.2, y - 0.6, y - 0.3, '#5b5f63', ang);
      box(cx, cz, L + 0.6, 3.2, y + 2.3, y + 2.5, P.soft ? '#2f5fa8' : '#9fbcd0', ang); for (const d of [-L / 2, L / 2]) box(cx + Math.cos(ang) * d, cz + Math.sin(ang) * d, 0.2, 0.2, y + 0.9, y + 2.3, '#cfd0cc'); }
    // lights: Page's on tall poles with big round banks of lamps
    for (const [r, th] of P.soft ? [[20, -1.2], [20, 1.2], [62, -0.55], [62, 0.55]] : [[27, -1.3], [27, 1.3], [74, -1.0], [74, 1.0], [112, -0.55], [112, 0.55]]) {
      const [x, z] = at(r, th), y = hy(x, z), H = P.soft ? 18 : 30;
      add(new THREE.CylinderGeometry(0.22, 0.42, H, 8).translate(x, y + H / 2, z), '#a8b0b5');
      if (P.soft) { box(x, z, 3.4, 0.5, y + H - 1, y + H + 1.2, '#cfd3d6', a + th + Math.PI / 2); continue; }
      const fa = a + th + Math.PI;                                                                   // facing the field
      add(new THREE.CylinderGeometry(1.7, 1.0, 1.2, 10).rotateX(Math.PI / 2).rotateY(-fa + Math.PI / 2).translate(x + Math.cos(fa) * 0.6, y + H + 0.4, z + Math.sin(fa) * 0.6), '#aeb5ba');
      for (let i = 0; i < 7; i++) { const q = i / 7 * Math.PI * 2, rr = i ? 1.0 : 0, ox = -Math.sin(fa) * Math.cos(q) * rr, oz = Math.cos(fa) * Math.cos(q) * rr;
        add(new THREE.SphereGeometry(0.45, 8, 6).translate(x + Math.cos(fa) * 1.1 + ox, y + H + 0.4 + Math.sin(q) * rr, z + Math.sin(fa) * 1.1 + oz), '#fff4d6'); } }
    if (P.soft) { for (const s of [-1, 1]) { const [x, z] = at(16, s * Math.PI / 4 + s * 0.55), y = hy(x, z);         // small bleachers
        for (let i = 0; i < 4; i++) box(x, z, 8, 0.7, y, y + 0.35 * (i + 1), i % 2 ? '#c9c5bc' : '#bdb9b0', a + s * Math.PI / 4); } continue; }

    // --- Page's stands and buildings
    const yH = hy(hx, hz), dirL = a - Math.PI / 4, dirR = a + Math.PI / 4;
    // third-base side: a covered stand of maroon seats rising away from the field under a sloping shed roof
    { const ang = dirL, nx = Math.cos(ang - Math.PI / 2), nz = Math.sin(ang - Math.PI / 2), L = 22;
      const [bx, bz] = [hx + Math.cos(ang) * 17 + nx * 9, hz + Math.sin(ang) * 17 + nz * 9];
      for (let i = 0; i < 8; i++) { const cx = bx + nx * i * 0.85, cz = bz + nz * i * 0.85;
        box(cx, cz, L, 0.85, yH - 0.2, yH + 0.6 + i * 0.4, '#c9c5bc', ang); box(cx, cz, L - 0.4, 0.4, yH + 0.6 + i * 0.4, yH + 0.95 + i * 0.4, '#8a2236', ang); }
      const rx = bx + nx * 3.4, rz = bz + nz * 3.4;
      for (const d of [-L / 2, 0, L / 2]) { box(rx + Math.cos(ang) * d + nx * 3.6, rz + Math.sin(ang) * d + nz * 3.6, 0.3, 0.3, yH, yH + 7.2, '#e9e6df'); box(rx + Math.cos(ang) * d - nx * 3, rz + Math.sin(ang) * d - nz * 3, 0.2, 0.2, yH, yH + 5.6, '#e9e6df'); }
      const roof = new THREE.BoxGeometry(L + 1, 0.25, 9).rotateX(-0.18).translate(0, yH + 6.5, 0).rotateY(-ang).translate(rx, 0, rz); add(roof, '#ece9e2');
      box(bx + nx * 7.2, bz + nz * 7.2, L, 0.3, yH, yH + 6.8, '#e9e6df', ang); }
    // and the curved grandstand wrapping from it round behind the plate, under a white roof
    for (let i = 0; i < 9; i++) { const r = rb + 3 + i * 0.85;
      for (let j = 0; j < 9; j++) { const t0 = -Math.PI * 0.88 + j / 9 * Math.PI * 0.36, t1 = t0 + Math.PI * 0.36 / 9, [xa, za] = at(r, t0), [xb, zb] = at(r, t1);
        const mx = (xa + xb) / 2, mz = (za + zb) / 2, L = Math.hypot(xb - xa, zb - za) + 0.1, ang = Math.atan2(zb - za, xb - xa);
        box(mx, mz, L, 0.9, yH - 0.2, yH + 0.5 + i * 0.42, '#c9c5bc', ang); box(mx, mz, L - 0.2, 0.42, yH + 0.5 + i * 0.42, yH + 0.9 + i * 0.42, '#8a2236', ang);
        if (i === 8) { box(mx, mz, L, 0.3, yH + 4.2, yH + 7.6, '#e9e6df', ang); box(mx, mz, L + 0.1, 8.5, yH + 7.6, yH + 7.9, '#f1efea', ang); } } }
    for (let j = 0; j <= 3; j++) { const [x, z] = at(rb + 4, -Math.PI * 0.88 + j / 3 * Math.PI * 0.36); box(x, z, 0.25, 0.25, yH, yH + 7.6, '#e9e6df'); }
    // first-base side: the long LOYOLA MARYMOUNT stand, a light-blue face over seats, with a box on top
    { const ang = dirR, nx = Math.cos(ang + Math.PI / 2), nz = Math.sin(ang + Math.PI / 2), L = 30;
      const [bx, bz] = [hx + Math.cos(ang) * 26 + nx * 10, hz + Math.sin(ang) * 26 + nz * 10], y = hy(bx, bz);
      for (let i = 0; i < 6; i++) { const cx = bx + nx * (1 + i * 0.85), cz = bz + nz * (1 + i * 0.85);
        box(cx, cz, L, 0.85, y - 0.2, y + 1.4 + i * 0.38, '#c9c5bc', ang); box(cx, cz, L - 0.4, 0.4, y + 1.4 + i * 0.38, y + 1.75 + i * 0.38, '#2f5fa8', ang); }
      box(bx, bz, L, 0.5, y - 0.2, y + 1.4, '#9fbcd0', ang);
      box(bx + nx * 7, bz + nz * 7, L, 1.2, y - 0.2, y + 6, '#cfd9e0', ang);
      box(bx + nx * 3.6, bz + nz * 3.6, L + 0.6, 8, y + 6, y + 6.3, '#e8ecef', ang);
      for (const d of [-L / 2, -L / 6, L / 6, L / 2]) box(bx + Math.cos(ang) * d, bz + Math.sin(ang) * d, 0.25, 0.25, y + 1.4, y + 6, '#cfd9e0');
      face(signTexture('LOYOLA MARYMOUNT', '#9fbcd0', '#f7f6f2'), L * 0.9, 1.0, bx - nx * 0.27, y + 0.6, bz - nz * 0.27, Math.atan2(-nx, -nz));
      face(signTexture('LOYOLA MARYMOUNT', '#7fa3bd', '#f7f6f2'), L * 0.9, 0.9, bx + nx * 3.6 - nx * 4.02, y + 5.6, bz + nz * 3.6 - nz * 4.02, Math.atan2(-nx, -nz));
      box(bx + nx * 3.6, bz + nz * 3.6, L + 0.6, 0.1, y + 5.15, y + 6.05, '#7fa3bd', ang); }
    // behind the plate: white clubhouse blocks, a press box on the nearer one
    { const back = a + Math.PI;
      for (const [r, dth, w, d, h] of [[24, -0.55, 16, 8, 5.2], [24, 0.45, 13, 8, 4.2], [33, 0, 18, 9, 6.4]]) {
        const x = hx + Math.cos(back + dth) * r, z = hz + Math.sin(back + dth) * r, y = hy(x, z), ang = back + dth + Math.PI / 2;
        box(x, z, w, d, y - 0.3, y + h, '#f1efea', ang); box(x, z, w + 0.4, d + 0.4, y + h, y + h + 0.35, '#e2ded6', ang);
        box(x + Math.cos(back + dth + Math.PI) * (d / 2 + 0.02), z + Math.sin(back + dth + Math.PI) * (d / 2 + 0.02), w * 0.6, 0.06, y + 1.2, y + 3.3, '#9aa6ad', ang); }
      const x = hx + Math.cos(back) * 22, z = hz + Math.sin(back) * 22, y = hy(x, z), ang = back + Math.PI / 2;
      box(x, z, 9, 4, y + 5.2, y + 8, '#f1efea', ang); box(x + Math.cos(a) * 2.03, z + Math.sin(a) * 2.03, 8, 0.06, y + 6, y + 7.5, '#3c4d59', ang); box(x, z, 9.6, 4.6, y + 8, y + 8.3, '#e2ded6', ang); }
    // the Lion Cage: white walls with roll-up doors, a low blue roof with skylight strips, LIONS CAGE on its fascia
    { const x0 = 1731.8, x1 = 1757.9, z0 = -128.6, z1 = -97.0, y = hy((x0 + x1) / 2, (z0 + z1) / 2) , eh = 6.8, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      box(mx, mz, x1 - x0, z1 - z0, y - 0.6, y + eh, '#f1efea');
      for (const s of [-1, 1]) { const roof = new THREE.BoxGeometry((x1 - x0) / 2 + 0.9, 0.3, z1 - z0 + 1.2).translate(s * ((x1 - x0) / 4 + 0.1), 0, 0).rotateZ(-s * 0.16).translate(mx, y + eh + 1.05, mz); add(roof, '#4f7fd0');
        for (let i = 0; i < 5; i++) box(mx + s * ((x1 - x0) / 4), mz - 12 + i * 6, 3.2, 0.9, y + eh + 1.12, y + eh + 1.2 + 0.25, '#e8d78a'); }
      box(mx, z0 - 0.08, x1 - x0 + 1.2, 0.2, y + eh - 1.3, y + eh + 0.7, '#2f5fa8');
      face(signTexture('LIONS CAGE', '#2f5fa8', '#f4f2ee', 768, 96), 12, 1.4, mx + 5, y + eh - 0.3, z0 - 0.2, Math.PI);
      for (const xd of [x0 + 5, x0 + 11]) box(xd, z1 + 0.05, 3.6, 0.12, y, y + 3.8, '#dcdfe0');
      for (const zd of [-122, -114, -106]) box(x1 + 0.05, zd, 0.12, 3.6, y + 0.2, y + 3.8, '#dcdfe0'); }
    // the clay practice area: a low fence round it and a pitching screen
    { const [cx0, cz0, cx1, cz1] = CLAY, y = hy((cx0 + cx1) / 2, (cz0 + cz1) / 2);
      for (let z = cz0; z <= cz1; z += 3) box(cx0, z, 0.06, 0.06, y, y + 1.8, '#2b3035');
      box(cx0, (cz0 + cz1) / 2, 0.04, cz1 - cz0, y, y + 1.6, '#2f3a33');
      box(cx0 + 10, -150, 2.2, 0.08, y, y + 2, '#3a3f44'); }
    // tall eucalyptus screening the outfield from the houses: along the east property line and the south edge
    for (let z = -220; z < -92; z += 6.5) euc(1866 + ((z * 7) & 3) * 0.5, z, 1.25 + ((Math.abs(z) * 13) % 4) * 0.1);
    // along the south side, by W 80th St: big dense clumps of trees, and a run of pale grey screen panels behind the
    // right-field wall
    const clump = (x, z, s) => { const y = hy(x, z), H = 6 * s;
      add(new THREE.CylinderGeometry(0.35 * s, 0.55 * s, H, 6).translate(x, y + H / 2, z), '#8d7f6a');
      for (let j = 0; j < 7; j++) { const q = j * 0.9 + x * 0.37, r = (j ? 2.6 : 0) * s, yy = y + H + (j % 3) * 1.6 * s;
        add(new THREE.IcosahedronGeometry((j ? 3.2 : 4) * s, 1).scale(1, 0.85, 1).translate(x + Math.cos(q) * r, yy, z + Math.sin(q) * r * 0.7), ['#3f5432', '#4a6038', '#53693d'][j % 3]); } };
    for (let x = 1742; x < 1862; x += 9.5) { if (x > 1788 && x < 1800) continue; clump(x + ((x * 7) % 3), -93.5 - ((x * 3) % 4) * 0.6, 1.15 + ((x * 13) % 5) * 0.06); }
    for (let z = -228; z > -300; z -= 7) euc(1866.5 - ((z * 3) & 1), z, 1.1 + ((Math.abs(z) * 7) % 4) * 0.08);   // and on up past Smith Field
    // the short-game putting green with a sand bunker, between Smith Field and the tennis courts
    { const cx = 1853, cz = -286, y = hy(cx, cz);
      add(new THREE.CylinderGeometry(1, 1, 0.12, 20).scale(7, 1, 5).translate(cx, y + 0.06, cz), '#8fbf5a');
      add(new THREE.CylinderGeometry(1, 1, 0.14, 14).scale(2.2, 1, 1.6).translate(cx + 6.5, y + 0.07, cz + 3.5), '#e6d6a8');
      box(cx - 2, cz + 1, 0.05, 0.05, y, y + 1.8, '#f4f2ee'); box(cx - 1.75, cz + 1, 0.5, 0.02, y + 1.45, y + 1.8, '#c8243a'); }
    for (const x of [1796, 1803, 1809, 1846, 1852]) euc(x, -211.5 - (x % 3) * 0.6, 0.9 + (x % 4) * 0.06);   // the eucalyptus between Page and Smith
    for (let x = 1766; x < 1860; x += 13) { const L = 11.8, mx = x + L / 2, y = hy(mx, -99.5);
      box(mx, -99.5, L, 0.12, y - 0.2, y + 2.6, '#c8ccca'); for (const d of [0, L]) box(x + d, -99.5, 0.15, 0.15, y - 0.2, y + 2.8, '#7c8184'); }
  }
  g.add(k.mesh(material, 0));
  for (let [tex, w, h, x, y, z, ry, rep] of planes) {
    if (rep !== 1) { tex = tex.clone(); tex.repeat.set(rep, 1); tex.needsUpdate = true; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: true, color: '#e4e1da' }));
    m.position.set(x, y, z); m.rotation.y = ry; g.add(m); }
  return g;
}
