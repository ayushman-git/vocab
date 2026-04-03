import { useState, type FormEvent, type KeyboardEvent } from 'react'
import type { VocabWord, PartOfSpeech } from '../../types'
import { Button } from '../ui/Button'
import { Tag } from '../ui/Tag'

const POS_OPTIONS: PartOfSpeech[] = [
  'noun', 'verb', 'adjective', 'adverb', 'pronoun',
  'preposition', 'conjunction', 'interjection', 'other',
]

interface WordFormProps {
  initial?: VocabWord
  onSave: (data: Omit<VocabWord, 'id' | 'createdAt' | 'srs' | 'masteryLevel'>) => void
  onCancel: () => void
}

export function WordForm({ initial, onSave, onCancel }: WordFormProps) {
  const [term, setTerm] = useState(initial?.term ?? '')
  const [definition, setDefinition] = useState(initial?.definition ?? '')
  const [example, setExample] = useState(initial?.example ?? '')
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>(initial?.partOfSpeech ?? 'noun')
  const [tags, setTags] = useState<string[]>(initial?.tags ?? [])
  const [tagInput, setTagInput] = useState('')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function addTag(raw: string) {
    const t = raw.toLowerCase().trim()
    if (t && !tags.includes(t)) setTags((prev) => [...prev, t])
    setTagInput('')
  }

  function onTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput) }
    else if (e.key === 'Backspace' && !tagInput && tags.length > 0) setTags((p) => p.slice(0, -1))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!term.trim()) errs.term = 'Required'
    if (!definition.trim()) errs.definition = 'Required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    const finalTags = tagInput.trim() ? [...tags, tagInput.toLowerCase().trim()] : tags
    onSave({
      term: term.trim(),
      definition: definition.trim(),
      example,
      partOfSpeech,
      phonetic: initial?.phonetic,
      tags: finalTags,
      notes,
    })
  }

  return (
    <form className="word-form" onSubmit={onSubmit}>
      <div className="form-group">
        <label className="form-label">Term</label>
        <input
          className={`form-input ${errors.term ? 'form-input-error' : ''}`}
          style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontStyle: 'italic' }}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="word"
          autoFocus
        />
        {errors.term && <span className="form-error">{errors.term}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Definition</label>
        <textarea
          className={`form-input form-textarea ${errors.definition ? 'form-input-error' : ''}`}
          value={definition}
          onChange={(e) => setDefinition(e.target.value)}
          placeholder="meaning of the word"
          rows={3}
        />
        {errors.definition && <span className="form-error">{errors.definition}</span>}
      </div>

      <div className="form-row">
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label">Part of speech</label>
          <select className="form-input form-select" value={partOfSpeech} onChange={(e) => setPartOfSpeech(e.target.value as PartOfSpeech)}>
            {POS_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Example sentence</label>
        <input
          className="form-input"
          style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}
          value={example}
          onChange={(e) => setExample(e.target.value)}
          placeholder="example sentence using this word…"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Tags</label>
        <div className="tag-input-wrap">
          {tags.map((t) => <Tag key={t} label={t} onRemove={() => setTags((p) => p.filter((x) => x !== t))} />)}
          <input
            className="tag-input"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onTagKeyDown}
            onBlur={() => { if (tagInput.trim()) addTag(tagInput) }}
            placeholder={tags.length === 0 ? 'add tags…' : ''}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Personal notes</label>
        <textarea
          className="form-input form-textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="mnemonics, etymology, personal associations…"
          rows={2}
        />
      </div>

      <div className="form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">Save changes</Button>
      </div>
    </form>
  )
}
