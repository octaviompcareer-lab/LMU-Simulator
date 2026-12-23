// trees.js: instanced trees.
//
// Five low-poly prototypes (a round broadleaf, a conifer, a fan palm, a flat-layered pine and a tall airy eucalyptus),
// each one merged geometry. Trees are grouped into 125 m cells with one InstancedMesh per prototype per cell, so whole
// cells frustum-cull. Beyond NEAR metres a cell swaps to light stand-ins of the same trees (a tenth of the triangles),
// and past FAR it switches off. Each tree gets its own scale, rotation, hue
// and value (instanceColor), so a grove never looks stamped.
//
// Where they come from: OSM natural=tree points first, then the campus's own planting (campusTrees.js). Woods are filled with clustered scatter (a jittered grid
// thinned by low-frequency noise, so you get groves and clearings, never an even grid); parks get a sparser scatter.
// Nothing lands on paths, roads, water, pitches, paving or inside buildings.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial } from './look.js';
import { toPts, inside, rng } from './geom.js';
import { campusTrees } from './campusTrees.js';

const CELL = 180, NEAR = 150, FAR = 1500;

// color = per-vertex shade; aTint = how much the per-tree colour applies (crown 1, trunk 0)
function part(geo, color, tint, smoothFrom = null) {
  if (geo.index) geo = geo.toNonIndexed();
  const n = geo.attributes.position.count, c = new Float32Array(n * 3), t = new Float32Array(n).fill(tint), p = geo.attributes.position;
  const lo = new THREE.Box3().setFromBufferAttribute(p);
  for (let i = 0; i < n; i++) {
    const k = tint ? 0.78 + 0.3 * (p.getY(i) - lo.min.y) / (lo.max.y - lo.min.y || 1) : 1; // crowns darken toward the bottom
    c.set([color.r * k, color.g * k, color.b * k], i * 3);
  }
  if (smoothFrom) { // soft round shading: normals point out from the crown centre
    const nrm = geo.attributes.normal;
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).sub(smoothFrom).normalize(); nrm.setXYZ(i, v.x, v.y, v.z); }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.setAttribute('aTint', new THREE.BufferAttribute(t, 1));
  geo.deleteAttribute('uv');
  return geo;
}

function prototypes() {
  const trunk = new THREE.Color(palette.trunk), white = new THREE.Color(1, 1, 1);
  const stem = h => part(new THREE.CylinderGeometry(0.14, 0.22, h, 6).translate(0, h / 2, 0), trunk, 0);
  const blob = (r, x, y, z) => part(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.85, 1).translate(x, y, z), white, 1, new THREE.Vector3(0, 4.0, 0));
  const broad = mergeGeometries([stem(3.2), blob(2.2, 0, 4.8, 0), blob(1.8, 1.6, 4.0, 0.7), blob(1.7, -1.5, 4.1, -0.5), blob(1.5, 0.1, 3.8, -1.7)]);
  const cone = (r, h, y) => part(new THREE.ConeGeometry(r, h, 7).translate(0, y, 0), white, 1);
  const conifer = mergeGeometries([stem(2), cone(2.2, 3.6, 3.2), cone(1.7, 3.0, 5.0), cone(1.1, 2.4, 6.7)]);
  // Mexican fan / queen palm: a tall slender trunk with a slight lean, a knob, and a ring of drooping fronds.
  const H = 10.5, bark = new THREE.Color('#9a8a74');
  const palmParts = [part(new THREE.CylinderGeometry(0.17, 0.26, H, 6).translate(0, H / 2, 0), bark, 0),
    part(new THREE.SphereGeometry(0.45, 6, 4).translate(0, H, 0), new THREE.Color('#6b5a3e'), 0)];
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2 + (k % 2) * 0.2, droop = k % 2 ? 0.55 : 0.25;
    const f = new THREE.ConeGeometry(0.55, 3.6, 4, 1).scale(0.22, 1, 1).translate(0, 1.8, 0) // a flat blade, base at 0
      .rotateZ(-(Math.PI / 2 + droop)).rotateY(a).translate(0, H + 0.1, 0);
    palmParts.push(part(f, white, 1, new THREE.Vector3(0, H - 1.5, 0)));
  }
  const palm = mergeGeometries(palmParts);
  // Canary Island and stone pine: a bare trunk and flat layers of needles, wide in the middle
  const layer = (r, k, x, y, z) => part(new THREE.IcosahedronGeometry(r, 1).scale(1, k, 1).translate(x, y, z), white, 1, new THREE.Vector3(0, 8, 0));
  const pine = mergeGeometries([part(new THREE.CylinderGeometry(0.16, 0.32, 9.5, 6).translate(0, 4.75, 0), new THREE.Color('#7b5f4b'), 0),
    layer(2.5, 0.42, 0.5, 6.6, 0.2), layer(2.3, 0.45, -0.6, 8.4, -0.4), layer(1.6, 0.6, 0.1, 10.2, 0.2)]);
  // eucalyptus: a tall pale trunk that forks, with loose separate clumps
  const pale = new THREE.Color('#c9bda9');
  const euc = mergeGeometries([part(new THREE.CylinderGeometry(0.2, 0.36, 8, 6).translate(0, 4, 0), pale, 0),
    part(new THREE.CylinderGeometry(0.1, 0.18, 4.4, 5).rotateZ(-0.4).translate(0.85, 9.4, 0), pale, 0),
    layer(2.2, 0.8, 1.9, 11, 0.3), layer(2.0, 0.75, -1.2, 9, -0.6), layer(1.9, 0.85, -0.2, 12.6, 0.2)]);
  // stand-ins for far away: a trunk of three sides and a crown of twenty triangles each
  const post = (a, b, h, c) => part(new THREE.CylinderGeometry(a, b, h, 3, 1, true).translate(0, h / 2, 0), c, 0);
  const ball = (r, k, y) => part(new THREE.IcosahedronGeometry(r, 0).scale(1, k, 1).translate(0, y, 0), white, 1, new THREE.Vector3(0, y - 0.4, 0));
  const star = mergeGeometries([0, 1, 2].map(i => part(new THREE.PlaneGeometry(6.2, 1.5).rotateX(-Math.PI / 2 + 0.25).rotateY(i * Math.PI / 3).translate(0, H - 0.3, 0), white, 1, new THREE.Vector3(0, H - 3, 0))));
  const far = [
    mergeGeometries([post(0.16, 0.24, 3, trunk), ball(3.0, 0.78, 4.3)]),
    mergeGeometries([post(0.16, 0.24, 2, trunk), part(new THREE.ConeGeometry(2.1, 6.4, 5, 1, true).translate(0, 4.6, 0), white, 1)]),
    mergeGeometries([post(0.18, 0.28, H, bark), ball(1.9, 0.34, H - 0.1), star]),
    mergeGeometries([post(0.2, 0.32, 7, trunk), ball(2.7, 0.75, 8.2)]),
    mergeGeometries([post(0.2, 0.36, 9, pale), ball(2.9, 1.0, 10.8)]),
  ];
  return { near: [broad, conifer, palm, pine, euc], far };
}

