/* ==========================================================================
   LearnTrack — ProgressContext
   Ein einziger Provider haelt den kompletten App-Zustand im Speicher:
   Phasen, Themen, Sessions, Statistik und DB-Modus. UI-Komponenten lesen
   daraus; Aenderungen laufen ueber die Aktionen und werden sofort in die
   SQLite-DB (Web Worker) geschrieben.
   ========================================================================== */

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { DbMode, Phase, Snapshot, Stats, StudySession, Topic } from '../types/domain'
import { databaseClient, exportDatabaseToFile, importDatabaseFromFile, resetAllData, mirrorDatabaseNow } from '../db/database'

/* ------------------------- Context-Typ ------------------------- */

export interface ProgressState {
  /** Lade-Flag bis zum ersten Snapshot. */
  isReady: boolean
  /** Persistenz-Modus der Datenbank. */
  dbMode: DbMode | null
  /** Fehler beim Initialisieren/Import/Export (kurze UI-Meldung). */
  error: string | null

  phases: Phase[]
  topics: Topic[]
  sessions: StudySession[]
  stats: Stats

  /** Zuletzt ausgewaehltes Thema (Detailansicht rechts). */
  selectedTopicId: number | null

  /* ----- abgeleitete, memoisierte Werte ----- */
  topicsByPhase: Map<number, Topic[]>
  topicById: Map<number, Topic>
  doneCount: number
  totalCount: number
  overallPercent: number

  /* ----- Aktionen ----- */
  selectTopic: (topicId: number | null) => void
  toggleTopic: (topicId: number, done: boolean) => Promise<void>
  saveNote: (topicId: number, note: string) => Promise<void>
  bookSession: (topicId: number | null, minutes: number) => Promise<void>
  removeSession: (sessionId: number) => Promise<void>
  exportDb: () => Promise<void>
  importDb: () => Promise<void>
  resetDb: () => Promise<void>
}

/* ------------------------- Context anlegen ------------------------- */

export const ProgressContext = createContext<ProgressState | null>(null)

/* ------------------------- Provider ------------------------- */

const EMPTY_STATS: Stats = { totalMinutes: 0, weekMinutes: 0, streakDays: 0 }

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false)
  const [dbMode, setDbMode] = useState<DbMode | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [snapshot, setSnapshot] = useState<Snapshot>({ phases: [], topics: [], sessions: [] })
  const [stats, setStats] = useState<Stats>(EMPTY_STATS)
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null)

  /* Laedt Snapshot + Statistik neu aus dem Worker. Anschliessend wird im
     Tauri-Kontext die OPFS-DB zusaetzlich als Datei gespiegelt (No-Op im
     Browser). */
  const refresh = useCallback(async () => {
    const snap = await databaseClient.loadSnapshot()
    const s = await databaseClient.getStats()
    setSnapshot(snap)
    setStats(s)
    // Spiegelung bewusst ohne await — sie darf die UI nicht aufhalten.
    void mirrorDatabaseNow()
  }, [])

  /* Initiales Oeffnen der DB beim App-Start. */
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const result = await databaseClient.init()
        if (cancelled) return
        setDbMode(result.mode)
        await refresh()
        if (!cancelled) setIsReady(true)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Datenbank konnte nicht initialisiert werden')
          setIsReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [refresh])

  /* ------------------------- Aktionen ------------------------- */

  const selectTopic = useCallback((topicId: number | null) => {
    setSelectedTopicId(topicId)
  }, [])

  /** Hakt ein Thema ab/reaktiviert es und laedt Statistik neu. */
  const toggleTopic = useCallback(
    async (topicId: number, done: boolean) => {
      await databaseClient.setTopicDone(topicId, done)
      await refresh()
    },
    [refresh],
  )

  /** Speichert die Notiz eines Themas (nur Topic-Daten neu laden reicht). */
  const saveNote = useCallback(
    async (topicId: number, note: string) => {
      await databaseClient.setTopicNote(topicId, note)
      await refresh()
    },
    [refresh],
  )

  /** Bucht gelernte Minuten und aktualisiert Statistik/Streak. */
  const bookSession = useCallback(
    async (topicId: number | null, minutes: number) => {
      if (minutes <= 0) return
      await databaseClient.addSession(topicId, minutes)
      await refresh()
    },
    [refresh],
  )

  /** Loescht eine Session (Korrektur). */
  const removeSession = useCallback(
    async (sessionId: number) => {
      await databaseClient.deleteSession(sessionId)
      await refresh()
    },
    [refresh],
  )

  /** Exportiert die DB als .sqlite-Download. */
  const exportDb = useCallback(async () => {
    try {
      await exportDatabaseToFile()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export fehlgeschlagen')
    }
  }, [])

  /** Importiert eine .sqlite-Datei und laedt alles neu. */
  const importDb = useCallback(async () => {
    try {
      const snap = await importDatabaseFromFile()
      setSnapshot(snap)
      const s = await databaseClient.getStats()
      setStats(s)
      setSelectedTopicId(null)
    } catch (err) {
      // Abbruch durch Nutzer ist okay und kein Fehler.
      if (err instanceof Error && err.message !== 'Keine Datei ausgewaehlt') {
        setError(err.message)
      }
    }
  }, [])

  /** Setzt die komplette Datenbank zurueck und laedt den Seed neu. */
  const resetDb = useCallback(async () => {
    try {
      const snap = await resetAllData()
      setSnapshot(snap)
      const s = await databaseClient.getStats()
      setStats(s)
      setSelectedTopicId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Zuruecksetzen fehlgeschlagen')
    }
  }, [])

  /* ------------------------- abgeleitete Werte ------------------------- */

  const topicById = useMemo(() => {
    const map = new Map<number, Topic>()
    for (const t of snapshot.topics) map.set(t.id, t)
    return map
  }, [snapshot.topics])

  const topicsByPhase = useMemo(() => {
    const map = new Map<number, Topic[]>()
    for (const t of snapshot.topics) {
      const list = map.get(t.phaseId)
      if (list) list.push(t)
      else map.set(t.phaseId, [t])
    }
    return map
  }, [snapshot.topics])

  const doneCount = useMemo(() => snapshot.topics.filter((t) => t.isDone).length, [snapshot.topics])
  const totalCount = snapshot.topics.length
  const overallPercent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100)

  /* ------------------------- Context-Wert ------------------------- */

  const value = useMemo<ProgressState>(
    () => ({
      isReady,
      dbMode,
      error,
      phases: snapshot.phases,
      topics: snapshot.topics,
      sessions: snapshot.sessions,
      stats,
      selectedTopicId,
      topicsByPhase,
      topicById,
      doneCount,
      totalCount,
      overallPercent,
      selectTopic,
      toggleTopic,
      saveNote,
      bookSession,
      removeSession,
      exportDb,
      importDb,
      resetDb,
    }),
    [
      isReady,
      dbMode,
      error,
      snapshot,
      stats,
      selectedTopicId,
      topicsByPhase,
      topicById,
      doneCount,
      totalCount,
      overallPercent,
      selectTopic,
      toggleTopic,
      saveNote,
      bookSession,
      removeSession,
      exportDb,
      importDb,
      resetDb,
    ],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
