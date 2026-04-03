import { useEffect } from 'react'
import type { VocabWord, SRSQuality } from '../../types'
import { AudioButton } from '../ui/AudioButton'

interface FlashcardModeProps {
  word: VocabWord
  showAnswer: boolean
  onReveal: () => void
  onRate: (q: SRSQuality) => void
  progress: { current: number; total: number }
}

const RATINGS: { label: string; sub: string; q: SRSQuality; cls: string; key: string }[] = [
  { label: 'Forgot',  sub: 'reset',     q: 1, cls: 'rate-forgot', key: '1' },
  { label: 'Hard',    sub: '~2 days',   q: 3, cls: 'rate-hard',   key: '2' },
  { label: 'Good',    sub: 'on track',  q: 4, cls: 'rate-good',   key: '3' },
  { label: 'Easy',    sub: 'boost',     q: 5, cls: 'rate-easy',   key: '4' },
]

export function FlashcardMode({ word, showAnswer, onReveal, onRate, progress }: FlashcardModeProps) {
  const pct = (progress.current / progress.total) * 100

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (!showAnswer) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onReveal()
        }
      } else {
        const idx = ['1', '2', '3', '4'].indexOf(e.key)
        if (idx !== -1) {
          e.preventDefault()
          onRate(RATINGS[idx].q)
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [showAnswer, onReveal, onRate])

  return (
    <div className="study-card">
      <div className="study-track">
        <div className="study-track-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="study-counter">{progress.current + 1} of {progress.total}</div>

      <div
        className={`flashcard ${showAnswer ? 'flashcard-revealed' : ''}`}
        onClick={!showAnswer ? onReveal : undefined}
      >
        <div className="card-pos">{word.partOfSpeech}</div>

        <div className="card-term-row">
          <div className="card-term">{word.term}</div>
          {word.audioUrl && <AudioButton url={word.audioUrl} className="card-audio-btn" />}
        </div>

        {word.phonetic && !showAnswer && (
          <div className="card-phonetic">{word.phonetic}</div>
        )}

        {!showAnswer ? (
          <div className="card-hint">tap or <kbd>space</kbd> to reveal</div>
        ) : (
          <div className="card-back">
            {word.phonetic && (
              <div className="card-phonetic" style={{ color: 'var(--gold)' }}>{word.phonetic}</div>
            )}
            <div className="card-divider" />
            <div className="card-definition">{word.definition}</div>
            {word.example && (
              <div className="card-example">"{word.example}"</div>
            )}
            {word.notes && (
              <div className="card-notes">{word.notes}</div>
            )}
          </div>
        )}
      </div>

      {showAnswer ? (
        <div className="rating-row">
          {RATINGS.map((r) => (
            <button key={r.label} className={`rate-btn ${r.cls}`} onClick={() => onRate(r.q)}>
              <span className="rate-key">{r.key}</span>
              {r.label}
            </button>
          ))}
        </div>
      ) : (
        <button className="reveal-btn" onClick={onReveal}>Reveal answer</button>
      )}
    </div>
  )
}
