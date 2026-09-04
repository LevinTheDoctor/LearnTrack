import type { Topic } from '../../types/domain'
import styles from './TopicItem.module.css'

interface TopicItemProps {
  topic: Topic
  /** Einrueckung in px (verschachtelte Zeilen). */
  indent: number
  /** Ob das Thema aktuell in der Detailansicht gewaehlt ist. */
  isSelected: boolean
  /** Checkbox-Klick: abhaken / reaktivieren. */
  onToggle: (topicId: number, done: boolean) => void
  /** Zeilen-Klick: Thema in der Detailansicht anzeigen. */
  onSelect: (topicId: number) => void
}

/**
 * Eine abhakbare Thema-Zeile in der linken Liste.
 * Links die Checkbox (schreibt sofort in SQLite), daneben der Titel,
 * bei Mini-Projekten ein gelber Stern + „mini"-Tag, bei vorhandener
 * Notiz ein kleines Dokument-Icon.
 */
export function TopicItem({ topic, indent, isSelected, onToggle, onSelect }: TopicItemProps) {
  return (
    <div
      className={`${styles.row} ${isSelected ? styles.selected : ''}`}
      style={{ ['--indent' as string]: `${indent}px` }}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(topic.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (e.key === ' ') onToggle(topic.id, !topic.isDone)
          else onSelect(topic.id)
        }
      }}
    >
      {/* Checkbox: direktes Abhaken */}
      <button
        className={`${styles.checkbox} ${topic.isDone ? styles.done : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          onToggle(topic.id, !topic.isDone)
        }}
        aria-label={topic.isDone ? 'Thema als offen markieren' : 'Thema als erledigt markieren'}
        aria-pressed={topic.isDone}
        title={topic.isDone ? 'Als offen markieren' : 'Als erledigt markieren'}
      >
        <svg className={styles.checkboxIcon} aria-hidden="true">
          <use href={topic.isDone ? '/icons.svg#icon-check-square' : '/icons.svg#icon-square'} />
        </svg>
      </button>

      {/* Titel */}
      <span className={`${styles.title} ${topic.isDone ? styles.done : ''}`}>{topic.title}</span>

      {/* Mini-Projekt-Markierung */}
      {topic.isMiniProject && (
        <>
          <svg className={styles.star} aria-hidden="true">
            <use href="/icons.svg#icon-star" />
          </svg>
          <span className={styles.miniTag}>Mini</span>
        </>
      )}

      {/* Notiz-Indikator */}
      {topic.note.trim() !== '' && (
        <svg className={styles.noteIcon} aria-label="Notiz vorhanden">
          <use href="/icons.svg#icon-note" />
        </svg>
      )}
    </div>
  )
}
