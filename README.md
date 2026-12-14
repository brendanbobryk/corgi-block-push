# Corgi Block Push

Help your corgi find a biscuit and get home in as few moves as possible. Push crates out of the way and avoid the poop. Tap the corgi to say hello.

<p align="center">
  <img src="src/art/right.webp" width="88" alt="Corgi">
  &nbsp;&nbsp;
  <img src="src/art/crate.webp" width="70" alt="Crate">
  &nbsp;&nbsp;
  <img src="src/art/bone.webp" width="64" alt="Biscuit">
  &nbsp;&nbsp;
  <img src="src/art/house.webp" width="90" alt="Home">
</p>

## Playing

Choose **Play** or **Continue** on the title screen. Enter also starts play. Choose Level opens the 15 campaign puzzles, Daily Challenge uses your local date, and Tutorials includes three lessons and the playground.

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Move | Swipe one step or tap a clear destination | Arrows or WASD |
| Push one crate | Tap an adjacent crate or swipe toward it | Move into it |
| Start over | Restart | R |
| See the next move | Hint | H |
| Open settings | Gear button | Escape |

The space behind a crate must be clear. A crate cannot cover the biscuit, doghouse or a hazard. A walk to a distant tile avoids hazards and never pushes a crate. A direct move into poop ends the attempt. Moves are final. If the puzzle becomes unsolvable, Hint recommends a restart.

Tap the house to return to the title screen or the level name to switch puzzles. Settings controls music, sound effects, animations and the pixel skin. Sound starts with the first interaction. A reset of all progress requires confirmation.

Finish a campaign puzzle in the minimum number of moves to earn a star. All 15 stars unlock the crown. Solving the daily puzzle on consecutive days builds a streak. Tap the corgi in the doorway after a win to replay the waddle. Turning off Animations keeps the raised-paw pose still.

## Achievements and wardrobe

Open **Achievements** or **Wardrobe** on the title screen or in Settings during a puzzle. Earned achievements appear first, followed by visible goals and then secret achievements. An unlock plays a short chime when sound effects are on.

- **Adoption Day** and **Potty Trained** are the only achievements earned in the three lessons. The playground is free practice.
- Regular levels and daily puzzles count toward wins, treats and mishaps. Replaying a daily puzzle counts only once toward the 7-day and 30-day achievements. These days need not be consecutive.
- In **My Corgi**, choose male or female, puppy or adult, and a tricolor or orange-and-white coat. Switch between illustrated and pixel art at any time. Tap **Bark** to hear the selected voice.
- Try the six emotes for free. Head tilts, tail twitches, ear scratches and stretches rotate during idle time. A yawn leads into a curled-up nap. Move or tap to wake your corgi.
- **Nappies** unlocks after 30 seconds on the title screen or a regular or daily puzzle. A longer, uninterrupted nap earns a secret achievement. Opening a menu, changing tabs or interacting with the game resets the timer. Wardrobe previews never advance achievements.
- In **Outfits**, tap a color or hat to wear it right away. Pick **None** in either row to remove just that accessory. You start with a red bandana and two other colors. Tap a lock for a hint. Switching corgi styles keeps your outfit.

Your corgi, achievement progress and outfit choices stay on this device. Existing saves receive credit for campaign records, tutorial records, known daily wins and a treat already collected on a resumed route. Previous play counts that were never recorded cannot be reconstructed. Resetting progress clears earned achievements and rewards.

## Development

Use Node.js 20.19+ or 22.12+ and npm. Run commands from the repository root.

```sh
npm ci
npm run dev
```

For a phone on the same trusted network, run `npm run dev -- --host`. Run `npm run check` for lint, tests and a production build, then `npm run preview` to try it locally.

Serve `dist/` over HTTPS at the root or a subpath. The production build caches the game for offline play after the first successful online load. Close open game tabs to activate a downloaded update. Supported devices can add the game to the home screen.

### Code map

