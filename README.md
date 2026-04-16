# I'J Effect POS

Website und Buchungssystem für den Wiener Barbershop/Friseursalon **I'J Effect** mit zwei Standorten
(Laxenburger Straße, 1100 Wien und Glockengasse, 1020 Wien).

Das Projekt besteht aus einer öffentlichen Website mit integriertem Online-Buchungssystem sowie einem
Admin-Bereich zur Termin- und Sperrzeiten-Verwaltung. Oberfläche und Inhalte sind durchgängig auf Deutsch
(`de_AT`).

## Projektstruktur

```
/frontend   Next.js 16, React 19, TypeScript, Tailwind CSS v4
/backend    Spring Boot 3.4, Java 21, Spring Data JPA, H2, Spring Security (JWT)
```

## Features

- **Öffentliche Seiten** — Startseite, Services, Standorte, Team, Galerie, Kontakt, Impressum, Datenschutz.
- **Online-Buchung** — Mehrstufiger Flow: Standort → Service → Mitarbeiter → Datum/Zeit → Kundendaten.
  Verfügbare Slots werden in 15-Minuten-Schritten berechnet (Öffnungszeiten, bestehende Termine,
  Sperrzeiten). Doppelbuchungen werden per Datenbank-`UNIQUE`-Constraint verhindert.
- **Admin-Dashboard** (`/admin`) — Login mit E-Mail/Passwort, Übersicht über Termine, Status-Updates
  (`confirmed` → `completed`/`cancelled`/`no_show`), Sperrzeiten anlegen und löschen.

## Tech-Stack

### Frontend
- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- Tailwind CSS v4 via `@tailwindcss/postcss`
- Motion (Framer Motion), Zod, lucide-react
- Pfad-Alias: `@/*` → `./src/*`
- Zentraler API-Client: `src/lib/api.ts`

### Backend
- Spring Boot 3.4 (Java 21, Maven Wrapper)
- Spring Data JPA mit H2 (dateibasiert unter `backend/data/ijeffect`)
- Spring Security mit JWT in httpOnly-Cookie (`admin-token`, 24h)
- BCrypt-Passwort-Hashing, Jakarta Bean Validation
- JUnit 5 + Mockito für Tests

## Voraussetzungen

- **Node.js** 20+ und npm
- **Java 21** (Temurin/OpenJDK)
- Git (Maven wird über den mitgelieferten Wrapper aufgerufen)

## Setup

### 1. Backend konfigurieren

Im Verzeichnis `backend/` eine Datei `.env` anlegen:

```properties
JWT_SECRET=<mind. 32 Zeichen zufälliger HMAC-SHA256-Secret>
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<BCrypt-Hash des Admin-Passworts>
CORS_ORIGINS=http://localhost:3000
```

Das Admin-Passwort wird als **BCrypt-Hash** hinterlegt (nicht als Klartext). Einen Hash kannst du z.B.
mit einem kurzen Java-Snippet (`new BCryptPasswordEncoder().encode("dein-passwort")`) oder Online-Tools
generieren.

### 2. Frontend konfigurieren

Im Verzeichnis `frontend/` eine Datei `.env.local` anlegen:

```properties
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 3. Abhängigkeiten installieren

```bash
cd frontend && npm install
```

Backend-Abhängigkeiten zieht Maven beim ersten Start automatisch.

## Entwicklung starten

In zwei Terminals parallel:

```bash
# Terminal 1 — Backend (Port 8080)
cd backend
./mvnw.cmd spring-boot:run

# Terminal 2 — Frontend (Port 3000)
cd frontend
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin
- API: http://localhost:8080
- H2-Konsole: http://localhost:8080/h2-console
  (JDBC-URL `jdbc:h2:file:./data/ijeffect`, User `sa`, kein Passwort)

## Nützliche Kommandos

### Frontend (`/frontend`)
| Kommando | Zweck |
|---|---|
| `npm run dev` | Dev-Server (Turbopack) |
| `npm run build` | Produktions-Build |
| `npm run start` | Produktions-Server |
| `npm run lint` | ESLint |

### Backend (`/backend`)
| Kommando | Zweck |
|---|---|
| `./mvnw.cmd spring-boot:run` | Server starten |
| `./mvnw.cmd compile` | Sources kompilieren |
| `./mvnw.cmd test` | Tests laufen lassen |
| `./mvnw.cmd package` | JAR bauen |

## Architektur-Überblick

### Datenmodell
Zwei JPA-Entitäten (H2, Schema wird von Hibernate automatisch angelegt):

- **`appointments`** — Buchungen mit `UNIQUE(team_member_id, date, start_time)` gegen Doppelbuchung.
- **`blocked_times`** — Urlaub/Feiertage/Pausen. `team_member_id = NULL` = standort-weiter Block.

Preise werden in **Cent** als Integer gespeichert. Zeiten als `HH:MM`-String (→ `LocalTime`),
Dauern in Minuten.

### JSON-Konventionen
- **Response** → `snake_case` (matcht DB-Spalten)
- **Request** → `camelCase`

### Öffentliche Inhalte
Services, Team und Standorte kommen aus statischen Modulen unter `frontend/src/data/` — nicht aus der DB.

### Admin-Auth
Single-Admin-Setup: Credentials in `.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD` als BCrypt-Hash). Nach Login
setzt der Server ein httpOnly-Cookie `admin-token` (JWT, 24h). `GET /api/admin/me` prüft bei jedem
Admin-Seitenaufruf, ob der Token noch gültig ist.

### Validierung & Fehlerbehandlung
Eingaben werden über Jakarta Bean Validation geprüft (`@NotBlank`, `@Pattern`, `@Min`/`@Max`, Cross-Field-
Checks im Service). Ein zentraler `GlobalExceptionHandler` übersetzt Exceptions in RFC-7807-
`ProblemDetail`-Responses mit passenden HTTP-Status-Codes (400, 404, 409, 500).

### Wichtige API-Endpunkte
| Methode | Pfad | Zweck |
|---|---|---|
| `GET` | `/api/booking/slots` | Freie Slots für Standort/Mitarbeiter/Datum/Dauer |
| `POST` | `/api/booking/create` | Termin anlegen (409 bei Kollision) |
| `POST` | `/api/booking/cancel` | Termin stornieren |
| `POST` | `/api/admin/login` | Admin-Login → JWT-Cookie |
| `GET` | `/api/admin/me` | Session prüfen |
| `GET` | `/api/admin/appointments` | Termin-Liste mit Filtern |
| `PATCH` | `/api/admin/appointments/{id}` | Status aktualisieren |
| `GET`/`POST`/`DELETE` | `/api/admin/blocked-times[/{id}]` | Sperrzeiten verwalten |

## Standortdaten

| ID | Name | Adresse |
|---|---|---|
| `laxenburger` | I'J Effect Barbershop | Laxenburger Straße, 1100 Wien |
| `glockengasse` | I'J Effect Unisex-Salon | Glockengasse, 1020 Wien |

Öffnungszeiten und Team-Zuordnung siehe `backend/.../config/LocationConfig.java` bzw.
`frontend/src/data/`.

## Lizenz

Privates Projekt — keine öffentliche Lizenz.
