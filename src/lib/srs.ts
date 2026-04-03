import type { SRSData, SRSQuality, VocabWord, MasteryLevel } from '../types'

const MIN_EASE = 1.3
const DEFAULT_EASE = 2.5

export function newSRSData(): SRSData {
  return {
    interval: 0,
    repetitions: 0,
    easeFactor: DEFAULT_EASE,
    nextReviewDate: Date.now(),
    lastReviewDate: null,
  }
}

export function scheduleReview(current: SRSData, quality: SRSQuality): SRSData {
  const now = Date.now()
  let { interval, repetitions, easeFactor } = current

  // Update ease factor
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  if (easeFactor < MIN_EASE) easeFactor = MIN_EASE

  if (quality >= 3) {
    // Success
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easeFactor)
    }
    repetitions += 1
  } else {
    // Fail — restart
    interval = 1
    repetitions = 0
  }

  return {
    interval,
    repetitions,
    easeFactor,
    nextReviewDate: now + interval * 24 * 60 * 60 * 1000,
    lastReviewDate: now,
  }
}

export function isDue(word: VocabWord): boolean {
  return word.srs.nextReviewDate <= Date.now()
}

export function getDueWords(words: VocabWord[]): VocabWord[] {
  return words
    .filter(isDue)
    .sort((a, b) => a.srs.nextReviewDate - b.srs.nextReviewDate)
}

export function computeMasteryLevel(srs: SRSData): MasteryLevel {
  const { repetitions, interval } = srs
  if (repetitions === 0) return 0
  if (repetitions <= 2) return 1
  if (repetitions <= 4 && interval < 14) return 2
  if (interval < 30) return 3
  return 4
}

export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  0: 'New',
  1: 'Learning',
  2: 'Familiar',
  3: 'Proficient',
  4: 'Mastered',
}
