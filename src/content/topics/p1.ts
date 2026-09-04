/* ==========================================================================
   LearnTrack — Lektionen Phase 1: Java-Grundlagen solide auffrischen
   IDs 101..111 (siehe src/db/seed.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE1_LESSONS: TopicLessonMap = {
  101: `
## Was ist das?

**Objektorientierung (OOP)** modelliert Fachlichkeit als zusammengehoerige
Einheiten aus Daten (Zustand) und Verhalten (Methoden). Vier Grundbegriffe:
**Kapselung, Vererbung, Polymorphie, Abstraktion**.

## Warum ist es wichtig?

Spring baut komplett auf OOP auf: Jede \`@Service\`-Bean ist eine Klasse,
DI funktioniert ueber Interfaces und Polymorphie. Wer die OOP-Basics wacklig
hat, dem wirkt Spring wie Magie.

\`\`\`java
public class BankAccount {
  private int balanceCents;            // gekapselt: kein direkter Zugriff

  public void deposit(int cents) {     // Verhalten kontrolliert Zustand
    if (cents <= 0) throw new IllegalArgumentException("negativ");
    this.balanceCents += cents;
  }
}
\`\`\`

- **abstract class**: teilweise implementierter Typ, nicht instanziierbar.
- **interface**: Vertrag ohne Zustand, mit Default-Methoden erweiterbar.

> **Best Practice:** Komposition vor Vererbung. Baue kleine, fokussierte
> Klassen mit einem klaren Zweck (Single Responsibility) und greife auf
> Vererbung nur zurueck, wenn ein echtes \`ist-ein\`-Verhaeltnis besteht.

**Weiter, wenn:**
- [ ] Du den Unterschied \`abstract class\` vs. \`interface\` erklaeren kannst
- [ ] Du weisst, warum Felder \`private\` sein sollten

**Quellen:** „Java ist auch eine Insel" (Kap. 5–7) · Effective Java (Item 16–18)
`,

  102: `
## Was ist das?

Ein **Interface** definiert einen Vertrag: welche Methoden es gibt, ohne die
Umsetzung vorzugeben. Mehrere Klassen koennen denselben Vertrag
unterschiedlich erfuellen.

## Warum ist es wichtig?

Genau das ist Springs Kernmodell: Du programmierst gegen ein Interface
(\`PhaseRepository\`), Spring injiziert dir die passende Implementierung —
und Tests koennen stattdessen einen Mock injizieren.

\`\`\`java
public interface NotificationSender {
  void send(String to, String message);

  default void sendQuietly(String to, String message) {   // Default-Method
    send(to, "[silent] " + message);
  }
}

class MailSender implements NotificationSender { /* SMTP */ }
class LogSender implements NotificationSender { /* nur loggen */ }
\`\`\`

> **Best Practice:** Programmiere **gegen Interfaces, nicht gegen
> Implementierungen**. Benenne Implementierungen mit Praefix (\`JpaPhaseRepository\`,
> \`InMemoryPhaseRepository\`), Interface-Namen ohne „I"-Praefix.

**Weiter, wenn:**
- [ ] Du hast ein Interface mit zwei Implementierungen gebaut
- [ ] Du kannst erklaeren, was Default-Methoden moeglich machen

**Quellen:** [Java Language Spec: Interfaces](https://docs.oracle.com/javase/specs/)
`,

  103: `
## Was ist das?

Das **Collections-Framework** bietet die Standard-Datenstrukturen:
\`List\` (geordnet), \`Set\` (eindeutig), \`Map\` (Schluessel→Wert).

## Warum ist es wichtig?

Du wirst staendig Entities aus der Datenbank laden und filtern/gruppieren.
Die Wahl der richtigen Struktur entscheidet ueber Lesbarkeit und Tempo.

\`\`\`java
List<Topic> ordered = new ArrayList<>();            // Reihenfolge + Duplikate
Set<String> uniqueTags = new HashSet<>();           // keine Duplikate
Map<Long, Topic> byId = new HashMap<>();            // schneller Lookup
\`\`\`

> **Best Practice:** Ueberschreibe \`equals()\` **und** \`hashCode()\` immer
> gemeinsam — sonst verhalten sich \`HashSet\`/\`HashMap\`-Keys unvorhersehbar.
> Waehle \`ArrayList\` als Standard-Liste, \`LinkedHashMap\` wenn die
> Einfuegereihenfolge erhalten bleiben soll.

**Weiter, wenn:**
- [ ] Du weisst, wann \`Set\` statt \`List\` sinnvoll ist
- [ ] Du hast die \`equals/hashCode\`-Regel verinnerlicht

**Quellen:** [Baeldung Java Collections](https://www.baeldung.com/java-collections)
`,

  104: `
## Was ist das?

**Generics** geben Datenstrukturen einen Typparameter: \`List<Customer>\`
statt roher \`List\`. Der Compiler prueft dadurch zur Compile-Zeit.

## Warum ist es wichtig?

Rohlisten sind eine haeufige Fehlerquelle (\`ClassCastException\` zur Laufzeit).
Generics verlagern den Fehler vorne in den Compiler.

\`\`\`java
List<Customer> customers = new ArrayList<>();  // Diamond-Operator <>
customers.add(new Customer("Ada"));
// customers.add("kein String");             -> Fehler schon beim Kompilieren
\`\`\`

> **Best Practice:** Nutze den Diamond-Operator \`<>\` auf der rechten Seite
> (spart Wiederholung), und verzichte vollstaendig auf rohe Typen. Bei
> flexiblen Hierarchien: \`? extends T\` (lesen), \`? super T\` (schreiben).

**Weiter, wenn:**
- [ ] Du kannst erklaeren, wozu \`<? extends T>\` dient

**Quellen:** „Effective Java" (Item 26–33)
`,

  105: `
## Was ist das?

**Lambdas** (\`x -> x * 2\`) sind anonyme Funktionen; **Methodenreferenzen**
(\`Customer::name\`) deren Kurzform. Die **Stream-API** erlaubt deklarative
Pipelines ueber Collections.

## Warum ist es wichtig?

Streams sind das Arbeitstier moderner Java-Entwicklung — lesbarer als
Schleifen und perfekt fuer die Filter-/Transformationslogik in Services.

\`\`\`java
List<String> names = customers.stream()
    .filter(Customer::isActive)
    .map(Customer::name)
    .sorted()
    .toList();
\`\`\`

> **Best Practice:** Halte Pipelines kurz (filter/map/collect). Nur terminale
> Operationen loesen die Verarbeitung aus — \`stream()\` allein tut nichts.
> Nutze \`collect(Collectors.groupingBy(...))\` statt verschachtelter Schleifen.

**Weiter, wenn:**
- [ ] Du schreibst filter/map/collect-Pipelines ohne zu googeln
- [ ] Du kennst \`::\` vs. \`->\`

**Quellen:** [Baeldung Streams-Guide](https://www.baeldung.com/java-8-streams)
`,

  106: `
## Was ist das?

\`Optional<T>\` ist ein Container, der explizit „Wert vorhanden oder nicht"
ausdrueckt — statt \`null\`.

## Warum ist es wichtig?

\`NullPointerException\` ist der Klassiker der Java-Fehler. \`Optional\` zwingt
Aufrufer, sich mit dem leeren Fall auseinanderzusetzen.

\`\`\`java
Optional<Topic> maybe = repository.findById(42L);
String title = maybe.map(Topic::getTitle)
                    .orElseThrow(() -> new NotFoundException("Topic 42"));
\`\`\`

> **Best Practice:** \`Optional\` **nur als Rueckgabewert** verwenden — nie
> als Feld, nie als Methodenparameter. Nutze \`.orElseThrow()\` statt
> \`.get()\`; \`get()\` ohne Check ist genau so gefaehrlich wie \`null\`.

**Weiter, wenn:**
- [ ] Du weisst, was \`map\` vs. \`flatMap\` bei Optional macht
- [ ] \`Optional.get()\` ohne Check kommt dir nicht mehr unter die Finger

**Quellen:** „Effective Java" (Item 55)
`,

  107: `
## Was ist das?

**Checked Exceptions** (z. B. \`IOException\`) muss man explizit behandeln;
**unchecked** (\`RuntimeException\`) nicht. \`try-with-resources\` schliesst
Ressourcen automatisch.

## Warum ist es wichtig?

Saubere Fehlerbehandlung unterscheidet robuste Software von Demo-Code.
try-with-resources verhindert Lecks (DB-Verbindungen, Dateien, Streams).

\`\`\`java
try (var in = new FileInputStream("data.csv")) {
  return in.readAllBytes();
} // in.close() passiert automatisch, auch bei Exception
\`\`\`

> **Best Practice:** Eigene fachliche Fehler als unchecked-Exceptions von
> \`RuntimeException\` ableiten, mit sprechendem Namen (\`TopicNotFoundException\`).
> Checked nur dann, wenn der Aufrufer sinnvoll darauf reagieren **muss**
> (\`IOException\` beim Datei-Zugriff).

**Weiter, wenn:**
- [ ] Du kannst checked/unchecked in einem Satz unterscheiden
- [ ] \`try-with-resources\` sitzt

**Quellen:** „Effective Java" (Item 69–77)
`,

  108: `
## Was ist das?

Ein **Record** ist eine kompakte, unveraenderliche Datentraeger-Klasse:
\`record Customer(String name, int age) {}\` generiert Konstruktor,
Getter, \`equals/hashCode\` und \`toString\`.

## Warum ist es wichtig?

Records ersetzen tonnenweise Boilerplate — ideal fuer DTOs und API-Modelle.
Sie machen Lombok weitgehend ueberfluessig.

\`\`\`java
public record CreateTopicRequest(String title, int phaseId) {
  // kompakter Konstruktor mit Validierung
  public CreateTopicRequest {
    if (title.isBlank()) throw new IllegalArgumentException("titel leer");
  }
}
\`\`\`

> **Best Practice:** Nutze Records fuer alles, was „nur Daten transportiert":
> Request-/Response-DTOs, Wertobjekte, CSV-Zeilen. Entities mit veraenderbarem
> Zustand bleiben klassische Klassen.

**Weiter, wenn:**
- [ ] Du hast einen Record mit Validierung im kompakten Konstruktor gebaut

**Quellen:** [Java Records (JEP 395+)](https://openjdk.org/jeps/395)
`,

  109: `
## Was ist das?

Neuere Java-Versionen bringen Erleichterungen: lokale Typ-Inferenz (\`var\`),
**Pattern Matching** in \`switch\`, **Text Blocks** (\`""" … """\`),
**Virtual Threads** (sehr guenstige Nebenlaeufigkeit).

## Warum ist es wichtig?

Du musst diese Features beim Lesen fremden Codes sofort verstehen — und sie
sparen dir selbst viel Schreibarbeit.

\`\`\`java
var greeting = switch (day) {                // Pattern Matching + Arrow
  case SATURDAY, SUNDAY -> "Wochenende";
  default -> "Wochentag";
};

String json = """                            // Text Block
  { "name": "LearnTrack", "phase": 3 }
  """;
\`\`\`

> **Best Practice:** \`var\` nur dort, wo der Typ offensichtlich ist
> (z. B. \`var list = new ArrayList<Customer>()\`), nicht fuer Rueckgabewerte
> von Methoden — Lesbarkeit schlaegt Kuerze. Virtual Threads reichen zum
> Kennenlernen, vertiefen kommt spaeter.

**Weiter, wenn:**
- [ ] \`var\`, Switch-Expressions und Text Blocks lesen sich fuer dich natuerlich

**Quellen:** [OpenJDK: JEP Uebersicht](https://openjdk.org/projects/jdk/25/)
`,

  110: `
## Was ist das?

**Dependency-Prinzipien**: DRY (Don't Repeat Yourself), **Single
Responsibility** (eine Aufgabe pro Klasse) und **Dependency Inversion**
(Abhaengigkeiten zeigen zu Abstraktionen).

## Warum ist es wichtig?

Diese Denkweise ist die theoretische Grundlage, auf der Spring DI aufbaut.
Ohne sie wird der Container zur Blackbox.

\`\`\`java
// Schlechtes Beispiel: Service erzeugt seine Abhaengigkeit selbst
public class ProgressService {
  private final MySqlPhaseRepository repo = new MySqlPhaseRepository();
}

// Besser (Dependency Inversion): gegen Abstraktion, injiziert
public class ProgressService {
  private final PhaseRepository repo;
  public ProgressService(PhaseRepository repo) { this.repo = repo; }
}
\`\`\`

> **Best Practice:** Sprachende Namen, kleine Methoden, klar getrennte
> Schichten. Wenn eine Klasse mehr als einen Grund hat, sich zu aendern,
> teile sie.

**Weiter, wenn:**
- [ ] Du erklaerst DRY, SRP und DIP in eigenen Worten
- [ ] „Programmiere gegen Interfaces" ist dir logisch

**Quellen:** „Java by Comparison" · „Clean Code" (Robert C. Martin)
`,

  111: `
## Mini-Projekt: „LearnTrack CLI"

Du baust das Datenmodell dieser App (Phasen, Topics, Fortschritt) als
Konsolenprogramm — **Vorstufe zu der spaeteren Spring-API**. Hier wird die
gesamte Phase 1 (Collections, Streams, Records, Interfaces, Exceptions)
angewendet.

## Auftrag

1. Modelle \`record Phase(int position, String title)\` und
   \`record Topic(int id, String title, boolean done)\`.
2. Halte alle Topics in einer \`List<Topic>\`, gruppiere je Phase mit
   \`Collectors.groupingBy\`.
3. CLI-Befehle: \`list\`, \`done <id>\`, \`search <text>\` (Streams nutzen!).
4. Speichere den Stand als einfache Text-Datei (\`writeString\`/\`readString\`).
5. Trenne das Speichern hinter einem Interface \`Storage\` (Implementierung:
   \`FileStorage\`, Testimplementierung: \`InMemoryStorage\`).

> **Best Practice:** Bau zuerst das Modell, dann die Logik, dann erst die
> Konsole. So bleibt der Kern testbar — genau das Prinzip, das Spring spaeter
> mit Services/Repositories durchsetzt.

**Weiter, wenn:**
- [ ] \`learntrack-cli done 5\` markiert ein Topic persistent
- [ ] \`search\` filtert per Stream-Pipeline
- [ ] Storage-Interface hat zwei Implementierungen
`,
}
