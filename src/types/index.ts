export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'other'

export type MasteryLevel = 0 | 1 | 2 | 3 | 4
// 0=New, 1=Learning, 2=Familiar, 3=Proficient, 4=Mastered

export type SRSQuality = 0 | 1 | 2 | 3 | 4 | 5
// 0-2 = fail, 3-5 = success

export type StudyMode = 'flashcard' | 'multiple-choice' | 'fill-blank'

export interface SRSData {
  interval: number
  repetitions: number
  easeFactor: number
  nextReviewDate: number
  lastReviewDate: number | null
}

export interface VocabWord {
  id: string
  term: string
  definition: string
  example: string
  partOfSpeech: PartOfSpeech
  phonetic?: string
  tags: string[]
  notes: string
  masteryLevel: MasteryLevel
  srs: SRSData
  createdAt: number
}

export interface ReviewResult {
  wordId: string
  quality: SRSQuality
  mode: StudyMode
  timestamp: number
}

export interface StudySession {
  id: string
  startedAt: number
  endedAt: number | null
  mode: StudyMode
  wordIds: string[]
  results: ReviewResult[]
}

export interface SessionSummary {
  id: string
  date: string
  mode: StudyMode
  reviewed: number
  correct: number
}

export interface UserStats {
  currentStreak: number
  longestStreak: number
  lastStudyDate: string
  totalReviews: number
  totalCorrect: number
  sessionHistory: SessionSummary[]
}

export interface PersistedState {
  words: VocabWord[]
  stats: UserStats
  sessions: StudySession[]
}

export interface WordFilters {
  search: string
  tags: string[]
  masteryLevel: MasteryLevel | 'all'
  partOfSpeech: PartOfSpeech | 'all'
}

export interface ActiveSession {
  session: StudySession
  queue: string[]
  currentIndex: number
  showAnswer: boolean
  lastResult: SRSQuality | null
}

export interface AppState extends PersistedState {
  activeSession: ActiveSession | null
  currentView: 'home' | 'words' | 'study'
  filters: WordFilters
}

export type Action =
  | { type: 'ADD_WORD'; word: VocabWord }
  | { type: 'UPDATE_WORD'; word: VocabWord }
  | { type: 'DELETE_WORD'; id: string }
  | { type: 'IMPORT_WORDS'; words: VocabWord[]; mode: 'merge' | 'overwrite' }
  | { type: 'START_SESSION'; session: StudySession; queue: string[] }
  | { type: 'SUBMIT_ANSWER'; quality: SRSQuality; updatedWord: VocabWord }
  | { type: 'END_SESSION'; summary: SessionSummary; updatedStats: UserStats }
  | { type: 'NAVIGATE'; view: AppState['currentView'] }
  | { type: 'SET_FILTER'; filters: Partial<WordFilters> }
  | { type: 'SHOW_ANSWER' }
