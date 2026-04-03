import { useState } from 'react'
import { WordList } from '../components/words/WordList'
import { WordLookup } from '../components/words/WordLookup'
import { WordImportExport } from '../components/words/WordImportExport'
import { Modal } from '../components/ui/Modal'
import { useVocab } from '../hooks/useVocab'

export function WordsPage() {
  const [lookingUp, setLookingUp] = useState(false)
  const { words } = useVocab()

  return (
    <div className="page words-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Library</h1>
          {words.length > 0 && (
            <p className="page-subtitle">{words.length} word{words.length !== 1 ? 's' : ''}</p>
          )}
        </div>
        <div className="lib-header-actions">
          <WordImportExport />
          <button className="lib-lookup-btn" onClick={() => setLookingUp(true)}>
            Look up
          </button>
        </div>
      </div>

      <WordList />

      {lookingUp && (
        <Modal title="Look up a word" onClose={() => setLookingUp(false)} width="580px">
          <WordLookup onClose={() => setLookingUp(false)} />
        </Modal>
      )}
    </div>
  )
}
