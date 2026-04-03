import { useApp } from '../store/AppContext'
import { getDueWords } from '../lib/srs'
import type { MasteryLevel } from '../types'

export function useStats() {
  const { state } = useApp()
  const { words, stats } = state

  const dueCount = getDueWords(words).length

  const masteryBreakdown: Record<MasteryLevel, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }
  for (const w of words) masteryBreakdown[w.masteryLevel]++

  const masteredPercent =
    words.length === 0 ? 0 : Math.round((masteryBreakdown[4] / words.length) * 100)

  return {
    stats,
    dueCount,
    masteryBreakdown,
    masteredPercent,
    totalWords: words.length,
  }
}
