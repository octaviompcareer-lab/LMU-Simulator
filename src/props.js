// props.js: small street furniture that makes the campus read as a campus up close: lamp posts along its paths and
// roads, benches beside the footpaths and trash cans beside most benches. Instanced: one draw call per prototype per 250 m cell, culled by distance
// like the trees. Only inside the LMU campus outline (data.areas, k = campus), so the cost stays where people walk.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidMaterial, paint } from './look.js';
import { toPts, inside, rng } from './geom.js';

const CELL = 250, FAR = 700;

function prototypes() {
  const nonIdx = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
  const lamp = mergeGeometries([
    paint(nonIdx(new THREE.CylinderGeometry(0.22, 0.28, 0.5, 8).translate(0, 0.25, 0)), '#2f2a2a'),
    paint(nonIdx(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 6).translate(0, 2.0, 0)), '#2f2a2a'),
    paint(nonIdx(new THREE.CylinderGeometry(0.26, 0.12, 0.5, 6).translate(0, 4.05, 0)), '#ffe7b0'),  // warm glass
    paint(nonIdx(new THREE.ConeGeometry(0.34, 0.3, 6).translate(0, 4.45, 0)), '#2f2a2a'),
  ]);
  const bench = mergeGeometries([
    paint(nonIdx(new THREE.BoxGeometry(1.8, 0.08, 0.45).translate(0, 0.45, 0)), '#9a6a45'),          // seat
    paint(nonIdx(new THREE.BoxGeometry(1.8, 0.4, 0.06).rotateX(-0.15).translate(0, 0.72, -0.22)), '#9a6a45'), // back
    ...[-0.8, 0.8].map(x => paint(nonIdx(new THREE.BoxGeometry(0.08, 0.45, 0.45).translate(x, 0.22, 0)), '#2f2a2a')),
  ]);
  const can = mergeGeometries([ // campus trash and recycling can
    paint(nonIdx(new THREE.CylinderGeometry(0.3, 0.28, 0.95, 10).translate(0, 0.475, 0)), '#3b4a3f'),
    paint(nonIdx(new THREE.CylinderGeometry(0.33, 0.33, 0.12, 10).translate(0, 1.0, 0)), '#2c2f2c'),
    paint(nonIdx(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 10).translate(0, 0.7, 0)), '#8e2d3c'),
  ]);
  // the plain modern post by the film school and along the east side: a straight pole with a flat lamp head
  const modern = mergeGeometries([
    paint(nonIdx(new THREE.CylinderGeometry(0.07, 0.09, 5, 6).translate(0, 2.5, 0)), '#8d9196'),
    paint(nonIdx(new THREE.BoxGeometry(0.75, 0.1, 0.3).translate(0.3, 5.0, 0)), '#6c7075'),
    paint(nonIdx(new THREE.BoxGeometry(0.5, 0.03, 0.22).translate(0.35, 4.94, 0)), '#ffe7b0'),
  ]);
  return [lamp, bench, can, modern];
}

export function buildProps(data, heightAt, buildings, ground) {
  const campus = data.areas.filter(a => a.k === 'campus' && /Loyola/.test(a.name || '')).map(a => a.rings.map(toPts));
  const r = rng(7), items = [[], [], [], []]; // lamps, benches, cans, modern posts: [x, z, yaw]
  const modern = (x, z) => (x > 1488 && x < 1590 && z > -512 && z < -380) || (x > 1735 && z > -540 && z < -300); // film school and arts center; Pereira and the east lots
  const lone = (x, z) => ![items[0], items[3]].some(l => l.some(q => Math.hypot(q[0] - x, q[1] - z) < 17)); // where walks run side by side, one lamp serves both
  const onCampus = (x, z) => campus.some(c => inside(c, x, z));
  const free = (x, z) => Math.hypot(x - 906, z + 55) > 18 && Math.hypot(x - 1602, z + 758) > 14 && !buildings.grid.at(x, z).some(b => inside(b.rings, x, z) || (b.floors && b.floors.some(f => x > f.x0 - 1 && x < f.x1 + 1 && z > f.z0 - 1 && z < f.z1 + 1)) || b.keepClear?.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r));
  for (const p of data.paths) {
    if (p.k === 'steps') continue;
    const pts = toPts(p.p), lampStep = p.k === 'road' ? 38 : 30;
    let carry = r() * lampStep, benchCarry = 30 + r() * 40;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az);
      if (L < 0.01) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, side = p.w / 2 + 0.7;
      for (let t = carry; t < L; t += lampStep) {
        const s = (Math.floor(t / lampStep) % 2 ? 1 : -1), x = ax + ux * t - uz * side * s, z = az + uz * t + ux * side * s;
        if (onCampus(x, z) && free(x, z) && lone(x, z)) items[modern(x, z) ? 3 : 0].push([x, z, Math.atan2(uz * s, -ux * s) - Math.PI / 2]);
      }
      carry = ((carry - L) % lampStep + lampStep) % lampStep;
      if (p.k === 'path') {
        for (let t = benchCarry; t < L; t += 45 + r() * 30) {
          const x = ax + ux * t + uz * (side + 0.3), z = az + uz * t - ux * (side + 0.3);
          if (onCampus(x, z) && free(x, z) && free(x + uz, z - ux)) {
            items[1].push([x, z, Math.atan2(-uz, ux)]);
            if (r() < 0.6) items[2].push([x + ux * 1.6, z + uz * 1.6, 0]); // a can beside most benches
          }
        }
        benchCarry = Math.max(5, benchCarry - L);
      }
    }
  }
  const protos = prototypes(), material = solidMaterial(), group = new THREE.Group(), cells = new Map();
  items.forEach((list, kind) => list.forEach(it => {
    const k = `${kind}:${Math.floor(it[0] / CELL)},${Math.floor(it[1] / CELL)}`;
    if (!cells.has(k)) cells.set(k, { kind, list: [] });
    cells.get(k).list.push(it);
  }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  for (const { kind, list } of cells.values()) {
    const mesh = new THREE.InstancedMesh(protos[kind], material, list.length);
    list.forEach(([x, z, yaw], i) => { q.setFromAxisAngle(up, yaw); m4.compose(new THREE.Vector3(x, heightAt(x, z), z), q, one); mesh.setMatrixAt(i, m4); });
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  const update = cam => { for (const m of group.children) m.visible = m.boundingSphere.center.distanceTo(cam) - m.boundingSphere.radius < FAR; };
  return { group, update, stats: { lamps: items[0].length + items[3].length, benches: items[1].length, cans: items[2].length, drawCalls: group.children.length } };
}
