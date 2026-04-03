import { useState, useEffect } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'
import { FlashcardMode } from '../components/study/FlashcardMode'
import { MultipleChoiceMode } from '../components/study/MultipleChoiceMode'
import { FillBlankMode } from '../components/study/FillBlankMode'
import { SessionSummary } from '../components/study/SessionSummary'
import { Modal } from '../components/ui/Modal'
import { StudyHub } from '../components/study/StudyHub'
import type { StudySession } from '../types'

export function StudyPage() {
  const navigate = useNavigate()
  const { activeSession, currentWord, isDone, showAnswer, submitAnswer, endSession } = useSession()
  const [completedSession, setCompletedSession] = useState<StudySession | null>(null)
  const [showHub, setShowHub] = useState(false)

  useEffect(() => {
    if (isDone && activeSession && !completedSession) {
      const session = activeSession.session
      endSession()
      setCompletedSession(session)
    }
  }, [isDone])

  // No active session and no completed session — nothing to show here
  if (!activeSession && !completedSession) {
    return <Navigate to="/" replace />
  }

  if (completedSession) {
    return (
      <div className="page study-page study-page-summary">
        <SessionSummary
          session={completedSession}
          onDone={() => {
            setCompletedSession(null)
            navigate('/')
          }}
          onStudyAgain={() => {
            setCompletedSession(null)
            setShowHub(true)
          }}
          streakUpdated={true}
        />
        {showHub && (
          <Modal title="Start a study session" onClose={() => setShowHub(false)} width="520px">
            <StudyHub onClose={() => setShowHub(false)} />
          </Modal>
        )}
      </div>
    )
  }

  if (!activeSession || !currentWord) return null

  const { session, queue, currentIndex } = activeSession
  const mode = session.mode
  const progress = { current: currentIndex, total: queue.length }

  return (
    <div className="page study-page">
      <div className="study-mode-label">{mode}</div>

      {mode === 'flashcard' && (
        <FlashcardMode
          word={currentWord}
          showAnswer={activeSession.showAnswer}
          onReveal={showAnswer}
          onRate={submitAnswer}
          progress={progress}
        />
      )}
      {mode === 'multiple-choice' && (
        <MultipleChoiceMode
          word={currentWord}
          onRate={submitAnswer}
          progress={progress}
        />
      )}
      {mode === 'fill-blank' && (
        <FillBlankMode
          word={currentWord}
          onRate={submitAnswer}
          progress={progress}
        />
      )}

      <button
        className="quit-btn"
        onClick={() => { endSession(); navigate('/') }}
      >
        Quit session
      </button>
    </div>
  )
}
