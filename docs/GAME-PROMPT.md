# Night Shift · standalone implementation brief

Use this whole file as the reusable prompt. Build a compact, playful GitHub profile experience for Aman Saxena, amansaxna. Let visitors watch a complete story and play it for themselves. Express a developer's imagination through the action and the city. Omit résumé material, projects, badges, statistics and invented biography.

## The two experiences

1. The profile README shows the workday animation and links to both experiences. The arena recording belongs on watch.html. Show an entire successful run from first encounter to dance and supply a still for reduced motion. GitHub README content cannot run game JavaScript or query a visitor's clock or weather.
2. Build a static HTML, CSS and JavaScript game in preview.html. Keep the loft, game and recording reachable from local files. Share the extracted character, weather and city. Use the owner's approved URLs for the public links.

## Story and art

Use the supplied public portrait in assets/github-avatar.jpeg and transparent poses in assets/avatar-sprite-standing.png, assets/avatar-walk-left.png and assets/avatar-walk-right.png. Preserve Aman's glasses, hair, dark suit and silhouette. Composite him separately. Sample the three extracted full-body poses at 72×108 each. Keep the original shoes, jacket, hands and face visible. Articulate the sleeve and hand textures around the shoulders and elbows. Use a bent-knee rising pose, a different descending pose and a shrinking ground shadow. Give him a walking gait, boxing guard, extended punch, sword slash, fallen pose and an arms-up victory dance.

A bug has broken a path of lights through the city. Every win restores more of the route. Frame the action with hanging lanterns, a moonlit indigo and plum skyline, amber windows, distant towers, moving canal reflections and a walkable foreground. Make the encounter legible without sound. Maintain a clear outline and ground contact. Change the landmarks between acts. The abilities are fictional game rewards.

Use original side-view arcade fighting choreography. Give Aman a shifting guard, planted feet, bent knees, a distinct wind-up, contact, follow-through and return to stance. Show mirrored, named life meters above the arena and numeric values in the companion. Each bug should visibly move even before an attack. The small one hops and flaps, the duelist patrols and charges, and the giant hovers until targeted. Move click regions with the fighters. Keep the keyboard focus cue as a short mint line beneath Aman, without a box or floating marker.

## Player controls

Keep movement optional so the game is winnable by clicking Aman alone. A/D and Left/Right walk backward and forward. Provide two holdable touch buttons. Release, lost pointer capture and window blur end movement. A short tap gives a small step. Clamp Aman to the street so both actors remain visible. An attack closes the distance and returns to the chosen position. Keep the click target available for the next attack.

Click or tap Aman for every punch, the duel and every sword strike. E or S strikes. Enter activates the focused avatar or action button. Up or Space during play or the Jump button launches a 0.84-second arc peaking at 39 logical pixels. Keep horizontal movement available in the air. Reject repeat keydown and double jumps. Close to ground level for the moment of a midair hit. The touch target tracks the visible character, and tapping the takeoff position also works during an attack. Accept clicks on the enemy too. In Act 3, click the giant to specify an exact target or activate Aman for a center-targeted swarm. P toggles pause and E or R restarts after death. Pause on page hide and preserve the remaining opening on explicit resume. Never consume game shortcuts while typing a city.

Use semantic buttons, a visible focus ring, large touch targets, concise live status and numeric life alongside the top bar. Focus Restart on death, Aman on retry and Replay on completion. Provide an extended opening option. Honor reduced motion, with stable rain and snow cues, static reward and dance poses and a visible swarm formation. Suppress travel and continuous effects while keeping combat outcomes clear. Display In air on the Jump control while a jump is active, including with reduced motion.

## Three encounters

Measure visible silhouettes from ground to highest occupied pixel in resting poses, excluding transparent padding, weapons, shadows and effects. Preserve the same ground line and camera scale. The chosen logical grid is 480×160 with feet at y=139, a 54-pixel avatar and 36, 54 and 108-pixel enemies. Keep each required ratio within 5% and show the entire giant.

### 1 · Lantern Lane

