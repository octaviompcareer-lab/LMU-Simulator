// The academic quad between Hannon Library and Ignatian Circle: Conrad Hilton Center for Business, St. Robert's Hall,
// the Charles Von der Ahe Building and Lawton Plaza. The three buildings keep their extrusions (their roofs are set in
// ROOFS in index.js) and get what reads from above and from the lawn: Hilton's roof of mechanical units and big fans,
// St. Robert's clay-tile hip roof, Von der Ahe's solar array. Lawton Plaza's Drollinger Family Stage replaces its map building,
// and its curved stepped seating wraps the south-west of the lawn. Placed from footprints; details are approximate.
import * as THREE from 'three';
import { kit, offset } from './kit.js';
import { inside, hash } from '../geom.js';

const C = { unit: '#c4c0b8', unitDark: '#97928a', duct: '#b0aca4', fan: '#6f7378', pent: '#d9d4c8', glass: '#5b7487', tile: '#b4583a', tileDark: '#9c4a31',
  panel: '#2e4a78', frame: '#b8bcc2', white: '#f6f2ea', step: '#bdb8ad', stepTop: '#d6d0c2', wood: '#9a7652', shrub: '#5f7440' };

// a hip roof over an axis-aligned rectangle, eave at y, ridge along the longer side
export function hipRoof(add, x0, z0, x1, z1, y, rise, col, colDark, over = 0.6) {
  x0 -= over; z0 -= over; x1 += over; z1 += over;
  const alongX = x1 - x0 >= z1 - z0, d = (alongX ? z1 - z0 : x1 - x0) / 2, top = y + rise;
  const v = [];
  const tri = (a, b, c) => v.push(...a, ...b, ...c);
  if (alongX) {
    const zm = (z0 + z1) / 2, ra = [x0 + d, top, zm], rb = [x1 - d, top, zm];
    const A = [x0, y, z0], B = [x1, y, z0], Cc = [x1, y, z1], D = [x0, y, z1];
    tri(A, rb, B); tri(A, ra, rb);     // north slope
    tri(Cc, ra, D); tri(Cc, rb, ra);   // south slope
    tri(D, ra, A); tri(B, rb, Cc);     // hips
  } else {
    const xm = (x0 + x1) / 2, ra = [xm, top, z0 + d], rb = [xm, top, z1 - d];
    const A = [x0, y, z0], B = [x1, y, z0], Cc = [x1, y, z1], D = [x0, y, z1];
    tri(B, ra, Cc); tri(Cc, ra, rb); tri(D, rb, A); tri(A, rb, ra); tri(A, ra, B); tri(Cc, rb, D);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  add(g, col);
  // the fascia under the eave, so the roof doesn't float
  add(new THREE.BoxGeometry(x1 - x0, 0.35, z1 - z0).translate((x0 + x1) / 2, y - 0.17, (z0 + z1) / 2), colDark);
}

// Hilton's walls, after the archive photo in LMU's digital collections: pale grey-beige precast concrete in a heavy grid,
// deep-set square windows in pairs between broad piers, thick floor spandrels, a plain parapet, and the stair towers
// (the short notched returns in the footprint) rising above it. Wrapped round every edge, just outside the extrusion.
function gridFacade(k, ring, H, skip = () => false) {
  const { box } = k, floors = 4, fh = (H - 1.6) / floors, CON = '#d5cec2', CON2 = '#c8c0b3';
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.3 || skip(i)) continue;
    const ang = Math.atan2(dz, dx), nx = dz / L, nz = -dx / L, at = (t, o) => [a[0] + dx * t + nx * o, a[1] + dz * t + nz * o];
    box(...at(0.5, 0.06), L, 0.1, 0.6, H - 1.0, '#33475a', ang);                         // the recessed glass
    box(...at(0.5, 0.35), L + 0.5, 0.7, -0.6, 0.6, '#b9b0a2', ang);                       // stone base
    if (L < 4.5) { box(...at(0.5, 0.35), L + 0.7, 0.7, 0.6, H + 1.6, CON, ang); box(...at(0.5, 0.4), L + 0.8, 0.8, H + 1.6, H + 1.8, CON2, ang); continue; } // stair towers
    box(...at(0.5, 0.4), L + 0.8, 0.8, H - 1.2, H + 0.6, CON, ang);                       // parapet
    box(...at(0.5, 0.45), L + 0.9, 0.9, H + 0.6, H + 0.75, CON2, ang);
    for (let f = 1; f < floors; f++) box(...at(0.5, 0.3), L + 0.5, 0.6, 0.6 + f * fh - 0.7, 0.6 + f * fh + 0.5, CON, ang); // spandrels
    box(...at(0.5, 0.3), L + 0.5, 0.6, 0.6, 1.3, CON, ang);
    const n = Math.max(1, Math.round(L / 3.4));                                           // bays of two windows
    for (let j = 0; j <= n; j++) box(...at(j / n, 0.45), j % n ? 0.75 : 1.1, 0.9, 0.6, H - 1.2, j % n ? CON : CON2, ang); // broad piers
    for (let j = 0; j < n; j++) { box(...at((j + 0.5) / n, 0.25), 0.3, 0.5, 0.6, H - 1.2, CON, ang); // the mullion between the pair
      for (let f = 0; f < floors; f++) box(...at((j + 0.5) / n, 0.2), L / n - 0.6, 0.3, 0.6 + f * fh + 0.5, 0.6 + f * fh + 0.62, CON2, ang); } // sills
  }
}

// a sign: text on a canvas, on a plane facing +z turned rotY about y
function signPlane(lines, w, h, bg, fg, font = 'Helvetica, Arial, sans-serif') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.round(1024 * h / w));
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, size], i) => { g.font = `600 ${size}px ${font}`; const mw = g.measureText(t).width; if (mw > c.width * 0.92) g.font = `600 ${Math.floor(size * c.width * 0.92 / mw)}px ${font}`; g.fillText(t, c.width / 2, c.height * (i + 1) / (lines.length + 1)); }); // shrunk to fit
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: true }));
}

