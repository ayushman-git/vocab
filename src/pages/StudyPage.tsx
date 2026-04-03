import { useState, useEffect } from 'react'
import { useSession } from '../hooks/useSession'
import { useApp } from '../store/AppContext'
import { FlashcardMode } from '../components/study/FlashcardMode'
import { MultipleChoiceMode } from '../components/study/MultipleChoiceMode'
import { FillBlankMode } from '../components/study/FillBlankMode'
import { SessionSummary } from '../components/study/SessionSummary'
import { Modal } from '../components/ui/Modal'
import { StudyHub } from '../components/study/StudyHub'
import type { SRSQuality, StudySession } from '../types'

export function StudyPage() {
  const { state, dispatch } = useApp()
  const { activeSession, currentWord, isDone, showAnswer, submitAnswer, endSession } = useSession()
  const [completedSession, setCompletedSession] = useState<StudySession | null>(null)
  const [streakUpdated, setStreakUpdated] = useState(false)
  const [showHub, setShowHub] = useState(false)

  useEffect(() => {
    if (isDone && activeSession && !completedSession) {
      const session = activeSession.session
      const prevStreak = state.stats.currentStreak
      endSession()
      // Check if streak was updated (stats updated after endSession dispatch)
      setStreakUpdated(state.stats.currentStreak < prevStreak + 1) // will be re-evaluated
      setCompletedSession(session)
      setStreakUpdated(true) // simplified — show banner after any session
    }
  }, [isDone])

  if (completedSession) {
    return (
      <div className="page study-page study-page-summary">
        <SessionSummary
          session={completedSession}
          onDone={() => {
            setCompletedSession(null)
            dispatch({ type: 'NAVIGATE', view: 'home' })
          }}
          onStudyAgain={() => {
            setCompletedSession(null)
            setShowHub(true)
          }}
          streakUpdated={streakUpdated}
        />
        {showHub && (
          <Modal title="Start a study session" onClose={() => setShowHub(false)} width="520px">
            <StudyHub onClose={() => { setShowHub(false); dispatch({ type: 'NAVIGATE', view: 'study' }) }} />
          </Modal>
        )}
      </div>
    )
  }

  if (!activeSession || !currentWord) {
    return (
      <div className="page study-page">
        <div className="empty-state">No active session. Start one from the Home page.</div>
      </div>
    )
  }

  const { session, queue, currentIndex } = activeSession
  const mode = session.mode
  const progress = { current: currentIndex, total: queue.length }

  function handleRate(q: SRSQuality) {
    submitAnswer(q)
  }

  return (
    <div className="page study-page">
      <div className="study-mode-label">{mode}</div>

      {mode === 'flashcard' && (
        <FlashcardMode
          word={currentWord}
          showAnswer={activeSession.showAnswer}
          onReveal={showAnswer}
          onRate={handleRate}
          progress={progress}
        />
      )}

      {mode === 'multiple-choice' && (
        <MultipleChoiceMode
          word={currentWord}
          onRate={handleRate}
          progress={progress}
        />
      )}

      {mode === 'fill-blank' && (
        <FillBlankMode
          word={currentWord}
          onRate={handleRate}
          progress={progress}
        />
      )}

      <button
        className="quit-btn"
        onClick={() => {
          endSession()
          dispatch({ type: 'NAVIGATE', view: 'home' })
        }}
      >
        Quit session
      </button>
    </div>
  )
}
