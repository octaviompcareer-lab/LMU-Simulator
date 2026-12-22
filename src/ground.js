// ground.js: paint land cover into one canvas texture that the terrain shader samples in world space.
//
// Order matters (later paints over earlier): base ground, lawns and parks, woods, pitches, paving, water, then roads,
// paths and steps as round-capped strokes of their real width. Variation at two scales (big soft patches, small dabs)
// keeps large lawns from reading as flat fills. A second, coarse mask (1 px per metre) records where trees must not
// grow (paths, roads, water, pitches, paving); trees.js asks it through blocked(x, z).
import * as THREE from 'three';
import { palette } from './look.js';
import { toPts, rng, inside, closest } from './geom.js';
import { isLot } from './parking.js';

// The campus gets its own, finer canvas (about 5 px per metre) over the rectangle round its outline, so walks, curbs and
// lane lines stay crisp where people walk; the terrain shader uses it wherever it covers the ground. Inside the campus
// outline the open ground between buildings is lawn, except on the bluff's steep slopes, which stay dry.
const AREA_ORDER = ['grass', 'park', 'wood', 'sand', 'pitch', 'paving', 'water'];
const NO_TREES = new Set(['pitch', 'paving', 'water', 'sand']);

function paint(ctx, data, rect, s, mask, campus = null) {
  const { x0, z0 } = rect, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  // the shore: ground within a metre or so of sea level is sand (the ocean plane covers what is below)
  const sea = data.terrain.sea;
  if (sea !== undefined) {
    const t = data.terrain;
    ctx.fillStyle = mask ? '#fff' : palette.sand;
    for (let j = 0; j < t.nz; j++) for (let i = 0; i < t.nx; i++) if (t.h[j * t.nx + i] < sea + 1.2)
      ctx.fillRect(X(t.x0 + (i - 0.5) * t.dx), Z(t.z0 + (j - 0.5) * t.dz), t.dx * s + 1, t.dz * s + 1);
  }
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  if (campus && !mask) paintLawn(ctx, campus, ring, X, Z, s);
  for (const k of AREA_ORDER) {
    if (mask && !NO_TREES.has(k)) continue;
    ctx.fillStyle = mask ? '#fff' : palette[k];
    for (const a of data.areas) if (a.k === k) {
      if (!mask) ctx.fillStyle = a.c || (isLot(a) ? palette.lot : palette[k]); // an area can carry its own colour; parking lots are asphalt, plazas are pavers
      ctx.beginPath(); a.rings.map(toPts).forEach(ring); ctx.fill('evenodd');
      if (campus && !mask && k === 'paving') { ctx.strokeStyle = palette.curb; ctx.lineWidth = 0.25 * s; ctx.stroke(); }
    }
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  const trace = p => { const pts = toPts(p.p); ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1])); for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1])); };
  const strokes = (list, grow, col) => { for (const p of list) { ctx.strokeStyle = col || (mask ? '#fff' : p.c || palette[p.k]); ctx.lineWidth = (p.w + grow) * s; trace(p); ctx.stroke(); } };
  const roads = data.paths.filter(p => p.k === 'road'), walks = data.paths.filter(p => p.k !== 'road').sort((a, b) => (a.k === 'steps') - (b.k === 'steps'));
  if (campus && !mask) {
    // from the grass inward: the sidewalk along each street, the walks (a thin dark joint where they meet the lawn),
    // the curb, then the asphalt over all of it, so junctions stay open; lane lines last
    const streets = roads.filter(p => p.w >= 6);
    strokes(streets, 4.4, palette.path);
    strokes(walks, 0.3, palette.walkEdge); strokes(walks, 0);
    strokes(roads, 0.7, palette.curb); strokes(roads, 0.1, palette.gutter); strokes(roads, -0.7);
    laneLines(ctx, data, streets, trace, X, Z, s);
  } else { strokes(roads, mask ? 2 : 0); strokes(walks, mask ? 2 : 0); }
}

// lawn over the campus outline, a planting bed round every building, and dry scrub back on the steep bluff
function paintLawn(ctx, campus, ring, X, Z, s) {
  const { rings, field, box, footprints } = campus, [bx0, bz0, bx1, bz1] = box, C = 4;
  ctx.save(); ctx.beginPath(); rings.forEach(ring); ctx.clip('evenodd');
  ctx.fillStyle = palette.lawn; ctx.fillRect(X(bx0), Z(bz0), (bx1 - bx0) * s, (bz1 - bz0) * s);
  const m = document.createElement('canvas'); m.width = Math.ceil((bx1 - bx0) / C); m.height = Math.ceil((bz1 - bz0) / C);
  const mc = m.getContext('2d'), im = mc.createImageData(m.width, m.height), dry = new THREE.Color(palette.scrub).getStyle().match(/\d+/g).map(Number);
  for (let j = 0; j < m.height; j++) for (let i = 0; i < m.width; i++) {
    const x = bx0 + (i + 0.5) * C, z = bz0 + (j + 0.5) * C;
    const sl = Math.hypot(field.grid(x + 8, z) - field.grid(x - 8, z), field.grid(x, z + 8) - field.grid(x, z - 8)) / 16;
    im.data.set([...dry, 255 * Math.min(1, Math.max(0, (sl - 0.22) / 0.12))], (j * m.width + i) * 4);
  }
  mc.putImageData(im, 0, 0); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(m, X(bx0), Z(bz0), m.width * C * s, m.height * C * s);
  ctx.strokeStyle = palette.bed; ctx.lineWidth = 4 * s; ctx.lineJoin = 'round';
  for (const r of footprints) { ctx.beginPath(); ring(r); ctx.stroke(); }
  ctx.restore();
}

