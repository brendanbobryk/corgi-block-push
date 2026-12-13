// Vite resolves these to hashed URLs. Only the selected sprites load into memory.
const sheets = import.meta.glob('./**/*{down,right,up,trot,welcome,emotes,waddle}.webp', { eager: true, import: 'default' })

function poses(folder, style, scarf) {
  const body = './' + folder + style
  const dressed = body + scarf
  const right = sheets[dressed + 'right.webp']
  return {
    right, left: right,
    down: sheets[dressed + 'down.webp'],
    up: sheets[dressed + 'up.webp'],
    welcome: sheets[dressed + 'welcome.webp'],
    trot: sheets[dressed + 'trot.webp'],
    emotes: sheets[body + 'emotes.webp'],
    waddle: sheets['./' + (folder.includes('orange') ? 'orange/' : '') + style + 'waddle.webp'],
  }
}

function style(folder, pixel) {
  return { dressed: poses(folder, pixel, ''), bare: poses(folder, pixel, 'bare-') }
}

function coat(folder) {
  return { art: style(folder, ''), pixel: style(folder, 'retro-') }
}

const looks = {
  adult: { tricolor: coat(''), orange: coat('orange/') },
  puppy: { tricolor: coat('pup/'), orange: coat('pup-orange/') },
}

// All dyed looks share the red base. Removing the scarf reveals the neck fur.
export function corgiArt({ age, coat, classic, bandana }) {
  const variants = looks[age][coat][classic ? 'pixel' : 'art']
  return bandana === 'none' ? variants.bare : variants.dressed
}

export const defaultDog = looks.adult.tricolor.art.dressed
export { default as title } from './title.webp'
export { default as star } from './star.webp'
export { default as house } from './house.webp'
export { default as bone } from './bone.webp'
export { default as crate } from './crate.webp'
export { default as poop } from './poop.webp'
export { default as hedge } from './hedge.webp'
export { default as frame } from './frame.webp'
