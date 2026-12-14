export const genders = [
  { id: 'male', name: 'Male' },
  { id: 'female', name: 'Female' },
]

export const ages = [
  { id: 'adult', name: 'Adult' },
  { id: 'puppy', name: 'Puppy' },
]

export const coats = [
  { id: 'tricolor', name: 'Tricolor' },
  { id: 'orange', name: 'Orange & white' },
]

export const bandanas = [
  { id: 'none', name: 'None' },
  { id: 'red', name: 'Red', color: '#df3924' },
  { id: 'blue', name: 'Blue', color: '#2d70e8' },
  { id: 'teal', name: 'Teal', color: '#19aaa4' },
  { id: 'pink', name: 'Pink', color: '#ef4892', badge: 'home' },
  { id: 'violet', name: 'Violet', color: '#8f48dc', badge: 'snack' },
]

export const hats = [
  { id: 'none', name: 'None' },
  { id: 'helmet', name: 'Space helmet', badge: 'data' },
  { id: 'crown', name: 'Crown', badge: 'royal' },
]

export function available(item, badges) {
  return !item.badge || badges.some(badge => badge.id === item.badge && badge.earned)
}

// A preference alone never equips a reward, including after a progress reset.
export function outfit(options, badges) {
  function resolve(items, id, fallback) {
    const match = items.find(item => item.id === id && available(item, badges))
    return match?.id ?? fallback
  }
  return { bandana: resolve(bandanas, options.bandana, 'red'), hat: resolve(hats, options.hat, 'none') }
}
