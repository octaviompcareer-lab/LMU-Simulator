// landmarks/foley.js: the Foley Building, LMU's 1960s white pavilion on its reflecting pool. A three-storey block of
// white fluted panels with small window slots and a tall dark glass entry slot in each face stands inside a ring of
// slender white columns that rise into pointed arches under a thin flat roof slab; the roof's deep fascia is pierced
// by a row of openings. A raised white planter of agaves runs round the base. From Street View.
// Also the coffee stand south-west of the pool: a small cart under a teal pyramid awning, on brick pavers.
import * as THREE from 'three';
import { kit } from './kit.js';

const WHITE = '#f3f0e9', FIN = '#e4e0d6', SLOT = '#3a4448', GLASS = '#2f3f48';

export default function foley({ building, material }) {
  const k = kit(), { box, add, plate, pointed } = k;
  const [x0, z0, x1, z1] = building.box, H = 11.5, IN = 2.8;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const a0 = x0 + IN, a1 = x1 - IN, b0 = z0 + IN, b1 = z1 - IN;

  box(cx, cz, x1 - x0 + 0.6, z1 - z0 + 0.6, -0.6, 0.06, '#d8d3c8');          // paving under the arcade
  box(cx, cz, a1 - a0, b1 - b0, 0, H - 0.4, WHITE);                           // the block

  // the four faces of the block: s runs along the face, f is the face line, n its outward side
  const faces = [{ ax: 'x', s0: a0, s1: a1, f: b0, n: -1 }, { ax: 'x', s0: a0, s1: a1, f: b1, n: 1 },
                 { ax: 'z', s0: b0, s1: b1, f: a0, n: -1 }, { ax: 'z', s0: b0, s1: b1, f: a1, n: 1 }];
  const at = (F, s, off) => F.ax === 'x' ? [s, F.f + F.n * off] : [F.f + F.n * off, s];
  const slab = (F, s, off, w, d, y0, y1, col) => { const [x, z] = at(F, s, off); box(x, z, F.ax === 'x' ? w : d, F.ax === 'x' ? d : w, y0, y1, col); };
  for (const F of faces) {
    const L = F.s1 - F.s0, mid = (F.s0 + F.s1) / 2, bays = Math.max(3, Math.round(L / 4.6)), bw = L / bays;
    for (let s = F.s0 + 0.45; s < F.s1 - 0.3; s += 0.9) slab(F, s, 0.06, 0.3, 0.14, 0.9, H - 0.6, FIN);   // fluting
    slab(F, mid, 0.12, 3.0, 0.25, 0, H - 1.0, GLASS);                                                   // entry slot
    for (let i = 0; i < bays; i++) { const s = F.s0 + (i + 0.5) * bw; if (Math.abs(s - mid) < 2.5) continue;
      for (const [y, on] of [[2.0, i % 2 === 0], [5.6, true], [8.8, true]]) { if (!on) continue;
        for (const d of [-0.5, 0, 0.5]) slab(F, s + d, 0.15, 0.3, 0.12, y, y + 1.3, SLOT); } }        // window slots
    // the planter along the base, with agaves, broken at the entry
    for (const [p0, p1] of [[F.s0, mid - 2.4], [mid + 2.4, F.s1]]) {
      slab(F, (p0 + p1) / 2, 0.7, p1 - p0, 1.4, 0, 0.85, WHITE);
      for (let s = p0 + 0.8; s < p1 - 0.4; s += 1.6) { const [x, z] = at(F, s, 0.7);
        for (let j = 0; j < 5; j++) add(new THREE.ConeGeometry(0.1, 0.8, 3).translate(0, 0.4, 0).rotateZ(0.55).rotateY(j * 1.26 + s).translate(x, 0.85, z), j % 2 ? '#3f5f3c' : '#4f6d44'); }
    }
  }

  // the arcade: slender columns rising into pointed arches, one plate per bay along each side of the footprint
  const A = H, t = 0.3, C = 0.42;
  const bay = (b) => { const w = b - C, inner = pointed(w, A - 0.45, A * 0.6, 10);
    return [[-b / 2, 0], [-b / 2, A], [b / 2, A], [b / 2, 0], ...inner.slice(1), [-w / 2, 0]]; };
  for (const [s0, s1, f, ax] of [[x0, x1, z0, 'x'], [x0, x1, z1, 'x'], [z0, z1, x0, 'z'], [z0, z1, x1, 'z']]) {
    const n = Math.max(3, Math.round((s1 - s0) / 4.7)), b = (s1 - s0) / n, pts = bay(b);
    for (let i = 0; i < n; i++) { const s = s0 + (i + 0.5) * b;
      if (ax === 'x') plate(pts, t, s, 0, f - t / 2, 0, WHITE); else plate(pts, t, f - t / 2, 0, s, Math.PI / 2, WHITE); }
  }

  // the roof: a thin slab overhanging the arcade, with a deep fascia pierced by a row of openings
  const O = 1.4, rx0 = x0 - O, rx1 = x1 + O, rz0 = z0 - O, rz1 = z1 + O;
  box(cx, cz, rx1 - rx0, rz1 - rz0, H, H + 0.3, WHITE);
  for (const [x, z, w, d] of [[cx, rz0, rx1 - rx0, 0.3], [cx, rz1, rx1 - rx0, 0.3], [rx0, cz, 0.3, rz1 - rz0], [rx1, cz, 0.3, rz1 - rz0]])
    box(x, z, w, d, H - 0.5, H + 0.9, WHITE);
  for (let x = rx0 + 0.6; x < rx1 - 0.4; x += 0.62) for (const z of [rz0 - 0.16, rz1 + 0.16]) box(x, z, 0.32, 0.04, H - 0.25, H + 0.55, '#a9b3b8');
  for (let z = rz0 + 0.6; z < rz1 - 0.4; z += 0.62) for (const x of [rx0 - 0.16, rx1 + 0.16]) box(x, z, 0.04, 0.32, H - 0.25, H + 0.55, '#a9b3b8');

  box(cx, cz, rx1 - rx0 - 0.5, rz1 - rz0 - 0.5, H + 0.3, H + 0.42, '#b9b7b0');                                                   // the roof itself: grey concrete
  return k.mesh(material, building.base);
}

