/* ==========================================================================
   LearnTrack — App
   Bootstrapping: der Zustand-Store öffnet die SQLite-DB im Web Worker
   (OPFS), rendert dann das AppShell-Layout aus Header, Tab-Bar
   (Lernen / Handbuch / Einstellungen) und Statusbar. Globale Shortcuts:
   ⌘K Suche, ⌘, Einstellungen (macOS-Konventionen).
   ========================================================================== */

import { useEffect, useMemo } from 'react'
import { useProgressStore, initStore } from './state/store'
import { AppShell } from './components/AppShell/AppShell'
import { ToolWindowBar } from './components/ToolWindowBar/ToolWindowBar'
import { TabBar } from './components/TabBar/TabBar'
import { SearchBox } from './components/SearchBox/SearchBox'
import { PhaseList } from './components/PhaseList/PhaseList'
import { TopicDetail } from './components/TopicDetail/TopicDetail'
import { HandbookView } from './components/HandbookView/HandbookView'
import { SettingsView } from './components/SettingsView/SettingsView'
import { StatusBar } from './components/StatusBar/StatusBar'
import { useTheme } from './hooks/useTheme'
import { GUIDES, TOPIC_LESSONS } from './content'

/** Startet die DB-Initialisierung einmalig. */
void initStore()

export default function App() {
  const isReady = useProgressStore((s) => s.isReady)
  const error = useProgressStore((s) => s.error)
  const view = useProgressStore((s) => s.view)
  const searchQuery = useProgressStore((s) => s.searchQuery)
  const selectedTopicId = useProgressStore((s) => s.selectedTopicId)
  const topics = useProgressStore((s) => s.topics)
  const phases = useProgressStore((s) => s.phases)
  const checklist = useProgressStore((s) => s.checklist)
  const sessions = useProgressStore((s) => s.sessions)
  const dbMode = useProgressStore((s) => s.dbMode)
  const stats = useProgressStore((s) => s.stats)
  const overallPercent = useProgressStore((s) => s.overallPercent)
  const doneCount = useProgressStore((s) => s.doneCount)
  const totalCount = useProgressStore((s) => s.topics.length)
  const exportDb = useProgressStore((s) => s.exportDb)
  const importDb = useProgressStore((s) => s.importDb)
  const resetDb = useProgressStore((s) => s.resetDb)
  const setView = useProgressStore((s) => s.setView)
  const setSearchQuery = useProgressStore((s) => s.setSearchQuery)
  const selectTopic = useProgressStore((s) => s.selectTopic)
  const toggleChecklistItem = useProgressStore((s) => s.toggleChecklistItem)
  const saveNote = useProgressStore((s) => s.saveNote)
  const bookSession = useProgressStore((s) => s.bookSession)
  const removeSession = useProgressStore((s) => s.removeSession)

  /* Dark/Light: System folgen + manuelles Override. */
  useTheme()

  /* ⌘, öffnet Einstellungen; ⌘K springt in die Suche (macOS-Konvention). */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.metaKey) return
      if (e.key === ',') {
        e.preventDefault()
        setView('einstellungen')
      } else if (e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setView('lernen')
        document.querySelector<HTMLInputElement>('input[aria-label="Thema suchen"]')?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setView])

  /* Gewähltes Thema + zugehörige Phase + Inhalte auflösen. */
  const selectedTopic = useMemo(
    () => (selectedTopicId !== null ? topics.find((t) => t.id === selectedTopicId) ?? null : null),
    [selectedTopicId, topics],
  )
  const selectedPhase = useMemo(
    () => (selectedTopic !== null ? phases.find((p) => p.id === selectedTopic.phaseId) ?? null : null),
    [selectedTopic, phases],
  )
  const selectedPhaseTopics = useMemo(
    () => (selectedTopic === null ? [] : topics.filter((t) => t.phaseId === selectedTopic.phaseId)),
    [selectedTopic, topics],
  )
  const selectedLesson = selectedTopic !== null ? TOPIC_LESSONS[selectedTopic.id] ?? null : null

  /* Zeitpunkt der letzten Speicherung für die Statusbar. */
  const lastSavedAt = useMemo(
    () => deriveLastSaved(sessions, topics),
    [sessions, topics],
  )

  /* Fehler sichtbar machen statt still leer: Die Statusbar zeigt sie
     bereits; bei init-Fehlern (isReady ohne Daten) hier eine Meldung. */
  const showError = error !== null && error !== ''

  if (!isReady) {
    return (
      <div style={{ height: '100vh', display: 'grid', placeItems: 'center' }}>
        <span>Datenbank wird geöffnet …</span>
      </div>
    )
  }

  if (showError && topics.length === 0) {
    return (
      <div style={{ height: '100vh', display: 'grid', placeItems: 'center', padding: 'var(--space-6)' }}>
        <div style={{ maxWidth: '60ch', color: 'var(--text-default)' }}>
          <h1 style={{ color: 'var(--accent-red)', fontSize: 'var(--font-size-h1)', marginBottom: 'var(--space-3)' }}>
            Die Datenbank konnte nicht geladen werden
          </h1>
          <p style={{ marginBottom: 'var(--space-2)' }}>{error}</p>
          <p style={{ color: 'var(--text-muted)' }}>
            Versuche die App neu zu starten. Falls der Fehler bestehen bleibt, melde ihn über das Repository.
          </p>
        </div>
      </div>
    )
  }

  const sidebar =
    view === 'lernen' ? (
      <>
        <SearchBox value={searchQuery} onChange={setSearchQuery} />
        <PhaseList
          topics={topics}
          selectedTopicId={selectedTopicId}
          searchQuery={searchQuery}
          onToggleItem={toggleChecklistItem}
          onSelectTopic={selectTopic}
        />
      </>
    ) : null

  const content =
    view === 'lernen' ? (
      <TopicDetail
        topic={selectedTopic}
        phase={selectedPhase}
        phaseTopics={selectedPhaseTopics}
        checklist={checklist}
        sessions={sessions}
        lesson={selectedLesson}
        onToggleItem={toggleChecklistItem}
        onSaveNote={saveNote}
        onBookSession={bookSession}
        onDeleteSession={removeSession}
      />
    ) : view === 'handbuch' ? (
      <HandbookView guides={GUIDES} />
    ) : (
      <SettingsView
        dbMode={dbMode}
        onExport={exportDb}
        onImport={importDb}
        onReset={resetDb}
      />
    )

  return (
    <AppShell
      header={
        <ToolWindowBar
          overallPercent={overallPercent}
          doneCount={doneCount}
          totalCount={totalCount}
          stats={stats}
          onExport={exportDb}
          onImport={importDb}
        />
      }
      tabbar={<TabBar active={view} onSelect={setView} />}
      sidebar={sidebar}
      content={content}
      statusbar={
        <StatusBar
          dbMode={dbMode}
          doneCount={doneCount}
          totalCount={totalCount}
          stats={stats}
          lastSavedAt={lastSavedAt}
        />
      }
    />
  )
}

/** Leitet aus Sessions + done_at den jüngsten Schreibzeitpunkt ab. */
function deriveLastSaved(sessions: { loggedAt: string }[], topics: { doneAt: string | null }[]): Date | null {
  let latest = 0
  for (const s of sessions) {
    const t = new Date(s.loggedAt).getTime()
    if (t > latest) latest = t
  }
  for (const t of topics) {
    if (t.doneAt === null) continue
    const ts = new Date(t.doneAt).getTime()
    if (ts > latest) latest = ts
  }
  return latest > 0 ? new Date(latest) : null
}