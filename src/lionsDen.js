// lionsDen.js: the Lion's Den, LMU's student-run coffee shop, on the garden side of Malone's ground floor, and the spots
// round it: the Living Room next door, the shaded terrace behind its low white wall, the old pine with its seat wall and
// the blue-awninged door at Malone's corner, and QDOBA under the Palm Walk pergola. Where things are comes from Google
// Maps and Street View; no photo shows the shopfront itself, so its glass, sign and furniture are a likely version.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

const T = { x0: 1655.8, x1: 1694.6, z0: -664.2, z1: -655.4 }, FACE = -655.62; // the terrace, and the plane of Malone's wall
export const DEN_AREAS = [
  { k: 'paving', name: "The Lion's Den", rings: [[T.x0, T.z0, T.x1, T.z0, T.x1, T.z1, T.x0, T.z1]] },
  { k: 'paving', rings: [[1694.6, -659.5, 1722, -662, 1724, -652, 1716.6, -651.6, 1689.8, -651.6, 1689.8, -655.5, 1694.6, -655.5]], c: '#cfc4b0' },
];

function sheet(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: true }); }
const words = (text, size, bg, fg, font = 'Georgia, serif', sub) => sheet(1024, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${size}px ${font}`; g.fillText(text, w / 2, sub ? h * 0.4 : h * 0.53); if (sub) { g.font = `500 34px Helvetica, Arial, sans-serif`; g.fillText(sub, w / 2, h * 0.8); } });
// what you see through the glass: a warm room with a counter, chalk menu boards, shelves and lamps; or a stage and sofas
const room = den => sheet(1536, 384, (g, w, h) => {
  const wall = g.createLinearGradient(0, 0, 0, h); wall.addColorStop(0, '#5d3a2a'); wall.addColorStop(1, '#8a5a3c'); g.fillStyle = wall; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4a3024'; g.fillRect(0, h * 0.86, w, h * 0.14);
  if (den) { for (let i = 0; i < 3; i++) { g.fillStyle = '#20262a'; g.fillRect(560 + i * 230, 46, 210, 104); g.fillStyle = '#e9e2d0'; for (let j = 0; j < 6; j++) g.fillRect(576 + i * 230, 62 + j * 14, 90 + (j * 37 + i * 20) % 60, 4); }
    g.fillStyle = '#c79a63'; g.fillRect(520, 214, 760, 20); g.fillStyle = '#7a2230'; g.fillRect(530, 234, 740, 98);                       // the counter
    g.fillStyle = '#c9cdd0'; g.fillRect(620, 164, 92, 50); g.fillStyle = '#2b2f33'; g.fillRect(632, 180, 68, 12); g.fillStyle = '#dfe9ea'; g.fillRect(980, 168, 150, 46); g.fillStyle = '#d9a25a'; for (let i = 0; i < 6; i++) g.fillRect(990 + i * 23, 196, 15, 12);
    for (const [x, c] of [[800, '#c8392b'], [900, '#2f3d5c']]) { g.fillStyle = c; g.fillRect(x, 156, 46, 60); g.fillStyle = '#d2a27c'; g.beginPath(); g.arc(x + 23, 138, 19, 0, 7); g.fill(); g.fillStyle = '#22262b'; g.fillRect(x + 4, 117, 38, 13); } }
  else { g.fillStyle = '#3a2a40'; g.fillRect(860, 60, 520, 250); g.fillStyle = '#6b4a35'; g.fillRect(830, 290, 580, 40); g.fillStyle = '#1f2226'; g.fillRect(1100, 170, 6, 120); }
  for (let i = 0; i < 4; i++) { const x = 80 + i * 118; g.fillStyle = i % 2 ? '#8e3a32' : '#3f5a55'; g.fillRect(x, 250, 92, 56); g.fillRect(x - 6, 226, 16, 80); g.fillStyle = '#2f221b'; g.fillRect(x + 20, 306, 50, 24); }  // sofas
  for (let i = 0; i < 9; i++) { const x = 90 + i * 170, l = g.createRadialGradient(x, 54, 2, x, 54, 70); l.addColorStop(0, 'rgba(255,226,160,.95)'); l.addColorStop(0.2, 'rgba(255,206,130,.45)'); l.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = l; g.fillRect(x - 80, 0, 160, 140); g.fillStyle = '#2a2a2a'; g.fillRect(x - 1, 0, 2, 46); }
});

export function buildLionsDen(heightAt, material, grid) {
  const k = kit(), { box, add } = k, g = new THREE.Group(), hy = heightAt, Y = hy(1675, -660) + 0.14;
  const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const put = (ring, rest) => grid.add({ id: 'x_den', rings: [ring], base: Y - 1, top: Y, h: 1, ...rest }, Math.min(...ring.map(p => p[0])), Math.min(...ring.map(p => p[1])), Math.max(...ring.map(p => p[0])), Math.max(...ring.map(p => p[1])));
  const block = (x0, z0, x1, z1, top, base = Y - 0.6) => put(rect(x0, z0, x1, z1), { base, top });
  // a sign or picture facing the garden (north), or south
  const face = (mat, w, h, x, y, z, south = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); if (!south) m.rotation.y = Math.PI; g.add(m); };

  // --- the terrace: pavers, a low white wall along the lawn with a gap at the west end and one in the middle
  box((T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2, T.x1 - T.x0, T.z1 - T.z0, Y - 0.6, Y, '#cbbfa9');
  for (let x = T.x0 + 2; x < T.x1; x += 2) box(x, (T.z0 + T.z1) / 2, 0.05, T.z1 - T.z0, Y, Y + 0.008, '#b3a78f'); for (let z = T.z0 + 2; z < T.z1; z += 2) box((T.x0 + T.x1) / 2, z, T.x1 - T.x0, 0.05, Y, Y + 0.008, '#b3a78f');
  put(rect(T.x0, T.z0, T.x1, T.z1), { solids: [], floors: [{ x0: T.x0, x1: T.x1, z0: T.z0, z1: T.z1, y: Y }] });
  for (const [x0, x1] of [[1658.6, 1672.5], [1676, 1694.6]]) { box((x0 + x1) / 2, T.z0, x1 - x0, 0.4, Y - 0.8, Y + 0.62, '#f2efe8'); box((x0 + x1) / 2, T.z0, x1 - x0 + 0.1, 0.5, Y + 0.62, Y + 0.7, '#e2ddd1'); block(x0, T.z0 - 0.2, x1, T.z0 + 0.2, Y + 0.7); }

  // --- the two shopfronts in Malone's ground floor
  const front = (x0, x1, mat, door) => { const cx = (x0 + x1) / 2, w = x1 - x0, H = 2.9;
    box(cx, FACE, w + 0.5, 0.16, Y, Y + H + 0.35, '#2b2f33'); face(mat, w, H - 0.3, cx, Y + 0.3 + (H - 0.3) / 2, FACE - 0.1); box(cx, FACE - 0.1, w, 0.12, Y, Y + 0.3, '#6b4a35');
    for (let i = 0; i <= Math.round(w / 1.9); i++) box(x0 + i * w / Math.round(w / 1.9), FACE - 0.13, 0.08, 0.08, Y, Y + H, '#2b2f33'); box(cx, FACE - 0.13, w, 0.08, Y + 2.25, Y + 2.33, '#2b2f33');
    box(door, FACE - 0.2, 1.9, 0.06, Y, Y + 2.25, '#22262a'); box(door - 0.47, FACE - 0.24, 0.72, 0.02, Y + 0.25, Y + 2.1, '#d9b07a'); box(door + 0.47, FACE - 0.24, 0.72, 0.02, Y + 0.25, Y + 2.1, '#d9b07a'); for (const s of [-0.09, 0.09]) box(door + s, FACE - 0.28, 0.03, 0.03, Y + 0.9, Y + 1.5, '#c9cdd0'); };
  front(1674.5, 1688.6, room(true), 1677.4); front(1661, 1672.4, room(false), 1670.4);
  add(new THREE.BoxGeometry(14.4, 0.08, 1.7).rotateX(-0.3).translate(1681.5, Y + 3.2, FACE - 0.85), '#8e2d3c'); for (let i = 0; i < 12; i += 2) add(new THREE.BoxGeometry(1.2, 0.085, 1.71).rotateX(-0.3).translate(1674.9 + i * 1.2, Y + 3.205, FACE - 0.85), '#f0e6d2'); // the striped awning
  face(words("THE LION'S DEN", 88, '#2a2320', '#f3e3c0', 'Georgia, serif', 'STUDENT-RUN COFFEE'), 7.4, 1.15, 1681.5, Y + 4.15, FACE - 0.2); box(1681.5, FACE - 0.05, 7.6, 0.2, Y + 3.5, Y + 4.8, '#2a2320');
  face(words('THE LIVING ROOM', 76, '#2f3d5c', '#f3ead9'), 5.4, 0.84, 1666.7, Y + 3.8, FACE - 0.2); box(1666.7, FACE - 0.05, 5.6, 0.2, Y + 3.3, Y + 4.3, '#2f3d5c');

  // --- on the terrace: cafe tables, two pairs of easy chairs, planters, an A-board and strings of lights
  const table = (x, z, umb) => { add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12).translate(x, Y + 0.74, z), '#5b4030'); add(new THREE.CylinderGeometry(0.05, 0.16, 0.74, 6).translate(x, Y + 0.37, z), '#26292b');
    add(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8).translate(x + 0.14, Y + 0.82, z), '#f4f0e6');
    for (let j = 0; j < 3; j++) { const q = j * 2.09 + x, sx = x + Math.cos(q) * 0.85, sz = z + Math.sin(q) * 0.85; box(sx, sz, 0.42, 0.42, Y + 0.42, Y + 0.47, '#a3263b', -q); box(x + Math.cos(q) * 1.05, z + Math.sin(q) * 1.05, 0.05, 0.42, Y + 0.47, Y + 0.88, '#a3263b', q); box(sx, sz, 0.06, 0.06, Y, Y + 0.42, '#26292b'); }
    if (umb) { add(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 5).translate(x, Y + 1.25, z), '#e9e6df'); add(new THREE.ConeGeometry(1.5, 0.5, 8).translate(x, Y + 2.55, z), umb); }
    block(x - 0.4, z - 0.4, x + 0.4, z + 0.4, Y + 0.75); };
  for (const [x, z, u] of [[1681.5, -660.6, '#a3263b'], [1685.4, -661.6, '#e8dcc0'], [1689.4, -660.4, '#a3263b'], [1692.4, -662], [1684.2, -658.4], [1688.4, -657.6]]) table(x, z, u);
  for (const [x, z, a] of [[1661.5, -661.8, 0], [1664.9, -661.8, Math.PI], [1667.8, -659.2, 0], [1671, -659.2, Math.PI]]) { box(x, z, 0.85, 0.85, Y + 0.12, Y + 0.45, '#6d7f6a'); box(x - Math.cos(a) * 0.36, z, 0.16, 0.85, Y + 0.45, Y + 0.95, '#5f705c'); for (const s of [-0.38, 0.38]) box(x, z + s, 0.8, 0.12, Y + 0.45, Y + 0.65, '#5f705c'); }
  for (const x of [1663.2, 1669.4]) box(x, x < 1665 ? -661.8 : -659.2, 0.8, 0.8, Y + 0.3, Y + 0.38, '#8a6446');
  for (const x of [1673.4, 1689.3, 1660.2]) { box(x, -656.4, 0.8, 0.8, Y, Y + 0.6, '#4a4642'); add(new THREE.IcosahedronGeometry(0.6, 1).scale(1, 1.3, 1).translate(x, Y + 1.2, -656.4), '#4d6c36'); }
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.7, 1.05, 0.05).rotateX(s * 0.2).translate(1675.6, Y + 0.52, -658.4 + s * 0.12), '#3a2f28'); face(sheet(256, 384, (c, w, h) => { c.fillStyle = '#20262a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3e3c0'; c.textAlign = 'center'; c.font = '700 40px Georgia, serif'; c.fillText('Drink', w / 2, 90); c.fillText('Special', w / 2, 138); c.font = '30px Georgia, serif'; c.fillText('Open', w / 2, 240); c.fillText('til midnight', w / 2, 280); }), 0.58, 0.85, 1675.6, Y + 0.56, -658.62);
  const poles = [1658.6, 1667.6, 1676.6, 1685.6, 1694.4];
  for (const x of poles) box(x, T.z0, 0.09, 0.09, Y, Y + 3.5, '#33373a');
  for (let i = 0; i < poles.length; i++) { const strand = (x0, z0, y0, x1, z1, y1) => { for (let t = 0.06; t < 1; t += 0.11) add(new THREE.IcosahedronGeometry(0.06, 0).translate(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 0.45, z0 + (z1 - z0) * t), '#ffe9a8');
      add(new THREE.CylinderGeometry(0.012, 0.012, Math.hypot(x1 - x0, z1 - z0), 3).rotateX(Math.PI / 2).rotateY(Math.atan2(x1 - x0, z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2 - 0.3, (z0 + z1) / 2), '#33373a'); };
    if (i) strand(poles[i - 1], T.z0, Y + 3.5, poles[i], T.z0, Y + 3.5); if (i && i < 4) strand(poles[i], T.z0, Y + 3.5, poles[i], FACE, Y + 3.5); }

  // --- Malone's north-east corner (Street View): a door under a blue awning, a white planter, and the old pine in its
  // round bed with a curved seat wall between the walk and Ignatian Circle
  { const y = hy(1711, -652.4); box(1711, -651.65, 1.5, 0.12, y, y + 2.3, '#3c4a55'); add(new THREE.BoxGeometry(2.8, 0.08, 1.3).rotateX(-0.45).translate(1711, y + 2.8, -652.3), '#2b4aa0');
    const px = 1719.4, pz = -655, py = hy(px, pz); box(px, pz, 4.4, 2, py - 0.8, py + 0.7, '#f2efe8'); block(px - 2.2, pz - 1, px + 2.2, pz + 1, py + 0.7, py - 0.8); for (let i = 0; i < 7; i++) add(new THREE.IcosahedronGeometry(0.55, 0).translate(px - 1.7 + i * 0.57, py + 0.95, pz + (i % 2 - 0.5) * 0.7), i % 3 ? '#4f6d3c' : '#c8264a');
    const cx = 1718.5, cz = -668.5, cy = hy(cx, cz); for (let i = 0; i < 16; i++) { if (i === 4 || i === 5) continue; const t = i / 16 * Math.PI * 2, x = cx + Math.cos(t) * 4.6, z = cz + Math.sin(t) * 4.6, b = hy(x, z); box(x, z, 1.86, 0.5, b - 0.6, b + 0.45, '#f2efe8', t + Math.PI / 2); }
    add(new THREE.CylinderGeometry(4.2, 4.2, 0.3, 24).translate(cx, cy + 0.02, cz), '#8a6b50');
    add(new THREE.CylinderGeometry(0.38, 0.6, 6, 8).rotateZ(0.12).translate(cx, cy + 3, cz), '#6d5340'); for (const [dx, dz, r] of [[2, 0.5, 0.7], [-2, 1, -0.7], [0.3, -2, 0.2]]) add(new THREE.CylinderGeometry(0.16, 0.3, 4.4, 6).rotateZ(-r).translate(cx + dx * 0.6, cy + 6.4, cz + dz * 0.5), '#6d5340');
    for (let i = 0; i < 9; i++) { const t = i * 2.4, r = 1 + (i % 4) * 1.15; add(new THREE.IcosahedronGeometry(1.9 + (i % 3) * 0.35, 1).scale(1.3, 0.55, 1.3).translate(cx + Math.cos(t) * r, cy + 8.2 + (i % 3) * 0.9, cz + Math.sin(t) * r), i % 2 ? '#4a6635' : '#58763f'); }
    block(cx - 0.6, cz - 0.6, cx + 0.6, cz + 0.6, cy + 6, cy - 1); }

  // --- QDOBA, in Malone's south-east corner under the pergola on Palm Walk
  { const y = hy(1711, -594); box(1711, -594.98, 9.5, 0.14, y, y + 2.7, '#2b2f33'); face(sheet(768, 256, (c, w, h) => { c.fillStyle = '#7a4a32'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9893f'; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = '#f0c98a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(70 + i * 126, 46, 15, 0, 7); c.fill(); } c.fillStyle = '#20262a'; for (let i = 0; i < 3; i++) c.fillRect(120 + i * 190, 84, 160, 56); }), 9, 2.3, 1711, y + 1.35, -594.88, true);
    for (let x = 1706.5; x <= 1715.6; x += 1.5) box(x, -594.84, 0.07, 0.07, y, y + 2.6, '#2b2f33'); face(words('QDOBA', 96, '#f4efe4', '#a6202c', 'Helvetica, Arial, sans-serif'), 3.3, 0.52, 1714.35, y + 2.7, -591.68, true); }
  g.add(k.mesh(material, 0)); g.name = 'lions-den';
  return g;
}
