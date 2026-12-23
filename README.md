# Lions Bluff

A walkable, 1:1 model of the Loyola Marymount University bluff campus in Westchester, Los Angeles, running down the
bluff to Playa Vista and the Playa del Rey beach, on a warm summer evening. Fan-made and unofficial: not affiliated
with or endorsed by Loyola Marymount University.

![Sacred Heart Chapel from the Sunken Garden](docs/screens/chapel-front.jpg)

Play it online: https://octaviompcareer-lab.github.io/LMU-Simulator/

## Play it locally

```sh
python3 tools/serve.py 5390
# open http://127.0.0.1:5390/          (add ?play to skip the title screen)
```

Click to look around, WASD or arrows to walk, Shift to run, Space to jump. On a phone, put your left thumb
on the left half of the screen to walk (push it all the way to run) and drag on the right half to look.

## What is in it

- **Map** (M, or click the minimap): a tilted 3D overview of the live world with place names. Drag to pan, right-drag or the arrow keys to turn, scroll to zoom, click a spot on campus to go there. Off campus is greyed out.
- **Controls**: WASD moves, the arrow keys look around (like the mouse). Off-campus areas are closed for now; a glowing band marks the edge.
- **Leavey side**: Leavey 4–6, O'Malley, McCarthy and Rains Halls with clay-tile roof bands, planted courtyards, terracotta walks and the central lawn.
- **Drollinger Field**: the turf pitch on top of a walkable three-level parking structure (P1 blue, P2 green, P3 orange), with an entrance on Leavey Rd and switchback ramps along the east wall.
- **University Hall's garage**: two ramps from LMU Drive run in under the lawn to a walkable parking level below the building.
- **The Lion's Den**: the student-run coffee shop on Malone's garden side, with its terrace, the Living Room next door and QDOBA round the corner. The shopfronts are a likely version, not copied from photos.
- **The campus edge**: the picket fence and gate at W 78th St, the back gate's walls, the block wall and hedge behind McConnell Ave, W 80th St's hedges and windscreen fence, and the fences round Lot H and along the bluff (`src/perimeter.js`). The bluff fence between O'Malley and Xavier is partly inferred.
- **Grounds** matched to the satellite photo: mown lawns, planting beds, curbs, sidewalks and lane lines (`src/ground.js`),
  five kinds of trees laid out by building, walk and road (`src/campusTrees.js`, single trees in `src/planting.js`), and
  plazas, hedges, small courts and the bluff path behind the chapel (`src/grounds.js`).
- The film school, Burns Fine Arts Center, McKay, Pereira, the Bird Nest, Whelan, Desmond, Rosecrans, Arrupe's roof and
  Gersten Pavilion (`src/landmarks/campusHalls.js`); wall colours and heights per building live in `STYLES`.
- Real map data for the area from OpenStreetMap (about 7,300 buildings, 4,500 paths and roads, 2,900 trees) and
  USGS 3DEP bare-earth elevation, so the 40 m bluff, the Ballona wetlands, the marina and the beach are where they are.
- Hand-built landmarks: Sacred Heart Chapel and its clock tower, the William H. Hannon Library, Burns Recreation
  Center (`src/landmarks/`). Every other building is extruded from its footprint, with clay-tile hip roofs on campus
  and on the neighbourhood houses.
- A summer-evening look (`src/look.js`): low sun over the Pacific, apricot-to-dusk sky, cream stucco, clay tile,
  palms, lavender shade, and the ocean with sun glitter (`src/ocean.js`).
- The freshman quad: Del Rey North and South, Whelan, Desmond and Rosecrans halls with tile entry porticos, rooftop
  units and planting (`src/landmarks/residenceHall.js`), and the C-Store with Kikka Sushi in Founders Pavilion with its
  sign, awning and patio (`src/landmarks/cStore.js`).
- Parking lots laid out stall by stall with lines, about 800 parked cars and tall lot lights; zebra crosswalks wherever
  a campus footpath crosses a road (`src/parking.js`).
- West of the chapel: Xavier Hall and Arrupe House with a patio of umbrella tables, plus Casa Rodriguez and
  Ignatian Commons; residence halls have bike racks by their entrances.
- The academic quad: the Conrad Hilton Center's roof of mechanical units and fans, St. Robert's Hall's clay-tile
  roof, Von der Ahe's solar array, and Lawton Plaza's white pavilion and curved stepped seating
  (`src/landmarks/academicQuad.js`). Roof fixes per building live in `ROOFS` in `src/landmarks/index.js`.
