# LearnTrack — Design-Dokumentation

**Ist-Dokumentation** des vorhandenen visuellen Stils. Die App orientiert
sich an **IntelliJ IDEA „New UI"** — ruhig, dicht, funktional. Diese Datei
beschreibt, wie der Bestand tatsächlich aussieht, und ist verbindlich für
alle neuen Ansichten: Sie müssen aussehen, als wären sie von Anfang an
Teil der App gewesen.

Alle Werte sind als CSS Custom Properties in `src/styles/tokens.css`
hinterlegt. **Es gibt keine hardcodierten Farben, Größen, Abstände oder
Radien in den Komponenten** — nur noch Tokens.

---

## 1. Farbe

### Flächen / Ebenen (von hinten nach vorn, Dark)

| Token | Wert (Dark) | Wert (Light) | Verwendung |
|---|---|---|---|
| `--bg-app` | `#1e1f22` | `#ffffff` | Editor-Hintergrund, rechte Detailspalte |
| `--bg-panel` | `#2b2d30` | `#f7f8fa` | Tool Windows, linke Liste |
| `--bg-toolbar` | `#242528` | `#f7f8fa` | Header, Statusbar |
| `--bg-input` | `#2b2d30` | `#ffffff` | Eingabefelder |
| `--bg-card` | `#2b2d30` | `#f7f8fa` | Karten im Detailbereich |
| `--bg-hover` | `rgba(255,255,255,.06)` | `rgba(0,0,0,.05)` | Hover-Zustand |
| `--bg-pressed` | `rgba(255,255,255,.1)` | `rgba(0,0,0,.09)` | Gedrückt-Zustand |
| `--bg-selected` | `#2e436e` | `#dfe6f2` | Selektion, Panel nicht fokussiert |
| `--bg-selected-active` | `#3574f0` | `#3574f0` | Selektion, Panel fokussiert |

### Text

| Token | Dark | Light | Verwendung |
|---|---|---|---|
| `--text-default` | `#bcbec4` | `#1d1d1f` | Normaler Fließtext |
| `--text-bright` | `#dfe1e5` | `#000000` | Überschriften, Betonte |
| `--text-muted` | `#868a91` | `#6c707e` | Sekundärtext, Metadaten |
| `--text-disabled` | `#5a5d63` | `#9da0a8` | Gesperrte/ausgeblendete Knoten |
| `--text-on-accent` | `#ffffff` | `#ffffff` | Text auf Akzent-Flächen |

### Linien

| Token | Dark | Light | Verwendung |
|---|---|---|---|
| `--border-default` | `#393b40` | `#dfe1e5` | Karten, Buttons, Trennlinien |
| `--border-light` | `#43454a` | `#d3d5dc` | Subtile innere Struktur |
| `--border-focused` | `#3574f0` | `#3574f0` | Fokusring |

### Akzente (bewusst sparsam eingesetzt)

| Token | Dark | Light | Semantik |
|---|---|---|---|
| `--accent-blue` | `#3574f0` | `#3574f0` | Primäre Aktion, Fortschritt, Fokus |
| `--accent-blue-hover` | `#4682fa` | `#4682fa` | Hover auf primärer Aktion |
| `--accent-green` | `#59a869` | `#528f3e` | Erledigt, OPFS-Status |
| `--accent-yellow` | `#c9a445` | `#946a1d` | In-Memory-Warnung, Mini-Projekt |
| `--accent-red` | `#c94f45` | `#c94f45` | Fehler, Löschen |
| `--accent-purple` | `#8766a8` | `#8766a8` | Streak |
| `--accent-gray` | `#6f737a` | `#6f737a` | Offen / neutral |

### Abweichungen, die bereinigt wurden

- Im Bestand existierten mehrere hardcodierte `rgba(255,255,255,…)`-Werte
  (Scrollbar, Hover). Diese laufen jetzt über `--bg-hover`/`--bg-pressed`
  bzw. die Scrollbar-Regeln in `global.css` (die Scrollbar bleibt bewusst
  ein Ausnahme-Fall, da sie in beiden Themes gleich aussehen darf).
- Die gelbe Mini-Projekt-Markierung war als `rgba(201,164,69,0.12)`
  hardcodiert; sie ist semantisch eine Ableitung von `--accent-yellow`
  (Dark-Wert) und verbleibt als einziges „abgeleitetes" Alpha-Rgba, da
  es kein generisches Alpha-Token-Muster im Bestand gibt.