// painted lines: a double yellow centre line on two-way streets, a dashed white one between lanes of a divided street
// (one with a twin alongside). Junctions are cleared again with a disc of plain asphalt.
function laneLines(ctx, data, streets, trace, X, Z, s) {
  const segs = streets.flatMap(p => { const q = toPts(p.p); return q.slice(1).map((b, i) => ({ p, a: q[i], b })); });
  const divided = p => { // a twin runs the same way 6 to 24 m to the side of the middle of this street
    const q = toPts(p.p), i = Math.max(1, q.length >> 1), [ax, az] = q[i - 1], [bx, bz] = q[i], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, mx = (ax + bx) / 2, mz = (az + bz) / 2;
    return segs.some(o => {
      if (o.p === p) return false;
      const ox = o.b[0] - o.a[0], oz = o.b[1] - o.a[1], l = Math.hypot(ox, oz) || 1;
      if (Math.abs(ox * ux + oz * uz) / l < 0.94) return false;
      const c = closest(mx, mz, ...o.a, ...o.b), d = Math.sqrt(c[2]);
      return d > 6 && d < 24 && Math.abs((c[0] - mx) * ux + (c[1] - mz) * uz) < 2;
    });
  };
  ctx.lineCap = 'butt';
  for (const p of streets) {
    if (p.w < 7) continue;
    trace(p);
    if (divided(p)) { if (p.w < 10) continue; ctx.setLineDash([3 * s, 6 * s]); ctx.strokeStyle = '#ece8dd'; ctx.lineWidth = 0.18 * s; ctx.stroke(); ctx.setLineDash([]); }
    else { ctx.strokeStyle = '#d9a93a'; ctx.lineWidth = 0.55 * s; ctx.stroke(); ctx.strokeStyle = palette.road; ctx.lineWidth = 0.22 * s; ctx.stroke(); }
  }
  ctx.lineCap = 'round';
  const ends = new Map(); // where three or more road ends or bends share a point, it is a junction
  for (const p of data.paths) if (p.k === 'road') { const q = toPts(p.p); q.forEach(([x, z], i) => { const k = `${x},${z}`, e = ends.get(k) || { x, z, n: 0, w: 0 }; e.n += i === 0 || i === q.length - 1 ? 1 : 2; e.w = Math.max(e.w, p.w); ends.set(k, e); }); }
  ctx.fillStyle = palette.road;
  for (const e of ends.values()) if (e.n > 2) { ctx.beginPath(); ctx.arc(X(e.x), Z(e.z), (e.w / 2 - 0.36) * s, 0, 7); ctx.fill(); }
}

// variation: big soft patches, then small dabs, both faint so the palette still reads
function speckle(ctx, w, h, s) {
  const r = rng(1);
  for (let i = 0; i < w * h / (2200 * s * s); i++) {
    const x = r() * w, y = r() * h, rad = (8 + r() * 30) * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,240,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < Math.min(320000, w * h / 120); i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2 * Math.min(s, 2), 1 + r() * 2 * Math.min(s, 2));
  }
}

export function paintGround(data, field, renderer) {
  const coarse = matchMedia('(pointer: coarse)').matches, most = renderer.capabilities.maxTextureSize;
  const draw = (rect, cap, sMax, base, campus) => {
    const s = Math.min(sMax, Math.min(most, cap) / Math.max(rect.W, rect.D)), canvas = document.createElement('canvas');
    canvas.width = Math.ceil(rect.W * s); canvas.height = Math.ceil(rect.D * s);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = base; ctx.fillRect(0, 0, canvas.width, canvas.height);
    paint(ctx, data, rect, s, false, campus);
    speckle(ctx, canvas.width, canvas.height, s);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  };
  const outline = data.areas.find(a => a.k === 'campus' && /Loyola Marymount/.test(a.name || '')), rings = outline?.rings.map(toPts);
  // the whole map: with a fine campus sheet on top it only has to serve the view beyond the campus edge
  const texture = draw(field, coarse ? (outline ? 3072 : 4096) : (outline ? 6144 : 8192), 2, palette.ground, null);
  let fine = null;
  if (outline) {
    const xs = rings[0].map(p => p[0]), zs = rings[0].map(p => p[1]), M = 20;
    const box = [Math.min(...xs) - M, Math.min(...zs) - M, Math.max(...xs) + M, Math.max(...zs) + M];
    const rect = { x0: box[0], z0: box[1], W: box[2] - box[0], D: box[3] - box[1] };
    const footprints = data.buildings.map(b => toPts(b.rings[0])).filter(r => inside(rings, ...r[0]));
    fine = { rect, texture: draw(rect, coarse ? 3072 : 6144, 6, palette.ground, { rings, field, box, footprints }) };
  }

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
  return { texture, fine, blocked };
}