// Conrad Hilton Center for Business, enterable. Outside: the precast grid (gridFacade), rooftop units, the two entrance
// bays in the middle of the north and south fronts under barrel-vaulted skylights. Inside, after the college's own
// "Hilton foyer" photo: a tall, narrow foyer runs right through the building between the two doors, four storeys of
// pale concrete with curved balconies on each floor, lit from the vaulted skylights, with the blue College of Business
// Administration banner. An east-west corridor crosses it on the ground floor to classrooms, a lecture hall, a
// computer lab and a student lounge. Only the ground floor is walkable; the floors above show from the foyer.
export function hiltonCenter({ building, material, heightAt }) {
  const k = kit(), { box, add, prism } = k, ring = building.rings[0], H = building.h, base = building.base;
  const [x0, z0, x1, z1] = building.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  let top = -1e9; for (let x = x0; x < x1; x += 1.5) for (let z = z0; z < z1; z += 1.5) if (inside([ring], x, z)) top = Math.max(top, heightAt(x, z));
  const F = Math.max(0.6, top - base + 0.12), fh = (H - 1.6) / 4, FC = F + fh - 0.45;   // ground floor (relative), storey, room ceilings
  const HX0 = 1424.6, HX1 = 1432.4, ex = 1428.4, CZ0 = -634.3, CZ1 = -631.3;           // the foyer, the doors, the cross corridor
  const ZB = [-648.6, -616.0];                                                          // the door lines at the back of the bays
  const walls = [], solid = (r, b0 = F - 1, b1 = H) => walls.push({ ring: r, base: base + b0, top: base + b1 });
  const rect = (a0, c0, a1, c1) => [[Math.min(a0, a1), Math.min(c0, c1)], [Math.max(a0, a1), Math.min(c0, c1)], [Math.max(a0, a1), Math.max(c0, c1)], [Math.min(a0, a1), Math.max(c0, c1)]];
  const sbox = (a0, c0, a1, c1, b1 = H, b0 = F - 1) => solid(rect(a0, c0, a1, c1), b0, b1);
  const extras = [], glassPos = [], pane = (p, q, y0, y1) => glassPos.push(p[0], y0, p[1], q[0], y0, q[1], q[0], y1, q[1], p[0], y0, p[1], q[0], y1, q[1], p[0], y1, p[1]);
  const sign = (lines, w, h, x, y, z, rotY, bg = '#2a3b5c', fg = '#f4ead8') => { const m = signPlane(lines, w, h, bg, fg); m.position.set(x, base + y, z); m.rotation.y = rotY; extras.push(m); };
  const slab = (outer, holes, y0, y1, col) => {
    const sh = new THREE.Shape(outer.map(([x, z]) => new THREE.Vector2(x, -z)));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
    add(new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0), col);
  };
  const bay = i => { const a = ring[i], b = ring[(i + 1) % ring.length], inX = p => p[0] > 1424.2 && p[0] < 1433;
    return inX(a) && inX(b) && ((a[1] > -650.7 && a[1] < -648.4 && b[1] > -650.7 && b[1] < -648.4) || (a[1] > -616.2 && a[1] < -613.6 && b[1] > -616.2 && b[1] < -613.6)); };

  // ---- the roof: units, ducts, penthouse strip, and the slab with the two skylight openings ------------------------
  box(cx + 2, cz - 1, (x1 - x0) * 0.42, (z1 - z0) * 0.5, H, H + 2.4, C.pent);
  box(cx + 2, cz - 1, (x1 - x0) * 0.42 - 1, 1.2, H + 2.4, H + 2.7, C.glass);
  for (let x = x0 + 3; x < x1 - 2; x += 4.2) for (const z of [z0 + 3.5, z1 - 3.5]) {
    if (!inside([ring], x, z) || (x > HX0 - 2 && x < HX1 + 2)) continue;
    const j = hash(`${x}:${z}`);
    box(x, z, 2.6, 2.0, H, H + 1.2 + j * 0.6, j < 0.5 ? C.unit : C.unitDark);
    box(x, z, 0.9, 0.9, H + 1.2 + j * 0.6, H + 1.5 + j * 0.6, C.fan);
  }
  for (const z of [z0 + 6, z1 - 6]) for (const [a0, a1] of [[x0 + 4, HX0 - 1], [HX1 + 1, x1 - 4]]) box((a0 + a1) / 2, z, a1 - a0, 0.7, H, H + 0.7, C.duct);
  const VZ = ZB.map((zb, n) => zb + (n ? -1 : 1) * 3.4);                                // skylight centres, over the foyer ends
  const SKY = VZ.map(z => rect(HX0 + 0.2, z - 3.4, HX1 - 0.2, z + 3.4));
  slab(ring, SKY, H - 0.35, H, '#d9d3c7');
  gridFacade(k, ring, H, bay);
  // an inner face round every outside wall, with the ground floor's windows showing as bright panes between piers
  for (let i = 0; i < ring.length; i++) {
    if (bay(i)) continue;
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.3) continue;
    const ang = Math.atan2(dz, dx), nx = dz / L, nz = -dx / L, at = (t, o) => [a[0] + dx * t + nx * o, a[1] + dz * t + nz * o];
    box(...at(0.5, -0.2), L + 0.4, 0.4, F - 0.6, H - 0.3, '#e7e1d5', ang);
    solid([at(0, 0.95), at(1, 0.95), at(1, -0.4), at(0, -0.4)]);
    if (L >= 4.5) { const n = Math.max(1, Math.round(L / 3.4));
      for (let j = 0; j < n; j++) for (const s of [-0.25, 0.25]) box(...at((j + 0.5 + s) / n, -0.41), L / n * 0.42, 0.02, F + 0.9, F + 2.9, '#a9bfcd', ang); }
  }
  // ---- the two entrances: a glass wall at the back of each bay, open doors, canopy and steps outside --------------
  const stepFloors = [];
  for (const [n, zb] of ZB.entries()) {
    const s = n ? 1 : -1, zf = n ? z1 : z0, zo = zf + s * 3.2;
    for (const [a0, a1] of [[HX0 - 0.2, ex - 2], [ex + 2, HX1 - 0.1]]) { box((a0 + a1) / 2, zb, a1 - a0, 0.3, F, F + 3.4, '#2b3640'); sbox(a0, zb - 0.2, a1, zb + 0.2); }
    box(ex, zb, 4.3, 0.3, F + 3.0, F + 3.4, '#2b3640'); for (const d of [-2, 0, 2]) box(ex + d, zb, 0.12, 0.3, F, F + 3.0, '#2b3640');
    for (const d of [-1.55, 1.55]) pane([ex + d * 1.55 - 0.45, zb - s * 0.25], [ex + d * 1.55 + 0.45, zb - s * 0.25], F + 0.05, F + 2.95); // doors swung back
    pane([HX0 - 0.2, zb], [HX1 - 0.1, zb], F + 3.4, H - 1.2);                            // the tall glass over the doors, into the foyer
    for (let x = HX0 + 1.3; x < HX1 - 1; x += 1.3) box(x, zb, 0.08, 0.12, F + 3.4, H - 1.2, '#2b3640');
    for (let y = F + 3.4 + fh; y < H - 1.5; y += fh) box(ex, zb, HX1 - HX0, 0.14, y, y + 0.12, '#2b3640');
    box(ex, zb, HX1 - HX0 + 0.4, 0.5, H - 1.2, H + 0.6, '#d5cec2');                       // the head of the opening
    box(ex, (zb + zo) / 2, 9.4, Math.abs(zo - zb), 3.8 + F, 4.1 + F, C.white); for (const dx of [-4.4, 4.4]) box(ex + dx, zo - s * 0.3, 0.25, 0.25, 0, 3.8 + F, C.white);
    box(ex, zf + s * 0.7, 8.4, 1.8, -0.6, F - 0.32, '#cfc8bb'); stepFloors.push({ ring: rect(ex - 4.2, zf - 0.2 * s, ex + 4.2, zf + 1.6 * s), y: base + F - 0.32 }); // a step up to the bay
    box(ex, (zf + zb) / 2, HX1 - HX0 + 0.2, Math.abs(zf - zb) + 0.8, -0.6, F, '#cfc8bb'); stepFloors.push({ ring: rect(HX0 - 0.3, zf - 0.2 * s, HX1 + 0.1, zb), y: base + F }); // the landing in the bay
    // the barrel-vaulted skylight over the foyer end, on a frame round the opening
    const zc = VZ[n];
    add(new THREE.CylinderGeometry(3.9, 3.9, 7, 16, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(ex, H + 0.4, zc), '#9fb0ba');
    for (let i = 0; i <= 5; i++) add(new THREE.TorusGeometry(3.95, 0.09, 4, 16, Math.PI).translate(ex, H + 0.4, zc - 3.5 + i * 1.4), '#dfe3e5');
    for (const d of [-1, 1]) { box(ex + d * 4.0, zc, 0.6, 7.4, H, H + 0.45, '#d5cec2'); box(ex, zc + d * 3.6, 8.6, 0.4, H, H + 0.45, '#d5cec2'); }
    for (let i = 0; i <= 5; i++) box(ex, zc - 3.5 + i * 1.4, HX1 - HX0, 0.12, H - 0.5, H - 0.35, '#dfe3e5');   // ribs, seen from inside
  }
  // the tall LMU banner on the pier beside the south doors
  box(1434.6, z1 + 0.9, 0.08, 0.08, 4.5, 12.5, '#555'); box(1434.6, z1 + 1.05, 0.9, 0.05, 5, 11.6, '#2f4e8f');
  for (const y of [6.2, 8.2, 10.2]) box(1434.6, z1 + 1.08, 0.92, 0.05, y, y + 0.9, '#9e1b32');
  // planted beds with clipped shrubs along the south front, either side of the doors
  for (const [xa, xb] of [[1410, 1423.5], [1433.5, 1458.5]]) {
    box((xa + xb) / 2, z1 + 1.9, xb - xa, 2.4, -0.3, 0.35, '#cfc8bb'); box((xa + xb) / 2, z1 + 1.9, xb - xa - 0.3, 2.1, 0.35, 0.4, '#4d3c2e');
    for (let x = xa + 0.8; x < xb - 0.5; x += 1.3) { const j = hash(`h${x}`); add(new THREE.IcosahedronGeometry(0.55 + j * 0.25, 0).scale(1, 0.8, 1).translate(x, 0.75 + j * 0.2, z1 + 1.9 + (j - 0.5) * 0.6), j < 0.5 ? C.shrub : '#6c8248'); }
  }

  // ---- inside: floors, the foyer -------------------------------------------------------------------------------
  slab(ring, [], F - 0.3, F, '#cbc3b4');                                                // polished concrete
  for (let z = ZB[0] + 1; z < ZB[1] - 1; z += 2.4) box(ex, z, HX1 - HX0 - 0.6, 0.06, F, F + 0.005, '#bdb4a3'); // joints
  const CON = '#ddd5c7', CON2 = '#cfc6b6';
  // the foyer's side walls: open to the corridor and the rooms on the ground floor, solid above with windows and
  // doors onto the balconies; vertical fins of concrete as in the photo
  for (const [xw, side] of [[HX0, -1], [HX1, 1]]) {
    box(xw + side * 0.15, (ZB[0] + ZB[1]) / 2, 0.3, ZB[1] - ZB[0], F + fh - 0.3, H - 0.35, CON);
    for (let z = ZB[0] + 0.6; z < ZB[1]; z += 1.5) box(xw - side * 0.08, z, 0.16, 0.35, F + fh, H - 0.35, CON2);
    for (let f = 1; f < 4; f++) { const y = F + f * fh;
      // the balcony: a slab out into the foyer with a curved front in the middle and a glass rail
      box(xw - side * 0.6, (ZB[0] + ZB[1]) / 2, 1.2, ZB[1] - ZB[0] - 1, y - 0.3, y, CON);
      add(new THREE.CylinderGeometry(2.2, 2.2, 0.3, 20, 1, false, side > 0 ? Math.PI : 0, Math.PI).translate(xw - side * 0.6, y - 0.15, -632.3), CON);
      box(xw - side * 1.2, (ZB[0] + ZB[1]) / 2, 0.06, ZB[1] - ZB[0] - 1, y, y + 1.05, '#cfd6da');
      for (let z = ZB[0] + 1.5; z < ZB[1] - 1; z += 3.2) { box(xw + side * 0.02, z, 0.05, 1.0, y + 0.1, y + 2.3, '#8a6446'); box(xw + side * 0.02, z + 1.6, 0.04, 1.2, y + 0.9, y + 2.4, '#a9bfcd'); }
    }
  }
  // ground-floor walls of the foyer, with the corridor crossing and a door into each classroom
  for (const [xw] of [[HX0], [HX1]]) {
    for (const [za, zz] of [[ZB[0], -645.2], [-643.4, CZ0], [CZ1, -620.6], [-618.8, ZB[1]]]) { box(xw, (za + zz) / 2, 0.3, zz - za, F, F + fh, CON); sbox(xw - 0.15, za, xw + 0.15, zz, F + fh); }
    for (const zd of [-644.3, -619.7]) { box(xw, zd, 0.3, 1.8, F + 2.3, F + fh, CON); box(xw, zd, 0.08, 1.7, F, F + 2.3, '#6b4a33'); } // the doors stand open
    box(xw, (CZ0 + CZ1) / 2, 0.3, CZ1 - CZ0, F + 2.9, F + fh, CON);
  }
  // the College banner hanging down the foyer by the south doors, a directory, benches, planters, a display case
  box(HX1 - 0.5, -622, 0.05, 0.05, F + 3, H - 0.4, '#555');
  sign([['COLLEGE OF BUSINESS ADMINISTRATION', 64]], 7.5, 0.9, HX1 - 0.52, F + 7, -622, -Math.PI / 2, '#2f4e8f', '#f1ece0'); extras[extras.length - 1].rotation.z = -Math.PI / 2; // reads top to bottom
  sign([['COLLEGE OF BUSINESS ADMINISTRATION', 58], ['Conrad N. Hilton Center for Business', 44]], 3.6, 0.9, ex, F + 2.6, ZB[0] + 3.3, Math.PI, '#2a3b5c');
  { const z = ZB[0] + 3.3; box(ex, z, 3.8, 0.12, F + 2.0, F + 3.1, '#2a3b5c'); }
  sign([['DIRECTORY', 70], ['Classrooms 100–106  ·  Lecture Hall', 34], ['Computer Lab  ·  Student Lounge', 34], ['Dean’s Office  ·  Level 3', 34]], 1.3, 1.6, HX0 + 0.32, F + 1.6, -626.5, Math.PI / 2);
  box(HX0 + 0.25, -626.5, 0.12, 1.4, F + 0.75, F + 2.45, '#2a3b5c');
  const bench = (x, z) => { box(x, z, 0.5, 2.2, F + 0.42, F + 0.48, '#8a6446'); for (const d of [-0.8, 0.8]) box(x, z + d, 0.4, 0.1, F, F + 0.42, '#2b2f33'); sbox(x - 0.3, z - 1.1, x + 0.3, z + 1.1, F + 0.5); };
  const planter = (x, z) => { box(x, z, 1, 1, F, F + 0.7, '#9a948a'); add(new THREE.IcosahedronGeometry(0.75, 1).scale(1, 1.3, 1).translate(x, F + 1.6, z), '#55713c'); add(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 6).translate(x, F + 0.95, z), '#6b5039'); sbox(x - 0.5, z - 0.5, x + 0.5, z + 0.5, F + 2); };
  for (const z of [-640, -624]) { bench(HX0 + 1.2, z); bench(HX1 - 1.2, z); }
  for (const z of [-646.8, -617.6]) { planter(HX0 + 0.9, z); planter(HX1 - 0.9, z); }
  box(HX0 + 0.6, -637, 0.8, 2.4, F, F + 0.9, '#6b4a33'); box(HX0 + 0.6, -637, 0.8, 2.4, F + 0.9, F + 1.8, '#a9bfcd'); sbox(HX0 + 0.15, -638.2, HX0 + 1, -635.8, F + 1.9);
  for (let i = 0; i < 4; i++) box(HX0 + 0.6, -637.9 + i * 0.6, 0.3, 0.3, F + 0.95, F + 1.25, ['#9e1b32', '#c9a25a', '#2f4e8f', '#e8e2d4'][i]); // trophies and awards

  // ---- the cross corridor and the rooms off it ---------------------------------------------------------------------
  const room = (a0, c0, a1, c1) => box((a0 + a1) / 2, (c0 + c1) / 2, a1 - a0, c1 - c0, FC, FC + 0.12, '#efebe3');  // a room's ceiling
  room(1409, -651.2, HX0, CZ0); room(1409, CZ1, HX0, -612.6); room(HX1, -651.6, 1458.6, CZ0); room(HX1, CZ1, 1458.7, -612.8);
  room(1409, CZ0, HX0, CZ1); room(HX1, CZ0, 1458.6, CZ1);
  for (const [a0, a1] of [[1409, HX0], [HX1, 1458.6]]) for (let x = a0 + 2; x < a1 - 1; x += 3) for (const z of [-641, -625]) box(x, z, 1.2, 0.6, FC - 0.04, FC, '#fbf7ea'); // light panels
  for (let x = 1411; x < 1457; x += 3) if (x < HX0 - 0.5 || x > HX1 + 0.5) box(x, (CZ0 + CZ1) / 2, 0.6, 1.2, FC - 0.04, FC, '#fbf7ea');
  // corridor walls with a door to each room (the doors stand open); the corridor runs from the west to the east wall
  for (const [a0, a1, dd] of [[1409.6, HX0, [1418.5]], [HX1, 1458.2, [1437, 1452]]]) for (const zw of [CZ0, CZ1]) {
    const cuts = [a0, ...dd.flatMap(d => [d - 0.85, d + 0.85]), a1];
    for (let i = 0; i < cuts.length; i += 2) { box((cuts[i] + cuts[i + 1]) / 2, zw, cuts[i + 1] - cuts[i], 0.2, F, FC, CON); sbox(cuts[i], zw - 0.1, cuts[i + 1], zw + 0.1, FC + 0.2); }
    for (const d of dd) { box(d, zw, 1.7, 0.2, F + 2.25, FC, CON); box(d + 0.8, zw + (zw === CZ0 ? -0.45 : 0.45), 0.06, 0.9, F, F + 2.2, '#6b4a33'); }
  }
  // corridor: a long noticeboard and a row of framed photographs of the college's alumni
  box(1440.5, CZ1 - 0.12, 4, 0.04, F + 1.0, F + 2.1, '#a07a50'); for (let i = 0; i < 9; i++) box(1438.8 + i * 0.42, CZ1 - 0.15, 0.3, 0.02, F + 1.2 + (i % 3) * 0.3, F + 1.45 + (i % 3) * 0.3, ['#f2efe6', '#f5e4a8', '#d8e6f0'][i % 3]);
  for (let x = 1411; x < 1423; x += 1.6) if (Math.abs(x - 1418.5) > 1.2) { box(x, CZ0 + 0.12, 0.9, 0.04, F + 1.3, F + 2.0, '#2b2f33'); box(x, CZ0 + 0.14, 0.75, 0.02, F + 1.37, F + 1.93, '#c9b79a'); }
  // the room names by their doors
  const label = (t, x, z, rot) => sign([[t, 120]], 0.6, 0.22, x, F + 2.05, z, rot);
  label('HIL 100', 1417.2, CZ0 + 0.11, 0); label('HIL 106', 1417.2, CZ1 - 0.11, Math.PI);
  label('LECTURE HALL', 1438.9, CZ0 + 0.11, 0); label('COMPUTER LAB', 1453.9, CZ0 + 0.11, 0);
  label('STUDENT LOUNGE', 1438.9, CZ1 - 0.11, Math.PI); label('HIL 120', 1453.9, CZ1 - 0.11, Math.PI);
  // the east rooms' dividing walls: the lecture hall and the computer lab north of the corridor, the lounge and a
  // seminar room south of it
  for (const [zA, zZ] of [[-651.2, CZ0], [CZ1, -613]]) { box(1446, (zA + zZ) / 2, 0.2, zZ - zA, F, FC, CON); sbox(1445.9, zA, 1446.1, zZ, FC + 0.2); }

  // furniture helpers (relative heights; solids reach up to just over the furniture)
  const chair = (x, z, a, col = '#2f3d5c') => { const ca = Math.cos(a), sa = Math.sin(a);
    box(x, z, 0.46, 0.46, F + 0.44, F + 0.5, col, a); box(x - sa * 0.21, z + ca * 0.21, 0.46, 0.06, F + 0.5, F + 0.95, col, a); box(x, z, 0.06, 0.06, F, F + 0.44, '#2b2f33'); };
  const desk = (x, z, w, d, a = 0, col = '#e9e4d8') => { box(x, z, w, d, F + 0.72, F + 0.76, col, a); for (const s of [-1, 1]) box(x + Math.cos(a) * s * (w / 2 - 0.1), z + Math.sin(a) * s * (w / 2 - 0.1), 0.06, d - 0.1, F, F + 0.72, '#2b2f33', a);
    const hw = Math.abs(Math.cos(a)) * w / 2 + Math.abs(Math.sin(a)) * d / 2, hd = Math.abs(Math.sin(a)) * w / 2 + Math.abs(Math.cos(a)) * d / 2; sbox(x - hw, z - hd, x + hw, z + hd, F + 0.8); };
  const board = (x, z, w, rot) => { const m = 0.02; box(x, z, rot ? 0.05 : w, rot ? w : 0.05, F + 0.9, F + 2.2, '#f4f4f2'); box(x, z, rot ? 0.08 : w + 0.1, rot ? w + 0.1 : 0.08, F + 0.85, F + 0.9, '#9aa0a6'); return m; };
  const screen = (x, z, w, rot) => box(x, z, rot ? 0.04 : w, rot ? w : 0.04, F + 1.3, F + 1.3 + w * 0.56, '#dfe6ec');
  // HIL 100 (north-west): seminar tables in rows facing a whiteboard and screen on the west wall
  board(1410.8, -641.5, 4.5, 1); screen(1410.9, -641.5, 2.8, 1);
  for (let r = 0; r < 4; r++) for (const z of [-645.8, -641.5, -637.2]) { const x = 1414 + r * 2.4; desk(x, z, 0.7, 2.6, 0); for (const dz of [-0.75, 0.05, 0.85]) chair(x + 0.65, z + dz, -Math.PI / 2); }
  desk(1411.9, -646.5, 1.6, 0.7, 0, '#8a6446'); chair(1411.9, -647.2, Math.PI);
  // HIL 106 (south-west): a case-study room, desks in a U round the front
  board(1410.8, -623, 5, 1); screen(1410.9, -623, 3, 1);
  for (let z = -628.6; z <= -617.6; z += 1.6) { desk(1421.8, z, 0.6, 1.5, 0); chair(1422.5, z, -Math.PI / 2); }
  for (let x = 1413.6; x <= 1419.6; x += 1.6) for (const [z, a] of [[-628.9, Math.PI], [-617.1, 0]]) { desk(x, z, 1.5, 0.6, 0); chair(x, z + (a ? -0.7 : 0.7), a); }
  // the lecture hall (north-east, west of the lab): rows of long desks facing a lectern and big screen on the east wall
  board(1445.7, -642.8, 5.5, 1); screen(1445.6, -642.8, 4.2, 1); box(1444.2, -647, 0.7, 0.6, F, F + 1.15, '#6b4a33'); sbox(1443.8, -647.3, 1444.6, -646.7, F + 1.2);
  for (let r = 0; r < 5; r++) for (const z of [-648, -642.8, -637.6]) { const x = 1434.4 + r * 1.85; desk(x, z, 0.55, 3.8, 0, '#d9cdb5'); for (let dz = -1.4; dz <= 1.41; dz += 0.7) chair(x - 0.6, z + dz, Math.PI / 2, '#7a1f2b'); }
  // the computer lab (north-east corner): benches of screens
  for (const z of [-648.2, -644.2, -640.2, -636.4]) for (const x of [1450.6, 1455]) { desk(x, z, 3.6, 0.8, 0, '#f2efe8'); for (const dx of [-1.2, 0, 1.2]) { box(x + dx, z - 0.15, 0.55, 0.04, F + 0.8, F + 1.15, '#1d1f22'); box(x + dx, z - 0.12, 0.08, 0.06, F + 0.76, F + 0.82, '#444'); chair(x + dx, z + 0.65, 0, '#3d3f44'); } }
  { const m = signPlane([['STOCK TICKER  ·  DJIA ▲ 0.8%  ·  S&P 500 ▲ 0.6%  ·  NASDAQ ▲ 1.1%', 44]], 8, 0.4, '#101418', '#5fe08a'); m.position.set(1452.3, base + F + 2.55, CZ0 - 0.13); m.rotation.y = Math.PI; extras.push(m); }
  // the student lounge (south-east, west part): sofas, armchairs, high tables along the window, a coffee bar
  const sofa = (x, z, w, a, col) => { const ca = Math.cos(a), sa = Math.sin(a); box(x, z, w, 0.9, F, F + 0.45, col, a); box(x - sa * 0.35, z + ca * 0.35, w, 0.2, F + 0.45, F + 0.9, col, a);
    const hw = Math.abs(ca) * w / 2 + Math.abs(sa) * 0.45, hd = Math.abs(sa) * w / 2 + Math.abs(ca) * 0.45; sbox(x - hw, z - hd, x + hw, z + hd, F + 0.7); };
  const ctable = (x, z) => { box(x, z, 1.1, 0.6, F + 0.38, F + 0.44, '#6b4a33'); box(x, z, 0.9, 0.4, F, F + 0.38, '#4a3426'); sbox(x - 0.55, z - 0.3, x + 0.55, z + 0.3, F + 0.5); };
  for (const [x, z] of [[1437, -627], [1441.5, -627], [1437, -621], [1441.5, -621]]) { ctable(x, z); sofa(x, z - 1.1, 2, 0, '#2f4e8f'); sofa(x, z + 1.1, 2, Math.PI, '#8e2d3c'); }
  for (let x = 1434.5; x < 1445; x += 2.2) { desk(x, -614.8, 1.2, 0.7, 0, '#8a6446'); for (const dx of [-0.35, 0.35]) { box(x + dx, -614.1, 0.4, 0.4, F + 0.75, F + 0.8, '#2b2f33'); box(x + dx, -614.1, 0.05, 0.05, F, F + 0.75, '#2b2f33'); } }
  box(1444.6, -629.6, 0.7, 3.2, F, F + 1.05, '#7a1f2b'); box(1444.6, -629.6, 0.85, 3.3, F + 1.05, F + 1.1, '#e9e4d8'); sbox(1444.2, -631.2, 1445, -628, F + 1.2);
  box(1445.75, -629.6, 0.06, 2.4, F + 1.6, F + 2.6, '#1e2326'); sign([['COFFEE CART', 60], ['Espresso · Tea · Snacks', 34]], 2.2, 0.7, 1445.7, F + 2.1, -629.6, -Math.PI / 2, '#1e2326', '#f3e3c0');
  // HIL 120 (south-east corner): a seminar room round one long table
  board(1458, -622, 4, 1); desk(1452.2, -622, 7, 1.6, 0, '#8a6446'); for (let dx = -3; dx <= 3.01; dx += 1) for (const s of [-1, 1]) chair(1452.2 + dx, -622 + s * 1.15, s > 0 ? 0 : Math.PI, '#3d3f44');

  const g = new THREE.Group();
  g.add(k.mesh(material, base));
  const glassGeo = new THREE.BufferGeometry(); glassGeo.setAttribute('position', new THREE.Float32BufferAttribute(glassPos, 3)); glassGeo.translate(0, base, 0); glassGeo.computeVertexNormals();
  g.add(new THREE.Mesh(glassGeo, new THREE.MeshBasicMaterial({ color: C.glass, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, fog: true })), ...extras);
  g.userData = { walls, floors: [{ ring, y: base + F }, ...stepFloors], ceiling: base + H - 0.5, keepClear: ZB.map((z, n) => [ex, z + (n ? 6 : -6), 5]) };
  return g;
}

