/* ==========================================================================
   LearnTrack — Handbuch-Seite: HTTP & REST
   Konzept-Doku zu Request-Methoden, Statuscodes, Idempotenz,
   Content Negotiation und RFC-9457 ProblemDetail.
   ========================================================================== */

import type { Guide } from '../types'

export const GUIDE_HTTP_REST: Guide = {
  id: 'http-rest',
  title: 'HTTP & REST von Grund auf',
  intro: 'Methoden, Statuscodes, Idempotenz, Content Negotiation und saubere Fehlerantworten per RFC-9457.',
  icon: 'icon-book',
  markdown: `
## Was ist HTTP?

**HTTP** ist das Uebertragungsprotokoll des Webs: ein Klartext-Austausch aus
**Request** (Methode + Pfad + Header + optional Body) und **Response**
(Status + Header + Body). REST nutzt HTTP als **Anwendungsprotokoll**, indem
es Ressourcen und deren Operationen auf HTTP-Methoden abbildet.

\`\`\`http
POST /api/topics HTTP/1.1
Host: localhost:8080
Content-Type: application/json

{ "title": "Streams verstehen" }

HTTP/1.1 201 Created
Location: /api/topics/42
Content-Type: application/json

{ "id": 42, "title": "Streams verstehen", "isDone": false }
\`\`\`

---

## Methoden und ihre Semantik

| Methode | Aktion | Idempotent? | Body im Response |
| --- | --- | --- | --- |
| GET | Ressource lesen | Ja | Ja |
| POST | Neue Ressource / Aktion | Nein | Meist (erzeugte Ressource) |
| PUT | Ressource vollstaendig ersetzen | Ja | Meist (aktualisierte) |
| PATCH | Ressource teilweise aendern | Nein* | Meist |
| DELETE | Ressource loeschen | Ja | Oft leer (204) |

**Idempotent** bedeutet: Ob du \`DELETE /api/topics/42\` einmal oder zehnmal
sendest, das Ergebnis ist dasselbe (die Ressource ist danach weg). Bei
\`POST\` waere das nicht so — jedes \`POST\` legt etwas Neues an.
*PATCH ist technisch nicht garantiert idempotent, haengt von der Art der
Aenderungsanweisung ab.

> **Best Practice:** \`POST\` nur fuer „Erzeugen" oder echte Aktionen
> (z. B. \`POST /api/topics/42/complete\`). Verwende nie \`GET\` fuer
> veraendernde Operationen — Browser, Caches und Bots erwarten, dass GET
> nebenwirkungsfrei ist und rufen es ggf. selbsttaetig auf.

---

## Statuscodes — die Sprache des Servers

Spring Boot setzt oft sinnvolle Defaults, aber du solltest sie explizit
festlegen:

| Code | Bedeutung | Wann |
| --- | --- | --- |
| 200 OK | Erfolgreich gelesen/aktualisiert | GET, PUT, PATCH |
| 201 Created | Ressource wurde erstellt | POST erfolgreich |
| 204 No Content | Erfolg, kein Body noetig | DELETE |
| 400 Bad Request | Client-Fehler (Validierung, JSON-Format) | @Valid schlaegt fehl |
| 401 Unauthorized | Kein Login | Auth fehlt |
| 403 Forbidden | Eingeloggt, aber keine Berechtigung | Rechte fehlen |
| 404 Not Found | Ressource existiert nicht | \`findById\` leer |
| 409 Conflict | Fachlicher Konflikt (z. B. Duplikat) | Unique-Constraint |
| 500 Internal Server Error | Unerwarteter Serverfehler | unerwartet |

> **Best Practice: 201 mit \`Location\`-Header.** Nach erfolgreicher
> Erstellung soll die Antwort die URI der neuen Ressource tragen — so kann
> der Client direkt nachfragen:
> \`ResponseEntity.created(URI.create("/api/topics/" + id)).body(dto)\`.

---

## Content Negotiation

Client und Server einigen sich ueber das Format per Header:

\`\`\`http
Accept: application/json
Content-Type: application/json
\`\`\`

Spring Boot waehlt daraus das richtige \`HttpMessageConverter\`
(JSON standardmaessig, wenn Jackson auf dem Classpath ist). Bei
Fehlerantworten soll die App \`application/problem+json\` liefern (siehe
naechster Abschnitt).

---

## Fehler sauber beantworten: RFC-9457 ProblemDetail

Statt selbstgestrickten Fehler-JSONs gibt es seit 2024 einen Standard:
\`application/problem+json\` mit den Feldern \`type\`, \`title\`, \`status\`,
\`detail\` und optionalen Erweiterungen.

\`\`\`java
@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(TopicNotFoundException.class)
  public ProblemDetail handleNotFound(TopicNotFoundException ex) {
    var problem = ProblemDetail.forStatus(404);
    problem.setTitle("Topic nicht gefunden");
    problem.setDetail(ex.getMessage());
    return problem;
  }
}
\`\`\`

\`\`\`http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json

{
  "type": "about:blank",
  "title": "Topic nicht gefunden",
  "status": 404,
  "detail": "Es gibt kein Topic mit der ID 42"
}
\`\`\`

> **Best Practice:** Nutze ausdruecklich \`application/problem+json\`, nicht
> nur „ein JSON mit error-Feld". Es ist seit Spring 6 direkt eingebaut
> (\`ProblemDetail\`) und macht Fehler fuer alle Clients vorhersehbar.

---

## Versionierung deiner API

Eine oeffentliche API muss evolvieren, ohne bestehende Clients zu brechen:

- **URI-Versionierung** (\`/api/v1/topics\`) — explizit, leicht zu testen,
  fuer diese Roadmap die empfohlene Variante.
- **Header-Versionierung** (\`Accept: application/vnd.learntrack.v2+json\`) —
  eleganter, aber schwerer zu debuggen.

> **Best Practice:** Beginne mit \`/api/v1/…\`. Sobald du einen umbrechenden
> Umbau brauchst (z. B. Feld umbenennen), lege \`/api/v2/…\` parallel an und
> migriere Clients kontrolliert.

---

## Uebung

- [ ] \`curl -v\` auf deinen \`GET /api/topics\` und alle Header lesen
- [ ] Einen \`POST\` mit absichtlich ungueltiger JSON senden und die 400
  mit \`application/problem+json\` betrachten
- [ ] Einen \`POST\`-Erfolgsfall mit \`201\` + \`Location\` bauen

**Quellen:** [RFC 9110 (HTTP Semantics)](https://www.rfc-editor.org/rfc/rfc9110.html) ·
[RFC 9457 (Problem Details)](https://www.rfc-editor.org/rfc/rfc9457) ·
[Spring Guide: Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/)
`,
}
