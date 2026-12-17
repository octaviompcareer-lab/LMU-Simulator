// ocean.js: the Pacific (and the marina) as one flat plane at sea level, out to the horizon.
//
// The USGS ground model has no data over open water, so fetch_campus.py writes those points a few metres below sea
// level and records the local y of sea level as terrain.sea. This plane sits just above it, so the shore line is
// wherever the real ground meets the sea. Colour: deeper teal near, hazy blue far, a band of sun glitter toward the
// low evening sun, then the shared fog. One draw call.
import * as THREE from 'three';
import { U, LIGHT, FOG, palette } from './look.js';

export function buildOcean(sea) {
  const geo = new THREE.PlaneGeometry(30000, 30000, 1, 1).rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { ...U, uNear: { value: new THREE.Color(palette.ocean) }, uFar: { value: new THREE.Color(palette.oceanFar) }, uTime: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec3 vWorld;
      void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform vec3 uNear, uFar, uSunColor; uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec3 v = vWorld - cameraPosition; float d = length(v); vec3 dir = v / d;
        // small world-space ripples, two directions, so the glitter breaks up and moves slowly
        vec2 p = vWorld.xz;
        float w = sin(p.x * 0.21 + p.y * 0.07 + uTime * 0.9) * 0.5 + sin(p.x * -0.06 + p.y * 0.27 + uTime * 1.3) * 0.5;
        vec3 n = normalize(vec3(w * 0.08, 1.0, w * 0.05) * vec3(exp(-d / 500.0), 1.0, exp(-d / 500.0))); // calm with distance: no aliasing
        float fres = pow(1.0 - max(dot(-dir, n), 0.0), 4.0);
        vec3 col = mix(uNear, uFar, clamp(fres * 1.3 + d / 9000.0, 0.0, 1.0));
        vec3 r = reflect(dir, n);
        float glint = pow(max(dot(r, uSunDir), 0.0), 220.0) * 2.5 + pow(max(dot(r, uSunDir), 0.0), 18.0) * 0.18;
        col += uSunColor * glint;
        gl_FragColor = vec4(fog(col * uSunTint * 0.92, vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.position.y = sea + 0.15;
  mesh.frustumCulled = false;
  return { mesh, update: (cam, t) => { mesh.position.x = cam.x; mesh.position.z = cam.z; mesh.material.uniforms.uTime.value = t; } };
}
