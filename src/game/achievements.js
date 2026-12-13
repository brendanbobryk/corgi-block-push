import { campaign, practice } from './levels.js'
import { campaignStats, dailyTarget, idleSeconds } from './progress.js'

const lessons = practice.slice(0, 3)

function badge(id, name, description, count, target = 1, hidden = false) {
  return { id, name, description, hidden, earned: count >= target, current: Math.min(count, target), target }
}

function group(item) {
  return item.earned ? 0 : item.hidden ? 2 : 1
}

// Derive awards from records and counters so a single win can earn several at once.
export function achievements({ records, milestones }) {
  const { wins, treats, yuck, barks, days, longestIdle } = milestones
  const completed = level => records[level.id] > 0
  const { completed: cleared, stars } = campaignStats(records)
  return [
    badge('adoption', 'Adoption Day', 'Finish the first lesson.', Number(completed(lessons[0]))),
    badge('potty', 'Potty Trained', 'Finish all three lessons.', lessons.filter(completed).length, lessons.length),
    badge('home', 'Come Here Boy!', 'Make it home for the first time.', wins),
    badge('yuck', 'Yuckie!', 'Step in poop.', yuck),
    badge('snack', 'Snack Time', 'Collect 10 treats.', treats, 10),
    badge('cuddle', 'Cuddle Time', 'Make it home 10 times.', wins, 10),
    badge('friend', "Man's Best Friend", 'Finish every campaign level.', cleared, campaign.length),
    badge('habit', 'Habitual Hound', 'Solve 7 daily challenges.', days.length, 7),
    badge('dedicated', 'Dedicated Doggo', 'Solve 30 daily challenges.', days.length, dailyTarget),
    badge('nap', 'Nappies', `Stay idle for ${idleSeconds.nap} seconds.`, Number(longestIdle >= idleSeconds.nap)),
    badge('bork', 'Professional Borker', 'Tap the corgi to bark 100 times.', barks, 100, true),
    badge('loaf', 'Certified Loaf', `Stay idle for ${idleSeconds.loaf / 60} minutes straight.`,
      Number(longestIdle >= idleSeconds.loaf), 1, true),
    badge('data', 'Data Dog', 'Earn your first campaign star.', stars, 1, true),
    badge('royal', 'Your Royal Corg', 'Earn every campaign star.', stars, campaign.length, true),
  ].sort((a, b) => group(a) - group(b))
}
