import type { ChecklistItem, Topic } from '../../types/domain'
import { topicProgress } from '../../state/progress'
import styles from './TopicItem.module.css'

interface TopicItemProps {
  topic: Topic
  /** Einrückung in px (verschachtelte Zeilen). */
  indent: number
  /** Ob das Thema aktuell in der Detailansicht gewählt ist. */
  isSelected: boolean
  /** Gesperrt, solange dependsOn-Knoten offen sind (sichtbar, aber markiert). */
  isLocked: boolean
  /** Checklisten-Items dieses Knotens (Fortschritts-Badge). */
  checklist: ChecklistItem[]
  /** Checklisten-Item umschalten (nicht gesperrte Knoten). */
  onToggleItem: (itemId: number, done: boolean) => void
  /** Zeilen-Klick: Thema in der Detailansicht anzeigen. */
  onSelect: (topicId: number) => void
}

/**
 * Eine Knoten-Zeile in der linken Liste. Zeigt Fortschritt aus den
 * Checklisten („3/4"), bei Mini-Projekten Stern + „Mini"-Tag, bei
 * vorhandener Notiz ein Dokument-Icon. Gesperrte Knoten sind erkennbar
 * abgeblendet mit Schloss-Icon.
 */
export function TopicItem({
  topic,
  indent,
  isSelected,
  isLocked,
  checklist,
  onToggleItem,
  onSelect,
}: TopicItemProps) {
  const progress = topicProgress(checklist)
  const notePresent = topic.note.trim() !== ''
  void onToggleItem // Abhaken erfolgt in der Detailansicht; hier nur Fortschritt

  return (
    <div
      className={`${styles.row} ${isSelected ? styles.selected : ''} ${isLocked ? styles.locked : ''}`}
      style={{ ['--indent' as string]: `${indent}px` }}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(topic.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          onSelect(topic.id)
        }
      }}
      title={isLocked ? 'Noch gesperrt — zuerst die vorausgesetzten Themen abschließen' : topic.title}
    >
      {/* Fortschritt kompakt statt Checkbox: 3/4 */}
      {isLocked ? (
        <svg className={styles.lockIcon} aria-label="Gesperrt">
          <use href="/icons.svg#icon-lock" />
        </svg>
      ) : (
        <span className={styles.checkBadge} aria-label={`Fortschritt ${progress.done} von ${progress.total}`}>
          {progress.done}/{progress.total}
        </span>
      )}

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
      {notePresent && (
        <svg className={styles.noteIcon} aria-label="Notiz vorhanden">
          <use href="/icons.svg#icon-note" />
        </svg>
      )}
    </div>
  )
}