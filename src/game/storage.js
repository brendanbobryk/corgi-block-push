import { ages, bandanas, coats, genders, hats } from './wardrobe.js'
import { campaign, levels } from './levels.js'
import { dailyLevel, dayStamp } from './daily.js'
import { dailyTarget, emptyMilestones, idleMilestone } from './progress.js'

export const defaults = {
  music: true, effects: true, motion: true, classic: false,
  gender: 'male', age: 'adult', coat: 'tricolor', hat: 'crown', bandana: 'red',
}
const choices = { gender: genders, age: ages, coat: coats, bandana: bandanas, hat: hats }
const keys = {
  records: 'bestMoves', options: 'cbp.options', session: 'cbp.run',
  streak: 'cbp.streak', milestones: 'cbp.milestones',
}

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
    if (typeof options[key] === 'boolean' && typeof saved?.[key] === 'boolean') options[key] = saved[key]
  }
  if (saved?.crown === false) options.hat = 'none'
  for (const [key, items] of Object.entries(choices)) {
    if (items.some(item => item.id === saved?.[key])) options[key] = saved[key]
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

function positive(value) {
  return Number.isSafeInteger(value) && value > 0
}

function validDay(day) {
  return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day)
    && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day)
}

function loadMilestones(records, streak, carryingTreat) {
  const saved = read(keys.milestones)
  const result = emptyMilestones()
  result.longestIdle = idleMilestone(saved?.longestIdle)
  for (const key of ['wins', 'treats', 'barks', 'yuck']) {
    if (positive(saved?.[key])) result[key] = saved[key]
  }

  // Legacy saves can prove distinct daily wins from a streak and any daily bests.
  // Merge by date so a new best or a reload never advances a daily award twice.
  const days = new Set(Array.isArray(saved?.days) ? saved.days.filter(validDay) : [])
  for (const id of Object.keys(records ?? {})) {
    if (id.startsWith('daily:') && validDay(id.slice(6)) && positive(records[id])) days.add(id.slice(6))
  }
  if (streak) {
    const end = Date.parse(streak.day)
    for (let i = 0; i < Math.min(streak.count, dailyTarget); i++) {
      days.add(new Date(end - i * 86_400_000).toISOString().slice(0, 10))
    }
  }
  result.days = [...days].slice(0, dailyTarget)
  const completed = campaign.filter(({ id }) => positive(records?.[id])).length
  result.wins = Math.max(result.wins, completed + result.days.length)
  result.treats = Math.max(result.treats, result.wins + Number(carryingTreat))
  return result
}

export function loadProgress(carryingTreat = false) {
  const saved = read(keys.records)
  const previous = read(keys.streak)
  const records = {}
  for (const { id } of [...levels, { id: 'daily:' + dayStamp() }]) {
    if (positive(saved?.[id])) records[id] = saved[id]
  }
  const streak = positive(previous?.count) && validDay(previous.day)
    ? { count: previous.count, day: previous.day } : null
  return { records, streak, milestones: loadMilestones(saved, streak, carryingTreat) }
}
