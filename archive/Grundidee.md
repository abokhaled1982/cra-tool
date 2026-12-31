# Grundidee: Eine CRA-Schicht für bestehende Werkzeuge

## Inhaltsverzeichnis

- [Die Idee in einem Satz](#die-idee-in-einem-satz)
- [Die sieben Säulen der Idee](#die-sieben-säulen-der-idee)
- [Auf einen Blick](#auf-einen-blick)

**[Teil A: Das Problem](#teil-a-das-problem)**
- [1. Das Problem](#1-das-problem)
  - [Ausgangslage: Was heute vorhanden ist](#ausgangslage-was-heute-vorhanden-ist)
  - [Was die heutige Checkliste nicht abdeckt](#was-die-heutige-checkliste-nicht-abdeckt)
  - [Gesetze sind keine Anforderungen](#gesetze-sind-keine-anforderungen)
  - [Die Auslegung beruht auf Annahmen, die niemand festhält](#die-auslegung-beruht-auf-annahmen-die-niemand-festhält)
  - [Das Wissen ist über viele Werkzeuge verteilt](#das-wissen-ist-über-viele-werkzeuge-verteilt)
  - [Checklisten sind statisch](#checklisten-sind-statisch)
  - [Fast alles ist Handarbeit](#fast-alles-ist-handarbeit)
  - [Schwachstellenmeldungen haben keinen festen Weg](#schwachstellenmeldungen-haben-keinen-festen-weg)
  - [Die Folgen](#die-folgen)

**[Teil B: Die Idee](#teil-b-die-idee)**
- [2. Der Lösungsansatz](#2-der-lösungsansatz)
  - [Leitgedanke: Automatisieren, so viel wie möglich, mit menschlicher Kontrolle](#leitgedanke-automatisieren-so-viel-wie-möglich-mit-menschlicher-kontrolle)
  - [Prinzip 1: Verbinden und Bündeln (das Herzstück)](#prinzip-1-verbinden-und-bündeln-das-herzstück)
  - [Prinzip 2: Herkunft statt Kopie](#prinzip-2-herkunft-statt-kopie)
  - [Prinzip 3: Annahmen sichtbar machen](#prinzip-3-annahmen-sichtbar-machen)
  - [Prinzip 4: Änderungen bewerten, nicht nur melden](#prinzip-4-änderungen-bewerten-nicht-nur-melden)
  - [Prinzip 5: Regeln entscheiden, KI unterstützt, Menschen bestätigen](#prinzip-5-regeln-entscheiden-ki-unterstützt-menschen-bestätigen)
  - [Prinzip 6: Jede Quelle erschließen, ein Link genügt](#prinzip-6-jede-quelle-erschließen-ein-link-genügt)

**[Teil C: So funktioniert es](#teil-c-so-funktioniert-es)**
- [3. Das Datenmodell](#3-das-datenmodell)
- [4. Die Bewertungs-Engine](#4-die-bewertungs-engine)
  - [Grenzen der Engine](#grenzen-der-engine)
- [5. Architektur und CRA verbinden](#5-architektur-und-cra-verbinden)
- [6. Traceability sichtbar machen](#6-traceability-sichtbar-machen)
  - [Ist das Produkt CRA-konform? Der Überblick für alle](#ist-das-produkt-cra-konform-der-überblick-für-alle)
  - [Das Dashboard als Einstieg](#das-dashboard-als-einstieg)
  - [Visualisierungen](#visualisierungen)
  - [Export](#export)
- [7. KI und Automatisierung](#7-ki-und-automatisierung)
  - [Der KI-Assistent: agentisch, mit RAG](#der-ki-assistent-agentisch-mit-rag)
  - [Auslöser: Was automatisch angestoßen wird](#auslöser-was-automatisch-angestoßen-wird)
- [8. Die bestehende Checkliste als Basis](#8-die-bestehende-checkliste-als-basis)
  - [Was jeder Punkt zusätzlich bekommt](#was-jeder-punkt-zusätzlich-bekommt)
  - [Die ergänzten Punkte](#die-ergänzten-punkte)

**[Teil D: Nutzen im Alltag](#teil-d-nutzen-im-alltag)**
- [9. In jeder Phase, mit jedem Vorgehensmodell](#9-in-jeder-phase-mit-jedem-vorgehensmodell)
- [10. Für jede Rolle, auf Knopfdruck](#10-für-jede-rolle-auf-knopfdruck)
- [11. Ein Beispiel aus Sicht der Anwender](#11-ein-beispiel-aus-sicht-der-anwender)

**[Teil E: Einordnung und Start](#teil-e-einordnung-und-start)**
- [12. Abgrenzung](#12-abgrenzung)
- [13. Erster Schritt](#13-erster-schritt)

---

## Die Idee in einem Satz

Eine Schicht, die **die Werkzeuge verbindet**, die ein Unternehmen schon nutzt, **bewährte Open-Source-Werkzeuge gebündelt bereitstellt** und mit **KI so viel wie möglich automatisiert**. In jeder Projektphase interpretiert sie Normen und PDFs, analysiert Anforderungen und Repositories und löst bei Änderungen selbstständig Prüfungen und Workflows aus. So entsteht nebenbei eine lückenlose Traceability: **warum** eine Vorgabe gilt, **worauf** die Entscheidung beruht und **womit** sie belegt ist. Ein **agentischer KI-Assistent mit RAG** ist der Kern und für jeden ansprechbar. Ein **Dashboard mit Visualisierungen und Export** zeigt auf einen Blick, wie gut die CRA-Konformität eines Produkts belegt ist. Jede verbindliche Entscheidung kontrolliert ein Mensch.

> **Leitgedanke: Automatisieren, was möglich ist. Menschen entscheiden, was zählt.**

## Die sieben Säulen der Idee

| # | Säule | Kern | Mehr dazu |
|---|---|---|---|
| 1 | **Traceability** | Jede Vorgabe ist bis zur Quelle und bis zum Nachweis verfolgbar, mit Herkunft, Version und Annahmen | [Prinzip 2](#prinzip-2-herkunft-statt-kopie), [Kapitel 3](#3-das-datenmodell) |
| 2 | **Umgang mit Änderungen** | Jede Änderung wird bewertet: betroffen, unberührt mit Beleg, nicht entscheidbar | [Prinzip 4](#prinzip-4-änderungen-bewerten-nicht-nur-melden), [Kapitel 4](#4-die-bewertungs-engine) |
| 3 | **Automatisierung** | Auslöser und Hooks starten Analyse, Scans und Bewertung ohne Zutun; Menschen kontrollieren | [Leitgedanke](#leitgedanke-automatisieren-so-viel-wie-möglich-mit-menschlicher-kontrolle), [Auslöser](#auslöser-was-automatisch-angestoßen-wird) |
| 4 | **Werkzeuge verbinden und bereitstellen** | Bestehende Werkzeuge anbinden, bewährte Open-Source-Werkzeuge auf Knopfdruck bereitstellen | [Prinzip 1](#prinzip-1-verbinden-und-bündeln-das-herzstück), [Prinzip 6](#prinzip-6-jede-quelle-erschließen-ein-link-genügt) |
| 5 | **KI als Kern** | Ein agentischer KI-Assistent mit RAG liest, übersetzt, verknüpft, bedient Werkzeuge und erklärt, immer mit Quelle | [Kapitel 7](#7-ki-und-automatisierung), [KI-Assistent](#der-ki-assistent-agentisch-mit-rag) |
| 6 | **Professionelles Dashboard mit Export** | Visualisierungen für Status, Ketten, Architektur und Änderungen; Export für Audit, Management und Behörden | [Kapitel 6](#6-traceability-sichtbar-machen) |
| 7 | **Überblick für jeden** | Wer nur wissen will, ob ein Produkt CRA-konform ist, bekommt eine klare Antwort mit Begründung, ohne Fachwissen | [Der Überblick für alle](#ist-das-produkt-cra-konform-der-überblick-für-alle) |

## Auf einen Blick

| Problem heute | Antwort der Schicht |
|---|---|
| Gesetze und Normen sind keine konkreten Anforderungen | Die KI übersetzt Vorgaben in verständliche Produktfragen; die Auslegung wird mit Begründung festgehalten |
| Normen lesen, Checklisten pflegen, Scanner bedienen und Berichte schreiben ist Handarbeit | Auslöser und Hooks starten KI und Werkzeuge automatisch; Menschen bestätigen nur noch |
| Abgleich mit Normen (IEC 62443, ISO 21434, harmonisierte Normen) und Frage nach Zertifizierung sind offen | Die KI ordnet CRA-Anforderungen Normklauseln zu und zeigt das nötige Konformitätsverfahren |
| Schwachstellenmeldungen von außen haben keinen festen Prozess | Meldungen (RDP/CVD) werden automatisch angenommen, Produkten zugeordnet und mit Fristen verfolgt |
| Entscheidungen beruhen auf Annahmen, die niemand festhält | Annahmen werden eigene, prüfbare Bausteine der Kette |
| Wissen ist über viele Werkzeuge verteilt | Die Schicht verbindet die Werkzeuge und speichert, woher jede Information stammt |
| Jedes Team sucht und betreibt Prüfwerkzeuge selbst | Bewährte Open-Source-Werkzeuge werden gebündelt und auf Knopfdruck bereitgestellt |
| Anforderungen und Entscheidungen liegen überall, auch in E-Mails und Dokumenten | Ein Link oder eine Datei genügt; die Schicht holt die Quelle mit den Rechten des Anwenders und merkt sich die Herkunft |
| Die bestehende Checkliste hat Lücken (RDP, Meldepflicht, Konformität) | Sie bleibt die Basis und wird um die fehlenden CRA-Punkte ergänzt; jeder Punkt bekommt CRA-Bezug und Nachweis |
| Checklisten merken keine Änderungen | Die Bewertungs-Engine zeigt bei jeder Änderung: betroffen, unberührt mit Beleg, nicht entscheidbar |
| Nachweise müssen fürs Audit mühsam gesucht werden | Die Nachweiskette entsteht laufend und ist jederzeit exportierbar |
| Wer nur wissen will, ob ein Produkt CRA-konform ist, muss Fachleute fragen | Konformitätsstatus auf einen Blick, mit Begründung; per Klick im Dashboard oder als Frage an den KI-Assistenten |
| Jede Rolle braucht andere Informationen | Dashboard und Ansichten pro Rolle, in jeder Projektphase |

---

# Teil A: Das Problem

## 1. Das Problem

### Ausgangslage: Was heute vorhanden ist
Grundlage dieser Idee sind drei konkrete Unterlagen aus dem eigenen Umfeld.

**Folie „Eigenen Anspruch definieren“**
- *Gesetze sind keine Anforderungen.*
- Eigene Interpretation ist erforderlich: Welche Produkte sind betroffen? Wie wichtig oder kritisch sind sie? Welchen eigenen Qualitätsanspruch haben wir? Welche Kundenanforderungen gibt es? Wie lang ist der Support-Zeitraum?
- Abgleich mit Normen und Standards: IEC 62443, ISO 21434, harmonisierte Normen
- Notwendigkeit zur Zertifizierung?

**Folie „Responsible Disclosure Policy erstellen“**
Vereinbarung und Veröffentlichung einer Responsible Disclosure Policy (RDP, auch Coordinated Vulnerability Disclosure, CVD):
- Wie können Schwachstellen und Incidents gemeldet werden?
- Wie gehen wir mit den Meldungen um?
- Selbstverpflichtung auf Bearbeitung und Updates

**SPDLC-Checkliste** (Export der Azure-DevOps-Extension „CRA“, Stand 28.12.2026)
- 44 Punkte in sieben Phasen: Trainings, Requirements, Design, Implementation, Verification, Release, Operation/Maintenance
- Jeder Punkt ist Pflicht (MUST) oder an Bedingungen geknüpft, etwa Sicherheitsstufe SL-C 2 oder 3 oder „nur Plattformen“
- Pro Punkt gibt es einen Status und einen Link auf die interne Dokumentation

### Was die heutige Checkliste nicht abdeckt
Der Abgleich der Checkliste mit den Folien und dem CRA zeigt konkrete Lücken:

| Lücke | Warum sie wichtig ist |
|---|---|
| **Keine Responsible Disclosure Policy**, keine Kontaktstelle, keine Security Advisories | Fordert der CRA (Anhang I, Teil II) und die zweite Folie; vorhanden sind nur „Continuous monitoring“ und „Patch development“ |
| **Keine Meldepflicht nach Art. 14** | Aktiv ausgenutzte Schwachstellen und schwere Vorfälle müssen seit 11.09.2026 binnen 24 Stunden als Frühwarnung gemeldet werden |
| **Kopffelder „Device Class“ und „Responsible“ sind leer** | Die CRA-Klasse bestimmt das Konformitätsverfahren; ohne Verantwortlichen gibt es keine Rechenschaft |
| **Keine Zuordnung zu Normen** (IEC 62443-4-1/-4-2, ISO 21434, harmonisierte Normen) | Ohne Zuordnung ist weder Konformitätsvermutung noch Zertifizierung belegbar |
| **Keine Frage nach Zertifizierung und Konformitätsverfahren**, keine EU-Konformitätserklärung, keine CE-Kennzeichnung | Pflichtbestandteile vor dem Inverkehrbringen |
| **Bedingungen wie „SL-C 2 & higher“ ohne Begründung** | Wer hat die Sicherheitsstufe festgelegt, warum, und gilt sie noch? |
| **N/A ohne Begründung** | Auch „gilt für uns nicht“ muss im Audit begründet und freigegeben sein |
| **Nachweise nicht verknüpft** | Ein Häkchen ersetzt keine SBOM-Version, keinen Testbericht und kein Review-Protokoll |
| **Keine Reaktion auf Änderungen** | Ändert sich das Produkt, bleibt der Status unverändert, auch wenn neue Pflichten entstehen |

Diese Lücken sind typisch: Die Checkliste sagt, **was** zu tun ist. Sie sagt nicht, **warum**, **womit belegt** und **was sich durch eine Änderung verschiebt**.

Die Checkliste ist trotzdem eine gute Basis. Eine um diese Lücken ergänzte Fassung beschreibt [Kapitel 8](#8-die-bestehende-checkliste-als-basis).

### Gesetze sind keine Anforderungen
Der Cyber Resilience Act (CRA) und Normen wie IEC 62443 oder ISO 21434 beschreiben Ziele. Wie sie für ein bestimmtes Produkt umzusetzen sind, steht dort nicht. Jedes Unternehmen muss die Vorgaben selbst auslegen. Wie kritisch ist das Produkt? Welche Schnittstellen hat es? Wie lange wird es unterstützt? Was erwarten die Kunden?

### Die Auslegung beruht auf Annahmen, die niemand festhält
Hinter jeder Entscheidung stehen stillschweigende Annahmen, zum Beispiel:
- „Das Produkt hat nur eine lokale Schnittstelle.“
- „Es verarbeitet keine personenbezogenen Daten.“
- „Es fällt in die Default-Klasse des CRA.“

Diese Annahmen werden selten dokumentiert. Ändert sich das Produkt, prüft niemand, ob sie noch stimmen.

### Das Wissen ist über viele Werkzeuge verteilt
Vorgaben liegen in PDFs und Normen. Anforderungen stehen in DOORS, Polarion oder Jira. Die Architektur liegt in Modellierungswerkzeugen, der Code in Git, Befunde in Scannern, Kosten im Controlling. Jedes Werkzeug sieht nur seinen Ausschnitt. **Die Verbindung zwischen den Werkzeugen existiert nur in den Köpfen einzelner Personen.**

### Checklisten sind statisch
Checklisten zeigen, **was** zu tun ist und ob es erledigt ist. Sie zeigen nicht, **warum** ein Punkt gilt, und sie merken nicht, wenn eine Änderung einen Punkt neu auslöst. Ein Beispiel: Eine neue Fernschnittstelle kann die Sicherheitsstufe anheben. Dann werden Threat Modelling, Fuzzing und weitere Tests Pflicht. Die Checkliste bemerkt das nicht.

### Fast alles ist Handarbeit
Normen und PDFs lesen und auslegen, Anforderungen ableiten, Checklisten pflegen, Scanner auswählen und bedienen, Ergebnisse ablegen, Änderungen nachverfolgen, Berichte für das Audit zusammenstellen: All das erledigen heute Menschen von Hand. Das ist teuer, fehleranfällig und wächst nicht mit der Zahl der Produkte. Und es hängt an wenigen Fachleuten.

### Schwachstellenmeldungen haben keinen festen Weg
Meldet ein Kunde oder Forscher eine Schwachstelle, ist oft unklar, wo die Meldung ankommt, wer sie bewertet, welche Produkte und Versionen betroffen sind und welche Fristen laufen. Mit den CRA-Meldepflichten wird das zum Risiko.

### Die Folgen
- **Product Owner und Projektmanager** ohne Security-Ausbildung können Vorgaben kaum korrekt auf ihr Produkt ableiten.
- **Security-Teams** werden mit Routinefragen überlastet und sehen echte Grenzfälle zu spät.
- **Nach jeder Änderung** wird vorsichtshalber alles neu geprüft, oder gar nichts.
- **Im Audit** muss die Nachweiskette mühsam aus vielen Systemen zusammengesucht werden.
- **Kosten und Risiken** der Compliance sind für Management und Finanzen nicht sichtbar.

---

# Teil B: Die Idee

## 2. Der Lösungsansatz

Statt eines weiteren Werkzeugs, in das alle Daten übertragen werden müssen, entsteht eine **Schicht zwischen den vorhandenen Werkzeugen**. Sie ist das **Gedächtnis und die Entscheidungslogik**, die heute fehlt, und sie **übernimmt die Handarbeit**.

### Leitgedanke: Automatisieren, so viel wie möglich, mit menschlicher Kontrolle
Jeder Vorgang folgt demselben Muster:

```
Auslöser          →  automatische Arbeit             →  menschliche Kontrolle    →  Traceability
(Hook, Webhook,      (KI interpretiert, Werkzeuge         (bestätigen, korrigieren,   (entsteht nebenbei,
 Pipeline, Zeitplan)  prüfen, Engine bewertet)             entscheiden)                mit Herkunft)
```

Was automatisch läuft und wo ein Mensch entscheidet, ist klar festgelegt:

| Stufe | Was dazugehört |
|---|---|
| **Vollautomatisch** | Dokumente einlesen, Änderungen erkennen, Scans ausführen, SBOM erzeugen, belegbare Fakten verknüpfen, Nachweise ablegen, Berichte erstellen, Fristen überwachen |
| **KI-Vorschlag mit Bestätigung** | Normen auslegen, Annahmen und Anforderungen ableiten, Architektur zuordnen, Anwendbarkeit vorschlagen, Antworten auf Meldungen entwerfen |
| **Entscheidung durch Menschen** | Risikoakzeptanz, CRA-Klasse und Sicherheitsstufe, Ausnahmen, Freigaben, Meldungen an Behörden, Veröffentlichung von Advisories |

Je mehr Erfahrung vorliegt, desto mehr Vorgänge können von der zweiten in die erste Stufe wandern, aber nur, wenn das Unternehmen das ausdrücklich festlegt.

### Prinzip 1: Verbinden und Bündeln (das Herzstück)
Die eigentliche Stärke der Idee: **Die Schicht verbindet Werkzeuge, die heute nichts voneinander wissen, und stellt dem Anwender bewährte Open-Source-Werkzeuge gebündelt zur Verfügung.** Sie ersetzt kein bestehendes Werkzeug. Gearbeitet wird weiter dort, wo die Menschen ohnehin arbeiten.

```
 Anforderungen     Projekt / ALM    Architektur           Wissen       Finanzen          Assistenten
 DOORS · Polarion  Jira · ADO       Enterprise Architect  Confluence   SAP/Controlling   Copilot · Claude · Teams
        └──────────────┴──────────── offene Schnittstellen ──────────────┴───────────────────┘
                              REST-API  ·  MCP-Server  ·  Webhooks
                                             ▼  ▲
┌─────────────────────────────────── CRA-Kern ────────────────────────────────────┐
│ Datenmodell + Herkunft · Regeln (CRA, interne Vorgaben) · Bewertungs-Engine     │
│ KI mit Dokumentenwissen (RAG) · Phasen-Gates · Audit-Protokoll                  │
├──────────────────────── Werkzeugkasten (Open Source) ───────────────────────────┤
│ SBOM: Syft, CycloneDX          Schwachstellen: Trivy, Grype, OSV-Scanner        │
│ Verwaltung: Dependency-Track   Advisories: CSAF-Werkzeuge, OpenVEX              │
│ Code: Semgrep, Gitleaks        Threat Model: OWASP Threat Dragon                │
│ Malware: ClamAV                Signatur: Sigstore/cosign   Dokumente: Docling   │
└─────────────────────────────────────────────────────────────────────────────────┘
                                             ▼
        Ein-Klick-Ansichten: Dashboard · Produkt-Steckbrief · Rollen-Briefing · Audit-Paket
```

Die genannten Werkzeuge sind Beispiele. Jedes ist austauschbar, und die Betriebsform (Container, Cloud, On-Premises) ist zweitrangig.

#### Verbinden: in beide Richtungen
Die angebundenen Werkzeuge liefern **Signale und Fakten** in den Kern. Der Kern spielt **Ergebnisse zurück** ins Werkzeug, in dem die Person arbeitet.

| Werkzeugart | Beispiele | Liefert an den Kern | Bekommt zurück |
|---|---|---|---|
| Anforderungen | DOORS, Polarion, Jama | Anforderungen, Baselines, Änderungen | Abgeleitete CRA-Anforderungen, Status, Hinweis auf betroffene Items |
| Projekt / ALM | Jira, Azure DevOps | Epics, Work Items, Pull Requests, Pipeline-Läufe | Kommentare, Aufgaben für betroffene Punkte, Gate-Ergebnis |
| Architektur | Enterprise Architect, Capella, draw.io, Text | Komponenten, Schnittstellen, Datenflüsse | Eingefärbtes Diagramm mit Lücken und Vorschlägen |
| Wissen | Confluence, SharePoint, PDFs, Normen | Vorgaben, Richtlinien, Spezifikationen | Verknüpfte Fundstellen, Zusammenfassungen |
| Code | Git-Repositories, Pipelines | Commits, Pull Requests, Abhängigkeiten, Build-Ergebnisse | PR-Kommentare, Gate-Ergebnis, automatisch abgelegte Nachweise |
| Meldestelle / PSIRT | Meldeformular, security.txt, Postfach | Eingehende Schwachstellenmeldungen | Eingangsbestätigung, Zuordnung zu Produkten, laufende Fristen |
| Finanzen | SAP, Controlling | Kostensätze, Budgets | Geschätzter Aufwand pro Änderung und Produkt |
| Assistenten | Copilot, Claude, Teams | Fragen der Anwender | Antworten mit Quelle; Zugriff auf alle Funktionen per MCP |

#### Bündeln: Werkzeuge auf Knopfdruck
Heute muss jedes Team Scanner selbst auswählen, installieren, konfigurieren und ihre Ergebnisse selbst ablegen. Die Schicht stellt diese Werkzeuge **einmal zentral und einheitlich konfiguriert** bereit:
- **Aus jedem Werkzeug aufrufbar.** Der PO klickt in Jira auf „SBOM erstellen“. Die Entwicklerin fragt Copilot: „Prüfe dieses Repository auf Secrets.“ Die Pipeline ruft denselben Dienst auf.
- **Ergebnisse werden automatisch zu Nachweisen**, mit Herkunft, Version und Zuordnung zur CRA-Anforderung. Niemand muss Berichte von Hand ablegen.
- **Neue Befunde sind Signale** für die Bewertungs-Engine, zum Beispiel eine neue kritische Schwachstelle.

| Aufgabe | Beispielwerkzeuge | CRA-Bezug |
|---|---|---|
| SBOM erzeugen | Syft, CycloneDX | Komponenten dokumentieren (Anhang I, Teil II) |
| Schwachstellen finden | Trivy, Grype, OSV-Scanner | Keine bekannten ausnutzbaren Schwachstellen ausliefern |
| Schwachstellen überwachen | Dependency-Track | Laufende Überwachung im Support-Zeitraum |
| Advisories und VEX | CSAF-Werkzeuge, OpenVEX | Behobene Schwachstellen veröffentlichen |
| Schwachstellenmeldungen annehmen | Meldeformular, security.txt | Responsible Disclosure Policy und Kontaktstelle (Anhang I, Teil II) |
| Code und Secrets prüfen | Semgrep, Gitleaks | Sichere Entwicklung |
| Bedrohungen modellieren | OWASP Threat Dragon | Risikobewertung |
| Malware prüfen | ClamAV | Integrität der Auslieferung |
| Signieren | Sigstore/cosign | Sichere Updates, Integrität |
| Dokumente einlesen | Docling | Grundlage für KI und Herkunft |

### Prinzip 2: Herkunft statt Kopie
Die Schicht speichert keine Inhalte, sondern **woher sie stammen**:

| Was festgehalten wird | Beispiel |
|---|---|
| Art der Quelle | DOORS-Item, PDF, Norm, Epic, Commit, Scanner-Befund, E-Mail, Protokoll |
| System | DOORS, SharePoint, Azure DevOps, Jira |
| Fundstelle | `REQ-1234`, PDF Seite 12, Norm-Klausel |
| Version | Baseline 7, Dokument v3.1 |
| Fingerabdruck | Prüfsumme des Inhalts bei Erfassung |
| Textausschnitt | die relevante Stelle im Wortlaut |
| Erfasst von / bestätigt von | Parser, KI-Vorschlag oder Mensch; wer hat wann bestätigt |

Daraus ergeben sich drei Fähigkeiten:
- **Traceability:** Jede Aussage lässt sich bis zur Quelle zurückverfolgen.
- **Änderungserkennung:** Ändert sich eine Quelle, ist sofort klar, was darauf beruht.
- **Vertrauen:** Jede Antwort, auch von der KI, nennt ihre Fundstelle. Ohne Quelle gibt es keine Aussage.

### Prinzip 3: Annahmen sichtbar machen
Annahmen sind eigenständige, prüfbare Bausteine. So entsteht eine durchgängige Kette:

```
Vorgabe (Gesetz, Norm, Konzernrichtlinie)
  → eigene Auslegung (Kritikalität, Sicherheitsstufe, Support-Zeitraum)
    → Annahmen ("nur lokale Schnittstelle")
      → Anforderungen und Checklistenpunkte
        → Umsetzung (Epics, Architektur, Code)
          → Nachweise (Tests, Scans, Reviews, Freigaben)
```

### Prinzip 4: Änderungen bewerten, nicht nur melden
Klassische Werkzeuge markieren nach einer Änderung verknüpfte Elemente als „verdächtig“. Die Schicht geht weiter und ordnet jedes Glied der Kette einem von drei Zuständen zu:

| Zustand | Bedeutung |
|---|---|
| **Betroffen** | Eine tragende Annahme ist gebrochen. Das Glied muss neu bewertet werden. |
| **Unberührt** | Das Glied bleibt gültig, aber **nur mit Beleg**, warum die Änderung es nicht berührt. |
| **Nicht entscheidbar** | Ein Beleg fehlt. Ein Mensch entscheidet, bei Bedarf das Security-Team. |

„Unberührt“ ist nie der Standardwert. So werden unnötige Reviews vermieden, ohne relevante Änderungen zu übersehen.

### Prinzip 5: Regeln entscheiden, KI unterstützt, Menschen bestätigen
- **Regeln** bilden die verbindliche Logik ab, zum Beispiel: „Sicherheitsstufe ≥ 2 ⇒ Fuzzing und DAST sind Pflicht.“
- **KI mit Zugriff auf die Dokumente (RAG)** übersetzt Normtexte in verständliche Produktfragen. Sie liest Dokumente, schlägt Annahmen und Verknüpfungen vor und erklärt Zusammenhänge, immer mit Quelle.
- **Menschen** bestätigen Auslegungen und treffen Risikoentscheidungen. Jede Entscheidung wird nachvollziehbar protokolliert.

### Prinzip 6: Jede Quelle erschließen, ein Link genügt
Anforderungen und Entscheidungen liegen nicht nur in Anforderungswerkzeugen. Sie stehen auch in Kundenlastenheften, Normen, Protokollen und E-Mails. Die Schicht soll sie sich **selbst besorgen**, so einfach wie möglich für den Anwender und immer **mit seiner Zustimmung und seinen Rechten**.

| Stufe | Weg | Beispiele | Was die Schicht tut |
|---|---|---|---|
| 1 | **Schnittstelle** (REST, OSLC, MCP) | Jira, Azure DevOps, DOORS Next, Polarion, Confluence | Liest laufend mit; Änderungen kommen per Webhook oder Abgleich |
| 2 | **Export-Datei** (ReqIF, CSV, Excel, Word, PDF) | DOORS Classic, Kundenlastenheft, Normen | Liest die Datei ein; die Prüfsumme erkennt eine neue Version |
| 3 | **Link** | Ein Link auf ein Item, eine Seite oder ein Dokument | Holt den Inhalt mit den Rechten des Anwenders über die passende Schnittstelle |
| 4 | **Hochladen oder Einfügen** | Alles, was keine Schnittstelle hat | Speichert Ausschnitt, Herkunft und Prüfsumme |

**E-Mails und Dokumente als Quelle.** Manchmal steht eine Anforderung oder Entscheidung nur in einer E-Mail oder einem Besprechungsprotokoll. Auch das ist eine Quelle im Datenmodell, mit eigener Herkunft:
- **Festgehalten** werden Kennung der Nachricht, Betreff, Absender, Datum, Prüfsumme und **nur der relevante Ausschnitt**. Aus Datenschutzgründen wird nicht das ganze Postfach gespeichert.
- **Erfasst** wird per Weiterleitung an eine eigene Adresse, per Add-in im Mailprogramm oder per Hochladen der Nachricht.
- **Die KI** erkennt darin Anforderungen, Entscheidungen und Annahmen und schlägt Verknüpfungen vor. Ein Mensch bestätigt.
- **Empfehlung:** Wichtige Entscheidungen zusätzlich ins führende System übertragen, zum Beispiel als Anforderung oder Entscheidung in Jira. Die E-Mail bleibt als Beleg verknüpft.

**Bewusst ausgeschlossen** ist das Fernsteuern von Browsern zum Auslesen von Webseiten. Es ist fehleranfällig, und Rechte und Nachvollziehbarkeit sind unklar.

---

# Teil C: So funktioniert es

## 3. Das Datenmodell

Das Datenmodell legt fest, **welche Dinge die Schicht kennt und wie sie zusammenhängen**. Für jedes Element ist die Herkunft nach Prinzip 2 hinterlegt.

```
Quelle (CRA, Norm, interne Richtlinie, DOORS, PDF)
  └─ Textstelle
        │ begründet
        ▼
Katalog-Anforderung ── Anwendbarkeitsregel ("Sicherheitsstufe ≥ 2")
        │ wird pro Produkt zu
        ▼
Produkt ── Fakten (Sicherheitsstufe, CRA-Klasse, Schnittstellen …)
   │          ▲ abgesichert durch
   │       Annahmen ("nur lokale Schnittstelle")
   ▼
Produkt-Anforderung (gilt? Status? Begründung?)
   │ belegt durch
   ▼
Nachweis ──► Artefakt (Epic, PR, Pipeline-Lauf, SBOM, Testbericht)

Änderung (Signal) ──► Bewertung pro Element ──► Entscheidung (Mensch) ──► Audit-Protokoll
```

### A. Wissen: was gefordert ist
| Element | Inhalt | Beispiel |
|---|---|---|
| **Quelle** | Gesetz, Norm, internes Dokument oder Nachricht, mit Version | CRA 2024/2847, IEC 62443-4-1, ISO 21434, SPDLC-Checkliste, E-Mail mit Kundenentscheidung |
| **Textstelle** | Konkreter Abschnitt im Wortlaut | CRA Anhang I, Teil II, Nr. 5 |
| **Katalog-Anforderung** | Allgemeine Anforderung, unabhängig vom Produkt | „Fuzz testing“ |
| **Anwendbarkeitsregel** | Bedingung, wann sie gilt | Sicherheitsstufe ≥ 2 |

### B. Produkt: was für uns gilt
| Element | Inhalt | Beispiel |
|---|---|---|
| **Produkt / Version** | Das bewertete Produkt pro Release | Sensor X, v2.1 |
| **Fakt** | Eigenschaft mit Herkunft | Schnittstellen = [IO-Link], Sicherheitsstufe = 1 |
| **Architektur-Element** | Komponente, Schnittstelle, Datenfluss, Vertrauensgrenze, Datenspeicher | MQTT-Schnittstelle, von außen erreichbar |
| **Annahme** | Aussage, auf der eine Entscheidung beruht; gültig, gebrochen oder unklar | „Keine Fernschnittstelle vorhanden“ |
| **Auslegung** | Eigener Anspruch mit Begründung | „Sicherheitsstufe 1, weil nur lokaler Zugriff“ |
| **Produkt-Anforderung** | Katalog-Anforderung für dieses Produkt: gilt oder N/A, Status, Begründung | Fuzz testing: N/A, weil Sicherheitsstufe 1 |

### C. Nachweise: womit es belegt ist
| Element | Inhalt | Beispiel |
|---|---|---|
| **Artefakt** | Verweis in ein angebundenes Werkzeug (ID, Version, Prüfsumme) | PR #482, SBOM in Dependency-Track |
| **Nachweis** | Verknüpft Produkt-Anforderung und Artefakt, mit Gültigkeit | SAST-Bericht aus Build 1234, gültig für v2.1 |

### D. Änderungen: was passiert ist
| Element | Inhalt | Beispiel |
|---|---|---|
| **Änderung (Signal)** | Auslöser mit Herkunft | PR #490 fügt MQTT-Client hinzu |
| **Bewertung** | Zustand pro Element mit Begründung und Quellen; bewertet durch Regel, KI oder Mensch | Annahme gebrochen (Regel R-07) |
| **Entscheidung** | Bestätigung oder Freigabe durch einen Menschen | Security Champion bestätigt Sicherheitsstufe 2 |
| **Audit-Protokoll** | Unveränderliche Historie | Wer, was, wann, warum |

### Zwei Grundsätze
1. **Alles ist versioniert.** Jedes Element hat einen Gültigkeitszeitraum. So lässt sich jederzeit beantworten, wie der Stand bei Release 2.0 war.
2. **Verknüpfungen sind eigene Einträge** mit Typ, zum Beispiel *begründet*, *stützt sich auf*, *belegt durch* oder *betrifft*. Sie bilden den Graphen, auf dem Bewertung und Visualisierung arbeiten.

---

## 4. Die Bewertungs-Engine

Die Engine beantwortet bei jeder Änderung die Frage: **Was muss neu bewertet werden, was bleibt gültig, und woran machen wir das fest?**

### Ablauf
1. **Signal kommt herein.** Quelle ist ein angebundenes Werkzeug oder ein Werkzeug aus dem Werkzeugkasten, zum Beispiel ein neues Epic, ein Pull Request, eine neue DOORS-Baseline, ein geändertes PDF, eine neue Schwachstelle oder eine eingehende Schwachstellenmeldung.
2. **Einstiegspunkt finden.** Das Signal wird dem Element zugeordnet, das es direkt berührt: Code trifft ein Architektur-Element, ein Epic eine Anforderung, ein Scan einen Nachweis, ein Dokument eine Quelle. Eine geänderte Prüfsumme zeigt, dass sich eine Quelle geändert hat.
3. **Kette ablaufen.** Die Engine folgt den Verknüpfungen in beide Richtungen und prüft für jedes Glied, ob eine tragende Annahme oder ein Fakt betroffen ist.
4. **Zustand vergeben.** Jedes Glied wird *betroffen*, *unberührt mit Beleg* oder *nicht entscheidbar*, jeweils mit Begründung, Quelle und Angabe, wer bewertet hat (Regel, KI oder Mensch).
5. **Zurückspielen.** Die Ergebnisse landen als Kommentar, Aufgabe oder Gate im Werkzeug der jeweiligen Rolle. Nicht entscheidbare Fälle gehen an den zuständigen Menschen.
6. **Protokollieren.** Jede Bewertung und Entscheidung kommt ins Audit-Protokoll.

### Durchgespielt
**Vorher:**
```
Fakt: Schnittstellen = [IO-Link]
  └─ stützt Annahme A1 "keine Fernschnittstelle" (gültig)
       └─ stützt Auslegung "Sicherheitsstufe 1"
            └─ macht N/A: Fuzzing, DAST, Threat Modelling, Abuse Case Testing
```

**Änderung:** PR #490 fügt MQTT hinzu. Der Fakt wird zu Schnittstellen = [IO-Link, MQTT].

| Element | Zustand | Bewertet durch |
|---|---|---|
| Annahme A1 | gebrochen | Regel R-07: „externe Schnittstelle ⇒ A1 prüfen“ |
| Auslegung Sicherheitsstufe 1 | nicht entscheidbar | geht an den Security Champion |
| Fuzzing, DAST, Threat Modelling, Abuse Case Testing | betroffen, N/A nicht mehr belegt | Verknüpfung im Graphen |
| Code-Signierung, Secret-Erkennung | unberührt | kein Pfad zu A1; Beleg: keine Verknüpfung |

### Wer entscheidet was
- **Regeln** liefern die feste Logik und setzen Gates erst durch, wenn die Zuordnung bestätigt ist.
- **Die KI** findet Kandidaten, die keine Regel abdeckt, und erklärt die Ergebnisse, immer mit Quelle.
- **Menschen** entscheiden alles, was nicht belegt entscheidbar ist.

### Grenzen der Engine
Die Engine soll automatisch laufen. Sie prüft aber nicht „alles“, sondern **alles, was sie kennt**:

| Grenze | Folge | Vorgesehener Umgang |
|---|---|---|
| Sie sieht nur angebundene Quellen | Eine Entscheidung, die nur im Kopf oder in einer nicht erfassten E-Mail steckt, kennt sie nicht | Fehlende Quellen und unverknüpfte Elemente sichtbar machen |
| Sie folgt nur vorhandenen Verknüpfungen | Fehlt eine Verknüpfung, entgeht ihr die Auswirkung | Die KI schlägt fehlende Verknüpfungen vor, z. B. Code ohne Architektur-Element oder Anforderung ohne Nachweis |
| Regeln decken nicht jeden Fall ab | Neue Situationen fallen durchs Raster | Die KI meldet Kandidaten außerhalb der Regeln; Unklares wird *nicht entscheidbar* |
| Die KI kann sich irren | Falscher Vorschlag | Jeder Vorschlag mit Quelle und Sicherheitswert; ein Mensch bestätigt |
| Risiko bewertet sie nicht | Klasse, Sicherheitsstufe und Risikoakzeptanz bleiben offen | Diese Fälle gehen immer an einen Menschen |

Die wichtigste Sicherung: **„Unberührt“ gibt es nur mit Beleg.** Die Engine kann übersehen, was sie nicht kennt. Bei dem, was sie kennt, behauptet sie aber nichts, was sie nicht belegen kann. Je mehr Quellen angebunden und verknüpft sind, desto näher kommt sie an „prüft alles“.

---

## 5. Architektur und CRA verbinden

### Eigenschaften beschreiben statt jede Anforderung einzeln zuordnen
Fast jede Architektur besteht aus denselben Bausteinen: Komponenten, Schnittstellen, Datenflüsse, Vertrauensgrenzen, Datenspeicher und Fremdkomponenten. Der Architekt beschreibt deren **Eigenschaften**. Regeln **schlagen daraus vor**, welche CRA-Anforderungen wahrscheinlich relevant sind.

| Eigenschaft des Elements | Wahrscheinlich relevante CRA-Anforderung (Anhang I), zu prüfen |
|---|---|
| Schnittstelle ist von außen erreichbar | Zugriffskontrolle, Authentifizierung, kleine Angriffsfläche, DoS-Schutz |
| Datenfluss überquert eine Vertrauensgrenze | Vertraulichkeit, Integrität |
| Datenspeicher enthält personenbezogene oder sensible Daten | Datenminimierung, sichere Löschung, Vertraulichkeit |
| Komponente hat einen Update-Mechanismus | Sichere Updates, Integritätsprüfung, Signatur |
| Komponente hat eine Konfiguration | Secure by Default, Zurücksetzen auf Werkseinstellungen |
| Fremd- oder Open-Source-Komponente | SBOM, Sorgfaltspflicht, Schwachstellen-Monitoring |
| Komponente ist sicherheitsrelevant | Protokollierung sicherheitsrelevanter Ereignisse |

Diese Tabelle ist ein **Vorschlagskatalog**, keine Pflichtableitung. Ob eine Anforderung gilt, hängt vom Produktkontext ab: bestimmungsgemäße Verwendung, Einsatzumgebung, Risikobewertung, CRA-Klasse und bestehende Gegenmaßnahmen. Verbindlich wird ein Vorschlag erst, wenn eine fachkundige Person ihn bestätigt hat.

### Wer macht was
| Rolle | Aufgabe |
|---|---|
| **Security-Team** | Pflegt den Vorschlagskatalog, einmal pro Unternehmen und danach laufend |
| **KI** | Erkennt Elemente und Eigenschaften in der Architektur und schlägt Zuordnungen vor, mit Quelle und Sicherheitswert |
| **Architekt** | Bestätigt oder korrigiert Elemente und Eigenschaften und nennt bestehende Schutzmaßnahmen |
| **Security Champion** | Prüft die vorgeschlagenen Anforderungen im Produktkontext und entscheidet Grenzfälle |
| **Product Owner** | Beantwortet Produktfragen, etwa zu Verwendung, Einsatzumgebung und Kunden |

Der Architekt braucht so deutlich weniger CRA-Fachwissen. Grundlegendes Security-Verständnis bleibt aber nötig, etwa was eine Vertrauensgrenze ist.

### Jeder Reifegrad wird angenommen
Alles wird in ein **neutrales Architekturmodell** übersetzt:

| Wie das Team arbeitet | Wie die Architektur hereinkommt |
|---|---|
| Text: Word, Confluence, PDF, Bilder aus draw.io oder Visio | KI extrahiert Elemente, der Architekt bestätigt |
| Diagramme als Code: PlantUML, Mermaid, C4/Structurizr | Wird direkt eingelesen |
| Profi-Werkzeuge: Enterprise Architect, Capella, Cameo, LeanIX, Threat Dragon | Import über Exportformate oder Schnittstellen |
| Nichts dokumentiert | Ableitung aus Code, API-Beschreibungen, Deployment-Dateien und SBOM, als Entwurf zur Bestätigung |

Die Ableitung aus dem Code hat einen eigenen Nutzen: Sie zeigt, ob die **dokumentierte** Architektur zur **gebauten** passt. Eine Schnittstelle im Code, die in keinem Diagramm steht, ist ein Signal für die Bewertungs-Engine.

---

## 6. Traceability sichtbar machen

Alle Ansichten arbeiten auf demselben Datenmodell.

| Ansicht | Was sie zeigt | Für wen |
|---|---|---|
| **Ketten-Ansicht** | Eine Anforderung über alle Glieder, von der CRA-Stelle bis zum Nachweis, jedes Glied farbig nach Status | Auditor, Security |
| **Architektur-Overlay** | Das eigene Diagramm eingefärbt: grün = bestätigt und belegt, rot = Lücke, gelb = Vorschlag ungeprüft, grau = nicht anwendbar mit Begründung | Architekt, Entwickler |
| **Abdeckungsmatrix** | CRA-Anforderungen × Komponenten und CRA-Anforderungen × Normklauseln | Auditor, Team Lead |
| **Auswirkungs-Ansicht** | Nach einer Änderung: betroffen, unberührt, offen | Team Lead, PO |
| **Zeitleiste** | Stand an einem Stichtag und was sich seitdem geändert hat | Auditor, Management |

### Ist das Produkt CRA-konform? Der Überblick für alle
Viele Menschen brauchen keine Details, sondern eine klare Antwort: Geschäftsführung, Vertrieb, Einkauf, Kunden, neue Teammitglieder. Für sie gibt es pro Produkt und Version **eine Seite**:

| Status | Bedeutung |
|---|---|
| 🟢 **Belegt** | Alle geltenden Anforderungen sind bestätigt und mit gültigen Nachweisen belegt; Konformitätsbewertung und Erklärung liegen vor |
| 🟡 **In Arbeit** | Es gibt offene Punkte; die Seite nennt sie in einfachen Worten, mit Verantwortlichen und Terminen |
| 🔴 **Lücke** | Pflichtpunkte fehlen, Fristen laufen ab oder eine Annahme ist gebrochen |
| ⚪ **Unbekannt** | Zu wenig Daten, um etwas zu sagen; die Seite nennt, was fehlt |

Darunter stehen in Alltagssprache: CRA-Klasse, Support-Ende, offene Schwachstellen, die drei wichtigsten offenen Punkte und „Was hat sich seit dem letzten Release geändert?“.

Wichtig: Die Schicht **erklärt kein Produkt eigenständig für konform**. Sie zeigt, wie gut die Konformität **belegt** ist. Die rechtliche Erklärung gibt der Hersteller ab, also ein Mensch. Grün heißt deshalb: belegt und von den Verantwortlichen bestätigt.

Dieselbe Antwort gibt der KI-Assistent auf die Frage „Ist Sensor X v2.1 CRA-konform?“, mit Begründung und Links zu den Nachweisen.

### Das Dashboard als Einstieg
Pro Produkt eine Ampel, darunter:
- CRA-Abdeckung und offene Pflichtpunkte, **getrennt nach bestätigt und nur vorgeschlagen**
- Gebrochene Annahmen seit der letzten Freigabe
- Veraltete Nachweise
- Schwachstellen und Meldungen mit laufenden Fristen
- Normabdeckung und erforderliches Konformitätsverfahren
- Support-Zeitraum und Restlaufzeit
- Geschätzte Kosten offener Punkte

Jede Zahl führt mit einem Klick in die passende Ansicht. Die Rolle bestimmt, was standardmäßig sichtbar ist. Das Dashboard bietet einen **Portfolio-Überblick** über alle Produkte, eine **Produktseite** je Produkt und eine **Detailansicht** je Anforderung.

### Visualisierungen
| Visualisierung | Frage, die sie beantwortet |
|---|---|
| **Ampel und Kennzahlen** | Wie steht es um dieses Produkt oder das ganze Portfolio? |
| **Traceability-Graph** | Wie hängen Vorgabe, Annahme, Anforderung, Architektur, Code und Nachweis zusammen? |
| **Sankey- oder Kettendiagramm** | Wie viele CRA-Anforderungen sind ausgelegt, umgesetzt und belegt, und wo bricht die Kette ab? |
| **Heatmap** | Welche Komponenten oder Phasen haben die meisten Lücken? |
| **Architektur-Overlay** | Wo im eigenen Diagramm liegen Lücken und Vorschläge? |
| **Auswirkungsbaum** | Was hat diese Änderung ausgelöst? |
| **Zeitleiste und Trend** | Wird es besser oder schlechter? Wie war der Stand zum Stichtag? |
| **Fristen-Board** | Welche Meldungen nach Art. 14 und welche Nachweise laufen bald ab? |
| **Vergleich** | Was unterscheidet Version 2.0 von 2.1 oder Produkt A von B? |

### Export
Jede Ansicht ist exportierbar, versioniert und mit Prüfsumme, damit ein Export später als Beleg dient:

| Export | Inhalt | Format | Für wen |
|---|---|---|---|
| **Audit-Paket** | Technische Dokumentation nach Anhang VII mit allen Nachweisen und der Kette | PDF, ZIP mit Anhängen | Auditor, benannte Stelle, Marktüberwachung |
| **Produkt-Steckbrief** | Die Überblicksseite als Dokument | PDF, Word | Management, Vertrieb, Kunden |
| **Traceability-Matrix** | Anforderung × Nachweis × Status | Excel, CSV | Team Lead, Requirements Engineer |
| **Änderungsbericht** | Was eine Änderung betroffen hat und wer was entschieden hat | PDF, Markdown | Team, Audit |
| **Konformitätserklärung (Entwurf)** | Vorbefüllt aus dem Datenmodell | Word, PDF | Verantwortliche zur Unterschrift |
| **SBOM, VEX, Advisories** | Maschinenlesbare Sicherheitsinformationen | CycloneDX, SPDX, CSAF, OpenVEX | Kunden, Behörden, Werkzeuge |
| **Daten-Export** | Das ganze Datenmodell mit Herkunft | JSON, ReqIF | Andere Werkzeuge, Archiv |
| **Stichtags-Export** | Stand zu einem bestimmten Datum oder Release | alle oben genannten | Auditor |

Exporte lassen sich auch automatisch erzeugen, zum Beispiel bei jedem Release oder monatlich für das Management.

---

## 7. KI und Automatisierung

Die KI soll alles vereinfachen und ist deshalb **in jedem Schritt** beteiligt, nicht nur im Chat:

| Schritt | Was die KI tut |
|---|---|
| **Einlesen** | Liest PDFs, Normen, Anforderungen und Architekturtexte und extrahiert Elemente, Annahmen und Eigenschaften |
| **Übersetzen** | Macht aus Normtext verständliche Produktfragen |
| **Normen abgleichen** | Ordnet CRA-Anforderungen Klauseln aus IEC 62443-4-1/-4-2, ISO 21434 und harmonisierten Normen zu und zeigt, ob Selbstbewertung reicht oder eine Zertifizierung bzw. benannte Stelle nötig ist |
| **Anforderungen analysieren** | Prüft Anforderungen und Epics auf Lücken, Widersprüche, fehlende Sicherheitsaspekte und gebrochene Annahmen |
| **Repositories analysieren** | Erkennt neue Schnittstellen, Abhängigkeiten, Protokolle und Konfigurationen im Code und vergleicht sie mit Architektur und Annahmen |
| **Verknüpfen** | Schlägt Verbindungen zwischen Anforderungen, Architektur, Code und Nachweisen vor |
| **Beobachten** | Erkennt Änderungen und Abweichungen zwischen Dokumentation und Code |
| **Bedienen** | Ruft Werkzeuge aus dem Werkzeugkasten auf, z. B. „Erstelle die SBOM für Release 2.1“ |
| **Meldungen vorbereiten** | Ordnet Schwachstellenmeldungen Produkten zu und entwirft Antworten, Advisories und Frühwarnungen nach Art. 14 |
| **Erklären** | Begründet, warum etwas betroffen, unberührt oder offen ist |
| **Antworten** | Chat für jede Rolle in ihrer Sprache, in jedem angebundenen Assistenten |
| **Berichten** | Schreibt Audit-Texte, Änderungsberichte und die Tageszusammenfassung im Dashboard |

### Der KI-Assistent: agentisch, mit RAG
Der Assistent ist das Gesicht der Schicht. Er beantwortet nicht nur Fragen, sondern **erledigt Aufgaben selbstständig in mehreren Schritten** (agentisch). Er stützt sich dabei auf das eigene Wissen des Unternehmens (RAG).

**Was er weiß (RAG):** CRA-Text, Normen, interne Richtlinien, die SPDLC-Checkliste, Anforderungen, Architektur, Nachweise, E-Mails und Protokolle, aber nur das, worauf der fragende Mensch Zugriff hat. Grundlage ist das Datenmodell mit Herkunft: Jede Antwort nennt ihre Fundstelle.

**Wie er arbeitet:**
```
Auftrag ("Bereite Release 2.1 fürs Audit vor")
  → Plan: Welche Schritte und Werkzeuge sind nötig?
    → Ausführen: SBOM erzeugen, Scans starten, Nachweise prüfen, Lücken suchen
      → Ergebnis prüfen: Ist alles belegt? Was fehlt?
        → Vorlegen: Ergebnis, offene Punkte, Vorschläge mit Quellen
          → Mensch bestätigt, was verbindlich wird
```

**Was er kann:**
| Fähigkeit | Beispiel |
|---|---|
| Fragen beantworten | „Ist Sensor X CRA-konform?“, „Warum ist Fuzzing für uns Pflicht?“ |
| Dokumente auslegen | „Was bedeutet Anhang I Teil II Nr. 5 für unser Produkt?“ |
| Werkzeuge bedienen | „Erstelle die SBOM für v2.1 und prüfe sie auf Schwachstellen.“ |
| Änderungen erklären | „Was bedeutet PR #490 für die Compliance?“ |
| Entwürfe schreiben | Anforderungen, Threat Model, Advisory, Frühwarnung nach Art. 14, Konformitätserklärung |
| Aufgaben anlegen | Tickets für betroffene Punkte in Jira oder Azure DevOps, nach Bestätigung |
| Berichte erzeugen | „Exportiere das Audit-Paket zum Stichtag 1.12.“ |

**Wo er erreichbar ist:** im Dashboard, in Teams, in Copilot oder Claude über den MCP-Server und als Kommentar direkt in Jira, Azure DevOps oder im Pull Request.

**Leitplanken für den Agenten:**
- **Lesen ist frei, Schreiben braucht Bestätigung.** Alles, was in anderen Werkzeugen etwas ändert oder nach außen geht, legt er erst zur Freigabe vor, zum Beispiel ein Ticket, eine Meldung oder ein Advisory.
- **Nur mit den Rechten des Anwenders.** Er sieht und tut nicht mehr als der Mensch, für den er arbeitet.
- **Ohne Quelle keine Aussage.** Findet er nichts, sagt er das, statt zu raten.
- **Jeder Schritt wird protokolliert**, mit Auftrag, verwendeten Quellen, aufgerufenen Werkzeugen und Ergebnis.
- **Keine Risikoentscheidungen.** Einstufungen und Freigaben bleiben beim Menschen.

### Auslöser: Was automatisch angestoßen wird
Niemand muss daran denken, eine Prüfung zu starten. Hooks, Webhooks, Pipelines und Zeitpläne lösen die Arbeit aus:

| Auslöser | Typische Quelle | Was automatisch passiert | Menschliche Kontrolle |
|---|---|---|---|
| Neue oder geänderte Norm, Richtlinie, PDF | SharePoint, Confluence, Normen-Datenbank | KI liest die neue Version, vergleicht sie mit der alten und markiert betroffene Auslegungen | Security-Team bestätigt die neue Auslegung |
| Neue Anforderung oder Baseline | DOORS, Polarion, Jama | KI analysiert die Anforderung, ordnet sie CRA und Normen zu und meldet Lücken | Requirements Engineer bestätigt |
| Epic angelegt oder geändert | Jira, Azure DevOps | Prüfung auf gebrochene Annahmen, Produktfragen an den PO, Kostenschätzung | PO beantwortet, Security Champion prüft Grenzfälle |
| Architektur geändert | Enterprise Architect, Diagramm-Dateien, Text | Elemente und Eigenschaften erkennen, CRA-Anforderungen vorschlagen | Architekt bestätigt |
| Commit oder Pull Request | Git-Hook, Pipeline | Repository-Analyse, Secret- und Code-Scan, Abgleich Code gegen Architektur, PR-Kommentar | Entwickler und Reviewer |
| Build oder Release | Pipeline | SBOM, Schwachstellen- und Malware-Scan, Signatur; Nachweise werden automatisch angelegt; Gate prüft Vollständigkeit | Release-Verantwortlicher gibt frei |
| Neue Schwachstelle (CVE) | Dependency-Track, Scanner | Betroffene Produkte und Versionen bestimmen, Support-Zeitraum prüfen, VEX-Entwurf | Security/PSIRT bewertet |
| Eingehende Schwachstellenmeldung | Meldeformular, security.txt, Postfach | Eingangsbestätigung, Zuordnung über SBOM, Fristen starten, Entwurf der Frühwarnung | PSIRT entscheidet und meldet an Behörden |
| Zeitplan | Planer im Kern | Ablaufende Nachweise, fällige Risikobewertungen, nahendes Support-Ende melden | Verantwortliche planen |

Jede automatische Aktion wird mit Auslöser, Ergebnis und Herkunft protokolliert. So entsteht die Traceability **als Nebenprodukt der Automatisierung**, nicht als zusätzliche Arbeit.

**Leitplanken:** Die KI schlägt vor, mit Quelle und Sicherheitswert. Regeln setzen Pflichten erst nach Bestätigung durch. Fachkundige Menschen entscheiden über Auslegung, Anwendbarkeit und Risiko. So nimmt die KI fast die ganze Arbeit ab, die Verantwortung bleibt aber beim Menschen.

---

## 8. Die bestehende Checkliste als Basis

Die SPDLC-Checkliste ist eine gute Grundlage: Die Teams kennen sie, sie ist nach Phasen gegliedert und kennt schon Bedingungen wie „SL-C 2 & higher“. Die Schicht **ersetzt sie nicht, sondern macht sie vollständig und lebendig**. Die Originalpunkte bleiben wörtlich erhalten (Herkunft statt Kopie). Ergänzungen sind als solche gekennzeichnet.

Eine ausgearbeitete Fassung liegt als [spdlc_checklist_erweitert.html](./spdlc_checklist_erweitert.html) vor: 44 Originalpunkte plus 25 neue Punkte.

### Was jeder Punkt zusätzlich bekommt
| Ergänzung | Heute | Mit der Schicht |
|---|---|---|
| **CRA- und Norm-Bezug** | Nur Link auf interne Doku | Artikel, Anhang und Normklausel, z. B. CRA Anhang I Teil II Nr. 1, IEC 62443-4-1 SVV-3 |
| **Erwarteter Nachweis** | Häkchen | Konkretes Artefakt mit Version, z. B. SBOM des Builds, Testbericht |
| **Status** | Von Hand gesetzt | Ergibt sich aus gültigen Nachweisen; veraltete Nachweise werden gemeldet |
| **Bedingungen** (SL-C, Plattform) | Fest, ohne Begründung | Werden aus Fakten und Annahmen abgeleitet und bei jeder Änderung neu geprüft |
| **N/A** | Ohne Begründung | Nur mit Begründung und Freigabe |
| **Automatisierung** | Keine | Welcher Auslöser und welches Werkzeug den Punkt vorbereitet oder belegt |
| **Rolle** | Ein Feld „Responsible“ (leer) | Zuständige Rolle je Punkt |

### Die ergänzten Punkte
| Phase | Neue Punkte | Grundlage |
|---|---|---|
| **Requirements** | CRA-Produktklasse bestimmen; Konformitätsverfahren und Zertifizierungsbedarf festlegen; Ziel-Sicherheitsstufe festlegen und begründen; eigenen Anspruch definieren (Normen wählen, Anhang I abbilden); Annahmen dokumentieren; Verantwortliche benennen | CRA Art. 7, 8, 13, 27, 32; Anhang I, III, IV; IEC 62443 |
| **Design** | Anforderungen auf Architektur-Elemente abbilden; alle Punkte aus Anhang I Teil I adressieren; Secure by Default und Rücksetzung; Update-Mechanismus entwerfen | CRA Anhang I Teil I und II; Anhang VII |
| **Verification** | Traceability prüfen: jede Anforderung hat einen gültigen Nachweis | CRA Anhang VII Nr. 6 |
| **Release** | Release-Gate ohne bekannte ausnutzbare Schwachstellen (mit VEX); technische Dokumentation zusammenstellen und aufbewahren; Konformitätsbewertung; EU-Konformitätserklärung und CE; Nutzerinformationen nach Anhang II | CRA Art. 13, 28, 30, 31, 32; Anhang I, II, V, VII |
| **Operation/Maintenance** | Responsible Disclosure Policy veröffentlichen; Kontaktstelle einrichten; Meldeprozess nach Art. 14 (24 h / 72 h / Abschlussbericht); Nutzer informieren; Security Advisories; kostenlose Sicherheitsupdates verfügbar halten; Schwachstellen in Fremdkomponenten an Maintainer melden; Änderungen bewerten (inkl. wesentlicher Änderung); Support-Ende planen | CRA Art. 3, 13, 14; Anhang I Teil II |

Die Zuordnungen zu Artikeln und Normklauseln sind **Vorschläge**. Security-Team bzw. Rechtsabteilung müssen sie bestätigen, genau wie es das Konzept für alle KI-Vorschläge vorsieht.

---

# Teil D: Nutzen im Alltag

## 9. In jeder Phase, mit jedem Vorgehensmodell

Die Schicht kennt neutrale Projektphasen und ordnet sie dem jeweiligen Vorgehensmodell zu, ob Scrum, V-Modell oder ein anderes. In jeder Phase arbeitet die Automatisierung vor, und der Mensch kontrolliert.

| Phase | Was automatisch passiert | Was der Mensch kontrolliert |
|---|---|---|
| **Idee** | KI prüft, ob der CRA gilt, schlägt CRA-Klasse und Sicherheitsstufe vor, gleicht mit Normen ab, zeigt das Konformitätsverfahren und schätzt den Aufwand | Produktverantwortlicher bestätigt Einstufung und eigenen Anspruch; Entscheidung über Zertifizierung |
| **Anforderung** | KI leitet Sicherheitsanforderungen und Annahmen aus Normen, PDFs und Kundenvorgaben ab; prüft Anforderungen auf Lücken | Requirements Engineer und Security Champion bestätigen |
| **Design** | Architektur wird eingelesen, Eigenschaften erkannt, CRA-Anforderungen vorgeschlagen, Threat-Model-Entwurf erstellt | Architekt und Security Champion prüfen im Design-Review |
| **Umsetzung** | Jeder Commit und PR löst Repository-Analyse, Scans und Abgleich mit der Architektur aus | Entwickler und Reviewer bearbeiten Hinweise |
| **Test** | Testergebnisse und Scans werden automatisch als Nachweise abgelegt; veraltete Nachweise werden gemeldet | Team Lead prüft die Abdeckung |
| **Release** | Finale SBOM, Signatur, Vollständigkeitsprüfung, Entwurf von technischer Dokumentation und EU-Konformitätserklärung | Release-Verantwortlicher gibt frei, unterzeichnet die Erklärung |
| **Betrieb** | Schwachstellen-Monitoring, Annahme von Meldungen über die RDP, Fristenüberwachung nach Art. 14, Entwürfe für Advisories und Updates | PSIRT entscheidet, meldet und veröffentlicht |

---

## 10. Für jede Rolle, auf Knopfdruck

Alle arbeiten auf derselben Kette. Jede Rolle sieht ihren Ausschnitt.

| Rolle | Typische Frage | Antwort der Schicht |
|---|---|---|
| **Product Owner / Projektmanager** | Was bedeutet diese Änderung für Umfang und Termin? | Verständliche Fragen statt Normtext, offene Pflichten, Auswirkung auf die Planung |
| **Team Lead** | Was muss mein Team wirklich neu prüfen? | Die betroffenen Punkte; der Rest ist begründet als unberührt markiert |
| **Architekt** | Welche Annahmen hängen an dieser Schnittstelle? | Warnung, wenn ein Entwurf Annahmen bricht |
| **Entwickler** | Hat mein Change Compliance-Folgen? | Hinweis direkt im Arbeitsablauf, mit benötigtem Nachweis |
| **Security-Team** | Wo braucht es mein Fachurteil? | Nur echte Grenzfälle, mit Kontext und Quellen |
| **Management / Finanzen** | Was kostet Compliance, wo liegt das Risiko? | Status, Fristen, geschätzte Kosten mit genannten Annahmen |
| **Auditor** | Wie ist Vorgabe X belegt, und seit wann? | Vollständige, versionierte Nachweiskette mit Stichtags-Ansicht |
| **Jeder ohne Fachwissen** (Vertrieb, Einkauf, Kunde, neues Teammitglied) | Ist das Produkt CRA-konform? | Überblicksseite mit Ampel und Begründung in Alltagssprache, oder einfach den KI-Assistenten fragen |

### Finanzsicht
Compliance wird in Geld übersetzt: Mehraufwand durch eine Änderung, Kosten über den Support-Zeitraum, Compliance-Kosten pro Produkt, Risiko bei fehlender Konformität. Alle Zahlen sind **als Schätzung gekennzeichnet** und nennen ihre Annahmen und Quellen.

---

## 11. Ein Beispiel aus Sicht der Anwender

Ein Epic fügt einem Sensor eine Cloud-Anbindung hinzu.

1. Die Schicht erkennt eine **neue externe Schnittstelle**.
2. Die Annahme „nur lokale Schnittstelle“ ist **gebrochen**. Damit ist die bisherige Sicherheitsstufe **nicht mehr belegt**.
3. Ergebnis für die Kette:
   - **Betroffen:** Threat Modelling, Fuzzing, DAST, Intended Purpose, Kostenschätzung
   - **Unberührt mit Beleg:** Code-Signierung, Secret-Erkennung, Coding Guidelines
   - **Nicht entscheidbar:** Muss die CRA-Klasse neu bewertet werden? Das geht an das Security-Team.
4. Jede Rolle sieht in ihrem Werkzeug, was das für sie bedeutet. Das Audit-Protokoll ist automatisch aktualisiert.

---

# Teil E: Einordnung und Start

## 12. Abgrenzung

| Was es schon gibt | Was es nicht leistet | Was die Schicht ergänzt |
|---|---|---|
| Anforderungswerkzeuge mit „Suspect Links“ (DOORS, Polarion, Jama, codebeamer) | Wirken nur innerhalb eines Werkzeugs; markieren nur, bewerten nicht | Werkzeugübergreifend, mit Annahmen und begründetem „unberührt“ |
| CRA-Plattformen (z. B. ConformOps, ArmorCode, ONEKEY) | Eigener Arbeitsort; Daten müssen hinein | Dockt an vorhandene Werkzeuge an |
| Threat-Modelling-Agenten (z. B. Apiiro, DevArmor) | Fokus auf Bedrohungen, nicht auf CRA-Auslegung | Verbindet Änderung, Auslegung und Nachweis |
| Scanner und SBOM-Werkzeuge | Liefern Befunde, keine Begründung | Nutzt ihre Ergebnisse als Signale und Nachweise |
| Interne Checklisten (z. B. SPDLC-Extension in Azure DevOps) | Statisch, ohne Begründung, ohne Nachweislinks; RDP und Meldepflicht fehlen | Macht sie lebendig und änderungssensitiv und ergänzt die fehlenden Punkte |

Diese Abgrenzung beruht auf einer ersten Recherche und muss mit Demos der genannten Anbieter überprüft werden.

---

## 13. Erster Schritt

Die Vision ist breit. Der Start ist bewusst klein:

1. **Ein Regelwerk:** CRA und die SPDLC-Checkliste, ergänzt um die fehlenden Punkte aus [Kapitel 8](#8-die-bestehende-checkliste-als-basis) (u. a. RDP, Meldepflicht, Konformitätserklärung)
2. **Eine Kette:** Vorgabe → Annahme → Checklistenpunkt → Nachweis, jeweils mit Herkunft
3. **Eine Änderungsregel:** neue Schnittstelle ⇒ Sicherheitsstufe und abhängige Pflichten neu bewerten
4. **Zwei automatische Auslöser:** Pull Request und Build, die Analyse, Scans und Bewertung ohne Zutun starten
5. **Ein angebundenes Werkzeug** (z. B. Azure DevOps) plus REST-API und MCP-Server für weitere
6. **Drei Werkzeuge im Werkzeugkasten** (z. B. SBOM, Schwachstellen, Secrets), deren Ergebnisse automatisch zu Nachweisen werden
7. **Eine Ein-Klick-Ansicht:** das Dashboard mit Produkt-Steckbrief

**Erfolgskriterium:** Bei einer realen Änderung zeigt die Schicht korrekt, was betroffen ist, was mit Beleg unberührt bleibt und was ein Mensch entscheiden muss.
