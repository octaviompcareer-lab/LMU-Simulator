// main.js: load one baked campus (data/<name>.json, pick it with ?data=<name>; default: the offline sample),
// build the world in stages while the HTML loading bar moves, then run the loop.
//
// The world, in drawing terms: sky dome, terrain (one mesh + far plane), building chunks (one draw call per 250 m),
// landmarks, tree cells (one InstancedMesh per prototype per cell), the player. Everything shares the uniforms and
// shader chunks in look.js.
import * as THREE from 'three';
import { makeHeightField, buildTerrain } from './terrain.js';
import { paintGround } from './ground.js';
import { buildBuildings } from './buildings.js';
import { buildTrees } from './trees.js';
import { buildSky } from './sky.js';
import { buildOcean } from './ocean.js';
import { buildProps } from './props.js';
import { EXTRA, buildChapelLawn } from './chapelLawn.js';
import { DROLLINGER, prepareDriveway } from './drollinger.js';
import { sinkGarden, buildSunkenGarden, SG_HOLE } from './sunkenGarden.js';
import { buildRoadside } from './roadside.js';
import { buildEntrance, ENTRANCE_AREAS } from './entrance.js';
import { prepareCore, buildCore } from './campusCore.js';
import { buildSullivan } from './sullivan.js';
import { buildStrubWalk } from './strubWalk.js';
import { CHAPEL_TOWER } from './landmarks/sacredHeartChapel.js';
import { FILM_EAST } from './landmarks/campusHalls.js';
import { PLANTED } from './planting.js';
import { BRIDGE } from './landmarks/leaveyBridge.js';
import { buildPerimeter } from './perimeter.js';
import { DEN_AREAS, withDenHole, notchMalone, buildLionsDen } from './lionsDen.js';
import { GROUNDS, UH_AREAS, UH_HOLES, trimGaragePaths } from './landmarks/universityHall.js';
import { prepareGrounds, buildGrounds } from './grounds.js';
import { prepareLeavey } from './leaveyArea.js';
import { buildParking, EXTRA_LOTS } from './parking.js';
import { createMinimap } from './minimap.js';
import { createBigMap } from './bigmap.js';
import { campusBounds, buildCampusEdge } from './campus.js';
import { setOpenArea } from './look.js';
import { createPlayer } from './player.js';
import { RIDES, ORDER } from './rides.js';
import { installDebug } from './debug.js';
import { LANDMARKS, ROOFS, STYLES, buildLandmarks } from './landmarks/index.js';
import { toPts, inside, area } from './geom.js';

const $ = id => document.getElementById(id);
const bar = (p, text) => { $('bar').style.transform = `scaleX(${p})`; if (text) $('status').textContent = text; };
const tick = () => new Promise(r => setTimeout(r, 0)); // let the bar paint between build stages
const fail = msg => { $('status').textContent = msg; $('loading').classList.add('error'); throw new Error(msg); };

async function load(name) { // streamed, so the bar moves while the file downloads
  const res = await fetch(`data/${encodeURIComponent(name)}.json`).catch(() => null);
  if (!res || !res.ok) fail(`Could not load data/${name}.json. Run tools/fetch_campus.py first (see README).`);
  const total = +res.headers.get('Content-Length') || 0, reader = res.body.getReader(), parts = [];
  for (let got = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (total) bar(0.4 * got / total);
  }
  return JSON.parse(await new Blob(parts).text());
}

