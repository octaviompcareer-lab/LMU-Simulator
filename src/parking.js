// parking.js: the campus parking lots, laid out as real lots: grey asphalt (painted by ground.js), white stall lines,
// parked cars in most stalls, and lamp posts down the aisles. Also the crosswalks where campus footpaths cross roads.
//
// Layout of a lot: its minimum-area rectangle sets the long axis. Across the short axis the lot repeats an 18 m
// module (5.5 m stalls, 7 m aisle, 5.5 m stalls); along the long axis stalls are 2.7 m wide. A stall is kept when
// its four corners are inside the lot and clear of buildings. Everything is instanced: one draw call per prototype
// per 250 m cell. Lines and crosswalk bars sit a few centimetres above the ground on heightAt().
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidMaterial, paint } from './look.js';
import { toPts, inside, rng } from './geom.js';

const STALL_W = 2.7, STALL_D = 5.5, AISLE = 7, MODULE = 2 * STALL_D + AISLE, CELL = 250, FAR = 650;

// Lots the map doesn't have yet. OpenStreetMap shows no parking beside Sacred Heart Chapel, but there is surface
// parking off the service road that runs north past its east side; these two rectangles stand in for it, placed by
// eye from aerial photos (approximate). main.js adds them to the areas when the data is the LMU campus.
export const EXTRA_LOTS = {
  lmu: [
    { k: 'paving', name: 'Chapel Parking (East)', rings: [[1623, -832, 1641, -832, 1641, -782, 1623, -782]] },
    { k: 'paving', name: 'Chapel Parking (West)', rings: [[1557, -772, 1574, -772, 1573, -810, 1547, -810, 1547, -789]] },
    { k: 'paving', name: 'Chapel Parking (North)', rings: [[1600, -856, 1656, -856, 1656, -836, 1600, -836]] },
  ],
};

export const isLot = a => a.k === 'paving' && /parking/i.test(a.name || '');

// minimum-area rectangle of a ring: centre, long-axis unit vector, length, width
function obb(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
    for (const p of r) { const s = p[0] * ux + p[1] * uz, t = -p[0] * uz + p[1] * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    const A = (s1 - s0) * (t1 - t0);
    if (!best || A < best.A) best = { A, ux, uz, s0, s1, t0, t1 };
  }
  if (best && best.s1 - best.s0 < best.t1 - best.t0) { // make u the long axis
    const { ux, uz, s0, s1, t0, t1 } = best;
    best = { A: best.A, ux: -uz, uz: ux, s0: t0, s1: t1, t0: -s1, t1: -s0 };
  }
  return best;
}

// Stalls of one lot: [{ x, z, ax, az (axis the car points along), lines: [[x, z], ...] }]
export function layoutLot(rings, isFree) {
  const r = rings[0], o = obb(r);
  if (!o) return { stalls: [], lamps: [] };
  const { ux, uz } = o, P = (s, t) => [s * ux - t * uz, s * uz + t * ux]; // (s along, t across) -> x, z
  const ok = (s, t) => { const [x, z] = P(s, t); return inside(rings, x, z) && isFree(x, z); };
  const stalls = [], lamps = [];
  for (let t = o.t0 + 1; t + MODULE <= o.t1 + 6; t += MODULE) {
    for (const [tc, dir] of [[t + STALL_D / 2, 1], [t + MODULE - STALL_D / 2, -1]]) {
      for (let s = o.s0 + 1; s + STALL_W <= o.s1 - 1; s += STALL_W) {
        const sc = s + STALL_W / 2, h = STALL_D / 2 - 0.2;
        if (!ok(s, tc - h) || !ok(s + STALL_W, tc - h) || !ok(s, tc + h) || !ok(s + STALL_W, tc + h)) continue;
        const [x, z] = P(sc, tc);
        stalls.push({ x, z, ax: -uz * dir, az: ux * dir, a: P(s, tc), b: P(s + STALL_W, tc) });
      }
    }
    for (let s = o.s0 + 12; s < o.s1 - 6; s += 30) { const tc = t + STALL_D + AISLE / 2, [x, z] = P(s, tc); if (ok(s, tc)) lamps.push([x, z]); }
  }
  return { stalls, lamps, ux, uz };
}

function carProto() {
  const part = (geo, hex, tint) => {
    geo = geo.toNonIndexed(); geo.deleteAttribute('uv'); paint(geo, hex);
    geo.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(tint), 1));
    return geo;
  };
  return mergeGeometries([
    part(new THREE.BoxGeometry(1.78, 0.62, 4.4).translate(0, 0.62, 0), '#ffffff', 1),          // body (instance colour)
    part(new THREE.BoxGeometry(1.6, 0.52, 2.3).translate(0, 1.18, 0.15), '#2a3342', 0),         // cabin glass
    part(new THREE.BoxGeometry(1.62, 0.06, 2.1).translate(0, 1.46, 0.15), '#ffffff', 1),        // roof
    ...[[-0.8, 1.35], [0.8, 1.35], [-0.8, -1.35], [0.8, -1.35]].map(([x, z]) =>
      part(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 10).rotateZ(Math.PI / 2).translate(x, 0.33, z), '#1e1e1e', 0)),
  ]);
}
function barProto(hex) { // a 1 x 1 m flat bar, scaled per instance
  const g = new THREE.BoxGeometry(1, 0.02, 1).toNonIndexed(); g.deleteAttribute('uv'); return paint(g, hex);
}
function lampProto() {
  const p = (geo, hex) => { geo = geo.toNonIndexed(); geo.deleteAttribute('uv'); return paint(geo, hex); };
  return mergeGeometries([
    p(new THREE.CylinderGeometry(0.3, 0.35, 0.7, 8).translate(0, 0.35, 0), '#c9c1b2'),     // concrete base
    p(new THREE.CylinderGeometry(0.08, 0.11, 8.5, 6).translate(0, 4.6, 0), '#4a4744'),
    p(new THREE.BoxGeometry(2.4, 0.16, 0.35).translate(0, 8.8, 0), '#4a4744'),             // twin arm
    ...[-1.1, 1.1].map(x => p(new THREE.BoxGeometry(0.6, 0.14, 0.4).translate(x, 8.66, 0), '#ffe7b0')),
  ]);
}