// Hilton's east wing: the big round cooling fans that show from the air
export function hiltonEast({ building, material }) {
  const k = kit(), { box, add } = k, H = building.h;
  const [x0, z0, x1, z1] = building.box, cx = (x0 + x1) / 2;
  for (const z of [z0 + 8, z0 + 15, z0 + 22]) {
    box(cx, z, 5.6, 5.6, H, H + 1.6, C.unit);
    add(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 16).translate(cx, H + 1.75, z), C.fan);
    add(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 8).translate(cx, H + 1.9, z), C.unitDark);
  }
  box(cx, z1 - 6, 6, 5, H, H + 2.2, C.unitDark);
  gridFacade(k, building.rings[0], H);
  return k.mesh(material, building.base);
}

// St. Robert's Hall: clay-tile hip roof over the long north wing; the west block stays flat with a few units
export function stRoberts({ building, material }) {
  const k = kit(), { box, add } = k, H = building.h;
  hipRoof(add, 1526.3, -651, 1582, -632, H + 0.75, 5.2, C.tile, C.tileDark); // eave above the parapet
  box(1512, -622, 4, 3, H, H + 1.4, C.unit);
  box(1519, -640, 3, 2.4, H, H + 1.2, C.unitDark);
  return k.mesh(material, building.base);
}

