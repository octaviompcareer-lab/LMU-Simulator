// rides.js: the three things the student can ride, and how each one handles.
//
// Each ride is a small group built around the rider's feet: forward is -z, the ground is y = 0. Parts that turn
// (wheels, the bike's crank) are their own meshes so the player can spin them by distance travelled, like the step
// phase, so nothing slides. Handling numbers are metres and seconds: top speed, Shift top speed, acceleration,
// coasting loss when no key is held, turn rate, and how much a slope speeds it up or slows it down.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint } from './look.js';

export const RIDES = {
  walk:    { label: 'Walk' },
  skate:   { label: 'Skateboard', max: 7.5, boost: 10,  acc: 3.2, coast: 0.7, turn: 2.6, grade: 0.55, deck: 0.13 },
  scooter: { label: 'E-scooter',  max: 9.5, boost: 12,  acc: 5.0, coast: 2.2, turn: 2.3, grade: 0.25, deck: 0.16 },
  bike:    { label: 'Bike',       max: 9,   boost: 13.5, acc: 3.8, coast: 0.9, turn: 2.0, grade: 0.45, deck: 0.1 },
  fly:     { label: 'Fly',        speed: 22, boost: 65 }, // no vehicle: Space/E up, Q/C down, Shift for speed
};
export const ORDER = ['walk', 'skate', 'scooter', 'bike', 'fly'];

const C = { crimson: palette.accent, navy: '#2f3d5c', grip: '#2a2a2c', cream: '#f2ead8', metal: '#8b8e92', dark: '#2e3236', tyre: '#1f1f22', seat: '#2a2624', light: '#fff2c4' };
const P = (geo, col) => { const g = paint(geo.index ? geo.toNonIndexed() : geo, col); g.deleteAttribute('uv'); return g; };
const merged = (parts, mat) => new THREE.Mesh(mergeGeometries(parts.map(([g, c]) => P(g, c))), mat);

// a round tube from a to b ([y, z] in the bike's side view, x = 0)
function tube(a, b, r, col, x = 0) {
  const dy = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dy, dz);
  const g = new THREE.CylinderGeometry(r, r, L, 6).rotateX(Math.atan2(dz, dy)).translate(x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  return [g, col];
}

// a wheel centred on its axle (spins about x): tyre, rim and spokes so the spin reads
function wheel(r, w, mat, spokes = 3, hub = C.metal) {
  const parts = [
    [new THREE.TorusGeometry(r - w * 0.5, w * 0.5, 6, 22).rotateY(Math.PI / 2), C.tyre],
    [new THREE.CylinderGeometry(w * 0.6, w * 0.6, w * 1.6, 8).rotateZ(Math.PI / 2), hub],
  ];
  for (let i = 0; i < spokes; i++) parts.push([new THREE.BoxGeometry(0.012, (r - w) * 2, 0.012).rotateX(i * Math.PI / spokes), C.metal]);
  return merged(parts, mat);
}

