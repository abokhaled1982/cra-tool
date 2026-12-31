# cra-tool

Continuous Compliance für den CRA, mit Mentoring als Einstieg. Vorlage für die Oberfläche: `Mentoring_Mockup.html`.

## Starten

Voraussetzung: Node 22 und Docker.

```bash
npm install
npm run dev
```

Danach http://127.0.0.1:5173 öffnen. `npm run dev` startet Datenbank, Server und Client. `npm run check` prüft die Typen.

## Stand des POC

| Block | Was er tut |
|---|---|
| Werkzeuge | Liest Azure DevOps jede Minute, nur lesend: Work Items, Pull Requests, Builds, Markdown-Dateien |
| Triage | Feste Regeln über den neuen Text und jede neue Codezeile: endet hier, weiter zur Engine, Eilweg |
| Bewertungs-Engine | Prüft Annahmen, Sicherheitsstufe und jede Pflicht einzeln, „unberührt“ nur mit Beleg |
| Generic Library | codebeamer-Export und SPDLC-Checkliste als feste Stände mit Prüfsumme |
| Knowledge Base | Graph und hybride Suche in PostgreSQL, Antworten nur mit Quelle |
| Du und dein Team | Produktfragen, offene Entscheidungen und ihr Verlauf |
| Nachweise | folgt nach dem POC |

Themen und Suchwörter der Triage stehen in `server/src/topics.ts`, die Bewertungsregeln in `server/src/engine.ts`. Beides ist ein Vorschlag und fachlich zu bestätigen.

Das Suchmodell (ca. 120 MB) wird beim ersten Start einmal geladen und läuft danach lokal. Ein Sprachmodell für ausformulierte Antworten ist optional, siehe `server/.env.example`.

## Aufbau

- `client/`: React, TypeScript, Vite
- `server/`: Node, TypeScript, Express. Liest Azure DevOps und speichert jede Änderung einmal als Signal
- `lib/`: Zugriff auf die Azure-DevOps-REST-API
- PostgreSQL mit `pgvector` läuft lokal in Docker, Port 5433

## Azure DevOps verbinden

Nötig sind der Link zum Projekt und ein Personal Access Token mit Leserechten für Work Items, Code, Build sowie Project and Team. Der PAT liegt verschlüsselt in der lokalen Datenbank, der Schlüssel in `server/.secret-key` (nicht in Git).