// Von der Ahe: tilted solar panels in three blocks (satellite), a long blue skylight between them
export function vonDerAhe({ building, material, heightAt }) {
  const k = kit(), { add } = k, ring = building.rings[0], H = building.h + 0.2;
  const [x0, z0, x1, z1] = building.box, inner = offset(ring, -1.5);
  const blocks = [[1502, -575, 1517.5, -561], [1503, -551, 1519, -536], [1537.5, -567, 1579, -534]], sky = [1521, -563.5, 1535, -539];
  k.box((sky[0] + sky[2]) / 2, (sky[1] + sky[3]) / 2, sky[2] - sky[0], sky[3] - sky[1], H, H + 0.7, '#e9e6df'); k.box((sky[0] + sky[2]) / 2, (sky[1] + sky[3]) / 2, sky[2] - sky[0] - 0.6, sky[3] - sky[1] - 0.6, H + 0.7, H + 0.8, '#7fa6c4');
  for (let x = sky[0] + 1.6; x < sky[2] - 0.5; x += 1.6) k.box(x, (sky[1] + sky[3]) / 2, 0.08, sky[3] - sky[1] - 0.6, H + 0.8, H + 0.84, '#dfe6ea');
  for (let z = z0 + 2; z < z1 - 1; z += 2.6) for (let x = x0 + 2; x < x1 - 1; x += 4.2) {
    if (!blocks.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)) continue;
    if (!inside([inner], x - 1.8, z) || !inside([inner], x + 1.8, z) || !inside([inner], x, z + 1)) continue;
    add(new THREE.BoxGeometry(4.0, 0.06, 1.9).rotateX(-0.22).translate(x, H + 0.85, z), C.panel);
    add(new THREE.BoxGeometry(3.9, 0.5, 0.08).translate(x, H + 0.4, z + 0.8), C.frame);
  }
  // The walls (Street View, aerial). East, south and west: the original block, white piers every ~6.5 m framing tall
  // brown brick panels above a band, a glazed ground floor below, a white cornice. North, on Palm Walk: the newer
  // addition, white stucco with a recessed glass ground floor under a deep white canopy on slim columns, a ribbon of
  // glass above, tall tan-brick stair towers banded in white, and the entrance with its steps, ramp and name.
  const out = offset(ring, 0.18), top = building.h, grp = new THREE.Group(), brick = '#9a7457'; let lobbyName = null;
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 5) continue;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz, nz = -ux;
    const at = (t, w, d, y0, y1, col, o = 0) => add(new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0).rotateY(-ang).translate(a[0] + ux * t + nx * o, 0, a[1] + uz * t + nz * o), col);
    if (nz < -0.7) {                                    // north: the addition
      at(L / 2, L + 0.4, 0.3, 4.1, top + 0.3, C.white); at(L / 2, L + 0.4, 0.3, 0, 0.3, C.white);
      at(L / 2, L, 0.1, 0.3, 4.1, '#33434c', 0.05); for (let t = 0.75; t < L; t += 1.5) at(t, 0.08, 0.2, 0.3, 4.1, '#cfd3d4', 0.12);   // glass ground floor under the canopy
      at(L / 2, L + 0.6, 2.6, 3.5, 4.1, C.white, 1.2); at(L / 2, L + 0.6, 0.12, 3.3, 4.1, '#e9e6df', 2.5);                       // canopy
      for (let t = 2; t < L - 1; t += 6) at(t, 0.22, 0.22, 0, 3.5, C.white, 2.2);
      at(L / 2, L - 1, 0.1, 4.9, 7.9, '#4f6676', 0.22); for (let t = 0.5; t < L; t += 1.8) at(t, 0.1, 0.2, 4.9, 7.9, C.white, 0.3);  // upper ribbon
    } else {                                            // the original block
      const n = Math.max(1, Math.round(L / 6.5)), s = L / n;
      for (let j = 0; j <= n; j++) at(j * s, 0.55, 0.5, 0, top + 0.1, C.white);
      const east = nx > 0.7 && L > 30;                  // the mall front: the main entrance in the fourth bay, a blank white bay south of it
      for (let j = 0; j < n; j++) { const t = (j + 0.5) * s; at(t, s - 0.6, 0.3, 4.2, top - 0.7, '#a98263');
        if (east && j == 3) { at(t, s - 0.6, 0.3, 0.3, 3.6, '#e9e5dd', -1.6); at(t, s - 1.2, 0.3, 1.1, 3.0, '#262f35', -1.5);   // recessed lobby doors
          for (let q = -2; q <= 2; q++) at(t + q * 1.1, 0.08, 0.35, 1.1, 3.0, '#aeb3b5', -1.45);
          at(t, s - 0.6, 1.9, 3.0, 3.6, C.white, -0.8); at(t, s - 0.6, 0.12, 3.6, 4.2, C.white, 0.05);
          at(t - s / 2 + 0.55, 0.3, 1.8, 0, 3.6, C.white, -0.8); at(t + s / 2 - 0.55, 0.3, 1.8, 0, 3.6, C.white, -0.8);   // reveals
          lobbyName = [a[0] + ux * t + nx * 0.14, a[1] + uz * t + nz * 0.14, ang]; }
        else if (east && j == 4) at(t, s - 0.6, 0.3, 0.3, 3.6, C.white);
        else at(t, s - 0.6, 0.3, 0.3, 3.6, '#2f3d45'); }
      at(L / 2, L + 0.5, 0.55, 3.6, 4.2, C.white); at(L / 2, L + 0.5, 0.6, top - 0.7, top + 0.2, C.white); } }
  // brick stair towers on the north side, standing proud and above the roof, banded in white
  for (const [x, z, w, d] of [[1559, -567.5, 6.5, 5], [1529.5, -575.5, 5, 6]]) {
    add(new THREE.BoxGeometry(w, top + 2.6, d).translate(x, (top + 2.6) / 2, z), brick);
    for (const y of [4.1, 8.2]) add(new THREE.BoxGeometry(w + 0.12, 0.45, d + 0.12).translate(x, y, z), C.white);
    add(new THREE.BoxGeometry(w + 0.2, 0.35, d + 0.2).translate(x, top + 2.7, z), C.white); }
  // the side entrance off Palm Walk (Street View): a raised terrace along the glazed ground floor behind a glass
  // guard rail, broad steps down to the walk, a ramp behind a concrete sign wall rising from the west, and deep beds of
  // white-flowering shrubs, bromeliads and big-leaved philodendrons under tall Norfolk Island pines
  { const B = building.base, gy = (x, z) => (heightAt ? heightAt(x, z) : B) - B, glass = '#b9d0d6', rail = '#aeb3b5', conc = '#cdc8bd';
    const tz0 = -566.4, tz1 = -571.6, tx0 = 1541.5, tx1 = 1577.6, ex = 1552, top0 = 0.02;
    add(new THREE.BoxGeometry(tx1 - tx0, 1.6, tz0 - tz1).translate((tx0 + tx1) / 2, top0 - 0.8, (tz0 + tz1) / 2), C.stepTop);   // the terrace
    add(new THREE.BoxGeometry(tx1 - tx0, 0.3, 0.3).translate((tx0 + tx1) / 2, top0 - 0.12, tz1 + 0.15), conc);
    for (let x = tx0 + 0.2; x < tx1 - 0.2; x += 1.6) { if (Math.abs(x + 0.8 - ex) < 3.4) continue;                                // glass guard rail
      add(new THREE.BoxGeometry(1.5, 0.95, 0.04).translate(x + 0.8, top0 + 0.5, tz1 + 0.2), glass); }
    add(new THREE.BoxGeometry(tx1 - tx0, 0.06, 0.08).translate((tx0 + tx1) / 2, top0 + 1.0, tz1 + 0.2), rail);
    // steps down to the walk
    const g0 = gy(ex, tz1 - 3), n = Math.max(2, Math.ceil((top0 - g0) / 0.16)), R = (top0 - g0) / n;
    for (let i = 0; i < n; i++) add(new THREE.BoxGeometry(6, top0 - g0 - R * i + 0.3, 0.4).translate(ex, g0 + (top0 - g0 - R * i) / 2 - 0.15, tz1 - 0.2 - i * 0.4), C.step);
    for (const dx of [-3.1, 0, 3.1]) { const L = n * 0.4, sl = Math.atan2(top0 - g0, L);
      add(new THREE.BoxGeometry(0.05, 0.05, L + 0.6).rotateX(-sl).translate(ex + dx, (top0 + g0) / 2 + 0.95, tz1 - L / 2), rail);
      for (const t of [0, 1]) add(new THREE.BoxGeometry(0.05, 0.95, 0.05).translate(ex + dx, (t ? g0 : top0) + 0.47, tz1 - (t ? L : 0)), rail); }
    // the ramp from the west, behind the sign wall
    { const za = -573.4, xa = 1534, xb = 1546.2, r0 = gy(xa, za), L = xb - xa, sl = Math.atan2(top0 - r0, L);
      add(new THREE.BoxGeometry(L, 0.3, 1.9).rotateZ(sl).translate((xa + xb) / 2, (r0 + top0) / 2 - 0.15, za), C.stepTop);
      add(new THREE.BoxGeometry(3.4, 1.6, 2.2).translate(xb + 1.6, top0 - 0.8, za - 0.1), C.stepTop);                          // landing onto the terrace
      for (const dz of [-1.0, 1.0]) { add(new THREE.BoxGeometry(L, 0.05, 0.05).rotateZ(sl).translate((xa + xb) / 2, (r0 + top0) / 2 + 0.95, za + dz), rail);
        for (let t = 0; t <= L; t += 2) add(new THREE.BoxGeometry(0.05, 0.95, 0.05).translate(xa + t, r0 + (top0 - r0) * t / L + 0.47, za + dz), rail); }
      const ws = gy(1540, -575.3);
      add(new THREE.BoxGeometry(11, 1.5, 0.45).translate(1540.5, ws + 0.55, -575.3), conc);                                       // the sign wall
      add(new THREE.BoxGeometry(11.2, 0.08, 0.55).translate(1540.5, ws + 1.32, -575.3), '#bdb7ab');
      grp.userData.signWall = [1540.5, B + ws + 0.85, -575.56]; }
    // planting beds along the front, either side of the entrance
    const shrub = (x, z, kind) => { const y = gy(x, z), r = 0.55 + ((x * 7 + z * 3) % 1 + 1) % 1 * 0.35;
      if (kind === 0) { add(new THREE.IcosahedronGeometry(r, 0).scale(1.1, 0.9, 1.1).translate(x, y + r * 0.8, z), '#a9bd8a');                 // white-flowering
        add(new THREE.IcosahedronGeometry(r * 0.5, 0).translate(x + 0.2, y + r * 1.35, z - 0.15), '#eef0e2'); }
      else if (kind === 1) for (let j = 0; j < 5; j++) add(new THREE.ConeGeometry(0.08, 0.9, 4).rotateZ(Math.cos(j * 1.3) * 0.5).rotateX(Math.sin(j * 1.3) * 0.5).translate(x, y + 0.4, z), j % 2 ? '#c4572e' : '#b23a2a');   // bromeliad / cordyline
      else { for (let j = 0; j < 4; j++) add(new THREE.BoxGeometry(1.0, 0.05, 0.55).rotateZ(0.35).rotateY(j * 1.57).translate(x + Math.cos(j * 1.57) * 0.4, y + 0.55, z - Math.sin(j * 1.57) * 0.4), '#2f5a2c'); } };   // philodendron
    const bed = (x0, x1, z0, z1) => { const y = gy((x0 + x1) / 2, (z0 + z1) / 2);
      add(new THREE.BoxGeometry(x1 - x0, 0.5, Math.abs(z1 - z0)).translate((x0 + x1) / 2, y - 0.15, (z0 + z1) / 2), '#6e5641');
      add(new THREE.BoxGeometry(x1 - x0, 0.45, 0.2).translate((x0 + x1) / 2, y - 0.02, Math.min(z0, z1)), conc);
      let i = 0; for (let x = x0 + 0.7; x < x1 - 0.4; x += 1.1) for (let z = Math.min(z0, z1) + 0.6; z < Math.max(z0, z1) - 0.3; z += 1.2) shrub(x, z, (i++ * 7 + Math.round(x)) % 3); };
    bed(1505.5, 1526, -583.2, -579.6); bed(1527.5, 1540, -578.6, -575.9); bed(1557.5, 1577.5, -575.4, -571.9); bed(1541.6, 1547.8, -575.1, -574.6);
    const norfolk = (x, z, H) => { const y = gy(x, z); add(new THREE.CylinderGeometry(0.16, 0.32, H, 7).translate(x, y + H / 2, z), '#6a5a48');
      for (let i = 0; i < 7; i++) { const yy = y + H * 0.35 + i * H * 0.09, r = 2.6 - i * 0.32;
        add(new THREE.CylinderGeometry(r * 0.15, r, 0.55, 8).translate(x, yy, z), i % 2 ? '#2f5531' : '#36603a'); } };
    norfolk(1531, -577.2, 15); norfolk(1563.5, -573.6, 17); norfolk(1575, -573.8, 14); norfolk(1514, -581.4, 13); }
  // more of what the photos show round the building (heights relative to its base)
  { const B = building.base, gy = (x, z) => (heightAt ? heightAt(x, z) : B) - B;
    const door = (x, z, rotY, w = 3) => { const m = (g, col) => add(g.rotateY(rotY).translate(x, gy(x, z), z), col);
      m(new THREE.BoxGeometry(w + 0.6, 3.1, 0.3).translate(0, 1.55, 0), C.white); m(new THREE.BoxGeometry(w, 2.6, 0.34).translate(0, 1.3, 0), '#26313a');
      m(new THREE.BoxGeometry(0.06, 2.6, 0.4).translate(0, 1.3, 0), '#aeb3b5'); for (const d of [-0.25, 0.25]) m(new THREE.BoxGeometry(0.04, 0.7, 0.44).translate(d, 1.15, 0), '#d8dbdc');
      m(new THREE.BoxGeometry(w + 1.6, 0.18, 2.2).translate(0, 3.2, 0.9), C.white); m(new THREE.BoxGeometry(w + 1.2, 0.12, 2).translate(0, 0.06, 1.1), C.step); };
    door(1559, -570.1, Math.PI); door(1529.5, -578.6, Math.PI, 2.2);                   // doors out of the two stair towers onto Palm Walk
    door(1503.9, -537, -Math.PI / 2); door(1550, -514.6, 0);                 // west door and south door
    // ramp up the east face beside the steps, with rails, from the walk to the lobby landing
    { const xr = 1580.6, za = -532, zb = -541.8, r0 = gy(xr, za), r1 = gy(1579.3, -544.4) + 1.15;
      const L = Math.abs(zb - za), sl = Math.atan2(r1 - r0, L);
      add(new THREE.BoxGeometry(1.8, 0.25, L).rotateX(sl).translate(xr, (r0 + r1) / 2 - 0.1, (za + zb) / 2), C.step);
      add(new THREE.BoxGeometry(0.25, 0.6, L).rotateX(sl).translate(xr + 1.0, (r0 + r1) / 2 + 0.2, (za + zb) / 2), '#cfcbc2');
      for (const dx of [-0.85, 0.85]) { add(new THREE.BoxGeometry(0.05, 0.05, L).rotateX(sl).translate(xr + dx, (r0 + r1) / 2 + 0.95, (za + zb) / 2), '#aeb3b5');
        for (let t = 0; t <= L; t += 1.8) add(new THREE.BoxGeometry(0.05, 0.95, 0.05).translate(xr + dx, r0 + (r1 - r0) * t / L + 0.47, za - t), '#aeb3b5'); } }
    // steps down from the west door, with steel rails
    { const y = gy(1501, -537); for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.34, 0.16 * (6 - i), 4).translate(1501.6 - i * 0.34, y + 0.08 * (6 - i) - 0.1, -537), C.step);
      for (const dz of [-1.9, 1.9]) { add(new THREE.BoxGeometry(2.2, 0.05, 0.05).rotateZ(0.42).translate(1500.75, y + 1.35, -537 + dz), '#aeb3b5');
        for (const dx of [-0.9, 0.9]) add(new THREE.BoxGeometry(0.05, 1, 0.05).translate(1500.75 + dx, y + 0.5 + dx * 0.45, -537 + dz), '#aeb3b5'); } }
    // shade trees and hedges round the south and west sides, ficus by the east front
    const tree = (x, z, s) => { const y = gy(x, z);
      add(new THREE.CylinderGeometry(0.28 * s, 0.4 * s, 3.6 * s, 7).translate(x, y + 1.8 * s, z), '#6b5a46');
      for (let j = 0; j < 4; j++) { const q = j * 1.7 + x * 0.37; add(new THREE.IcosahedronGeometry(2.4 * s, 0).scale(1.15, 0.75, 1.15).translate(x + Math.cos(q) * 1.4 * s, y + (4.6 + (j % 2) * 0.8) * s, z + Math.sin(q) * 1.4 * s), j % 2 ? '#4f6e36' : '#5d7d3f'); } };
    for (let x = 1536; x < 1568; x += 8) if (Math.abs(x - 1550) > 3) tree(x, -510.5, 0.95 + ((x * 3) % 2) * 0.1);
    for (const x of [1509, 1518, 1527]) tree(x, -525.5, 0.9);
    for (let z = -533; z > -578; z -= 9) tree(1496.8, z, 0.9);
    for (const z of [-520, -527]) tree(1583, z, 1.05);
    tree(1585.5, -558, 1.15); tree(1589, -526, 1.1);
    { const x = 1584.2, z = -551.5, y = gy(x, z), H = 16; add(new THREE.CylinderGeometry(0.16, 0.32, H, 7).translate(x, y + H / 2, z), '#6a5a48');
      for (let i = 0; i < 7; i++) add(new THREE.CylinderGeometry(0.4, 2.6 - i * 0.32, 0.55, 8).translate(x, y + H * 0.35 + i * H * 0.09, z), i % 2 ? '#2f5531' : '#36603a'); }
    for (let z = -564; z < -551; z += 1.6) { const y = gy(1580.4, z); add(new THREE.IcosahedronGeometry(0.75, 0).scale(1, 0.8, 1.1).translate(1580.4, y + 0.55, z), z % 3.2 < 1.6 ? '#5f7d43' : '#a9bd8a'); }
    for (let x = 1533; x < 1567; x += 2.2) if (Math.abs(x - 1550) > 2.6) { const z = -513.4, y = gy(x, z); add(new THREE.BoxGeometry(2.25, 1.1, 1.1).translate(x, y + 0.45, z), '#4a6a35'); } }
  grp.add(k.mesh(material, building.base));
  // the building's name along the canopy fascia
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#8f8b83'; x.font = 'bold 40px Helvetica, Arial, sans-serif'; x.textBaseline = 'middle'; if (x.letterSpacing !== undefined) x.letterSpacing = '6px';
    x.fillText('CHARLES VON DER AHE BUILDING', 30, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 0.7).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    m.position.set(1552, building.base + 3.75, -569.3); grp.add(m);
    if (grp.userData.signWall) { const [sx, sy, sz] = grp.userData.signWall, m3 = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 0.4).rotateY(Math.PI), m.material); m3.position.set(sx, sy, sz); grp.add(m3); }
    if (lobbyName) { const m2 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.36).rotateY(Math.PI / 2), m.material); m2.position.set(lobbyName[0] + 0.02, building.base + 3.3, lobbyName[1]); grp.add(m2); } }
  return grp;
}

