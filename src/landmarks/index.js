// landmarks/index.js: the registry of hand-built landmarks. One builder file per landmark, keyed here by the id of
// the map building it replaces (OSM "w<way id>" / "r<relation id>"). The extruded building with that id is skipped
// (buildings.js), its footprint still blocks the player, and the builder's merged mesh stands in its place. See
// README.md in this folder for the workflow and the budget.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint, solidMaterial } from '../look.js';
import exampleTower from './example.js';
import sacredHeartChapel, { chapelTower } from './sacredHeartChapel.js';
import hannonLibrary from './hannonLibrary.js';
import burnsRecCenter from './burnsRecCenter.js';
import { filmSchool, filmEast, artsCenter, birdNest, tileRim, mckay, pereira, freshmanHall, arrupeRoof, gersten } from './campusHalls.js';
import cStore from './cStore.js';
import { palmHall, doheny } from './eastQuad.js';
import residenceHall from './residenceHall.js';
import xavierHall from './xavierHall.js';
import tileHall from './tileHall.js';
import drollinger from '../drollinger.js';
import universityHall, { universityHallGrounds } from './universityHall.js';
import leaveyBridge from './leaveyBridge.js';
import foley, { coffeeStand, foleyAnnex } from './foley.js';
import lifeSciences, { seaver } from './lifeSciences.js';
import { hiltonCenter, hiltonEast, stRoberts, vonDerAhe, lawtonPlaza } from './academicQuad.js';

export const LANDMARKS = {
  w420830462: filmSchool, x_film_east: filmEast, // Communication Arts, and the white building east of it (added by main.js)
  r6255315: artsCenter,          // Burns Fine Arts Center: studios, Murphy Recital Hall, Laband Art Gallery
  w420831404: birdNest,          // the Bird Nest
  w420829713: palmHall, // Palm North
  w1377073412: palmHall, // Palm South
  w420829695: doheny,
  w364867684: universityHall,          // University Hall (enterable lobby)
  w420831008: hiltonCenter,            // Conrad Hilton Center for Business (enterable foyer and ground floor)
  x_leavey_bridge: leaveyBridge,       // the footbridge over LMU Drive (added to the data by main.js)
  x_uh_grounds: universityHallGrounds, // its plaza and garage ramp (added to the data by main.js)
  x_drollinger: drollinger, // Drollinger Field and the parking levels under it (added to the data by main.js)
  s4: exampleTower,              // "Tower" in the offline data/sample.json
  w420830503: sacredHeartChapel, // Sacred Heart Chapel
  x_chapel_tower: chapelTower,   // its clock tower, standing apart (added to the data by main.js)
  w420670217: hannonLibrary,     // William H. Hannon Library
  w1377085429: burnsRecCenter,   // Burns Recreation Center
  w420830500: cStore,            // Founders Pavilion: the C-Store and Kikka Sushi
  w420829712: foley,             // Foley Building: white block in an arcade of pointed arches under a pierced roof
  w420830753: coffeeStand,       // the coffee stand by Foley's pool
  w420830481: seaver,            // Seaver Science Hall: white frame, tan brick panels, slot windows
  w703233794: lifeSciences,      // Bruce Featherston Life Sciences Building: glass block, white wing, planted roof
  w420830132: foleyAnnex,        // Foley Annex: grey panelled block
  w1372589054: lawtonPlaza,      // Lawton Plaza: the Drollinger Family Stage, the bosque behind it, the curved stepped seating
};

// Roof shape for map buildings whose real roof the default guess (buildings.js autoRoof) gets wrong: null = flat.
export const ROOFS = {
  w420830972: null, w420830613: null, w420830676: null, // North Hall and annexes
  r6252341: null, r6252342: null, r6252343: null, w420670286: null, w420670244: null, w420670216: null, // Leavey side: tile bands in tileHall.js
  w420831008: null,  // Conrad Hilton Center for Business: flat, full of mechanical units
  w1077824463: null, // Hilton's east wing
  w420829717: null,  // St. Robert's Hall: flat extrusion, its tile roof is built in academicQuad.js
  w420829720: null,  // Von der Ahe: flat, with solar panels
  w420830479: null,  // Lions Athletic Center: flat white roof (aerial)
  w420830771: null,  // the baseball batting cage: flat
  ...Object.fromEntries(['w420830480', 'w420830502', 'w420829719', 'w420829697', 'w420829708', 'w420831080', 'w420831011', 'w420831027', 'w420831293', 'w420831132', 'w420831148', 'w420830914', 'w420830758',
    'w420830528', 'w420830784', 'w420831199', 'w420830856', 'w420830995', 'w420830021', 'w420830432', 'w420830495', 'w420829721', 'w420829694', 'w420829716', 'w420831421', 'w1377085430', 'w420830829', 'w420830846', 'w420830906',
    'x_smith_building', 'w420831263', 'w420830861', 'w420830941', 'w420829797'].map(id => [id, null])), // Pereira, McKay, Tenderich, the small buildings east and south, the Children's Center, Hannon Apartments, the freshman halls: flat (satellite)
  w420829774: null, w420831222: null, // Smith Field dugouts: flat
};

