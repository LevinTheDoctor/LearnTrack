/* Tests: Markdown-Parser (components/Markdown/Markdown.tsx — reine Parse-Logik
   ist nicht exportiert, daher render-basierte Tests über die Komponente). */

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Markdown } from './Markdown'

describe('Markdown-Renderer', () => {
  it('rendert Überschriften ohne HTML-Injection', () => {
    const html = renderToStaticMarkup(<Markdown source={'# Titel'} />)
    expect(html).toContain('<h1')
    expect(html).toContain('Titel')
  })

  it('rendert keine raw HTML-Payload (XSS-sicher per Konstruktion)', () => {
    const html = renderToStaticMarkup(<Markdown source={'<script>alert(1)</script>'} />)
    expect(html).not.toContain('<script>')
  })

  it('rendert Code-Blöcke als figure/pre', () => {
    const html = renderToStaticMarkup(<Markdown source={'```java\nclass A {}\n```'} />)
    expect(html).toContain('figure')
    expect(html).toContain('class A {}')
  })

  it('rendert Best-Practice-Callouts als blockquote', () => {
    const html = renderToStaticMarkup(<Markdown source={'> **Best Practice:** Teste alles.'} />)
    expect(html).toContain('blockquote')
    expect(html).toContain('Best Practice')
  })

  it('rendert Checklisten-Items als Task-Zeilen', () => {
    const html = renderToStaticMarkup(<Markdown source={'- [ ] offen\n- [x] erledigt'} />)
    expect(html).toContain('taskItem')
    expect(html).toContain('erledigt')
  })

  it('rendert Tabellen mit thead/tbody', () => {
    const html = renderToStaticMarkup(<Markdown source={'| A | B |\n| --- | --- |\n| 1 | 2 |'} />)
    expect(html).toContain('<table')
    expect(html).toContain('<th')
    expect(html).toContain('1')
  })

  it('rendert Links als <a> mit noopener', () => {
    const html = renderToStaticMarkup(<Markdown source={'[Spring](https://spring.io)'} />)
    expect(html).toContain('href="https://spring.io"')
    expect(html).toContain('noopener noreferrer')
  })

  it('slugify-Überschriften: Umlaute werden transliteriert', () => {
    const html = renderToStaticMarkup(<Markdown source={'## Vererbung & Überschreiben'} />)
    expect(html).toContain('id="vererbung-ueberschreiben"')
  })
})