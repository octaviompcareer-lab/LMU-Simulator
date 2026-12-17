// roadside.js: LMU Drive where it runs under the Leavey footbridge, and the bridge's two landings. From street
// photos (reference only): the road sits in a cut between planted slopes thick with shrubs, flowering groundcover,
// agaves and a few trees; concrete curbs, white lane and edge lines. Everything is placed along the road lines in
// the data, kept off other roads, paths and buildings.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';
import { rng } from './geom.js';

const BOX = [1000, -385, 1215, -250]; // x0, z0, x1, z1: the stretch to dress
const BRIDGE_A = [1146, -362], BRIDGE_B = [1118.7, -296.3];
const C = { curb: '#d6d1c6', gutter: '#a7a29a', line: '#f2efe6', shrubs: ['#4c6b34', '#58783a', '#617f3f', '#46622f', '#6d8a45'],
  bloom: ['#b2327a', '#d1477f', '#e38a2f', '#e8c13a', '#8f5bb3', '#f0eee6'], agave: ['#7f9a8a', '#8aa694', '#6f8f7d'],
  bark: '#cfc6b0', bark2: '#8c7a62', crown: ['#5d7d3c', '#6b8c46', '#53703a'], palm: '#6d8a45', trunk: '#8a7a63', mulch: '#6b5039' };

const segDist = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};

