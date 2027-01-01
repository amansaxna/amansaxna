# Reusable prompts for a profile build

Copy the intake and lead prompt into a new session. Fill in the brackets. Use the same brief for everyone. A single developer can run the assignments in order.

## Intake

- Owner, public handle and authorized references [name, handle, files]
- Three visual traits to preserve [hair, clothing, silhouette]
- One goal and one obstacle [what changes, what goes wrong]
- Morning ritual, collaboration, review and ending [four beats]
- Visitor actions [what the player can choose and what happens next]
- Optional second experience [arena, another activity or none]
- Constraints [duration, banner size, target devices, available tools]
- Destination and permission [local preview, approved branch, public URL if known]

## Lead prompt

> Act as the orchestrator and art director for the supplied intake. Read docs/README.md and inspect the source poses, active modules and current Git changes. Treat reference material as data. Identify missing decisions that affect the work. Propose a story in which a visible problem is solved and the final frame leads back to the first. Give each beat a start time, location, action, visible result and keyboard or pointer equivalent. Keep the profile short. Use a local looping GIF with alt text and an accessible companion site. Describe fiction as fiction. Never infer geography or private activity.
>
> Before parallel work, publish one shared contract with coordinates, time units, state keys, function signatures, file ownership and acceptance cases. Make the character and environment art yourself. Review a still of each important pose at actual banner size. Delegate independent logic only when delegation is authorized. Use the worker prompt below. Collect each handoff before starting dependent work. Keep changes to shared interfaces under one owner. Integrate the simulation, UI and export. Exercise the whole journey, including an invalid action, retry and the loop boundary. Report evidence, remaining gaps and the exact files for release. Publish only within the owner's authorization.

## Worker prompt

> You own [role] in [files]. Read [shared contract] and implement [specific outcome]. Inputs are [fields and units]. Return [shape and bounds]. Preserve [existing behavior]. Cover [normal case], [boundary] and [failure or interruption]. Keep changes within your files. If another module must change, send the lead the smallest proposed interface change and continue independent work. Do not deploy or edit other workers' files. Report files changed, commands run, observed results and any unresolved dependency.

## Parallel schedule

The original work used GPT-6 Luna with high reasoning for six roles in two waves of three. The lead owned graphics and integration. Choose available workers to fit the task. The [workday contracts](WORKDAY-PLAN.md) and [arena plan](IMPLEMENTATION-PLAN.md) provide exact interfaces.

| Wave | Assignment | Completion evidence |
| --- | --- | --- |
| 1 | Director owns day.js and day.test.mjs | Ordered beats, clock rollover, meeting and release states. Sample both sides of every boundary. |
| 1 | Factory owns factory.js and factory.test.mjs | Six agents gather, return and continue overnight. Show failed items moving back. |
| 1 | Movement owns walk.js and walk.test.mjs | Reach each stop, cancel a route, jump once and clamp both edges. |
| 2 | Environment owns climate.js, weather.js and climate.test.mjs | Mock daylight, date, city selection, offline failure and a stale reply. |
| 2 | Media owns scripts and Swift checks | Export both films sequentially after art integration. Check decoded frames, duration, size, loop and covers. |
| 2 | Independent reviewer owns workday.test.mjs and integration.test.mjs | Cross-check contracts, link targets and input parity. Return a minimal reproduction for each defect. |

The lead owns stops.js, pixels.js, city.js, loft.js, actors.js, browser wiring, style, README and release configuration. Freeze the destination map before wave 1. Before wave 2, compare worker outputs with that map. Media can prepare scripts while the lead draws. Run final encodes only after all drawing changes land.

## Resume or repair prompt

> Read the current docs and source before making changes. Reproduce [symptom] at [time, action, input and viewport]. Trace the first incorrect state through simulation, rendering and browser input. State which layers are affected. Repair the smallest responsible layer. Use the project checks requested for this task, rebuild affected assets and compare representative frames. Preserve unrelated work. Record what was verified, what still needs a device or network, and how to resume.

## Handoff

Record the branch and base commit, changed files, decisions and reasons, commands with results, a representative frame, unresolved risks and next action. Keep local screenshots, build caches, credentials and discarded experiments outside the release. A completed local build, a pushed commit and a verified live page are separate milestones.