// Lawton Plaza: the Drollinger Family Stage on the lawn's east edge (in place of its map box): a raised stage under a
// thin white floating canopy on clusters of slender columns, a black lighting grid under it, hung speakers, black side
// curtains and a row of flags either side; behind it (east) a bosque of small trees in planters edged with timber
// benches, a line of bollards and a band of ornamental grasses along the south of the lawn. From photos.
function stageTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#7d7a73'; x.font = 'bold 40px Helvetica, Arial, sans-serif'; x.textBaseline = 'middle';
  if (x.letterSpacing !== undefined) x.letterSpacing = '6px';
  x.fillText('DROLLINGER FAMILY STAGE', 12, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function lawtonPlaza({ building, material, heightAt }) {
  const k = kit(), { box, add, prism } = k, ring = building.rings[0], y0 = building.base;
  const g0 = (x, z) => heightAt(x, z) - y0, grp = new THREE.Group();
  // stage: concrete plinth with a step on the lawn side, dark deck
  const SX0 = 1447.5, SX1 = 1461, SZ0 = -570, SZ1 = -553, SH = 0.6, sg = Math.min(g0(SX0, SZ0), g0(SX0, SZ1), g0(SX1, SZ0), g0(SX1, SZ1));
  box((SX0 + SX1) / 2, (SZ0 + SZ1) / 2, SX1 - SX0, SZ1 - SZ0, sg - 0.8, SH - 0.05, '#c9c4ba');
  box((SX0 + SX1) / 2 + 0.6, (SZ0 + SZ1) / 2, SX1 - SX0 - 1.6, SZ1 - SZ0 - 1.2, SH - 0.05, SH, '#2a2b2d');
  box(SX0 - 0.6, (SZ0 + SZ1) / 2, 1.2, SZ1 - SZ0 - 2, sg - 0.5, SH / 2, '#d3cec4');
  // canopy: a thin white plate with a tapered edge, overhanging the stage on every side; black grid under it
  const CX0 = 1443.5, CX1 = 1465, CZ0 = -577, CZ1 = -546, CY = 7.6;
  box((CX0 + CX1) / 2, (CZ0 + CZ1) / 2, CX1 - CX0, CZ1 - CZ0, CY, CY + 0.6, '#f3f1ec');
  box((SX0 + SX1) / 2, (SZ0 + SZ1) / 2, SX1 - SX0 + 2, SZ1 - SZ0 + 2, CY - 0.6, CY - 0.02, '#1d1e20');
  for (let x = SX0 - 1 + 1.5; x < SX1 + 1; x += 1.5) box(x, (SZ0 + SZ1) / 2, 0.08, SZ1 - SZ0 + 2, CY - 0.64, CY - 0.6, '#5a5c60');
  for (let z = SZ0 - 1 + 1.5; z < SZ1 + 1; z += 1.5) box((SX0 + SX1) / 2, z, SX1 - SX0 + 2, 0.08, CY - 0.64, CY - 0.6, '#5a5c60');
  // columns: slender silver posts in a front and a back line, paired
  for (const x of [SX0 + 0.5, SX1 - 0.5]) for (let z = SZ0 - 2; z <= SZ1 + 2.01; z += 3.8) for (const dz of [0, 0.5])
    add(new THREE.CylinderGeometry(0.09, 0.09, CY - SH, 8).translate(x, SH + (CY - SH) / 2, z + dz), '#c8ccd0');
  // speakers hung at the front corners, curtains at the back corners
  for (const z of [SZ0 + 0.5, SZ1 - 0.5]) box(SX0 + 0.4, z, 0.6, 0.7, CY - 3.0, CY - 0.7, '#161616');
  for (const z of [SZ0 + 0.8, SZ1 - 0.8]) box(SX1 - 1, z, 0.25, 1.4, SH, CY - 0.6, '#1f2022');
  box(SX1 - 0.3, (SZ0 + SZ1) / 2, 0.15, SZ1 - SZ0 - 4, SH, 3.2, '#2b3a2c'); // a dark screen hedge behind the stage
  // flags either side of the stage
  const FL = ['#c8102e', '#1f4e9c', '#f2c230', '#2e8b57', '#ffffff', '#e05a1c', '#6a3d9a'];
  for (const zz of [-581, -542]) for (let i = 0; i < 7; i++) { const x = 1447 + i * 2.2, z = zz, g = g0(x, z);
    add(new THREE.CylinderGeometry(0.04, 0.05, 5.5, 5).translate(x, g + 2.75, z), '#d9d9d9');
    box(x + 0.6, z, 1.2, 0.03, g + 4.4, g + 5.3, FL[(i + (zz > -560 ? 3 : 0)) % FL.length]); }

  // the wide concrete walk between the lawn and the trees, scored into slabs
  for (let z = -586; z < -538; z += 2.4) { const x = 1464.2, g = g0(x, z + 1.2); box(x, z + 1.2, 4.4, 2.36, g - 0.4, g + 0.07, '#cfcbc3'); }
  // behind the stage: a grid of small trees in planters edged with timber benches, bollards
  for (let ix = 0; ix < 3; ix++) for (let iz = 0; iz < 6; iz++) {
    const x = 1469 + ix * 5, z = -577 + iz * 5.2, g = g0(x, z);
    box(x, z, 4, 4.2, g - 0.3, g + 0.1, '#4a3d31');                                   // bed
    for (const [dx, dz, w, d] of [[0, -2.2, 4.2, 0.5], [0, 2.2, 4.2, 0.5]]) box(x + dx, z + dz, w, d, g - 0.2, g + 0.45, (ix + iz) % 2 ? '#6b5441' : '#5d4838');
    for (let t = 0; t < 2; t++) { const tx = x + (t ? 1 : -1), tz = z + (t ? 0.6 : -0.6), h = 4.5 + hash(tx, tz) * 1.2;
      add(new THREE.CylinderGeometry(0.1, 0.13, h, 5).translate(tx, g + h / 2, tz), '#6d5a44');
      add(new THREE.IcosahedronGeometry(1.7, 0).scale(1.2, 0.8, 1.2).translate(tx, g + h + 0.3, tz), t ? '#6f8f3e' : '#5f8236'); }
    add(new THREE.IcosahedronGeometry(0.7, 0).scale(1.4, 0.5, 1.4).translate(x, g + 0.25, z), '#4f6b33');
  }
  for (let z = -578; z <= -548; z += 2.5) { const x = 1485, g = g0(x, z); add(new THREE.CylinderGeometry(0.16, 0.16, 0.95, 8).translate(x, g + 0.47, z), '#1e1f21'); }
  // ornamental grasses in a long band along the south of the lawn, east of the seating
  for (let x = 1455; x < 1482; x += 1.1) { const z = -540.5 + (hash(x, 1) - 0.5) * 0.6, g = g0(x, z);
    add(new THREE.ConeGeometry(0.75, 1.5 + hash(x, 2) * 0.5, 5).translate(x, g + 0.8, z), hash(x, 3) > 0.5 ? '#a8946a' : '#93835e'); }

  // seating (satellite): ten broad steps of grass climbing south-west from the lawn, each with a white concrete seat edge.
  // They fan out from a point at the lawn's south-east corner: P is the edge along the lawn, Q the top edge.
  const P = [[1404, -575], [1406.5, -563], [1412, -554], [1423, -547.5], [1440, -543.5], [1459, -540.5]], Q = [[1384.5, -565], [1387, -554], [1396, -546.5], [1411, -541.5], [1434, -540], [1458, -539.6]];
  const curve = (pts, t) => { const n = pts.length - 1, u = Math.min(n - 1e-6, t * n), i = Math.floor(u), f = u - i, g = q => pts[Math.max(0, Math.min(n, q))], c = d => { const a = g(i - 1)[d], b = g(i)[d], e = g(i + 1)[d], h = g(i + 2)[d]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - h) * f * f + (3 * b - a - 3 * e + h) * f * f * f); }; return [c(0), c(1)]; };
  const mid = (r, t) => { const a = curve(P, t), b = curve(Q, t); return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]; };
  const ROWS = 10, N = 26, seats = [], quad = (a, b, c, d, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c], 3)); g.computeVertexNormals(); add(g, col); };
  const level = r => g0(1412, -556) + 0.12 + (r + 1) * 0.33;
  for (let r = 0; r < ROWS; r++) { const y = level(r);
    for (let i = 0; i < N; i++) { const t0 = i / N * 0.94, t1 = (i + 1) / N * 0.94, a = mid(r / ROWS, t0), b = mid(r / ROWS, t1), c = mid((r + 1) / ROWS, t1), d = mid((r + 1) / ROWS, t0), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], r % 2 ? '#7f9f50' : '#86a856');
      box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + 0.12, 0.5, y - 1.4, y + 0.06, '#eeeae1', Math.atan2(b[1] - a[1], b[0] - a[0]));
      if (i % 2 === 0) { const e = mid(r / ROWS, (i + 2) / N * 0.94), f = mid((r + 1) / ROWS, (i + 2) / N * 0.94); seats.push({ ring: [a, e, f, d], y: y0 + y }); } } }
  // the back wall and a planted bank of low shrubs behind the top step
  for (let i = 0; i < N; i++) { const a = mid(1, i / N * 0.94), b = mid(1, (i + 1) / N * 0.94), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, y = level(ROWS - 1);
    box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + 0.12, 0.5, Math.min(y, g0(...a)) - 1.2, y + 0.4, '#e4dfd4', Math.atan2(b[1] - a[1], b[0] - a[0]));
    for (const o of [1.4, 2.8, 4.2]) { const x = a[0] + nx * o, z = a[1] + nz * o, g = g0(x, z); add(new THREE.IcosahedronGeometry(0.75, 0).scale(1.2, 0.75, 1.2).translate(x, Math.max(g, y - o * 0.6) + 0.2, z), o === 2.8 ? '#a8946a' : C.shrub); } }
  grp.add(k.mesh(material, y0));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.5).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: stageTexture(), transparent: true, toneMapped: false, depthWrite: false }));
  sign.position.set(1443.45, y0 + 7.9, -561.5); grp.add(sign);
  // walk onto the stage (no footprint collision: it is open on every side)
  grp.userData = { walls: [], floors: [{ ring: [[1447.5, -570], [1461, -570], [1461, -553], [1447.5, -553]], y: y0 + 0.6 }, { ring: [[1446.3, -569], [1447.5, -569], [1447.5, -554], [1446.3, -554]], y: y0 + 0.3 }, ...seats] };
  return grp;
}
