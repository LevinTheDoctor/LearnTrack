/* ==========================================================================
   LearnTrack — Lektionen Phase 4: Web & REST
   Node-IDs 501..505 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const WEB_REST_LESSONS: TopicLessonMap = {
  501: `
## Was ist das?

Ein **REST-Controller** exponiert HTTP-Endpunkte. Die wichtigsten
Annotationen: \`@RestController\` (kombiniert \`@Controller\` +
\`@ResponseBody\`), \`@GetMapping\`, \`@PostMapping\`, \`@PutMapping\`,
\`@DeleteMapping\`, \`@PathVariable\`, \`@RequestParam\`, \`@RequestBody\`,
\`ResponseEntity<T>\`.

## Warum ist es wichtig?

Damit baust du die Schnittstelle, die dein Frontend (diese App, curl,
Postman, später ein zweiter Service) konsumiert.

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
- [ ] Controller mit GET/POST/PUT/DELETE gebaut
- [ ] Unterschied \`@Controller\` vs. \`@RestController\` erklärt
- [ ] Statuscodes per ResponseEntity explizit gesetzt

**Quellen:** [Spring-Framework-Referenz: MVC Controller](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html) ·
[Spring Guide: RESTful Web Service](https://spring.io/guides/gs/rest-service)
`,

  502: `
## Was ist das?

Ein **DTO (Data Transfer Object)** trennt das nach außen exponierte
API-Modell von der internen Entity. Ein \`record TopicDto(Long id, String
title)\` zeigt nur das, was die API preisgeben soll.

## Warum ist es wichtig?

Wenn du Entities direkt serialisierst, leaken interne Felder (IDs, Hash,
Beziehungen, Lazy-Proxies) und die API bricht bei der kleinsten Schema-
Änderung.

\`\`\`java
// API-Modell (flach, sicher, dokumentierbar)
public record TopicDto(Long id, String title, boolean isDone) {}

// Mapping an einer einzigen Stelle
public static TopicDto from(Topic t) {
  return new TopicDto(t.getId(), t.getTitle(), t.isDone());
}
\`\`\`

> **Best Practice:** Mapping per **Konstruktor oder statischer Fabrik**
> (\`TopicDto.from(entity)\`) — das ist explizit und debugging-freundlich.
> MapStruct nur dann einführen, wenn du wirklich viele Mappings hast;
> nicht wegen „professionell wirkt das".

**Weiter, wenn:**
- [ ] Kein Controller liefert noch eine Entity direkt zurück
- [ ] Du kannst erklären, welches Problem Lazy-Loading beim JSON-Export macht

**Quellen:** [Baeldung: DTO-Pattern](https://www.baeldung.com/java-dto-pattern)
`,

  503: `
## Was ist das?

**Bean Validation** prüft Eingabedaten deklarativ, indem du Constraints
auf DTO-Records legst (\`@NotBlank\`, \`@Size\`, \`@Positive\`). Im Controller
löst \`@Valid\` die Prüfung aus.

## Warum ist es wichtig?

„Trust no input." Jede Daten, die von außen kommt, muss validiert werden —
bevor sie in deine Fachlogik oder gar die Datenbank gelangt.

\`\`\`java
public record CreateTopicRequest(
    @NotBlank String title,
    @Positive int phaseId,
    @Size(max = 2000) String note) {}
\`\`\`

Bei Fehlern wirft Spring \`MethodArgumentNotValidException\`, aus der du später
(Thema 504) ein sauberes 400 mit RFC-9457-\`ProblemDetail\` baust.

Eigene Constraints:

\`\`\`java
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = NoLeadingSpaceValidator.class)
public @interface NoLeadingSpace {
  String message() default "Titel darf nicht mit Leerzeichen beginnen";
  Class<?>[] groups() default {};
  Class<? extends Payload>[] payload() default {};
}
\`\`\`

> **Best Practice:** Validierungen auf dem **Request-Record** (API-Grenze),
> nicht auf der Entity — sonst wird das API-Format unfreiwillig an der
> DB-Struktur verankert. Prüfe außerdem im Service noch einmal fachliche
> Regeln, die sich nicht in einer Annotation abbilden lassen.

**Weiter, wenn:**
- [ ] POST-Endpunkte verwerfen ungültige Payloads mit 400
- [ ] Ein eigener Constraint-Validator gebaut

**Quellen:** [Spring-Boot-Referenz: Validation](https://docs.spring.io/spring-boot/reference/io/validation.html)
`,

  504: `
## Was ist das?

Zentrales Exception-Handling: \`@RestControllerAdvice\` +
\`@ExceptionHandler\` fängt Fehler aus Controllern ab und baut eine
einheitliche Fehlerantwort (RFC-9457 \`ProblemDetail\`).

## Warum ist es wichtig?

Ohne Advice muss jeder Controller seine Fehler selbst formatieren — das wird
inkonsistent. Mit Advice gibt es einen Ort für das Fehler-JSON.

\`\`\`java
@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(TopicNotFoundException.class)
  public ProblemDetail handleNotFound(TopicNotFoundException ex) {
    var problem = ProblemDetail.forStatus(HttpStatus.NOT_FOUND);
    problem.setTitle("Topic nicht gefunden");
    problem.setDetail(ex.getMessage());
    problem.setProperty("timestamp", Instant.now());
    return problem;
  }

  // Fallback für alles Unerwartete — niemals Stacktraces nach außen
  @ExceptionHandler(Exception.class)
  public ProblemDetail handleUnexpected(Exception ex) {
    var problem = ProblemDetail.forStatus(HttpStatus.INTERNAL_SERVER_ERROR);
    problem.setTitle("Interner Fehler");
    problem.setDetail("Bitte später erneut versuchen.");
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
> eingebaut: nutze stets \`application/problem+json\`. Der Fallback-Handler
> loggt den Stacktrace serverseitig, aber gibt keine Details nach außen.

**Weiter, wenn:**
- [ ] Jeder 404/400-Fehler liefert \`application/problem+json\`
- [ ] Die Advice deckt NotFound + Validation + unerwartete Fehler ab

**Quellen:** [Baeldung: Error Handling for REST](https://www.baeldung.com/exception-handling-for-rest-with-spring) ·
[RFC 9457: Problem Details](https://www.rfc-editor.org/rfc/rfc9457)
`,

  505: `
## Was ist das?

**springdoc-openapi** generiert aus deinen Controllern automatisch eine
OpenAPI-3-Spezifikation (\`/v3/api-docs\`) und eine interaktive
**Swagger UI** (\`/swagger-ui.html\`).

## Warum ist es wichtig?

Eine API, die man ohne Doku nicht versteht, ist eine API, die niemand
richtig nutzt. Automatisch generierte Doku wird nicht vergessen —
handgeschriebene wird es.

\`\`\`xml
<dependency>
  <groupId>org.springdoc</groupId>
  <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
  <version>2.8.9</version>   <!-- verwaltet nicht durch Boot-BOM -->
</dependency>
\`\`\`

\`\`\`java
@Operation(summary = "Liefert ein Topic anhand seiner ID")
@GetMapping("/{id}")
public ResponseEntity<TopicDto> get(@PathVariable long id) { /* … */ }
\`\`\`

> **Best Practice:** Beschreibe Endpunkte mit \`@Operation\` und
> \`@Tag\` knapp auf Deutsch — die Doku ist Teil der API. Halte die
> OpenAPI-Spezifikation im Auge, wenn du Endpunkte umbenennst: Sie muss
> mitziehen, sonst ist sie wertlos.

**Weiter, wenn:**
- [ ] \`/swagger-ui.html\` und \`/v3/api-docs\` erreichbar
- [ ] Mindestens eine @Operation-Beschreibung gepflegt

**Quellen:** [springdoc-openapi](https://springdoc.org/)
`,
}