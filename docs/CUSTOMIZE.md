# From a portrait to a new story

Use a character you own or have permission to adapt. This project includes Aman's source poses so you can inspect the expected framing. A rectangular portrait alone cannot supply hidden legs, shoes or a walking cycle.

## 1. Prepare three poses

Use this art prompt with your own reference, or draw the poses by hand.

> Use my supplied reference of [character]. Keep [three identifying features] consistent. Draw a full body pixel character looking left, seen in three-quarter view, with clear shoes, separated hands and a readable face. Produce three separate transparent PNGs with the same outfit, head scale and floor line. First stand relaxed with arms at the sides. Next place the left foot forward and swing the opposite arm. Finally reverse the stride. Leave enough room around the silhouette to avoid clipping. No background, shadow, labels, props or contact sheet.

Replace the following inputs under `assets/`. Keep filenames stable for the first pass.

| File | Use |
| --- | --- |
| avatar-sprite-standing.png | Rest pose and source for the arena sleeves and hands |
| avatar-walk-left.png | First stride and rising jump |
| avatar-walk-right.png | Opposite stride and falling jump |
| github-avatar.jpeg | Reference only. Replace or remove it in your fork and update SOURCES.md. |

Run `node scripts/build.mjs poses` on macOS. [sprites.swift](../scripts/sprites.swift) finds the bounds of pixels with alpha above 170 and scales the figure to 108 pixels tall in a 72×108 cell. Keep the visible width below two thirds of the height. Remove stray opaque dots before export. Each pose becomes a row-major array of packed RGB values with -1 for transparency. Never edit poses.js by hand.

Open the loft and arena. The standing image is mirrored when facing right. Check the face direction before redrawing a pose. In [loft.js](../loft.js), adjust the shoulder offset, sleeve mask, book position and reclining crop. In [actors.js](../actors.js), adjust hero(), sleeve() and arm() for the new proportions. Keep the feet anchored at logical y=139. Sprite writes use integer coordinates at twice the logical scale. Round drawing coordinates while retaining fractional simulation positions.

## 2. Give the day a purpose

Write one sentence for what changes in the world. Then use this worksheet for each beat.

| Seconds | Destination | Action | Visible consequence | How the visitor triggers it |
| --- | --- | --- | --- | --- |
| 6.5–10.5 | board | Sketch a route | Diagram fills in | Sketch |
| 10.5–20.2 | meeting | Discuss a failure | Team gathers, then disperses | Call team |
| 27.2–34 | review, fix | Return two items | Bar drops from six to four, parcels travel back | Inspect, then Repair |
| 38–41.5 | review, ship | Verify and release | Bar fills, windows light up | Inspect, then Ship |

For a different story, try a rooftop garden. Replace the diagram with a watering map, the agents with gardeners and the parcels with seedlings. A dry bed returns for irrigation. The release becomes the first bloom. Keep the internal keys stable until the new visuals and captions work.

1. Set destinations in [stops.js](../stops.js). Match the fallback map in day.js, furniture and click regions in studio.js, and the tests.
2. Edit beats, clock, lights, meetingLine and releaseState in [day.js](../day.js). The fourth beat field is travel time in seconds. Give each line time to read. Keep the final and opening state compatible.
3. Update [factory.js](../factory.js) for station positions, routes and returned items. Draw the result in loft.js. The GIF and browser share drawLoft().
4. Mirror each outcome in [studio.js](../studio.js) for free play. Update captions, action names, next steps, keyboard labels and accessible descriptions. The film never runs browser event handlers.
5. If changing the 56-second period, update day.js, factory.js, loft.js, studio.js, the slider in index.html, scripts/day-film.mjs and the duration checks in tests. Check the loop at normal speed. The pixel text font in pixels.js supports uppercase English letters, digits and limited punctuation. Add glyphs before localizing.
6. Search for `Aman`, `AMAN` and `amansaxna` in the runtime, HTML, tests and README. Update the visible identity, dialogue speaker comparisons, URLs, image alt text and documentation together. Do not carry Aman's biography or portrait into someone else's profile.

## 3. Rebuild and review

Run [the build and review steps](README.md). Compare resting, stretching, reading, coffee, the meeting and the final dance before and after. A duplicated hand usually means the source arm survived the mask. A blanket across a standing character means the quilt was drawn too late. A missing character with a visible shadow suggests fractional sprite coordinates. The two Swift checks save sample frames for inspection.
