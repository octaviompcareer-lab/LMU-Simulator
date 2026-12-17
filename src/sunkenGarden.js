// sunkenGarden.js: the Sunken Garden, the long lawn between Sacred Heart Chapel and Malone, set down below the walks
// around it. From street photos (reference only): a mowed lawn in stripes, a straight walk up the middle to a short
// flight of steps and Ignatian Circle at the chapel end, and at the far (south) end a wide, shallow flight of steps
// across the garden up to a small plaza with low white planter walls and two tall palms.
//
// sinkGarden(field) lowers field.heightAt inside the garden (grass banks round the edge, the two flights as real
// steps), so the player, trees, lamps and benches all follow it. The terrain mesh is coarse (6 m cells), so it is cut
// away here (SG_HOLE, a terrain.js hole) and buildSunkenGarden() draws the lowered lawn on a 1 m grid instead.
import * as THREE from 'three';
import { kit, offset } from './landmarks/kit.js';
import { inside, area } from './geom.js';
import { palette } from './look.js';

// the OSM outline with its south notch squared off: the wide steps run straight across the end
const RING = [[1578, -656], [1493, -655], [1494, -681], [1498, -696], [1512, -714], [1536, -736], [1542, -739], [1555, -741],
  [1660, -740], [1676, -730], [1714, -692], [1719, -684], [1721, -676], [1722, -653], [1631, -655]];
const DEPTH = 1.4, BANK = 3.5;
const grow = d => { const a = offset(RING, d), b = offset(RING, -d); return Math.abs(area(a)) > Math.abs(area(b)) ? a : b; };
export const SG_HOLE = grow(1.2);
const COVER = grow(3);
// the two flights: x range, z at the bottom (lawn) and the top (walk), number of risers
const STAIRS = [
  { x0: 1566, x1: 1642, zb: -666, zt: -655.6, n: 12 }, // south: wide and shallow, up to the plaza
  { x0: 1599, x1: 1609, zb: -733, zt: -740.5, n: 9 },  // north: up to Ignatian Circle and the chapel
];
const inStairs = (s, x, z) => x >= s.x0 && x <= s.x1 && z >= Math.min(s.zb, s.zt) && z <= Math.max(s.zb, s.zt);

