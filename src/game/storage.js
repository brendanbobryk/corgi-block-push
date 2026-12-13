import { campaign, levels } from './levels.js'
import { dailyLevel, dayStamp } from './daily.js'

export const defaults = { music: true, effects: true, motion: true, classic: false, crown: true }
const keys = { records: 'bestMoves', options: 'cbp.options', session: 'cbp.run', streak: 'cbp.streak' }

// Private browsing, a full quota or damaged data should never prevent play.
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export function store(key, value) {
  try {
    localStorage.setItem(keys[key], JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadOptions() {
  const saved = read(keys.options)
  const options = { ...defaults, motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches }
  for (const key of Object.keys(options)) {
    if (typeof saved?.[key] === 'boolean') options[key] = saved[key]
  }
  return options
}

export function loadRun() {
  const saved = read(keys.session)
  const level = levels.find(item => item.id === saved?.id)
    ?? (saved?.id === 'daily:' + dayStamp() ? dailyLevel() : null)
  if (!level) return { level: campaign[0], steps: [] }
  return { level, steps: Array.isArray(saved.steps) ? saved.steps : [] }
}

export function loadProgress() {
  const saved = read(keys.records)
  const streak = read(keys.streak)
  const records = {}
  for (const { id } of [...levels, { id: 'daily:' + dayStamp() }]) {
    if (Number.isSafeInteger(saved?.[id]) && saved[id] > 0) records[id] = saved[id]
  }
  const valid = Number.isSafeInteger(streak?.count) && streak.count > 0
    && /^\d{4}-\d\d-\d\d$/.test(streak.day)
  return { records, streak: valid ? streak : null }
}
