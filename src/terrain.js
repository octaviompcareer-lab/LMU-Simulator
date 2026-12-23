// terrain.js: the ground mesh and heightAt(x, z), which must agree exactly.
//
// The baked grid (data.terrain) is coarse (~10-30 m). The mesh subdivides each data cell into a finer lattice whose
// vertex heights are bilinear samples of the grid, and splits every lattice quad along the same diagonal. heightAt()
// repeats exactly that: bilinear at the four lattice corners, then the triangle the point falls in. So the player,
// trees and building pads sit on the drawn surface, never floating or sinking.
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';

export function makeHeightField(t) {
  const { x0, z0, dx, dz, nx, nz, h } = t;
  const grid = (x, z) => { // bilinear on the data grid, clamped at the edges
    const fx = Math.min(Math.max((x - x0) / dx, 0), nx - 1.0001), fz = Math.min(Math.max((z - z0) / dz, 0), nz - 1.0001);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * v;
  };
  // lattice: ~6 m cells, at most 256 per side
  const W = dx * (nx - 1), D = dz * (nz - 1);
  const sx = Math.min(256, Math.ceil(W / 6)), sz = Math.min(256, Math.ceil(D / 6)), cx = W / sx, cz = D / sz;
  const heightAt = (x, z) => {
    const fx = Math.min(Math.max((x - x0) / cx, 0), sx - 1e-4), fz = Math.min(Math.max((z - z0) / cz, 0), sz - 1e-4);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
    const X = x0 + i * cx, Z = z0 + j * cz;
    const a = grid(X, Z), b = grid(X + cx, Z), c = grid(X, Z + cz), d = grid(X + cx, Z + cz);
    return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  };
  return { heightAt, grid, x0, z0, W, D, sx, sz, cx, cz };
}

// The terrain mesh, textured with the painted ground canvas (ground.js) in world space, plus an apron out to the
// horizon so the edge of the data never shows as a cliff against the sky.
// holes: optional rings [[x, z], ...] (up to 4 of them, 64 points in all) where the ground is not drawn, so a
// structure built into the ground (the Drollinger parking levels, University Hall's plaza and garage ramp) can be
// seen and entered; each structure closes the gap with its own walls.
// fine: { rect, texture }, an optional sharper sheet over part of the ground (the campus, ground.js).
export function buildTerrain(field, groundTex, sea, holes = [], fine = null) {
  const hv = Array.from({ length: 64 }, () => new THREE.Vector2()), hn = [0, 0, 0, 0];
  let hk = 0;
  holes.slice(0, 4).forEach((r, i) => { for (const [x, z] of r) if (hk < 64) { hv[hk++].set(x, z); hn[i]++; } });
  const { grid, x0, z0, W, D, sx, sz, cx, cz } = field;
  const pos = [], idx = [];
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) {
    const x = x0 + i * cx, z = z0 + j * cz;
    pos.push(x, grid(x, z), z);
  }
  const row = sx + 1;
  for (let j = 0; j < sz; j++) for (let i = 0; i < sx; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, c, b, c, d, b); // diagonal c-b: heightAt() splits the same way
  }
  // apron: every border vertex is pushed 8 km straight out at its own height, so the ground runs on to the horizon
  // with no seam or gap (outside the data it takes the plain ground colour)
  const ring = [];
  for (let i = 0; i <= sx; i++) ring.push(i);
  for (let j = 1; j <= sz; j++) ring.push(j * row + sx);
  for (let i = sx - 1; i >= 0; i--) ring.push(sz * row + i);
  for (let j = sz - 1; j >= 1; j--) ring.push(j * row);
  const base = pos.length / 3, mx = x0 + W / 2, mz = z0 + D / 2;
  ring.forEach(v => {
    const x = pos[v * 3], z = pos[v * 3 + 2];
    const ox = Math.abs(x - mx) > W / 2 - 0.01 ? Math.sign(x - mx) : 0, oz = Math.abs(z - mz) > D / 2 - 0.01 ? Math.sign(z - mz) : 0;
    const y = pos[v * 3 + 1];
    pos.push(x + ox * 8000, sea !== undefined && y < sea + 4 ? sea - 6 : y, z + oz * 8000); // shore at the edge: run on under the sea
  });
  ring.forEach((v, k) => { const w = ring[(k + 1) % ring.length], s0 = base + k, s1 = base + (k + 1) % ring.length; idx.push(v, w, s0, w, s1, s0); });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, uHole: { value: hv }, uHoleN: { value: hn }, uMap: { value: groundTex }, uRect: { value: new THREE.Vector4(x0, z0, W, D) }, uEdge: { value: new THREE.Color(palette.ground) },
      uFine: { value: fine?.texture ?? null }, uFineRect: { value: fine ? new THREE.Vector4(fine.rect.x0, fine.rect.z0, fine.rect.W, fine.rect.D) : new THREE.Vector4(0, 0, 0, 0) } },
    vertexShader: /* glsl */`
      varying vec3 vWorld, vN;
      void main() { vWorld = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D uMap, uFine; uniform vec4 uRect, uFineRect; uniform vec3 uEdge; uniform vec2 uHole[64]; uniform int uHoleN[4];
      varying vec3 vWorld, vN;
      void main() {
        int s0 = 0; vec2 p = vWorld.xz;
        for (int h = 0; h < 4; h++) {
          int n = uHoleN[h];
          if (n == 0) break;
          bool c = false;
          for (int i = 0; i < 64; i++) {
            if (i >= n) break;
            vec2 a = uHole[s0 + i], b = uHole[s0 + (i == n - 1 ? 0 : i + 1)];
            if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
          }
          if (c) discard;
          s0 += n;
        }
        vec2 uv = (vWorld.xz - uRect.xy) / uRect.zw;
        bool off = any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)));
        vec3 albedo = off ? uEdge : texture2D(uMap, vec2(uv.x, 1.0 - uv.y)).rgb;
        if (uFineRect.z > 0.0) { // the campus sheet, blended in over its outer few metres
          vec2 f = (vWorld.xz - uFineRect.xy) / uFineRect.zw, e = min(f, 1.0 - f) * uFineRect.zw;
          vec3 c = texture2D(uFine, vec2(f.x, 1.0 - f.y)).rgb;
          albedo = mix(albedo, c, smoothstep(0.0, 6.0, min(e.x, e.y)));
        }
        gl_FragColor = vec4(fog(twoTone(albedo, normalize(vN), 1.0), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}