- Sacred Heart Chapel, open to walk into: the doors stand open at the top of the steps, and inside are pews either
  side of a checkered aisle, white arcades, stained-glass lancets, hanging lanterns, a ribbed vault, the IHS sunburst
  floor and the carved wooden arch with the crucifix. A landmark becomes enterable by returning `userData.walls`,
  `floors` and `ceiling` (`src/landmarks/sacredHeartChapel.js`). Parking Lot W, east of the chapel, is
  added in `src/parking.js` (`EXTRA_LOTS`), since OSM doesn't map them.
- The chapel lawn west of the chapel: a curved row of stalls along Lot I, two big shade trees, umbrella tables in
  red, orange and white, and red benches by the walks (`src/chapelLawn.js`).
- Fly: press 5 (or the Fly button). WASD to move, Space or E to climb, Q or C to sink, Shift to go fast; on-screen
  arrows do the same.
- Map: press M or click the minimap for a full-screen map with place names. Drag to pan, scroll to zoom, and click
  anywhere to go there (`src/bigmap.js`).
- Rides: press 1-4 (or use the buttons) to walk, skateboard, e-scooter or bike. Rides keep momentum, lean into
  turns, slow on hills and the camera swings in behind (`src/rides.js`, `src/player.js`).
- A student character with swinging arms and legs, lamp posts, benches and trash cans along the campus paths (`src/props.js`), and a
  heading-up minimap (`src/minimap.js`, M toggles it).
- Design notes and the art direction it follows: `DESIGN.md`.

Rebuild the map data (needs network; about two minutes):

```sh
python3 tools/fetch_campus.py --name lmu --bbox 33.9540,-118.4590,33.9765,-118.4090 --grid 160 --dem usgs
```

Built on the MIT-licensed campus toolkit; its notes follow.

---

# Campus toolkit (the starter this is built on)

A small, runnable starter that turns any bounding box into a walkable 3D campus in the browser: real building
footprints and paths from OpenStreetMap, real terrain from open elevation data, batched and lit so it runs fast,
with a third-person character and the debug handles a coding agent needs to check its own work.

