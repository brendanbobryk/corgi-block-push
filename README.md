# Corgi Block Push

Help a tricolor corgi find a biscuit and get home. Push wooden crates out of the way, avoid the poop, and see how few steps it takes. Tap the corgi to say hello.

<p align="center">
  <img src="corgi-block-push/src/art/right.webp" width="88" alt="Corgi">
  &nbsp;&nbsp;
  <img src="corgi-block-push/src/art/crate.webp" width="70" alt="Crate">
  &nbsp;&nbsp;
  <img src="corgi-block-push/src/art/bone.webp" width="64" alt="Biscuit">
  &nbsp;&nbsp;
  <img src="corgi-block-push/src/art/house.webp" width="90" alt="Home">
</p>

## How to play

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Take one step | Swipe or drag anywhere on the board | Arrows or WASD |
| Walk to a tile | Tap a clear destination | Follow the path one step at a time |
| Push a crate | Tap an adjacent crate or swipe toward it | Move into it |
| Undo a step during play | Undo | Z |
| Start over | Restart | R |
| See the next move | Hint | H |
| Open settings | Gear button | Escape |

You can push one crate at a time. The space behind it must be open. A crate can’t cover the treat, the doghouse or a hazard. Stepping in poop ends the attempt and clears its undo history. Restart the level from the beginning to try again. If you get stuck during play, Hint checks the current position and tells you when to undo a push.

## Challenges

- **Campaign** has 15 puzzles, from Starter to Expert. Each has a star for reaching home in the minimum number of moves. Earn all 15 to unlock the royal crown.
- **Daily challenge** uses your local date. Everyone on the same date gets the same puzzle. Completing it on consecutive days builds a streak.
- **Practice** contains the three original tutorials and the open playground.

Tap the grid icon or level name to open the level picker during play. Settings includes the original pixel corgi, independent music and sound controls, an animation toggle, and a confirmed progress reset. Sound starts with the first interaction.

## Run locally

Use Node.js 20.19+ or 22.12+ and npm.

```sh
git clone https://github.com/brendanbobryk/corgi-block-push.git
cd corgi-block-push/corgi-block-push
npm ci
npm run dev
```

Open the address printed by Vite. To test a phone on the same trusted network, run `npm run dev -- --host` and open the network address.

## Verify and build

```sh
npm test
npm run lint
npm run build
npm run preview
```

Serve the contents of `corgi-block-push/dist/` over HTTPS. Relative asset paths work at the site root and under a subdirectory. After the first successful online load, a service worker caches the production game for offline play. On supported devices, add the game to the home screen for standalone play. Close all open game tabs to activate a downloaded update.

Progress stays in the browser on the same origin. The new levels preserve the original layout IDs for saved bests. Original levels 1–10 are now campaign levels 4–13. The three tutorials and Level X moved to Practice. Changing puzzles starts a new attempt. Reloading restores an active attempt and its undo history. After a loss, reloading starts that level from move zero.

## Development

Read the [project guide](corgi-block-push/README.md) for the map format and module layout. See [future game additions](FUTURE_GAME_ADDITIONS.md) for Brendan’s design ideas.

Created by Brendan “Ringleader” Bobryk. [MIT license](LICENSE).
