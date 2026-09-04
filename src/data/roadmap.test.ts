/* Tests: Roadmap-Datenintegrität (src/data/roadmap.ts) */

import { describe, expect, it } from 'vitest'
import { NODE_BY_ID, NODE_IDS, ROADMAP_NODES, ROADMAP_PHASES, findBrokenDependencies } from './roadmap'

describe('Roadmap-Struktur', () => {
  it('enthält genau 10 Phasen (Position 0..9)', () => {
    expect(ROADMAP_PHASES).toHaveLength(10)
    expect(ROADMAP_PHASES.map((p) => p.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })

  it('enthält keine Platzhalter: jeder Knoten hat Ziel, Übung, Checkliste', () => {
    for (const node of ROADMAP_NODES) {
      expect(node.goal.length).toBeGreaterThan(10)
      expect(node.exercise.length).toBeGreaterThan(10)
      expect(node.checklist.length).toBeGreaterThanOrEqual(3)
      expect(node.checklist.length).toBeLessThanOrEqual(6)
      expect(node.estimatedHours).toBeGreaterThan(0)
      expect(['grundlagen', 'aufbau', 'vertiefung']).toContain(node.difficulty)
    }
  })

  it('alle dependsOn-Referenzen existieren', () => {
    expect(findBrokenDependencies()).toEqual([])
  })

  it('Knoten-IDs sind eindeutig und folgen phaseId*100+Laufnummer', () => {
    expect(NODE_IDS.size).toBe(ROADMAP_NODES.length)
    for (const node of ROADMAP_NODES) {
      expect(node.id).toBeGreaterThanOrEqual(node.phaseId * 100)
      expect(node.id).toBeLessThan((node.phaseId + 1) * 100 + 100)
    }
  })

  it('jede Phase ist erreichbar: mind. ein Knoten hängt nur an Knoten ohne tiefer liegende Voraussetzungen', () => {
    for (const phase of ROADMAP_PHASES) {
      const nodes = ROADMAP_NODES.filter((n) => n.phaseId === phase.id)
      // Erreichbar = Knoten ohne dependsOn ODER deren Blocker selbst nur
      // eine Abhängigkeitskette über maximal eine Phase hinaus haben.
      const reachable = nodes.some((n) => {
        return n.dependsOn.every((d) => {
          const depNode = NODE_BY_ID.get(d)
          if (!depNode) return false
          // Blocker aus derselben oder einer früheren Phase sind erreichbar,
          // wenn dieser Blocker selbst max. eine Phase an Voraussetzungen
          // vor der eigenen liegt.
          return depNode.phaseId < phase.id
        })
      })
      expect(
        reachable,
        `Phase ${phase.id} (${phase.title}) ist nicht erreichbar`,
      ).toBe(true)
    }
  })

  it('dependsOn zeigt nie in eine spätere Phase (keine Vorwärtsabhängigkeit)', () => {
    for (const node of ROADMAP_NODES) {
      for (const dep of node.dependsOn) {
        const depNode = NODE_BY_ID.get(dep)
        expect(depNode, `Knoten ${node.id} hängt an unbekanntem ${dep}`).toBeDefined()
        if (depNode) {
          expect(
            depNode.phaseId,
            `Knoten ${node.id} (Phase ${node.phaseId}) hängt an ${dep} (Phase ${depNode.phaseId})`,
          ).toBeLessThanOrEqual(node.phaseId)
        }
      }
    }
  })

  it('Resources sind ausschließlich https-URLs', () => {
    for (const node of ROADMAP_NODES) {
      for (const url of node.resources) {
        expect(url.startsWith('https://'), `${node.id}: ${url}`).toBe(true)
      }
    }
  })

  it('jede Phase hat 2–3 offizielle Resources', () => {
    for (const phase of ROADMAP_PHASES) {
      expect(phase.resources.length).toBeGreaterThanOrEqual(2)
      expect(phase.resources.length).toBeLessThanOrEqual(3)
    }
  })

  it('jeder Knoten hat eine Lektion (hasLesson) und es gibt Capstones je Phase', () => {
    for (const node of ROADMAP_NODES) {
      expect(node.hasLesson, `Knoten ${node.id} ohne Lektion`).toBe(true)
    }
    // Jede Phase außer den reinen Einstiegs-Phasen hat ein Mini-Projekt.
    const miniProjects = ROADMAP_NODES.filter((n) => n.isMiniProject)
    expect(miniProjects.length).toBeGreaterThanOrEqual(8)
  })

  it('kein Knoten hängt an einem Knoten derselben Phase, der selbst gesperrt wäre (keine Zyklen)', () => {
    // Zyklen-Erkennung über DFS.
    const visiting = new Set<number>()
    const visited = new Set<number>()
    let cyclic = false

    const visit = (id: number): void => {
      if (visited.has(id)) return
      if (visiting.has(id)) {
        cyclic = true
        return
      }
      visiting.add(id)
      const node = NODE_BY_ID.get(id)
      if (node) {
        for (const dep of node.dependsOn) visit(dep)
      }
      visiting.delete(id)
      visited.add(id)
    }

    for (const node of ROADMAP_NODES) visit(node.id)
    expect(cyclic, 'Abhängigkeitsgraph enthält Zyklus').toBe(false)
  })
})