// sullivan.js: the back of campus along Loyola Blvd down to W 80th St (Street View, aerials, 2025).
// - The back gate: a guard booth with a dark hipped roof on the median, black steel gates across both carriageways
//   between white stucco walls, a light pole hung with LMU banners, and big shade trees and clipped hedges lining the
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

export function buildSullivan(heightAt, material) {
  const k = kit(), { box, add } = k, g = new THREE.Group(), hy = (x, z) => heightAt(x, z);
  const tree = (x, z, s) => { const y = hy(x, z);
    add(new THREE.CylinderGeometry(0.3 * s, 0.45 * s, 3.4 * s, 7).translate(x, y + 1.7 * s, z), '#6b5a46');
    for (let j = 0; j < 4; j++) { const q = j * 1.7 + x * 0.3;
      add(new THREE.IcosahedronGeometry(2.6 * s, 0).scale(1.15, 0.7, 1.15).translate(x + Math.cos(q) * 1.6 * s, y + (4.6 + (j % 2) * 0.9) * s, z + Math.sin(q) * 1.6 * s), j % 2 ? '#4f6e36' : '#5b7b3e'); } };
  const hedge = (x0, z0, x1, z1, hgt, w) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0);
    for (let t = 0; t < L; t += 4) { const x = x0 + (x1 - x0) * (t + 2) / L, z = z0 + (z1 - z0) * (t + 2) / L; box(x, z, Math.min(4, L - t) + 0.05, w, hy(x, z) - 0.2, hy(x, z) + hgt, '#4a6a35', a); } };

  // --- the back gate at W 80th St
  { const zb = -100, xm = 1595.1, y = hy(xm, zb);
    box(xm, zb - 4, 3.4, 16, y - 0.2, y + 0.18, '#d6d0c4');                                           // the median's curbed island
    box(xm, zb, 2.6, 2.6, y + 0.18, y + 0.5, '#d8d2c6'); box(xm, zb, 2.4, 2.4, y + 0.5, y + 2.9, '#f1eee8');   // the booth
    for (const [dx, dz, w, d] of [[1.22, 0, 0.06, 1.8], [-1.22, 0, 0.06, 1.8], [0, 1.22, 1.8, 0.06], [0, -1.22, 1.8, 0.06]]) box(xm + dx, zb + dz, w || 0.06, d || 0.06, y + 1.4, y + 2.5, '#3c4d59');
    add(new THREE.ConeGeometry(2.3, 1.2, 4).rotateY(Math.PI / 4).translate(xm, y + 3.5, zb), '#3a3f44'); box(xm, zb, 2.8, 2.8, y + 2.9, y + 3.0, '#e8e4dc');
    // a light pole with two LMU banners
    const lp = [xm, zb + 9], ly = hy(...lp);
    add(new THREE.CylinderGeometry(0.1, 0.14, 9, 8).translate(lp[0], ly + 4.5, lp[1]), '#5f6368'); box(lp[0] + 0.8, lp[1], 1.8, 0.25, ly + 8.8, ly + 9.05, '#5f6368');
    const gates = [];
    // black slatted gates across each carriageway, white stucco walls and pillars at their ends, black fence beyond
    for (const [xa, xb] of [[1584.6, 1592.2], [1598.2, 1606.4]]) { const zg = -88, yg = hy((xa + xb) / 2, zg);
      for (let x = xa + 0.2; x < xb; x += 0.22) box(x, zg, 0.05, 0.05, yg + 0.1, yg + 2.1, '#1d2023');
      for (const yy of [0.15, 1.1, 2.05]) box((xa + xb) / 2, zg, xb - xa, 0.08, yg + yy, yg + yy + 0.08, '#1d2023');
      for (const x of [xa, xb]) box(x, zg, 0.5, 0.5, yg - 0.1, yg + 2.5, '#1d2023'); }
    for (const [x0, x1] of [[1576, 1584.3], [1606.7, 1616]]) { const yw = hy((x0 + x1) / 2, -88);
      box((x0 + x1) / 2, -88, x1 - x0, 0.5, yw - 0.2, yw + 1.9, '#efebe3'); box((x0 + x1) / 2, -88, x1 - x0 + 0.2, 0.6, yw + 1.9, yw + 2.05, '#d8d2c6'); }
    for (const [x0, x1] of [[1560, 1576], [1616, 1640]]) for (let x = x0; x <= x1; x += 2.2) { const yf = hy(x, -86);
      box(x, -86, 0.06, 0.06, yf, yf + 2.1, '#1d2023'); if (x + 2.2 <= x1) box(x + 1.1, -86, 2.2, 0.05, yf + 1.95, yf + 2.02, '#1d2023'); }
    g.userData.banners = [[lp[0] + 0.25, ly + 6.2, lp[1] - 0.5, 0], [lp[0] + 0.25, ly + 6.2, lp[1] + 0.5, 1]];
    // traffic cones by the booth
    for (const dz of [-3.5, -5, -6.5]) add(new THREE.ConeGeometry(0.18, 0.6, 8).translate(1592.4, hy(1592.4, zb + dz) + 0.3, zb + dz), '#e86a2c'); }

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

  // --- the campus edge by the ballparks: the black picket fence from the back gate carries on east along W 80th St to
  // the corner, with a pedestrian gate where the walk from the fields comes down; then a tall dark fence with windscreen
  // runs north along the property line, between the ballparks and the back yards of the houses on the east side, with a
  // hedge and a row of trees on the campus side to screen them.
  { const zs = -86, xe = 1872.5, gap = [1726.5, 1731.5];
    const picket = (x0, x1) => { for (let x = x0; x <= x1 + 0.01; x += 2.2) { const yf = hy(x, zs);
      box(x, zs, 0.06, 0.06, yf - 0.1, yf + 2.1, '#1d2023');
      if (x + 2.2 <= x1 + 0.01) { const mx = x + 1.1, my = hy(mx, zs);
        for (const yy of [0.12, 1.95]) box(mx, zs, 2.2, 0.05, my + yy, my + yy + 0.07, '#1d2023');
        for (let q = -0.96; q < 1.05; q += 0.16) box(mx + q, zs, 0.025, 0.025, my + 0.12, my + 2.02, '#1d2023'); } } };
    picket(1640, gap[0]); picket(gap[1], xe - 0.5);
    for (const x of gap) { const y = hy(x, zs); box(x, zs, 0.3, 0.3, y - 0.1, y + 2.3, '#1d2023'); }   // the gate posts, gate left open
    { const y = hy(gap[0], zs); box(gap[0] + 0.1, zs - 1.1, 0.05, 2.2, y + 0.1, y + 1.95, '#1d2023'); }
    // the east line: posts every 3 m, top, middle and bottom rails, a dark green screen up to 2.6 m
    const z0 = zs, z1 = -462, L = z0 - z1;
    for (let z = z0; z >= z1 - 0.01; z -= 3) { const y = hy(xe, z); box(xe, z, 0.09, 0.09, y - 0.1, y + 3.4, '#1d2023'); }
    for (let z = z0; z > z1; z -= 12) { const zb = Math.max(z1, z - 12), mz = (z + zb) / 2, y = hy(xe, mz), l = z - zb;
      for (const yy of [0.05, 1.7, 3.3]) box(xe, mz, 0.06, l, y + yy, y + yy + 0.07, '#1d2023');
      box(xe, mz, 0.03, l, y, y + 2.6, '#25332c'); box(xe, mz, 0.02, l, y + 2.6, y + 3.35, '#3d4a44'); }
    { const y = hy(xe, z0); box(xe, z0, 0.32, 0.32, y - 0.1, y + 3.5, '#1d2023'); }                 // corner post
    hedge(xe - 1.4, z0 - 2, xe - 1.4, z1, 2.6, 1.6);
    for (let z = z0 - 8; z > z1; z -= 14) tree(xe - 4.2, z, 0.9 + ((Math.abs(z) * 13) % 5) * 0.05);
    hedge(1745, zs - 1.2, xe - 2.2, zs - 1.2, 1.2, 1.0); }

  g.add(k.mesh(material, 0));
  for (const [x, y, z, i] of g.userData.banners) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), new THREE.MeshBasicMaterial({ map: bannerTexture(i), side: THREE.DoubleSide, toneMapped: false, color: '#e6d6c8' }));
    m.rotation.y = Math.PI / 2; m.position.set(x, y, z); g.add(m); }
  g.add(buildBallparks(heightAt, material));
  return g;
}

