import styles from './ProgressRing.module.css'

interface ProgressRingProps {
  /** Fortschritt 0..100 */
  percent: number
  /** Durchmesser in px */
  size?: number
  /** Linienstaerke des Rings */
  strokeWidth?: number
}

/**
 * Kleiner SVG-Fortschrittsring (z. B. im Header neben dem Prozentwert).
 * Der Fortschritt wird ueber stroke-dashoffset animiert.
 */
export function ProgressRing({ percent, size = 18, strokeWidth = 2.5 }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <svg
      className={styles.root}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Fortschritt ${clamped} Prozent`}
    >
      {/* Hintergrund-Ring */}
      <circle
        className={styles.track}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
      />
      {/* Fortschritts-Ring (von oben startend, im Uhrzeigersinn) */}
      <circle
        className={styles.fill}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  )
}
