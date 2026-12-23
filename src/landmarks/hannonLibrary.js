// William H. Hannon Library (2009): the bluff-edge library, a glazed drum rising out of a rectangular wing, with
// floor-to-ceiling glass behind cream sun fins, cream floor bands, a deep overhanging roof plate and a central
// skylight. Built straight from its OSM footprint (w420670217) so the curve and the wing are where the map has them.
//
// It can be walked into through the glass doors at the foot of the drum on its east side, where the palm walk ends
// (as in LMU's aerial photos, under a canopy at the top of the terraced lawn). Inside, three floors wrap a round, open
// rotunda under the skylight:
//   Level 1  the lobby: security gates, the curved service desk, the Grundhofer Resource Court (new books and armchairs
//            round a rug under the rotunda), computer tables to the west and the café in the north-east wing
//   Level 2  the Rose Hills Reading Room (fireplace lounge and the Popular Reading shelves), the stacks, study rooms
//   Level 3  Fitzpatrick Court by the stair landing, more stacks, carrels along the glass, study rooms
// A switchback stair and the lifts are in the wing. userData (walls, floors, slabs, ceiling) tells player.js which
// parts are solid and where to stand; see sacredHeartChapel.js and drollinger.js for the same pattern.
import * as THREE from 'three';
import { kit, offset } from './kit.js';

const C = { stone: '#d9c8a8', cream: '#efe3cc', fin: '#f4ead8', glass: '#4a6478', roof: '#e6dac3', sky: '#6f8aa3',
  floor: '#d9cfbd', carpet: '#6f6c78', carpet2: '#7d5d50', rug: '#8a3b45', ceil: '#efe9de', wood: '#a47a52', shelf: '#6f5238',
  white: '#f2efe8', steel: '#8d9399', dark: '#2c2c2e', seat: '#3f5a74', seat2: '#9e3b3b', seat3: '#c9a25a', light: '#fff6d8',
  books: ['#7a2e2e', '#2f4e7a', '#3d6b4a', '#b08a3e', '#5b3f6e', '#a9542f'] };

const pip = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

function textPlane(lines, w, h, bg, fg, font = 'Helvetica, Arial, sans-serif') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, size], i) => { g.font = `600 ${size}px ${font}`; const mw = g.measureText(t).width; if (mw > c.width * 0.92) g.font = `600 ${Math.floor(size * c.width * 0.92 / mw)}px ${font}`; g.fillText(t, c.width / 2, c.height * (i + 1) / (lines.length + 1)); }); // shrunk to fit
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: true }));
  m.add(new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: bg, toneMapped: false, fog: true, side: THREE.BackSide }))); // a plain back, not mirrored text
  return m;
}

