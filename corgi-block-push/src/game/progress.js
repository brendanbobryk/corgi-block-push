import { campaign, practice } from './levels.js'
import { streakAfter } from './daily.js'
import { createBoard, solve } from './engine.js'

export function recordWin({ records, streak }, level, moves) {
  const { id, difficulty } = level
  const record = Math.min(records[id] ?? Infinity, moves)
  return {
    records: { ...records, [id]: record },
    streak: difficulty === 'Daily' ? streakAfter(streak, id.slice(6)) : streak,
  }
}

export function nextLevel(level) {
  const list = level.difficulty === 'Practice' ? practice : campaign
  const index = list.indexOf(level)
  return index < 0 ? null : list[index + 1] ?? null
}

const minimums = new Map()
export function minimum(level) {
  if (!minimums.has(level.id)) minimums.set(level.id, solve(createBoard(level)).length)
  return minimums.get(level.id)
}

export function hasCrown(records) {
  return campaign.every(level => records[level.id] && records[level.id] === minimum(level))
}
