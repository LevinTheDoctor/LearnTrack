import { useEffect, useState } from 'react'
import type { DbMode } from '../../types/domain'
import { isTauri, tauriMirrorPath } from '../../db/database'
import styles from './SettingsView.module.css'

interface SettingsViewProps {
  dbMode: DbMode | null
  onExport: () => Promise<void>
  onImport: () => Promise<void>
  onReset: () => Promise<void>
}

/**
 * Einstellungen-Tab: Persistenz-Status, Export/Import, Tauri-Spiegelung
 * und der destruktive Reset mit expliziter Bestaetigungsabfrage.
 */
export function SettingsView({ dbMode, onExport, onImport, onReset }: SettingsViewProps) {
  const isMemory = dbMode === 'memory'
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [mirrorState, setMirrorState] = useState<string | null>(null)
  const tauri = isTauri()

  useEffect(() => {
    // Spiegel-Zielpfad nur in der Desktop-App abrufen.
    if (tauri) {
      tauriMirrorPath().then((p) => setMirrorState(p ?? 'unbekannt'))
    }
  }, [tauri])

  const handleReset = async () => {
    setResetBusy(true)
    await onReset()
    setResetBusy(false)
    setConfirmReset(false)
  }

  return (
    <div className={styles.root}>
      <h1 className={styles.pageTitle}>Einstellungen</h1>

      <div className={styles.grid}>
        {/* ------- Persistenz ------- */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Speicher</div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Modus</span>
            <span className={styles.badge}>
              <span className={`${styles.dot} ${isMemory ? styles.yellow : styles.green}`} aria-hidden="true" />
              {isMemory ? 'In-Memory (nicht persistent)' : 'SQLite · OPFS (persistent im Browser)'}
            </span>
          </div>
          <p className={styles.hint}>
            {isMemory
              ? 'OPFS ist in diesem Browser/Kontext nicht verfuegbar. Dein Fortschritt ueberlebt keinen Reload — exportiere regelmaessig als .sqlite-Datei.'
              : 'Die Datenbank liegt im Origin Private File System deines Browsers und ueberlebt Reload sowie Browser-Neustart.'}
          </p>
          {tauri && (
            <div className={styles.row}>
              <span className={styles.rowLabel}>Desktop-Spiegelung</span>
              <span className={styles.mono}>{mirrorState ?? '…'}</span>
            </div>
          )}
        </section>

        {/* ------- Export / Import ------- */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Sicherung</div>
          <p className={styles.hint}>
            Exportiere deine komplette Datenbank als .sqlite-Datei (z. B. fuer Backups oder zum Umziehen auf ein
            anderes Geraet). Beim Import wird der aktuelle Stand vollstaendig ersetzt.
          </p>
          <div className={styles.row}>
            <button className={`${styles.button} ${styles.primary}`} onClick={onExport}>
              <svg className={styles.buttonIcon} aria-hidden="true">
                <use href="/icons.svg#icon-download" />
              </svg>
              Exportieren
            </button>
            <button className={styles.button} onClick={onImport}>
              <svg className={styles.buttonIcon} aria-hidden="true">
                <use href="/icons.svg#icon-upload" />
              </svg>
              Importieren
            </button>
          </div>
        </section>

        {/* ------- Ueber ------- */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Ueber LearnTrack</div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Version</span>
            <span className={styles.mono}>1.0.0</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Umgebung</span>
            <span className={styles.mono}>{tauri ? 'Tauri Desktop' : 'Browser (Web)'}</span>
          </div>
          <p className={styles.hint}>
            React 19 · Vite 8 · sqlite-wasm + OPFS · comlink. Hintergrund-Infos siehe Handbuch → „Wie LearnTrack
            funktioniert".
          </p>
        </section>

        {/* ------- Gefahrenzone ------- */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Zuruecksetzen</div>
          <p className={styles.hint}>
            Loescht den kompletten Fortschritt (abhaken, Notizen, Zeiterfassung) unwiderruflich. Exportiere
            vorher, wenn du den Stand behalten willst.
          </p>
          {!confirmReset ? (
            <button className={`${styles.button} ${styles.danger}`} onClick={() => setConfirmReset(true)}>
              Fortschritt zuruecksetzen…
            </button>
          ) : (
            <div className={styles.confirmBox}>
              <div className={styles.hint}>Wirklich alles loeschen? Das kann nicht rueckgaengig gemacht werden.</div>
              <div className={styles.confirmActions}>
                <button className={`${styles.button} ${styles.danger}`} onClick={handleReset} disabled={resetBusy}>
                  {resetBusy ? 'Loesche…' : 'Endgueltig loeschen'}
                </button>
                <button className={styles.button} onClick={() => setConfirmReset(false)} disabled={resetBusy}>
                  Abbrechen
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
