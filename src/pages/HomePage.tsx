import { useState } from 'react'
import { DailyWords } from '../components/words/DailyWords'
import { StudyHub } from '../components/study/StudyHub'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { useStats } from '../hooks/useStats'

export function HomePage() {
  const [showHub, setShowHub] = useState(false)
  const { dueCount, totalWords } = useStats()
  return (
    <div className="page home-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Lexicon</h1>
          {totalWords > 0 && (
            <p className="page-subtitle">{totalWords} words in library</p>
          )}
        </div>
        <Button
          size="lg"
          onClick={() => setShowHub(true)}
          disabled={totalWords === 0}
        >
          {dueCount > 0 ? `Study · ${dueCount} due` : 'Study'}
        </Button>
      </div>

      <DailyWords />

      {showHub && (
        <Modal title="Start a session" onClose={() => setShowHub(false)} width="520px">
          <StudyHub onClose={() => setShowHub(false)} />
        </Modal>
      )}
    </div>
  )
}
