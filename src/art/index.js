import down from './down.webp'
import right from './right.webp'
import up from './up.webp'
import welcome from './welcome.webp'
import trot from './trot.webp'
import bareDown from './bare-down.webp'
import bareRight from './bare-right.webp'
import bareUp from './bare-up.webp'
import bareWelcome from './bare-welcome.webp'
import bareTrot from './bare-trot.webp'
import retroDown from './retro-down.webp'
import retroRight from './retro-right.webp'
import retroUp from './retro-up.webp'
import retroWelcome from './retro-welcome.webp'
import pixelBareDown from './retro-bare-down.webp'
import pixelBareRight from './retro-bare-right.webp'
import pixelBareUp from './retro-bare-up.webp'
import pixelBareWelcome from './retro-bare-welcome.webp'

function poses(down, right, up, welcome, trot) {
  return { down, right, left: right, up, welcome, trot }
}

export const puppy = poses(down, right, up, welcome, trot)
export const classic = poses(retroDown, retroRight, retroUp, retroWelcome)
const bare = poses(bareDown, bareRight, bareUp, bareWelcome, bareTrot)
const pixelBare = poses(pixelBareDown, pixelBareRight, pixelBareUp, pixelBareWelcome)

// All dyed looks share the red base. Removing the scarf reveals the neck fur.
export function corgiArt(pixel, bandana) {
  if (bandana === 'none') return pixel ? pixelBare : bare
  return pixel ? classic : puppy
}

export { default as title } from './title.webp'
export { default as star } from './star.webp'
export { default as house } from './house.webp'
export { default as bone } from './bone.webp'
export { default as crate } from './crate.webp'
export { default as poop } from './poop.webp'
export { default as hedge } from './hedge.webp'
export { default as frame } from './frame.webp'
