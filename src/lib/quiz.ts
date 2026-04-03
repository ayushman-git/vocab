import type { VocabWord } from '../types'

export function generateChoices(
  target: VocabWord,
  allWords: VocabWord[],
  count = 4
): VocabWord[] {
  const pool = allWords.filter((w) => w.id !== target.id)

  // Prefer same part of speech
  const samePOS = pool.filter((w) => w.partOfSpeech === target.partOfSpeech)
  const rest = pool.filter((w) => w.partOfSpeech !== target.partOfSpeech)

  const distractors: VocabWord[] = []
  const needed = count - 1

  // Fill from samePOS first, then rest
  const candidates = [...shuffle(samePOS), ...shuffle(rest)]
  for (const w of candidates) {
    if (distractors.length >= needed) break
    distractors.push(w)
  }

  return shuffle([target, ...distractors])
}

export function blankTerm(term: string, example: string): string {
  if (!example) return ''
  const regex = new RegExp(escapeRegExp(term), 'gi')
  const blank = '_'.repeat(Math.min(term.length, 8))
  return example.replace(regex, blank)
}

export function checkFillBlank(input: string, term: string): 'exact' | 'close' | 'wrong' {
  const normalize = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9\s'-]/g, '')
  const a = normalize(input)
  const b = normalize(term)
  if (a === b) return 'exact'
  if (levenshtein(a, b) <= 2) return 'close'
  return 'wrong'
}

function levenshtein(a: string, b: string): number {
  if (a.length > 20 || b.length > 20) return a === b ? 0 : 99
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
      }
    }
  }
  return dp[a.length][b.length]
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function buildSessionQueue(
  dueWords: VocabWord[],
  allWords: VocabWord[],
  sessionSize: number
): string[] {
  const newWords = allWords.filter((w) => w.srs.repetitions === 0)
  const reviews = dueWords.filter((w) => w.srs.repetitions > 0)

  // Interleave: every 5th slot is a new word
  const queue: string[] = []
  let ri = 0
  let ni = 0
  let slot = 0

  while (queue.length < sessionSize) {
    const isNewSlot = slot % 5 === 4
    if (isNewSlot && ni < newWords.length) {
      queue.push(newWords[ni++].id)
    } else if (ri < reviews.length) {
      queue.push(reviews[ri++].id)
    } else if (ni < newWords.length) {
      queue.push(newWords[ni++].id)
    } else {
      break
    }
    slot++
  }

  return queue
}
