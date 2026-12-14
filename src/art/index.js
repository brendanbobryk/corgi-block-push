// The build resolves hashed URLs, so the browser only draws the selected set.
// Lean sprites contour the ribs and flanks while preserving the face and paws.
const sheets = import.meta.glob('./**/*{down,right,up,trot,welcome,emotes,scarves,waddle}.webp', { eager: true, import: 'default' })

// All dyed looks share the red fabric. Removing it reveals the bare neck.
export function corgiArt({ gender, age, coat, classic, bandana }) {
  const bare = bandana === 'none'
  const build = gender === 'female' ? './lean/' : './'
  const puppy = age === 'puppy'
  const orange = coat === 'orange'
  const folder = puppy ? (orange ? 'pup-orange/' : 'pup/') : (orange ? 'orange/' : '')
  const style = classic ? 'retro-' : ''
  const body = build + folder + style
  const dressed = body + (bare ? 'bare-' : '')
  const right = sheets[dressed + 'right.webp']
  return {
    right, left: right,
    down: sheets[dressed + 'down.webp'],
    up: sheets[dressed + 'up.webp'],
    welcome: sheets[dressed + 'welcome.webp'],
    trot: sheets[dressed + 'trot.webp'],
    emotes: sheets[body + 'emotes.webp'],
    scarves: bare ? undefined : sheets[build + (puppy ? 'pup/' : '') + style + 'scarves.webp'],
    waddle: sheets[build + (orange ? 'orange/' : '') + style + 'waddle.webp'],
  }
}

export const defaultDog = corgiArt({})
export { default as title } from './title.webp'
export { default as star } from './star.webp'
export { default as house } from './house.webp'
export { default as bone } from './bone.webp'
export { default as crate } from './crate.webp'
export { default as poop } from './poop.webp'
export { default as hedge } from './hedge.webp'
export { default as frame } from './frame.webp'
