import { useApp } from '../store/AppContext'
import type { VocabWord, PartOfSpeech, MasteryLevel } from '../types'
import { newSRSData, computeMasteryLevel } from '../lib/srs'

export function useVocab() {
  const { state, dispatch } = useApp()
  const { words, filters } = state

  function addWord(data: Omit<VocabWord, 'id' | 'createdAt' | 'srs' | 'masteryLevel'>) {
    const srs = newSRSData()
    const word: VocabWord = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      srs,
      masteryLevel: computeMasteryLevel(srs),
    }
    dispatch({ type: 'ADD_WORD', word })
  }

  function updateWord(word: VocabWord) {
    dispatch({ type: 'UPDATE_WORD', word: { ...word, masteryLevel: computeMasteryLevel(word.srs) } })
  }

  function deleteWord(id: string) {
    dispatch({ type: 'DELETE_WORD', id })
  }

  function importWords(incoming: VocabWord[], mode: 'merge' | 'overwrite') {
    dispatch({ type: 'IMPORT_WORDS', words: incoming, mode })
  }

  const filteredWords = words.filter((w) => {
    if (
      filters.search &&
      !w.term.toLowerCase().includes(filters.search.toLowerCase()) &&
      !w.definition.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false
    }
    if (filters.tags.length > 0 && !filters.tags.some((t) => w.tags.includes(t))) {
      return false
    }
    if (filters.masteryLevel !== 'all' && w.masteryLevel !== filters.masteryLevel) {
      return false
    }
    if (filters.partOfSpeech !== 'all' && w.partOfSpeech !== filters.partOfSpeech) {
      return false
    }
    return true
  })

  const allTags = Array.from(new Set(words.flatMap((w) => w.tags))).sort()

  return { words, filteredWords, allTags, filters, addWord, updateWord, deleteWord, importWords }
}

export type { VocabWord, PartOfSpeech, MasteryLevel }
