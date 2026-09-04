/* ==========================================================================
   LearnTrack — Lektionen Phase 6: Security
   Node-IDs 701..707 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const SECURITY_LESSONS: TopicLessonMap = {
  701: `
## Was ist das?

**Spring Security** schützt Anwendungen über eine **Filter-Chain**: Jeder
HTTP-Request läuft durch eine geordnete Kette von Filtern
(\`SecurityFilterChain\`), bis einer entscheidet: weiterleiten, blockieren
oder Credentials prüfen. Zentrale Filter: \`SecurityContextHolderFilter\`
(SecurityContext bereitstellen), \`UsernamePasswordAuthenticationFilter\`
(Form-Login), \`BearerTokenAuthenticationFilter\` (JWT),
\`ExceptionTranslationFilter\` (401/403), \`FilterSecurityInterceptor\`
(Authorization-Entscheidung).

## Warum ist es wichtig?

Ohne Security-Konfiguration schützt Boot **jeden** Endpunkt mit Basic Auth
— die Standard-Antwort auf „warum ist meine API plötzlich gesperrt". Wer die
Chain versteht, konfiguriert bewusst statt zu raten.

\`\`\`java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

  @Bean
  SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
      .authorizeHttpRequests(auth -> auth
        .requestMatchers("/actuator/health", "/swagger-ui/**").permitAll()
        .requestMatchers("/api/**").authenticated()
        .anyRequest().denyAll())
      .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
      .httpBasic(Customizer.withDefaults());
    return http.build();
  }
}
\`\`\`

> **Best Practice:** Für reine REST-APIs \`SessionCreationPolicy.STATELESS\`
> setzen — sonst erzeugt Spring unnötige HTTP-Sessions. Regeln von
> spezifisch nach allgemein ordnen; \`anyRequest().denyAll()\` als letzter
> Fallback ist sicherer als \`permitAll()\`.

**Weiter, wenn:**
- [ ] Filter-Chain-Konzept und Kernfilter-Reihenfolge erklärt
- [ ] SecurityFilterChain mit eigenen Permit-Regeln gebaut
- [ ] Session-Verhalten für API bewusst auf stateless gesetzt

**Quellen:** [Spring-Security-Referenz: Servlet Architecture](https://docs.spring.io/spring-security/reference/servlet/architecture.html) ·
[Spring Security Architecture (Topical)](https://spring.io/guides/topicals/spring-security-architecture)
`,

  702: `
## Was ist das?

**Authentication** klärt „Wer bist du?" — Credentials gegen eine User-Source
prüfen und eine \`Authentication\` erzeugen. **Authorization** klärt „Was
darfst du?" — Rollen/Authorities gegen Endpunkte oder Methoden prüfen.

## Warum ist es wichtig?

Beide Ebenen zu verwechseln ist der häufigste Security-Designfehler: Ein
eingeloggter User ist nicht automatisch berechtigt. Rollenmodell zuerst
denken, dann konfigurieren.

\`\`\`java
// Authentication: Test-UserDetailsService mit zwei Rollen
@Bean
UserDetailsService testUsers() {
  return username -> {
    if (username.equals("admin")) {
      return User.withUsername("admin")
          .password(passwordEncoder().encode("admin123"))
          .roles("ADMIN").build();
    }
    return User.withUsername("user")
        .password(passwordEncoder().encode("user123"))
        .roles("USER").build();
  };
}

// Authorization: Endpunkte an Rollen binden
http.authorizeHttpRequests(auth -> auth
  .requestMatchers("DELETE", "/api/topics/**").hasRole("ADMIN")
  .requestMatchers("/api/**").hasAnyRole("USER", "ADMIN"));
\`\`\`

> **Best Practice:** \`hasRole("ADMIN")\` impliziert die Authority
> \`ROLE_ADMIN\` (Präfix wird automatisch gesetzt); \`hasAuthority("ROLE_ADMIN")\`
> ist die explizite Variante. Konsistent bleiben — mische nicht beides in
> einer Codebasis.

**Weiter, wenn:**
- [ ] Authentication vs. Authorization sauber formuliert
- [ ] UserDetailsService mit zwei Rollen gebaut
- [ ] 403 für USER auf einen ADMIN-Endpunkt per curl nachgewiesen

**Quellen:** [Spring-Security-Referenz: Authorization](https://docs.spring.io/spring-security/reference/servlet/authorization/index.html)
`,

  703: `
## Was ist das?

**Passwort-Hashing** speichert Passwörter niemals im Klartext, sondern als
kryptografischen Hash mit **Salt**. Moderne Algorithmen: **BCrypt**
(Standard in Spring Security), **Argon2** (Gewinner des Password Hashing
Competition), SCrypt. DelegPasswordEncoder erkennt das Format am Präfix
(\`{bcrypt}\`, \`{argon2}\`).

## Warum ist es wichtig?

Bei einem Datenbank-Leak sind Klartext-Passwörter sofort kompromittiert.
„Salted & slow" macht Brute-Force teuer: Der Salt verhindert Rainbow-Tables,
die bewusste Langsamkeit (Cost-Faktor) verhindert Massen-Ausprobieren.

\`\`\`java
@Bean
PasswordEncoder passwordEncoder() {
  return PasswordEncoderFactories.createDelegatingPasswordEncoder();
  // speichert {bcrypt}$2a$10$… und prüft automatisch passend
}

// Registration: Hash statt Klartext speichern
user.setPasswordHash(passwordEncoder.encode(rawPassword));

// Login: matches() vergleicht gegen den Hash
if (passwordEncoder.matches(rawPassword, user.getPasswordHash())) { /* ok */ }
\`\`\`

> **Best Practice:** Zwei BCrypt-Hashes desselben Passworts unterscheiden
> sich (zufälliger Salt pro Hash) — und \`matches()\` passt trotzdem. Genau
> das beweist, dass nicht der Hash selbst, sondern der Salt+Hash-Vergleich
> die Arbeit macht. Erhöhe den Cost-Faktor (Default 10) auf moderne
> Hardware-Hardware, wenn Login-Latenz unkritisch ist.

**Weiter, wenn:**
- [ ] Encoder im Security-Konfig verdrahtet
- [ ] „Salted & slow" begründet
- [ ] DB-Eintrag zeigt Hash statt Klartext

**Quellen:** [Spring-Security-Referenz: Password Storage](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html)
`,

  704: `
## Was ist das?

Ein **JWT (JSON Web Token)** ist ein signierter Token aus drei Base64-
Teilen: **Header** (Algorithmus), **Payload** (Claims: Subjekt, Rollen,
Ablaufzeit \`exp\`), **Signatur** (beweist Unverfälschtheit). Der Server
prüft nur die Signatur — keine Session, kein State. Typisch: Login stellt
Token aus, jeder Request trägt ihn im \`Authorization: Bearer\`-Header.

## Warum ist es wichtig?

JWTs machen REST-APIs **stateless und skalierbar**: Kein Session-Store,
kein Sticky-Session-Routing. Deshalb ist es der Standard für
Microservice-APIs und SPAs.

\`\`\`java
// Token ausstellen (Beispiel mit jjwt)
String token = Jwts.builder()
    .subject(user.getUsername())
    .claim("roles", List.of("ADMIN"))
    .expiration(Date.from(Instant.now().plus(Duration.ofHours(8))))
    .signWith(secretKey)
    .compact();

// Prüfen pro Request in einem Filter
OncePerRequestFilter jwtFilter = new OncePerRequestFilter() {
  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                                  FilterChain chain) throws IOException, ServletException {
    var header = req.getHeader("Authorization");
    if (header != null && header.startsWith("Bearer ")) {
      try {
        var claims = Jwts.parser().verifyWith(secretKey)
            .build().parseSignedClaims(header.substring(7));
        var auth = new UsernamePasswordAuthenticationToken(
            claims.getSubject(), null, readAuthorities(claims));
        SecurityContextHolder.getContext().setAuthentication(auth);
      } catch (JwtException e) {
        SecurityContextHolder.clearContext();   // ungültig → anonym → 401
      }
    }
    chain.doFilter(req, res);
  }
};
\`\`\`

> **Best Practice:** Ablaufzeit (\`exp\`) immer setzen — kurz (Stunden, nicht
> Tage). Das Signatur-Geheimnis aus der Konfiguration (Env-Variable), nie
> im Code. **Keine** sensiblen Daten in den Payload: JWTs sind nur
> Base64-kodiert, nicht verschlüsselt — jeder kann den Payload lesen.
> Nach Token-Manipulation (Signatur bricht) → 401, nicht 500.

**Weiter, wenn:**
- [ ] Header/Payload/Signatur-Aufbau erklärt
- [ ] Login stellt Token aus, Filter validiert ihn
- [ ] Manipulierter Token liefert 401

**Quellen:** [jwt.io: Introduction](https://jwt.io/introduction) ·
[Spring-Security-Referenz: OAuth2 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
`,

  705: `
## Was ist das?

**OAuth2** ist das Autorisierungs-Framework hinter „Mit Google anmelden";
**OIDC (OpenID Connect)** ergänzt die Authentifizierungs-Schicht (Identity
auf OAuth2). Kern ist der **Authorization-Code-Flow**: Deine App leitet den
User zum Provider (Login-Seite), der Provider leitet mit einem kurzlebigen
Code zurück, deine App tauscht Code + Client-Secret gegen Token, liest
Rollen/Claims aus dem ID-Token.

## Warum ist es wichtig?

Passwort-Login selbst betreiben ist wartungsintensiv und riskant. OIDC
delegiert das an einen spezialisierten Provider — und Firmen-SSO (Azure AD,
Google Workspace, Keycloak) ist genau dieser Weg.

\`\`\`yaml
# application.yml — Boot 4 / Spring Security
spring:
  security:
    oauth2:
      client:
        registration:
          keycloak:
            client-id: learntrack
            client-secret: \${OIDC_CLIENT_SECRET}
            scope: openid,profile
        provider:
          keycloak:
            issuer-uri: http://localhost:8180/realms/learntrack
\`\`\`

\`\`\`java
http.oauth2Login(Customizer.withDefaults());          // Browser-Flow
http.oauth2ResourceServer(rs -> rs.jwt());            // API mit JWT prüfen
\`\`\`

> **Best Practice:** Für lokale Entwicklung ein Keycloak-Realm per Container
> (\`quay.io/keycloak/keycloak\`, Start-Dev-Modus). Client-Secrets nie im
> Repo — nur per Umgebungsvariable. Rollen kommen als Claims
> (\`realm_access.roles\`); mappe sie mit \`GrantedAuthoritiesMapper\` auf
> Spring-Rollen.

**Weiter, wenn:**
- [ ] Authorization-Code-Flow in eigenen Worten skizziert
- [ ] oauth2-client mit Test-Provider angebunden
- [ ] Claims aus dem Token auf Authorities gemappt

**Quellen:** [Spring-Security-Referenz: OAuth2 Login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/index.html) ·
[oauth.net: Authorization Code](https://oauth.net/2/grant-types/authorization-code/)
`,

  706: `
## Was ist das?

**Method Security** sichert einzelne Methoden statt Endpunkte:
\`@PreAuthorize("hasRole('ADMIN')")\` vor einer Service-Methode blockiert
jeden Aufruf ohne Rolle — egal über welchen Controller sie erreicht wird.
Aktivierung: \`@EnableMethodSecurity\`.

## Warum ist es wichtig?

Endpunkt-Schutz (\`requestMatchers\`) reicht nicht, wenn dieselbe
Service-Methode von mehreren Stellen aufgerufen wird (zweiter Controller,
Scheduler, Events). Method Security verlagert die Regel dorthin, wo die
Geschäftslogik wohnt — und ist damit die robustere Grenze.

\`\`\`java
@Configuration
@EnableMethodSecurity
public class MethodSecurityConfig {}

@Service
public class AdminService {

  @PreAuthorize("hasRole('ADMIN')")
  public void deleteUser(long id) { /* … */ }

  @PreAuthorize("#username == authentication.name")
  public UserProfile loadOwnProfile(String username) { /* … */ }
}
\`\`\`

> **Best Practice:** Achte auf die Ausnahme: **@Async-Methoden und
> Scheduler laufen in fremden Threads** — der SecurityContext ist dort nicht
> automatisch vorhanden (\`DelegatingSecurityContextAsyncTaskExecutor\` oder
> bewusste Weitergabe nötig). SpEL-Ausdrücke klein halten; komplexe Regeln
> gehören in einen eigenen Permission-Evaluator.

**Weiter, wenn:**
- [ ] @EnableMethodSecurity aktiviert
- [ ] @PreAuthorize auf einer Service-Methode genutzt
- [ ] Verstanden, warum Security-Kontext nur im Haupt-Thread gilt

**Quellen:** [Spring-Security-Referenz: Method Security](https://docs.spring.io/spring-security/reference/servlet/authorization/method.html)
`,

  707: `
## Was ist das?

**CSRF (Cross-Site Request Forgery):** Eine fremde Website schickt aus dem
Browser des eingeloggten Users einen Request an deine App — der Browser
hängt automatisch Session-Cookie an. Schutz: ein pro Session eindeutiger
Token, den Angreifer nicht kennen. **CORS (Cross-Origin Resource Sharing):**
Der Browser blockiert Cross-Origin-Aufrufe, außer dein Server erlaubt sie
explizit per \`Access-Control-Allow-Origin\`-Headern.

## Warum ist es wichtig?

Beide sind die Standard-Angriffs-/Fehlerklasse beim ersten Security-Setup.
Wer CSRF blind deaktiviert und CORS auf \`*\` setzt, öffnet zwei Türen
gleichzeitig.

\`\`\`java
// Stateless Token-API: CSRF aus, weil kein Cookie-basiertes Session-Auth
http.csrf(csrf -> csrf.disable());

// Browser-App mit Sessions: CSRF AN lassen (Default!)
// Form-Inputs brauchen dann das CSRF-Token.

// CORS bewusst begrenzt — für genau die eigene Frontend-Origin
@Bean
CorsConfigurationSource corsConfigurationSource() {
  var config = new CorsConfiguration();
  config.setAllowedOrigins(List.of("http://localhost:5173"));
  config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
  config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
  var source = new UrlBasedCorsConfigurationSource();
  source.registerCorsConfiguration("/**", config);
  return source;
}
\`\`\`

> **Best Practice:** CSRF nur deaktivieren, wenn Authentifizierung
> **nicht** auf automatisch mitgesendeten Cookies beruht (Bearer-Token im
> Header = safe). CORS so eng wie möglich: konkrete Origins statt \`*\`,
> nur benötigte Methoden/Headers. Preflight (\`OPTIONS\`) siehst du in den
> Browser-DevTools — wenn er fehlschlägt, fehlt die CORS-Regel.

**Weiter, wenn:**
- [ ] Erklärt, warum CSRF für reine Token-APIs meist deaktiviert wird
- [ ] CORS auf konkrete Origins begrenzt (nicht *)
- [ ] Preflight-Request im Browser-DevTools nachvollzogen

**Quellen:** [Spring-Security-Referenz: CSRF](https://docs.spring.io/spring-security/reference/servlet/exploiting/csrf.html) ·
[Spring-Security-Referenz: CORS](https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html)
`,
}