// the coffee stand (the small map building just south-west of Foley's pool)
export function coffeeStand({ building, material }) {
  const k = kit(), { box, add } = k, [x0, z0, x1, z1] = building.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const w = x1 - x0, d = z1 - z0;
  for (let x = x0 - 3; x < x1 + 3; x += 1) for (let z = z0 - 3; z < z1 + 3; z += 1)                 // brick pavers
    box(x + 0.5, z + 0.5, 0.97, 0.97, -0.5, 0.05, ((Math.floor(x) + Math.floor(z)) & 1) ? '#8f7f77' : '#9a8a80');
  box(cx, cz, w - 1.2, d - 1.6, 0.05, 1.0, '#7c2f3a');                                                // the cart: a maroon base
  box(cx, cz, w - 1.1, d - 1.5, 1.0, 1.08, '#d9d2c3');                                                // counter
  box(cx, cz, w - 1.3, d - 1.7, 1.08, 2.2, '#e8e0cc');                                                // display cases
  for (const [x, z, ww, dd] of [[cx, cz - (d - 1.7) / 2 - 0.02, w - 1.5, 0.04], [cx, cz + (d - 1.7) / 2 + 0.02, w - 1.5, 0.04]])
    box(x, z, ww, dd, 1.2, 2.05, '#9fb7bd');                                                            // glass
  for (const [x, z] of [[x0 + 0.5, z0 + 0.5], [x1 - 0.5, z0 + 0.5], [x0 + 0.5, z1 - 0.5], [x1 - 0.5, z1 - 0.5]])
    box(x, z, 0.1, 0.1, 0, 2.6, '#e9e6df');                                                             // awning posts
  add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).scale(w + 0.8, 1.3, d + 0.8).translate(cx, 2.6 + 0.65, cz), '#2f8a7e'); // teal pyramid
  box(cx, cz, w + 0.8, d + 0.8, 2.45, 2.62, '#2a7a70');                                               // its valance
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 5).translate(cx, 4.1, cz), '#e9e6df');
  box(x1 + 0.9, cz - 0.6, 0.7, 0.6, 0, 1.0, '#2f5fa8'); box(x1 + 0.9, cz + 0.2, 0.7, 0.6, 0, 1.0, '#d9b23a'); // bins
  box(x0 - 0.8, cz, 0.08, 1.0, 0.3, 1.7, '#e8e4da'); box(x0 - 0.75, cz, 0.04, 0.9, 0.35, 1.65, '#3b3a36'); // menu board
  for (let i = 0; i < 3; i++) box(x1 + 0.6, cz + 1.2 + i * 0.01, 0.6, 0.5, 0, 1.5 - i * 0.3, '#ece7dc'); // a rack of papers
  return k.mesh(material, building.base);
}

// Foley Annex: a flat-roofed block clad in grey panels with small square windows (Street View)
export function foleyAnnex({ building, material }) {
  const k = kit(), { box, prism } = k, ring = building.rings[0], H = 6.2;
  prism(ring, 0, H, '#ebe8e0'); prism(ring, H, H + 0.25, '#f3f1ea');
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax);
    if (L < 1) continue;
    for (let t = 1.4; t < L - 0.3; t += 1.4) box(ax + (bx - ax) * t / L, az + (bz - az) * t / L, 0.06, 0.12, 0.3, H, '#cfccc4', a); // panel seams
    box((ax + bx) / 2, (az + bz) / 2, L, 0.12, 3.05, 3.15, '#cfccc4', a);                                                           // floor line
    if (L > 4) for (let t = 2.2; t < L - 1.5; t += 4.2) for (const y of [1.2, 4.2])
      box(ax + (bx - ax) * t / L, az + (bz - az) * t / L, 1.1, 0.16, y, y + 1.1, '#3c4549', a);                                    // windows
  }
  return k.mesh(material, building.base);
}