// Walls, roofs and windows of map buildings that differ from the default cream stucco (buildings.js): wall and roof
// colour, floors (lv), height (h), window width and spacing (win).
const white = { wall: '#f2ede3', roof: '#e9e5db' }, tan = { wall: '#e6d9be', roof: '#d6c6a4' };
export const STYLES = {
  x_smith_building: white,
  w420830480: { ...white, roof: '#ece3c8', lv: 2, win: [2.5, 3.2] }, w420830502: { wall: '#ece4d4', roof: '#cfc8ba', lv: 4, win: [0.01, 9] },
  w420829719: { wall: '#ece3d0', roof: '#e3dccb', lv: 3 }, w420829697: { ...white, lv: 3 }, w420829708: tan, w420831080: white, w420830613: tan, w420830758: tan,
  w420831011: { ...white, roof: '#d2cec4' }, w420831027: white, w420831293: white, w420831132: { ...white, roof: '#cbc6ba' }, w420831148: white, w420830914: tan,
  w420830528: white, w420830784: white, w420831199: white, w420830856: white,
  w420830995: { ...white, lv: 2 }, w420830021: { ...white, lv: 2 }, w420830432: { ...white, lv: 2 }, w420830495: { ...white, lv: 2 },
  w420829721: { ...white, roof: '#d9d3c4', lv: 3, win: [0.01, 9] }, w420829694: { ...white, roof: '#d9d3c4', lv: 3, win: [0.01, 9] }, w420829716: { ...white, roof: '#d9d3c4', lv: 3, win: [0.01, 9] },
  w420831421: { wall: '#f4f0e8', roof: '#dcd6c9', lv: 4, win: [0.9, 2.7] }, w1377085430: { ...white, win: [0.01, 9] },
  ...Object.fromEntries(['r6252341', 'r6252342', 'r6252343', 'w420670286', 'w420670244', 'w420670216'].map(id => [id, { roof: '#aaa49a' }])),
};

// Detail added ON TOP of an extruded building (the building itself stays): porticos, rooftop units, planting.
export const DECOR = {
  w420830506: residenceHall, // Del Rey North
  w420830996: residenceHall, // Del Rey South
  w420829721: freshmanHall,  // Whelan Hall
  w420829694: freshmanHall,  // Desmond Hall
  w420829716: freshmanHall,  // Rosecrans Hall
  w420830995: tileRim, w420830021: tileRim, w420830432: tileRim, w420830495: tileRim, // Hannon Apartments
  w420830502: mckay, w420830480: pereira, w1377085430: gersten,
  w420831421: ctx => new THREE.Group().add(xavierHall(ctx), arrupeRoof(ctx)),    // Xavier Hall and Arrupe House, west of the chapel
  w420670736: residenceHall, // Casa Rodriguez
  w420830318: residenceHall, // Ignatian Commons
  w1077824463: hiltonEast,   // Hilton's east wing
  w420829717: stRoberts,     // St. Robert's Hall
  w420829720: vonDerAhe,     // Charles Von der Ahe Building
  r6252341: tileHall,        // Leavey 4 Apartments
  r6252342: tileHall,        // Leavey 5 Apartments
  r6252343: tileHall,        // Leavey 6 Apartments
  w420670286: tileHall,      // O'Malley Apartments
  w420670244: tileHall,      // McCarthy Hall
  w420670216: tileHall,      // Rains Hall
};

export function buildLandmarks(records, heightAt) {
  const material = solidMaterial(), group = new THREE.Group(), built = [];
  for (const rec of records) {
    for (const build of [LANDMARKS[rec.id], DECOR[rec.id]]) {
    if (!build) continue;
    try {
      const obj = build({ THREE, building: rec, heightAt, palette, paint, mergeGeometries, material });
      obj.name = `landmark:${rec.id}`;
      const u = obj.userData || {};
      if (u.walls) { // a landmark you can walk into: collide with its walls, stand on its floors (player.js)
        rec.solids = u.walls.map(w => ({ rings: [w.ring], top: w.top, base: w.base ?? rec.base, own: w.base !== undefined }));
        rec.floors = u.floors || []; rec.ceiling = u.ceiling;
        rec.slabs = u.slabs; rec.cut = u.cut; rec.topY = u.topY; rec.topName = u.topName; rec.keepClear = u.keepClear; // floors above floors (Drollinger)
      }
      group.add(obj);
      built.push(rec.id);
    } catch (e) { console.warn(`landmark ${rec.id} failed to build:`, e); } // a silent failure is easy to miss: check toolkit.info.landmarks
    }
  }
  let triangles = 0, drawCalls = 0;
  group.traverse(o => { if (o.isMesh) { drawCalls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, material, stats: { landmarks: built, drawCalls, triangles } };
}
