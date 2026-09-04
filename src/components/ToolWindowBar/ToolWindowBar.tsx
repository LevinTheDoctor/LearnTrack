import type { Stats } from '../../types/domain'
import { ProgressRing } from '../ProgressRing/ProgressRing'
import { StreakBadge } from '../StreakBadge/StreakBadge'
import styles from './ToolWindowBar.module.css'

interface ToolWindowBarProps {
  /** Gesamt-Fortschritt in Prozent (0..100). */
  overallPercent: number
  doneCount: number
  totalCount: number
  stats: Stats
  onExport: () => void
  onImport: () => void
}

/**
 * Obere Werkzeugleiste im New-UI-Stil: Logo + App-Name, mittig
 * Gesamt-Fortschrittsring + Prozent, rechts Streak-Badge sowie
 * Export-/Import-Buttons.
 */
export function ToolWindowBar({
  overallPercent,
  doneCount,
  totalCount,
  stats,
  onExport,
  onImport,
}: ToolWindowBarProps) {
  return (
    <header className={styles.root}>
      <div className={styles.brand}>
        <svg className={styles.logo} aria-hidden="true">
          <use href="/icons.svg#icon-logo" />
        </svg>
        <span className={styles.appName}>LearnTrack</span>
      </div>

      <div className={styles.center}>
        <ProgressRing percent={overallPercent} size={18} />
        <span className={styles.percent} aria-live="polite">
          {doneCount}/{totalCount} · {overallPercent}&thinsp;%
        </span>
      </div>

      <div className={styles.right}>
        <StreakBadge streakDays={stats.streakDays} />
        <button className={styles.toolButton} onClick={onExport} title="Datenbank exportieren (.sqlite)" aria-label="Datenbank exportieren">
          <svg className={styles.toolIcon} aria-hidden="true">
            <use href="/icons.svg#icon-download" />
          </svg>
        </button>
        <button className={styles.toolButton} onClick={onImport} title="Datenbank importieren (.sqlite)" aria-label="Datenbank importieren">
          <svg className={styles.toolIcon} aria-hidden="true">
            <use href="/icons.svg#icon-upload" />
          </svg>
        </button>
      </div>
    </header>
  )
}
