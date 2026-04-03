import type { AppState, Action, WordFilters } from '../types'
import { loadState } from './storage'

const defaultFilters: WordFilters = {
  search: '',
  tags: [],
  masteryLevel: 'all',
  partOfSpeech: 'all',
}

export function initialState(): AppState {
  const persisted = loadState()
  return {
    ...persisted,
    activeSession: null,
    currentView: 'home',
    filters: defaultFilters,
  }
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_WORD':
      return { ...state, words: [...state.words, action.word] }

    case 'UPDATE_WORD':
      return {
        ...state,
        words: state.words.map((w) => (w.id === action.word.id ? action.word : w)),
      }

    case 'DELETE_WORD':
      return { ...state, words: state.words.filter((w) => w.id !== action.id) }

    case 'IMPORT_WORDS': {
      if (action.mode === 'overwrite') {
        return { ...state, words: action.words }
      }
      // merge by id
      const map = new Map(state.words.map((w) => [w.id, w]))
      for (const w of action.words) map.set(w.id, w)
      return { ...state, words: Array.from(map.values()) }
    }

    case 'START_SESSION':
      return {
        ...state,
        currentView: 'study',
        sessions: [...state.sessions, action.session],
        activeSession: {
          session: action.session,
          queue: action.queue,
          currentIndex: 0,
          showAnswer: false,
          lastResult: null,
        },
      }

    case 'SHOW_ANSWER':
      if (!state.activeSession) return state
      return {
        ...state,
        activeSession: { ...state.activeSession, showAnswer: true },
      }

    case 'SUBMIT_ANSWER': {
      if (!state.activeSession) return state
      const { session, queue, currentIndex } = state.activeSession
      const result = {
        wordId: queue[currentIndex],
        quality: action.quality,
        mode: session.mode,
        timestamp: Date.now(),
      }
      const updatedSession = {
        ...session,
        results: [...session.results, result],
      }
      const nextIndex = currentIndex + 1
      const updatedWords = state.words.map((w) =>
        w.id === action.updatedWord.id ? action.updatedWord : w
      )
      const updatedSessions = state.sessions.map((s) =>
        s.id === session.id ? updatedSession : s
      )
      return {
        ...state,
        words: updatedWords,
        sessions: updatedSessions,
        activeSession: {
          ...state.activeSession,
          session: updatedSession,
          currentIndex: nextIndex,
          showAnswer: false,
          lastResult: action.quality,
        },
      }
    }

    case 'END_SESSION': {
      if (!state.activeSession) return state
      const endedSession = { ...state.activeSession.session, endedAt: Date.now() }
      return {
        ...state,
        currentView: 'home',
        stats: action.updatedStats,
        sessions: state.sessions.map((s) =>
          s.id === endedSession.id ? endedSession : s
        ),
        activeSession: null,
      }
    }

    case 'NAVIGATE':
      return { ...state, currentView: action.view }

    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.filters } }

    default:
      return state
  }
}

