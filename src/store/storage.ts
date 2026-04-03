import type { PersistedState } from '../types'
import { defaultStats } from '../lib/stats'

const KEY = 'vocabapp_v1'
const VERSION = 1

interface StoredData extends PersistedState {
  version: number
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultPersistedState()
    const data: StoredData = JSON.parse(raw)
    if (data.version !== VERSION) return defaultPersistedState()
    return {
      words: data.words ?? [],
      stats: data.stats ?? defaultStats(),
      sessions: data.sessions ?? [],
    }
  } catch {
    return defaultPersistedState()
  }
}

export function saveState(state: PersistedState): void {
  const data: StoredData = {
    version: VERSION,
    words: state.words,
    stats: state.stats,
    sessions: state.sessions,
  }
  localStorage.setItem(KEY, JSON.stringify(data))
}

function defaultPersistedState(): PersistedState {
  return {
    words: [],
    stats: defaultStats(),
    sessions: [],
  }
}
