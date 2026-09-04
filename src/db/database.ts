/* ==========================================================================
   LearnTrack — Comlink-Client (Main-Thread-Seite)
   Lazy Singleton: erzeugt den Web Worker einmal, kapselt alle DB-Aufrufe
   als streng typisierte, asynchrone Methoden und bietet zusätzlich die
   Datei-Helfer für Export (.sqlite, nativer Dialog in Tauri, Download im
   Browser) und Import.
   ========================================================================== */

import * as Comlink from 'comlink'
import type { DbApi } from './sqlite.worker'
import type { Snapshot, Stats } from '../types/domain'

/**
 * `import type` reicht hier: Wir erzeugen lediglich eine Comlink-Proxy-
 * Referenz und instanziieren den Worker über `new Worker(...)`.
 */
let apiPromise: Promise<Comlink.Remote<DbApi>> | null = null

/** Erzeugt/einliefert die Comlink-Referenz auf den Worker (idempotent). */
function getApi(): Promise<Comlink.Remote<DbApi>> {
  if (!apiPromise) {
    const worker = new Worker(new URL('./sqlite.worker.ts', import.meta.url), {
      type: 'module',
      name: 'learntrack-db',
    })
    apiPromise = Promise.resolve(Comlink.wrap<DbApi>(worker))
  }
  return apiPromise
}

export const databaseClient = {
  /** Öffnet die DB (OPFS bevorzugt, Memory-Fallback) und liefert den Modus. */
  async init(): Promise<{ mode: 'opfs' | 'memory' }> {
    const api = await getApi()
    return api.init()
  },

  /** Lädt den kompletten Datenbestand (Phasen, Knoten, Checklisten, Sessions). */
  async loadSnapshot(): Promise<Snapshot> {
    const api = await getApi()
    return api.loadSnapshot()
  },

  /** Aggregierte Zahlen für Statusbar/Header. */
  async getStats(): Promise<Stats> {
    const api = await getApi()
    return api.getStats()
  },

  /** Schaltet ein Checklisten-Item um (Fortschrittsquelle). */
  async setChecklistItemDone(itemId: number, done: boolean): Promise<void> {
    const api = await getApi()
    await api.setChecklistItemDone(itemId, done)
  },

  /** Speichert die Notiz eines Knotens. */
  async setTopicNote(topicId: number, note: string): Promise<void> {
    const api = await getApi()
    await api.setTopicNote(topicId, note)
  },

  /** Bucht eine Lern-Session und gibt die neue Session-ID zurück. */
  async addSession(topicId: number | null, minutes: number): Promise<number> {
    const api = await getApi()
    return api.addSession(topicId, minutes)
  },

  /** Löscht eine Session. */
  async deleteSession(sessionId: number): Promise<void> {
    const api = await getApi()
    await api.deleteSession(sessionId)
  },
} as const

/* ---------------- Export / Import ---------------- */

export class UserCancelledError extends Error {
  constructor() {
    super('Abgebrochen')
    this.name = 'UserCancelledError'
  }
}

/**
 * Exportiert die Datenbank als .sqlite-Datei.
 * - Tauri: nativer Speichern-Dialog, Schreiben per plugin-fs.
 * - Browser: Download über Blob-URL.
 */
export async function exportDatabaseToFile(): Promise<void> {
  const api = await getApi()
  const bytes = await api.exportBytes()
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')

  if (isTauri()) {
    const { save } = await import('@tauri-apps/plugin-dialog')
    const { writeFile } = await import('@tauri-apps/plugin-fs')
    const path = await save({
      defaultPath: `learntrack-${stamp}.sqlite`,
      filters: [{ name: 'SQLite-Datenbank', extensions: ['sqlite', 'db', 'sqlite3'] }],
    })
    if (!path) throw new UserCancelledError()
    await writeFile(path, bytes)
    return
  }

  // Browser-Fallback: Download über temporäre Blob-URL.
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/x-sqlite3' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learntrack-${stamp}.sqlite`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Importiert eine .sqlite-Datei über den nativen Öffnen-Dialog
 * (Tauri) bzw. einen versteckten File-Input (Browser) und gibt den
 * aktualisierten Snapshot zurück.
 */
export async function importDatabaseFromFile(): Promise<Snapshot> {
  let bytes: Uint8Array

  if (isTauri()) {
    const { open } = await import('@tauri-apps/plugin-dialog')
    const { readFile } = await import('@tauri-apps/plugin-fs')
    const path = await open({
      multiple: false,
      filters: [{ name: 'SQLite-Datenbank', extensions: ['sqlite', 'db', 'sqlite3'] }],
    })
    if (!path) throw new UserCancelledError()
    bytes = await readFile(path as string)
  } else {
    bytes = await pickSqliteFile()
  }

  const api = await getApi()
  return api.importBytes(bytes)
}

/** Öffnet einen versteckten File-Input und liefert die Datei-Bytes. */
function pickSqliteFile(): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.sqlite,.db,.sqlite3,application/x-sqlite3,application/octet-stream'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        reject(new UserCancelledError())
        return
      }
      try {
        const buffer = await file.arrayBuffer()
        resolve(new Uint8Array(buffer))
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Datei konnte nicht gelesen werden'))
      }
    }
    input.click()
  })
}

/* ---------------- Tauri-Desktop: OPFS-Spiegelung ---------------- */

/** Löscht alle Nutzerdaten (Tabellen leeren + Seed neu). */
export async function resetAllData(): Promise<Snapshot> {
  const api = await getApi()
  return api.resetAll()
}

/**
 * True, wenn die App in einem Tauri-Desktop-Fenster läuft.
 * Tauri injiziert das globale `__TAURI_INTERNALS__`-Objekt.
 */
export function isTauri(): boolean {
  return typeof (globalThis as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__ !== 'undefined'
}

/**
 * Liefert den Ziel-Pfad der Desktop-Spiegelungsdatei (nur in Tauri
 * sinnvoll). In Browser-Umgebung wird null geliefert.
 */
export async function tauriMirrorPath(): Promise<string | null> {
  if (!isTauri()) return null
  try {
    const { appDataDir, join } = await import('@tauri-apps/api/path')
    const dir = await appDataDir()
    return await join(dir, 'learntrack-backup.sqlite3')
  } catch {
    return null
  }
}

/**
 * Spiegelt den aktuellen DB-Stand in eine Datei im App-Datenordner
 * (~/Library/Application Support/com.learntrack.app/…). Läuft nur in
 * Tauri; im Browser ist es bewusst ein No-Op. Fehler werden geschluckt —
 * die Desktop-Sicherung ist eine Bonus-Ebene, kein Blocker.
 */
export async function mirrorDatabaseNow(): Promise<void> {
  if (!isTauri()) return
  try {
    const bytes = await (await getApi()).exportBytes()
    const path = await tauriMirrorPath()
    if (!path) return
    const { writeFile, mkdir, BaseDirectory } = await import('@tauri-apps/plugin-fs')
    const { appDataDir } = await import('@tauri-apps/api/path')
    const dir = await appDataDir()
    await mkdir(dir, { recursive: true, baseDir: BaseDirectory.AppData }).catch(() => undefined)
    await writeFile(path, bytes)
  } catch {
    // still ignorieren — Spiegelung darf die App nie blockieren
  }
}