export default function hannonLibrary({ building, material, heightAt }) {
  const k = kit(), { prism, box, add } = k, ring = building.rings[0], base = building.base;
  const [bx0, bz0, , bz1] = building.box, CX = bx0 + 29, CZ = (bz0 + bz1) / 2 + 2;   // the drum's centre, under the skylight
  const pt = (r, t) => [CX + r * Math.cos(t), CZ + r * Math.sin(t)];
  const GL = offset(ring, -0.7);                                                       // the glass line
  // floor levels: level 1 just above the highest ground inside, then 4 m a floor; the roof plate above level 3
  let top = -1e9; for (let x = bx0; x < building.box[2]; x += 2) for (let z = bz0; z < bz1; z += 2) if (pip(GL, x, z)) top = Math.max(top, heightAt(x, z));
  const F1 = top + 0.12, FL = 4.0, F2 = F1 + FL, F3 = F1 + 2 * FL, RF = F1 + 3 * FL + 0.2;
  const walls = [], floors = [], extras = [];
  const solid = (r, b0, b1) => walls.push({ ring: r, base: b0, top: b1 });
  const sbox = (x0, z0, x1, z1, b0, b1) => solid(rect(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)), b0, b1);
  const slab = (outer, holes, y0, y1, col) => {
    const sh = new THREE.Shape(outer.map(([x, z]) => new THREE.Vector2(x, -z)));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
    add(new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0), col);
  };
  const glassPos = [], wallPos = [];
  // the curtain wall's panes are wound so their front faces outward: tinted and mirror-dark from outside, clear from inside
  const wpane = (p, q, y0, y1) => { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, nx = -(q[1] - p[1]), nz = q[0] - p[0], l = Math.hypot(nx, nz) || 1;
    if (pip(ring, mx + nx / l * 1.5, mz + nz / l * 1.5)) [p, q] = [q, p];
    wallPos.push(p[0], y0, p[1], q[0], y0, q[1], q[0], y1, q[1], p[0], y0, p[1], q[0], y1, q[1], p[0], y1, p[1]); };
  const pane = (p, q, y0, y1) => glassPos.push(p[0], y0, p[1], q[0], y0, q[1], q[0], y1, q[1], p[0], y0, p[1], q[0], y1, q[1], p[0], y1, p[1]);

  // ---- the shell -------------------------------------------------------------------------------------------------
  prism(offset(ring, 0.4), base - 1.5, F1, C.stone);                                   // plinth
  slab(GL, [], F1 - 0.05, F1, C.floor);                                                // level 1 stone floor
  for (const y of [F2, F3]) slab(offset(ring, 0.15), [offset(ring, -0.6)], y - 0.5, y + 0.05, C.cream); // floor bands
  // the curtain wall: glass from floor to roof on every edge, with a door gap in the south vestibule
  const O = offset(ring, -0.45), I = offset(ring, -1.05), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // the doors: on the drum edge facing east-south-east down the palm walk, DT along it, DW either side of the centre
  const mid = i => { const p = ring[i], q = ring[(i + 1) % ring.length]; return Math.hypot((p[0] + q[0]) / 2 - 1386.8, (p[1] + q[1]) / 2 + 595.1); };
  let DE = 0; ring.forEach((p, i) => { if (mid(i) < mid(DE)) DE = i; });
  const DA = GL[DE], DB = GL[(DE + 1) % ring.length], DL = Math.hypot(DB[0] - DA[0], DB[1] - DA[1]), DW = 1.9;
  const U = [(DB[0] - DA[0]) / DL, (DB[1] - DA[1]) / DL], DANG = Math.atan2(U[1], U[0]);                     // along the edge
  const DT = DA[1] > DB[1] ? 0.42 : 0.58;                                                                    // a little north of its middle, towards the palm walk
  const N0 = [-U[1], U[0]], m = lerp(DA, DB, 0.5), N = pip(ring, m[0] + N0[0] * 3, m[1] + N0[1] * 3) ? [-N0[0], -N0[1]] : N0; // out of it
  const DOOR = lerp(DA, DB, DT), at = (s, n) => [DOOR[0] + U[0] * s + N[0] * n, DOOR[1] + U[1] * s + N[1] * n];
  const rbox = (s0, s1, n0, n1) => [at(s0, n0), at(s1, n0), at(s1, n1), at(s0, n1)];   // a rectangle square to the doors
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, a = GL[i], b = GL[j];
    if (i === DE) { // split this edge round the doors
      const ta = DT - DW / DL, tb = DT + DW / DL;
      for (const [s0, s1] of [[0, ta], [tb, 1]]) { wpane(lerp(a, b, s0), lerp(a, b, s1), F1, RF); solid([lerp(O[i], O[j], s0), lerp(O[i], O[j], s1), lerp(I[i], I[j], s1), lerp(I[i], I[j], s0)], F1 - 2, RF + 1); }
      wpane(lerp(a, b, ta), lerp(a, b, tb), F1 + 2.9, RF);                               // glass over the doors
      box(...DOOR, DW * 2 + 0.3, 0.25, F1 + 2.75, F1 + 2.95, C.steel, DANG);            // door head
      for (const d of [-DW, 0, DW]) box(...at(d, 0), 0.14, 0.25, F1, F1 + 2.9, C.steel, DANG);
      for (const d of [-DW - 0.9, DW + 0.9]) pane(at(d - 0.8, -0.05), at(d + 0.8, -0.05), F1, F1 + 2.75); // doors slid open
      box(...at(0, 2.6), 8, 5.4, F1 + 3.6, F1 + 3.9, C.cream, DANG);                    // canopy, on two slim posts
      for (const d of [-3.6, 3.6]) box(...at(d, 4.9), 0.18, 0.18, F1 - 1, F1 + 3.6, C.steel, DANG);
      // two broad steps down to the walk (the ground falls away to the east)
      box(...at(0, 0.7), 7, 1.4, base - 1, F1, C.stone, DANG); floors.push({ ring: rbox(-3.5, 3.5, 0, 1.4), y: F1 });
      box(...at(0, 2.1), 7.6, 1.4, base - 1, F1 - 0.42, C.stone, DANG); floors.push({ ring: rbox(-3.8, 3.8, 1.4, 2.8), y: F1 - 0.42 });
      continue;
    }
    wpane(a, b, F1, RF);
    solid([O[i], O[j], I[j], I[i]], F1 - 2, RF + 1);
  }
  // vertical fins every ~2.6 m along every edge, standing out from the glass
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], Ln = Math.hypot(dx, dz);
    if (Ln < 1.2) continue;
    const n = Math.max(1, Math.round(Ln / 2.6)), ang = Math.atan2(dz, dx), ox = dz / Ln, oz = -dx / Ln;
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = a[0] + dx * t - ox * 0.25, z = a[1] + dz * t - oz * 0.25;
      if (i === DE && Math.abs(t - DT) * Ln < DW + 0.5) continue;                       // keep the doors clear
      box(x, z, 0.35, 0.7, F1, RF, C.fin, ang);
    }
  }
  // the roof plate with the skylight opening, the ceiling under it, and the glazed lantern
  const SK = 7.8, sq = (h) => rect(CX - h, CZ - h, CX + h, CZ + h);
  slab(offset(ring, 1.6), [sq(SK)], RF, RF + 0.9, C.roof);
  slab(offset(ring, -0.6), [sq(SK)], RF - 0.05, RF, C.ceil);
  for (const [w, y0, y1] of [[17, RF + 0.9, RF + 1.5], [16.4, RF + 3.1, RF + 3.5]]) slab(sq(w / 2), [sq(w === 17 ? SK : 5.5)], y0, y1, C.cream);
  for (const [h, y0, y1] of [[SK, RF + 1.5, RF + 3.1], [5.5, RF + 3.5, RF + 4.3]]) {
    const c = sq(h); for (let i = 0; i < 4; i++) { pane(c[i], c[(i + 1) % 4], y0, y1); box(c[i][0], c[i][1], 0.3, 0.3, y0, y1, C.cream); }
    for (let s = -h; s <= h + 0.01; s += h / 3) { box(CX + s, CZ, 0.15, 2 * h, y1 - 0.15, y1, C.cream); }
  }
  { const c = sq(5.5); glassPos.push(c[0][0], RF + 4.3, c[0][1], c[1][0], RF + 4.3, c[1][1], c[2][0], RF + 4.3, c[2][1], c[0][0], RF + 4.3, c[0][1], c[2][0], RF + 4.3, c[2][1], c[3][0], RF + 4.3, c[3][1]); }

  // ---- the rotunda, the upper floors and the stair -----------------------------------------------------------------
  const RR = 8.5, NR = 32, ROT = Array.from({ length: NR }, (_, i) => pt(RR, i / NR * Math.PI * 2));
  const SA = { x0: 1371, x1: 1385, z0: -624.4, z1: -622.0 }, SB = { x0: 1371, x1: 1385, z0: -627.0, z1: -624.6 };
  const holeA = rect(SA.x0, SA.z0, SA.x1, SA.z1), holeAB = rect(SA.x0, SB.z0, SA.x1, SA.z1);
  for (const [y, hole, col] of [[F2, holeA, C.carpet], [F3, holeAB, C.carpet2]]) {
    slab(GL, [ROT, hole], y - 0.45, y - 0.03, C.ceil); slab(GL, [ROT, hole], y - 0.03, y, col);
    floors.push({ ring: GL, holes: [ROT, hole], y });
    // the balcony round the rotunda: white fascia, glass, a steel handrail
    for (let i = 0; i < NR; i++) {
      const t0 = i / NR * Math.PI * 2, t1 = (i + 1) / NR * Math.PI * 2, tm = (t0 + t1) / 2, [mx, mz] = pt(RR + 0.1, tm), L = 2 * RR * Math.sin(Math.PI / NR) + 0.06;
      box(mx, mz, L, 0.22, y - 0.6, y + 0.12, C.white, tm + Math.PI / 2);
      box(mx, mz, L, 0.08, y + 1.05, y + 1.12, C.steel, tm + Math.PI / 2);
      pane(pt(RR + 0.1, t0), pt(RR + 0.1, t1), y + 0.12, y + 1.05);
      solid([pt(RR - 0.05, t0), pt(RR - 0.05, t1), pt(RR + 0.25, t1), pt(RR + 0.25, t0)], y - 0.2, y + 1.2);
    }
  }
  floors.push({ ring: GL, y: F1 });
  // eight slim columns round the rotunda, through every floor
  for (let i = 0; i < 8; i++) { const [x, z] = pt(RR + 0.9, (i + 0.5) / 8 * Math.PI * 2); add(new THREE.CylinderGeometry(0.32, 0.32, RF - F1, 14).translate(x, (F1 + RF) / 2, z), C.white); sbox(x - 0.35, z - 0.35, x + 0.35, z + 0.35, F1 - 2, RF); }
  // the switchback stair: run A from level 1 up to the landing on level 2, run B from there up to level 3
  { const n = 22, step = (S, y0, up) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = up ? S.x0 + (S.x1 - S.x0) * t : S.x1 - (S.x1 - S.x0) * t, y = y0 + FL * (i + 1) / n;
        box(x, (S.z0 + S.z1) / 2, (S.x1 - S.x0) / n + 0.02, S.z1 - S.z0, y - 0.12, y, '#e4ddcf'); }
      box((S.x0 + S.x1) / 2, (S.z0 + S.z1) / 2, S.x1 - S.x0, S.z1 - S.z0 - 0.2, y0 - 0.2, y0 + 0.1, C.steel);
      floors.push({ ring: rect(S.x0, S.z0, S.x1, S.z1), y: y0, y1: y0 + FL, from: [up ? S.x0 : S.x1, (S.z0 + S.z1) / 2], dir: [up ? 1 : -1, 0], len: S.x1 - S.x0 }); };
    step(SA, F1, true); step(SB, F2, false);
    const beam = (xa, ya, xb, yb, z, t, h, col) => { const L = Math.hypot(xb - xa, yb - ya); add(new THREE.BoxGeometry(L, h, t).rotateZ(Math.atan2(yb - ya, xb - xa)).translate((xa + xb) / 2, (ya + yb) / 2, z), col); };
    for (const [S, y0, up] of [[SA, F1, true], [SB, F2, false]]) for (const z of [S.z0, S.z1]) {   // sloped stringers, glass sides, handrails
      const xa = up ? S.x0 : S.x1, xb = up ? S.x1 : S.x0;
      beam(xa, y0 - 0.25, xb, y0 + FL - 0.25, z, 0.12, 0.5, '#7d8489'); beam(xa, y0 + 1.0, xb, y0 + FL + 1.0, z, 0.08, 0.07, C.steel);
      for (let i = 0; i < 7; i++) { const t0 = i / 7, t1 = (i + 1) / 7, p0 = [xa + (xb - xa) * t0, z], p1 = [xa + (xb - xa) * t1, z]; glassPos.push(p0[0], y0 + FL * t0, z, p1[0], y0 + FL * t1, z, p1[0], y0 + FL * t1 + 0.95, z, p0[0], y0 + FL * t0, z, p1[0], y0 + FL * t1 + 0.95, z, p0[0], y0 + FL * t0 + 0.95, z); } }
    sbox(SA.x0, SA.z1 + 0.05, SA.x1, SA.z1 + 0.3, F1 + 0.2, F3 + 1.2);                   // north side of the stairwell
    sbox(SA.x0, SA.z0 - 0.05, SA.x1, SB.z1 + 0.05, F1 + 0.2, F3 + 1.2);                  // between the runs
    sbox(SB.x0, SB.z0 - 0.3, SB.x1, SB.z0 - 0.05, F2 + 0.2, F3 + 1.2);                   // south side
    sbox(SA.x0 - 0.25, SA.z0, SA.x0, SA.z1, F2 - 0.2, F2 + 1.2); sbox(SA.x0 - 0.25, SA.z0, SA.x0, SA.z1, F3 - 0.2, F3 + 1.2); // the low end, above
    sbox(SA.x1, SB.z0, SA.x1 + 0.25, SA.z1, F3 - 0.2, F3 + 1.2);                          // the landing end on level 3
    sbox(SA.x1 - 6, SA.z0, SA.x1, SA.z1, F1 - 1, F1 + 1.5); sbox(SB.x0, SB.z0, SB.x0 + 6, SB.z1, F2 - 1, F2 + 1.5); // nobody under the high ends
    for (const y of [F2, F3]) { box((SA.x0 + SA.x1) / 2, SA.z1 + 0.15, SA.x1 - SA.x0, 0.2, y - 0.5, y + 1.1, C.white); }
    box((SA.x0 + SA.x1) / 2, SB.z0 - 0.15, SA.x1 - SA.x0, 0.2, F3 - 0.5, F3 + 1.1, C.white);
    box(SA.x0 - 0.12, (SA.z0 + SA.z1) / 2, 0.2, SA.z1 - SA.z0, F3 - 0.5, F3 + 1.1, C.white); box(SA.x0 - 0.12, (SA.z0 + SA.z1) / 2, 0.2, SA.z1 - SA.z0, F2 - 0.5, F2 + 1.1, C.white);
    box(SA.x1 + 0.12, (SB.z0 + SA.z1) / 2, 0.2, SA.z1 - SB.z0, F3 - 0.5, F3 + 1.1, C.white); }
  // the lift core east of the landing: lift doors on every floor
  { const x0 = 1389, x1 = 1394, z0 = -628, z1 = -621;
    box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, F1, RF, '#cfc6b6'); sbox(x0, z0, x1, z1, F1 - 2, RF);
    for (const y of [F1, F2, F3]) for (const z of [-623, -626]) { box(x0 - 0.04, z, 0.08, 1.3, y, y + 2.3, C.steel); box(x0 - 0.05, z, 0.06, 0.03, y, y + 2.3, '#555'); box(x0 - 0.05, z + 1.0, 0.05, 0.2, y + 1.1, y + 1.4, '#333'); } }

  // ---- furniture helpers ---------------------------------------------------------------------------------------------
  const chair = (x, z, y, a, col = C.seat) => { box(x, z, 0.5, 0.5, y + 0.42, y + 0.5, col, a); box(x - Math.sin(a) * 0.23, z + Math.cos(a) * 0.23, 0.5, 0.06, y + 0.5, y + 0.95, col, a); box(x, z, 0.05, 0.05, y, y + 0.42, C.dark, a); };
  const armchair = (x, z, y, face, col = C.seat2) => { // face: the angle the sitter looks along
    const a = face + Math.PI / 2, bx = -Math.cos(face) * 0.35, bz = -Math.sin(face) * 0.35;
    box(x, z, 0.85, 0.8, y, y + 0.45, col, a); box(x + bx, z + bz, 0.85, 0.18, y + 0.45, y + 0.95, col, a);
    for (const s of [-1, 1]) box(x + Math.cos(a) * 0.4 * s, z + Math.sin(a) * 0.4 * s, 0.14, 0.8, y + 0.45, y + 0.65, col, a);
    sbox(x - 0.45, z - 0.45, x + 0.45, z + 0.45, y - 0.3, y + 0.8); };
  const table = (x, z, y, w, d, a = 0, col = C.wood, seats = true) => {
    box(x, z, w, d, y + 0.72, y + 0.76, col, a); box(x, z, w - 0.2, d - 0.2, y, y + 0.72, '#5a4634', a);
    const ca = Math.cos(a), sa = Math.sin(a), hw = Math.max(w, d) / 2;
    sbox(x - Math.abs(ca) * hw - Math.abs(sa) * d / 2, z - Math.abs(sa) * hw - Math.abs(ca) * d / 2, x + Math.abs(ca) * hw + Math.abs(sa) * d / 2, z + Math.abs(sa) * hw + Math.abs(ca) * d / 2, y - 0.3, y + 0.8);
    if (seats) for (let s = -w / 2 + 0.6; s <= w / 2 - 0.5; s += 1.0) for (const side of [-1, 1]) {
      const ox = ca * s - sa * side * (d / 2 + 0.4), oz = sa * s + ca * side * (d / 2 + 0.4); chair(x + ox, z + oz, y, a + (side > 0 ? Math.PI : 0)); } };
  const shelf = (x0, z0, x1, z1, y, h = 2.1, i0 = 0) => {  // a double-sided bookcase from (x0,z0) to (x1,z1)
    const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    box(mx, mz, L, 0.55, y, y + h, C.shelf, a); box(mx, mz, L + 0.04, 0.6, y + h, y + h + 0.05, '#5a4130', a);
    for (let s = 0; s < 4; s++) for (let p = 0; p < Math.max(1, Math.round(L / 1.6)); p++) {
      const n = Math.max(1, Math.round(L / 1.6)), t = (p + 0.5) / n - 0.5, bx = mx + Math.cos(a) * t * L, bz = mz + Math.sin(a) * t * L;
      box(bx, bz, L / n - 0.12, 0.62, y + 0.25 + s * (h - 0.3) / 4, y + 0.25 + s * (h - 0.3) / 4 + (h - 0.3) / 4 - 0.12, C.books[(p + s * 2 + i0) % C.books.length], a); }
    const hx = Math.abs(Math.cos(a)) * L / 2 + 0.3, hz = Math.abs(Math.sin(a)) * L / 2 + 0.3; sbox(mx - hx, mz - hz, mx + hx, mz + hz, y - 0.3, y + h); };
  const lights = (y) => { for (let x = bx0 + 3; x < building.box[2]; x += 5) for (let z = bz0 + 3; z < bz1; z += 5) {
    if (!pip(offset(ring, -2), x, z) || Math.hypot(x - CX, z - CZ) < RR + 2 || (x > SA.x0 - 1 && x < 1395 && z > SB.z0 - 1 && z < SA.z1 + 1)) continue;
    box(x, z, 1.2, 1.2, y - 0.06, y - 0.03, C.light); } };
  lights(F2 - 0.45); lights(F3 - 0.45); lights(RF - 0.05);
  const inDrum = (x, z, r0, r1) => { const d = Math.hypot(x - CX, z - CZ); return d > r0 && d < r1 && pip(offset(ring, -1.6), x, z); };
  // stacks: north-south rows on the west side, each cut to the room (out of the rotunda, inside the glass)
  const stacks = (y, x0, x1, zMax, i0) => { for (let x = x0; x <= x1; x += 2.6) {
    let run = null; for (let z = bz0; z <= zMax + 0.01; z += 0.5) { const ok = inDrum(x, z, RR + 3.5, 25.5) && z <= zMax;
      if (ok && !run) run = [z, z]; else if (ok) run[1] = z; else if (run) { if (run[1] - run[0] > 2) shelf(x, run[0] + 0.3, x, run[1] - 0.3, y, 2.1, i0 + x | 0); run = null; } }
    if (run && run[1] - run[0] > 2) shelf(x, run[0] + 0.3, x, run[1] - 0.3, y, 2.1, i0 + x | 0); } };
  const sign = (lines, w, h, x, y, z, rotY, bg = '#2a3b5c', fg = '#f4ead8') => { const s = textPlane(lines, w, h, bg, fg); s.position.set(x, y, z); s.rotation.y = rotY; extras.push(s); };

  // ---- level 1 ---------------------------------------------------------------------------------------------------------
  { const y = F1;
    slab(offset(ring, -1.2), [ROT], y, y + 0.01, '#cfc4b0');                             // a border band of darker stone
    slab(GL.map(p => p), [offset(ring, -1.2)], y, y + 0.012, C.floor);
    // entry mats and the security gates
    box(...at(0, -2.2), 4.2, 3, y, y + 0.015, '#3a3a3c', DANG);
    for (const d of [-2.4, -0.8, 0.8, 2.4]) { box(...at(d, -4.8), 0.22, 0.9, y, y + 1.5, '#c8ccd0', DANG); solid(rbox(d - 0.12, d + 0.12, -5.25, -4.35), y - 1, y + 1.5); }
    // the curved service desk, south of the rotunda, facing the way in from the doors
    for (let i = 0; i < 9; i++) { const t = 0.95 + i * 0.075, [x, z] = pt(13.5, t), a = t + Math.PI / 2;
      box(x, z, 1.25, 0.8, y, y + 1.05, '#7b5a3e', a); box(x, z, 1.3, 0.95, y + 1.05, y + 1.12, C.white, a);
      if (i % 3 === 1) { const [mx, mz] = pt(13.9, t); box(mx, mz, 0.5, 0.05, y + 1.12, y + 1.5, C.dark, a); chair(...pt(14.6, t), y, a + Math.PI); }
      sbox(x - 0.6, z - 0.6, x + 0.6, z + 0.6, y - 1, y + 1.2); }
    { const [x, z] = pt(12.4, 1.25); sign([['SERVICE DESK', 120], ['Check Out · Information · Reserves', 50]], 3.2, 0.8, x, y + 3.0, z, Math.atan2(CX - x, CZ - z) + Math.PI); }
    // the Grundhofer Resource Court under the rotunda: a round rug, four curved low shelves of new books, armchairs
    add(new THREE.CylinderGeometry(7.2, 7.2, 0.02, 40).translate(CX, y + 0.01, CZ), C.rug);
    add(new THREE.CylinderGeometry(6.6, 6.6, 0.025, 40).translate(CX, y + 0.012, CZ), '#a65a5f');
    for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) { const t = q * Math.PI / 2 + Math.PI / 4 + (i - 1.5) * 0.19, [x, z] = pt(6.9, t), a = t + Math.PI / 2;
      box(x, z, 1.25, 0.5, y, y + 1.2, C.wood, a); for (let s = 0; s < 2; s++) box(x, z, 1.15, 0.55, y + 0.2 + s * 0.5, y + 0.5 + s * 0.5, C.books[(q + i + s) % 6], a);
      box(x, z, 1.3, 0.55, y + 1.2, y + 1.25, C.white, a); sbox(x - 0.6, z - 0.6, x + 0.6, z + 0.6, y - 1, y + 1.3); }
    for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + 0.3, [x, z] = pt(3.6, t); armchair(x, z, y, t + Math.PI, i % 2 ? C.seat3 : C.seat); }
    add(new THREE.CylinderGeometry(1.1, 1.1, 0.45, 24).translate(CX, y + 0.225, CZ), '#5a4634'); sbox(CX - 1.1, CZ - 1.1, CX + 1.1, CZ + 1.1, y - 1, y + 0.5);
    for (let i = 0; i < 5; i++) box(CX + (i - 2) * 0.35, CZ + (i % 2) * 0.2 - 0.1, 0.28, 0.2, y + 0.45, y + 0.5, C.books[i]);
    sign([['GRUNDHOFER RESOURCE COURT', 90], ['New Books', 70]], 3.6, 0.9, CX, y + 3.2, CZ - 7.3, 0);
    // computer tables on the west side
    for (let z = CZ - 12; z <= CZ + 12; z += 4) for (const x of [CX - 21, CX - 15.5]) {
      if (!inDrum(x - 2, z, 0, 25.5) || !inDrum(x + 2, z, 0, 25.5)) continue;
      table(x, z, y, 3.6, 1.2, 0, C.white); for (const dx of [-1.1, 0, 1.1]) for (const s of [-1, 1]) { box(x + dx, z + s * 0.2, 0.55, 0.04, y + 0.8, y + 1.15, '#1d1f22'); box(x + dx, z + s * 0.25, 0.08, 0.06, y + 0.76, y + 0.82, '#444'); } }
    // Starbucks, in the north-east wing to the right as you come in: counter, back bar, menu board, tables
    { const zc = -639.6;
      box(1385, zc, 12, 0.9, y, y + 1.05, '#6e4d33'); box(1385, zc, 12.2, 1.1, y + 1.05, y + 1.12, '#efe9dd'); sbox(1379, zc - 0.6, 1391, zc + 0.6, y - 1, y + 1.2);
      box(1385, -641.3, 12, 0.5, y, y + 0.95, '#3c3a37'); for (const x of [1381, 1383.5, 1387, 1389.5]) box(x, -641.3, 0.6, 0.45, y + 0.95, y + 1.5, x === 1383.5 ? '#9aa0a6' : '#2f2f31');
      box(1385, -639.6, 1.2, 0.6, y + 1.12, y + 1.6, '#e8e4da');                          // pastry case
      sign([['STARBUCKS', 110], ['Coffee · Tea · Bakery', 46]], 4.5, 1.2, 1385, y + 2.9, -641.6, 0, '#00704a', '#ffffff');
      box(1385, -641.95, 12, 0.1, y, y + 3.6, '#1e3932');                                // a dark green wall behind the bar
      for (const x of [1380.5, 1389.5]) sign([[x < 1385 ? 'Espresso · Brewed · Cold Brew' : 'Frappuccino · Refreshers · Tea', 40]], 3.2, 0.9, x, y + 2.7, -641.85, 0, '#1b1b1b', '#efe6cf');
      for (const x of [1382.5, 1387.5]) { add(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12).translate(x, y + 3.1, zc), '#00704a'); box(x, zc, 0.02, 0.02, y + 3.3, RF - 0.1, C.dark); }
      sign([['STARBUCKS', 90]], 3.0, 0.6, 1379.6, y + 2.6, -636, Math.PI / 2, '#00704a', '#ffffff'); // over the way in from the lobby
      for (const [x, z] of [[1378, -634.5], [1382.5, -634.5], [1387, -634.5], [1391.5, -634.5], [1380, -631], [1385, -631], [1390, -631]]) {
        add(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16).translate(x, y + 0.74, z), '#f2eee6'); add(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 6).translate(x, y + 0.36, z), C.dark);
        sbox(x - 0.5, z - 0.5, x + 0.5, z + 0.5, y - 1, y + 0.8); for (const d of [-0.75, 0.75]) chair(x + d, z, y, d > 0 ? -Math.PI / 2 : Math.PI / 2, '#7a1f2b'); } }
    // lounge seating along the east glass of the drum, facing out to the view
    for (let i = 0; i < 4; i++) { const t = -0.75 + i * 0.22, [x, z] = pt(24.5, t); armchair(x, z, y, t, i % 2 ? C.seat : C.seat3); }
    sign([['WILLIAM H. HANNON LIBRARY', 80]], 6.2, 0.75, ...(([x, z]) => [x, y + 4.25, z])(at(0, 5.32)), Math.atan2(N[0], N[1]), '#f4ead8', '#2a3b5c'); extras[extras.length - 1].material.side = THREE.FrontSide; // on the canopy
    sign([['LEVEL 1', 90], ['Service Desk · Resource Court · Starbucks', 38]], 2.4, 0.9, SA.x0 - 1.2, y + 1.6, SA.z1 + 1.6, -Math.PI / 2);
  }
  // ---- Starbucks patio on the library's east side: paving, green umbrellas, a sign on the wing's wall ----------------------
  { const px0 = 1395.9, px1 = 1402.6, pz0 = -641.5, pz1 = -628.5;
    let ph = -1e9; for (let x = px0; x <= px1; x += 1) for (let z = pz0; z <= pz1; z += 1) ph = Math.max(ph, heightAt(x, z));
    const py = ph + 0.08;
    box((px0 + px1) / 2, (pz0 + pz1) / 2, px1 - px0, pz1 - pz0, ph - 1.2, py, '#cdbfa6'); floors.push({ ring: rect(px0, pz0, px1, pz1), y: py });
    box(px1 + 0.1, (pz0 + pz1) / 2, 0.3, pz1 - pz0, py, py + 0.5, C.stone); box((px0 + px1) / 2, pz0 - 0.1, px1 - px0, 0.3, py, py + 0.5, C.stone); // low walls
    sbox(px1 - 0.05, pz0 - 0.25, px1 + 0.25, pz1, py - 1, py + 0.5); sbox(px0, pz0 - 0.25, px1 + 0.25, pz0 + 0.05, py - 1, py + 0.5);
    for (const [x, z] of [[1398.1, -638.6], [1400.9, -638.6], [1398.1, -634.6], [1400.9, -634.6], [1398.1, -630.8], [1400.9, -630.8]]) {
      add(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 16).translate(x, py + 0.74, z), '#2a2a2a'); add(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6).translate(x, py + 1.15, z), '#d8d8d8');
      add(new THREE.ConeGeometry(1.2, 0.5, 8).translate(x, py + 2.45, z), '#00704a'); sbox(x - 0.45, z - 0.45, x + 0.45, z + 0.45, py - 1, py + 0.8);
      for (const d of [-0.7, 0.7]) chair(x + d, z, py, d > 0 ? -Math.PI / 2 : Math.PI / 2, '#3a3a3a'); }
    sign([['STARBUCKS', 110]], 3.6, 0.8, 1395.9, F1 + 3.4, -635, Math.PI / 2, '#00704a', '#ffffff'); extras[extras.length - 1].material.side = THREE.FrontSide;
    add(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24).rotateZ(Math.PI / 2).translate(1395.95, F1 + 3.4, -637.4), '#00704a'); }
  // ---- level 2 ---------------------------------------------------------------------------------------------------------
  { const y = F2;
    // the Rose Hills Reading Room: a stone fireplace on the north-west, armchairs and sofas round it, the Popular Reading shelves
    const tf = -Math.PI * 0.68, [fx, fz] = pt(24.2, tf), fa = tf + Math.PI / 2, nx = -Math.cos(tf), nz = -Math.sin(tf);
    box(fx, fz, 3.6, 1.0, y, y + 3.6, '#a89a86', fa); box(fx + nx * 0.5, fz + nz * 0.5, 4.2, 0.4, y + 1.4, y + 1.55, '#e9e2d4', fa);
    box(fx + nx * 0.48, fz + nz * 0.48, 1.6, 0.1, y + 0.3, y + 1.1, '#1d1b1a', fa); box(fx + nx * 0.5, fz + nz * 0.5, 0.9, 0.12, y + 0.35, y + 0.55, '#e0762e', fa);
    box(fx + nx * 0.8, fz + nz * 0.8, 3.4, 0.7, y, y + 0.15, '#bfb4a2', fa); sbox(fx - 1.9, fz - 1.9, fx + 1.9, fz + 1.9, y - 1, y + 3.6);
    for (const [s, d] of [[-1.6, 3.2], [1.6, 3.2], [-2.2, 5.0], [2.2, 5.0], [0, 5.6]]) { const x = fx + nx * d + Math.cos(fa) * s, z = fz + nz * d + Math.sin(fa) * s; armchair(x, z, y, Math.atan2(fz - z, fx - x), s === 0 ? C.seat2 : C.seat3); }
    add(new THREE.CylinderGeometry(0.6, 0.6, 0.42, 18).translate(fx + nx * 4.1, y + 0.21, fz + nz * 4.1), '#5a4634');
    box(fx + nx * 4.1, fz + nz * 4.1, 6.5, 5.5, y, y + 0.015, '#8b6b5a', fa);
    sign([['ROSE HILLS READING ROOM', 90]], 3.6, 0.55, fx + nx * 0.72, y + 2.6, fz + nz * 0.72, Math.atan2(nx, nz), '#2a3b5c');
    for (let i = 0; i < 3; i++) { const t = tf + 0.42 + i * 0.13, [x0, z0] = pt(17, t), [x1, z1] = pt(21.5, t); shelf(x0, z0, x1, z1, y, 1.4, i); }
    { const [x, z] = pt(19, tf + 0.62); sign([['POPULAR READING', 90]], 2.4, 0.45, x, y + 1.9, z, Math.atan2(CX - x, CZ - z)); }
    stacks(y, bx0 + 4, CX - 6, CZ + 15, 0);
    // study tables along the east glass and the south of the drum
    for (let i = 0; i < 5; i++) { const t = -0.5 + i * 0.26, [x, z] = pt(21.5, t); table(x, z, y, 2.4, 1.1, t + Math.PI / 2); }
    for (let i = 0; i < 3; i++) { const t = Math.PI * 0.38 + i * 0.2, [x, z] = pt(20, t); table(x, z, y, 2.4, 1.1, t + Math.PI / 2); }
    sign([['LEVEL 2', 90], ['Rose Hills Reading Room · Stacks · Study Rooms', 36]], 2.4, 0.9, SA.x1 + 1.4, y + 1.6, SA.z1 + 1.6, Math.PI / 2);
  }
  // ---- level 3 ---------------------------------------------------------------------------------------------------------
  { const y = F3;
    // Fitzpatrick Court: lounge seating and a long table north of the stair landing
    for (const [x, z, f, c] of [[1374, -615, Math.PI / 2, C.seat], [1376, -615, Math.PI / 2, C.seat3], [1378, -618.5, -Math.PI / 2, C.seat], [1381, -618.5, -Math.PI / 2, C.seat2], [1384, -616.5, Math.PI, C.seat3]]) armchair(x, z, y, f, c);
    table(1378.5, -611.5, y, 4.2, 1.2, 0);
    box(1378, -616.8, 7, 4.2, y, y + 0.015, '#6a5a7a');
    sign([['FITZPATRICK COURT', 100]], 3.2, 0.55, 1379, y + 2.8, SA.z1 + 0.32, 0);
    stacks(y, bx0 + 4, CX - 3, CZ + 18, 3);
    // carrels along the north glass, facing out
    for (let i = 0; i < 7; i++) { const t = -Math.PI * 0.62 + i * 0.12, [x, z] = pt(25.3, t), a = t + Math.PI / 2;
      box(x, z, 1.1, 0.7, y + 0.72, y + 0.76, C.wood, a); box(x - Math.cos(t) * -0.32, z - Math.sin(t) * -0.32, 1.1, 0.05, y + 0.76, y + 1.3, '#c9bfae', a);
      chair(...pt(24.6, t), y, a + Math.PI); sbox(x - 0.55, z - 0.55, x + 0.55, z + 0.55, y - 0.3, y + 0.8); }
    for (let i = 0; i < 3; i++) { const t = Math.PI * 0.4 + i * 0.2, [x, z] = pt(20, t); table(x, z, y, 2.4, 1.1, t + Math.PI / 2); }
    sign([['LEVEL 3', 90], ['Fitzpatrick Court · Stacks · Study Rooms', 36]], 2.4, 0.9, SA.x0 - 1.2, y + 1.6, SA.z1 + 1.6, -Math.PI / 2);
  }
  // group study rooms along the wing's north glass on levels 2 and 3: glass fronts, a table and chairs, a screen
  for (const y of [F2, F3]) for (let x = 1365.6, n = 1; x + 4 <= 1394.6; x += 4.1, n++) {
    const z0 = -641.3, z1 = -636.6;
    box(x, (z0 + z1) / 2, 0.15, z1 - z0, y, y + 3.4, '#e6e0d4'); if (x + 8.2 > 1394.6) box(x + 4.1, (z0 + z1) / 2, 0.15, z1 - z0, y, y + 3.4, '#e6e0d4');
    box(x + 2.05, (z0 + z1) / 2, 4.1, z1 - z0, y + 3.4, y + 3.55, C.ceil);
    pane([x + 0.1, z1], [x + 2.9, z1], y, y + 3.4); box(x + 3.45, z1, 1.0, 0.06, y, y + 2.3, '#8a6446'); box(x + 2.05, z1, 4.1, 0.1, y + 3.3, y + 3.45, C.steel);
    box(x + 2.05, (z0 + z1) / 2, 2.2, 1.1, y + 0.72, y + 0.76, C.white); box(x + 2.05, (z0 + z1) / 2, 0.2, 0.6, y, y + 0.72, C.dark);
    for (const dx of [-0.6, 0.6]) for (const s of [-1, 1]) chair(x + 2.05 + dx, (z0 + z1) / 2 + s * 0.9, y, s > 0 ? Math.PI : 0, C.seat);
    box(x + 2.05, z0 + 0.15, 1.6, 0.05, y + 1.2, y + 2.1, '#1d1f22');
    sbox(x - 0.1, z0 - 0.5, x + 4.2, z1 + 0.1, y - 0.3, y + 3.5);
    sign([[`${y === F2 ? 2 : 3}${String(n).padStart(2, '0')}`, 140]], 0.5, 0.25, x + 3.45, y + 2.55, z1 + 0.05, 0, '#2a3b5c');
  }

  const g = new THREE.Group();
  g.add(k.mesh(material, 0));
  const glassGeo = new THREE.BufferGeometry(); glassGeo.setAttribute('position', new THREE.Float32BufferAttribute(glassPos, 3)); glassGeo.computeVertexNormals();
  g.add(new THREE.Mesh(glassGeo, new THREE.MeshBasicMaterial({ color: C.glass, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, fog: true })), ...extras);
  const wallGeo = new THREE.BufferGeometry(); wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallPos, 3));
  g.add(new THREE.Mesh(wallGeo, new THREE.MeshBasicMaterial({ color: '#2c3e4f', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.FrontSide, fog: true })),  // outside: tinted
        new THREE.Mesh(wallGeo, new THREE.MeshBasicMaterial({ color: '#8fa7b8', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.BackSide, fog: true })));  // inside: clear
  g.userData = { walls, floors, ceiling: RF - 0.3, slabs: [{ y0: F2 - 0.45, y1: F2 }, { y0: F3 - 0.45, y1: F3 }], topY: RF + 0.9, keepClear: [[...at(0, 5), 5.5], [1399.5, -635, 7.5]] };
  return g;
}