export function buildRoadside(heightAt, material, paths, blocked) {
  const k = kit(), { box, add } = k, r = rng(7);
  const inBox = (x, z) => x > BOX[0] && x < BOX[2] && z > BOX[1] && z < BOX[3];
  const lines = paths.map(p => ({ k: p.k, w: p.w || 2.4, pts: Array.from({ length: p.p.length / 2 }, (_, i) => [p.p[i * 2], p.p[i * 2 + 1]]) }))
    .filter(l => l.pts.some(([x, z]) => x > BOX[0] - 60 && x < BOX[2] + 60 && z > BOX[1] - 60 && z < BOX[3] + 60));
  const roads = lines.filter(l => l.k === 'road' && l.pts.some(([x, z]) => inBox(x, z)));
  // clear of every road and path (with a margin), of buildings, and of the bridge deck
  const clearOf = (x, z, m) => lines.every(l => { for (let i = 0; i + 1 < l.pts.length; i++) if (segDist(x, z, ...l.pts[i], ...l.pts[i + 1]) < l.w / 2 + m) return false; return true; });
  const underBridge = (x, z, m) => segDist(x, z, ...BRIDGE_A, ...BRIDGE_B) < 2.8 + m;
  const ok = (x, z, m = 0.8, tall = false) => inBox(x, z) && clearOf(x, z, m) && !blocked(x, z) && !underBridge(x, z, tall ? 3 : 0);

  const shrub = (x, z, s, col) => { const y = heightAt(x, z); add(new THREE.IcosahedronGeometry(s, 0).scale(1.25, 0.72, 1.1).rotateY(r() * 6).translate(x, y + s * 0.45, z), col); };
  const bloom = (x, z) => { const y = heightAt(x, z), c = C.bloom[Math.floor(r() * C.bloom.length)]; for (let i = 0; i < 4; i++) add(new THREE.IcosahedronGeometry(0.32, 0).translate(x + (r() - 0.5) * 1.1, y + 0.25, z + (r() - 0.5) * 1.1), i ? c : C.shrubs[0]); };
  const agave = (x, z) => { const y = heightAt(x, z), c = C.agave[Math.floor(r() * 3)]; for (let i = 0; i < 7; i++) { const t = i / 7 * Math.PI * 2 + r(); add(new THREE.ConeGeometry(0.16, 1.2, 3).translate(0, 0.6, 0).rotateZ(0.75).rotateY(t).translate(x, y, z), c); } add(new THREE.ConeGeometry(0.12, 1.1, 3).translate(x, y + 0.55, z), c); };
  const tree = (x, z, i) => {
    const y = heightAt(x, z);
    if (i % 3 === 2) { // a palm
      const H = 10 + r() * 4; add(new THREE.CylinderGeometry(0.2, 0.3, H, 7).translate(x, y + H / 2, z), C.trunk);
      for (let j = 0; j < 10; j++) { const t = j / 10 * Math.PI * 2; add(new THREE.ConeGeometry(0.45, 3.6, 4).scale(1, 1, 0.25).translate(0, 1.8, 0).rotateX(Math.PI / 2 + 0.6).rotateY(-t + Math.PI / 2).translate(x, y + H, z), C.palm); }
      return;
    }
    const H = 3.5 + r() * 2; add(new THREE.CylinderGeometry(0.2, 0.3, H, 7).translate(x, y + H / 2, z), i % 2 ? C.bark : C.bark2);
    for (let j = 0; j < 7; j++) { const t = j * 0.95 + r(); add(new THREE.IcosahedronGeometry(1.7 + r() * 0.6, 1).scale(1.2, 0.8, 1.2).translate(x + Math.cos(t) * 1.7, y + H + 0.4 + (j % 3) * 0.7, z + Math.sin(t) * 1.7), C.crown[(i + j) % 3]); }
  };

  let treeN = 0;
  for (const road of roads) {
    const half = road.w / 2;
    for (let i = 0; i + 1 < road.pts.length; i++) {
      const [ax, az] = road.pts[i], [bx, bz] = road.pts[i + 1], L = Math.hypot(bx - ax, bz - az), d = [(bx - ax) / L, (bz - az) / L], n = [-d[1], d[0]], ang = Math.atan2(d[1], d[0]);
      for (let s = 0; s < L; s += 1.5) {
        const cx = ax + d[0] * (s + 0.75), cz = az + d[1] * (s + 0.75);
        if (!inBox(cx, cz)) continue;
        const y = heightAt(cx, cz);
        // road paint: dashed lane line down the middle, solid edge lines
        if (Math.floor(s / 1.5) % 4 < 2) box(cx, cz, 1.5, 0.14, y + 0.03, y + 0.07, C.line, ang);
        for (const side of [-1, 1]) {
          const ex = cx + n[0] * side * (half - 0.45), ez = cz + n[1] * side * (half - 0.45);
          box(ex, ez, 1.52, 0.13, heightAt(ex, ez) + 0.03, heightAt(ex, ez) + 0.07, C.line, ang);
          // curb and gutter, where the curb would not run into another road
          const kx = cx + n[0] * side * (half + 0.15), kz = cz + n[1] * side * (half + 0.15);
          if (roads.every(o => o === road || o.pts.every((p, j) => j + 1 >= o.pts.length || segDist(kx, kz, ...p, ...o.pts[j + 1]) > o.w / 2 + 0.2))) {
            const ky = heightAt(kx, kz);
            box(kx, kz, 1.52, 0.3, ky - 0.3, ky + 0.16, C.curb, ang);
            box(cx + n[0] * side * (half - 0.2), cz + n[1] * side * (half - 0.2), 1.52, 0.4, y - 0.2, y + 0.025, C.gutter, ang);
          }
          // the planted slope: rows of shrubs, flowering groundcover, agaves, now and then a tree
          for (const off of [2.2, 3.6, 5.2, 6.8, 8.6]) {
            const j = (r() - 0.5) * 1.2, px = cx + n[0] * side * (half + off) + d[0] * j, pz = cz + n[1] * side * (half + off) + d[1] * j;
            if (!ok(px, pz)) continue;
            const v = r();
            if (v < 0.5) shrub(px, pz, 0.7 + r() * 0.6, C.shrubs[Math.floor(r() * C.shrubs.length)]);
            else if (v < 0.75) bloom(px, pz);
            else if (v < 0.85) agave(px, pz);
          }
          const tx = cx + n[0] * side * (half + 5.5), tz = cz + n[1] * side * (half + 5.5);
          if (Math.floor(s / 1.5) % 9 === (side > 0 ? 3 : 7) && ok(tx, tz, 3, true)) tree(tx, tz, treeN++);
        }
      }
    }
  }

  // the bridge landings: planter beds with shrubs and flowers either side of each end
  const D = [(BRIDGE_B[0] - BRIDGE_A[0]), (BRIDGE_B[1] - BRIDGE_A[1])], DL = Math.hypot(...D); D[0] /= DL; D[1] /= DL;
  const N = [-D[1], D[0]];
  for (const [end, dir, len] of [[BRIDGE_A, -1, 24], [BRIDGE_B, 1, 7]]) for (const side of [-1, 1]) {
    for (let a = 0; a < len; a += 1.1) for (const t of [3.6, 4.8, 6.0]) {
      const x = end[0] + D[0] * dir * (a - 1) + N[0] * side * t, z = end[1] + D[1] * dir * (a - 1) + N[1] * side * t;
      if (blocked(x, z) || !clearOf(x, z, 0.5)) continue;
      if (t === 3.6) { const y = heightAt(x, z); box(x, z, 1.15, 0.3, y - 0.2, y + 0.45, '#e3d2ae', Math.atan2(D[1], D[0])); continue; } // bed edge
      r() < 0.6 ? shrub(x, z, 0.55 + r() * 0.35, C.shrubs[Math.floor(r() * 5)]) : bloom(x, z);
    }
  }
  const g = new THREE.Group();
  g.add(k.mesh(material, 0));
  g.name = 'roadside';
  return g;
}