// --- the ballparks east of Sullivan Field (aerials, 2025): Page Stadium (baseball), home plate in the north-west corner
// with the grandstand and press box behind it, outfield to the south-east; Smith Field (softball) to the north, home in
// its south-west corner. Each gets a painted diamond (grass infield, dirt arc and base paths, mound, warning track,
// foul lines), an outfield wall, a netted backstop, dugouts, lights; Page also a scoreboard.
const PARKS = [
  { rect: [1745, -216, 1858, -104], H: [1752, -210], u: [Math.SQRT1_2, Math.SQRT1_2], base: 27.43, inf: 29, mound: 18.44, R: 104, soft: false },
  { rect: [1773, -297, 1842, -228], H: [1776.5, -232], u: [Math.SQRT1_2, -Math.SQRT1_2], base: 18.29, inf: 19, mound: 13.1, R: 61, soft: true },
];
function diamondTexture(P) {
  const [X0, Z0, X1, Z1] = P.rect, ppm = 6, c = document.createElement('canvas');
  c.width = Math.ceil((X1 - X0) * ppm); c.height = Math.ceil((Z1 - Z0) * ppm); const g = c.getContext('2d');
  g.scale(ppm, ppm); g.translate(-X0, -Z0);
  g.fillStyle = '#4f8a3c'; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
  const [hx, hz] = P.H, a = Math.atan2(P.u[1], P.u[0]), dirt = '#b9825a';
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';   // mowing rings
    g.beginPath(); g.arc(hx, hz, P.R * (i + 1) / 16, a - Math.PI / 4, a + Math.PI / 4); g.arc(hx, hz, P.R * i / 16, a + Math.PI / 4, a - Math.PI / 4, true); g.fill(); }
  g.fillStyle = dirt; g.beginPath(); g.arc(hx, hz, P.R, a - Math.PI / 4 - 0.02, a + Math.PI / 4 + 0.02); g.arc(hx, hz, P.R - 4.5, a + Math.PI / 4 + 0.02, a - Math.PI / 4 - 0.02, true); g.fill();   // warning track
  g.beginPath(); g.moveTo(hx, hz); g.arc(hx, hz, P.inf + 0.5, a - Math.PI / 4 - 0.06, a + Math.PI / 4 + 0.06); g.closePath(); g.fill();   // infield dirt
  g.save(); g.translate(hx, hz); g.rotate(a - Math.PI / 4);
  if (!P.soft) { g.fillStyle = '#5a9442'; g.fillRect(1.8, 1.8, P.base - 3.6, P.base - 3.6); }    // the grass infield
  g.fillStyle = dirt; g.beginPath(); g.arc(0, 0, 4, 0, Math.PI * 2); g.fill();
  const mx = P.mound * Math.SQRT1_2; g.beginPath(); g.arc(mx, mx, P.soft ? 2.4 : 2.75, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f4f2ec'; for (const [bx, bz] of [[P.base, 0], [P.base, P.base], [0, P.base]]) g.fillRect(bx - 0.25, bz - 0.25, 0.5, 0.5);
  g.fillRect(mx - 0.3, mx - 0.08, 0.6, 0.16);
  g.strokeStyle = '#f7f5ef'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(0, 0); g.lineTo(P.R, 0); g.moveTo(0, 0); g.lineTo(0, P.R); g.stroke();
  g.strokeRect(-1.2, -0.9, 0.9, 1.8); g.strokeRect(0.3, -0.9, 0.9, 1.8);
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function scoreTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const x = c.getContext('2d');
  x.fillStyle = '#16202b'; x.fillRect(0, 0, 512, 192); x.fillStyle = '#2f5fa8'; x.fillRect(0, 0, 512, 44);
  x.fillStyle = '#fff'; x.font = 'bold 30px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.fillText('PAGE STADIUM', 256, 32);
  x.font = 'bold 22px monospace'; x.textAlign = 'left'; x.fillStyle = '#ffd35a';
  x.fillText('GUEST  0 0 0 0 0 0 0 0 0', 24, 96); x.fillText('LIONS  0 0 0 0 0 0 0 0 0', 24, 140);
  x.fillStyle = '#9ad'; x.fillText('B 0  S 0  O 0', 300, 176);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildBallparks(heightAt, material) {
  const k = kit(), { box, add } = k, g = new THREE.Group(), hy = (x, z) => heightAt(x, z);
  for (const P of PARKS) {
    const [X0, Z0, X1, Z1] = P.rect, [hx, hz] = P.H, ux = P.u[0], uz = P.u[1], a = Math.atan2(uz, ux);
    const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 24, 24).rotateX(-Math.PI / 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (X0 + X1) / 2, z = p.getZ(i) + (Z0 + Z1) / 2; p.setXYZ(i, x, hy(x, z) + 0.09, z); }
    g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: diamondTexture(P), color: '#cfd6c4', toneMapped: false, fog: true })));
    const at = (r, th) => [hx + Math.cos(a + th) * r, hz + Math.sin(a + th) * r];
    // the outfield wall, padded dark green with a yellow top line, and foul poles
    const n = Math.round(P.R * Math.PI / 2 / 3.5);
    for (let i = 0; i < n; i++) { const t0 = -Math.PI / 4 + i / n * Math.PI / 2, t1 = t0 + Math.PI / 2 / n, [xa, za] = at(P.R + 0.3, t0), [xb, zb] = at(P.R + 0.3, t1);
      const mx = (xa + xb) / 2, mz = (za + zb) / 2, y = hy(mx, mz), L = Math.hypot(xb - xa, zb - za), ang = Math.atan2(zb - za, xb - xa), hgt = P.soft ? 1.8 : 2.8;
      box(mx, mz, L + 0.05, 0.3, y - 0.2, y + hgt, '#24452f', ang); box(mx, mz, L + 0.05, 0.34, y + hgt, y + hgt + 0.1, '#e8c33a', ang); }
    for (const th of [-Math.PI / 4, Math.PI / 4]) { const [x, z] = at(P.R + 0.6, th), y = hy(x, z); box(x, z, 0.2, 0.2, y, y + (P.soft ? 7 : 12), '#e8c33a'); }
    // the netted backstop behind home: tall posts on an arc, a low wall, rails
    const rb = P.soft ? 9 : 14;
    for (let i = 0; i <= 8; i++) { const th = Math.PI * 0.6 + i / 8 * Math.PI * 0.8, [x, z] = at(rb, th), y = hy(x, z);
      box(x, z, 0.2, 0.2, y, y + (P.soft ? 6 : 9), '#3a3f44');
      if (i < 8) { const [x2, z2] = at(rb, th + Math.PI * 0.1), mx = (x + x2) / 2, mz = (z + z2) / 2, L = Math.hypot(x2 - x, z2 - z), ang = Math.atan2(z2 - z, x2 - x);
        box(mx, mz, L, 0.3, y - 0.2, y + 1.0, '#2f5fa8', ang);
        for (const yy of [2, 3, 4, 5, 6, 7, 8, 8.9]) if (yy < (P.soft ? 6 : 9)) box(mx, mz, L, 0.05, y + yy, y + yy + 0.05, '#3a3f44', ang);
        for (let q = -L / 2 + 0.5; q < L / 2; q += 0.5) box(mx + Math.cos(ang) * q, mz + Math.sin(ang) * q, 0.02, 0.02, y + 1, y + (P.soft ? 6 : 9), '#55606a'); } }
    // dugouts along each line: a sunken bench under a flat blue roof
    for (const s of [-1, 1]) { const th = s * Math.PI / 4, ox = Math.cos(a + th + s * Math.PI / 2) * 5, oz = Math.sin(a + th + s * Math.PI / 2) * 5;
      const [x, z] = at(P.soft ? 13 : 18, th), cx = x + ox, cz = z + oz, y = hy(cx, cz), ang = a + th, L = P.soft ? 10 : 14;
      box(cx, cz, L, 2.6, y - 0.6, y + 0.9, '#cfd0cc', ang); box(cx, cz, L, 2.2, y - 0.6, y - 0.3, '#5b5f63', ang);
      box(cx, cz, L + 0.6, 3.2, y + 2.3, y + 2.5, '#2f5fa8', ang); for (const d of [-L / 2, L / 2]) box(cx + Math.cos(ang) * d, cz + Math.sin(ang) * d, 0.2, 0.2, y + 0.9, y + 2.3, '#cfd0cc'); }
    // lights
    for (const [r, th] of P.soft ? [[20, -1.2], [20, 1.2], [62, -0.55], [62, 0.55]] : [[24, -1.15], [24, 1.15], [70, -0.95], [70, 0.95], [112, -0.3], [112, 0.3]]) {
      const [x, z] = at(r, th), y = hy(x, z), H = P.soft ? 18 : 26;
      add(new THREE.CylinderGeometry(0.22, 0.38, H, 8).translate(x, y + H / 2, z), '#9aa0a5');
      box(x, z, 3.4, 0.5, y + H - 1, y + H + 1.2, '#cfd3d6', a + th + Math.PI / 2); }
    if (P.soft) { for (const s of [-1, 1]) { const [x, z] = at(16, s * Math.PI / 4 + s * 0.55), y = hy(x, z);         // small bleachers
        for (let i = 0; i < 4; i++) box(x, z, 8, 0.7, y, y + 0.35 * (i + 1), i % 2 ? '#c9c5bc' : '#bdb9b0', a + s * Math.PI / 4); } continue; }
    // Page: grandstand rising behind the backstop, a roof on columns and the press box
    for (let i = 0; i < 10; i++) { const r = rb + 2 + i * 0.9;
      for (let j = 0; j < 12; j++) { const t0 = Math.PI * 0.62 + j / 12 * Math.PI * 0.76, t1 = t0 + Math.PI * 0.76 / 12, [xa, za] = at(r, t0), [xb, zb] = at(r, t1);
        const mx = (xa + xb) / 2, mz = (za + zb) / 2, y = hy(hx, hz), L = Math.hypot(xb - xa, zb - za) + 0.1, ang = Math.atan2(zb - za, xb - xa);
        box(mx, mz, L, 0.9, y - 0.2, y + 0.5 + i * 0.42, i % 2 ? '#c9c5bc' : '#bdb9b0', ang);
        box(mx, mz, L - 0.2, 0.42, y + 0.5 + i * 0.42, y + 0.9 + i * 0.42, '#2f5fa8', ang);
        if (i === 9) { box(mx, mz, L, 0.3, y + 4.6, y + 8.5, '#e9e6df', ang); box(mx, mz, L + 0.1, 9.5, y + 8.5, y + 8.8, '#f4f2ee', ang); } } }
    { const [x, z] = at(rb + 13, Math.PI), y = hy(hx, hz); box(x, z, 10, 4, y + 8.8, y + 11.8, '#e9e6df', a + Math.PI / 2); box(x, z, 9.6, 4.05, y + 9.6, y + 11.2, '#3c4d59', a + Math.PI / 2); }
    { const [x, z] = at(P.R + 9, 0.15), y = hy(x, z);                                                      // scoreboard
      for (const d of [-3.5, 3.5]) box(x + Math.cos(a + Math.PI / 2) * d, z + Math.sin(a + Math.PI / 2) * d, 0.4, 0.4, y, y + 7, '#4a4f55');
      box(x, z, 10.4, 0.5, y + 6.5, y + 11, '#1b222b', a + Math.PI / 2);
      g.userData.score = [x - ux * 0.27, y + 8.75, z - uz * 0.27, a]; }
  }
  g.add(k.mesh(material, 0));
  if (g.userData.score) { const [x, y, z, a] = g.userData.score, m = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.2), new THREE.MeshBasicMaterial({ map: scoreTexture(), toneMapped: false, fog: true }));
    m.position.set(x, y, z); m.rotation.y = -a - Math.PI / 2; g.add(m); }
  return g;
}
