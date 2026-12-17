// landmarks/index.js: the registry of hand-built landmarks. One builder file per landmark, keyed here by the id of
// the map building it replaces (OSM "w<way id>" / "r<relation id>"). The extruded building with that id is skipped
// (buildings.js), its footprint still blocks the player, and the builder's merged mesh stands in its place. See
// README.md in this folder for the workflow and the budget.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint, solidMaterial } from '../look.js';
import exampleTower from './example.js';
import sacredHeartChapel from './sacredHeartChapel.js';
import hannonLibrary from './hannonLibrary.js';
import burnsRecCenter from './burnsRecCenter.js';
import cStore from './cStore.js';
import residenceHall from './residenceHall.js';
import xavierHall from './xavierHall.js';

export const LANDMARKS = {
  s4: exampleTower,              // "Tower" in the offline data/sample.json
  w420830503: sacredHeartChapel, // Sacred Heart Chapel
  w420670217: hannonLibrary,     // William H. Hannon Library
  w1377085429: burnsRecCenter,   // Burns Recreation Center
  w420830500: cStore,            // Founders Pavilion: the C-Store and Kikka Sushi
};

// Detail added ON TOP of an extruded building (the building itself stays): porticos, rooftop units, planting.
export const DECOR = {
  w420830506: residenceHall, // Del Rey North
  w420830996: residenceHall, // Del Rey South
  w420829721: residenceHall, // Whelan Hall
  w420829694: residenceHall, // Desmond Hall
  w420829716: residenceHall, // Rosecrans Hall
  w420831421: xavierHall,    // Xavier Hall and Arrupe House, west of the chapel
  w420670736: residenceHall, // Casa Rodriguez
  w420830318: residenceHall, // Ignatian Commons
};

export function buildLandmarks(records, heightAt) {
  const material = solidMaterial(), group = new THREE.Group(), built = [];
  for (const rec of records) {
    for (const build of [LANDMARKS[rec.id], DECOR[rec.id]]) {
    if (!build) continue;
    try {
      const obj = build({ THREE, building: rec, heightAt, palette, paint, mergeGeometries, material });
      obj.name = `landmark:${rec.id}`;
      group.add(obj);
      built.push(rec.id);
    } catch (e) { console.warn(`landmark ${rec.id} failed to build:`, e); } // a silent failure is easy to miss: check toolkit.info.landmarks
    }
  }
  let triangles = 0, drawCalls = 0;
  group.traverse(o => { if (o.isMesh) { drawCalls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, stats: { landmarks: built, drawCalls, triangles } };
}
