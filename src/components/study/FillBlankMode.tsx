import { useState, useEffect, useRef } from 'react'
import type { VocabWord, SRSQuality } from '../../types'
import { blankTerm, checkFillBlank } from '../../lib/quiz'

interface FillBlankProps {
  word: VocabWord
  onRate: (q: SRSQuality) => void
  progress: { current: number; total: number }
}

export function FillBlankMode({ word, onRate, progress }: FillBlankProps) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<'exact' | 'close' | 'wrong' | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setInput('')
    setResult(null)
    inputRef.current?.focus()
  }, [word.id])

  const blanked = word.example ? blankTerm(word.term, word.example) : null
  const pct = (progress.current / progress.total) * 100

  function handleSubmit() {
    if (!input.trim()) return
    const check = checkFillBlank(input, word.term)
    setResult(check)
    const q: Record<typeof check, SRSQuality> = { exact: 5, close: 3, wrong: 1 }
    setTimeout(() => onRate(q[check]), 900)
  }

  return (
    <div className="study-card">
      <div className="study-track">
        <div className="study-track-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="study-counter">{progress.current + 1} of {progress.total}</div>

      <div className="fb-prompt">
        <div className="fb-label">Type the word that fits</div>
        <div className="fb-definition">{word.definition}</div>
        {blanked && <div className="fb-example">"{blanked}"</div>}
        <div className="fb-pos">{word.partOfSpeech}</div>
      </div>

      <div className="fb-input-wrap">
        <input
          ref={inputRef}
          className={`form-input fb-input ${result ? `fb-${result}` : ''}`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="type the word…"
          disabled={result !== null}
        />
        {!result && (
          <button className="fb-submit" onClick={handleSubmit}>Check</button>
        )}
      </div>

      {result && (
        <div className={`fb-feedback fb-feedback-${result}`}>
          {result === 'exact' && '✓ Correct'}
          {result === 'close' && `Close — the answer is "${word.term}"`}
          {result === 'wrong' && `The answer is "${word.term}"`}
        </div>
      )}
    </div>
  )
}
