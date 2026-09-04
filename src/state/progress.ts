/* ==========================================================================
   LearnTrack — Fortschrittslogik (rein, testbar)
   Fortschritt berechnet sich ausschließlich aus abgehakten Checklisten-
   Items — es gibt keine zweite Statusquelle, die auseinanderlaufen kann.
   Die Sperrlogik (dependsOn) gehört ebenfalls hierher.
   ========================================================================== */

import type { ChecklistItem, Topic } from '../types/domain'
import { NODE_BY_ID, type RoadmapNode } from '../data/roadmap'

/** Fortschritt eines Knotens: erledigt / gesamt Checklisten-Items. */
export interface TopicProgress {
  done: number
  total: number
  percent: number
}

/** Fortschritt aus den Checklisten-Items eines Knotens berechnen. */
export function topicProgress(items: ChecklistItem[]): TopicProgress {
  const total = items.length
  const done = items.filter((i) => i.isDone).length
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

/** Aggregierter Fortschritt über mehrere Knoten (Phase oder gesamt). */
export function aggregateProgress(items: ChecklistItem[], topicIds: ReadonlySet<number>): TopicProgress {
  const relevant = items.filter((i) => topicIds.has(i.topicId))
  return topicProgress(relevant)
}

/**
 * Sperrstatus eines Knotens: gesperrt, solange mindestens ein
 * dependsOn-Knoten nicht vollständig abgehakt ist. Gesperrte Knoten
 * bleiben sichtbar (erreichbar zum Lesen), lassen sich aber nicht
 * abhaken.
 */
export function computeLockedTopics(
  topics: Topic[],
  checklist: ChecklistItem[],
): Map<number, boolean> {
  const itemsByTopic = groupChecklistByTopic(checklist)
  const doneTopics = new Set(topics.filter((t) => t.isDone).map((t) => t.id))

  const locked = new Map<number, boolean>()
  for (const topic of topics) {
    const node: RoadmapNode | undefined = NODE_BY_ID.get(topic.id)
    const blockers = node === undefined ? [] : node.dependsOn
    locked.set(topic.id, blockers.some((d) => !doneTopics.has(d)))
  }
  return locked
}

/** Checklisten-Items je Knoten gruppieren (Reihenfolge = Position). */
export function groupChecklistByTopic(checklist: ChecklistItem[]): Map<number, ChecklistItem[]> {
  const map = new Map<number, ChecklistItem[]>()
  for (const item of checklist) {
    const list = map.get(item.topicId)
    if (list) list.push(item)
    else map.set(item.topicId, [item])
  }
  return map
}

/** Gesamt-Fortschritt in Prozent (0..100), aus allen Items. */
export function overallPercent(items: ChecklistItem[]): number {
  return topicProgress(items).percent
}