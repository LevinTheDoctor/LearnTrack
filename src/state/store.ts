/* ==========================================================================
   LearnTrack — Zustand-Store
   Ein Zustand-Store hält den kompletten App-Zustand: Phasen, Knoten,
   Checklisten, Sessions, Statistik und UI-Auswahl. Komponenten lesen über
   Selektoren (nur die Slices, die sie wirklich brauchen — weniger
   Re-Renders als der alte monolithische Context). Änderungen werden
   sofort in die SQLite-DB (Web Worker) geschrieben.
   ========================================================================== */

import { create } from 'zustand'
import type { ChecklistItem, DbMode, Phase, Snapshot, Stats, StudySession, Topic } from '../types/domain'
import {
  databaseClient,
  exportDatabaseToFile,
  importDatabaseFromFile,
  resetAllData,
  mirrorDatabaseNow,
  UserCancelledError,
} from '../db/database'
import { computeLockedTopics, groupChecklistByTopic } from './progress'

/** Die drei Hauptansichten der App. */
export type AppViewId = 'lernen' | 'handbuch' | 'einstellungen'

/** Einstellbarer Theme-Modus (macOS-Konvention: System folgen). */
export type ThemeMode = 'system' | 'light' | 'dark'

export interface ProgressState {
  /** Lade-Flag bis zum ersten Snapshot. */
  isReady: boolean
  /** Persistenz-Modus der Datenbank. */
  dbMode: DbMode | null
  /** Fehler beim Initialisieren/Import/Export (UI-Meldung). */
  error: string | null

  /* ----- Daten ----- */
  phases: Phase[]
  topics: Topic[]
  checklist: ChecklistItem[]
  sessions: StudySession[]
  stats: Stats

  /* ----- UI-Auswahl ----- */
  selectedTopicId: number | null
  view: AppViewId
  searchQuery: string
  themeMode: ThemeMode

  /* ----- Aktionen ----- */
  selectTopic: (topicId: number | null) => void
  setView: (view: AppViewId) => void
  setSearchQuery: (query: string) => void
  setThemeMode: (mode: ThemeMode) => void
  toggleChecklistItem: (itemId: number, done: boolean) => Promise<void>
  saveNote: (topicId: number, note: string) => Promise<void>
  bookSession: (topicId: number | null, minutes: number) => Promise<void>
  removeSession: (sessionId: number) => Promise<void>
  exportDb: () => Promise<void>
  importDb: () => Promise<void>
  resetDb: () => Promise<void>

  /* ----- berechnete Felder (bei jedem relevanten Update neu gesetzt) ----- */
  overallPercent: number
  doneCount: number
}

/* ------------------------- Abgeleitete Selektoren ------------------------- */

/*
 * Selektoren, die neue Objekte/Maps zurückgeben, dürfen NICHT direkt an
 * useProgressStore gereicht werden: zustand vergleicht per Object.is und
 * ein frisch gebautes Map triggert sonst „Maximum update depth exceeded"
 * (React #185). Diese Selektoren werden mit useMemo/useShallow genutzt —
 * oder die Komponente wählt das Roh-Array und gruppiert selbst (memoisiert).
 */

/** Checklisten-Items je Knoten — NUR mit useMemo/shallow-Vergleich nutzen. */
export const selectChecklistByTopic = (s: ProgressState): Map<number, ChecklistItem[]> =>
  groupChecklistByTopic(s.checklist)

/** Knoten-Gruppierung je Phase — NUR mit useMemo-Vergleich nutzen. */
export const selectTopicsByPhase = (s: ProgressState): Map<number, Topic[]> => {
  const map = new Map<number, Topic[]>()
  for (const t of s.topics) {
    const list = map.get(t.phaseId)
    if (list) list.push(t)
    else map.set(t.phaseId, [t])
  }
  return map
}

/**
 * Sperrstatus je Knoten (dependsOn nicht erfüllt = gesperrt) — mit
 * useMemo/useShallow nutzen oder als berechnetes Feld lesen.
 */
export const selectLockedTopics = (s: ProgressState): Map<number, boolean> =>
  computeLockedTopics(s.topics)

/** Zuletzt ausgewählter Knoten oder null (stabil: Referenz aus topics). */
export const selectSelectedTopic = (s: ProgressState): Topic | null =>
  s.selectedTopicId !== null ? s.topics.find((t) => t.id === s.selectedTopicId) ?? null : null

/* ------------------------- Store anlegen ------------------------- */

const EMPTY_STATS: Stats = { totalMinutes: 0, weekMinutes: 0, streakDays: 0 }

/** Fehlermeldung aus unbekanntem Throw ableiten. */
function toErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof UserCancelledError) return ''
  if (err instanceof Error) return err.message
  return fallback
}

