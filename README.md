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

| Block | Stand |
|---|---|
| Werkzeuge (Azure DevOps, nur lesend) | fertig zum Testen |
| Triage | folgt |
| Bewertungs-Engine | folgt |
| Knowledge Base (RAG) | folgt |

## Aufbau

- `client/`: React, TypeScript, Vite
- `server/`: Node, TypeScript, Express. Liest Azure DevOps und speichert jede Änderung einmal als Signal
- `lib/`: Zugriff auf die Azure-DevOps-REST-API
- PostgreSQL mit `pgvector` läuft lokal in Docker, Port 5433

## Azure DevOps verbinden

Nötig sind der Link zum Projekt und ein Personal Access Token mit Leserechten für Work Items, Code, Build sowie Project and Team. Der PAT liegt verschlüsselt in der lokalen Datenbank, der Schlüssel in `server/.secret-key` (nicht in Git).
