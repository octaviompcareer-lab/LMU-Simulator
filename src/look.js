// look.js: THE place to make the campus yours.
//
// Everything visual comes from the one `palette` object below and the two shader chunks after it (two-tone light,
// fog). The defaults are a deliberately neutral "clay model": warm white walls, pale grey roofs, soft green ground,
// light blue sky. They exist so the starter renders; they are not a style. Before you ship, replace them with the
// look your campus's own people describe (see README "Make it yours"): wall and roof colours researched from photos,
// a sky and light that match the mood, maybe a different shade model entirely.
//
// Colours are sRGB hex here; THREE.Color converts them to linear for the shaders, and every material ends with the
// same fog() call so nothing pops out at distance.
import * as THREE from 'three';

export const palette = {
  // Lions Bluff: a warm SoCal beachside campus on a summer evening (DESIGN.md). Roughly 7 pm in July: the sun low in
  // the west-north-west over the ocean, cream stucco and clay tile glowing apricot, shade a soft lavender-blue.
  // buildings (extruded OSM footprints)
  wall: '#eddcc0',        // cream stucco; each building jitters its value a little around this
  wallJitter: 0.045,
  roof: '#cdbfa6',        // flat roofs: sun-bleached gravel and membrane
  roofPitched: '#b4583a', // clay tile
  shingles: ['#8b847b', '#77726d', '#9a8c7c', '#86776a', '#a0968a', '#6f6b69', '#94705c', '#a9654a'], // the neighbourhood's houses: mostly grey and brown
  trim: '#f6eedc',        // parapet / cornice band
  base: '#cdb795',        // base course along the ground
  glass: '#4e6578',       // dusky blue glass
  // ground paint
  ground: '#a8a56c', grass: '#7f9f50', lawn: '#86a254', bed: '#6f8748', scrub: '#a39d66', curb: '#e4ddcf', gutter: '#8d8780', walkEdge: '#b3ab98', park: '#87a056', wood: '#7b8a4b', pitch: '#7fa04a',
  water: '#3f7f96', sand: '#e6cf9f', path: '#d8d1c3', road: '#5f5b58', steps: '#d6cfc1', paving: '#d0c9ba', lot: '#77716c',
  ocean: '#3d7891', oceanFar: '#7f9db4',
  // trees: crowns pick one of these, then jitter hue and value per tree (olive coastal greens)
  crowns: ['#6f7f45', '#5f7440', '#7d8a4e'], conifer: '#4f6b3a', palm: '#6d8040', pine: '#56713f', eucalyptus: '#7f8d62', trunk: '#8a735a',
  // the player
  body: '#f3e6d2', accent: '#8e2d3c',     // LMU crimson pack
  // sky and light
  skyTop: '#5f76ab', skyMid: '#d99ca0', horizon: '#f2b48c', horizonSun: '#ffd49c', sun: '#ffe2b0',
  sunElevation: 11, sunAzimuth: 292,      // degrees; azimuth from north, clockwise: low over the Pacific
  sunTint: [1.12, 0.93, 0.74],            // lit = albedo * sunTint: golden
  shadeMul: [0.52, 0.52, 0.72],           // shade = albedo * shadeMul: lavender-blue, keeps hue
  bounce: [0.10, 0.06, 0.03],             // warm light bounced off the ground onto walls
  fog: [0.00026, 0.00010, 1 / 40, 0.82],  // distance density, height density, height falloff (1/m), max fog
  fogDesat: 0.08,
};

const v3 = a => new THREE.Vector3(...a);
const lin = hex => new THREE.Color(hex);
const sunDir = () => {
  const e = THREE.MathUtils.degToRad(palette.sunElevation), a = THREE.MathUtils.degToRad(palette.sunAzimuth);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); // -z is north
};

// Shared uniforms: every material spreads these in, so changing one value here changes the whole world.
export const U = {
  uSunDir: { value: sunDir() }, uSunTint: { value: v3(palette.sunTint) }, uShadeMul: { value: v3(palette.shadeMul) },
  uBounce: { value: v3(palette.bounce) }, uHorizon: { value: lin(palette.horizon) }, uHorizonSun: { value: lin(palette.horizonSun) },
  uFog: { value: new THREE.Vector4(...palette.fog) }, uFogDesat: { value: palette.fogDesat },
  uSkyTop: { value: lin(palette.skyTop) }, uSkyMid: { value: lin(palette.skyMid) }, uSunColor: { value: lin(palette.sun) },
  // the open area (campus.js) and how much to grey out everything outside it (the map sets this; 0 = off)
  uOpen: { value: Array.from({ length: 128 }, () => new THREE.Vector2()) }, uOpenN: { value: 0 }, uOffDim: { value: 0 },
};
export function setOpenArea(ring) {
  const n = Math.min(128, ring.length);
  for (let i = 0; i < n; i++) U.uOpen.value[i].set(ring[Math.floor(i * ring.length / n)][0], ring[Math.floor(i * ring.length / n)][1]);
  U.uOpenN.value = n;
}

