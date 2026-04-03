import { useRef, useState } from 'react'
import { useVocab } from '../../hooks/useVocab'
import type { VocabWord } from '../../types'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

function isValidWord(obj: unknown): obj is VocabWord {
  if (typeof obj !== 'object' || obj === null) return false
  const w = obj as Record<string, unknown>
  return (
    typeof w.id === 'string' &&
    typeof w.term === 'string' &&
    typeof w.definition === 'string' &&
    typeof w.srs === 'object' &&
    w.srs !== null
  )
}

export function WordImportExport() {
  const { words, importWords } = useVocab()
  const fileRef = useRef<HTMLInputElement>(null)
  const [importResult, setImportResult] = useState<string | null>(null)
  const [pendingImport, setPendingImport] = useState<VocabWord[] | null>(null)

  function handleExport() {
    const blob = new Blob([JSON.stringify(words, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vocab-export-${new Date().toLocaleDateString('en-CA')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string)
        const arr = Array.isArray(parsed) ? parsed : []
        const valid = arr.filter(isValidWord)
        const skipped = arr.length - valid.length
        if (valid.length === 0) {
          setImportResult('No valid words found in file.')
          return
        }
        setPendingImport(valid)
        setImportResult(`Ready to import ${valid.length} word${valid.length !== 1 ? 's' : ''}${skipped > 0 ? `, skipped ${skipped} invalid` : ''}.`)
      } catch {
        setImportResult('Failed to parse file. Make sure it is a valid JSON export.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function doImport(mode: 'merge' | 'overwrite') {
    if (!pendingImport) return
    importWords(pendingImport, mode)
    setPendingImport(null)
    setImportResult(`Imported ${pendingImport.length} words (${mode}).`)
  }

  return (
    <div className="import-export">
      <button className="lib-ie-btn" onClick={() => fileRef.current?.click()}>
        Import
      </button>
      <button className="lib-ie-btn" onClick={handleExport} disabled={words.length === 0}>
        Export
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {importResult && (
        <span className="import-result">{importResult}</span>
      )}

      {pendingImport && (
        <Modal title="Import words" onClose={() => { setPendingImport(null); setImportResult(null) }} width="420px">
          <p style={{ marginBottom: '1rem', color: 'var(--gray-2)' }}>
            How should existing words be handled?
          </p>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => doImport('merge')}>
              Merge (keep existing)
            </Button>
            <Button variant="danger" onClick={() => doImport('overwrite')}>
              Overwrite all
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
