/* ==========================================================================
   LearnTrack — Lektionen Phase 5: Docker, Compose & 12-Factor
   IDs 501..506.
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE5_LESSONS: TopicLessonMap = {
  501: `
## Was ist das?

\`./mvnw spring-boot:build-image\` baut ein OCI-Image **ohne Dockerfile** —
ueber **Cloud Native Buildpacks** (Paketo). Das resultierende Image ist
bereit optimiert (Layering, schlank).

## Warum ist es wichtig?

Ein Dockerfile von Hand zu pflegen ist fehleranfaellig (Java-Version,
Entrypoint, Rechte). Buildpacks erzeugen reproduzierbar gute Images.

\`\`\`bash
./mvnw spring-boot:build-image
# Baut: docker.io/library/learntrack:0.0.1-SNAPSHOT
docker images | grep learntrack
\`\`\`

Konfiguration in \`pom.xml\`:

\`\`\`xml
<plugin>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-maven-plugin</artifactId>
  <configuration>
    <image>
      <name>learntrack:latest</name>
    </image>
  </configuration>
</plugin>
\`\`\`

> **Best Practice:** Bau das Image spaeter in CI (GitHub Actions) statt lokal
> zu deployen. Vermeide dabei, eigene \`Dockerfile\`-Varianten manuell zu
> pflegen — nutze Buildpacks solange du kein exotisches Basis-Image brauchst.

**Weiter, wenn:**
- [ ] \`./mvnw spring-boot:build-image\` erzeugt fehlerfrei ein Image
- [ ] \`docker run -p 8080:8080 learntrack:latest\` startet die App

**Quellen:** [Spring Guide: Spring Boot Docker](https://spring.io/guides/topicals/spring-boot-docker)
`,

  502: `
## Was ist das?

**\`compose.yaml\`** beschreibt, welche Container zusammen laufen sollen:
dein App-Container + PostgreSQL-Container. \`docker compose up\` startet
beides vernetzt.

## Warum ist es wichtig?

Ab jetzt besteht dein „Local-Prod-Setup" aus einem einzigen Befehl — kein
„erst DB starten, dann App" mehr.

\`\`\`yaml
# compose.yaml
services:
  app:
    image: learntrack:latest
    depends_on: [db]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/learntrack
      SPRING_DATASOURCE_PASSWORD: localdev
    ports: ["8080:8080"]

  db:
    image: postgres:17
    environment:
      POSTGRES_DB: learntrack
      POSTGRES_PASSWORD: localdev
    volumes: [pgdata:/var/lib/postgresql/data]
    ports: ["5432:5432"]

volumes: { pgdata: {} }
\`\`\`

> **Best Practice:** Schreibe die \`compose.yaml\` ins Repo. Sie ist
> gleichzeitig Dokumentation und ausfuehrbares Environment. Uebergebe
> Secrets/URLs als Umgebungsvariablen \`VAR: \${VARIABLE}\` (siehe 12-Factor,
> Thema 504), nicht fest verdrahtet.

**Weiter, wenn:**
- [ ] \`docker compose up\` startet App + DB, Logs zeigen Flyway-Migration
- [ ] \`docker compose down -v\` loescht Container + Volumes sauber

**Quellen:** [Docker Compose overview](https://docs.docker.com/compose/)
`,

  503: `
## Was ist das?

Das Modul **\`spring-boot-docker-compose\`** (Dependency-Scope
\`developmentOnly\`) erkennt beim Start automatisch eine vorhandene
\`compose.yaml\` und faehrt die Container selbst hoch/runter.

## Warum ist es wichtig?

Kein manuelles \`docker compose up\` vor dem Debugging mehr — \`./mvnw
spring-boot:run\` genuegt. Beim Beenden werden Container sauber gestoppt.

\`\`\`xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-docker-compose</artifactId>
  <scope>runtime</scope>         <!-- developmentOnly in Gradle -->
  <optional>true</optional>
</dependency>
\`\`\`

\`\`\`yaml
# application.properties (optional)
spring.docker.compose.file=compose.yaml
spring.docker.compose.lifecycle-management=start-and-stop
\`\`\`

> **Best Practice:** Das Modul ist **nur fuer die Entwicklung** gedacht
> (Scope \`developmentOnly\`/optional). In Produktion ist der
> Container-Start Aufgabe des Deployment-Systems (Compose in VM, K8s etc.).

**Weiter, wenn:**
- [ ] \`./mvnw spring-boot:run\` startet automatisch den DB-Container
- [ ] Beim Beenden wird aufgeraeumt (keine Zombie-Container)

**Quellen:** [Spring-Boot-Referenz: Development-time Services](https://docs.spring.io/spring-boot/reference/features/dev-services.html)
`,

  504: `
## Was ist das?

Die **12-Factor App** ist eine methodische Checkliste fuer Cloud-faehige
Software. Zentral fuer hier: Config aus der **Umgebung**, Backing Services
als angehaengte Ressourcen, **Stateless**-Prozesse, Logs als Stream.

## Warum ist es wichtig?

Der Code, der auf deinem Laptop funktioniert, soll ohne Aenderung in der
Cloud laufen. Das geht nur, wenn nichts hartkodiert ist.

\`\`\`yaml
# application.yml — nur Defaults, keine Secrets
spring:
  datasource:
    url: jdbc:postgresql://\${DB_HOST:localhost}:\${DB_PORT:5432}/\${DB_NAME:learntrack}
    username: \${DB_USER:postgres}
    password: \${DB_PASSWORD:localdev}
\`\`\`

> **Best Practice:** Setze Umgebungsvariablen mit \`SPRING_\`-Mapping
> (z. B. \`SPRING_DATASOURCE_URL\` → \`spring.datasource.url\`). Keine
> produktiven Passwoerter in der Repo-Datei — lokale Defaults sind ok,
> Prod-Secrets werden vom Deployment injiziert.

**Weiter, wenn:**
- [ ] Es gibt keine hardkodierte URL/Passwort mehr in der \`application.yml\`
- [ ] Du kannst alle Backing Services als Umgebungsvariablen aufzaehlen

**Quellen:** [12factor.net](https://12factor.net/de/)
`,

  505: `
## Was ist das?

Ein **Health Check** ist ein HTTP-Endpunkt, der sagt, ob der Service lebt
(\`/actuator/health\`). Docker/Docker Compose nutzen ihn, um zu erkennen,
ob ein Container „bereit" ist.

## Warum ist es wichtig?

Ohne Health Check weiss dein Orchestrierer nicht, ob die App wirklich
hochgefahren oder z. B. beim Flyway-Migration hängen geblieben ist.

\`\`\`yaml
# compose.yaml
services:
  app:
    image: learntrack:latest
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:8080/actuator/health || exit 1"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 20s
\`\`\`

\`\`\`yaml
# application.yml — Actuator-Health-Extras
management:
  endpoint:
    health:
      show-details: when-authorized
      probes:
        enabled: true     # liefert /health/liveness und /health/readiness
\`\`\`

> **Best Practice:** \`start_period\` grosszuegig bemessen (Java-Boot braucht
> 10–30 s). Nutze spaeter **Liveness** (lebt die JVM?) und **Readiness**
> (ist die App startklar, inkl. DB?) getrennt — Kubernetes und Loadbalancer
> verstehen beides.

**Weiter, wenn:**
- [ ] \`docker compose ps\` zeigt \`(healthy)\` beim App-Container
- [ ] \`curl localhost:8080/actuator/health/liveness\` liefert \`{"status":"UP"}\`

**Quellen:** [Spring-Boot-Referenz: Actuator Health](https://docs.spring.io/spring-boot/reference/actuator/index.html#actuator.endpoints.health)
`,

  506: `
## Mini-Projekt: „LearnTrack containerisiert"

Ziel: **Ein einziger \`docker compose up\`-Befehl startet die komplette
Anwendung** — Buildpack-Image + PostgreSQL, externe Konfiguration via
Umgebungsvariablen, Health Check aktiv.

## Auftrag

1. Image bauen: \`./mvnw spring-boot:build-image\` (Buildpacks, kein
   Dockerfile).
2. \`compose.yaml\` mit zwei Services: \`app\` (dein Image) und \`db\`
   (PostgreSQL 17, Named Volume).
3. Konfiguration ausschliesslich ueber \`SPRING_*\`-Umgebungsvariablen.
4. \`spring-boot-docker-compose\` als \`runtime\`-/optional-Dependency
   hinzufuegen — \`./mvnw spring-boot:run\` startet die DB automatisch.
5. Health Check in \`compose.yaml\` gegen \`/actuator/health\`.
6. Erfolgstest: \`docker compose down -v && docker compose up --build\` —
   App muss ohne weitere Schritte „UP" melden.

> **Best Practice:** Kein \`ddl-auto=update\` in der produktionsnahen
> compose-Umgebung — nur Flyway. Halte das Image tagbar
> (\`learntrack:0.1.0\` statt \`latest\`), damit du zurueckrollen kannst.

**Weiter, wenn:**
- [ ] \`docker compose up\` startet in unter einer Minute die ganze App
- [ ] Keine hardkodierte Konfiguration mehr im Code
- [ ] Logs sind strukturiert auf \`stdout\` sichtbar
`,
}
