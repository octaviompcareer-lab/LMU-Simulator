// ground.js: paint land cover into one canvas texture that the terrain shader samples in world space.
//
// Order matters (later paints over earlier): base ground, lawns and parks, woods, pitches, paving, water, then roads,
// paths and steps as round-capped strokes of their real width. Variation at two scales (big soft patches, small dabs)
// keeps large lawns from reading as flat fills. A second, coarse mask (1 px per metre) records where trees must not
// grow (paths, roads, water, pitches, paving); trees.js asks it through blocked(x, z).
import * as THREE from 'three';
import { palette } from './look.js';
import { toPts, rng } from './geom.js';
import { isLot } from './parking.js';

const AREA_ORDER = ['grass', 'park', 'wood', 'sand', 'pitch', 'paving', 'water'];
const NO_TREES = new Set(['pitch', 'paving', 'water', 'sand']);

function paint(ctx, data, field, s, mask) {
  const { x0, z0 } = field, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  // the shore: ground within a metre or so of sea level is sand (the ocean plane covers what is below)
  const sea = data.terrain.sea;
  if (sea !== undefined) {
    const t = data.terrain;
    ctx.fillStyle = mask ? '#fff' : palette.sand;
    for (let j = 0; j < t.nz; j++) for (let i = 0; i < t.nx; i++) if (t.h[j * t.nx + i] < sea + 1.2)
      ctx.fillRect(X(t.x0 + (i - 0.5) * t.dx), Z(t.z0 + (j - 0.5) * t.dz), t.dx * s + 1, t.dz * s + 1);
  }
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  for (const k of AREA_ORDER) {
    if (mask && !NO_TREES.has(k)) continue;
    ctx.fillStyle = mask ? '#fff' : palette[k];
    for (const a of data.areas) if (a.k === k) {
      if (!mask) ctx.fillStyle = isLot(a) ? palette.lot : palette[k]; // parking lots are asphalt, plazas are pavers
      ctx.beginPath(); a.rings.map(toPts).forEach(ring); ctx.fill('evenodd');
    }
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const k of ['road', 'path', 'steps']) {
    ctx.strokeStyle = mask ? '#fff' : palette[k];
    for (const p of data.paths) if (p.k === k) {
      const pts = toPts(p.p);
      if (!mask) ctx.strokeStyle = p.c || palette[k]; // a path can carry its own colour (Leavey's terracotta walks)
      ctx.lineWidth = (p.w + (mask ? 2 : 0)) * s;
      ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1]));
      for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1]));
      ctx.stroke();
    }
  }
}

export function paintGround(data, field, renderer) {
  // pixels per metre: as fine as the GPU allows on desktops (8k), 4k on phones and tablets (a quality preset later)
  const coarse = matchMedia('(pointer: coarse)').matches, cap = Math.min(renderer.capabilities.maxTextureSize, coarse ? 4096 : 8192);
  const s = Math.min(2, cap / Math.max(field.W, field.D));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(field.W * s); canvas.height = Math.ceil(field.D * s);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = palette.ground; ctx.fillRect(0, 0, canvas.width, canvas.height);
  paint(ctx, data, field, s, false);
  // variation: big soft patches, then small dabs, both faint so the palette still reads
  const r = rng(1);
  for (let i = 0; i < canvas.width * canvas.height / 9000; i++) {
    const x = r() * canvas.width, y = r() * canvas.height, rad = (8 + r() * 30) * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,240,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < canvas.width * canvas.height / 120; i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * canvas.width, r() * canvas.height, 1 + r() * 2 * s, 1 + r() * 2 * s);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // tree mask, 1 px per metre
  const m = document.createElement('canvas');
  m.width = Math.ceil(field.W); m.height = Math.ceil(field.D);
  const mc = m.getContext('2d', { willReadFrequently: true });
  paint(mc, data, field, 1, true);
  const px = mc.getImageData(0, 0, m.width, m.height).data;
  const blocked = (x, z) => {
    const i = Math.floor(x - field.x0), j = Math.floor(z - field.z0);
    return i < 0 || j < 0 || i >= m.width || j >= m.height || px[(j * m.width + i) * 4] > 127;
  };
  return { texture: tex, blocked };
}
