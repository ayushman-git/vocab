import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { StudyMode } from '../../types'
import { useSession } from '../../hooks/useSession'
import { useStats } from '../../hooks/useStats'
import { useVocab } from '../../hooks/useVocab'
import { Button } from '../ui/Button'

const MODES: { value: StudyMode; label: string; desc: string; num: string }[] = [
  { value: 'flashcard',       label: 'Flashcards',       desc: 'Self-rated recall',       num: 'I' },
  { value: 'multiple-choice', label: 'Multiple choice',  desc: 'Four options',            num: 'II' },
  { value: 'fill-blank',      label: 'Fill in the blank', desc: 'Type from memory',       num: 'III' },
]

const SIZES = [10, 20, 50]

export function StudyHub({ onClose }: { onClose: () => void }) {
  const [mode, setMode]   = useState<StudyMode>('flashcard')
  const [size, setSize]   = useState(20)
  const [tag, setTag]     = useState('')
  const [error, setError] = useState('')
  const { startSession }  = useSession()
  const { dueCount }      = useStats()
  const { allTags, words } = useVocab()
  const navigate = useNavigate()

  function canUse(m: StudyMode) {
    return !(m === 'multiple-choice' && words.length < 4)
  }

  function handleStart() {
    setError('')
    const ok = startSession(mode, size, tag || undefined)
    if (!ok) {
      setError('No words due for review right now. Add more words or come back later.')
      return
    }
    onClose()
    navigate('/study')
  }

  return (
    <div className="study-hub">
      <div className="hub-section">
        <div className="section-label">Mode</div>
        <div className="mode-grid">
          {MODES.map((m) => (
            <button
              key={m.value}
              className={`mode-card ${mode === m.value ? 'mode-card-active' : ''} ${!canUse(m.value) ? 'mode-card-disabled' : ''}`}
              onClick={() => canUse(m.value) && setMode(m.value)}
              disabled={!canUse(m.value)}
              title={!canUse(m.value) ? 'Need at least 4 words' : ''}
            >
              <div className="mode-num">{m.num}</div>
              <div className="mode-info">
                <div className="mode-name">{m.label}</div>
                <div className="mode-desc">{m.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="hub-section hub-row">
        <div className="hub-col">
          <div className="section-label">Cards per session</div>
          <div className="size-options">
            {SIZES.map((s) => (
              <button
                key={s}
                className={`size-btn ${size === s ? 'size-btn-active' : ''}`}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
            <button
              className={`size-btn ${size === 9999 ? 'size-btn-active' : ''}`}
              onClick={() => setSize(9999)}
            >
              All
            </button>
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="hub-col">
            <div className="section-label">Tag filter</div>
            <select className="form-input form-select" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">All words</option>
              {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="hub-due-info">
        {dueCount === 0
          ? 'All caught up — no words due'
          : `${dueCount} word${dueCount !== 1 ? 's' : ''} due for review`}
      </div>

      {error && <div className="hub-error">{error}</div>}

      <div className="hub-actions">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" size="lg" onClick={handleStart}>Begin session</Button>
      </div>
    </div>
  )
}
