import type { StudySession } from '../../types'
import { useApp } from '../../store/AppContext'
import { isCorrect } from '../../lib/stats'
import { Button } from '../ui/Button'

interface SessionSummaryProps {
  session: StudySession
  onDone: () => void
  onStudyAgain: () => void
  streakUpdated: boolean
}

export function SessionSummary({ session, onDone, onStudyAgain, streakUpdated }: SessionSummaryProps) {
  const { state } = useApp()
  const reviewed = session.results.length
  const correct  = session.results.filter((r) => isCorrect(r.quality)).length
  const pct      = reviewed === 0 ? 0 : Math.round((correct / reviewed) * 100)

  const failedIds = session.results.filter((r) => !isCorrect(r.quality)).map((r) => r.wordId)
  const uniqueFailedIds = [...new Set(failedIds)]
  const needWork = uniqueFailedIds
    .map((id) => state.words.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => w != null)

  const title =
    pct >= 90 ? 'Excellent work.' :
    pct >= 70 ? 'Well done.' :
    pct >= 50 ? 'Keep going.' :
    'Keep practising.'

  return (
    <div className="study-page-summary page">
      <div className="summary-card">
        <div className="summary-eyebrow">Session complete</div>
        <div className="summary-title">{title}</div>

        {streakUpdated && (
          <div className="streak-banner">🔥 Streak extended</div>
        )}

        <div className="summary-stats">
          <div className="summary-stat">
            <div className="summary-stat-value">{reviewed}</div>
            <div className="summary-stat-label">Reviewed</div>
          </div>
          <div className="summary-stat">
            <div className="summary-stat-value">{correct}</div>
            <div className="summary-stat-label">Correct</div>
          </div>
          <div className="summary-stat">
            <div className="summary-stat-value">{pct}%</div>
            <div className="summary-stat-label">Accuracy</div>
          </div>
        </div>

        {needWork.length > 0 && (
          <>
            <div className="summary-divider" />
            <div className="summary-needwork">
              <div className="summary-needwork-title">Review these again soon</div>
              <div className="needwork-list">
                {needWork.map((w) => (
                  <span key={w!.id} className="needwork-word">{w!.term}</span>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="summary-actions">
          <Button variant="secondary" onClick={onStudyAgain}>Study again</Button>
          <Button variant="primary" onClick={onDone}>Done</Button>
        </div>
      </div>
    </div>
  )
}
