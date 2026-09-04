/* Tests: Fortschrittslogik & Sperrlogik (state/progress.ts) */

import { describe, expect, it } from 'vitest'
import type { ChecklistItem, Topic } from '../types/domain'
import {
  aggregateProgress,
  computeLockedTopics,
  groupChecklistByTopic,
  overallPercent,
  topicProgress,
} from './progress'

function item(id: number, topicId: number, position: number, isDone: boolean): ChecklistItem {
  return { id, topicId, position, text: `Item ${id}`, isDone, doneAt: null }
}

function topic(id: number, isDone: boolean): Topic {
  return { id, phaseId: 0, title: `T${id}`, isDone, isMiniProject: false, note: '', doneAt: null }
}

describe('topicProgress', () => {
  it('zählt erledigte Items und rundet korrekt', () => {
    const items = [item(1, 100, 0, true), item(2, 100, 1, true), item(3, 100, 2, false)]
    expect(topicProgress(items)).toEqual({ done: 2, total: 3, percent: 67 })
  })

  it('liefert 0/0/0 bei leerer Liste (kein NaN)', () => {
    expect(topicProgress([])).toEqual({ done: 0, total: 0, percent: 0 })
  })

  it('liefert 100 %, wenn alle abgehakt sind', () => {
    const items = [item(1, 100, 0, true), item(2, 100, 1, true)]
    expect(topicProgress(items).percent).toBe(100)
  })
})

describe('aggregateProgress', () => {
  it('aggregiert nur Items der gegebenen Knoten', () => {
    const items = [
      item(1, 101, 0, true),
      item(2, 101, 1, false),
      item(3, 102, 0, true),
      item(4, 999, 0, false), // fremder Topic
    ]
    const result = aggregateProgress(items, new Set([101, 102]))
    expect(result).toEqual({ done: 2, total: 3, percent: 67 })
  })
})

describe('overallPercent', () => {
  it('berechnet den Gesamt-Fortschritt aus allen Items', () => {
    const items = [item(1, 101, 0, true), item(2, 102, 0, true), item(3, 103, 0, false), item(4, 104, 0, false)]
    expect(overallPercent(items)).toBe(50)
  })

  it('liefert 0 bei keiner Checkliste', () => {
    expect(overallPercent([])).toBe(0)
  })
})

describe('groupChecklistByTopic', () => {
  it('gruppiert Items je Knoten und erhält die Reihenfolge', () => {
    const items = [item(1001, 100, 1, false), item(1000, 100, 0, false), item(2000, 200, 0, false)]
    const map = groupChecklistByTopic(items)
    expect(map.get(100)?.map((i) => i.position)).toEqual([1, 0]) // Eingabereihenfolge
    expect(map.get(200)?.length).toBe(1)
  })
})

describe('computeLockedTopics', () => {
  it('sperrt Knoten, deren dependsOn nicht erledigt ist', () => {
    // 102 hängt an 101 (per roadmap.ts): wenn 101 offen → 102 gesperrt.
    const topics = [topic(101, false), topic(102, false), topic(201, false)]
    const locked = computeLockedTopics(topics)
    expect(locked.get(102)).toBe(true)
  })

  it('entsperrt Knoten, deren dependsOn vollständig erledigt ist', () => {
    const topics = [topic(101, true), topic(102, false)]
    const locked = computeLockedTopics(topics)
    expect(locked.get(102)).toBe(false)
  })

  it('lässt Knoten ohne dependsOn offen (nur die Phase-1-Einstiegsknoten)', () => {
    const topics = [topic(201, false)] // Werkzeuge-Einstieg, dependsOn: []
    const locked = computeLockedTopics(topics)
    expect(locked.get(201)).toBe(false)
  })

  it('verhindert Zyklen nicht rückwirkend: erledigter Blocker entsperrt', () => {
    const topics = [topic(101, true), topic(102, true), topic(103, false)]
    const locked = computeLockedTopics(topics)
    expect(locked.get(103)).toBe(false)
  })
})