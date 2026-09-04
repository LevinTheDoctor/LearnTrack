/* ==========================================================================
   LearnTrack — Lektionen Phase 5: Persistenz
   Node-IDs 601..606 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PERSISTENCE_LESSONS: TopicLessonMap = {
  601: `
## Was ist das?

**JDBC** ist die Java-API für relationale Datenbanken: \`DataSource\` liefert
Verbindungen, \`JdbcTemplate\` (Spring-Helper) kapselt Connection/Statement/
ResultSet-Behandlung. Parameter-Binding per \`?\`-Platzhalter verhindert
SQL-Injection.

## Warum ist es wichtig?

JPA abstrahiert JDBC — aber JDBC zu verstehen heißt zu verstehen, was
wirklich passiert: Wie viele SQL-Queries laufen? Wie mappe ich Zeilen auf
Objekte? Beim Debugging von Performance-Problemen kommst du zurück auf
diese Ebene.

\`\`\`java
@Repository
public class JdbcTopicRepository {

  private final JdbcTemplate jdbc;

  public JdbcTopicRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

  List<Topic> findByPhase(long phaseId) {
    return jdbc.query(
        "SELECT id, title, is_done FROM topic WHERE phase_id = ?",
        (rs, i) -> new Topic(rs.getLong("id"), rs.getString("title"),
                             rs.getBoolean("is_done")),
        phaseId);
  }
}
\`\`\`

> **Best Practice:** Immer **PreparedStatement**-Binding (die \`?\`-Parameter
> des JdbcTemplate) statt String-Konkatenation — das ist zugleich die
> SQL-Injection-Abwehr. Zeilen-Maps als Records statt Mutable-DTOs.

**Weiter, wenn:**
- [ ] JdbcTemplate-Query mit Parameter-Binding geschrieben
- [ ] SQL-Injection-Gefahr von String-Konkatenation erklärt
- [ ] Ein ResultSet auf ein Record gemappt

**Quellen:** [Spring-Framework-Referenz: JDBC](https://docs.spring.io/spring-framework/reference/data-access/jdbc.html)
`,

  602: `
## Was ist das?

**Spring Data JPA** implementiert Repositories zur Compile-Zeit: du schreibst
ein Interface, Spring generiert die CRUD-Queries (inkl. abgeleiteter
\`findBy…\`-Methoden).

## Warum ist es wichtig?

Es ist der produktive Standardweg zur relationalen Persistenz — du kommst
ohne handgeschriebenes SQL für die 90 %-Fälle aus.

\`\`\`java
@Entity
public class Topic {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private String title;
  private boolean done;
}

public interface TopicRepository extends JpaRepository<Topic, Long> {
  List<Topic> findByDone(boolean done);      // abgeleitete Query
  Optional<Topic> findByTitle(String title);
}
\`\`\`

> **Best Practice:** Verwende \`GenerationType.IDENTITY\` für PostgreSQL
> (autoincrement-Spalte). Halte Entities schlank — keine Fetch-
> Schachtelungen (\`fetch = EAGER\` auf \`@ManyToOne\` kann zu N+1-Queries
> werden: lieber \`LAZY\` und bei Bedarf per JOIN FETCH laden).

**Weiter, wenn:**
- [ ] Repository mit abgeleiteten Query-Methoden gebaut
- [ ] \`JpaRepository\` vs. \`CrudRepository\` abgegrenzt
- [ ] Erzeugtes SQL im Log geprüft (spring.jpa.show-sql)

**Quellen:** [Spring Guide: Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa)
`,

  603: `
## Was ist das?

**Beziehungen** (\`@OneToMany\`, \`@ManyToOne\`, \`@ManyToMany\`) verbinden
Entities. **Transaktionen** (\`@Transactional\`) machen Operationen atomar.
Das **N+1-Problem**: Eine Liste von N Entities löst N zusätzliche Queries
für Beziehungen aus — der Performance-Klassiker.

## Warum ist es wichtig?

N+1 fällt nicht im Unit-Test auf, sondern in Produktion unter Last. Wer es
im SQL-Log erkennt, behebt es in Minuten.

\`\`\`java
@Entity
public class Topic {
  @ManyToOne(fetch = FetchType.LAZY)      // LAZY ist der Default-Weg
  @JoinColumn(name = "phase_id")
  private Phase phase;
}

// N+1 behoben: alles in einer Query
@Query("SELECT t FROM Topic t JOIN FETCH t.phase WHERE t.done = :done")
List<Topic> findWithPhaseByDone(@Param("done") boolean done);
\`\`\`

\`\`\`java
@Transactional(readOnly = true)
public List<TopicDto> loadAll() { /* Service statt Repository annotieren */ }
\`\`\`

> **Best Practice:** \`@Transactional\` an den **Service** (die fachliche
> Einheit), nicht an jedes Repository. \`readOnly = true\` für reine Lese-
> Pfadé ist ein echter Optimierungs-Hebel. Fetch-Typ default \`LAZY\`,
> EAGER nur mit Begründung. N+1 erkennst du im Log: viele identische
> SELECTs mit wechselnden IDs. Fix: JOIN FETCH, \`@EntityGraph\` oder
> Batch-Size.

**Weiter, wenn:**
- [ ] Beziehung mit LAZY-Fetch modelliert
- [ ] N+1 im SQL-Log erkannt und per JOIN FETCH behoben
- [ ] @Transactional-Begründung Service vs. Repository formuliert

**Quellen:** [Spring-Framework-Referenz: Transactions](https://docs.spring.io/spring-framework/reference/data-access/transaction.html) ·
[Baeldung: N+1](https://www.baeldung.com/spring-data-jpa-nplus1)
`,

  604: `
## Was ist das?

Lokal läuft deine produktionsnahe **PostgreSQL** in Docker. Alternativ ist
**SQLite** via \`org.xerial:sqlite-jdbc\` +
\`hibernate-community-dialects\` möglich (z. B. für kleine Desktop-Tools).

## Warum ist es wichtig?

„Develop against what you deploy" — wenn in Produktion PostgreSQL läuft,
solltest du lokal nicht gegen H2 entwickeln, nur weil das einfacher ist.
Docker löst das elegant.

\`\`\`yaml
# compose.yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: learntrack
      POSTGRES_PASSWORD: localdev
\`\`\`

\`\`\`yaml
# application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/learntrack
    username: learntrack
    password: localdev
\`\`\`

> **Best Practice:** Pro Datenbank einen eigenen Compose-Service +
> Named Volume. Nutze H2 (In-Memory) höchstens für erste Unit-Tests —
> nie als „produktive lokale Datenbank", weil SQL-Dialekt und
> Transaction-Verhalten sich von PostgreSQL unterscheiden.

**Weiter, wenn:**
- [ ] PostgreSQL-Container läuft, App verbindet sich
- [ ] Du kennst den Unterschied zwischen Container entfernen und Volume löschen

**Quellen:** [Docker Hub: postgres](https://hub.docker.com/_/postgres) ·
[Baeldung: Spring Boot mit SQLite](https://www.baeldung.com/spring-boot-sqlite)
`,

  605: `
## Was ist das?

**Flyway** führt versionierte SQL-Migrationsskripte aus
(\`V1__init.sql\`, \`V2__add_note_column.sql\`, …) und merkt sich, welche
bereits gelaufen sind.

## Warum ist es wichtig?

Das \`ddl-auto=update\`-„Feature" von Hibernate ist eine Falle: Es „repariert"
Schema-Differenzen still — bis du einmal eine produktive Tabelle ungewollt
umbenennst oder löschst. Flyway macht Migrationen explizit und
wiederholbar.

\`\`\`sql
-- src/main/resources/db/migration/V1__init.sql
CREATE TABLE topic (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  is_done BOOLEAN NOT NULL DEFAULT false
);
\`\`\`

\`\`\`properties
# application.properties — Produktion
spring.jpa.hibernate.ddl-auto=validate
\`\`\`

> **Best Practice:** Im lokalen Entwicklungsprofil darf Hibernate
> \`ddl-auto=update\` machen; Flyway führt lokal trotzdem (greift nicht
> in den Weg). In Produktion immer \`validate\` — Schema kommt ausschließlich
> aus Flyway. Schreibe Migrationen rückwärtskompatibel (additiv), das
> vereinfacht Deployments.

**Weiter, wenn:**
- [ ] Es gibt eine \`db/migration\` mit mindestens einer Versionsdatei
- [ ] \`flyway_schema_history\` zeigt die ausgeführten Migrationen
- [ ] Eine zweite additive Migration (V2) sauber angewendet

**Quellen:** [Flyway-Doku](https://documentation.red-gate.com/flyway)
`,

  606: `
## Mini-Projekt: „LearnTrack REST-API"

Du baust die komplette CRUD-API für Phasen, Topics und Lernstunden — den
Kern-Service, der bis zum Ende der Roadmap weiterwächst (Phase 5 bis 9).

## Auftrag

1. Entities: \`Phase\`, \`Topic\`, \`StudySession\` (JPA, PostgreSQL via
   compose.yaml).
2. Flyway: \`V1__init.sql\` legt die drei Tabellen an.
3. Endpunkte: \`GET/POST/PUT/DELETE /api/topics\`, plus \`PATCH
   /api/topics/{id}/done\` (setzt \`is_done\` + \`done_at\`).
4. DTOs + \`@Valid\` (Titel \`@NotBlank\`; \`minutes\` \`@Positive\`).
5. \`@RestControllerAdvice\` für NotFound und Validation, Ausgabe
   \`application/problem+json\`.
6. Teste alles manuell mit dem IntelliJ-HTTP-Client (\`requests.http\`).
7. Bonus: \`GET /api/progress\` liefert Prozent pro Phase.

> **Best Practice:** Halte die Schichten sauber: Controller → Service →
> Repository → Entity. Der Controller vermittelt nur HTTP, der Service
> enthält Fachlogik, das Repository spricht SQL. Kein Cross-Layer-Zugriff.

**Weiter, wenn:**
- [ ] \`GET /api/topics\` liefert die geseedeten Phasen als JSON
- [ ] \`PATCH …/done\` persistiert und liefert 200 mit aktualisiertem DTO
- [ ] Ungültige POST-Payload wird mit 400 + \`ProblemDetail\` beantwortet

**Quellen:** [Spring Guide: RESTful Web Service](https://spring.io/guides/gs/rest-service)
`,
}