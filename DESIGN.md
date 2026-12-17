# LMU campus simulator: design

Unofficial, fan-made. Not affiliated with Loyola Marymount University.

## Octa's answers (2026-12-16, verbatim)

1. Area: "The Westchester Bluff Campus down to Playa del Rey"
2. Key buildings: "The Church, the Library, and the Burns Rec Center"
3. Look and feel: "it should feel like a Warm SoCal beachside campus on a summer evening"
4. Player: "Players should be able to walk around for now, we can add small tasks later"
5. LMU-only mechanic: "We can add this later"
6. Phones: "Build it in a way that can be easily optimized for mobile later"
7. Host: "I want it to live online and I want it to be accessible thru the https://stanfordsimulator.com/world/ portal once it is completed". Repo: LMU-Simulator.

## Reading

- Bounds: bbox south 33.9540, west -118.4590, north 33.9765, east -118.4090 (bluff-top campus, the bluff face, Playa
  Vista and the Ballona wetlands below it, and Playa del Rey to the beach and the ocean). About 4.6 km x 2.5 km.
  Elevation from USGS 3DEP (bare earth); open water has no data and sits below sea level under the ocean plane.
- Landmarks (in order): Sacred Heart Chapel ("the Church"), William H. Hannon Library, Burns Recreation Center.
  Everything else procedural.
- Light: summer evening, roughly 7 pm in July. Low sun from the west-north-west over the ocean, long warm shadows.
- Palette (first pass, to tune against photos):
  - walls: warm cream stucco #EDE0C8, trim #F6EEDC; roofs: terracotta clay #B85C3C, flat roofs #CDBFA6
  - glass: dusky blue #4E6578 with sky reflection
  - grass: sun-warmed green #8FA35A, dry edges #C2AE6E; paving: sandy concrete #D9C7A7; asphalt #6E6660
  - trees: palms and eucalyptus, olive greens #6F7F45 / #4F6B3A
  - sky: horizon apricot #F7B98A, mid #E9A6A0 (rose), top #6F86B8 (dusky blue); sun tint #FFD3A0
  - shade multiplier: lavender-blue #9C95C8 (keeps hue, never grey)
  - fog: warm coastal haze toward the horizon colour, a bit denser low over Playa del Rey
- Mood: relaxed, golden, a little hazy; the ocean glow should be visible from the bluff edge.
- Player: third-person walk, run, jump. No tasks yet.
- Mobile: keep budgets (about 10 ms laptop frame), quality presets, touch controls later; no desktop-only design choices.
- Host: free static host (GitHub Pages from the LMU-Simulator repo, or similar). Then submit to the world map with
  Octa's go-ahead; Octa fills in his own name and handle.
- Name and UI: "Lions Bluff" (the LMU Lions on the Westchester bluff). Its own title screen over a slow orbit of the
  chapel, one serif font (Iowan Old Style / Palatino), cream text, dusk-glass panels. Not modelled on Stanford Simulator.
- Spawn: the south end of the Sunken Garden, facing Sacred Heart Chapel.