// Two-tone lighting. One sun; each fragment is lit or in shade with a tight terminator. Shade multiplies the
// surface's own colour (it keeps its hue: red stays red, grass stays green) and never gets brighter than ~60% of lit.
// There are no shadow maps in the starter; `shadow` is there so you can plug one in (0 = in cast shadow, 1 = lit).
export const LIGHT = /* glsl */`
uniform vec3 uSunDir, uSunTint, uShadeMul, uBounce;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 twoTone(vec3 albedo, vec3 n, float shadow) {
  float ndl = dot(n, uSunDir);
  float lit = smoothstep(-0.05, 0.12, ndl) * shadow;
  float wall = 1.0 - abs(n.y);
  vec3 sun = albedo * uSunTint;
  vec3 form = albedo * mix(uShadeMul, vec3(0.80, 0.80, 0.86), 0.6) + albedo * uBounce * wall; // turned away: sees sky
  vec3 castShade = albedo * uShadeMul + albedo * uBounce * wall * 0.5;                            // in a cast shadow
  vec3 shade = ndl < 0.0 ? form : castShade;
  shade *= min(1.0, 0.6 * luma(sun) / max(luma(shade), 1e-4));
  sun *= mix(1.0, mix(0.82, 1.0, clamp(ndl, 0.0, 1.0)), wall); // two sunlit faces of a box still differ
  return mix(shade, sun, lit);
}`;

// Fog to the horizon colour: exponential distance fog plus analytic height fog, capped so far silhouettes survive.
// The fog colour is the sky's horizon colour in the view direction, so terrain melts into the sky dome (sky.js).
export const FOG = /* glsl */`
uniform vec3 uHorizon, uHorizonSun; uniform vec4 uFog; uniform float uFogDesat;
uniform vec2 uOpen[128]; uniform int uOpenN; uniform float uOffDim;
bool openArea(vec2 p) {
  bool c = false;
  for (int i = 0; i < 128; i++) {
    if (i >= uOpenN) break;
    vec2 a = uOpen[i], b = uOpen[i == uOpenN - 1 ? 0 : i + 1];
    if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
vec3 horizonColor(vec3 dir) {
  vec2 d = normalize(dir.xz + 1e-5), s = normalize(uSunDir.xz + 1e-5);
  return mix(uHorizon, uHorizonSun, pow(max(dot(d, s), 0.0), 4.0));
}
vec3 fog(vec3 col, vec3 wp) {
  if (uOffDim > 0.0 && uOpenN > 2 && !openArea(wp.xz)) { // off campus, on the map: muted and cooler
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(l * 0.62, l * 0.64, l * 0.74), uOffDim);
  }
  vec3 v = wp - cameraPosition; float d = length(v), k = uFog.z;
  float fd = 1.0 - exp(-uFog.x * d);
  float hi = abs(v.y) > 0.01 ? (exp(-k * cameraPosition.y) - exp(-k * wp.y)) / (k * v.y) * d : exp(-k * cameraPosition.y) * d;
  float f = min(1.0 - (1.0 - fd) * exp(-uFog.y * max(hi, 0.0)), uFog.w);
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), uFogDesat * f);
  return mix(col, horizonColor(v / max(d, 1e-3)), f);
}`;

// One shared material for anything coloured per vertex (trees, the player, hand-built landmarks). Instanced meshes
// with instance colours multiply them in where the vertex attribute aTint says so. Share it: a new ShaderMaterial
// per object costs a program switch.
export function solidMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexColors: true,
    vertexShader: /* glsl */`
      varying vec3 vCol, vN, vWorld;
      #ifdef USE_INSTANCING_COLOR
      attribute float aTint; // how much the per-instance colour applies (trees: crown 1, trunk 0)
      #endif
      void main() {
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
        m = m * instanceMatrix;
        #endif
        vCol = color;
        #ifdef USE_INSTANCING_COLOR
        vCol *= mix(vec3(1.0), instanceColor, aTint);
        #endif
        vec4 wp = m * vec4(position, 1.0); vWorld = wp.xyz;
        vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      varying vec3 vCol, vN, vWorld;
      void main() {
        gl_FragColor = vec4(fog(twoTone(vCol, normalize(vN), 1.0), vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// Paint a geometry with one colour as a vertex attribute (so differently coloured parts can be merged into one mesh).
export function paint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
