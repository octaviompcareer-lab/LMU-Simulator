// landmarks/kit.js: small builders shared by the LMU landmarks. Every part is a plain geometry in WORLD x/z (local
// metres) with y measured up from the building's level pad, coloured per vertex with paint(), then merged into one
// mesh drawn with the shared material (one draw call per landmark).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../look.js';

export function kit() {
  const parts = [];
  const add = (geo, col) => { parts.push(paint(geo.index ? geo.toNonIndexed() : geo, col)); return geo; };

  // An axis-free box: centre (x, z), size w (along angle a) x d, from y0 to y1, turned a radians about y.
  const box = (x, z, w, d, y0, y1, col, a = 0) =>
    add(new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0).rotateY(-a).translate(x, 0, z), col);

  // A footprint ring [[x, z], ...] extruded from y0 to y1.
  const prism = (ring, y0, y1, col) => {
    const sh = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
    return add(new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0), col);
  };

  // A flat shape drawn in a vertical plane: points [[u, v], ...] (u across, v up), thickness t, placed at (x, y, z)
  // facing angle a (0 faces +z / south). Good for arch insets, rose windows and clock faces standing proud of a wall.
  const plate = (pts, t, x, y, z, a, col, holes = []) => {
    const sh = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(([u, v]) => new THREE.Vector2(u, v))));
    return add(new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 1 }).rotateY(a).translate(x, y, z), col);
  };

  // Outline of a pointed (Gothic) arch of width w and total height h, springing at height s.
  const pointed = (w, h, s, seg = 8) => {
    const R = Math.max(0.1, h - s), r = (R * R + w * w / 4) / w, cx = w / 2 - r; // right arc, centred left of the axis
    const top = Math.atan2(R, -cx), right = [];
    for (let i = 0; i <= seg; i++) { const t = (i / seg) * top; right.push([cx + r * Math.cos(t), s + r * Math.sin(t)]); }
    right[right.length - 1] = [0, h];
    const left = right.slice(0, -1).reverse().map(([u, v]) => [-u, v]);
    return [[-w / 2, 0], [w / 2, 0], ...right, ...left];
  };
  const circle = (r, n = 16, cu = 0, cv = 0) => Array.from({ length: n }, (_, i) => [cu + r * Math.cos(i / n * Math.PI * 2), cv + r * Math.sin(i / n * Math.PI * 2)]);

  // A gabled roof over a rectangle centred (x, z), length L along angle a, width W, eave y, ridge rise, overhang ov.
  const gable = (x, z, L, W, y, rise, col, a = 0, ov = 0.5) => {
    const l = L / 2 + ov, w = W / 2 + ov, k = rise * (w / (W / 2)), yE = y + rise - k;
    const v = [[-l, yE, -w], [l, yE, -w], [l, y + rise, 0], [-l, y + rise, 0], [l, yE, w], [-l, yE, w]];
    const pos = [0, 2, 1, 0, 3, 2, 4, 3, 5, 4, 2, 3].flatMap(i => v[i]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.rotateY(-a).translate(x, 0, z); g.computeVertexNormals();
    // triangular gable walls (end faces) are added by the caller where the wall colour is known
    return add(g, col);
  };
  const gableEnd = (x, z, W, y, rise, col, a = 0) => // a triangle in the plane across the ridge, at (x, z)
    plate([[-W / 2, 0], [W / 2, 0], [0, rise]], 0.3, x, y, z, a, col);

  const mesh = (material, y) => {
    const geo = mergeGeometries(parts.map(g => { g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute('uv'); return g; }));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material);
    m.position.y = y;
    return m;
  };

  return { parts, add, box, prism, plate, pointed, circle, gable, gableEnd, mesh };
}

// Offset a ring by d metres outward (d < 0 shrinks it). Rings are counter-clockwise in x/z as fetch_campus.py writes
// them, so the outward normal of edge a->b is (dz, -dx).
export function offset(r, d) {
  const n = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L, -dx / L]; };
  return r.map((p, i) => {
    const n1 = n(r[(i - 1 + r.length) % r.length], p), n2 = n(p, r[(i + 1) % r.length]);
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = d / Math.max(0.5, mx * n1[0] + mz * n1[1]);
    return [p[0] + mx * k, p[1] + mz * k];
  });
}