/** Nach jedem Schreibzugriff: Statistik neu laden + OPFS spiegeln. */
async function refreshAfterWrite(set: (partial: Partial<ProgressState>) => void): Promise<void> {
  const stats = await databaseClient.getStats()
  set({ stats })
  // Spiegelung bewusst ohne await — sie darf die UI nicht aufhalten.
  void mirrorDatabaseNow()
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  isReady: false,
  dbMode: null,
  error: null,
  phases: [],
  topics: [],
  checklist: [],
  sessions: [],
  stats: EMPTY_STATS,
  selectedTopicId: null,
  view: 'lernen',
  searchQuery: '',
  themeMode: 'system',
  overallPercent: 0,
  doneCount: 0,

  /* ---------------- Init (einmalig beim Boot) ---------------- */
  /* Wird von initStore() angestoßen, nicht beim Store-Creation. */

  /* ---------------- Aktionen ---------------- */

  selectTopic: (topicId) => set({ selectedTopicId: topicId }),

  setView: (view) => set({ view }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setThemeMode: (themeMode) => set({ themeMode }),

  toggleChecklistItem: async (itemId, done) => {
    // Optimistic Update: UI reagiert sofort, DB schreibt nach.
    const prev = get().checklist
    set({
      checklist: prev.map((i) =>
        i.id === itemId ? { ...i, isDone: done, doneAt: done ? new Date().toISOString() : null } : i,
      ),
    })
    try {
      await databaseClient.setChecklistItemDone(itemId, done)
      const snap = await databaseClient.loadSnapshot()
      set({ checklist: snap.checklist, topics: snap.topics, ...derivedFields(snap.checklist, snap.topics) })
      await refreshAfterWrite(set)
    } catch (err) {
      // Rollback bei Fehlschlag — UI zeigt nie einen falschen Zustand an.
      set({ checklist: prev, ...derivedFields(prev, get().topics), error: toErrorMessage(err, 'Abhaken fehlgeschlagen') })
    }
  },

  saveNote: async (topicId, note) => {
    const prev = get().topics
    set({ topics: prev.map((t) => (t.id === topicId ? { ...t, note } : t)) })
    try {
      await databaseClient.setTopicNote(topicId, note)
      await refreshAfterWrite(set)
    } catch (err) {
      set({ topics: prev, error: toErrorMessage(err, 'Notiz konnte nicht gespeichert werden') })
    }
  },

  bookSession: async (topicId, minutes) => {
    if (minutes <= 0) return
    try {
      await databaseClient.addSession(topicId, minutes)
      const snap = await databaseClient.loadSnapshot()
      set({ sessions: snap.sessions })
      await refreshAfterWrite(set)
    } catch (err) {
      set({ error: toErrorMessage(err, 'Zeit konnte nicht gebucht werden') })
    }
  },

  removeSession: async (sessionId) => {
    try {
      await databaseClient.deleteSession(sessionId)
      const snap = await databaseClient.loadSnapshot()
      set({ sessions: snap.sessions })
      await refreshAfterWrite(set)
    } catch (err) {
      set({ error: toErrorMessage(err, 'Buchung konnte nicht gelöscht werden') })
    }
  },

  exportDb: async () => {
    try {
      await exportDatabaseToFile()
    } catch (err) {
      const msg = toErrorMessage(err, 'Export fehlgeschlagen')
      if (msg !== '') set({ error: msg })
    }
  },

  importDb: async () => {
    try {
      const snap = await importDatabaseFromFile()
      applySnapshot(snap, set)
    } catch (err) {
      const msg = toErrorMessage(err, 'Import fehlgeschlagen')
      if (msg !== '') set({ error: msg })
    }
  },

  resetDb: async () => {
    try {
      const snap = await resetAllData()
      applySnapshot(snap, set)
    } catch (err) {
      set({ error: toErrorMessage(err, 'Zurücksetzen fehlgeschlagen') })
    }
  },
}))

/** Snapshot + Statistik in den Store übernehmen (Import/Reset/Init). */
function applySnapshot(
  snap: Snapshot,
  set: (partial: Partial<ProgressState>) => void,
): void {
  set({
    phases: snap.phases,
    topics: snap.topics,
    checklist: snap.checklist,
    sessions: snap.sessions,
    selectedTopicId: null,
    ...derivedFields(snap.checklist, snap.topics),
  })
  void databaseClient.getStats().then((stats) => set({ stats }))
}

/** Berechnete Felder (Fortschritt, erledigte Knoten) je Snapshot. */
function derivedFields(checklist: ChecklistItem[], topics: Topic[]): Partial<ProgressState> {
  const total = checklist.length
  const done = checklist.filter((i) => i.isDone).length
  return {
    overallPercent: total === 0 ? 0 : Math.round((done / total) * 100),
    doneCount: topics.filter((t) => t.isDone).length,
  }
}

/**
 * Initialisiert die DB einmalig beim App-Start und befüllt den Store.
 * Idempotent — mehrfacher Aufruf ist ein No-Op.
 */
let initStarted = false
export async function initStore(): Promise<void> {
  if (initStarted) return
  initStarted = true
  try {
    const result = await databaseClient.init()
    useProgressStore.setState({ dbMode: result.mode })
    const snap = await databaseClient.loadSnapshot()
    applySnapshot(snap, (partial) => useProgressStore.setState(partial))
    useProgressStore.setState({ isReady: true })
  } catch (err) {
    useProgressStore.setState({
      error: toErrorMessage(err, 'Datenbank konnte nicht initialisiert werden'),
      isReady: true,
    })
  }
}