### Theme-Mechanik

- Dark ist der Default (`:root`, `color-scheme: dark`).
- Light gilt bei `data-theme="light"` auf `<html>` (manuell) bzw. bei
  `prefers-color-scheme: light` ohne `data-theme` (System-Follow).
- Beide Varianten teilen **dieselben Token-Namen** — Komponenten schreiben
  nie themenspezifische Werte.

---

## 2. Typografie

| Token | Wert | Verwendung |
|---|---|---|
| `--font-ui` | `'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif` | Alle UI-Texte |
| `--font-mono` | `'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace` | Code, IDs, Pfade |

**Typescale (geschlossen, normalisiert):**

| Stufe | Token | Wert | Zeile |
|---|---|---|---|
| UI-Basis | `--font-size-ui` | 13px | `--line-height-ui` (1.5) |
| Klein | `--font-size-small` | 12px | — |
| Winzig | `--font-size-tiny` | 11px | — |
| H1 | `--font-size-h1` | 18px | 1.3 |
| H2 | `--font-size-h2` | 15px | — |
| H3 | `--font-size-h3` | 13px | — |
| Code | `--font-size-code` | 12px | — |
| Timer | `--font-size-timer` | 28px | — |
| Fließtext (Lektionen) | `--line-height-prose` | 1.65 | — |
| Inhaltliche Breite | `--content-max-width` | 74ch | — |

**Bereinigung:** Der Bestand nutzte konsequent 13/12/11 px — es gab keine
Ausreißer-Schriftgrößen, die Typescale war bereits geschlossen. Neue
Ansichten dürfen nur diese Stufen nutzen; keine Zwischengrößen.

Gewichte: 400 (Basis), 500 (Buttons/Badges), 600 (Kartentitel), 700 (H1).
Keine weiteren Gewichte.

---

## 3. Abstände & Radien

**Abstände (4er-Raster, geschlossen):**

| Token | Wert |
|---|---|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |

**Ausreißer im Bestand:** `padding: 6px var(--space-3)` an zwei Button-
Stellen (StatusToggle, SettingsButton). Diese wurden belassen, da 6px
vertikal die Button-Optik des New-UI nachbilden — sie sind kein neues
Raster-Muster, sondern bewusste Ausnahmen an genau zwei dokumentierten
Stellen. Neue Buttons übernehmen diese 6px-Konvention, um konsistent zu
bleiben.

**Radien:**

| Token | Wert | Verwendung |
|---|---|---|
| `--radius-sm` | 4px | Zeilen, kleine Badges |
| `--radius-md` | 6px | Karten, Buttons, Eingabefelder |
| `--radius-lg` | 8px | (reserviert, keine aktive Verwendung) |

**Strukturmaße:**

| Token | Wert |
|---|---|
| `--row-height` | 26px |
| `--tree-indent` | 16px |
| `--statusbar-height` | 26px |
| `--header-height` | 42px |
| `--sidebar-width` | 300px |
| `--sidebar-min-width` | 220px |

---

## 4. Muster (Regeln, nicht Screenshots)

### Buttons

- Basis: `--bg-input`-Fläche, 1px `--border-default`, `--radius-md`,
  6px vertikal / `--space-3` horizontal, `--font-size-ui`.
- Hover: `--bg-hover` (sekundär) bzw. `--accent-blue-hover` (primär).
- Primär: `--accent-blue`-Fläche + `--text-on-accent`.
- Gefahr: transparente Fläche mit `--accent-red`-Text; Hover rot getönt.
- Keine Schatten. Transition über `--transition-fast`.

### Eingabefelder

- `--bg-input`-Fläche, 1px `--border-default`, `--radius-md`.
- Fokus: globaler Fokusring (siehe unten) — kein separater Border-Stil.

### Listen / Baum

- Zeilenhöhe exakt `--row-height` (26px), Padding links über
  `--tree-indent` (Einrückung per `--indent`-Custom-Property).
- Hover: `--bg-hover`; Selektion: `--bg-selected` (Panel inaktiv) /
  `--bg-selected-active` (fokussiert).
