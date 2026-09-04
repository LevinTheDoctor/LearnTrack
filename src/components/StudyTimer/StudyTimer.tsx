import { useEffect, useRef, useState } from 'react'
import type { StudySession } from '../../types/domain'
import styles from './StudyTimer.module.css'

interface StudyTimerProps {
  /** Thema, auf das gebucht wird (null = ohne Zuordnung moeglich). */
  topicId: number | null
  /** Sessions zu diesem Thema (zum Anzeigen/Loes-einzelner Buchungen). */
  sessions: StudySession[]
  /** Bucht Minuten ueber den Context in die DB. */
  onBook: (topicId: number | null, minutes: number) => Promise<void>
  /** Loescht eine Session. */
  onDelete: (sessionId: number) => Promise<void>
}

/**
 * Zeiterfassung pro Thema:
 * - Start/Stop-Timer (bucht die gerundete Dauer beim Stoppen in
 *   `study_session`), oder
 * - manuelles Buchen einer Minuten-Zahl.
 * Darunter die letzten Sessions dieses Themas, einzeln loeschbar.
 */
export function StudyTimer({ topicId, sessions, onBook, onDelete }: StudyTimerProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [manualMinutes, setManualMinutes] = useState('')
  const startRef = useRef<number | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  /* Bei Themenwechsel laufenden Timer zuruecksetzen. */
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [topicId])

  const startTimer = () => {
    startRef.current = Date.now()
    setElapsedSeconds(0)
    setIsRunning(true)
    intervalRef.current = setInterval(() => {
      if (startRef.current !== null) {
        setElapsedSeconds(Math.floor((Date.now() - startRef.current) / 1000))
      }
    }, 1000)
  }

  const stopTimer = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = null
    setIsRunning(false)
    const minutes = Math.max(1, Math.round(elapsedSeconds / 60))
    await onBook(topicId, minutes)
    setElapsedSeconds(0)
  }

  const bookManual = async () => {
    const minutes = Number(manualMinutes)
    if (!Number.isFinite(minutes) || minutes <= 0) return
    await onBook(topicId, Math.round(minutes))
    setManualMinutes('')
  }

  /* Session-Liste nur dieses Thema (oder alle, falls topicId null). */
  const topicSessions = sessions.filter((s) => topicId === null || s.topicId === topicId).slice(0, 10)

  return (
    <div className={styles.root}>
      <span className={styles.label}>Zeiterfassung</span>

      {/* Timer */}
      <div className={styles.timerRow}>
        <span className={`${styles.time} ${isRunning ? styles.running : ''}`}>
          {formatDuration(elapsedSeconds)}
        </span>
        <div className={styles.controls}>
          {!isRunning ? (
            <button
              className={`${styles.button} ${styles.primary}`}
              onClick={startTimer}
              aria-label="Timer starten"
            >
              <svg className={styles.buttonIcon} aria-hidden="true">
                <use href="/icons.svg#icon-play" />
              </svg>
              Start
            </button>
          ) : (
            <button
              className={`${styles.button} ${styles.danger}`}
              onClick={stopTimer}
              aria-label="Timer stoppen und Zeit buchen"
            >
              <svg className={styles.buttonIcon} aria-hidden="true">
                <use href="/icons.svg#icon-stop" />
              </svg>
              Stopp &amp; buchen
            </button>
          )}
        </div>
      </div>

      {/* Manuell buchen */}
      <div className={styles.manualRow}>
        <input
          className={styles.manualInput}
          type="number"
          min={1}
          step={1}
          value={manualMinutes}
          onChange={(e) => setManualMinutes(e.target.value)}
          placeholder="Minuten"
          aria-label="Minuten manuell buchen"
        />
        <button className={styles.button} onClick={bookManual} aria-label="Minuten buchen">
          <svg className={styles.buttonIcon} aria-hidden="true">
            <use href="/icons.svg#icon-plus" />
          </svg>
          Buchen
        </button>
      </div>

      {/* Letzte Sessions */}
      {topicSessions.length > 0 && (
        <div className={styles.sessions}>
          <div className={styles.sessionsHeader}>Letzte Buchungen</div>
          {topicSessions.map((s) => (
            <div key={s.id} className={styles.sessionRow}>
              <span className={styles.sessionDate}>{formatSessionDate(s.loggedAt)}</span>
              <span className={styles.sessionMinutes}>{s.minutes} Min</span>
              <button
                className={styles.deleteButton}
                onClick={() => onDelete(s.id)}
                aria-label="Buchung loeschen"
                title="Buchung loeschen"
              >
                <svg className={styles.deleteIcon} aria-hidden="true">
                  <use href="/icons.svg#icon-x" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** Sekunden als hh:mm:ss. */
function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** ISO-Zeitstempel als kompaktes lokales Datum/Zeit. */
function formatSessionDate(iso: string): string {
  const d = new Date(iso)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${day}.${month}. ${hh}:${mm}`
}
