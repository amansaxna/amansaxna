# A day with Aman
The project used GPT-6 Luna high for each worker. See [the orchestrator guide](ORCHESTRATION.md) to reuse these assignments. Work only in the assigned files, no installation, git operations, deployment, browser control or graphics. Plain classic JS globals in IIFEs for browser and Node. Time in seconds. Lead owns every graphic, UI, integration, manual review and release. Run your own tests via node --test. No external dependencies. Each agent reports files and checks.

## Shared stage
480×160 logical with full width walkway in front of furniture. Feet y=139. Action destinations and x positions in order: sleep 34, read 87, coffee 124, board 166, work 210, meeting 263, review 334, fix 375, ship 418, arcade 458. Agents use background floor. Lead provides globalThis.STOPS object mapping these strings to numbers in stops.js. Data exchanged via plain objects.

## Current story and acceptance

The profile GIF and interactive loft share the renderer. The browser additionally supports free exploration. E uses the nearest station. A/D and left/right walk, Up or Space jumps, and P pauses. Settings live below the controls.

| Seconds | Automatic story | Manual path |
| --- | --- | --- |
| 0–10.5 | Wake, coffee, reading and a plan for city lighting | Sleep, Sip coffee, Read and Sketch |
| 10.5–20.2 | Aman, the architect and the tester discuss failure and redundancy | Call team |
| 20.2–27.2 | Agents build six items while Aman reviews progress and takes a break | Start build |
| 27.2–34 | A bug and a vulnerability return two items to the team | Inspect and Repair |
| 34–40.5 | Recheck the fixes before releasing | Inspect again |
| 40.5–56 | Ship, light up the skyline, read and sleep while the factory runs | Ship, Read and Sleep |

dayAt also supplies waking, talk and release. releaseState returns stage, done, issues, vulnerabilities and progress. studio.js enforces manual transitions. Verify that Ship is blocked before the second inspection. Keep moving sprites behind the right-hand release counter and the quilt behind the standing figure.

## Wave 1
1. Director owns day.js and tests/day.test.mjs. Expose globalThis.dayAt(t) pure periodic 56s sample returning {x,action,face,progress,hour,meeting,production,lights}. action is destination key or walk, face 1 right or -1, progress 0..1 current beat, hour fractional 0..24 wraps midnight, meeting 0..1 gathering amount ramp up during meeting then down on departure, production string idle/build/fault/repair/ship, lights 0..1. Start asleep pre-dawn, wake, coffee, read, board, meeting around 16s (at least 5s), work, coffee, read, review fault, fix, work, second review, ship at dusk, read, sleep by 51s. End asleep with running factory, lights and hour matching first frame. Interpolate all travel, no teleportation. Done when numerical tests confirm ordered beats, seam, continuity and progress.
2. Factory owns factory.js and tests/factory.test.mjs. globalThis.factoryAt(t,state) pure function receives dayAt fields, returns {agents,packages,belt}. agents six {x,y,role,busy,face} where role 0..5, busy boolean and face ±1. Stations at x=322,344,366,388,410,432 feet y=117. Each bot 15×17. Meeting room x=230..301 y=65..139, gather 3 per row at y=98 and 126 leaving center at 263 clear for Aman. Interpolate path from state.meeting, stagger, return to stations. Packages array {x,bad} over belt x=311..443 y=83, belt pixel offset. Production stage controls faults, repair, delivery. Keep t periodic 56. Done when tests cover gathering, return, production and seam.
3. Controller owns walk.js and tests/walk.test.mjs. globalThis.Walker class constructor(x=34), fields x,face,jumpHeight,action (walk/idle or destination key),progress 0..1. Methods go(key) walks then performs action until next input, interact() chooses nearest, jump(), update(dt,dir=0) clamps x=18..463, handles held movement, cancels route, animates jump. onArrive(key) optional callback set by lead. No DOM. Done when tests cover all destinations, clamp, cancellation, jump, callback once. Lead wires input.
## Wave 2
4. Environment owns climate.js and tests/climate.test.mjs. Wrap existing Sky in weather.js via globalThis.climate(sky,date,state,mode,weather) returning {day,dateSeed,weather,label,hour}. mode story/local/day/night, weather story or Sky preset. Story uses dayAt hour and timed rain then clear at dusk. Explicit city snapshot wins, no location inference or automatic requests. Test date, hour, modes, precedence and failure.
5. Export owns scripts/day-film.mjs and tests/day-film.swift. Import pixels.js, assets/poses.js, city.js, stops.js, day.js, factory.js, weather.js, climate.js, loft.js. Call globalThis.drawLoft(p,t,state,env) where p=new Pixels(), state=dayAt(t), env=climate(new Sky(),fixedDate,state,'story','story'). Write assets/workday.gif and assets/workday.png via existing scripts/gif.mjs 960×320 56s 10fps <8MiB. Swift check loop dimensions duration sizes and extract key frames .review/day-*.png. Lead runs actual export. Done when scripts ready and syntax checked.
6. QA owns tests/workday.test.mjs. Independently cross-check module contracts, time continuity, factory overnight operation, movement and all destinations. No dependency on unfinished UI. Report issues to lead. Done when deterministic tests run and defects documented.
