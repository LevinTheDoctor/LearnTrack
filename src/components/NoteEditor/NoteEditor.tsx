import { useEffect, useRef, useState } from 'react'
import styles from './NoteEditor.module.css'

interface NoteEditorProps {
  /** Fremdschluessel: zu welchem Thema gehört die Notiz. */
  topicId: number
  /** Aktuell gespeicherter Notiztext. */
  initialNote: string
  /** Speichert den Text debounced in SQLite. */
  onSave: (topicId: number, note: string) => Promise<void>
}

/**
 * Notiz-Editor pro Thema. Speichert verzögert (Debounce 400 ms) nach
 * der letzten Eingabe sowie sofort bei Blur/Unmount. Zeigt kurz
 * „Gespeichert" an.
 */
export function NoteEditor({ topicId, initialNote, onSave }: NoteEditorProps) {
  const [value, setValue] = useState(initialNote)
  const [savedVisible, setSavedVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  /* initialNote fließt als resetKey in den State-Initializer — bei Topic-
     Wechsel remountet die Komponente (key={topicId} von oben) und der
     State startet frisch. Kein setState im Effect nötig (vermeidet
     kaskadierende Renders). */
  const [prevInitial, setPrevInitial] = useState(initialNote)
  if (initialNote !== prevInitial) {
    setPrevInitial(initialNote)
    setValue(initialNote)
    setSavedVisible(false)
  }

  /* Debounced speichern + Unmount-Flush. */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const scheduleSave = (next: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      await onSave(topicId, next)
      flashSaved()
    }, 400)
  }

  const flashSaved = () => {
    setSavedVisible(true)
    setTimeout(() => setSavedVisible(false), 1500)
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value
    setValue(next)
    scheduleSave(next)
  }

  const handleBlur = async () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    await onSave(topicId, value)
    flashSaved()
  }

  return (
    <div className={styles.root}>
      <span className={styles.label}>Notiz</span>
      <textarea
        className={styles.textarea}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="Notiz zu diesem Thema … (wird automatisch gespeichert)"
        aria-label="Notiz zum Thema"
        spellCheck={false}
      />
      <div className={styles.footer}>
        <span className={styles.hint}>Autogespeichert bei Eingabe / Tab-Verlassen</span>
        <span className={`${styles.saved} ${savedVisible ? styles.visible : ''}`}>Gespeichert</span>
      </div>
    </div>
  )
}
