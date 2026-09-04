import { useMemo, useState } from 'react'
import type { Topic } from '../../types/domain'
import { useProgressStore } from '../../state/store'
import { ROADMAP_PHASES } from '../../data/roadmap'
import { computeLockedTopics, topicProgress } from '../../state/progress'
import { TopicItem } from '../TopicItem/TopicItem'
import styles from './PhaseList.module.css'

interface PhaseListProps {
  topics: Topic[]
  selectedTopicId: number | null
  /** Suchtext: leer = alle anzeigen, sonst live filtern. */
  searchQuery: string
  /** Checklisten-Item umschalten (Fortschrittsquelle). */
  onToggleItem: (itemId: number, done: boolean) => void
  /** Zeilen-Klick: Knoten in der Detailansicht anzeigen. */
  onSelectTopic: (topicId: number) => void
}

/**
 * Linke, aufklappbare Liste: Pro Phase eine Zeile mit Chevron, Titel,
 * Fortschritts-Badge (aus Checklisten) und Stundenschätzung; darunter
 * eingerückt die TopicItems. Live-Suche blendet nicht passende Phasen/
 * Topics aus. Sperrlogik: Knoten mit unerfüllten dependsOn werden als
 * gesperrt dargestellt.
 */
export function PhaseList({
  topics,
  selectedTopicId,
  searchQuery,
  onToggleItem,
  onSelectTopic,
}: PhaseListProps) {
  // Auf-/Zuklapp-Zustand je Phase. Wir merken uns geschlossene IDs.
  const [collapsedPhaseIds, setCollapsedPhaseIds] = useState<Set<number>>(new Set())

  const checklist = useProgressStore((s) => s.checklist)

  /* Sperrstatus aus dem Roh-Array ableiten — memoisiert, damit der
     Selektor nicht bei jedem Aufruf eine neue Map baut (React #185). */
  const lockedTopics = useMemo(
    () => computeLockedTopics(topics),
    [topics],
  )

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

  /* Gefilterte, sichtbare Topics je Phase (memoisiert). Suche über Titel. */
  const topicsByPhase = useMemo(() => {
    const map = new Map<number, Topic[]>()
    for (const t of topics) {
      if (isFiltering && !t.title.toLowerCase().includes(query)) continue
      const list = map.get(t.phaseId)
      if (list) list.push(t)
      else map.set(t.phaseId, [t])
    }
    return map
  }, [topics, isFiltering, query])

  /* Beim Suchen alles aufklappen. */
  const effectiveCollapsed = isFiltering ? new Set<number>() : collapsedPhaseIds

  const anyVisible = ROADMAP_PHASES.some((p) => (topicsByPhase.get(p.id)?.length ?? 0) > 0)

  return (
    <div className={styles.root}>
      {!anyVisible && isFiltering && (
        <div className={styles.empty}>Kein Thema gefunden für „{searchQuery}".</div>
      )}

      {ROADMAP_PHASES.map((phase) => {
        const allTopics = topics.filter((t) => t.phaseId === phase.id)
        const visibleTopics = topicsByPhase.get(phase.id) ?? []
        if (isFiltering && visibleTopics.length === 0) return null

        /* Phasen-Fortschritt aus den Checklisten ihrer Knoten. */
        const topicIds = new Set(allTopics.map((t) => t.id))
        const progress = topicProgress(checklist.filter((i) => topicIds.has(i.topicId)))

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
              <span className={styles.phaseTitle}>{`Phase ${phase.id + 1} — ${phase.title}`}</span>
              <span className={styles.phaseMeta}>
                <span className={styles.weeks}>{progress.percent}&thinsp;%</span>
                <span className={styles.count}>
                  {progress.done}/{progress.total}
                </span>
              </span>
            </div>

            {/* Topics (verschachtelt, eingerückt) */}
            {!collapsed &&
              visibleTopics.map((topic) => (
                <TopicItem
                  key={topic.id}
                  topic={topic}
                  indent={18}
                  isSelected={topic.id === selectedTopicId}
                  isLocked={lockedTopics.get(topic.id) ?? false}
                  checklist={checklist.filter((i) => i.topicId === topic.id)}
                  onToggleItem={onToggleItem}
                  onSelect={onSelectTopic}
                />
              ))}
          </div>
        )
      })}
    </div>
  )
}