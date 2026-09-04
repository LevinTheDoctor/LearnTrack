import type { ReactNode } from 'react'
import styles from './AppShell.module.css'

interface AppShellProps {
  /** Kopfzeile (Logo, Fortschritt, Export/Import). */
  header: ReactNode
  /** Tab-Leiste (Lernen / Handbuch / Einstellungen). */
  tabbar: ReactNode
  /** Linke Spalte (Suche + Phasenliste) — nur im Lernen-Tab vorhanden. */
  sidebar: ReactNode
  /** Rechter Inhaltsbereich (Detail, Handbuch, Einstellungen). */
  content: ReactNode
  /** Statusbar unten. */
  statusbar: ReactNode
}

/**
 * Gesamtlayout im JetBrains-New-UI-Stil als schlichtes CSS-Grid:
 * Kopfzeile, Tab-Leiste, zweispaltiger Arbeitsbereich (Liste | Inhalt) und
 * Statuszeile. Views ohne Sidebar (Handbuch/Einstellungen) nutzen die
 * volle Breite.
 */
export function AppShell({ header, tabbar, sidebar, content, statusbar }: AppShellProps) {
  const hasSidebar = sidebar !== null && sidebar !== undefined && sidebar !== false

  return (
    <div className={styles.shell}>
      {header}
      {tabbar}
      <div className={`${styles.main} ${hasSidebar ? '' : styles.fullWidth}`}>
        {hasSidebar && <aside className={styles.sidebar}>{sidebar}</aside>}
        <main className={styles.content}>{content}</main>
      </div>
      {statusbar}
    </div>
  )
}