function edgeDist(x, z) {
  let d = 1e9;
  for (let i = 0; i < RING.length; i++) {
    const [ax, az] = RING[i], [bx, bz] = RING[(i + 1) % RING.length], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return d;
}

// lowers field.heightAt in place; returns lawnAt (the banks without the steps), used to draw the lawn
export function sinkGarden(field) {
  const orig = field.heightAt, rings = [RING];
  const lawnAt = (x, z) => {
    const h = orig(x, z);
    if (x < 1490 || x > 1725 || z < -745 || z > -650 || !inside(rings, x, z)) return h;
    return h - DEPTH * Math.min(1, edgeDist(x, z) / BANK);
  };
  const stepY = (s, x, z) => {
    const cx = (s.x0 + s.x1) / 2, lo = orig(cx, s.zb) - DEPTH, hi = orig(cx, s.zt);
    const t = Math.max(0, Math.min(1, (z - s.zb) / (s.zt - s.zb)));
    return lo + (hi - lo) * Math.min(s.n, Math.ceil(t * s.n - 1e-6)) / s.n;
  };
  field.heightAt = (x, z) => {
    for (const s of STAIRS) if (inStairs(s, x, z)) return stepY(s, x, z);
    return lawnAt(x, z);
  };
  field.sunken = { orig, lawnAt, stepY };
  return field.heightAt;
}

export function buildSunkenGarden(field, material, paths) {
  const { orig, lawnAt, stepY } = field.sunken, k = kit(), { box, add } = k;
  const cover = [COVER], hole = [SG_HOLE], rings = [RING];
  // the lawn: a 1 m grid over the cut, mowing stripes, the walks across it, a pale walk in the band outside the lawn
  const segs = [];
  for (const p of paths) {
    if (p.k === 'road') continue;
    for (let i = 0; i + 3 < p.p.length; i += 2) segs.push([p.p[i], p.p[i + 1], p.p[i + 2], p.p[i + 3], (p.w || 2.4) / 2 + 0.2]);
  }
  segs.push([1604, -664, 1604, -733, 1.4]); // the middle walk, now running from step to step
  const near = (x, z) => segs.some(([ax, az, bx, bz, w]) => {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < w;
  });
  const g1 = new THREE.Color(palette.grass).offsetHSL(0, 0.04, 0.03), g2 = new THREE.Color(palette.grass).offsetHSL(0, 0.02, -0.03);
  const walk = new THREE.Color(palette.path), edge = new THREE.Color(palette.paving);
  const colAt = (x, z) => {
    if (!inside(rings, x, z)) return edge;
    if (near(x, z)) return walk;
    return Math.floor((x - 1490) / 4.5) % 2 ? g1 : g2;
  };
  const pos = [], col = [], C = 1;
  for (let x = 1486; x < 1728; x += C) for (let z = -748; z < -648; z += C) {
    const c = [[x, z], [x + C, z], [x + C, z + C], [x, z + C]];
    if (!c.some(([a, b]) => inside(cover, a, b))) continue;
    const mx = x + C / 2, mz = z + C / 2;
    if (STAIRS.some(s => inStairs(s, mx, mz))) continue;
    const cc = colAt(mx, mz);
    const v = c.map(([a, b]) => [a, lawnAt(a, b) - (inside(hole, a, b) ? 0 : 0.05), b]);
    for (const i of [0, 2, 1, 0, 3, 2]) { pos.push(...v[i]); col.push(cc.r, cc.g, cc.b); }
  }
  const lawn = new THREE.BufferGeometry();
  lawn.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  lawn.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  lawn.computeVertexNormals();
  k.parts.push(lawn);

  // the steps: one box per tread, white cheek walls down each side (low planter walls at the south end)
  const white = '#ece6da', stone = '#d6ccb8', nose = '#c3b8a2';
  for (const s of STAIRS) {
    const cx = (s.x0 + s.x1) / 2, w = s.x1 - s.x0, dir = Math.sign(s.zt - s.zb), run = Math.abs(s.zt - s.zb) / s.n;
    const lo = orig(cx, s.zb) - DEPTH - 0.6;
    for (let i = 0; i < s.n; i++) {
      const z0 = s.zb + dir * i * run, z1 = z0 + dir * run, y = stepY(s, cx, (z0 + z1) / 2);
      box(cx, (z0 + z1) / 2, w, run + 0.02, lo, y, i % 2 ? stone : '#dcd3c0');
      box(cx, z0 + dir * 0.06, w, 0.12, y - 0.04, y + 0.005, nose);
    }
    const top = stepY(s, cx, s.zt) + (s.n > 10 ? 0.55 : 0.35);
    for (const x of [s.x0 - 0.3, s.x1 + 0.3]) {
      const zb = s.zb - dir * 1.5;
      box(x, (zb + s.zt) / 2, 0.6, Math.abs(s.zt - zb), lo, top, white);
      if (s.n > 10) { // a planter box on the cheek wall, with low shrubs and flowers
        box(x, s.zt - dir * 3, 2.4, 4.5, top - 0.2, top + 0.25, white);
        for (let j = 0; j < 4; j++) add(new THREE.IcosahedronGeometry(0.5, 0).scale(1, 0.7, 1).translate(x + (j % 2 - 0.5) * 0.9, top + 0.55, s.zt - dir * (1.4 + j * 1.0)), j % 2 ? '#5d7e3e' : '#6e8d45');
      }
    }
  }
  // the south plaza at the top of the wide steps: two tall palms in round white planters, benches, low planter walls
  const PY = orig(1604, -652);
  for (const x of [1576, 1616]) {
    const y = orig(x, -651);
    add(new THREE.CylinderGeometry(1.5, 1.6, 0.6, 18).translate(x, y + 0.3, -651), white);
    add(new THREE.CylinderGeometry(1.35, 1.35, 0.1, 18).translate(x, y + 0.58, -651), '#6a5238');
    const H = 15, lean = x < 1600 ? -0.03 : 0.03;
    add(new THREE.CylinderGeometry(0.22, 0.34, H, 8).rotateZ(lean).translate(x - lean * H / 2, y + H / 2, -651), '#8a7a63');
    add(new THREE.SphereGeometry(0.55, 8, 6).translate(x - lean * H, y + H, -651), '#7c8a4c');
    for (let i = 0; i < 12; i++) {
      const t = i / 12 * Math.PI * 2, f = new THREE.ConeGeometry(0.5, 4.2, 4).scale(1, 1, 0.25).translate(0, 2.1, 0).rotateX(Math.PI / 2 + 0.55).rotateY(-t + Math.PI / 2);
      add(f.translate(x - lean * H, y + H, -651), i % 2 ? '#6d8a45' : '#5f7c3c');
    }
  }
  for (const x of [1588, 1598, 1608]) { box(x, -652, 2.2, 0.55, PY, PY + 0.45, '#9b7350'); box(x, -651.7, 2.2, 0.12, PY + 0.45, PY + 0.9, '#9b7350'); }
  const g = new THREE.Group();
  g.add(k.mesh(material, 0));
  g.name = 'sunken-garden';
  return g;
}