export function buildTrees(data, heightAt, buildings, ground) {
  const r = rng(42), pts = [];
  const inBuilding = (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z) || b.keepClear?.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)); // keepClear: a building's doorway
  const free = (x, z, d = 2.5) => !ground.blocked(x, z) && ![[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]].some(([a, b]) => inBuilding(x + a, z + b));
  for (let i = 0; i < data.trees.length; i += 2) if (!inBuilding(data.trees[i], data.trees[i + 1])) { const v = r(); pts.push([data.trees[i], data.trees[i + 1], v < 0.45 ? 2 : v < 0.55 ? 1 : 0]); }

  for (const p of data.planted || []) if (!inBuilding(p[0], p[1])) pts.push(p);

  // clustered scatter: jittered grid, kept where a low-frequency noise field is high (groves) and the ground is free
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3];
  const grove = (x, z) => (Math.sin(x / 37 + ph[0]) + Math.sin(z / 29 + ph[1]) + Math.sin((x + z) / 53 + ph[2])) / 3;
  const scatter = (ring, step, keep, conifers, palms = 0) => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring[0]) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      const px = x + r() * step, pz = z + r() * step;
      if (grove(px, pz) + r() * 0.5 < keep || !inside(ring, px, pz) || !free(px, pz)) continue;
      const v = r(); pts.push([px, pz, v < palms ? 2 : v < palms + conifers ? 1 : 0]);
    }
  };
  for (const a of data.areas) {
    if (a.k === 'wood') scatter(a.rings.map(toPts), 6, -0.35, 0.35);
    else if ((a.k === 'park' && a.name !== 'Hannon Field') || (a.k === 'grass' && data.trees.length === 0)) scatter(a.rings.map(toPts), 13, 0.25, 0.1, 0.35);
  }

  pts.push(...campusTrees(data, heightAt, free, pts));

  // one InstancedMesh per prototype per cell, and its lighter twin
  const { near, far } = prototypes(), material = solidMaterial(), farMat = solidMaterial(), cells = new Map();
  farMat.side = THREE.DoubleSide;
  for (const p of pts) {
    const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`;
    if (!cells.has(k)) cells.set(k, near.map(() => []));
    cells.get(k)[p[2]].push(p);
  }
  const group = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  const crowns = palette.crowns.map(c => new THREE.Color(c)), tint = [null, palette.conifer, palette.palm, palette.pine, palette.eucalyptus].map(c => c && new THREE.Color(c));
  const pairs = [];
  let triangles = 0;
  for (const lists of cells.values()) lists.forEach((list, kind) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(near[kind], material, list.length), low = new THREE.InstancedMesh(far[kind], farMat, list.length);
    list.forEach(([x, z, , size], i) => {
      const s = size ?? (kind === 2 ? 0.8 + r() * 0.6 : 0.75 + r() * 0.55);
      q.setFromAxisAngle(up, r() * Math.PI * 2);
      m4.compose(new THREE.Vector3(x, heightAt(x, z) - 0.15, z), q, new THREE.Vector3(s, s * (0.9 + r() * 0.25), s));
      mesh.setMatrixAt(i, m4);
      col.copy(tint[kind] || crowns[Math.floor(r() * crowns.length)]).offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.08, (r() - 0.5) * 0.06);
      mesh.setColorAt(i, col);
    });
    low.instanceMatrix = mesh.instanceMatrix; low.instanceColor = mesh.instanceColor; // the same trees, drawn lighter
    mesh.computeBoundingSphere(); low.boundingSphere = mesh.boundingSphere;
    triangles += list.length * near[kind].attributes.position.count / 3;
    pairs.push([mesh, low]); group.add(mesh, low);
  });
  const update = cam => { for (const [m, low] of pairs) {
    const d = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius;
    m.visible = d < NEAR; low.visible = d >= NEAR && d < FAR;
  } };
  return { group, update, stats: { trees: pts.length, drawCalls: pairs.length, triangles } };
}
