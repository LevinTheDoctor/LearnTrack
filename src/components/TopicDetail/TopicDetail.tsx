import { useMemo } from 'react'
import type { Phase, StudySession, Topic } from '../../types/domain'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { NoteEditor } from '../NoteEditor/NoteEditor'
import { StudyTimer } from '../StudyTimer/StudyTimer'
import { Markdown } from '../Markdown/Markdown'
import styles from './TopicDetail.module.css'

interface TopicDetailProps {
  topic: Topic | null
  phase: Phase | null
  phaseTopics: Topic[]
  sessions: StudySession[]
  /** Markdown-Lektion zu diesem Topic (aus src/content), null = keine hinterlegt. */
  lesson: string | null
  onToggleTopic: (topicId: number, done: boolean) => void
  onSaveNote: (topicId: number, note: string) => Promise<void>
  onBookSession: (topicId: number | null, minutes: number) => Promise<void>
  onDeleteSession: (sessionId: number) => Promise<void>
}

/**
 * Rechte Detailspalte: Breadcrumb, Titel, Phasen-Ziel und Fortschritt,
 * dann die eigentliche Markdown-Lektion, darunter die Arbeits-Karten
 * Zeiterfassung (StudyTimer) und Notiz (NoteEditor). Ohne Auswahl zeigt
 * ein Empty-State an.
 */
export function TopicDetail({
  topic,
  phase,
  phaseTopics,
  sessions,
  lesson,
  onToggleTopic,
  onSaveNote,
  onBookSession,
  onDeleteSession,
}: TopicDetailProps) {
  const phaseStats = useMemo(() => {
    if (phaseTopics.length === 0) return { done: 0, total: 0, percent: 0 }
    const done = phaseTopics.filter((t) => t.isDone).length
    return {
      done,
      total: phaseTopics.length,
      percent: Math.round((done / phaseTopics.length) * 100),
    }
  }, [phaseTopics])

  if (!topic || !phase) {
    return (
      <div className={styles.root}>
        <div className={styles.emptyState}>
          <svg className={styles.emptyIcon} aria-hidden="true">
            <use href="/icons.svg#icon-database" />
          </svg>
          <div>
            Waehle links ein Thema aus, um Zeiterfassung und Notizen
            <br />
            zu oeffnen — oder hake es direkt in der Liste ab.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.root}>
      {/* Breadcrumb + Titel */}
      <div className={styles.breadcrumb}>
        {phase.title} <span aria-hidden="true">›</span> Thema {topic.id}
      </div>
      <h1 className={`${styles.title} ${topic.isDone ? styles.done : ''}`}>{topic.title}</h1>

      {/* Phasen-Karte: Ziel + Fortschritt */}
      <div className={styles.phaseCard}>
        <div className={styles.phaseGoal}>{phase.goal}</div>
        <div className={styles.phaseMetaRow}>
          <div className={styles.phaseProgress}>
            <ProgressBar percent={phaseStats.percent} label={`${phaseStats.done} / ${phaseStats.total}`} />
          </div>
          <span aria-hidden="true">·</span>
          <span>
            {doneLabel(topic.isDone)}{' '}
            {topic.doneAt ? `am ${formatDoneDate(topic.doneAt)}` : ''}
          </span>
        </div>
      </div>

      {/* Lektion (Markdown) — direkt unter der Phasen-Karte */}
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

      {/* Unterster Rand: Status-Toggle als Text-Button */}
      <div className={styles.statusToggleWrapper}>
        <button
          className={`${styles.statusToggle} ${topic.isDone ? styles.done : styles.open}`}
          onClick={() => onToggleTopic(topic.id, !topic.isDone)}
        >
          {topic.isDone ? 'Als offen markieren' : 'Als erledigt markieren'}
        </button>
      </div>
    </div>
  )
}

function doneLabel(done: boolean): string {
  return done ? 'Erledigt' : 'Offen'
}

function formatDoneDate(iso: string): string {
  const d = new Date(iso)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}
