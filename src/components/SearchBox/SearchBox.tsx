import styles from './SearchBox.module.css'

interface SearchBoxProps {
  /** Aktueller Suchtext (kontrollierte Komponente). */
  value: string
  /** Wird bei jeder Aenderung aufgerufen. */
  onChange: (value: string) => void
}

/**
 * Such-Feld ueber der Themenliste. Filtert den Baum live; Enter springt
 * spaeter zum ersten Treffer (Handling in PhaseList).
 */
export function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <div className={styles.root}>
      <svg className={styles.icon} aria-hidden="true">
        <use href="/icons.svg#icon-search" />
      </svg>
      <input
        className={styles.input}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Thema suchen …"
        aria-label="Thema suchen"
        spellCheck={false}
      />
    </div>
  )
}
