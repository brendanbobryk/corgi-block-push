import { campaign, practice } from './levels.js'
import { streakAfter } from './daily.js'
import { createBoard, solve } from './engine.js'

// Daily achievements stop at 30 distinct puzzles. No growing history is needed.
export const dailyTarget = 30
export const idleSeconds = { nap: 30, loaf: 300 }

export function emptyMilestones() {
  return { wins: 0, treats: 0, barks: 0, yuck: 0, longestIdle: 0, days: [] }
}

// Persist only completed milestones. A new break always starts from zero.
export function idleMilestone(seconds) {
  return Object.values(idleSeconds).includes(seconds) ? seconds : 0
}

export function recordIdle(progress, seconds) {
  const { milestones } = progress
  const longestIdle = idleMilestone(seconds)
  if (longestIdle <= milestones.longestIdle) return progress
  return { ...progress, milestones: { ...milestones, longestIdle } }
}

export function countEvent(progress, key) {
  const { milestones = emptyMilestones() } = progress
  return { ...progress, milestones: { ...milestones, [key]: milestones[key] + 1 } }
}

export function recordWin(progress, level, moves) {
  const { id, difficulty } = level
  const { records, streak } = progress
  const record = Math.min(records[id] ?? Infinity, moves)
  const day = difficulty === 'Daily' ? id.slice(6) : null
  let { milestones = emptyMilestones() } = progress
  if (difficulty !== 'Practice') {
    const { wins, days } = milestones
    const newDay = day && days.length < dailyTarget && !days.includes(day)
    milestones = { ...milestones, wins: wins + 1, days: newDay ? [...days, day] : days }
  }
  return {
    milestones,
    records: { ...records, [id]: record },
    streak: day ? streakAfter(streak, day) : streak,
  }
}

export function nextLevel(level) {
  const list = level.difficulty === 'Practice' ? practice : campaign
  const index = list.indexOf(level)
  return index < 0 ? null : list[index + 1] ?? null
}

// Authored levels persist, but obsolete daily puzzles can be garbage-collected.
const minimums = new WeakMap()
export function minimum(level) {
  if (!minimums.has(level)) minimums.set(level, solve(createBoard(level)).length)
  return minimums.get(level)
}

export function campaignStats(records) {
  const cleared = campaign.filter(level => records[level.id])
  const stars = cleared.filter(level => records[level.id] === minimum(level)).length
  return { completed: cleared.length, stars }
}
