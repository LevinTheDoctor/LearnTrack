/* ==========================================================================
   LearnTrack — Eigener, minimaler Markdown-Renderer
   Rendert das Markdown der Lerninhalte als verschachtelte React-Knoten
   (kein dangerouslySetInnerHTML, dadurch XSS-sicher per Konstruktion).
   Unterstuetzt: Ueberschriften, Code-Bloecke mit Kopier-Button, Callouts
   (> **Best Practice:** ...), Listen/Checklisten, Tabellen, Inline-Code,
   Fettdruck und Links.
   ========================================================================== */

import { Fragment, useState, type ReactNode } from 'react'
import styles from './Markdown.module.css'

interface MarkdownProps {
  source: string
}

/** Oeffentliche Komponente: zerlegt Markdown in Bloecke und rendert sie. */
export function Markdown({ source }: MarkdownProps) {
  const blocks = parseBlocks(source)
  return <div className={styles.root}>{blocks.map((b, i) => renderBlock(b, i))}</div>
}

/* ========================= Block-Ebene ========================= */

type Block =
  | { kind: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'quote'; lines: string[]; variant: 'default' | 'bestPractice' }
  | { kind: 'ul'; items: UlItem[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'table'; header: string[]; rows: string[][] }
  | { kind: 'hr' }
  | { kind: 'paragraph'; text: string }

interface UlItem {
  text: string
  /** Checklisten-Status: null = normaler Punkt, sonst true/false. */
  checked: boolean | null
}

/** Zerlegt den Quelltext zeilenweise in Bloecke (Code-Bloecke zuerst). */
function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i] ?? ''

    // Leerzeilen ueberspringen.
    if (line.trim() === '') {
      i += 1
      continue
    }

    // Code-Block ```lang ... ```
    const fence = line.match(/^```(\w*)\s*$/)
    if (fence) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !/^```\s*$/.test(lines[i] ?? '')) {
        codeLines.push(lines[i] ?? '')
        i += 1
      }
      i += 1 // schliessendes ``` ueberspringen
      blocks.push({ kind: 'code', lang: fence[1] ?? '', code: codeLines.join('\n') })
      continue
    }

    // Ueberschrift # .. ####
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading && heading[1] !== undefined && heading[2] !== undefined) {
      blocks.push({
        kind: 'heading',
        level: heading[1].length as 1 | 2 | 3 | 4,
        text: heading[2].trim(),
      })
      i += 1
      continue
    }

    // Horizontale Linie
    if (/^---+\s*$/.test(line)) {
      blocks.push({ kind: 'hr' })
      i += 1
      continue
    }

    // Callout (Blockquote) — alle aufeinanderfolgenden >-Zeilen.
    if (line.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && (lines[i] ?? '').startsWith('>')) {
        quoteLines.push((lines[i] ?? '').replace(/^>\s?/, ''))
        i += 1
      }
      const joined = quoteLines.join(' ')
      const variant = /\bbest practice\b/i.test(joined) ? 'bestPractice' : 'default'
      blocks.push({ kind: 'quote', lines: quoteLines, variant })
      continue
    }

    // Tabelle: | a | b | + Trennzeile |---|
    if (line.trim().startsWith('|') && /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(lines[i + 1] ?? '')) {
      const header = splitTableRow(line)
      i += 2 // Header + Trennzeile
      const rows: string[][] = []
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i] ?? ''))
        i += 1
      }
      blocks.push({ kind: 'table', header, rows })
      continue
    }

    // Ungeordnete Liste (-), inkl. Checklisten (- [ ] / - [x])
    if (/^\s*-\s+/.test(line)) {
      const items: UlItem[] = []
      while (i < lines.length && /^\s*-\s+/.test(lines[i] ?? '')) {
        const raw = (lines[i] ?? '').replace(/^\s*-\s+/, '')
        const task = raw.match(/^\[( |x|X)\]\s+(.*)$/)
        if (task && task[1] !== undefined && task[2] !== undefined) {
          items.push({ text: task[2], checked: task[1].toLowerCase() === 'x' })
        } else {
          items.push({ text: raw, checked: null })
        }
        i += 1
      }
      blocks.push({ kind: 'ul', items })
      continue
    }

    // Geordnete Liste (1. 2. ...)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? '')) {
        items.push((lines[i] ?? '').replace(/^\s*\d+\.\s+/, ''))
        i += 1
      }
      blocks.push({ kind: 'ol', items })
      continue
    }

    // Absatz: sammle Zeilen bis zur naechsten Leerzeile/Blockmarke.
    const paraLines: string[] = []
    while (i < lines.length) {
      const current = lines[i]
      if (
        current === undefined ||
        current.trim() === '' ||
        /^(#{1,4}\s|```|>|\||\s*-\s|\s*\d+\.\s|---)/.test(current)
      ) {
        break
      }
      paraLines.push(current.trim())
      i += 1
    }
    blocks.push({ kind: 'paragraph', text: paraLines.join(' ') })
  }

  return blocks
}

