import type { PartOfSpeech } from '../types'

export interface DictPhonetic {
  text?: string
  audio?: string
}

export interface DictDefinition {
  definition: string
  example?: string
  synonyms?: string[]
  antonyms?: string[]
}

export interface DictMeaning {
  partOfSpeech: string
  definitions: DictDefinition[]
  synonyms: string[]
  antonyms: string[]
}

export interface DictEntry {
  word: string
  phonetic?: string
  phonetics: DictPhonetic[]
  meanings: DictMeaning[]
}

export type DictResult =
  | { ok: true; entries: DictEntry[] }
  | { ok: false; message: string }

export async function lookupWord(word: string): Promise<DictResult> {
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim().toLowerCase())}`
    )
    if (res.status === 404) {
      return { ok: false, message: `"${word}" was not found in the dictionary.` }
    }
    if (!res.ok) {
      return { ok: false, message: 'Dictionary API unavailable. Try again shortly.' }
    }
    const entries: DictEntry[] = await res.json()
    return { ok: true, entries }
  } catch {
    return { ok: false, message: 'Network error. Check your connection.' }
  }
}

export function getPhonetic(entry: DictEntry): string {
  if (entry.phonetic) return entry.phonetic
  const p = entry.phonetics.find((ph) => ph.text)
  return p?.text ?? ''
}

const POS_MAP: Record<string, PartOfSpeech> = {
  noun: 'noun',
  verb: 'verb',
  adjective: 'adjective',
  adverb: 'adverb',
  pronoun: 'pronoun',
  preposition: 'preposition',
  conjunction: 'conjunction',
  interjection: 'interjection',
  exclamation: 'interjection',
}

export function mapPOS(pos: string): PartOfSpeech {
  return POS_MAP[pos.toLowerCase()] ?? 'other'
}

export function getAudioUrl(entry: DictEntry): string {
  const p = entry.phonetics.find((ph) => ph.audio && ph.audio.trim() !== '')
  return p?.audio ?? ''
}
