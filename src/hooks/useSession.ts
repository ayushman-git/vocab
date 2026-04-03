import { useApp } from '../store/AppContext'
import type { StudyMode, SRSQuality } from '../types'
import { getDueWords, scheduleReview, computeMasteryLevel } from '../lib/srs'
import { buildSessionQueue } from '../lib/quiz'
import { updateStreak, addSessionSummary, isCorrect } from '../lib/stats'

export function useSession() {
  const { state, dispatch } = useApp()
  const { activeSession, words, stats } = state

  function startSession(mode: StudyMode, size: number, sourceTag?: string) {
    let pool = words
    if (sourceTag) pool = words.filter((w) => w.tags.includes(sourceTag))
    const due = getDueWords(pool)
    const queue = buildSessionQueue(due, pool, size)
    if (queue.length === 0) return false

    dispatch({
      type: 'START_SESSION',
      session: {
        id: crypto.randomUUID(),
        startedAt: Date.now(),
        endedAt: null,
        mode,
        wordIds: queue,
        results: [],
      },
      queue,
    })
    return true
  }

  function showAnswer() {
    dispatch({ type: 'SHOW_ANSWER' })
  }

  function submitAnswer(quality: SRSQuality) {
    if (!activeSession) return
    const { queue, currentIndex } = activeSession
    const wordId = queue[currentIndex]
    const word = words.find((w) => w.id === wordId)
    if (!word) return

    const newSRS = scheduleReview(word.srs, quality)
    const updatedWord = {
      ...word,
      srs: newSRS,
      masteryLevel: computeMasteryLevel(newSRS),
    }
    dispatch({ type: 'SUBMIT_ANSWER', quality, updatedWord })
  }

  function endSession() {
    if (!activeSession) return
    const { session } = activeSession
    const reviewed = session.results.length
    const correct = session.results.filter((r) => isCorrect(r.quality)).length
    const summary = {
      id: session.id,
      date: new Date().toLocaleDateString('en-CA'),
      mode: session.mode,
      reviewed,
      correct,
    }
    const streakUpdated = updateStreak(stats)
    const updatedStats = addSessionSummary(streakUpdated, summary)
    dispatch({ type: 'END_SESSION', summary, updatedStats })
  }

  const currentWord = activeSession
    ? words.find((w) => w.id === activeSession.queue[activeSession.currentIndex])
    : null

  const isDone = activeSession
    ? activeSession.currentIndex >= activeSession.queue.length
    : false

  return { activeSession, currentWord, isDone, startSession, showAnswer, submitAnswer, endSession }
}