| Location | Responsibility |
| --- | --- |
| `src/App.jsx` and `src/useGame.js` | Screen composition, input, dialogs, timers, sound and save coordination |
| `src/game/engine.js` | Board transitions, shortest solutions and safe walking paths |
| `src/game/levels.js` and `daily.js` | Authored puzzles and date-seeded challenges |
| `src/game/round.js` and `session.js` | Moves, routes, level changes and results |
| `src/game/progress.js` and `storage.js` | Records, counters, streaks and validated browser saves |
| `src/game/achievements.js` and `wardrobe.js` | Achievement goals, display order, outfit choices and reward eligibility |
| `src/game/emotes.js` and `src/useCorgiIdle.js` | Emote timing, input and visibility resets, uninterrupted idle awards |
| `src/components/` | Title screen, board, gestures, controls, menus and animation |
| `src/audio/` | Web Audio instruments, score and interaction cues |
| `src/art/` | Backyard illustrations, game pieces and classic sprites |
| `vite.config.js` and `sw.js` | Content versioning and offline caching |

### Saves and movement

The browser stores progress on the same device and origin. Keep puzzle IDs stable to preserve best scores. Original campaign levels 1–10 are now levels 4–13. The original tutorials and Level X are under Tutorials.

The session stores the puzzle ID and committed directions. Continue replays these moves to restore the board. Returning home stops queued steps. Choosing a different puzzle starts a new attempt. A win advances to the next puzzle when available. Restart and loss clear the route.

The game applies a move before animating it. In `src/components/useBoardMotion.js`, `STEP_MS` sets stride duration. The corgi and crates catch up on rapid turns. Opening a menu cancels motion. The illustrated corgi uses four poses per direction in `src/art/trot.webp`. Rows face right (mirrored for left), down and up. Align the ground line across frames.

### Corgi sprites

The adult tricolor set lives in `src/art/`. The `orange/`, `pup/` and `pup-orange/` folders follow the same naming scheme. The `lean/` tree mirrors these files for the female build. Keep the head, feet and props on the same grid while shaping the flanks and belly. Both coats have illustrated and pixel walk cycles for the doghouse. The Web Audio bark shifts pitch by age and gender.

Each emote sheet has four columns and three rows. The first two cells hold the standing torso and head at the same scale and offset. `HeadTilt.jsx` layers them with the scarf in the first cell and pivots the face and hat together. Keep the pixel art on its native grid when drawing expressions, including the eyes, ear outlines and muzzle. The other pairs show the tail twitch, scratch, yawn, stretch and sleep. Keep the scarf textures on the same grid, and set the headwear anchors in `Emote.jsx`. The mirror, title screen and board share these layers. Idle time is local to one visible session. Only the 30-second and five-minute milestones are saved.

### Pixel accessories

Use the **Space helmet** in `src/components/SpaceHelmet.jsx` and `src/art/retro-welcome-helmet.svg` as the style reference for new pixel accessories. Match its stepped edges, dark plum outlines, warm shadows and small, bright highlights. Draw the title version at the angle of the head on the 192 × 204 portrait grid. Check the fit against the eyes and ears in each board pose.

Keep accessories within the animated costume so they move with the corgi. Reuse the same artwork in Wardrobe and Settings. Check the title, mirror, thumbnails and walking poses with and without a bandana. Both styles use matching frames for each outfit. Keep the shoulders and edges of the white chest fixed when removing the scarf, with a single smooth coat under the chin.

### Adding puzzles

Give each entry in `campaign` or `practice` a unique ID and a square array of equal-length rows. Include one corgi, one treat and one home. For a tutorial, supply its short label, icon and tip.

| Character | Object |
| --- | --- |
| `.` | Grass |
| `#` | Hedge |
| `C` | Corgi |
| `B` | Pushable crate |
| `T` | Treat |
| `H` | Home |
| `X` | Poop |

The edges block movement. Shipped boards are 5 × 5. Run `npm test` to check that every map has a winning route. Breadth-first search tracks the corgi, occupied crate cells and treat state. Its direction order breaks ties for hints and walking.

## Credits

Created by Brendan “Ringleader” Bobryk. [MIT license](LICENSE) · [Future game additions](FUTURE_GAME_ADDITIONS.md)

The pixel skin uses a dedicated title portrait and three gameplay poses based on the [original sprites](https://github.com/brendanbobryk/corgi-block-push/tree/79df4958673bb5ba961a4eea355e678b78cb10f4/corgi-block-push/src/assets). The pixel and illustrated artwork uses AI-generated images prepared as compressed assets. Audio is synthesized locally. See [font licenses](public/fonts.txt) for Alegreya and DM Sans, and the production build’s `licenses.md` for dependency notices.
