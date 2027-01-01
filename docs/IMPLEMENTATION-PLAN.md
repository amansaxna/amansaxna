# Pixel profile implementation plan

## Current status

The [workday](WORKDAY-PLAN.md) is the profile story. Night Shift is a second experience. Use the [build guide](README.md) to reproduce both and the [agent prompts](ORCHESTRATION.md) to divide a change.

| Area | Source of truth | Generated output or entry point |
| --- | --- | --- |
| Character | Three transparent avatar PNGs and scripts/sprites.swift | assets/poses.js |
| Loft | stops.js, day.js, factory.js, walk.js, loft.js, studio.js, climate.js | index.html, assets/workday.gif and .png |
| Arena | game.js, actors.js, play.js | preview.html, watch.html, assets/night-shift-gameplay.gif and .png |
| Shared drawing and weather | pixels.js, city.js, weather.js | Loaded by the browser and offline renderers as needed |
| UI | controls.css, loft.css and play.css | Matching action keys and bottom settings |
| Release | .github/workflows/pages.yml | Explicit static file list, separate from development inputs |

## Verification record

| Scope | Status | Evidence |
| --- | --- | --- |
| Scenery and calendar | Implemented | Render tests cover independent changes to hour, date, rain and snow. City requests use mock responses in tests. |
| Combat and movement | Implemented | All three opponents patrol or hover. Both life meters track damage and retry. The duel and arcade tests cover contact, recoil, jump dodges, shield priority, moving boss aim and both strike cadences. |
| Workday and arena films | Verified locally | ImageIO checked 560 frames over 56 seconds and 396 frames over 39.6 seconds, an infinite loop, 960×320 output, the size budget and sampled decoded pixels. |
| Browser acceptance | Desktop verified | Across local Chrome runs, clicked Aman, moved, jumped, paused, chained punches, died, restarted on the bridge, earned a shield, sent the swarm and reached City restored with Replay focused. Touch on a phone remains untested. |
| Release | Check per change | Inspect the Pages run and both public links after pushing. City tests use mock responses. |

All work stays local. Use installed tools and the supplied poses. Each worker owns only the files below. Raise interface changes with the lead before making them. The lead reviews and integrates each output.

| Owner | Files | Implementation | Definition of done |
| --- | --- | --- | --- |
| City · GPT-6 Luna | city.js | Implement drawCity(p,s) on a 480×160 pixel grid. Layer canal, bridge and plaza around one beacon. Use t, dateSeed, day, weather, lights and won to drive motion, details and restoration. Ground at y=139. | Repeatable frames under Node and browser. Three distinct settings. Rain and snow move, day and date change art, restored lights are visible. Lead compares renders. |
| Combat · GPT-6 Luna | game.js, tests/game.test.mjs | Implement Game in simulated seconds with x=40…270, hp, enemy, phase, cue and action. Share attack() between pointer and keys. Allow two timed cuts per opening in play and recording. Unprotected misses cost one life. Preserve rewards on retry. | Deterministic tests cover boundaries, movement, timing, pause, death, restart, swarm hit/miss, win and replay. Lead replays paths in Chrome. |
| Media · GPT-6 Luna | scripts/gif.mjs, tests/gif-check.swift | Encode packed RGB frames using a shared palette, LZW and changed rectangles. Export 960×320 GIF and PNG at the supplied raster size. Reserve palette index 255 for unchanged pixels. Inspect with ImageIO. | Synthetic smoke check, correct loop and dimensions. Lead runs on final frames, checks duration, size and decoded images. |
| Lead | Brief, README, preview, shared pixel and actor renderer, sprites, timeline, controls, weather, integration tests, notes | Build controls and art once for interactive play and scripted playback. Wire scene, simulation and encoder. Keep old work archived. | Validate all handoffs, inspect stills and animation, play in Chrome, verify keyboard and pointer, report any untested cases. |

## Shared interfaces

- Browser scripts expose globals so the local page can also open from disk. Node loads the same art and simulation. No external libraries.
- The drawing primitives are rect, line, dot, ellipse and poly. Colors are six-digit hex. Player height is 54 logical pixels. Bug heights are 36, 54 and 108. The boss hovers around (355,85). Game.positions() drives both drawing and targeting.
- The lead owns input and time. The simulation owns combat outcomes. Rendering never mutates progression. The scene uses a 480×160 logical grid and returns the visible x and lift for the avatar button. The encoder receives 960×320 packed RGB frames with fine sprite detail.
- The profile GIF shows the loft. The arena recording runs the full game. The short film:true mode remains for focused tests.

## Jump and combo revision

The lead integrated this follow-up locally. The work split below defines the boundaries for future changes.

| Scope | Files | Definition of done |
| --- | --- | --- |
| Avatar | scripts/sprites.swift, assets/poses.js, actors.js, pixels.js | Preserve standing pose samples and walking legs from the three PNGs. Verify the airborne pose, ground shadow, arm rotation and opposite slash directions. |
| Combat | game.js, tests/arcade.test.mjs | Default enemies have 12, 24 and 1 HP. Compare nine double openings against eighteen single openings. Check jump, shield, then life in that order. Reset on retry. |
| Input | preview.html, play.js, play.css | E, S and avatar taps strike throughout. Up, Space and Jump share one arc. Reject held-key attacks and keep text input usable. Track visible hit targets. |
| Film | scripts/story.mjs, scripts/gif.mjs, tests/gif-check.swift | Use the playable 12/24/1 rules and demonstrate a jump dodge. Verify every frame's duration, sample nine images and compare the closing seam. |

## Handoff review

- City delivered the scenery and weather interface. Lead added skyline depth, date-dependent light patterns, suspension cables and hanging lanterns. Check one image from each district.
- Combat delivered the simulation and eight unit tests. Lead added avatar targeting in Act 3, position reset on retry, movement locks and pose timing after victory. Check all three avatar attacks and the death branch.
- Media delivered the encoder and ImageIO checks. Lead corrected row doubling and GIF code width after inspecting decoded frames. Compare the cover and loop boundary to the source PNG and inspect lower-scene content in every sampled frame.
- Lead integrated the playable controls, weather, sprites, story film and additional tests. Run the checks in [the build guide](README.md). Browser review includes a deliberate loss and same-stage retry, a missed aim and a single successful swarm attack.
