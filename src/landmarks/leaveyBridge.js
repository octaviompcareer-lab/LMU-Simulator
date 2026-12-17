// leaveyBridge.js: the footbridge from the Leavey apartments (between Leavey 5 and 6) over LMU Drive to the upper
// floor of University Hall. From street photos (reference only): sandy concrete, one shallow arch over the road,
// solid parapets with stepped pillars topped by lanterns, a terracotta paver deck, bollards and bike racks at the
// Leavey end, and a light pole with a crimson LIONS banner. Walkable: a sloped floor and parapet walls (player.js).
import * as THREE from 'three';
import { kit } from './kit.js';

const A = [1146, -362];                 // Leavey end
const B = [1087.9 + 0.894 * 34 - 0.452 * -0.9, -310.3 + 0.447 * 34 + 0.892 * -0.9]; // just off University Hall's north face
const L = Math.hypot(B[0] - A[0], B[1] - A[1]), D = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], N = [-D[1], D[0]];
const W = 4.6, ROAD = [1129.4, -322];   // deck width; where LMU Drive passes under
const P = (s, t) => [A[0] + D[0] * s + N[0] * t, A[1] + D[1] * s + N[1] * t];
const ANG = Math.atan2(D[1], D[0]);
const ring = (s0, s1, t0, t1) => [P(s0, t0), P(s1, t0), P(s1, t1), P(s0, t1)];
export const BRIDGE = { id: 'x_leavey_bridge', name: 'Leavey Bridge', h: 1, rings: [ring(0, L, -W / 2 - 0.5, W / 2 + 0.5).flat()], noMap: true };

const C = { conc: '#d8c29b', conc2: '#cbb48c', cap: '#e3d2ae', deck: '#c27b57', deck2: '#b56f4c', lamp: '#fff0c4', black: '#2a2826', steel: '#8e949a', crimson: '#8c1d2f' };