const CAR_COLOURS = ['#f2f0eb', '#e8e6e1', '#1d1f24', '#2b2d33', '#8d9196', '#b9bcc0', '#6f7378', '#8e2d3c', '#2f4f7a', '#46566a', '#c8b89a', '#5b6b4f'];

export function buildParking(data, heightAt, buildings) {
  const r = rng(11), group = new THREE.Group(), material = solidMaterial();
  const isFree = (x, z) => !buildings.grid.at(x, z).some(b => inside(b.rings, x, z));
  const cars = [], lines = [], lamps = [], zebra = [];
  for (const a of data.areas.filter(isLot)) {
    const rings = a.rings.map(toPts), lot = layoutLot(rings, isFree);
    for (const st of lot.stalls) {
      lines.push([st.a, lot.ux, lot.uz]); lines.push([st.b, lot.ux, lot.uz]);
      if (r() < 0.62) cars.push([st.x + (r() - 0.5) * 0.25, st.z + (r() - 0.5) * 0.25, Math.atan2(st.ax, st.az) + (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.06]);
    }
    lamps.push(...lot.lamps);
  }

  // crosswalks: where a campus footpath crosses a road, zebra bars across the road's width
  const campus = data.areas.filter(a => a.k === 'campus' && /Loyola/.test(a.name || '')).map(a => a.rings.map(toPts));
  const onCampus = (x, z) => campus.some(c => inside(c, x, z));
  const segs = k => data.paths.filter(p => p.k === k).flatMap(p => { const q = toPts(p.p); return q.slice(1).map((b, i) => [q[i], b, p.w]); });
  const roads = segs('road'), G = new Map(), key = (x, z) => `${Math.floor(x / 40)},${Math.floor(z / 40)}`;
  for (const s of roads) { const k = key((s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2); if (!G.has(k)) G.set(k, []); G.get(k).push(s); }
  const near = (x, z) => { const out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...(G.get(`${Math.floor(x / 40) + i},${Math.floor(z / 40) + j}`) || [])); return out; };
  const seen = new Set();
  for (const [p, q] of segs('path')) {
    for (const [a, b, w] of near((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)) {
      const d1x = q[0] - p[0], d1z = q[1] - p[1], d2x = b[0] - a[0], d2z = b[1] - a[1], den = d1x * d2z - d1z * d2x;
      if (Math.abs(den) < 1e-6) continue;
      const t = ((a[0] - p[0]) * d2z - (a[1] - p[1]) * d2x) / den, u = ((a[0] - p[0]) * d1z - (a[1] - p[1]) * d1x) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = p[0] + d1x * t, z = p[1] + d1z * t, k = `${Math.round(x / 6)},${Math.round(z / 6)}`;
      if (seen.has(k) || !onCampus(x, z)) continue;
      seen.add(k);
      const L = Math.hypot(d2x, d2z), rx = d2x / L, rz = d2z / L; // road direction
      for (let o = -w / 2 + 0.5; o <= w / 2 - 0.4; o += 1.1) zebra.push([x - rz * o, z + rx * o, Math.atan2(rx, rz)]);
    }
  }

  // instancing, by cell
  const protos = { car: carProto(), line: barProto('#f4f1ea'), zebra: barProto('#f7f5ef'), lamp: lampProto() };
  const cells = new Map(), put = (kind, it) => { const k = `${kind}:${Math.floor(it[0] / CELL)},${Math.floor(it[1] / CELL)}`; if (!cells.has(k)) cells.set(k, { kind, list: [] }); cells.get(k).list.push(it); };
  cars.forEach(c => put('car', c));
  lines.forEach(([[x, z], ux, uz]) => put('line', [x, z, Math.atan2(-uz, ux)])); // separators run across the lot
  zebra.forEach(z => put('zebra', z));
  lamps.forEach(([x, z]) => put('lamp', [x, z, 0]));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  for (const { kind, list } of cells.values()) {
    const mesh = new THREE.InstancedMesh(protos[kind], material, list.length);
    list.forEach(([x, z, yaw], i) => {
      q.setFromAxisAngle(up, yaw);
      const sc = kind === 'line' ? new THREE.Vector3(0.12, 1, STALL_D - 0.3) : kind === 'zebra' ? new THREE.Vector3(0.55, 1, 3.0) : new THREE.Vector3(1, 1, 1);
      m4.compose(new THREE.Vector3(x, heightAt(x, z) + (kind === 'line' || kind === 'zebra' ? 0.04 : 0), z), q, sc);
      mesh.setMatrixAt(i, m4);
      if (kind === 'car') mesh.setColorAt(i, col.set(CAR_COLOURS[Math.floor(r() * CAR_COLOURS.length)]));
    });
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  const update = cam => { for (const m of group.children) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < FAR; };
  return { group, update, stats: { cars: cars.length, stallLines: lines.length, crosswalkBars: zebra.length, lotLamps: lamps.length, drawCalls: group.children.length } };
}
