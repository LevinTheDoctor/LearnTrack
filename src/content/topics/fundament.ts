/* ==========================================================================
   LearnTrack — Lektionen Phase 0: Java-Fundament
   Node-IDs 101..113 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const FUNDAMENT_LESSONS: TopicLessonMap = {
  101: `
## Was ist das?

Das **JDK (Java Development Kit)** enthält Compiler (\`javac\`), Laufzeit und
Werkzeuge. Die **JVM** führt den erzeugten **Bytecode** aus — plattform-
unabhängig, weil Kompilierung und Ausführung entkoppelt sind. Die **JRE**
war historisch die reine Laufzeit ohne Compiler; heute ist das JDK die eine
Distribution, die alles mitbringt.

## Warum ist es wichtig?

Spring baut komplett auf dieser Maschine auf: Autokonfiguration, Reflection
und Garbage Collection sind JVM-Technik. Wer versteht, was beim Start
passiert, debuggt später produktive Probleme statt zu raten.

\`\`\`bash
javac Hello.java          # Hello.java → Hello.class (Bytecode)
java Hello                # JVM lädt die class-Datei und führt sie aus
javap -c Hello.class      # Bytecode inspizieren
\`\`\`

> **Best Practice:** Nutze eine bewährte Distribution wie **Eclipse Temurin**
> oder **Amazon Corretto**. Prüfe nach der Installation immer mit
> \`java -version\`, dass wirklich die erwartete Version reagiert
> (PATH-Reihenfolge!).

**Weiter, wenn:**
- [ ] JVM / JRE / JDK in eigenen Worten unterschieden
- [ ] \`javac\` + \`java\` einmal von Hand (ohne IDE) ausgeführt
- [ ] Bytecode mit \`javap\` angesehen

**Quellen:** [dev.java: Getting Started](https://dev.java/learn/getting-started/) ·
[JVM-Overview (Oracle)](https://docs.oracle.com/en/java/javase/25/vm/java-virtual-machine-technology-overview.html)
`,

  102: `
## Was ist das?

**Objektorientierung (OOP)** modelliert Fachlichkeit als zusammengehörige
Einheiten aus Daten (Zustand) und Verhalten (Methoden). Vier Grundbegriffe:
**Kapselung, Vererbung, Polymorphie, Abstraktion**.

## Warum ist es wichtig?

Spring baut komplett auf OOP auf: Jede \`@Service\`-Bean ist eine Klasse,
DI funktioniert über Interfaces und Polymorphie. Wer die OOP-Basics wacklig
hat, dem wirkt Spring wie Magie.

\`\`\`java
public class BankAccount {
  private int balanceCents;            // gekapselt: kein direkter Zugriff

  public void deposit(int cents) {     // Verhalten kontrolliert Zustand
    if (cents <= 0) throw new IllegalArgumentException("Betrag negativ");
    this.balanceCents += cents;
  }
}
\`\`\`

- **abstract class**: teilweise implementierter Typ, nicht instanziierbar.
- **interface**: Vertrag ohne Zustand, mit Default-Methoden erweiterbar.

> **Best Practice:** Komposition vor Vererbung. Baue kleine, fokussierte
> Klassen mit einem klaren Zweck (Single Responsibility) und greife auf
> Vererbung nur zurück, wenn ein echtes \`ist-ein\`-Verhältnis besteht.

**Weiter, wenn:**
- [ ] \`abstract class\` vs. \`interface\` erklärt
- [ ] Du weißt, warum Felder \`private\` sein sollten
- [ ] Primitives vs. Reference-Types eingeordnet

**Quellen:** [dev.java: OOP](https://dev.java/learn/oop/) ·
„Java ist auch eine Insel" (Kap. 5–7)
`,

  103: `
## Was ist das?

Ein **Interface** definiert einen Vertrag: welche Methoden es gibt, ohne die
Umsetzung vorzugeben. Mehrere Klassen können denselben Vertrag
unterschiedlich erfüllen. **Default-Methoden** liefern eine vorgebaute
Implementierung, ohne die Implementierer zu zwingen.

## Warum ist es wichtig?

Genau das ist Springs Kernmodell: Du programmierst gegen ein Interface
(\`PhaseRepository\`), Spring injiziert dir die passende Implementierung —
und Tests können stattdessen einen Mock injizieren.

\`\`\`java
public interface NotificationSender {
  void send(String to, String message);

  default void sendQuietly(String to, String message) {   // Default-Methode
    send(to, "[silent] " + message);
  }
}

class MailSender implements NotificationSender { /* SMTP */ }
class LogSender implements NotificationSender { /* nur loggen */ }
\`\`\`

> **Best Practice:** Programmiere **gegen Interfaces, nicht gegen
> Implementierungen**. Benenne Implementierungen mit Präfix
> (\`JpaPhaseRepository\`, \`InMemoryPhaseRepository\`), Interface-Namen
> ohne „I"-Präfix.

**Weiter, wenn:**
- [ ] Ein Interface mit zwei Implementierungen gebaut
- [ ] Default-Methoden sinnvoll eingesetzt (nicht als Ersatzvererbung)

**Quellen:** [dev.java: Interfaces & Inheritance](https://dev.java/learn/interfaces-and-inheritance/)
`,

  104: `
## Was ist das?

Das **Collections-Framework** bietet die Standard-Datenstrukturen:
\`List\` (geordnet), \`Set\` (eindeutig), \`Map\` (Schlüssel→Wert).

## Warum ist es wichtig?

Du wirst ständig Entities aus der Datenbank laden und filtern/gruppieren.
Die Wahl der richtigen Struktur entscheidet über Lesbarkeit und Tempo.

\`\`\`java
List<Topic> ordered = new ArrayList<>();            // Reihenfolge + Duplikate
Set<String> uniqueTags = new HashSet<>();           // keine Duplikate
Map<Long, Topic> byId = new HashMap<>();            // schneller Lookup
\`\`\`

> **Best Practice:** Überschreibe \`equals()\` **und** \`hashCode()\` immer
> gemeinsam — sonst verhalten sich \`HashSet\`/\`HashMap\`-Keys unvorhersehbar.
> Wähle \`ArrayList\` als Standard-Liste, \`LinkedHashMap\`, wenn die
> Einfügereihenfolge erhalten bleiben soll.

**Weiter, wenn:**
- [ ] Du weißt, wann \`Set\` statt \`List\` sinnvoll ist
- [ ] Du hast die \`equals/hashCode\`-Regel verinnerlicht

**Quellen:** [dev.java: Collections Framework](https://dev.java/learn/api/collections-framework/) ·
[Baeldung Java Collections](https://www.baeldung.com/java-collections)
`,

  105: `
## Was ist das?

**Generics** geben Datenstrukturen einen Typparameter: \`List<Customer>\`
statt roher \`List\`. Der Compiler prüft dadurch zur Compile-Zeit.

## Warum ist es wichtig?

Rohlisten sind eine häufige Fehlerquelle (\`ClassCastException\` zur Laufzeit).
Generics verlagern den Fehler vorne in den Compiler — dieselbe Idee treibt
später \`JpaRepository<Topic, Long>\` an.

\`\`\`java
List<Customer> customers = new ArrayList<>();  // Diamond-Operator <>
customers.add(new Customer("Ada"));
// customers.add("kein String");               → Fehler beim Kompilieren

static <T> Optional<T> firstMatch(List<T> items, Predicate<T> p) {
  return items.stream().filter(p).findFirst();
}
\`\`\`

> **Best Practice:** Nutze den Diamond-Operator \`<>\` auf der rechten Seite
> und verzichte vollständig auf rohe Typen. Bei flexiblen Hierarchien:
> \`? extends T\` (lesen), \`? super T\` (schreiben).

**Weiter, wenn:**
- [ ] Eigene generische Methode geschrieben
- [ ] \`<? extends T>\` vs. \`<? super T>\` erklärt

**Quellen:** [dev.java: Generics](https://dev.java/learn/generics/) ·
„Effective Java" (Item 26–33)
`,

  106: `
## Was ist das?

Ein **Record** ist eine kompakte, unveränderliche Datenträger-Klasse:
\`record Customer(String name, int age) {}\` generiert Konstruktor, Getter,
\`equals/hashCode\` und \`toString\`. **Sealed Classes** schließen eine
Typ-Hierarchie mit \`permits\` ab — der Compiler kennt alle Untertypen.

## Warum ist es wichtig?

Records ersetzen tonnenweise Boilerplate — ideal für DTOs und API-Modelle.
Sealed Typen + \`switch\` mit Pattern Matching machen Zustandsmaschinen
ausschöpfbar: Der Compiler erzwingt, dass **alle** Fälle behandelt werden.

\`\`\`java
public record CreateTopicRequest(String title, int phaseId) {
  public CreateTopicRequest {                       // kompakter Konstruktor
    if (title.isBlank()) throw new IllegalArgumentException("Titel leer");
  }
}

sealed interface Shape permits Circle, Rectangle {}
record Circle(double r) implements Shape {}
record Rectangle(double w, double h) implements Shape {}

double area(Shape s) {
  return switch (s) {                               // exhaustiv — kein default nötig
    case Circle c      -> Math.PI * c.r() * c.r();
    case Rectangle rect -> rect.w() * rect.h();
  };
}
\`\`\`

> **Best Practice:** Records für alles, was „nur Daten transportiert":
> Request-/Response-DTOs, Wertobjekte. Entities mit veränderbarem Zustand
> bleiben klassische Klassen. Sealed nur mit echtem Grund — nicht jede
> Hierarchie muss abgeschlossen sein.

**Weiter, wenn:**
- [ ] Record mit Validierung im kompakten Konstruktor gebaut
- [ ] Sealed Hierarchie mit exhaustivem switch genutzt

**Quellen:** [JEP 395: Records](https://openjdk.org/jeps/395) ·
[JEP 409: Sealed Classes](https://openjdk.org/jeps/409)
`,

  107: `
## Was ist das?

**Lambdas** (\`x -> x * 2\`) sind anonyme Funktionen; **Methodenreferenzen**
(\`Customer::name\`) deren Kurzform. Die **Stream-API** erlaubt deklarative
Pipelines über Collections.

## Warum ist es wichtig?

Streams sind das Arbeitstier moderner Java-Entwicklung — lesbarer als
Schleifen und perfekt für die Filter-/Transformationslogik in Services.

\`\`\`java
List<String> names = customers.stream()
    .filter(Customer::isActive)
    .map(Customer::name)
    .sorted()
    .toList();
\`\`\`

> **Best Practice:** Halte Pipelines kurz (filter/map/collect). Nur
> terminale Operationen lösen die Verarbeitung aus — \`stream()\` allein tut
> nichts. Nutze \`collect(Collectors.groupingBy(...))\` statt verschachtelter
> Schleifen.

**Weiter, wenn:**
- [ ] filter/map/collect-Pipeline ohne Nachschauen geschrieben
- [ ] \`::\` vs. \`->\` unterschieden

**Quellen:** [dev.java: Streams](https://dev.java/learn/api/streams/) ·
[Baeldung Streams-Guide](https://www.baeldung.com/java-8-streams)
`,

  108: `
## Was ist das?

\`Optional<T>\` ist ein Container, der explizit „Wert vorhanden oder nicht"
ausdrückt — statt \`null\`.

## Warum ist es wichtig?

\`NullPointerException\` ist der Klassiker der Java-Fehler. \`Optional\` zwingt
Aufrufer, sich mit dem leeren Fall auseinanderzusetzen — und JPA-Repositories
nutzen es sowieso (\`findById\` gibt \`Optional\` zurück).

\`\`\`java
Optional<Topic> maybe = repository.findById(42L);
String title = maybe.map(Topic::getTitle)
                    .orElseThrow(() -> new NotFoundException("Topic 42"));
\`\`\`

> **Best Practice:** \`Optional\` **nur als Rückgabewert** verwenden — nie
> als Feld, nie als Methodenparameter. Nutze \`.orElseThrow()\` statt
> \`.get()\`; \`get()\` ohne Check ist genau so gefährlich wie \`null\`.

**Weiter, wenn:**
- [ ] \`map\` vs. \`flatMap\` bei Optional erklärt
- [ ] \`Optional.get()\` ohne Check kommt dir nicht mehr unter die Finger

**Quellen:** [dev.java: Optional](https://dev.java/learn/api/optional/) ·
„Effective Java" (Item 55)
`,

  109: `
## Was ist das?

**Checked Exceptions** (z. B. \`IOException\`) muss man explizit behandeln;
**unchecked** (\`RuntimeException\`) nicht. \`try-with-resources\` schließt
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
> \`RuntimeException\` ableiten, mit sprechendem Namen
> (\`TopicNotFoundException\`). Checked nur dann, wenn der Aufrufer sinnvoll
> darauf reagieren **muss** (\`IOException\` beim Datei-Zugriff).

**Weiter, wenn:**
- [ ] Checked/unchecked in einem Satz unterschieden
- [ ] \`try-with-resources\` sitzt

**Quellen:** [dev.java: Exceptions](https://dev.java/learn/exceptions/) ·
„Effective Java" (Item 69–77)
`,

  110: `
## Was ist das?

Neuere Java-Versionen bringen Erleichterungen: lokale Typ-Inferenz (\`var\`),
**Pattern Matching** in \`switch\`, **Text Blocks** (\`""" … """\`),
**Virtual Threads** (sehr günstige Nebenläufigkeit, JEP 444).

## Warum ist es wichtig?

Du musst diese Features beim Lesen fremden Codes sofort verstehen — und sie
sparen dir selbst viel Schreibarbeit.

\`\`\`java
var greeting = switch (day) {                // Switch-Expression + Arrow
  case SATURDAY, SUNDAY -> "Wochenende";
  default -> "Wochentag";
};

String json = """                            // Text Block
  { "name": "LearnTrack", "phase": 3 }
  """;
\`\`\`

> **Best Practice:** \`var\` nur dort, wo der Typ offensichtlich ist
> (\`var list = new ArrayList<Customer>()\`), nicht für Rückgabewerte von
> Methoden — Lesbarkeit schlägt Kürze. Virtual Threads reichen zum
> Kennenlernen; vertiefen kommt im Concurrency-Knoten.

**Weiter, wenn:**
- [ ] \`var\`, Switch-Expressions und Text Blocks lesen sich natürlich
- [ ] Virtual Threads: Konzept verstanden

**Quellen:** [OpenJDK: JDK 25](https://openjdk.org/projects/jdk/25/) ·
[JEP 444: Virtual Threads](https://openjdk.org/jeps/444)
`,

  111: `
## Was ist das?

**Concurrency** heißt: mehrere Aufgaben laufen gleichzeitig. Werkzeuge:
\`Thread\` (roh), **ExecutorService** (gepoolt, empfohlen), \`synchronized\`
(gegenseitiger Ausschluss), \`AtomicXxx\` (lock-freie Zähler), concurrent
Collections. **Virtual Threads** machen blockierende Aufrufe billig.

## Warum ist es wichtig?

Jeder HTTP-Request in Spring läuft in einem Thread. Race Conditions sind
die teuersten Fehler, weil sie selten und un reproduzierbar auftreten.

\`\`\`java
private final AtomicInteger counter = new AtomicInteger();

try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
  for (int i = 0; i < 10; i++) {
    pool.submit(() -> {
      counter.incrementAndGet();   // sicher — im Gegensatz zu counter++
      return null;
    });
  }
} // close() wartet auf alle Tasks
\`\`\`

> **Best Practice:** Teile veränderlichen Zustand entweder gar nicht
> (lokale Variablen), oder schütze ihn: \`AtomicXxx\` für Zähler,
> concurrent Collections (\`ConcurrentHashMap\`) statt \`Collections.synchronizedMap\`.
> \`synchronized\` ist das letzte Mittel, nicht das erste.

**Weiter, wenn:**
- [ ] Race Condition provoziert und behoben (int → AtomicInteger)
- [ ] ExecutorService statt \`new Thread()\` genutzt

**Quellen:** [dev.java: Concurrency](https://dev.java/learn/java-concurrency/) ·
[JEP 444: Virtual Threads](https://openjdk.org/jeps/444)
`,

  112: `
## Was ist das?

**Dependency-Prinzipien**: DRY (Don't Repeat Yourself), **Single
Responsibility** (eine Aufgabe pro Klasse) und **Dependency Inversion**
(Abhängigkeiten zeigen zu Abstraktionen).

## Warum ist es wichtig?

Diese Denkweise ist die theoretische Grundlage, auf der Spring DI aufbaut.
Ohne sie wird der Container zur Blackbox.

\`\`\`java
// Schlecht: Service erzeugt seine Abhängigkeit selbst
public class ProgressService {
  private final MySqlPhaseRepository repo = new MySqlPhaseRepository();
}

// Besser (Dependency Inversion): gegen Abstraktion, injiziert
public class ProgressService {
  private final PhaseRepository repo;
  public ProgressService(PhaseRepository repo) { this.repo = repo; }
}
\`\`\`

> **Best Practice:** Sprechende Namen, kleine Methoden, klar getrennte
> Schichten. Wenn eine Klasse mehr als einen Grund hat, sich zu ändern,
> teile sie.

**Weiter, wenn:**
- [ ] DRY, SRP und DIP in eigenen Worten erklärt
- [ ] „Programmiere gegen Interfaces" ist dir logisch

**Quellen:** [dev.java: Languages](https://dev.java/learn/languages/) ·
„Clean Code" (Robert C. Martin)
`,

  113: `
## Mini-Projekt: „LearnTrack CLI"

Du baust das Datenmodell dieser App (Phasen, Topics, Fortschritt) als
Konsolenprogramm — **Vorstufe zur späteren Spring-API**. Hier wird die
gesamte Phase 0 (Collections, Streams, Records, Interfaces, Exceptions)
angewendet.

## Auftrag

1. Modelle \`record Phase(int position, String title)\` und
   \`record Topic(int id, String title, boolean done)\`.
2. Halte alle Topics in einer \`List<Topic>\`, gruppiere je Phase mit
   \`Collectors.groupingBy\`.
3. CLI-Befehle: \`list\`, \`done <id>\`, \`search <text>\` (Streams nutzen!).
4. Speichere den Stand als Text-Datei (\`Files.writeString\`/\`readString\`).
5. Trenne das Speichern hinter einem Interface \`Storage\` (Implementierung:
   \`FileStorage\`, Testimplementierung: \`InMemoryStorage\`).
6. Bonus: \`progress\`-Befehl, der den erledigten Anteil pro Phase als
   Prozent ausgibt.

> **Best Practice:** Bau zuerst das Modell, dann die Logik, dann erst die
> Konsole. So bleibt der Kern testbar — genau das Prinzip, das Spring später
> mit Services/Repositories durchsetzt.

**Weiter, wenn:**
- [ ] \`learntrack-cli done 5\` markiert ein Topic persistent
- [ ] \`search\` filtert per Stream-Pipeline
- [ ] Storage-Interface hat zwei Implementierungen

**Quellen:** [dev.java](https://dev.java/learn/)
`,
}