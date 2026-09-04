import { useMemo } from 'react'
import type { ChecklistItem, Phase, StudySession, Topic } from '../../types/domain'
import { NODE_BY_ID } from '../../data/roadmap'
import { topicProgress } from '../../state/progress'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { NoteEditor } from '../NoteEditor/NoteEditor'
import { StudyTimer } from '../StudyTimer/StudyTimer'
import { Markdown } from '../Markdown/Markdown'
import styles from './TopicDetail.module.css'

interface TopicDetailProps {
  topic: Topic | null
  phase: Phase | null
  phaseTopics: Topic[]
  checklist: ChecklistItem[]
  sessions: StudySession[]
  /** Markdown-Lektion zu diesem Knoten (aus src/content), null = keine hinterlegt. */
  lesson: string | null
  onToggleItem: (itemId: number, done: boolean) => void
  onSaveNote: (topicId: number, note: string) => Promise<void>
  onBookSession: (topicId: number | null, minutes: number) => Promise<void>
  onDeleteSession: (sessionId: number) => Promise<void>
}

/**
 * Rechte Detailspalte: Breadcrumb, Titel, Ziel, Checkliste (einzeln
 * abhakbar — die Fortschrittsquelle), Übung, Quellen, geschätzte Dauer,
 * dann die Markdown-Lektion, darunter die Arbeits-Karten Zeiterfassung
 * und Notiz. Ohne Auswahl zeigt ein Empty-State an.
 */
export function TopicDetail({
  topic,
  phase,
  phaseTopics,
  checklist,
  sessions,
  lesson,
  onToggleItem,
  onSaveNote,
  onBookSession,
  onDeleteSession,
}: TopicDetailProps) {
  const phaseStats = useMemo(() => {
    if (phaseTopics.length === 0) return { done: 0, total: 0, percent: 0 }
    const topicIds = new Set(phaseTopics.map((t) => t.id))
    const items = checklist.filter((i) => topicIds.has(i.topicId))
    return topicProgress(items)
  }, [phaseTopics, checklist])

  const node = topic !== null ? NODE_BY_ID.get(topic.id) : undefined
  const topicItems = useMemo(
    () => (topic !== null ? checklist.filter((i) => i.topicId === topic.id) : []),
    [topic, checklist],
  )
  const progress = topicProgress(topicItems)

  if (!topic || !phase || !node) {
    return (
      <div className={styles.root}>
        <div className={styles.emptyState}>
          <svg className={styles.emptyIcon} aria-hidden="true">
            <use href="/icons.svg#icon-database" />
          </svg>
          <div>
            Wähle links ein Thema aus, um Checkliste, Zeiterfassung und Notizen
            <br />
            zu öffnen — oder hake es direkt in der Liste ab.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.root}>
      {/* Breadcrumb + Titel */}
      <div className={styles.breadcrumb}>
        {`Phase ${phase.id + 1} — ${phase.title}`} <span aria-hidden="true">›</span>{' '}
        {node.difficulty === 'grundlagen' ? 'Grundlagen' : node.difficulty === 'aufbau' ? 'Aufbau' : 'Vertiefung'}
      </div>
      <h1 className={`${styles.title} ${topic.isDone ? styles.done : ''}`}>{topic.title}</h1>

      {/* Phasen-Karte: Ziel + Fortschritt + Dauer */}
      <div className={styles.phaseCard}>
        <div className={styles.phaseGoal}>{node.goal}</div>
        <div className={styles.phaseMetaRow}>
          <div className={styles.phaseProgress}>
            <ProgressBar percent={phaseStats.percent} label={`${phaseStats.done} / ${phaseStats.total}`} />
          </div>
          <span aria-hidden="true">·</span>
          <span>Phase-Fortschritt</span>
          <span aria-hidden="true">·</span>
          <span title="Geschätzte Dauer dieses Knotens">
            ca. {node.estimatedHours} h
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {topic.isDone ? `Erledigt${topic.doneAt ? ` am ${formatDoneDate(topic.doneAt)}` : ''}` : 'Offen'}
          </span>
        </div>
      </div>

      {/* Checkliste — die Fortschrittsquelle, einzeln abhakbar */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>
          Checkliste
          <span className={styles.checklistCount}>
            {progress.done}/{progress.total}
          </span>
        </div>
        <ul className={styles.checklist}>
          {topicItems.map((item) => (
            <li key={item.id} className={styles.checklistItem}>
              <label className={styles.checklistLabel}>
                <input
                  type="checkbox"
                  className={styles.checklistCheckbox}
                  checked={item.isDone}
                  onChange={(e) => onToggleItem(item.id, e.target.checked)}
                  aria-label={item.text}
                />
                <span className={`${styles.checklistText} ${item.isDone ? styles.checklistDone : ''}`}>
                  {item.text}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      {/* Aufgabe + Quellen */}
      <div className={styles.cards}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>Aufgabe</div>
          <p className={styles.exercise}>{node.exercise}</p>
        </div>
        <div className={styles.card}>
          <div className={styles.cardTitle}>Quellen</div>
          <ul className={styles.resources}>
            {node.resources.map((url) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {prettyUrl(url)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Lektion (Markdown) */}
      {lesson !== null && (
        <div className={styles.lessonCard}>
          <Markdown source={lesson} />
        </div>
      )}

      {/* Arbeits-Karten */}
      <div className={styles.cards}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>Zeiterfassung</div>
          <StudyTimer
            topicId={topic.id}
            sessions={sessions}
            onBook={onBookSession}
            onDelete={onDeleteSession}
          />
        </div>
        <div className={styles.card}>
          <div className={styles.cardTitle}>Notiz</div>
          <NoteEditor
            topicId={topic.id}
            initialNote={topic.note}
            onSave={onSaveNote}
          />
        </div>
      </div>
    </div>
  )
}

/** URL kompakt anzeigen (Protokoll entfernen). */
function prettyUrl(url: string): string {
  return url.replace(/^https:\/\//, '').replace(/\/$/, '')
}

function formatDoneDate(iso: string): string {
  const d = new Date(iso)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}