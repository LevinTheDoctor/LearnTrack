import { useMemo, useState } from 'react'
import type { Phase, Topic } from '../../types/domain'
import { TopicItem } from '../TopicItem/TopicItem'
import styles from './PhaseList.module.css'

interface PhaseListProps {
  phases: Phase[]
  topicsByPhase: Map<number, Topic[]>
  selectedTopicId: number | null
  /** Suchtext: leer = alle anzeigen, sonst live filtern. */
  searchQuery: string
  onToggleTopic: (topicId: number, done: boolean) => void
  onSelectTopic: (topicId: number) => void
}

/**
 * Linke, aufklappbare Liste: Pro Phase eine Zeile mit Chevron, Titel,
 * Fortschritts-Badge (x/y) und Wochenschaetzung; darunter eingerueckt
 * die TopicItems. Live-Suche blendet nicht passende Phasen/Topics aus.
 */
export function PhaseList({
  phases,
  topicsByPhase,
  selectedTopicId,
  searchQuery,
  onToggleTopic,
  onSelectTopic,
}: PhaseListProps) {
  // Auf-/Zuklapp-Zustand je Phase. Wir merken uns geschlossene IDs,
  // Initialzustand: die Phase mit dem ersten offenen Thema ist offen.
  const [collapsedPhaseIds, setCollapsedPhaseIds] = useState<Set<number>>(new Set())

  const togglePhase = (phaseId: number) => {
    setCollapsedPhaseIds((prev) => {
      const next = new Set(prev)
      if (next.has(phaseId)) next.delete(phaseId)
      else next.add(phaseId)
      return next
    })
  }

  const query = searchQuery.trim().toLowerCase()
  const isFiltering = query.length > 0

  /* Gefilterte, sichtbare Topics je Phase berechnen (memoisiert). */
  const visibleTopicsByPhase = useMemo(() => {
    const map = new Map<number, Topic[]>()
    for (const [phaseId, topics] of topicsByPhase) {
      if (!isFiltering) {
        map.set(phaseId, topics)
        continue
      }
      const filtered = topics.filter((t) => t.title.toLowerCase().includes(query))
      map.set(phaseId, filtered)
    }
    return map
  }, [topicsByPhase, isFiltering, query])

  /* Beim ersten Rendern alle Phasen zuklappen, die vollstaendig erledigt sind;
     beim Suchen alles aufklappen. */
  const effectiveCollapsed = isFiltering ? new Set<number>() : collapsedPhaseIds

  const anyVisible = phases.some((p) => (visibleTopicsByPhase.get(p.id)?.length ?? 0) > 0)

  return (
    <div className={styles.root}>
      {!anyVisible && isFiltering && (
        <div className={styles.empty}>Kein Thema gefunden fuer „{searchQuery}".</div>
      )}

      {phases.map((phase) => {
        const allTopics = topicsByPhase.get(phase.id) ?? []
        const visibleTopics = visibleTopicsByPhase.get(phase.id) ?? []
        if (isFiltering && visibleTopics.length === 0) return null

        const doneInPhase = allTopics.filter((t) => t.isDone).length
        const collapsed = effectiveCollapsed.has(phase.id)

        return (
          <div key={phase.id} className={styles.phaseBlock}>
            {/* Phasen-Zeile */}
            <div
              className={styles.phaseRow}
              role="button"
              tabIndex={0}
              onClick={() => togglePhase(phase.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  togglePhase(phase.id)
                }
              }}
            >
              <svg className={styles.chevron} aria-hidden="true">
                <use href={collapsed ? '/icons.svg#icon-chevron-right' : '/icons.svg#icon-chevron-down'} />
              </svg>
              <span className={styles.phaseTitle}>{phase.title}</span>
              <span className={styles.phaseMeta}>
                <span className={styles.weeks}>{phase.estimateWeeks} W</span>
                <span className={styles.count}>
                  {doneInPhase}/{allTopics.length}
                </span>
              </span>
            </div>

            {/* Topics (verschachtelt, eingerueckt) */}
            {!collapsed &&
              visibleTopics.map((topic) => (
                <TopicItem
                  key={topic.id}
                  topic={topic}
                  indent={18}
                  isSelected={topic.id === selectedTopicId}
                  onToggle={onToggleTopic}
                  onSelect={onSelectTopic}
                />
              ))}
          </div>
        )
      })}
    </div>
  )
}
