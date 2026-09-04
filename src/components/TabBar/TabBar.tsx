import styles from './TabBar.module.css'

/** Die drei Hauptansichten der App. */
export type AppViewId = 'lernen' | 'handbuch' | 'einstellungen'

interface TabBarProps {
  active: AppViewId
  onSelect: (view: AppViewId) => void
}

interface TabDef {
  id: AppViewId
  label: string
  icon: string
}

const TABS: TabDef[] = [
  { id: 'lernen', label: 'Lernen', icon: 'icon-list' },
  { id: 'handbuch', label: 'Handbuch', icon: 'icon-book' },
  { id: 'einstellungen', label: 'Einstellungen', icon: 'icon-gear' },
]

/**
 * Tab-Leiste im New-UI-Stil (unter der Header-Zeile). Der aktive Tab
 * bekommt eine blaue Unterstreichung.
 */
export function TabBar({ active, onSelect }: TabBarProps) {
  return (
    <nav className={styles.bar} role="tablist" aria-label="Hauptansichten">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          className={`${styles.tab} ${active === tab.id ? styles.active : ''}`}
          onClick={() => onSelect(tab.id)}
        >
          <svg className={styles.tabIcon} aria-hidden="true">
            <use href={`/icons.svg#${tab.icon}`} />
          </svg>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
