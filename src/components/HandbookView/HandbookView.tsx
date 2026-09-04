import { useMemo, useState } from 'react'
import type { Guide } from '../../content/types'
import { Markdown } from '../Markdown/Markdown'
import styles from './HandbookView.module.css'

interface HandbookViewProps {
  /** Alle verfuegbaren Handbuch-Seiten. */
  guides: Guide[]
}

/**
 * Handbuch-Tab: links die Liste der Guides, rechts die gewaehlte Seite als
 * gerendertes Markdown. Ohne Auswahl wird eine Karten-Uebersicht gezeigt.
 */
export function HandbookView({ guides }: HandbookViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = guides.find((g) => g.id === selectedId) ?? null

  /* Inhaltsverzeichnis aus ##-Ueberschriften ableiten. */
  const toc = useMemo(() => (selected ? extractHeadings(selected.markdown) : []), [selected])

  return (
    <div className={styles.root}>
      {/* Guide-Liste */}
      <aside className={styles.listPane}>
        <div className={styles.listTitle}>Handbuch</div>
        {guides.map((guide) => (
          <button
            key={guide.id}
            className={`${styles.guideRow} ${selectedId === guide.id ? styles.selected : ''}`}
            onClick={() => setSelectedId(guide.id)}
          >
            <svg className={styles.guideIcon} aria-hidden="true">
              <use href={`/icons.svg#${guide.icon}`} />
            </svg>
            <span>
              <span className={styles.guideTitle}>{guide.title}</span>
              <span className={styles.guideIntro}>{guide.intro}</span>
            </span>
          </button>
        ))}
      </aside>

      {/* Inhalt */}
      <section className={styles.contentPane}>
        {selected === null ? (
          <GuideOverview guides={guides} onSelect={setSelectedId} />
        ) : (
          <>
            {toc.length > 1 && (
              <nav className={styles.toc} aria-label="Inhaltsverzeichnis">
                <div className={styles.tocTitle}>Auf dieser Seite</div>
                <ul className={styles.tocList}>
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`}>{h.text}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <Markdown source={selected.markdown} />
          </>
        )}
      </section>
    </div>
  )
}

/** Karten-Uebersicht aller Guides, wenn nichts ausgewaehlt ist. */
function GuideOverview({ guides, onSelect }: { guides: Guide[]; onSelect: (id: string) => void }) {
  return (
    <div className={styles.cards}>
      {guides.map((g) => (
        <button key={g.id} className={styles.card} onClick={() => onSelect(g.id)}>
          <div className={styles.cardTitle}>
            <svg className={styles.cardIcon} aria-hidden="true">
              <use href={`/icons.svg#${g.icon}`} />
            </svg>
            {g.title}
          </div>
          <div className={styles.cardIntro}>{g.intro}</div>
        </button>
      ))}
    </div>
  )
}

/** Extrahiert ##/###-Ueberschriften als Ankerliste (IDs wie im Renderer). */
function extractHeadings(markdown: string): Array<{ id: string; text: string }> {
  const result: Array<{ id: string; text: string }> = []
  for (const line of markdown.split('\n')) {
    const m = line.match(/^##\s+(.*)$/)
    if (m && m[1]) {
      const text = m[1].trim()
      result.push({ id: slugify(text), text })
    }
  }
  return result
}

/** Muss exakt der Slug-Logik im Markdown-Renderer entsprechen. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ae]ä/g, 'ae')
    .replace(/oe|ö/g, 'oe')
    .replace(/ue|ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
