// chapelLawn.js: the little lawn between the chapel's west lot and the walk beside Sacred Heart Chapel.
// From an aerial photo: a curved row of parking on its south-west side, two big shade trees, clusters of round
// umbrella tables in red, orange and white, and red benches along the walks. OSM maps none of it, so the shapes
// are drawn here in the local frame (metres, +x east, +z south) and added to the data before anything is built.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

// the curve where the parking row meets the grass, north-west to south-east
const CURVE = [[1541, -801], [1545, -793], [1551, -785], [1558, -777], [1566, -770]];
const flat = pts => pts.flat();

export const EXTRA = { lmu: {
  areas: [
    // one row of stalls along Lot I's east edge, bending with the lawn
    { k: 'paving', name: 'Chapel Parking (West)', rings: [flat([[1534, -796], ...CURVE, [1566, -767], [1556, -767], [1537, -786]])] },
    { k: 'grass', name: 'Chapel Lawn', rings: [flat([...CURVE, [1578, -770], [1575, -796], [1567, -811], [1545, -811]])] },
    { k: 'paving', name: 'Chapel Forecourt', rings: [flat([[1589, -768], [1615.4, -768], [1615.4, -748.6], [1589, -748.6]])] },
  ],
}};

const SHADE = [[1557, -800, 7], [1560, -778, 6.2]]; // the two big shade trees: x, z, crown radius
const COL = { car: ['#e9e7e2', '#2b2f36', '#8d939a', '#3d5a80', '#9a2a2a', '#c9c4b8'], line: '#f4f1ea', bark: '#5a4330', leaf: ['#4d6b38', '#5b7a40', '#46632f'], red: '#c8402f', orange: '#e0863a', white: '#f1ece2', pole: '#3a3430', top: '#ebe2d0', bench: '#b8352c', leg: '#3a3430' };
const TABLES = [ // [x, z, canopy]
  [1564, -797, 'orange'], [1568, -799, 'red'], [1572, -797, 'red'], [1566, -793, 'red'], [1570, -792, 'orange'],
  [1563, -789, 'white'], [1567, -788, 'red'], [1571, -787, 'red'], [1574, -791, 'white'],
  [1566, -780, 'white'], [1570, -779, 'red'], [1573, -782, 'red'], [1568, -775, 'orange'], [1572, -774, 'white'],
];
const BENCHES = [ // [x, z, yaw]: along the walk on the east side and the one to the south
  [1576.2, -793, Math.PI / 2], [1576.6, -786, Math.PI / 2], [1577, -779, Math.PI / 2], [1566, -771.2, 0], [1572, -771.2, 0],
];

export function buildChapelLawn(heightAt, material) {
  const { add, mesh } = kit();
  const at = (geo, x, z, color) => add(geo.translate(x, heightAt(x, z), z), color);
  for (const [x, z, c] of TABLES) {
    at(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12).translate(0, 0.74, 0), x, z, COL.top);
    at(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5).translate(0, 1.2, 0), x, z, COL.pole);
    at(new THREE.ConeGeometry(1.25, 0.45, 10).translate(0, 2.45, 0), x, z, COL[c]);
    for (let s = 0; s < 4; s++) { const q = s * Math.PI / 2 + x; at(new THREE.BoxGeometry(0.4, 0.45, 0.4).translate(Math.cos(q) * 0.85, 0.22, Math.sin(q) * 0.85), x, z, COL.leg); }
  }
  for (const [x, z, a] of BENCHES) {
    at(new THREE.BoxGeometry(1.9, 0.07, 0.5).translate(0, 0.45, 0).rotateY(a), x, z, COL.bench);
    at(new THREE.BoxGeometry(1.9, 0.45, 0.07).translate(0, 0.72, 0.24).rotateY(a), x, z, COL.bench);
    for (const s of [-0.8, 0.8]) at(new THREE.BoxGeometry(0.07, 0.45, 0.45).translate(s, 0.22, 0).rotateY(a), x, z, COL.leg);
  }
  // the curved row of stalls along the lawn: lines square to the curve, cars nosed in toward the grass
  let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < CURVE.length - 1; i++) {
    const [ax, az] = CURVE[i], [bx, bz] = CURVE[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const nx = -uz, nz = ux, yaw = Math.atan2(nx, nz);                        // n points from the curve into the lot
    for (let t = 0.6; t < L - 0.3; t += 2.7) {
      const x = ax + ux * t + nx * 2.75, z = az + uz * t + nz * 2.75;
      at(new THREE.BoxGeometry(0.12, 0.02, 5.3).rotateY(yaw), x - ux * 1.35, z - uz * 1.35, COL.line);
      if (r() < 0.7) {
        const c = COL.car[Math.floor(r() * COL.car.length)];
        at(new THREE.BoxGeometry(1.78, 0.62, 4.4).translate(0, 0.62, 0).rotateY(yaw), x, z, c);
        at(new THREE.BoxGeometry(1.6, 0.52, 2.3).translate(0, 1.18, 0.15).rotateY(yaw), x, z, '#2a3342');
        at(new THREE.BoxGeometry(1.62, 0.06, 2.1).translate(0, 1.46, 0.15).rotateY(yaw), x, z, c);
      }
    }
  }
  // shade trees: a short thick trunk and a wide, low crown of overlapping blobs
  for (const [x, z, R] of SHADE) {
    at(new THREE.CylinderGeometry(0.45, 0.7, 4.2, 7).translate(0, 2.1, 0), x, z, COL.bark);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2, d = i ? R * 0.55 : 0, rr = R * (i ? 0.55 : 0.7);
      at(new THREE.IcosahedronGeometry(rr, 1).scale(1, 0.7, 1).translate(Math.cos(a) * d, 5.6 + (i ? 0 : 1.2) + r() * 0.6, Math.sin(a) * d), x, z, COL.leaf[i % 3]);
    }
  }
  return mesh(material, 0);
}