export function buildRides(mat) {
  const out = {};

  // skateboard: deck with kicktails, trucks, four small cream wheels
  {
    const g = new THREE.Group(), parts = [];
    parts.push([new THREE.BoxGeometry(0.21, 0.018, 0.62).translate(0, 0.105, 0), C.navy]);
    for (const s of [-1, 1]) parts.push([new THREE.BoxGeometry(0.21, 0.018, 0.14).rotateX(-s * 0.3).translate(0, 0.122, s * 0.375), C.navy]);
    parts.push([new THREE.BoxGeometry(0.2, 0.004, 0.78).translate(0, 0.116, 0), C.grip]);
    parts.push([new THREE.BoxGeometry(0.06, 0.008, 0.5).translate(0, 0.095, 0), C.crimson]); // stripe on the underside
    for (const z of [-0.26, 0.26]) {
      parts.push([new THREE.BoxGeometry(0.17, 0.025, 0.05).translate(0, 0.075, z), C.metal]);
      for (const x of [-0.085, 0.085]) parts.push([new THREE.CylinderGeometry(0.03, 0.03, 0.035, 8).rotateZ(Math.PI / 2).translate(x, 0.03, z), C.cream]);
    }
    g.add(merged(parts, mat));
    out.skate = { group: g, wheels: [], r: 0.03 };
  }

  // e-scooter: low deck with the battery under it, a tall stem in crimson, bars and a headlight
  {
    const g = new THREE.Group(), parts = [];
    parts.push([new THREE.BoxGeometry(0.16, 0.05, 0.66).translate(0, 0.125, 0.06), C.dark]);
    parts.push([new THREE.BoxGeometry(0.15, 0.006, 0.6).translate(0, 0.153, 0.07), C.grip]);
    parts.push(tube([0.12, -0.3], [1.0, -0.4], 0.024, C.crimson));                 // stem
    parts.push(tube([0.12, -0.34], [0.12, -0.42], 0.03, C.dark));                  // fork
    parts.push(tube([0.14, 0.38], [0.16, 0.45], 0.03, C.dark));                    // rear fender mount
    parts.push([new THREE.CylinderGeometry(0.016, 0.016, 0.5, 6).rotateZ(Math.PI / 2).translate(0, 1.0, -0.4), C.dark]);
    for (const x of [-0.22, 0.22]) parts.push([new THREE.CylinderGeometry(0.022, 0.022, 0.1, 6).rotateZ(Math.PI / 2).translate(x, 1.0, -0.4), C.grip]);
    parts.push([new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10).rotateX(Math.PI / 2).translate(0, 0.86, -0.4), C.light]);
    parts.push([new THREE.BoxGeometry(0.13, 0.02, 0.2).rotateX(0.15).translate(0, 0.21, 0.46), C.dark]);    // rear fender
    g.add(merged(parts, mat));
    const front = wheel(0.1, 0.04, mat, 2), back = wheel(0.1, 0.04, mat, 2);
    front.position.set(0, 0.1, -0.44); back.position.set(0, 0.1, 0.44);
    g.add(front, back);
    out.scooter = { group: g, wheels: [front, back], r: 0.1 };
  }

  // bike: a crimson diamond frame, cream saddle and bar tape, spoked wheels and a crank that turns with the wheels
  {
    const g = new THREE.Group(), parts = [];
    const R = [0.34, 0.52], F = [0.34, -0.54], B = [0.3, 0.04], S = [0.86, 0.14], H = [0.86, -0.4], HL = [0.72, -0.43];
    for (const x of [-0.055, 0.055]) { parts.push(tube(B, R, 0.013, C.crimson, x)); parts.push(tube(S, R, 0.012, C.crimson, x)); parts.push(tube(H, F, 0.014, C.metal, x)); }
    parts.push(tube(B, S, 0.022, C.crimson), tube(S, H, 0.02, C.crimson), tube(B, HL, 0.024, C.crimson), tube(H, [1.0, -0.43], 0.018, C.metal));
    parts.push([new THREE.CylinderGeometry(0.014, 0.014, 0.52, 6).rotateZ(Math.PI / 2).translate(0, 1.0, -0.45), C.dark]);
    for (const x of [-0.24, 0.24]) parts.push([new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6).rotateZ(Math.PI / 2).translate(x, 1.0, -0.45), C.cream]);
    parts.push(tube(S, [0.93, 0.16], 0.014, C.metal));
    parts.push([new THREE.BoxGeometry(0.13, 0.04, 0.26).translate(0, 0.95, 0.16), C.seat]);
    parts.push([new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14).rotateZ(Math.PI / 2).translate(0.06, 0.3, 0.04), C.metal]); // chainring
    g.add(merged(parts, mat));
    const front = wheel(0.34, 0.035, mat, 4), back = wheel(0.34, 0.035, mat, 4);
    front.position.set(0, F[0], F[1]); back.position.set(0, R[0], R[1]);
    const crank = merged([
      [new THREE.BoxGeometry(0.02, 0.34, 0.03), C.metal],
      [new THREE.BoxGeometry(0.15, 0.025, 0.08).translate(0.1, 0.17, 0), C.dark], [new THREE.BoxGeometry(0.15, 0.025, 0.08).translate(-0.1, -0.17, 0), C.dark],
      [new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6).rotateZ(Math.PI / 2), C.metal],
    ], mat);
    crank.position.set(0, B[0], B[1]);
    g.add(front, back, crank);
    out.bike = { group: g, wheels: [front, back], r: 0.34, crank, crankAt: B };
  }
  return out;
}