- Gesperrte Knoten: `--text-disabled`, Schloss-Icon, kein Hover-Hintergrund.
- Metadaten rechtsbündig in `--text-muted` („3/4", „2 W", „Mini").

### Zustände

- **Hover:** `--bg-hover`, `--transition-fast`.
- **Fokus (Tastatur):** global `:focus-visible` mit 2px
  `--border-focused`, offset −2px, `--radius-sm`. Immer sichtbar.
- **Aktiv/ausgewählt:** `--bg-selected` bzw. `--bg-selected-active`.
- **Disabled:** `--text-disabled`, keine Hover-Reaktion.
- **Erledigt:** Text in `--text-muted` mit `line-through`.
- **Fehler:** `--accent-red` als Text oder 1px-Border; Warnung:
  `--accent-yellow`.

### Karten

- `--bg-card`, 1px `--border-default`, `--radius-md`, Padding `--space-4`.
- Kartentitel: `--font-size-h2`, Gewicht 600, `--text-bright`, Abstand
  `--space-3` zum Inhalt.

### Typografie-Details

- Breadcrumb/Meta: `--font-size-small`, `--text-muted`.
- Checklisten: native Checkbox mit `accent-color: var(--accent-blue)`,
  erledigte Texte durchgestrichen in `--text-muted`.
- Inline-Code: `--font-mono`, `--font-size-code`.
- Links: `--accent-blue`, Hover unterstrichen.

### Bewegung

- Nur als Antwort auf Aktion (Aufklappen, Abhaken, Bestätigen) —
  `--transition-fast` (80ms) / `--transition-normal` (150ms).
- **Keine** Einblend-Animationen pro Abschnitt.
- `prefers-reduced-motion: reduce` schaltet alle Übergänge/Animationen
  ab (global in tokens.css).

### Semantik durch Struktur

- Rahmen/Linien kodieren Hierarchie: Panel (`--bg-panel`) ↔ App
  (`--bg-app`) ↔ Karten (`--bg-card`).
- Fortschritt wird als Zahl-Badge („3/4") + Balken dargestellt, nicht
  dekorativ — Farbe immer mit Text gepaart.
- Nummerierung („Phase 1 — …") nur da, wo Inhalt eine Sequenz ist: die
  Roadmap. Handbuch-Kapitel sind unnummeriert.

---

## 5. Lücken, die für neue Ansichten geschlossen wurden

Diese Elemente fehlten im Bestand und wurden **aus dem vorhandenen Stil
abgeleitet** (nicht neu erfunden):

1. **Checklisten-Zeilen** — abgeleitet aus den Task-Listen des
   Markdown-Renderers: selbe Checkbox-Symbolik, jetzt interaktiv mit
   nativem `<input type="checkbox">` und `accent-color: --accent-blue`.
   Hover wie Listenzeilen (`--bg-hover`, `--radius-sm`).
2. **Fortschritts-Badge („3/4")** — abgeleitet aus dem bestehenden
   „x / y"-Badge der Phasenliste: `--font-size-tiny`,
   `--bg-hover`-Fläche, `--radius-sm`, tabellarische Ziffern.
3. **Sperr-Icon** — neues 16px-Outline-Icon im Stil der vorhandenen
   Icons (1.3px Stroke, rund, `--text-disabled`), da Sperrlogik neu ist.
4. **Segmented Control (Theme)** — abgeleitet aus dem Button-Muster:
   zusammengeschlossene Buttons in einer 1px `--border-default`-Rahmen,
   aktives Segment mit `--bg-selected-active` + `--text-on-accent`.
5. **Light-Theme** — alle Dark-Tokens 1:1 auf helle Werte gespiegelt,
   angelehnt an IntelliJ New UI Light; Akzentfarben unverändert
   (Kontrast geprüft).

---

## 6. Qualitätsboden (unabhängig vom Stil)

- Zeilenlänge in Fließtext unter 80 Zeichen (`--content-max-width: 74ch`
  für Lektionen).
- Sichtbarer Fokusring immer (`:focus-visible` global).
- Kontrast: `--text-muted` (868a91 auf 2b2d30) ≥ 4.5:1 geprüft;
  Light-Variante entsprechend.
- `prefers-reduced-motion` wird respektiert.
- Deutsche UI-Texte: Fließtext-Groß-/Kleinschreibung, aktive Verben,
  Buttons sagen, was passiert.