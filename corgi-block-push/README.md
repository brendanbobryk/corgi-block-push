# Project guide

[Play instructions and setup](../README.md)

## Where to make changes

| Directory | Responsibility |
| --- | --- |
| `src/game/engine.js` | Immutable moves, shortest solutions and safe walking paths |
| `src/game/levels.js` and `daily.js` | Authored puzzles and seeded daily challenges |
| `src/game/round.js` and `session.js` | Input, timed steps, saved routes, level changes and wins |
| `src/game/progress.js` and `storage.js` | Stars, crown, streaks and validated browser saves |
| `src/components/` | Title screen, board, pointer gestures, controls and dialogs |
| `src/audio/` | Web Audio instruments, original score and interaction cues |
| `src/art/` | Optimized artwork and classic pixel sprites |
| `vite.config.js` and `sw.js` | Production caching, versioning and offline launch |

The game runs entirely on the client. React renders the current board. The reducer uses the same move rules for keyboard, swipes and queued steps. Walking to a distant tile avoids hazards and never pushes a crate. Moving onto an adjacent hazard or crate is a deliberate action. Moves are final within an attempt. The game stores directions for replay on reload. Restarting or losing clears the route and any queued steps, so the same puzzle starts from its initial position.

## Title screen and saves

Every launch begins at the title screen. The session loads the saved puzzle behind it and ignores board input until play begins. Selecting the current puzzle resumes it. Selecting a different puzzle or pressing Restart starts a fresh attempt. Both the home button and a fresh launch offer the next puzzle after a win, or the same puzzle at move zero after a loss. The browser stores only the puzzle ID and steps for the current attempt.

## Board animation

The game applies each move before drawing it. `src/components/useBoardMotion.js` plays the corgi and crates along the same path, speeding up pending steps on rapid turns. The `STEP_MS` constant sets the normal stride duration. Opening a menu cancels motion, and disabling animations draws the final positions immediately.

The illustrated corgi uses four poses per direction from `src/art/trot.webp`. The rows are right (mirrored for left), down and up. Leave horizontal room for outstretched paws and align the ears and ground line across frames. The original pixel corgi keeps its own artwork and uses the same movement timing.

## Add a puzzle

Add an entry to `campaign` or `practice` in `src/game/levels.js`. Use a unique stable ID. Records are keyed by ID, so changing one disconnects the corresponding best score.

| Character | Object |
| --- | --- |
| `.` | Grass |
| `#` | Hedge |
| `C` | Corgi |
| `B` | Pushable crate |
| `T` | Treat |
| `H` | Home |
| `X` | Poop |

Use a square array of equal-length strings with one corgi, one treat and one home. The edges block movement. The shipped boards are 5 × 5. Run `npm test` after edits to verify each board still has a winning route. The solver uses breadth-first search over the corgi position, crate positions and treat state. Larger boards with many movable crates can be expensive to search on a phone.

## Assets and credits

Brendan Bobryk created the original game. The classic skin uses the original directional sprites in `src/assets/`. The backyard scenes, lettered title, tricolor corgi, cedar frame and game pieces use AI-generated artwork prepared as compressed game assets. Music and effects are synthesized locally. Alegreya and DM Sans are bundled through Fontsource. See [font licenses](public/fonts.txt) and the production build’s `licenses.md` for dependency notices.