It is the code behind the campus-simulator skill (https://stanfordsimulator.com/skill) and the campus-landmarks
skill (https://stanfordsimulator.com/landmarks), distilled from Stanford Simulator. It carries the techniques, not
a look: the defaults are a neutral clay model, and your campus should end up looking like itself.

Plain ES modules and three.js from a pinned CDN. No build step, no dependencies beyond Python 3 and a browser.

## Quick start (5 minutes)

```sh
cd toolkit
python3 tools/serve.py 5390            # serves this folder on http://127.0.0.1:5390 (no cache)
# open http://127.0.0.1:5390/          -> the offline sample campus (data/sample.json)
```

Your own campus:

```sh
python3 tools/fetch_campus.py --name mycampus --center 40.3487,-74.6593 --radius 600
#   or: --bbox south,west,north,east
# open http://127.0.0.1:5390/?data=mycampus
```

`fetch_campus.py` sends one Overpass query and about a dozen elevation requests (it waits and retries politely if
a free service is busy), then writes `data/mycampus.json`. Keep the area to about 1-2 km across. Add `--flat` to
skip elevation. `python3 tools/fetch_campus.py --demo` regenerates the synthetic sample.

Controls: click the view (pointer lock) and move the mouse to look, WASD or arrows to walk, Shift to run, Space to
jump.

## Folder map

```
index.html              canvas, the HTML loading bar, credit line, import map for three.js
tools/fetch_campus.py   bbox -> data/<name>.json (OSM + elevation, projected to local metres)
tools/serve.py          no-cache local server; receives snapshots into .snaps/
data/sample.json        a made-up campus so everything runs offline
src/main.js             loads the data, builds the world in stages, runs the loop
src/look.js             THE palette and the shared shader chunks (two-tone light, fog): make it yours here
src/terrain.js          heightmap mesh + heightAt(x, z), CPU and GPU agree exactly
src/ground.js           land cover painted into one canvas texture; tree-free mask
src/buildings.js        extruded footprints on level pads, roofs, 250 m chunks, one shared facade shader
src/trees.js            instanced trees: OSM points plus clustered scatter in woods and parks
src/sky.js              gradient sky dome sharing the fog's horizon colour
src/player.js           character, third-person camera, footprint collision, distance-driven step phase
src/landmarks/          hand-built landmarks: one file each, registered in index.js (see its README)
src/debug.js            window.toolkit: snap, step, bench, go, look, freeCam, info
src/geom.js             small 2D helpers (point in polygon, grid index, hash)
```

Coordinates everywhere are local metres: +x east, +z south, y up, origin at the centre of the bbox (y = 0 there).
`fetch_campus.py` holds the projection (`Proj`) if you need to place a real-world point.

## Checking your work (for you and for coding agents)

The page exposes `window.toolkit` (see `src/debug.js`):

```js
toolkit.go(40, -120); toolkit.look(Math.PI, -0.2);    // stand somewhere, face south
await toolkit.snap('library-front', 30)                // -> .snaps/library-front.png (via tools/serve.py)
toolkit.bench(60)                                      // { ms, p90, calls, triangles, px, glError }
toolkit.freeCam = { pos: [300, 200, 300], at: [0, 0, 0] }; await toolkit.snap('overview', 5); toolkit.freeCam = null;
toolkit.info                                           // buildings, chunks, trees, landmarks, triangle counts
```

A hidden or background tab throttles animation frames: `snap` and `step` render frames themselves. Compare every
snapshot with real photos of the same spot, fix the biggest three differences, and snapshot again.

## Restyle it

Everything visual comes from `src/look.js`:

- `palette`: wall, roof, trim, glass, ground cover, tree, sky and sun colours; sun angle; the shade multiplier;
  fog densities. Derive them from photos of your campus, not from these defaults.
- `LIGHT`: the two-tone lighting (lit = albedo x sun tint; shade = albedo x a cool multiplier, hue kept). Soften
  the terminator for watercolour, harden it for cel shading, push the shade blue for winter.
- `FOG`: distance and height fog toward the horizon colour. Every material ends with `fog()`.

Facade grammar (window size, rhythm, bands) is in the shader at the bottom of `src/buildings.js`; add window types
or per-building styles there through more vertex attributes, keeping one shared material. The page chrome in
`index.html` is deliberately plain: choose your own font, colours and panels.

## Add a landmark

Read `src/landmarks/README.md`, copy `src/landmarks/example.js`, and register your builder by the building's OSM id
in `src/landmarks/index.js`. For several landmarks at once, follow the campus-landmarks skill
(https://stanfordsimulator.com/landmarks): one agent per building, real ground-level photos first, snapshot and
iterate, review every result.

## Budgets

- Whole frame: about 10 ms at the spawn view on a recent laptop at device pixel ratio 2 (60 fps with headroom).
  The sample measures ~5 ms and a 1 km real campus ~3-4 ms on an Apple-silicon laptop at 2048x1536.
- Any single addition: at most ~0.5 ms. Measure with `toolkit.bench()` before and after.
- One landmark: at most 20k triangles and 3 draw calls, merged geometry, shared materials.
- Ordinary buildings: one draw call per 250 m chunk, never one per building. No new ShaderMaterial per object.
- Trees: instanced; one draw call per prototype per 250 m cell.

## Data, licences and attribution

- Code: MIT (see `LICENSE`).
- Map data: © OpenStreetMap contributors, under the Open Database License (ODbL),
  https://www.openstreetmap.org/copyright. Keep the visible credit on the page. A `data/<name>.json` you publish is
  a derived database and is also ODbL.
- Elevation: Open-Meteo Elevation API (https://open-meteo.com, CC BY 4.0), based on the Copernicus DEM GLO-90
  (© DLR e.V. / © Airbus Defence and Space GmbH, provided under COPERNICUS by the European Union and ESA). It is a
  90 m surface model: roofs and big tree stands can raise the ground a few metres. `fetch_campus.py` filters out
  small bumps; for real accuracy use a bare-earth DEM (USGS 3DEP in the US, national LiDAR elsewhere) and write it
  into `terrain.h` in the same grid layout.
- The sample (`data/sample.json`) is synthetic and depicts no real place.
- three.js is MIT licensed and loaded from unpkg at a pinned version; vendor it locally before you ship.
- Use photos and other people's 3D models only as visual reference. Do not import them.
- University names and logos can be trademarks. Keep your project clearly unofficial unless the university says
  otherwise.

## Make it yours

Do not ship this with the default look. The clay palette, the capsule character and the plain HTML are
placeholders so the starter renders; a campus simulator people love looks like *their* campus and feels like it
was made by its own students. Before you publish:

- Ask the people who know the place how it should look and feel, and set `look.js` from their words and from
  photos: wall and roof materials, the colour of the grass in the dry season, the light at golden hour.
- Build the handful of landmarks people recognise first.
- Give it its own name, title screen, font and UI, and one mechanic only your campus has.

The campus-simulator skill (https://stanfordsimulator.com/skill) walks a coding agent through all of this, step by
step. When it is live, add it to the world map of campus simulators at https://stanfordsimulator.com/world.