/** Teilt eine Markdown-Tabellenzeile an den Pipes (trimmt Rand-Pipes). */
function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split('|').map((cell) => cell.trim())
}

/* ========================= Rendering ========================= */

function renderBlock(block: Block, key: number): ReactNode {
  switch (block.kind) {
    case 'heading': {
      const Tag = (`h${block.level}`) as 'h1' | 'h2' | 'h3' | 'h4'
      const cls =
        block.level === 1 ? styles.h1
        : block.level === 2 ? styles.h2
        : block.level === 3 ? styles.h3
        : styles.h4
      return (
        <Tag key={key} id={slugify(block.text)} className={cls}>
          {renderInline(block.text)}
        </Tag>
      )
    }
    case 'code':
      return <CodeBlock key={key} lang={block.lang} code={block.code} />
    case 'quote':
      return (
        <blockquote key={key} className={`${styles.quote} ${block.variant === 'bestPractice' ? styles.bestPractice : ''}`}>
          {block.lines.map((line, j) => (
            <p key={j}>{renderInline(line)}</p>
          ))}
        </blockquote>
      )
    case 'ul':
      return (
        <ul key={key} className={styles.ul}>
          {block.items.map((item, j) =>
            item.checked === null ? (
              <li key={j} className={styles.li}>
                {renderInline(item.text)}
              </li>
            ) : (
              <li key={j} className={`${styles.li} ${styles.taskItem}`}>
                <span className={`${styles.taskBox} ${item.checked ? styles.checked : ''}`} aria-hidden="true" />
                {renderInline(item.text)}
              </li>
            ),
          )}
        </ul>
      )
    case 'ol':
      return (
        <ol key={key} className={styles.ol}>
          {block.items.map((item, j) => (
            <li key={j} className={styles.li}>
              {renderInline(item)}
            </li>
          ))}
        </ol>
      )
    case 'table':
      return (
        <div key={key} className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                {block.header.map((cell, j) => (
                  <th key={j} className={styles.th}>
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className={styles.td}>
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'hr':
      return <hr key={key} className={styles.hr} />
    case 'paragraph':
      return (
        <p key={key} className={styles.p}>
          {renderInline(block.text)}
        </p>
      )
  }
}

/* ========================= Inline-Ebene ========================= */

/**
 * Tokenisiert Inline-Formatierungen: `code`, **fett**, [Text](url).
 * Ablauf: erst Code-Tokens herausloesen (geschuetzt), dann Rest parsen.
 */
function renderInline(text: string): ReactNode[] {
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))/g
  const nodes: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<Fragment key={key++}>{text.slice(lastIndex, match.index)}</Fragment>)
    }
    const token = match[0]
    if (token.startsWith('`')) {
      nodes.push(
        <code key={key++} className={styles.code}>
          {token.slice(1, -1)}
        </code>,
      )
    } else if (token.startsWith('**')) {
      nodes.push(
        <strong key={key++} className={styles.strong}>
          {token.slice(2, -2)}
        </strong>,
      )
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (linkMatch) {
        const [, label, url] = linkMatch
        nodes.push(
          <a key={key++} className={styles.link} href={url} target="_blank" rel="noopener noreferrer">
            {label}
          </a>,
        )
      }
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(<Fragment key={key++}>{text.slice(lastIndex)}</Fragment>)
  }
  return nodes
}

/** Anker-ID aus einer Ueberschrift (fuer das Inhaltsverzeichnis). */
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

/* ========================= Code-Block ========================= */

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard nicht verfuegbar — still ignorieren.
    }
  }

  return (
    <figure className={styles.codeBlock}>
      <figcaption className={styles.codeHeader}>
        <span>{lang !== '' ? lang : 'code'}</span>
        <button className={styles.copyButton} onClick={copy} type="button">
          {copied ? 'Kopiert' : 'Kopieren'}
        </button>
      </figcaption>
      <pre className={styles.pre}>
        <code>{code}</code>
      </pre>
    </figure>
  )
}
