import { useState, useRef, type KeyboardEvent } from 'react'
import { lookupWord, getPhonetic, getAudioUrl, mapPOS, type DictEntry, type DictMeaning } from '../../lib/dictionary'
import { useVocab } from '../../hooks/useVocab'
import { Button } from '../ui/Button'
import { AudioButton } from '../ui/AudioButton'

interface WordLookupProps {
  onClose: () => void
}

export function WordLookup({ onClose }: WordLookupProps) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [entries, setEntries] = useState<DictEntry[] | null>(null)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const inputRef = useRef<HTMLInputElement>(null)
  const { words, addWord } = useVocab()

  const existingTerms = new Map(words.map((w) => [`${w.term.toLowerCase()}|${w.partOfSpeech}`, w.id]))

  async function handleSearch() {
    const q = query.trim()
    if (!q) return
    setLoading(true)
    setError('')
    setEntries(null)
    setAdded(new Set())
    const result = await lookupWord(q)
    setLoading(false)
    if (!result.ok) {
      setError(result.message)
    } else {
      setEntries(result.entries)
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') handleSearch()
  }

  function handleAdd(entry: DictEntry, meaning: DictMeaning, defIdx: number) {
    const def = meaning.definitions[defIdx]
    const pos = mapPOS(meaning.partOfSpeech)
    const key = `${entry.word.toLowerCase()}|${pos}|${defIdx}`

    addWord({
      term: entry.word.toLowerCase(),
      definition: def.definition,
      example: def.example ?? '',
      partOfSpeech: pos,
      phonetic: getPhonetic(entry),
      audioUrl: getAudioUrl(entry) || undefined,
      tags: [],
      notes: '',
    })
    setAdded((prev) => new Set([...prev, key]))
  }

  function isAlreadyAdded(entry: DictEntry, meaning: DictMeaning, defIdx: number) {
    const pos = mapPOS(meaning.partOfSpeech)
    const key = `${entry.word.toLowerCase()}|${pos}|${defIdx}`
    if (added.has(key)) return true
    // also check existing library (same term + pos, match first definition approximately)
    return existingTerms.has(`${entry.word.toLowerCase()}|${pos}`)
  }

  // Collect all meanings across all entries (de-duplicate by POS)
  const allMeanings: Array<{ entry: DictEntry; meaning: DictMeaning; defIdx: number }> = []
  if (entries) {
    const seen = new Set<string>()
    for (const entry of entries) {
      for (const meaning of entry.meanings) {
        // Only show first definition per part-of-speech to avoid overwhelming lists
        const pos = mapPOS(meaning.partOfSpeech)
        for (let i = 0; i < Math.min(meaning.definitions.length, 3); i++) {
          const key = `${pos}|${i}`
          if (!seen.has(key)) {
            seen.add(key)
            allMeanings.push({ entry, meaning, defIdx: i })
          }
        }
      }
    }
  }

  const primaryEntry = entries?.[0]
  const phonetic = primaryEntry ? getPhonetic(primaryEntry) : ''
  const audioUrl = primaryEntry ? getAudioUrl(primaryEntry) : ''

  return (
    <div className="lookup-wrap">
      <div className="lookup-search-row">
        <input
          ref={inputRef}
          className="lookup-search-input"
          placeholder="enter a word…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
        />
        <Button onClick={handleSearch} disabled={loading || !query.trim()}>
          {loading ? 'Looking up…' : 'Look up'}
        </Button>
      </div>

      {loading && (
        <div className="lookup-loading">
          <div className="lookup-spinner" />
          Searching dictionary…
        </div>
      )}

      {error && <div className="lookup-error">{error}</div>}

      {primaryEntry && (
        <div className="lookup-word-header">
          <div className="lookup-word-term">{primaryEntry.word}</div>
          <div className="lookup-word-meta">
            {phonetic && <div className="lookup-phonetic">{phonetic}</div>}
            {audioUrl && <AudioButton url={audioUrl} />}
          </div>
        </div>
      )}

      {allMeanings.length > 0 && (
        <div className="lookup-meanings">
          {allMeanings.map(({ entry, meaning, defIdx }) => {
            const def = meaning.definitions[defIdx]
            const alreadyAdded = isAlreadyAdded(entry, meaning, defIdx)
            return (
              <div
                key={`${meaning.partOfSpeech}-${defIdx}`}
                className="lookup-meaning-card"
              >
                <div className="lookup-meaning-body">
                  <div className="lookup-pos-pill">{meaning.partOfSpeech}</div>
                  <div className="lookup-definition">{def.definition}</div>
                  {def.example && (
                    <div className="lookup-example">"{def.example}"</div>
                  )}
                </div>
                {alreadyAdded ? (
                  <span className="lookup-already">Added</span>
                ) : (
                  <button
                    className="lookup-add-btn"
                    onClick={() => handleAdd(entry, meaning, defIdx)}
                  >
                    + Add
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
        <Button variant="ghost" size="sm" onClick={onClose}>Done</Button>
      </div>
    </div>
  )
}
