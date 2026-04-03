import { useState, useEffect } from 'react'
import { getDailyWords, getShuffledWords, todayISO } from '../../lib/wordlist'
import { lookupWord, getPhonetic, getAudioUrl, mapPOS } from '../../lib/dictionary'
import { useVocab } from '../../hooks/useVocab'
import { AudioButton } from '../ui/AudioButton'

interface DailyWordData {
  term: string
  phonetic: string
  audioUrl: string
  partOfSpeech: string
  definition: string
  example: string
}

interface DailyCache {
  date: string
  count: number
  shuffleVersion: number
  words: DailyWordData[]
}

const CACHE_KEY = 'lexicon_daily_cache'
const COUNT_KEY = 'lexicon_words_per_day'
const SHUFFLE_KEY = 'lexicon_shuffle'

function loadPersistedCount(): number {
  const raw = localStorage.getItem(COUNT_KEY)
  const n = raw ? parseInt(raw, 10) : NaN
  return isNaN(n) ? 5 : Math.max(1, Math.min(20, n))
}

function loadShuffleVersion(today: string): number {
  try {
    const raw = localStorage.getItem(SHUFFLE_KEY)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    return parsed.date === today ? (parsed.version ?? 0) : 0
  } catch {
    return 0
  }
}

function saveShuffleVersion(today: string, version: number): void {
  localStorage.setItem(SHUFFLE_KEY, JSON.stringify({ date: today, version }))
}

function loadCache(count: number, shuffleVersion: number): DailyCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed: DailyCache = JSON.parse(raw)
    if (
      parsed.date === todayISO() &&
      parsed.count === count &&
      parsed.shuffleVersion === shuffleVersion
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

function saveCache(data: DailyWordData[], count: number, shuffleVersion: number): void {
  const cache: DailyCache = { date: todayISO(), count, shuffleVersion, words: data }
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
}

async function fetchWordData(term: string): Promise<DailyWordData | null> {
  const result = await lookupWord(term)
  if (!result.ok || result.entries.length === 0) return null
  const entry = result.entries[0]
  const meaning = entry.meanings[0]
  if (!meaning || meaning.definitions.length === 0) return null
  const def = meaning.definitions[0]
  return {
    term: entry.word,
    phonetic: getPhonetic(entry),
    audioUrl: getAudioUrl(entry),
    partOfSpeech: meaning.partOfSpeech,
    definition: def.definition,
    example: def.example ?? '',
  }
}

export function DailyWords() {
  const today = todayISO()
  const [count, setCount] = useState(() => loadPersistedCount())
  const [shuffleVersion, setShuffleVersion] = useState(() => loadShuffleVersion(today))
  const [words, setWords] = useState<DailyWordData[]>([])
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const { words: libraryWords, addWord } = useVocab()

  const inLibrary = new Set(libraryWords.map((w) => w.term.toLowerCase()))

  useEffect(() => {
    const cached = loadCache(count, shuffleVersion)
    if (cached) {
      setWords(cached.words)
      setLoading(false)
      return
    }

    setLoading(true)
    const terms = shuffleVersion === 0
      ? getDailyWords(count)
      : getShuffledWords(count, shuffleVersion)

    let cancelled = false

    async function fetchAll() {
      const results = await Promise.all(terms.map(fetchWordData))
      if (cancelled) return
      const valid = results.filter((r): r is DailyWordData => r !== null)
      setWords(valid)
      setLoading(false)
      saveCache(valid, count, shuffleVersion)
    }

    fetchAll()
    return () => { cancelled = true }
  }, [count, shuffleVersion])

  function handleAdd(w: DailyWordData) {
    addWord({
      term: w.term.toLowerCase(),
      definition: w.definition,
      example: w.example,
      partOfSpeech: mapPOS(w.partOfSpeech),
      phonetic: w.phonetic,
      audioUrl: w.audioUrl || undefined,
      tags: ['daily'],
      notes: '',
    })
    setAdded((prev) => new Set([...prev, w.term.toLowerCase()]))
  }

  function handleAddAll() {
    for (const w of words) {
      const key = w.term.toLowerCase()
      if (!inLibrary.has(key) && !added.has(key)) handleAdd(w)
    }
  }

  function handleShuffle() {
    const next = shuffleVersion + 1
    setShuffleVersion(next)
    saveShuffleVersion(today, next)
  }

  function changeCount(delta: number) {
    const next = Math.max(1, Math.min(20, count + delta))
    setCount(next)
    localStorage.setItem(COUNT_KEY, String(next))
  }

  const allAdded = words.every(
    (w) => inLibrary.has(w.term.toLowerCase()) || added.has(w.term.toLowerCase())
  )

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <section className="daily-section">
      <div className="daily-header">
        <div className="daily-header-left">
          <div className="daily-eyebrow">Daily vocabulary</div>
          <div className="daily-date">{dateLabel}</div>
        </div>
        <div className="daily-header-controls">
          <div className="daily-count-control">
            <button
              className="daily-count-btn"
              onClick={() => changeCount(-1)}
              disabled={count <= 1}
              aria-label="Fewer words"
            >−</button>
            <span className="daily-count-value">{count} words</span>
            <button
              className="daily-count-btn"
              onClick={() => changeCount(1)}
              disabled={count >= 20}
              aria-label="More words"
            >+</button>
          </div>
          <button
            className="daily-shuffle-btn"
            onClick={handleShuffle}
            disabled={loading}
            title="Pick a different set of words"
          >
            ↻ Shuffle
          </button>
          {!loading && words.length > 0 && !allAdded && (
            <button className="daily-add-all-btn" onClick={handleAddAll}>
              Add all to library
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="daily-loading">
          <div className="daily-loading-track">
            <div className="daily-loading-fill" />
          </div>
          <span>Fetching today's words…</span>
        </div>
      ) : words.length === 0 ? (
        <div className="daily-empty">Could not load today's words. Check your connection.</div>
      ) : (
        <div className="daily-grid">
          {words.map((w) => {
            const key = w.term.toLowerCase()
            const isAdded = inLibrary.has(key) || added.has(key)
            return (
              <div key={w.term} className={`daily-card ${isAdded ? 'daily-card-added' : ''}`}>
                <div className="daily-card-top">
                  <div className="daily-word-meta">
                    <span className="daily-pos">{w.partOfSpeech}</span>
                    {w.phonetic && <span className="daily-phonetic">{w.phonetic}</span>}
                    {w.audioUrl && <AudioButton url={w.audioUrl} />}
                  </div>
                  {isAdded ? (
                    <span className="daily-badge-added">✓ In library</span>
                  ) : (
                    <button className="daily-add-btn" onClick={() => handleAdd(w)}>
                      + Add
                    </button>
                  )}
                </div>

                <div className="daily-term">{w.term}</div>
                <div className="daily-definition">{w.definition}</div>
                {w.example && (
                  <div className="daily-example">"{w.example}"</div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
