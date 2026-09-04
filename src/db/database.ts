/* ==========================================================================
   LearnTrack — Comlink-Client (Main-Thread-Seite)
   Lazy Singleton: erzeugt den Web Worker einmal, kapselt alle DB-Aufrufe
   als streng typisierte, asynchrone Methoden und bietet zusaetzlich die
   Datei-Helfer fuer Export (.sqlite-Download) und Import (Datei-Upload).
   ========================================================================== */

import * as Comlink from 'comlink'
import type { DbApi } from './sqlite.worker'
import type { InitResult, Snapshot, Stats } from '../types/domain'

/**
 * `import type` reicht hier: Wir erzeugen lediglich eine Comlink-Proxy-
 * Referenz und instanziieren den Worker ueber `new Worker(...)`.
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
  /** Oeffnet die DB (OPFS bevorzugt, Memory-Fallback) und liefert den Modus. */
  async init(): Promise<InitResult> {
    const api = await getApi()
    return api.init()
  },

  /** Laedt den kompletten Datenbestand (Phasen, Themen, Sessions). */
  async loadSnapshot(): Promise<Snapshot> {
    const api = await getApi()
    return api.loadSnapshot()
  },

  /** Aggregierte Zahlen fuer Statusbar/Header. */
  async getStats(): Promise<Stats> {
    const api = await getApi()
    return api.getStats()
  },

  /** Hakt ein Thema ab bzw. reaktiviert es (setzt done_at). */
  async setTopicDone(topicId: number, done: boolean): Promise<void> {
    const api = await getApi()
    await api.setTopicDone(topicId, done)
  },

  /** Speichert die Notiz eines Themas. */
  async setTopicNote(topicId: number, note: string): Promise<void> {
    const api = await getApi()
    await api.setTopicNote(topicId, note)
  },

  /** Bucht eine Lern-Session und gibt die neue Session-ID zurueck. */
  async addSession(topicId: number | null, minutes: number): Promise<number> {
    const api = await getApi()
    return api.addSession(topicId, minutes)
  },

  /** Loescht eine Session. */
  async deleteSession(sessionId: number): Promise<void> {
    const api = await getApi()
    await api.deleteSession(sessionId)
  },

  /** True, wenn persistente OPFS-Speicherung aktiv ist. */
  async isOpfs(): Promise<boolean> {
    const api = await getApi()
    return api.isOpfs()
  },
} as const

/* ---------------- Datei-Export / -Import (Main-Thread) ---------------- */

/**
 * Exportiert die Datenbank als .sqlite-Datei und loest den Download aus.
 * Der Dateiname enthaelt Datum/Uhrzeit zur besseren Unterscheidbarkeit.
 */
export async function exportDatabaseToFile(): Promise<void> {
  const api = await getApi()
  const bytes = await api.exportBytes()
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/x-sqlite3' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  a.href = url
  a.download = `learntrack-${stamp}.sqlite`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Oeffnet einen Datei-Dialog, liest eine .sqlite-Datei und importiert sie.
 * Gibt den aktualisierten Snapshot zurueck (zum sofortigen UI-Refresh).
 */
export async function importDatabaseFromFile(): Promise<Snapshot> {
  const bytes = await pickSqliteFile()
  const api = await getApi()
  return api.importBytes(bytes)
}

/** Oeffnet einen versteckten File-Input und liefert die Datei-Bytes. */
function pickSqliteFile(): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.sqlite,.db,.sqlite3,application/x-sqlite3,application/octet-stream'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        reject(new Error('Keine Datei ausgewaehlt'))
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

/** Loescht alle Nutzerdaten (Tabellen leeren + Seed neu). */
export async function resetAllData(): Promise<Snapshot> {
  const api = await getApi()
  return api.resetAll()
}

/**
 * True, wenn die App in einem Tauri-Desktop-Fenster laeuft.
 * Tauri injiziert das globale `__TAURI__`-Objekt.
 */
export function isTauri(): boolean {
  return typeof (globalThis as { __TAURI__?: unknown }).__TAURI__ !== 'undefined'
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
 * (~/Library/Application Support/com.learntrack.app/…). Laueft nur in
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
