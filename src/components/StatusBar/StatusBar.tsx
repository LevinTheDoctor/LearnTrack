import type { DbMode, Stats } from '../../types/domain'
import styles from './StatusBar.module.css'

interface StatusBarProps {
  dbMode: DbMode | null
  doneCount: number
  totalCount: number
  stats: Stats
  /** Zeitpunkt des letzten erfolgreichen Schreibens (UI-Refresh). */
  lastSavedAt: Date | null
}

/**
 * Untere Statuszeile im New-UI-Stil: links der DB-Modus (OPFS gruen bzw.
 * In-Memory gelb mit Warnhinweis), mittig aggregierte Kennzahlen,
 * rechts die Uhrzeit der letzten Speicherung.
 */
export function StatusBar({ dbMode, doneCount, totalCount, stats, lastSavedAt }: StatusBarProps) {
  const isMemory = dbMode === 'memory'

  return (
    <footer className={styles.root} aria-live="polite">
      {/* DB-Modus */}
      <span className={styles.mode} title={isMemory ? 'Daten gehen bei Reload verloren — bitte regelmaessig exportieren' : 'Dauerhaft im Browser gespeichert (Origin Private File System)'}>
        <span className={`${styles.modeDot} ${isMemory ? styles.memory : styles.opfs}`} aria-hidden="true" />
        <span className={`${styles.modeLabel} ${isMemory ? styles.memory : ''}`}>
          {isMemory ? 'In-Memory (nicht persistent)' : 'SQLite · OPFS persistent'}
        </span>
      </span>

      {/* Mittlere Kennzahlen */}
      <div className={styles.center}>
        <span className={styles.stat}>
          Themen <span className={styles.statValue}>{doneCount}/{totalCount}</span>
        </span>
        <span className={styles.stat}>
          Stunden gesamt <span className={styles.statValue}>{formatHours(stats.totalMinutes)}</span>
        </span>
        <span className={styles.stat}>
          Diese Woche <span className={styles.statValue}>{formatHours(stats.weekMinutes)}</span>
        </span>
        <span className={styles.stat}>
          Streak <span className={styles.statValue}>{stats.streakDays} Tage</span>
        </span>
      </div>

      {/* Letzte Speicherung */}
      <span className={styles.right}>
        {lastSavedAt ? `Zuletzt gespeichert ${formatTime(lastSavedAt)}` : 'Bereit'}
      </span>
    </footer>
  )
}

/** Minuten als Stunden mit einer Nachkommastelle, z. B. „8,5". */
function formatHours(minutes: number): string {
  const hours = minutes / 60
  // Deutsche Komma-Darstellung.
  return hours.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 0 })
}

/** Uhrzeit hh:mm. */
function formatTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}
