// minimap.js: a round map in the corner. The whole area is painted ONCE into an offscreen canvas (2 m per pixel)
// from the same data and palette as the world; each frame only draws a rotated crop of it around the player and
// the arrow, so it costs next to nothing. Heading-up: the map turns so the way you face is always up. The painted
// map is shared with the full-screen map (bigmap.js), which M or a click on the minimap opens.
import { palette } from './look.js';
import { toPts } from './geom.js';
import { isLot } from './parking.js';

const MPP = 2, RANGE = 220; // metres per pixel in the painted map; metres from centre to edge of the round view

export function createMinimap(data, field, landmarkIds, el) {
  const { x0, z0, W, D } = field, s = 1 / MPP;
  const map = document.createElement('canvas');
  map.width = Math.ceil(W * s); map.height = Math.ceil(D * s);
  const c = map.getContext('2d'), X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const ring = r => { c.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) c.lineTo(X(p[0]), Z(p[1])); c.closePath(); };
  c.fillStyle = palette.ground; c.fillRect(0, 0, map.width, map.height);
  const t = data.terrain;
  if (t.sea !== undefined) {
    c.fillStyle = palette.ocean;
    for (let j = 0; j < t.nz; j++) for (let i = 0; i < t.nx; i++) if (t.h[j * t.nx + i] < t.sea + 0.5)
      c.fillRect(X(t.x0 + (i - 0.5) * t.dx), Z(t.z0 + (j - 0.5) * t.dz), t.dx * s + 1, t.dz * s + 1);
  }
  for (const k of ['grass', 'park', 'wood', 'sand', 'pitch', 'paving', 'water']) {
    c.fillStyle = palette[k];
    for (const a of data.areas) if (a.k === k) { c.fillStyle = isLot(a) ? palette.lot : palette[k]; c.beginPath(); a.rings.map(toPts).forEach(ring); c.fill('evenodd'); }
  }
  c.lineCap = c.lineJoin = 'round';
  for (const k of ['road', 'path']) {
    c.strokeStyle = k === 'road' ? '#8a8078' : '#ecdcbc';
    for (const p of data.paths) if (p.k === k) {
      const pts = toPts(p.p); c.lineWidth = Math.max(1, p.w * s * (k === 'road' ? 1 : 1.6));
      c.beginPath(); c.moveTo(X(pts[0][0]), Z(pts[0][1])); for (const q of pts) c.lineTo(X(q[0]), Z(q[1])); c.stroke();
    }
  }
  for (const b of data.buildings) {
    if (b.noMap) continue;
    c.fillStyle = landmarkIds.has(b.id) ? palette.accent : '#f3e4c8';
    c.beginPath(); b.rings.map(toPts).forEach(ring); c.fill('evenodd');
  }

  const view = el.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), size = el.clientWidth || 168;
  el.width = el.height = Math.round(size * dpr);
  function draw(px, pz, yaw) {
    const n = el.width, k = n / 2 / (RANGE * s); // screen px per map px
    view.setTransform(1, 0, 0, 1, 0, 0);
    view.clearRect(0, 0, n, n);
    view.save();
    view.beginPath(); view.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2); view.clip();
    view.fillStyle = palette.ground; view.fillRect(0, 0, n, n);
    view.translate(n / 2, n / 2); view.rotate(yaw); view.scale(k, k);
    view.drawImage(map, -X(px), -Z(pz));
    view.restore();
    // the player: an arrow pointing up (the way the camera faces)
    view.fillStyle = '#fff6e8'; view.strokeStyle = 'rgb(52 34 58 / .9)'; view.lineWidth = 2 * dpr;
    const a = 7 * dpr;
    view.beginPath(); view.moveTo(n / 2, n / 2 - a * 1.3); view.lineTo(n / 2 + a, n / 2 + a); view.lineTo(n / 2, n / 2 + a * 0.4); view.lineTo(n / 2 - a, n / 2 + a); view.closePath();
    view.fill(); view.stroke();
  }
  draw.painted = { map, x0, z0, s };
  return draw;
}