An expressive bug two-thirds as tall as Aman interrupts the window lights. Start with empty hands and full life. The first avatar click lands punch one. Each fresh activation winds up, steps in, hits and returns. Show a spark and recoil. The playable bug has 12 HP. Allow one hit every 0.48 seconds. Punches spaced at most 1.4 seconds apart build a visible combo. Every third consecutive hit deals two damage instead of one. A clean chain wins in nine punches, isolated strikes take twelve. Restore the street without health loss. Burst confetti, show “Next level” and award an actual pixel sword labeled “Software Engineering Skill”. Show the sword in hand before advancing.

### 2 · The Crossing

A bug Aman's height blocks the suspension bridge. Enter ready with sword, 3 life and 24 enemy HP. Wait for intentional activation to begin. Telegraph WAIT for 0.8 seconds, then STRIKE for 1.3 seconds or 4 seconds with assistance. Allow up to two hits per opening, at least 0.44 seconds apart. Cue AGAIN for a second, rising cut. Chained hits up to six seconds apart get the same every-third-hit bonus and grant one shield on each bonus hit. Shields do not stack. An early input warns and still allows a valid strike. A valid hit animates step, arc, impact and recoil. On expiry without a hit, check for a jump at least 12 logical pixels high. This dodges the charge and preserves the shield. Otherwise spend the shield if present. An unprotected miss costs exactly one life and breaks the combo. Allow 0.4 seconds of recovery before the next telegraph. Nine perfect double openings or eighteen uninterrupted single openings empty the bar. Reaching zero enemy HP ends combat immediately and awards “AI swarm”. Carry remaining life into Act 3.

At zero life stop combat, show a fallen avatar and “Down at Act 2”. Offer a prominent pixel-art Restart Act 2 button with an image, readable text and a keyboard-accessible name. Reset only the duel to ready, including position, life, enemy HP, timing, jumps, combo, shield and action locks. Keep the sword. No previous attacks may fire afterward.

### 3 · Beacon Square

The double-height bug obscures the beacon. Twelve tiny agents orbit Aman. One click sends them toward the chosen point in formation, encircling the giant and converging together. Show individual trails and faces. The attack must read as a swarm throughout. A miss outside the generous target gives “Aim at the bug” and costs nothing. Ignore duplicate launches. On impact remove the bug, restore the beacon and windows, dance with confetti and show “City restored”. Only explicit Replay resets the city, health and powers.

## Sky, date and weather

Use device-local date and time by default. Choose daylight from 06:00 to 17:59 and night otherwise. The calendar date changes windows, star positions and a stylized moon. These are artistic variations. Never infer geography, season or weather. Offer manual sky and weather previews. The authored story uses rain in the first two acts and snow in the third.

Only explicit submission of an editable city may query a no-key public weather service. Label Reykjavík as a demo. Show the resolved place, condition, model timestamp and timezone in the scene panel. A selected snapshot supplies its own date, daylight flag and precipitation. Prevent older responses from overriding new selections. On failure display an honest fallback. Reset returns to local time and story weather. Preserve combat state. Make clear, cloudy, rainy, snowy and stormy states distinct. Show moving layers of diagonal rain and slower, drifting snow.

## Automatic film and verification

The film has authored weather independent of real conditions. Use rain, then flurries, then clearing daylight. Show both top life bars. Use the playable health values, demonstrate one jump dodge and chain sword hits through the duel. Show the AI reward, single coordinated swarm attack, restored lights and dancing. Close and reopen the scene on the original cover. Keep failure and restart playable in the companion.

Design defaults include the named districts, 3 life, attack counts, timing, 5% tolerance, motion options and demo city. The required progression, avatar interaction, relative sizes, sword label, same-stage restart, swarm, movement and complete film take priority.

- Target 960×320, 39.6 seconds at 10 fps, at most 8 MiB. Check decoded frames against the still, duration, loop, dimensions, reward labels, mobile readability and closing seam. Inspect actual images.
- Test both directions, tap and hold, boundaries, every attack input, jump height and landing, dodge and shield priority, repeated and isolated attacks in the full playable rules, early and late timing, one damage per miss, death, restart, pause, duplicate input, precise aim and auto-aim, victory and replay. Check keyboard focus and reduced motion.
- Test clock and calendar changes independently. Mock city day/night override, weather codes, stale responses, offline fallback and clearing. Distinguish live requests from mocks.
- Play through Chrome locally, including a loss and retry. Report changed files, verification evidence and remaining limitations. Keep publication and any automatic asset refresh deferred.
