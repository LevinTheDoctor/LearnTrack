/* ==========================================================================
   LearnTrack — Handbuch-Seite: Spring Boot Best Practices
   Kompakte, praxiserprobte Regeln ueber die Phasen hinweg.
   ========================================================================== */

import type { Guide } from '../types'

export const GUIDE_BEST_PRACTICES: Guide = {
  id: 'spring-best-practices',
  title: 'Spring Boot Best Practices',
  intro: 'Die wichtigsten Umgangsformen mit Spring Boot: DI, Schichtentrennung, Konfiguration, Datenbank-Disziplin.',
  icon: 'icon-book',
  markdown: `
## Constructor Injection — immer

Abhaengigkeiten ueber den Konstruktor, Felder \`final\`. Das macht
Abhaengigkeiten sichtbar, Objekte unveraenderlich und Tests trivial.

\`\`\`java
@Service
public class ProgressService {
  private final TopicRepository topicRepository;
  private final Clock clock;

  public ProgressService(TopicRepository topicRepository, Clock clock) {
    this.topicRepository = topicRepository;
    this.clock = clock;
  }
}
\`\`\`

> **Best Practice:** Kein \`@Autowired\` auf Felder — nie. Spring erzeugt
> dann nicht-mockbare Objekte, und du merkst das Problem erst beim ersten
> Unit-Test.

---

## Schichten sauber trennen

\`\`\`text
Controller  →   Service   →   Repository   →   Entity
  (HTTP)        (Fachlogik)     (Datenzugriff)     (DB-Abbild)
\`\`\`

- **Controller**: parst HTTP, validiert Eingang, ruft Service, formatiert
  Antwort. **Keine Fachlogik.**
- **Service**: implementiert Fachlogik, kennt HTTP nicht.
- **Repository**: spricht SQL (per \`JpaRepository\`).
- **Entity**: technischer Zustand der Datenbank.

> **Best Practice:** Nie von innen nach aussen zugreifen (Service ruft nie
> Controller auf). Wenn du das machen moechtest, fehlt eine Abstraktion —
> ein Event oder ein Interface, das der Service besitzt.

---

## DTOs vs. Entities

Entities haben interne Details (Lazy-Loading, IDs, Hash), die nicht nach
aussen gehoeren:

\`\`\`java
// API-Grenze (Input)
public record CreateTopicRequest(@NotBlank String title, @Positive int phaseId) {}

// API-Grenze (Output)
public record TopicDto(Long id, String title, boolean isDone) {}

// intern: JPA-Entity bleibt im Repository-Layer
\`\`\`

> **Best Practice:** Mappe am Rand des Service-Layers (\`TopicDto.from(entity)\`).
> Baue nie einen Controller, der \`EntityManager\` direkt injiziert bekommt.

---

## Konfiguration ueber \`@ConfigurationProperties\`

Gruppiere eigene Settings typsicher in einer Klasse statt einzelner
\`@Value("\${...}")\`-Annotationen:

\`\`\`java
@ConfigurationProperties(prefix = "learntrack")
public record LearnTrackProperties(String exportPath, int cacheTtlSeconds) {}
\`\`\`

\`\`\`yaml
learntrack:
  export-path: /tmp/export
  cache-ttl-seconds: 30
\`\`\`

> **Best Practice:** Halte \`application.yml\` minimal. Lokale Defaults sind
> okay; produktive Secrets kommen per Umgebungsvariable oder Secret-Store.

---

## Flyway statt \`ddl-auto=update\`

\`spring.jpa.hibernate.ddl-auto=update\` ist eine Falle: Hibernate
aktualisiert still das Schema — bis zum Tag, an dem eine Umbenennung Daten
kostet. **Flyway** macht Migrations explizit, versioniert und
wiederholbar:

\`\`\`text
src/main/resources/db/migration/
  V1__init.sql
  V2__add_topic_note.sql
  V3__create_study_session.sql
\`\`\`

\`\`\`properties
# application.properties (Produktion)
spring.jpa.hibernate.ddl-auto=validate
\`\`\`

> **Best Practice:** Migrations sind **append-only**: Eine einmal
> committede Datei wird nie geaendert, nur eine neue \`V4\` ergaenzt.
> In jedem Team ist sonst Chaos vorprogrammiert.

---

## Package-Struktur: by Feature, nicht by Layer

\`\`\`text
com.learntrack.progress
  ├── TopicController.java
  ├── TopicService.java
  ├── TopicRepository.java
  └── Topic.java
\`\`\`

> **Best Practice:** Package-by-Feature (alle Klassen eines Fachmoduls
> zusammen) statt Package-by-Layer (\`controller\`, \`service\`, \`repository\`
> parallel). Das haelt Fachlichkeiten zusammen und ist die Voraussetzung,
> spaeter Spring Modulith sauber anzuwenden.

---

## Schnellhilfen im Zweifel

- **„Bean nicht gefunden"**: Ist die Klasse im gescannten Package? Fehlt
  ein Stereotype? Passt die Abhaengigkeit (Interface vs. Implementierung)?
- **„LazyInitializationException"**: Entity wurde ausserhalb der
  Transaktion auf lazy-Beziehungen zugegriffen. Loese das im Service mit
  \`@Transactional(readOnly = true)\` und nutze DTOs.
- **„Port already in use"**: Eine zweite Instanz laeuft noch.
  \`lsof -i :8080\` / \`kill -9 <pid>\`, oder per \`server.port=0\` und zufaelligem
  freien Port.
- **„Flyway checksum mismatch"**: Du hast eine alte \`V?_…\`.sql veraendert.
  Zurueckrollen oder eine neue \`V(n+1)\` mit dem Fix erstellen; nie
  bestehende Migration anfassen.

---

**Quellen:** [Spring Academy (kostenlos)](https://spring.academy/courses) ·
[Baeldung](https://www.baeldung.com) · „Effective Java"
`,
}
