import styles from './StreakBadge.module.css'

interface StreakBadgeProps {
  /** Anzahl aufeinanderfolgender Lerntage. */
  streakDays: number
}

/**
 * Kleines Badge mit Flammen-Icon, das die aktuelle Lern-Streak in Tagen
 * anzeigt. Bei 0 Tagen erscheint das Badge dezent ausgegraut.
 */
export function StreakBadge({ streakDays }: StreakBadgeProps) {
  const active = streakDays > 0
  const label = active
    ? `${streakDays} Tag${streakDays === 1 ? '' : 'e'}`
    : 'Keine Serie'

  return (
    <span
      className={`${styles.root} ${active ? styles.active : ''}`}
      title={active ? `Du lernst seit ${streakDays} aufeinanderfolgenden Tagen` : 'Noch keine Streak'}
      aria-label={active ? `Streak: ${streakDays} Tage` : 'Keine Streak'}
    >
      <svg className={styles.icon} aria-hidden="true">
        <use href="/icons.svg#icon-flame" />
      </svg>
      <span className={styles.value}>{streakDays}</span>
      <span>{label}</span>
    </span>
  )
}
