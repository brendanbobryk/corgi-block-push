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

## Start playing

Each launch opens the backyard title screen. Choose **Play** for the first puzzle or **Continue** to return to your saved position. Pressing Enter from the title screen also starts play. You can jump straight to **Choose level**, **Tutorials**, the **Daily challenge** or the settings gear.

Tap the house in the upper left during play to return to the title screen. This stops any queued walk and saves the last step you took. Switching apps briefly keeps you on the same screen.

## How to play

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Take one step | Swipe or drag anywhere on the board | Arrows or WASD |
| Walk to a tile | Tap a clear destination | Follow the path one step at a time |
| Push a crate | Tap an adjacent crate or swipe toward it | Move into it |
| Start over | Restart | R |
| See the next move | Hint | H |
| Open settings | Gear button | Escape |

You can push one crate at a time. The space behind it must be open. A crate can’t cover the treat, the doghouse or a hazard. Every move counts. If you make a mistake, use Restart to try the level again from the beginning. Hint checks whether a solution is still possible and recommends restarting if the path is blocked. Stepping in poop ends the attempt.

## Challenges

- **Campaign** has 15 puzzles, from Starter to Expert. Each has a star for reaching home in the minimum number of moves. Earn all 15 to unlock the royal crown.
- **Daily challenge** uses your local date. Everyone on the same date gets the same puzzle. Completing it on consecutive days builds a streak.
- **Tutorials** contains the three original tutorials and the open playground.

Tap the level name to open the level picker during play. Settings includes the original pixel corgi, independent music and sound controls, an animation toggle, and a confirmed progress reset. Sound starts with the first interaction.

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

Progress stays in the browser on the same origin. The new levels preserve the original layout IDs for saved bests. Original levels 1–10 are now campaign levels 4–13. The three tutorials and Level X moved to Tutorials. Changing puzzles starts a new attempt. Continue restores the current position and move count. After a loss, the next attempt starts at move zero.

## Development

Read the [project guide](corgi-block-push/README.md) for the map format and module layout. See [future game additions](FUTURE_GAME_ADDITIONS.md) for Brendan’s design ideas.

Created by Brendan “Ringleader” Bobryk. [MIT license](LICENSE).