async function main() {
  const canvas = $('view');
  if (!canvas.getContext('webgl2')) fail('This needs WebGL 2. Try a recent Chrome, Firefox or Safari.');
  const name = new URLSearchParams(location.search).get('data') || 'lmu';
  bar(0.02, `Loading ${name}`);
  const data = await load(name);
  data.areas.push(...(EXTRA_LOTS[name] || []), ...(EXTRA[name]?.areas || []));
  data.trees.push(...(EXTRA[name]?.trees || []));
  if (name === 'lmu') { data.buildings.push(DROLLINGER, GROUNDS, BRIDGE, CHAPEL_TOWER, FILM_EAST); data.areas.push(...UH_AREAS, ...ENTRANCE_AREAS, ...DEN_AREAS); trimGaragePaths(data); prepareLeavey(data); prepareCore(data); prepareGrounds(data); data.planted = PLANTED; }
  const credits = data.credits || [];
  $('credit').textContent = [...(credits.some(c => c.includes('OpenStreetMap')) ? [] : ['© OpenStreetMap contributors']), ...credits].join(' · ');
  const slow = setTimeout(() => bar(0.6, 'Still building: big campuses take a while'), 12000);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.3, 9000);

  bar(0.45, 'Terrain and ground'); await tick();
  const field = makeHeightField(data.terrain);
  if (name === 'lmu') sinkGarden(field); // before anything reads the ground: the garden sits below the walks
  const garageHole = name === 'lmu' ? prepareDriveway(field) : null;
  const { heightAt } = field;
  const ground = paintGround(data, field, renderer);
  scene.add(buildTerrain(field, ground.texture, data.terrain.sea, name === 'lmu' ? [garageHole, ...UH_HOLES, withDenHole(SG_HOLE)] : [], ground.fine));

  bar(0.6, 'Buildings'); await tick();
  if (name === 'lmu') notchMalone(data); // the Den and the Living Room are rooms you can walk into (lionsDen.js)
  const buildings = buildBuildings(data, heightAt, new Set(Object.keys(LANDMARKS)), ROOFS, STYLES);
  const landmarks = buildLandmarks(buildings.records, heightAt);
  scene.add(buildings.group, landmarks.group);
  if (name === 'lmu') scene.add(buildSunkenGarden(field, landmarks.material, data.paths), buildEntrance(heightAt, landmarks.material, data.paths), buildCore(heightAt, landmarks.material), buildPerimeter(heightAt, landmarks.material, buildings.grid), buildLionsDen(heightAt, landmarks.material, buildings.grid), buildSullivan(heightAt, landmarks.material, buildings.grid), buildStrubWalk(heightAt, landmarks.material), buildGrounds(heightAt, landmarks.material),
    buildRoadside(heightAt, landmarks.material, data.paths, (x, z) => buildings.grid.at(x, z).some(b => inside(b.rings, x, z))));

  bar(0.8, 'Trees and sky'); await tick();
  const trees = buildTrees(data, heightAt, buildings, ground);
  const sky = buildSky();
  scene.add(trees.group, sky.mesh);
  const props = buildProps(data, heightAt, buildings, ground);
  const parking = buildParking(data, heightAt, buildings);
  scene.add(props.group, parking.group);
  if (name === 'lmu') scene.add(buildChapelLawn(heightAt, landmarks.material));
  const minimap = createMinimap(data, field, new Set(Object.keys(LANDMARKS)), $('minimap'));
  const ocean = data.terrain.sea !== undefined ? buildOcean(data.terrain.sea) : null;
  if (ocean) scene.add(ocean.mesh);

  // off campus is closed for now: the player stays inside the campus outline, and a glowing band marks the edge
  const bounds = campusBounds(data, name);
  if (bounds) { scene.add(buildCampusEdge(bounds, heightAt)); setOpenArea(bounds.ring); }
  let toastAt = 0;
  const toast = text => {
    const now = performance.now(); if (now - toastAt < 2500) return; toastAt = now;
    $('toast').textContent = text; $('toast').classList.add('on'); setTimeout(() => $('toast').classList.remove('on'), 2200);
  };
  const player = createPlayer({ camera, dom: canvas, heightAt, buildings, bounds: bounds?.test, onBlocked: () => toast('Off-campus areas are closed for now'),
    onStick(at, off) { const s = $('stick'); s.hidden = !at; if (!at) return; s.style.left = `${at[0]}px`; s.style.top = `${at[1]}px`; s.firstElementChild.style.transform = `translate(${off[0]}px, ${off[1]}px)`; } });
  $('jump').addEventListener('pointerdown', e => { e.preventDefault(); player.jump(); });
  scene.add(player.rig);
  // ride picker: one button per ride, kept in step with the 1-4 keys
  const buttons = ORDER.map((k, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<kbd>${i + 1}</kbd>${RIDES[k].label}`;
    b.addEventListener('click', () => { player.setRide(k); canvas.focus(); });
    $('rides').append(b); return [k, b];
  });
  const showRide = m => { buttons.forEach(([k, b]) => b.setAttribute('aria-pressed', k === m)); $('flyctl').hidden = m !== 'fly'; };
  // fly: on-screen up/down arrows (held), for touch and for anyone who'd rather click than use Space/Q
  for (const [id, key] of [['up', 'up'], ['down', 'down']]) {
    const b = $('fly-' + id), set = v => e => { e.preventDefault(); player.state[key] = v; };
    b.addEventListener('pointerdown', set(true)); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, set(false));
  }
  player.onRide(showRide); showRide('walk');
  // spawn: the data's own spawn point (LMU: the south end of the Sunken Garden, looking up at Sacred Heart Chapel),
  // else the origin; then the nearest point outside every building (spiral search)
  const chapel = buildings.records.find(b => b.id === 'w420830503');
  const sp = chapel ? { x: (chapel.box[0] + chapel.box[2]) / 2, z: chapel.box[3] + 96, yaw: 0 } : { x: 0, z: 0, yaw: 0 };
  const goNear = (x0, z0) => { // the nearest spot outside every building (spiral search); walk-in buildings count as open
    if (bounds) [x0, z0] = bounds.nearest(x0, z0);
    for (let k = 0, a = 0; k < 400; k++, a += 0.7) {
      const r = k * 0.8, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (bounds && !bounds.test(x, z)) continue;
      if (!buildings.grid.at(x, z).some(b => inside(b.rings, x, z) && (!b.solids || b.solids.some(w => inside(w.rings, x, z))))) { player.go(x, z); return; }
    }
  };
  // Share a walk-up view of Doheny without changing the normal chapel start.
  if (name === 'lmu' && new URLSearchParams(location.search).get('start') === 'doheny') {
    goNear(1760, -588.5); player.look(-Math.PI / 2, 0.12);
  } else {
    goNear(sp.x, sp.z); player.look(sp.yaw, -0.12);
  }

  // place names: the smallest named area under the player, at most 4 times a second
  const named = data.areas.filter(a => a.name).map(a => ({ name: a.name, rings: a.rings.map(toPts) })).map(a => ({ ...a, size: Math.abs(area(a.rings[0])) })).sort((a, b) => a.size - b.size);
  let placeAt = 0;
  const place = t => {
    if (t - placeAt < 250) return; placeAt = t;
    const p = player.pos, b = buildings.grid.at(p.x, p.z).find(b => b.name && inside(b.rings, p.x, p.z));
    $('place').textContent = (b?.topName && p.y > b.topY - 0.5 ? b.topName : b?.name) || named.find(a => inside(a.rings, p.x, p.z))?.name || '';
  };

  // the big map: M or a click on the minimap opens a 3D overview; a click on it takes you there (flying, you arrive
  // in the air)
  const bigmap = createBigMap({ data, player, camera, scene, heightAt, bounds, onPick: (x, z) => {
    goNear(x, z);
    if (player.state.mode === 'fly') player.pos.y += 25;
    canvas.focus();
  } });
  $('minimap').addEventListener('click', () => bigmap.open());

  const resize = () => {
    const w = innerWidth || 1280, h = innerHeight || 800; // a hidden pane can report 0x0
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize();

  // title: the camera circles the chapel slowly over a live world until the player chooses to walk
  let title = !new URLSearchParams(location.search).has('play'), orbit = 0;
  const target = chapel ? [(chapel.box[0] + chapel.box[2]) / 2, chapel.base + 12, (chapel.box[1] + chapel.box[3]) / 2] : [0, 10, 0];
  const start = () => { title = false; document.body.classList.remove('title'); $('title').classList.add('gone'); canvas.focus(); try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch {} };
  $('play').addEventListener('click', start);
  addEventListener('keydown', e => { if (title && (e.code === 'Enter' || e.code === 'Space')) start(); });
  if (!title) document.body.classList.remove('title');

  const frame = dt => {
    const mapAt = bigmap.isOpen ? bigmap.frame(dt) : null;
    if (!mapAt) player.update(dt);
    if (title) {
      orbit += dt * 0.05;
      camera.position.set(target[0] + Math.sin(orbit + 0.4) * 150, target[1] + 45, target[2] + Math.cos(orbit + 0.4) * 150);
      camera.lookAt(target[0], target[1], target[2]);
    }
    const fc = window.toolkit?.freeCam; // debug: a free camera { pos: [x, y, z], at: [x, y, z] }
    if (fc) { camera.position.set(...fc.pos); camera.lookAt(...fc.at); }
    const near = mapAt || camera.position; // from the map, the small things show around where it looks
    sky.update(camera.position); trees.update(mapAt ? mapAt.clone().setY(mapAt.y + 300) : camera.position); props.update(near); parking.update(near); ocean?.update(camera.position, performance.now() / 1000);
    place(performance.now());
    if (!title) minimap(player.pos.x, player.pos.z, player.state.camYaw);
    renderer.render(scene, camera);
  };
  const info = { name, buildings: buildings.stats, landmarks: landmarks.stats, trees: trees.stats, props: props.stats, parking: parking.stats };
  installDebug({ renderer, frame, player, heightAt, info });
  console.info('toolkit: built', info);

  let last = performance.now();
  renderer.setAnimationLoop(t => { frame(Math.min(0.1, (t - last) / 1000)); last = t; });
  clearTimeout(slow);
  bar(1, '');
  $('loading').classList.add('done');
  if (title) $('title').classList.remove('gone');
}

main().catch(e => { console.error(e); if (!$('loading').classList.contains('error')) fail(`Something went wrong: ${e.message}`); });
