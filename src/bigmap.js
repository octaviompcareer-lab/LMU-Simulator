// bigmap.js: the full-screen map. M (or a click on the minimap) opens it; drag to pan, scroll or +/- to zoom, and a
// click anywhere sends the player there. North is up. It draws the same painted canvas the minimap uses, plus the
// names of buildings and named places, so you can find where you want to go.
import { toPts, inside } from './geom.js';

export function createBigMap({ painted, data, player, onPick }) {
  const { map, x0, z0, s } = painted;
  const W = map.width / s, D = map.height / s;
  const root = document.createElement('div'); root.id = 'bigmap'; root.hidden = true;
  root.innerHTML = `<canvas></canvas>
    <div class="bar panel"><span>Click anywhere to go there · drag to move · scroll to zoom</span>
      <button data-z="1.4" aria-label="Zoom in">+</button><button data-z="0.714" aria-label="Zoom out">−</button>
      <button data-close aria-label="Close map">✕</button></div>
    <div class="tip panel" hidden></div>`;
  document.body.append(root);
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), tip = root.querySelector('.tip');

  // labels: named buildings and named places (not the campus outline or huge areas), at their bounding-box centres
  const centre = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of pts) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return [(a + c) / 2, (b + d) / 2, Math.max(c - a, d - b)]; };
  const labels = [
    ...data.buildings.filter(b => b.name).map(b => { const [x, z, size] = centre(toPts(b.rings[0])); return { name: b.name, x, z, size, b: true }; }),
    ...data.areas.filter(a => a.name && !['campus', 'water', 'wood'].includes(a.k)).map(a => { const [x, z, size] = centre(toPts(a.rings[0])); return { name: a.name, x, z, size }; }),
  ].filter(l => l.size < 600);
  const shapes = [...data.buildings, ...data.areas.filter(a => a.name && !['campus', 'water', 'wood'].includes(a.k))].filter(o => o.name).map(o => ({ name: o.name, rings: o.rings.map(toPts) }));
  const nameAt = (x, z) => shapes.find(o => inside(o.rings, x, z))?.name || '';

  let cx = 0, cz = 0, k = 1, dpr = 1; // view centre in metres, screen px per metre
  const clamp = () => { cx = Math.min(x0 + W, Math.max(x0, cx)); cz = Math.min(z0 + D, Math.max(z0, cz)); k = Math.min(12, Math.max(0.15, k)); };
  const toWorld = (sx, sy) => [cx + (sx - cv.clientWidth / 2) / k, cz + (sy - cv.clientHeight / 2) / k];

  function draw() {
    if (root.hidden) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#3b3340'; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2); ctx.scale(k / s, k / s); ctx.translate(-(cx - x0) * s, -(cz - z0) * s);
    ctx.imageSmoothingEnabled = k < 2 * s; ctx.drawImage(map, 0, 0);
    ctx.restore();
    // names: bigger places first; skip any that would overlap one already drawn
    ctx.font = '600 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const placed = [];
    for (const l of [...labels].sort((a, b) => b.size - a.size)) {
      if (l.size * k < (l.b ? 28 : 60)) continue;
      const sx = w / 2 + (l.x - cx) * k, sy = h / 2 + (l.z - cz) * k;
      if (sx < -100 || sx > w + 100 || sy < -20 || sy > h + 20) continue;
      const tw = ctx.measureText(l.name).width + 6, box = [sx - tw / 2, sy - 9, sx + tw / 2, sy + 9];
      if (placed.some(p => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) continue;
      placed.push(box);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgb(255 248 236 / .9)'; ctx.strokeText(l.name, sx, sy);
      ctx.fillStyle = l.b ? '#5a2030' : '#3c4a33'; ctx.fillText(l.name, sx, sy);
    }
    // you: an arrow pointing the way the camera faces
    const px = w / 2 + (player.pos.x - cx) * k, py = h / 2 + (player.pos.z - cz) * k;
    ctx.save(); ctx.translate(px, py); ctx.rotate(-player.state.camYaw);
    ctx.fillStyle = '#c8323c'; ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(8, 8); ctx.lineTo(0, 3); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function open() {
    if (!root.hidden) return;
    try { document.exitPointerLock?.(); } catch {}
    root.hidden = false; cx = player.pos.x; cz = player.pos.z; k = Math.min(innerWidth, innerHeight) / 700; clamp();
    requestAnimationFrame(draw);
  }
  function close() { root.hidden = true; tip.hidden = true; }

  // input: drag pans, a click (barely moved) picks the spot
  let down = null;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, cx, cz, moved: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (down) {
      down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      if (down.moved > 5) { cx = down.cx - (e.clientX - down.x) / k; cz = down.cz - (e.clientY - down.y) / k; clamp(); draw(); }
    }
    if (e.pointerType === 'mouse') {
      const [x, z] = toWorld(e.offsetX, e.offsetY), n = nameAt(x, z);
      tip.hidden = !n || !!(down && down.moved > 5); tip.textContent = n;
      tip.style.left = `${e.clientX + 14}px`; tip.style.top = `${e.clientY + 14}px`;
    }
  });
  cv.addEventListener('pointerup', e => {
    if (down && down.moved <= 5) { const [x, z] = toWorld(e.offsetX, e.offsetY); close(); onPick(x, z); }
    down = null;
  });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; });
  const zoomAt = (f, sx = cv.clientWidth / 2, sy = cv.clientHeight / 2) => {
    const [x, z] = toWorld(sx, sy); k *= f; clamp();
    cx = x - (sx - cv.clientWidth / 2) / k; cz = z - (sy - cv.clientHeight / 2) / k; clamp(); draw();
  };
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY); }, { passive: false });
  root.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => zoomAt(+b.dataset.z)));
  root.querySelector('[data-close]').addEventListener('click', close);
  addEventListener('keydown', e => {
    if (e.code === 'KeyM' && !document.body.classList.contains('title')) root.hidden ? open() : close();
    else if (e.code === 'Escape') close();
  });
  addEventListener('resize', draw);
  return { open, close, draw, get isOpen() { return !root.hidden; } };
}
