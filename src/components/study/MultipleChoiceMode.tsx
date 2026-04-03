import { useState, useEffect } from 'react'
import type { VocabWord, SRSQuality } from '../../types'
import { generateChoices } from '../../lib/quiz'
import { useApp } from '../../store/AppContext'

interface MultipleChoiceProps {
  word: VocabWord
  onRate: (q: SRSQuality) => void
  progress: { current: number; total: number }
}

export function MultipleChoiceMode({ word, onRate, progress }: MultipleChoiceProps) {
  const { state } = useApp()
  const [choices, setChoices] = useState<VocabWord[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [attempted, setAttempted] = useState(false)

  useEffect(() => {
    setChoices(generateChoices(word, state.words))
    setSelected(null)
    setAttempted(false)
  }, [word.id, state.words])

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const idx = ['1', '2', '3', '4'].indexOf(e.key)
      if (idx !== -1 && choices[idx]) {
        e.preventDefault()
        handleSelect(choices[idx].id)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [choices, selected])

  function handleSelect(id: string) {
    if (selected !== null && id !== word.id) return
    setSelected(id)
    if (id === word.id) {
      setTimeout(() => onRate(attempted ? 2 : 4), 700)
    } else {
      setAttempted(true)
    }
  }

  function getChoiceClass(id: string) {
    if (selected === null) return ''
    if (id === word.id) return 'choice-correct'
    if (id === selected && id !== word.id) return 'choice-wrong'
    return ''
  }

  const pct = (progress.current / progress.total) * 100

  return (
    <div className="study-card">
      <div className="study-track">
        <div className="study-track-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="study-counter">{progress.current + 1} of {progress.total}</div>

      <div className="mc-prompt">
        <div className="mc-label">Which word matches this definition?</div>
        <div className="mc-definition">{word.definition}</div>
        {word.example && <div className="mc-example">"{word.example}"</div>}
        <div className="mc-pos">{word.partOfSpeech}</div>
      </div>

      <div className="mc-choices">
        {choices.map((c, i) => (
          <button
            key={c.id}
            className={`mc-choice ${getChoiceClass(c.id)}`}
            onClick={() => handleSelect(c.id)}
            disabled={selected === word.id}
          >
            <span className="choice-key">{i + 1}</span>
            <span className="choice-term">{c.term}</span>
            <span className="choice-pos">{c.partOfSpeech}</span>
          </button>
        ))}
      </div>

      {attempted && selected !== word.id && (
        <div className="mc-retry-hint">not quite — try again</div>
      )}
    </div>
  )
}
