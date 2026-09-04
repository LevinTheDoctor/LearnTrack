/* ==========================================================================
   LearnTrack — Lektionen Phase 3: Web & Persistenz
   IDs 301..308.
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE3_LESSONS: TopicLessonMap = {
  301: `
## Was ist das?

Ein **REST-Controller** exponiert HTTP-Endpunkte. Die wichtigsten
Annotationen: \`@RestController\` (kombiniert \`@Controller\` + \`@ResponseBody\`),
\`@GetMapping\`, \`@PostMapping\`, \`@PutMapping\`, \`@DeleteMapping\`,
\`@PathVariable\`, \`@RequestBody\`, \`ResponseEntity<T>\`.

## Warum ist es wichtig?

Damit baust du die Schnittstelle, die dein Frontend (diese App, curl,
Postman, spaeter ein zweiter Service) konsumiert.

\`\`\`java
@RestController
@RequestMapping("/api/topics")
public class TopicController {

  @GetMapping("/{id}")
  public ResponseEntity<TopicDto> get(@PathVariable long id) {
    return service.findById(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());     // 404 statt leer
  }

  @PostMapping
  public ResponseEntity<TopicDto> create(@Valid @RequestBody CreateTopicRequest req) {
    TopicDto created = service.create(req);
    return ResponseEntity.status(201).body(created);    // korrekter Status
  }
}
\`\`\`

> **Best Practice:** Nutze \`ResponseEntity\`, um Statuscodes explizit zu
> setzen (201 bei Erstellung, 404 bei nicht gefunden, 400 bei Validierungs-
> fehler). Baue alle Pfade als logische Ressourcen im Plural
> (\`/api/topics\`, nicht \`/api/getTopic\`).

**Weiter, wenn:**
- [ ] Du hast einen Controller mit GET/POST/Put/Delete
- [ ] Du kennst den Unterschied zwischen \`@Controller\` und \`@RestController\`

**Quellen:** [Spring Guide: Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/)
`,

  302: `
## Was ist das?

Ein **DTO (Data Transfer Object)** trennt das nach aussen exponierte
API-Modell von der internen Entity. Ein \`record TopicDto(Long id, String
title)\` zeigt nur das, was die API preisgeben soll.

## Warum ist es wichtig?

Wenn du Entities direkt serialisierst, leaken interne Felder (IDs, Hash,
Beziehungen, Lazy-Proxies) und die API bricht bei der kleinsten Schema-
Aenderung.

\`\`\`java
// API-Modell (flach, sicher, dokumentierbar)
public record TopicDto(Long id, String title, boolean isDone) {}

// Mapping an einer einzigen Stelle
public static TopicDto dto(Topic t) {
  return new TopicDto(t.getId(), t.getTitle(), t.isDone());
}
\`\`\`

> **Best Practice:** Mapping per **Konstruktor oder statischer Methode**
> (\`TopicDto.from(entity)\`) — das ist explizit und debugging-freundlich.
> MapStruct nur dann einfuehren, wenn du wirklich viele Mappings hast;
> nicht wegen „Professionell wirkt das".

**Weiter, wenn:**
- [ ] Kein Controller liefert mehr eine Entity direkt zurueck
- [ ] Du kannst erklaeren, welches Problem Lazy-Loading beim JSON-Export macht

**Quellen:** Baeldung: [DTO-Pattern](https://www.baeldung.com/java-dto-pattern)
`,

  303: `
## Was ist das?

**Bean Validation** prueft Eingabedaten deklarativ, indem du Constraints
auf DTO-Records legst (\`@NotBlank\`, \`@Size\`, \`@Positive\`). Im Controller
loest \`@Valid\` die Pruefung aus.

## Warum ist es wichtig?

„Trust no input." Jede Daten, die von aussen kommt, muss validiert werden —
bevor sie in deine Fachlogik oder gar die Datenbank gelangt.

\`\`\`java
public record CreateTopicRequest(
    @NotBlank String title,
    @Positive int phaseId,
    @Size(max = 2000) String note) {}
\`\`\`

Bei Fehlern wirft Spring \`MethodArgumentNotValidException\`, aus der du spaeter
(Thema 307) ein sauberes 400 mit RFC-9457-\`ProblemDetail\` baust.

> **Best Practice:** Validierungen auf dem **Request-Record** (API-Grenze),
> nicht auf der Entity — sonst wird das API-Format unfreiwillig an der
> DB-Struktur verankert. Pruefe ausserdem im Service noch einmal fachliche
> Regeln, die sich nicht in einer Annotation abbilden lassen.

**Weiter, wenn:**
- [ ] Deine POST-Endpunkte verwerfen ungueltige Payloads mit 400
- [ ] Du hast mindestens einen eigenen Validator-Typ benannt

**Quellen:** [Spring-Boot-Referenz: Validation](https://docs.spring.io/spring-boot/io.html#io.validation)
`,

  304: `
## Was ist das?

**Spring Data JPA** implementiert Repositories zur Compile-Zeit: du schreibst
ein Interface, Spring generiert die CRUD-Queries (inkl. abgeleiteter
\`findBy…\`-Methoden).

## Warum ist es wichtig?

Es ist der produktive Standardweg zur Relationalen Persistenz — du kommst
ohne handgeschriebenes SQL fuer die 90 %-Faelle aus.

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

> **Best Practice:** Verwende \`GenerationType.IDENTITY\` fuer PostgreSQL
> (autoincrement-Spalte). Halte Entities schlank — keine Fetch-
> Schachtelungen (\`fetch = EAGER\` auf \`@ManyToOne\` kann zu N+1-Queries
> werden: lieber \`LAZY\` und bei Bedarf per JOIN FETCH laden).

**Weiter, wenn:**
- [ ] Du hast ein Repository mit abgeleiteten Query-Methoden
- [ ] Du kannst \`JpaRepository\` vs. \`CrudRepository\` abgrenzen

**Quellen:** [Spring Guide: Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa)
`,

  305: `
## Was ist das?

Lokal laeuft deine produktionsnahe **PostgreSQL** in Docker. Alternativ ist
**SQLite** via \`org.xerial:sqlite-jdbc\` +
\`hibernate-community-dialects\` moeglich (z. B. fuer kleine Desktop-Tools).

## Warum ist es wichtig?

„Develop against what you deploy" — wenn in Produktion PostgreSQL laeuft,
solltest du lokal nicht gegen H2 entwickeln, nur weil das einfacher ist.
Docker loest das elegant.

\`\`\`yaml
# compose.yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: learntrack
      POSTGRES_PASSWORD: localdev
\`\`\`

> **Best Practice:** Pro Datenbank einen eigenen Compose-Service +
> Named Volume. Nutze H2 (In-Memory) hoechstens fuer erste Unit-Tests —
> nie als „produktive lokale Datenbank", weil SQL-Dialekt und
> Transaction-Verhalten sich von PostgreSQL unterscheiden.

**Weiter, wenn:**
- [ ] PostgreSQL-Container laeuft, App verbindet sich
- [ ] Du kennst den Unterschied zwischen Container entfernen und Volume loeschen

**Quellen:** [Docker Hub: postgres](https://hub.docker.com/_/postgres) ·
[Baeldung: Spring Boot mit SQLite](https://www.baeldung.com/spring-boot-sqlite)
`,

  306: `
## Was ist das?

**Flyway** fuehrt versionierte SQL-Migrationsskripte aus
(\`V1__init.sql\`, \`V2__add_note_column.sql\`, …) und merkt sich, welche
bereits gelaufen sind.

## Warum ist es wichtig?

Das \`ddl-auto=update\`-„Feature" von Hibernate ist eine Falle: Es „repariert"
Schema-Differenzen still — bis du einmal eine produktive Tabelle ungewollt
umbenennst oder loescht. Flyway macht Migrationen explizit und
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
> \`ddl-auto=update\` machen; Flyway fuehrt lokal trotzdem (greift nicht
> in den Weg). In Produktion immer \`validate\` — Schema kommt ausschliesslich
> aus Flyway. Schreibe Migrationen rueckwaertskompatibel (additiv), das
> vereinfacht Deployments.

**Weiter, wenn:**
- [ ] Es gibt eine \`db/migration\` mit mindestens einer Versionsdatei
- [ ] \`flyway_schema_history\` zeigt die ausgefuehrten Migrationen

**Quellen:** [Flyway-Doku](https://documentation.red-gate.com/flyway)
`,

  307: `
## Was ist das?

Zentrales Exception-Handling: \`@RestControllerAdvice\` +
\`@ExceptionHandler\` faengt Fehler aus Controllern ab und baut eine
einheitliche Fehlerantwort (RFC-9457 \`ProblemDetail\`).

## Warum ist es wichtig?

Ohne Advice muss jeder Controller seine Fehler selbst formatieren — das wird
inkonsistent. Mit Advice gibt es einen Ort fuer das Fehler-JSON.

\`\`\`java
@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(TopicNotFoundException.class)
  public ProblemDetail handleNotFound(TopicNotFoundException ex) {
    var problem = ProblemDetail.forStatus(404);
    problem.setTitle("Topic nicht gefunden");
    problem.setDetail(ex.getMessage());
    problem.setProperty("timestamp", Instant.now());
    return problem;
  }
}
\`\`\`

\`\`\`json
HTTP/1.1 404 Not Found
Content-Type: application/problem+json

{ "title": "Topic nicht gefunden",
  "status": 404,
  "detail": "Es gibt kein Topic mit der ID 42",
  "timestamp": "2026-09-02T10:15:00Z" }
\`\`\`

> **Best Practice:** Werfe im Service fachliche Exceptions
> (\`TopicNotFoundException\`), nie \`ResponseStatusException\` — so bleibt
> der Service frei von Web-Technologie. \`ProblemDetail\` ist seit Spring 6
> eingebaut: nutze stets \`application/problem+json\`.

**Weiter, wenn:**
- [ ] Jeder 404/400-Fehler liefert \`application/problem+json\`
- [ ] Die Advice-Klasse existiert und deckt NotFound + Validation ab

**Quellen:** [Baeldung: Error Handling for REST with Spring](https://www.baeldung.com/exception-handling-for-rest-with-spring)
`,

  308: `
## Mini-Projekt: „LearnTrack REST-API"

Du baust die komplette CRUD-API fuer Phasen, Topics und Lernstunden — den
Kern-Service, der bis zum Ende der Roadmap weiterwaechst (Phase 3 bis 7).

## Auftrag

1. Entities: \`Phase\`, \`Topic\`, \`StudySession\` (JPA, PostgreSQL via
   compose.yaml).
2. Flyway: \`V1__init.sql\` legt die drei Tabellen an.
3. Endpunkte: \`GET/POST/PUT/DELETE /api/topics\`, plus \`PATCH
   /api/topics/{id}/done\` (setzt \`is_done\` + \`done_at\`).
4. DTOs + \`@Valid\` (Titel \`@NotBlank\`; \`minutes\` \`@Positive\`).
5. \`@RestControllerAdvice\` fuer NotFound und Validation, Ausgabe
   \`application/problem+json\`.
6. Teste alles manuell mit dem IntelliJ-HTTP-Client (\`requests.http\`).

> **Best Practice:** Halte die Schichten sauber: Controller → Service →
> Repository → Entity. Der Controller vermittelt nur HTTP, der Service
> enthaelt Fachlogik, das Repository spricht SQL. Kein Cross-Layer-Zugriff.

**Weiter, wenn:**
- [ ] \`GET /api/topics\` liefert die geseedeten Phasen als JSON
- [ ] \`PATCH …/done\` persistiert und liefert 200 mit aktualisiertem DTO
- [ ] Ungueltige POST-Payload wird mit 400 + \`ProblemDetail\` beantwortet

**Quellen:** [Spring Guide: Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/) ·
[Dan Vegas Tutorials](https://www.danvega.dev)
`,
}
