// campus.js: the part of the world that is open. For now that's the LMU campus (its OpenStreetMap outline, grown
// by a margin so the perimeter sidewalks count); everything off campus can be seen but not visited. A soft glowing
// band marks the edge, so you can tell where it is from the ground and from the map.
import * as THREE from 'three';
import { toPts, inside } from './geom.js';
import { offset } from './landmarks/kit.js';

const MARGIN = 14;

export function campusBounds(data, name) {
  const outline = data.areas.find(a => a.k === 'campus' && /Loyola Marymount/.test(a.name || ''));
  if (!outline) return null;
  const base = toPts(outline.rings[0]);
  // grow outward whichever way the ring winds: keep the offset that encloses more area
  const a = offset(base, MARGIN), b = offset(base, -MARGIN);
  const ar = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  const ring = ar(a) > ar(b) ? a : b;
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  const test = (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && inside([ring], x, z);
  // the nearest open spot to (x, z): itself if open, else a few metres inside the nearest point of the edge
  const nearest = (x, z) => {
    if (test(x, z)) return [x, z];
    let best = null;
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      const px = ax + dx * t, pz = az + dz * t, d = (px - x) ** 2 + (pz - z) ** 2;
      if (!best || d < best[2]) best = [px, pz, d];
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    for (let k = 1; k < 40; k++) { const f = k * 0.01, p = [best[0] + (cx - best[0]) * f, best[1] + (cz - best[1]) * f]; if (test(...p)) return p; }
    return [cx, cz];
  };
  return { ring, test, nearest, box: [x0, z0, x1, z1] };
}

// the edge marker: a ribbon a little over head height that glows at the bottom and fades upward
export function buildCampusEdge(bounds, heightAt) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64;
  const g = c.getContext('2d'), grad = g.createLinearGradient(0, 64, 0, 0);
  grad.addColorStop(0, 'rgba(255,214,150,0.75)'); grad.addColorStop(0.35, 'rgba(255,170,120,0.3)'); grad.addColorStop(1, 'rgba(255,150,120,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const pos = [], uv = [], H = 2.6, r = bounds.ring;
  for (let i = 0; i < r.length; i++) {
    const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 6));
    for (let k = 0; k < n; k++) {
      const p = [ax + (bx - ax) * k / n, az + (bz - az) * k / n], q = [ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n];
      const hp = heightAt(...p) - 0.3, hq = heightAt(...q) - 0.3;
      pos.push(p[0], hp, p[1], q[0], hq, q[1], q[0], hq + H, q[1], p[0], hp, p[1], q[0], hq + H, q[1], p[0], hp + H, p[1]);
      uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
  mesh.renderOrder = 2; mesh.name = 'campus-edge';
  return mesh;
}
