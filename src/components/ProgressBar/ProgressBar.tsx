import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  /** Fortschritt 0..100 */
  percent: number
  /** Optionaler Label-Text rechts, z. B. „3 / 7" */
  label?: string
  /** Hoehe in px (Standard 6) */
  height?: number
}

/**
 * Schmaler Fortschrittsbalken (gesamt und pro Phase). Wird gruen,
 * sobald der Balken bei 100 % liegt.
 */
export function ProgressBar({ percent, label, height = 6 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  const complete = clamped >= 100

  return (
    <div className={styles.root}>
      <div className={styles.track} style={{ height }}>
        <div
          className={`${styles.fill} ${complete ? styles.complete : ''}`}
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Fortschritt ${clamped} Prozent`}
        />
      </div>
      {label !== undefined && <span className={styles.label}>{label}</span>}
    </div>
  )
}
