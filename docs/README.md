# Build your own pixel profile

Start with [the loft](../index.html), [the arena](../preview.html) or [the recorded fight](../watch.html). Open these files from your local checkout in a browser. GitHub's file viewer shows source. The [profile README](../README.md) uses a looping GIF and two links. JavaScript runs on the separate site.

| Goal | Start here |
| --- | --- |
| Replace the character or write a new day | [Avatar and story recipe](CUSTOMIZE.md) |
| Delegate work to a team or a coding assistant | [Prompts and orchestration](ORCHESTRATION.md) |
| Find a module or resume maintenance | [Implementation plan](IMPLEMENTATION-PLAN.md) |
| Understand the factory simulation | [Workday plan](WORKDAY-PLAN.md) |
| Adapt the fighting game | [Arena prompt](GAME-PROMPT.md) |
| Check artwork origins and weather behavior | [Sources](SOURCES.md) |

## Local build

Use Node.js 22 (tested with 22.21.0). There is no package installation or bundler. The checked-in atlas lets Node render both films without Swift. Rebuilding the character from PNGs and inspecting GIFs with ImageIO require macOS and Swift (tested with Apple Swift 6.4.2). Run these from the repository root.

| Command | Result |
| --- | --- |
| `node scripts/build.mjs test` | Runs every Node test, including input handling, mocked weather, animation state and local media links. |
| `node scripts/build.mjs poses` | Replaces assets/poses.js from the three transparent PNGs on macOS. |
| `node scripts/build.mjs films` | Replaces the two GIFs and their PNG covers. Encodes run one at a time to limit memory use. |
| `node scripts/build.mjs check` | Checks both media pairs on macOS and writes sample frames under .review/. |
| `node scripts/build.mjs all` | Runs poses, films, test and check in order. Stops at the first error. |

For a quick iteration run `node scripts/day-film.mjs` for the profile or `node scripts/story.mjs` for the arena. Review the diff before committing generated files. The committed outputs allow a new checkout to open immediately.

## Review a change

1. Drag the story timeline through the stretch, coffee, reading, meeting and overnight shift. Inspect hands, the quilt, captions and the loop seam at desktop and phone widths.
2. Choose Walk with Aman. Try Call team → Start build → Inspect → Repair → Inspect → Ship. Try shipping early. Expect the two findings to reopen work and the final check to unblock delivery. Visit the arcade and return.
3. In the arena, move before summoning the swarm. Check that Aman stays visible on a fractional movement step. Miss three unprotected openings and retry at the bridge. Win with both the keyboard and pointer.
4. Check reduced motion, keyboard focus, the story slider and city text field. Compare night, day, rain and snow. No city request should occur until Load weather. Automated checks use mocks.
5. Inspect the GIFs in a browser. The Swift tools sample decoded frames and check dimensions, duration, infinite looping and the 8 MiB ceiling. They cannot judge readability or gestures.

## Release

The [Pages workflow](../.github/workflows/pages.yml) runs Node tests and copies an explicit list of runtime files. It does not compile the artwork. Commit regenerated assets with their source changes. Add new runtime dependencies to the copy list and trigger paths. Keep docs, test fixtures and source artwork out of the site bundle. A docs-only push leaves the published site alone.

For a fork, update both destinations in the profile README and the URL assertion in [integration.test.mjs](../tests/integration.test.mjs). Use the actual Pages base URL, including any repository prefix. Review the workflow and Pages configuration before pushing to main. Verify both deployed destinations and the rendered profile separately.
