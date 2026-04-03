import { useState } from 'react'
import { useVocab } from '../../hooks/useVocab'
import { useApp } from '../../store/AppContext'
import type { VocabWord, PartOfSpeech, MasteryLevel } from '../../types'
import { MASTERY_LABELS } from '../../lib/srs'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { WordForm } from './WordForm'

const POS_OPTIONS: { value: PartOfSpeech | 'all'; label: string }[] = [
  { value: 'all',          label: 'All' },
  { value: 'noun',         label: 'Noun' },
  { value: 'verb',         label: 'Verb' },
  { value: 'adjective',    label: 'Adj' },
  { value: 'adverb',       label: 'Adv' },
  { value: 'other',        label: 'Other' },
]

const MASTERY_OPTIONS: { value: MasteryLevel | 'all'; label: string }[] = [
  { value: 'all', label: 'All levels' },
  { value: 0,     label: MASTERY_LABELS[0] },
  { value: 1,     label: MASTERY_LABELS[1] },
  { value: 2,     label: MASTERY_LABELS[2] },
  { value: 3,     label: MASTERY_LABELS[3] },
  { value: 4,     label: MASTERY_LABELS[4] },
]

const MASTERY_COLORS: Record<MasteryLevel, string> = {
  0: 'var(--text-3)',
  1: 'var(--red)',
  2: 'var(--orange)',
  3: 'var(--accent)',
  4: 'var(--green)',
}

export function WordList() {
  const { dispatch } = useApp()
  const { words, filteredWords, filters, updateWord, deleteWord } = useVocab()
  const [editingWord, setEditingWord] = useState<VocabWord | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  function handleUpdateWord(data: Omit<VocabWord, 'id' | 'createdAt' | 'srs' | 'masteryLevel'>) {
    if (!editingWord) return
    updateWord({ ...editingWord, ...data })
    setEditingWord(null)
  }

  const hasFilters = filters.search || filters.partOfSpeech !== 'all' || filters.masteryLevel !== 'all'

  function clearAll() {
    dispatch({ type: 'SET_FILTER', filters: { search: '', partOfSpeech: 'all', masteryLevel: 'all', tags: [] } })
  }

  return (
    <div className="lib-wrap">
      {/* Search */}
      <div className="lib-search-row">
        <input
          className="lib-search"
          placeholder="Search words or definitions…"
          value={filters.search}
          onChange={(e) => dispatch({ type: 'SET_FILTER', filters: { search: e.target.value } })}
        />
      </div>

      {/* Filter bar */}
      <div className="lib-filter-bar">
        <div className="lib-filter-group">
          {POS_OPTIONS.map((o) => (
            <button
              key={o.value}
              className={`lib-filter-pill ${filters.partOfSpeech === o.value ? 'lib-filter-pill-active' : ''}`}
              onClick={() => dispatch({ type: 'SET_FILTER', filters: { partOfSpeech: o.value as PartOfSpeech | 'all' } })}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="lib-filter-sep" />
        <div className="lib-filter-group">
          {MASTERY_OPTIONS.map((o) => (
            <button
              key={String(o.value)}
              className={`lib-filter-pill ${filters.masteryLevel === o.value ? 'lib-filter-pill-active' : ''}`}
              onClick={() => dispatch({ type: 'SET_FILTER', filters: { masteryLevel: o.value as MasteryLevel | 'all' } })}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="lib-filter-right">
          {hasFilters && (
            <button className="lib-clear-btn" onClick={clearAll}>Clear</button>
          )}
          <span className="lib-word-count">
            {filteredWords.length !== words.length
              ? `${filteredWords.length} of ${words.length}`
              : `${words.length}`}
            {' '}word{words.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* List */}
      {filteredWords.length === 0 ? (
        <div className="lib-empty">
          {words.length === 0
            ? <><em>lexicon</em><span>Look up a word above to begin.</span></>
            : <span>No words match your filters.</span>
          }
        </div>
      ) : (
        <div className="lib-list">
          {filteredWords.map((word) => (
            <div key={word.id} className="lib-row">
              <span
                className="lib-mastery-dot"
                style={{ background: MASTERY_COLORS[word.masteryLevel] }}
                title={MASTERY_LABELS[word.masteryLevel]}
              />
              <span className="lib-term">{word.term}</span>
              <span className="lib-def" title={word.definition}>{word.definition}</span>
              <span className="lib-pos">{word.partOfSpeech}</span>
              <span className="lib-actions">
                <button className="lib-action-btn" onClick={() => setEditingWord(word)} title="Edit">✎</button>
                <button className="lib-action-btn lib-action-danger" onClick={() => setConfirmDelete(word.id)} title="Delete">✕</button>
              </span>
            </div>
          ))}
        </div>
      )}

      {editingWord && (
        <Modal title="Edit word" onClose={() => setEditingWord(null)}>
          <WordForm
            initial={editingWord}
            onSave={handleUpdateWord}
            onCancel={() => setEditingWord(null)}
          />
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Remove word?" onClose={() => setConfirmDelete(null)} width="380px">
          <p style={{ color: 'var(--text-2)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            This will permanently remove the word and all its review history.
          </p>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { deleteWord(confirmDelete); setConfirmDelete(null) }}>
              Remove
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
