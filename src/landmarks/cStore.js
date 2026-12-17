// The C-Store in Founders Pavilion (w420830500): the freshman-quad convenience store that houses Kikka Sushi.
// A one-storey cream pavilion with a clay-tile mansard band, storefront glass all round, crimson awnings, a sign on
// its longest face and a patio of tables and umbrellas outside. From its OSM footprint; details are approximate.
import * as THREE from 'three';
import { kit, offset } from './kit.js';

const C = { wall: '#ecdcc0', trim: '#f7efdf', glass: '#4a6478', tile: '#b4583a', roof: '#cfc2a9', crimson: '#8e2d3c', cream: '#f4ead8', metal: '#3a3a3a' };

function signTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#8e2d3c'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#f4ead8'; g.lineWidth = 8; g.strokeRect(10, 10, c.width - 20, c.height - 20);
  g.fillStyle = '#fff6e8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 84px Georgia, serif'; g.fillText('C-STORE', c.width * 0.3, c.height / 2 + 4);
  g.font = 'italic 64px Georgia, serif'; g.fillText('Kikka Sushi', c.width * 0.73, c.height / 2 + 4);
  g.fillRect(c.width * 0.515, 40, 4, c.height - 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export default function cStore({ building, material }) {
  const k = kit(), { prism, box, add } = k, ring = building.rings[0], H = 5.2;
  prism(offset(ring, 0.3), -1.5, 0.5, '#d9c8a8');
  prism(ring, 0.5, H, C.wall);
  prism(offset(ring, 0.1), 0.6, 3.3, C.glass);                     // storefront
  prism(offset(ring, 0.14), 3.3, 3.6, C.trim);
  // storefront mullions every ~2.4 m, standing just proud of the glass
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 1.5) continue;
    const n = Math.max(1, Math.round(L / 2.4)), ang = Math.atan2(dz, dx), ox = dz / L, oz = -dx / L;
    for (let j = 0; j <= n; j++) box(a[0] + dx * j / n + ox * 0.15, a[1] + dz * j / n + oz * 0.15, 0.22, 0.14, 0.6, 3.3, C.trim, ang);
  }
  prism(offset(ring, 0.5), H - 0.2, H + 0.9, C.tile);               // clay-tile mansard band
  prism(offset(ring, -0.2), H + 0.9, H + 1.0, C.roof);
  box((building.box[0] + building.box[2]) / 2 + 3, (building.box[1] + building.box[3]) / 2, 4, 3, H + 1, H + 2.4, '#b9b4ab'); // rooftop unit

  // longest edge: awning and sign
  let best = 0, bi = 0;
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L > best) { best = L; bi = i; } });
  const a = ring[bi], b = ring[(bi + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = best;
  const nx = dz / L, nz = -dx / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, ang = Math.atan2(dz, dx);
  const aw = new THREE.BoxGeometry(L * 0.8, 0.12, 2.2).rotateX(0.28);
  add(aw.rotateY(-ang).translate(mx + nx * 1.1, 3.45, mz + nz * 1.1), C.crimson);

  // patio: tables with umbrellas in front of the sign face
  for (let i = -2; i <= 2; i++) for (const d of [5.5, 9.5]) {
    const t = i / 2.5 + (d > 6 ? 0.2 : 0), x = mx + dx * t * 0.4 + nx * d, z = mz + dz * t * 0.4 + nz * d;
    add(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 10).translate(x, 0.75, z), C.cream);
    add(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 5).translate(x, 1.15, z), C.metal);
    add(new THREE.ConeGeometry(1.3, 0.55, 8).translate(x, 2.45, z), (i + (d > 6 ? 1 : 0)) % 2 ? C.cream : C.crimson);
    for (const s of [0, 1, 2]) { const q = s / 3 * Math.PI * 2 + i; add(new THREE.BoxGeometry(0.4, 0.45, 0.4).translate(x + Math.cos(q) * 0.85, 0.22, z + Math.sin(q) * 0.85), C.metal); }
  }

  const g = new THREE.Group();
  g.add(k.mesh(material, building.base));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(L * 0.7, 10), Math.min(L * 0.7, 10) * 192 / 1024), new THREE.MeshBasicMaterial({ map: signTexture(), toneMapped: false }));
  sign.position.set(mx + nx * 0.62, building.base + 4.55, mz + nz * 0.62);
  sign.rotation.y = Math.atan2(nx, nz);
  g.add(sign);
  return g;
}
