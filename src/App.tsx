/* ==========================================================================
   LearnTrack — App
   Bootstrapping: ProgressProvider oeffnet die SQLite-DB im Web Worker
   (OPFS), rendert dann das JetBrains-aehnliche AppShell-Layout aus Header,
   Tab-Bar (Lernen / Handbuch / Einstellungen) und Statusbar.
   ========================================================================== */

import { useMemo, useState } from 'react'
import { ProgressProvider } from './state/ProgressContext'
import { useProgress } from './hooks/useProgress'
import { AppShell } from './components/AppShell/AppShell'
import { ToolWindowBar } from './components/ToolWindowBar/ToolWindowBar'
import { TabBar, type AppViewId } from './components/TabBar/TabBar'
import { SearchBox } from './components/SearchBox/SearchBox'
import { PhaseList } from './components/PhaseList/PhaseList'
import { TopicDetail } from './components/TopicDetail/TopicDetail'
import { HandbookView } from './components/HandbookView/HandbookView'
import { SettingsView } from './components/SettingsView/SettingsView'
import { StatusBar } from './components/StatusBar/StatusBar'
import { GUIDES, TOPIC_LESSONS } from './content'

export default function App() {
  return (
    <ProgressProvider>
      <LearnTrackApp />
    </ProgressProvider>
  )
}

/** Eigentliche Anwendung, sobald der Kontext steht. */
function LearnTrackApp() {
  const progress = useProgress()
  const [searchQuery, setSearchQuery] = useState('')
  const [view, setView] = useState<AppViewId>('lernen')

  /* Gewaehltes Thema + zugehoerige Phase + Inhalte aufloesen. */
  const selectedTopic = progress.selectedTopicId !== null ? progress.topicById.get(progress.selectedTopicId) ?? null : null
  const selectedPhase = selectedTopic !== null ? progress.phases.find((p) => p.id === selectedTopic.phaseId) ?? null : null
  const selectedPhaseTopics = useMemo(
    () => (selectedTopic === null ? [] : progress.topicsByPhase.get(selectedTopic.phaseId) ?? []),
    [selectedTopic, progress.topicsByPhase],
  )
  const selectedLesson = selectedTopic !== null ? TOPIC_LESSONS[selectedTopic.id] ?? null : null

  /* Zeitpunkt der letzten Speicherung fuer die Statusbar (aus Sessions + done_at). */
  const lastSavedAt = useMemo(() => deriveLastSaved(progress.sessions, progress.topics), [progress.sessions, progress.topics])

  if (!progress.isReady) return null // kurzer Ladezustand

  const sidebar =
    view === 'lernen' ? (
      <>
        <SearchBox value={searchQuery} onChange={setSearchQuery} />
        <PhaseList
          phases={progress.phases}
          topicsByPhase={progress.topicsByPhase}
          selectedTopicId={progress.selectedTopicId}
          searchQuery={searchQuery}
          onToggleTopic={progress.toggleTopic}
          onSelectTopic={progress.selectTopic}
        />
      </>
    ) : null

  const content =
    view === 'lernen' ? (
      <TopicDetail
        topic={selectedTopic}
        phase={selectedPhase}
        phaseTopics={selectedPhaseTopics}
        sessions={progress.sessions}
        lesson={selectedLesson}
        onToggleTopic={progress.toggleTopic}
        onSaveNote={progress.saveNote}
        onBookSession={progress.bookSession}
        onDeleteSession={progress.removeSession}
      />
    ) : view === 'handbuch' ? (
      <HandbookView guides={GUIDES} />
    ) : (
      <SettingsView
        dbMode={progress.dbMode}
        onExport={progress.exportDb}
        onImport={progress.importDb}
        onReset={progress.resetDb}
      />
    )

  return (
    <AppShell
      header={
        <ToolWindowBar
          overallPercent={progress.overallPercent}
          doneCount={progress.doneCount}
          totalCount={progress.totalCount}
          stats={progress.stats}
          onExport={progress.exportDb}
          onImport={progress.importDb}
        />
      }
      tabbar={<TabBar active={view} onSelect={setView} />}
      sidebar={sidebar}
      content={content}
      statusbar={
        <StatusBar
          dbMode={progress.dbMode}
          doneCount={progress.doneCount}
          totalCount={progress.totalCount}
          stats={progress.stats}
          lastSavedAt={lastSavedAt}
        />
      }
    />
  )
}

/** Leitet aus Sessions + done_at den juengsten Schreibzeitpunkt ab. */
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