export default function leaveyBridge({ material, heightAt }) {
  const k = kit(), { box, add } = k;
  const sb = (s, t, ls, lt, y0, y1, col) => box(...P(s, t), ls, lt, y0, y1, col, ANG);
  const yA = heightAt(...A) + 0.15, yB = 18.6; // University Hall's third floor
  const deckY = s => yA + (yB - yA) * s / L;
  const sc = (ROAD[0] - A[0]) * D[0] + (ROAD[1] - A[1]) * D[1], half = 12, roadY = heightAt(...ROAD) + 0.1;
  const under = s => {
    const g = Math.min(heightAt(...P(s, -W / 2)), heightAt(...P(s, W / 2))) - 0.3;
    if (Math.abs(s - sc) >= half) return g;
    const top = deckY(sc) - 0.9, u = (s - sc) / half;
    return Math.max(g, top - (top - roadY) * u * u);
  };
  // the body: 1 m slices from the arch or the ground up to the deck; a darker band under the deck edge
  const step = 1;
  for (let s = 0; s < L; s += step) {
    const m = s + step / 2, y = deckY(m), u = under(m);
    if (u < y - 0.1) sb(m, 0, step + 0.02, W + 0.6, u, y - 0.08, Math.abs(m - sc) < half ? C.conc2 : C.conc);
    sb(m, 0, step + 0.02, W, y - 0.08, y, Math.floor(s / step) % 2 ? C.deck : C.deck2); // pavers
  }
  // parapets with stepped pillars and lanterns
  const walls = [];
  for (const t of [-W / 2 - 0.1, W / 2 + 0.1]) {
    for (let s = 0; s < L; s += step) { const y = deckY(s + step / 2); sb(s + step / 2, t, step + 0.02, 0.4, y - 0.1, y + 1.0, C.conc); sb(s + step / 2, t, step + 0.02, 0.5, y + 1.0, y + 1.12, C.cap); }
    walls.push({ ring: ring(0, L, t - 0.2, t + 0.2), base: Math.min(yA, yB) - 0.2, top: Math.max(yA, yB) + 1.2 });
    for (let s = 0; s <= L + 0.01; s += L / 9) {
      const y = deckY(s);
      sb(s, t, 0.9, 0.9, y - 0.1, y + 1.3, C.conc); sb(s, t, 0.75, 0.75, y + 1.3, y + 1.55, C.cap); sb(s, t, 0.55, 0.55, y + 1.55, y + 1.7, C.conc);
      const [x, z] = P(s, t);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6).translate(x, y + 1.95, z), C.black);
      add(new THREE.BoxGeometry(0.34, 0.5, 0.34).translate(x, y + 2.4, z), C.lamp);
      add(new THREE.ConeGeometry(0.3, 0.25, 4).rotateY(Math.PI / 4).translate(x, y + 2.78, z), C.black);
    }
  }
  // the arch face: a raised band along the arch on both sides
  for (let s = sc - half; s < sc + half; s += 0.5) { const u = under(s + 0.25); for (const t of [-W / 2 - 0.35, W / 2 + 0.35]) sb(s + 0.25, t, 0.52, 0.12, u, u + 0.5, C.cap); }
  // University Hall end: a doorway on the third floor with a small canopy
  sb(L + 0.35, 0, 0.3, 3.2, yB, yB + 2.7, '#3b4652'); sb(L + 0.2, 0, 0.12, 3.4, yB + 2.7, yB + 2.85, C.steel);
  sb(L - 0.6, 0, 2.2, 4.4, yB + 3.0, yB + 3.2, C.cap);
  // Leavey end: bollards, bike racks, the banner pole
  for (let t = -2; t <= 2; t += 1.3) { const [x, z] = P(-1.2, t), y = heightAt(x, z); add(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 8).translate(x, y + 0.47, z), C.cap); }
  for (let i = 0; i < 5; i++) { const s = -3 - i * 1.2, [x, z] = P(s, -W / 2 - 2.2), y = heightAt(x, z); add(new THREE.TorusGeometry(0.4, 0.035, 5, 12, Math.PI).rotateY(-ANG).translate(x, y + 0.3, z), C.steel); }
  { const [x, z] = P(-2.5, W / 2 + 2), y = heightAt(x, z);
    add(new THREE.CylinderGeometry(0.09, 0.12, 6, 8).translate(x, y + 3, z), C.black);
    add(new THREE.BoxGeometry(0.4, 0.5, 0.4).translate(x, y + 6.2, z), C.lamp);
    for (const [y0, y1] of [[y + 3.3, y + 5.3]]) {
      const [bx, bz] = P(-2.5, W / 2 + 2.45);
      add(new THREE.BoxGeometry(0.05, y1 - y0, 0.8).rotateY(-ANG).translate(bx, (y0 + y1) / 2, bz), C.crimson);
    }
  }
  const g = new THREE.Group();
  g.add(k.mesh(material, 0));
  // the LIONS banner lettering
  { const c = document.createElement('canvas'); c.width = 128; c.height = 320; const x = c.getContext('2d');
    x.fillStyle = '#8c1d2f'; x.fillRect(0, 0, 128, 320); x.fillStyle = '#f4ead8'; x.font = '700 50px Georgia, serif'; x.textAlign = 'center';
    'LIONS'.split('').forEach((ch, i) => x.fillText(ch, 64, 60 + i * 56));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false }));
    const [bx, bz] = P(-2.5, W / 2 + 2.48), y = heightAt(...P(-2.5, W / 2 + 2));
    m.position.set(bx, y + 4.3, bz); m.rotation.y = -ANG + Math.PI / 2; g.add(m); }
  const floors = [{ ring: ring(-0.2, L + 0.2, -W / 2, W / 2), y: yA, y1: yB, from: A.slice(), dir: D.slice(), len: L }];
  g.userData = { walls, floors };
  return g;
}
