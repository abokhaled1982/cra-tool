# Gesamtkonzept: Eine Compliance-Schicht für CRA und weitere Regelwerke

**Stand:** Dezember 2026 · **Status:** Konzeptentwurf, nichts davon ist gebaut · **Fokus:** EU Cyber Resilience Act (CRA), erweiterbar auf DORA, NIS2 und EU AI Act

Dieses Dokument fasst die „Grundidee“ und das „Master-Konzept: Headless Compliance Sidecar“ zusammen. Welche Begriffe der beiden Vorgänger wo wiederzufinden sind, zeigt [Anhang C](#anhang-c-begriffe-aus-den-vorgängerdokumenten).

## Inhaltsverzeichnis

- [Kurzfassung](#kurzfassung)
  - [Leitfragen](#leitfragen)

**[Teil A: Das Problem](#teil-a-das-problem)**
- [1. Ausgangslage](#1-ausgangslage)
- [2. Was die heutige Checkliste nicht abdeckt](#2-was-die-heutige-checkliste-nicht-abdeckt)
- [3. Die Kernprobleme](#3-die-kernprobleme)
  - [P1 Gesetze sind keine Anforderungen](#p1-gesetze-sind-keine-anforderungen)
  - [P2 Annahmen werden nicht festgehalten](#p2-annahmen-werden-nicht-festgehalten)
  - [P3 Kopien verlieren ihre Quelle](#p3-kopien-verlieren-ihre-quelle)
  - [P4 Das Wissen ist über viele Werkzeuge verteilt](#p4-das-wissen-ist-über-viele-werkzeuge-verteilt)
  - [P5 Änderungen werden gemeldet, aber nicht bewertet](#p5-änderungen-werden-gemeldet-aber-nicht-bewertet)
  - [P6 Plan und Realität laufen auseinander](#p6-plan-und-realität-laufen-auseinander)
  - [P7 Nachweise sind nicht verknüpft](#p7-nachweise-sind-nicht-verknüpft)
  - [P8 Schwachstellenmeldungen haben keinen festen Weg](#p8-schwachstellenmeldungen-haben-keinen-festen-weg)
  - [P9 Fast alles ist Handarbeit](#p9-fast-alles-ist-handarbeit)
  - [P10 Produktdaten dürfen das Haus nicht verlassen](#p10-produktdaten-dürfen-das-haus-nicht-verlassen)
  - [P11 Der Stand ist für Nicht-Fachleute unsichtbar](#p11-der-stand-ist-für-nicht-fachleute-unsichtbar)
- [4. Die gemeinsame Ursache](#4-die-gemeinsame-ursache)

**[Teil B: Die Idee](#teil-b-die-idee)**
- [5. Die Kernidee: Die Begründung wird zu Daten](#5-die-kernidee-die-begründung-wird-zu-daten)
  - [Was daraus möglich wird](#was-daraus-möglich-wird)
  - [Was daran neu ist](#was-daran-neu-ist)
- [6. Leitprinzipien](#6-leitprinzipien)
  - [Einordnung in bekannte Prinzipien und Fachbegriffe](#einordnung-in-bekannte-prinzipien-und-fachbegriffe)

**[Teil C: Das Datenmodell](#teil-c-das-datenmodell)**
- [7. Das Datenmodell](#7-das-datenmodell)
  - [7.1 Überblick](#71-überblick)
  - [7.2 Knotentypen](#72-knotentypen)
  - [7.3 Herkunft und Version](#73-herkunft-und-version)
  - [7.4 Kantentypen](#74-kantentypen)
  - [7.5 Zustände](#75-zustände)
  - [7.6 Regeln des Modells](#76-regeln-des-modells)
  - [7.7 Die Sicherheitsstufe als Steuergröße](#77-die-sicherheitsstufe-als-steuergröße)
  - [7.8 Beispiel: Ein Baustein im Katalog](#78-beispiel-ein-baustein-im-katalog)
  - [7.9 Beispiel: Ein Produktstand](#79-beispiel-ein-produktstand)
  - [7.10 Vorbilder aus dem Stand der Technik](#710-vorbilder-aus-dem-stand-der-technik)
- [8. Die Bewertungs-Engine](#8-die-bewertungs-engine)
  - [8.1 Zwei Richtungen](#81-zwei-richtungen)
  - [8.2 Ablauf](#82-ablauf)
  - [8.3 Bewertungsregeln](#83-bewertungsregeln)
  - [8.4 Vier-Stufen-Triage](#84-vier-stufen-triage)
  - [8.5 Durchgespielt](#85-durchgespielt)
  - [8.6 Wer entscheidet was](#86-wer-entscheidet-was)
  - [8.7 Grenzen der Engine](#87-grenzen-der-engine)
  - [8.8 Schutzregeln](#88-schutzregeln)

**[Teil D: Vom Problem zum Werkzeug](#teil-d-vom-problem-zum-werkzeug)**
- [9. Das Lösungsschema](#9-das-lösungsschema)
  - [9.1 Der Weg im Überblick](#91-der-weg-im-überblick)
  - [9.2 Jedes Problem, seine Lösung im Konzept und im Werkzeug](#92-jedes-problem-seine-lösung-im-konzept-und-im-werkzeug)

**[Teil E: Das Werkzeug](#teil-e-das-werkzeug)**
- [10. Architektur im Überblick](#10-architektur-im-überblick)
- [11. Verbinden: in beide Richtungen](#11-verbinden-in-beide-richtungen)
  - [11.1 Was hinein- und was zurückfließt](#111-was-hinein--und-was-zurückfließt)
  - [11.2 Vier Schnittstellen-Klassen](#112-vier-schnittstellen-klassen)
  - [11.3 Jede Quelle erschließen: Ein Link genügt](#113-jede-quelle-erschließen-ein-link-genügt)
  - [11.4 Verträge: Eingang und Ausgang](#114-verträge-eingang-und-ausgang)
  - [11.5 Projekt-Konfiguration (`compliance.yaml`)](#115-projekt-konfiguration-complianceyaml)
  - [11.6 Anforderungsarten: ein Baustein, viele Formen](#116-anforderungsarten-ein-baustein-viele-formen)
- [12. Bündeln: der Werkzeugkasten](#12-bündeln-der-werkzeugkasten)
- [13. Architektur und CRA verbinden](#13-architektur-und-cra-verbinden)
  - [13.1 Eigenschaften beschreiben statt jede Anforderung einzeln zuordnen](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen)
  - [13.2 Wer macht was](#132-wer-macht-was)
  - [13.3 Jeder Reifegrad wird angenommen](#133-jeder-reifegrad-wird-angenommen)
  - [13.4 Gefordert, dokumentiert, gebaut](#134-gefordert-dokumentiert-gebaut)
  - [13.5 Overlay statt Editor](#135-overlay-statt-editor)
- [14. KI und Automatisierung](#14-ki-und-automatisierung)
  - [14.1 Die Rolle der KI: Struktur zuerst](#141-die-rolle-der-ki-struktur-zuerst)
  - [14.2 GraphRAG: erst filtern, dann lesen](#142-graphrag-erst-filtern-dann-lesen)
  - [14.3 Der agentische Assistent](#143-der-agentische-assistent)
  - [14.4 Auslöser: Was automatisch angestoßen wird](#144-auslöser-was-automatisch-angestoßen-wird)
- [15. Dashboard, Ansichten und Export](#15-dashboard-ansichten-und-export)
  - [15.1 Ansichten](#151-ansichten)
  - [15.2 Ist das Produkt CRA-konform? Der Überblick für alle](#152-ist-das-produkt-cra-konform-der-überblick-für-alle)
  - [15.3 Das Dashboard als Einstieg](#153-das-dashboard-als-einstieg)
  - [15.4 Visualisierungen](#154-visualisierungen)
  - [15.5 Export](#155-export)
- [16. Technik](#16-technik)

**[Teil F: Nutzen im Alltag](#teil-f-nutzen-im-alltag)**
- [17. Die bestehende Checkliste als Basis](#17-die-bestehende-checkliste-als-basis)
  - [17.1 Was jeder Punkt zusätzlich bekommt](#171-was-jeder-punkt-zusätzlich-bekommt)
  - [17.2 Die ergänzten Punkte](#172-die-ergänzten-punkte)
- [18. In jeder Phase, mit jedem Vorgehensmodell](#18-in-jeder-phase-mit-jedem-vorgehensmodell)
- [19. Für jede Rolle, auf Knopfdruck](#19-für-jede-rolle-auf-knopfdruck)
  - [19.1 Geführtes PO-Tailoring mit Kompetenz-Ampel](#191-geführtes-po-tailoring-mit-kompetenz-ampel)
  - [19.2 Finanzsicht](#192-finanzsicht)
- [20. Zwei Beispiele aus Sicht der Anwender](#20-zwei-beispiele-aus-sicht-der-anwender)
  - [20.1 Eine Cloud-Anbindung kommt hinzu](#201-eine-cloud-anbindung-kommt-hinzu)
  - [20.2 Eine Schwachstelle wird gemeldet](#202-eine-schwachstelle-wird-gemeldet)

**[Teil G: Einordnung, Vorgehen und Risiken](#teil-g-einordnung-vorgehen-und-risiken)**
- [21. Abgrenzung und Marktposition](#21-abgrenzung-und-marktposition)
- [22. Vorgehen](#22-vorgehen)
  - [Phase 1: Durchstich ohne KI](#phase-1-durchstich-ohne-ki)
  - [Phase 2: Die deterministische Schleife verbreitern](#phase-2-die-deterministische-schleife-verbreitern)
  - [Phase 3: PO-Dialog und KI](#phase-3-po-dialog-und-ki)
  - [Phase 4: Ausbau](#phase-4-ausbau)
- [23. Risiken und Schutzregeln](#23-risiken-und-schutzregeln)

**[Anhang](#anhang)**
- [Anhang A: Glossar](#anhang-a-glossar)
- [Anhang B: Regulierungskalender](#anhang-b-regulierungskalender)
- [Anhang C: Begriffe aus den Vorgängerdokumenten](#anhang-c-begriffe-aus-den-vorgängerdokumenten)
- [Anhang D: Begriffe aus dem codebeamer-Export](#anhang-d-begriffe-aus-dem-codebeamer-export)
  - [D.1 Quelle und Lesart der Fundstellen](#d1-quelle-und-lesart-der-fundstellen)
  - [D.2 Aufbau des Pflichtenhefts und Entsprechung im Datenmodell](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)
  - [D.3 Felder, Status und Auswertungen](#d3-felder-status-und-auswertungen)
  - [D.4 Lücken laut Abdeckungsmatrix](#d4-lücken-laut-abdeckungsmatrix)
  - [D.5 Security-Begriffe aus Kapitel 12 (Security Features)](#d5-security-begriffe-aus-kapitel-12-security-features)
  - [D.6 Rechtliche Begriffe aus Kapitel 13 (Legal Constraints)](#d6-rechtliche-begriffe-aus-kapitel-13-legal-constraints)
  - [D.7 Definitionen aus Item 16.10.59](#d7-definitionen-aus-item-161059)
  - [D.8 Verweise auf das ProdSec-Glossar](#d8-verweise-auf-das-prodsec-glossar)

## Kurzfassung

**Das Problem.** Der CRA sagt, was erreicht werden muss, aber nicht, was das für ein bestimmtes Produkt bedeutet. Diese Auslegung leisten Menschen: Sie legen Klasse und Sicherheitsstufe fest, treffen Annahmen über das Produkt, leiten Anforderungen ab und sammeln Nachweise. Die Ergebnisse landen verteilt in Checklisten, Tickets und Scannern. Die Begründung dazwischen, also **warum** etwas gilt und **worauf** diese Entscheidung beruht, wird nirgends gespeichert. Deshalb merkt niemand, wenn eine Änderung eine Entscheidung ungültig macht, und deshalb muss die Nachweiskette für jedes Audit neu zusammengesucht werden.

**Die Idee.** Die Begründung selbst wird zu Daten. Ein versionierter Graph hält fest, aus welcher Vorgabe eine Anforderung stammt, auf welcher Auslegung und welchen Annahmen ihre Anwendbarkeit beruht, welche Fakten diese Annahmen stützen und welche Nachweise sie belegen. Weil Annahmen prüfbare Bedingungen über Fakten sind, lässt sich jede Änderung gegen sie prüfen: Was ist betroffen, was bleibt nachweislich gültig, und was muss ein Mensch entscheiden? Die wichtigste Auslegung ist die Sicherheitsstufe (SL-C nach IEC 62443): Aus ihr folgt, welcher Satz von Anforderungen für ein Produkt gilt, welche Prüfungen in die Werkzeuge ausgerollt werden und was vor der Freigabe belegt sein muss ([7.7](#77-die-sicherheitsstufe-als-steuergröße)).

**Das Werkzeug.** Eine schlanke, im eigenen Haus betriebene Schicht neben den vorhandenen Werkzeugen füllt diesen Graphen. Sie liest Signale aus Jira, Azure DevOps, DOORS, codebeamer, Git und Scannern, legt Prüfergebnisse automatisch als Nachweise ab, bewertet Änderungen mit festen, versionierten Regeln (Policy-as-Code) und setzt KI nur innerhalb des Graphen ein. Jede verbindliche Entscheidung trifft ein Mensch. Der Stand wird laufend überwacht (Continuous Compliance), ist für jede Rolle sichtbar und jederzeit fürs Audit exportierbar. So werden Prinzipien wie Security by Design und Secure by Default belegbar statt nur behauptet.

**Das Leitbild.** Das Werkzeug soll sehr einfach zu bedienen und einzubinden sein und sich nach dem richten, was schon da ist:
- **Einfach zu bedienen:** Jede Rolle arbeitet in ihrem gewohnten Werkzeug. Der PO beantwortet Produktfragen statt Paragrafen, und der Assistent antwortet in Alltagssprache ([19](#19-für-jede-rolle-auf-knopfdruck)).
- **Einfach einzubinden:** Je Projekt gibt es eine Datei `compliance.yaml`. Um eine Quelle anzubinden, genügt ein Link ([11.3](#113-jede-quelle-erschließen-ein-link-genügt), [11.5](#115-projekt-konfiguration-complianceyaml)).
- **Abstrakt, ohne neue Prozesse:** Die Schicht ist kein neues ALM und erfindet keine neuen Abläufe. Sie lehnt sich an SPDLC-Checkliste, Security Workshop, Lasten- und Pflichtenheft und Pipeline an und ergänzt nur, was dort fehlt: die Begründungskette ([10](#10-architektur-im-überblick), [17](#17-die-bestehende-checkliste-als-basis), [D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)).
- **Einmal vorbereiten, dann einbinden lassen:** Katalog, Formvorlagen, Regeln und Werkzeugkasten werden einmal zentral vorbereitet. Ein Projekt bindet sie nur noch ein und bekommt die Anforderungen in der Form, in der es arbeitet, ob als Pflichtenheft oder als Epics und User Stories ([7.8](#78-beispiel-ein-baustein-im-katalog), [11.6](#116-anforderungsarten-ein-baustein-viele-formen), [12](#12-bündeln-der-werkzeugkasten)).
- **Die KI richtet ein:** Der Assistent erkennt, was ein Projekt braucht, stellt die passenden Werkzeuge aus dem Werkzeugkasten bereit, holt sich mit Zustimmung den nötigen Zugriff und bindet alles an. Fehlt ein Adapter, entwirft er ihn aus der OpenAPI- oder MCP-Beschreibung des Werkzeugs. Dieser Teil ist noch nicht ausgearbeitet (Fragen 28 und 29).
- **Leitplanken:** Installiert wird nur aus dem geprüften, fest gepinnten Werkzeugkasten in der eigenen Umgebung ([23](#23-risiken-und-schutzregeln)). Zugriff gibt es nur mit Zustimmung und den Rechten des Anwenders (H8 in [7.6](#76-regeln-des-modells)). In andere Werkzeuge schreibt der Assistent erst nach Bestätigung ([14.3](#143-der-agentische-assistent)). Verbindliche Entscheidungen trifft ein Mensch (H7).

**Aufbau.** Teil A beschreibt das Problem und seine gemeinsame Ursache. Teil B leitet daraus die Idee und ihre Prinzipien ab. Teil C beschreibt Datenmodell und Bewertungs-Engine formal. Teil D ordnet jedem Problem seine Lösung im Konzept und im Werkzeug zu. Teil E beschreibt das Werkzeug, Teil F den Nutzen im Alltag und Teil G Abgrenzung, Vorgehen und Risiken. Die folgenden Leitfragen führen direkt zu den Antworten.

### Leitfragen

Diese Fragen muss das Konzept beantworten. Sie sind nach sieben Themen geordnet. Die Antworten sind kurz; die Einzelheiten stehen im genannten Kapitel. **Offen** heißt: Das Konzept beantwortet die Frage noch nicht oder nur teilweise.

**1. Anforderungsbibliothek (Generic Library)**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 1 | Wie werden Anforderungen in der Bibliothek abgelegt? | Als wiederverwendbare Katalog-Bausteine (YAML in Git) mit Herkunft, Produktfrage, Anwendbarkeitsregel und erwarteten Nachweisen. Der Inhalt steht einmal im Baustein, unabhängig davon, in welcher Form ein Team arbeitet. Das generische Pflichtenheft in codebeamer entspricht diesem Katalog. | [7.2](#72-knotentypen), [7.8](#78-beispiel-ein-baustein-im-katalog), [D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell) |
| 2 | Welche Arten von Anforderungen kann die Bibliothek erzeugen: nur Lasten- und Pflichtenheft oder auch Epics, User Stories und anderes? | Jede Art, für die es eine Formvorlage gibt: Lasten- und Pflichtenheft, System- und Software-Anforderung, Epic, Feature, User Story mit Akzeptanzkriterien, Abuse Case, Testfall, SysML-Requirement, Vertragsklausel für Zulieferer und weitere. Das Projekt wählt die Arten in der `compliance.yaml`. Fehlt eine Art, leitet die KI aus Beispielen des Teams eine Vorlage ab. Alle Formen hängen an derselben Produkt-Anforderung. | [11.6](#116-anforderungsarten-ein-baustein-viele-formen), [11.5](#115-projekt-konfiguration-complianceyaml) |
| 3 | Wie hängen Anforderungen mit Gesetzen, Normen und Standards zusammen? | Jede Katalog-Anforderung verweist per `derived_from` auf Textstellen. Das Attribut `relation` unterscheidet bindend, präzisierend und Normabgleich (z. B. CRA ↔ IEC 62443). Zuordnungen zu Normen schlägt die KI vor. | [7.4](#74-kantentypen), [14.1](#141-die-rolle-der-ki-struktur-zuerst) |
| 4 | Wie trennt man Gesetz und Anforderung? | Durch drei getrennte Objekte: Quelle und Textstelle (was im Gesetz steht), Katalog-Anforderung (was wir daraus machen) und Produkt-Anforderung (was für dieses Produkt gilt). `authority_tier` zeigt, ob eine Quelle Gesetz, Leitlinie, Konzernvorgabe, Kundenvorgabe oder Empfehlung ist. | G3 in [6](#6-leitprinzipien), [7.2](#72-knotentypen), [7.5](#75-zustände) |
| 5 | Was passiert mit Anforderungen, die der Anwender schon hat? | Sie werden nicht kopiert, sondern per Verweis angebunden (Schnittstelle, Export-Datei, Link oder Hochladen) und mit den Katalog-Anforderungen verknüpft. Das führende System bleibt führend. | G1 in [6](#6-leitprinzipien), [7.3](#73-herkunft-und-version), [11.3](#113-jede-quelle-erschließen-ein-link-genügt) |
| 6 | Wie erkennt das Werkzeug, welche Teile der Bibliothek für ein Projekt gelten? | Über die Profile Resolution: Produktfragen an den PO, Eigenschaften der Architektur und die Analyse des Repositories liefern Fakten. Anwendbarkeitsregeln (CEL) und die Sicherheitsstufe wählen daraus den Anforderungssatz. Das Ergebnis ist ein Vorschlag mit Vorschau, den Menschen bestätigen. | [7.7](#77-die-sicherheitsstufe-als-steuergröße), [13.1](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen), [14.1](#141-die-rolle-der-ki-struktur-zuerst), [19.1](#191-geführtes-po-tailoring-mit-kompetenz-ampel) |
| 7 | Wie wird die Bibliothek gepflegt, ohne dass Projekte ständig nachziehen müssen? | Änderungen laufen per Pull Request mit Review und ergeben unveränderliche Katalogstände. Projekte pinnen einen Stand und übernehmen einen neuen erst nach Vorschau des Netto-Deltas. | H2, H3 in [7.6](#76-regeln-des-modells), [8.1](#81-zwei-richtungen) |
| 8 | Welche Sicherheitsstufe gilt, und wie steuert sie den Anforderungssatz? | SL-C nach IEC 62443: Regeln schlagen sie vor, der Security Champion entscheidet. Jede höhere Stufe enthält alles aus der niedrigeren. Ändert sich die Stufe, wird der Satz neu aufgelöst und nach Bestätigung ausgerollt. | [7.7](#77-die-sicherheitsstufe-als-steuergröße) |

**2. Traceability und Datenmodell**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 9 | Welche Beziehungen brauchen wir? | Die Begründungskette: Vorgabe → Auslegung → Annahme → Anforderung → Architektur und Umsetzung → Nachweis, dazu Änderung → Bewertung → Entscheidung. | [5](#5-die-kernidee-die-begründung-wird-zu-daten), [7.1](#71-überblick) |
| 10 | Was sind die Knoten und Kanten? | 16 feste Knotentypen in vier Bereichen (Wissen, Produkt, Umsetzung und Nachweis, Änderung) und 20 feste Kantentypen mit erlaubten Richtungen. Jede Kante trägt Herkunft, Verknüpfungsstatus und Verbindlichkeit. | [7.2](#72-knotentypen), [7.4](#74-kantentypen) |
| 11 | Wie viel Hierarchie und Abstraktion, ohne ein ALM nachzubauen? | Das Modell bleibt flach und fest. Hierarchien wie Epic und Story oder Pflichtenheft-Kapitel bleiben im Ursprungswerkzeug und werden nur als `WorkItem` mit `uri` referenziert. Die Schicht hält nur, was dort fehlt: Begründung, Annahmen und Nachweislinks. | G8 in [6](#6-leitprinzipien), [10](#10-architektur-im-überblick), [7.10](#710-vorbilder-aus-dem-stand-der-technik) |
| 12 | Wie werden Items, Richtlinien und Verantwortliche mit den Anforderungen verbunden? | Items als `WorkItem` (`implemented_by`), Richtlinien als `Source` mit `authority_tier = internal_policy`, Verantwortliche über die Rolle in `Decision` und die Kompetenz-Ampel. Ein fester Ansprechpartner je Element (z. B. Owner einer Komponente oder Anforderung) ist im Modell noch nicht vorgesehen: **Offen**. | [7.2](#72-knotentypen), [8.6](#86-wer-entscheidet-was), [13.2](#132-wer-macht-was) |
| 13 | Wie behält man den Überblick, wenn sich Anforderung oder Umsetzung ändern? | Jede Änderung wird ein `ChangeEvent`. Die Engine bewertet in beide Richtungen (neuer Katalogstand von oben, Code und Architektur von unten): betroffen, unberührt mit Beleg oder nicht entscheidbar. Versionen erlauben den Blick auf jeden Stichtag. | [7.3](#73-herkunft-und-version), [8.1](#81-zwei-richtungen), [8.3](#83-bewertungsregeln), [8.5](#85-durchgespielt) |
| 14 | Wie wird die CRA-Abdeckung dargestellt? | Produkt-Ampel, Abdeckungsmatrix, Ketten- oder Sankey-Diagramm, Heatmap und Architektur-Overlay, immer getrennt nach bestätigt und vorgeschlagen. Export als Traceability-Matrix oder Audit-Paket. | [15.2](#152-ist-das-produkt-cra-konform-der-überblick-für-alle), [15.4](#154-visualisierungen), [15.5](#155-export) |
| 15 | Bleiben die Daten mit anderen Werkzeugen austauschbar? | Ja. Innen ein schlankes Schema, außen Standards: OSCAL, ReqIF, OSLC-URIs, CycloneDX/SPDX, VEX, SARIF und CSAF. | [7.10](#710-vorbilder-aus-dem-stand-der-technik), [11.2](#112-vier-schnittstellen-klassen), [15.5](#155-export) |

**3. Integration in die bestehende Werkzeugwelt**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 16 | Wie wird das Werkzeug in bestehende Systeme eingebunden? | Als Sidecar neben den vorhandenen Werkzeugen: headless, API-first, angebunden über REST, Webhooks, CloudEvents und MCP. Je Projekt beschreibt eine `compliance.yaml`, was angebunden ist. | [10](#10-architektur-im-überblick), [11](#11-verbinden-in-beide-richtungen), [11.5](#115-projekt-konfiguration-complianceyaml) |
| 17 | Wie kommen unsere gebündelten Werkzeuge in die bestehende Werkzeugwelt? | Als Container im Werkzeugkasten, aufrufbar aus Pipeline, Jira, Azure DevOps und Assistent. Ihre Ergebnisse werden automatisch Nachweise. Für Azure DevOps gibt es eine schlanke Marketplace-Extension. | [12](#12-bündeln-der-werkzeugkasten), [16](#16-technik) |
| 18 | Wie binden wir externe Werkzeuge oder Werkzeuge des Anwenders ein? | Über einen generischen Webhook-, REST- und CLI-Adapter und Standardformate wie SARIF und CycloneDX. Vorhandene Scanner bleiben und liefern Signale; Komfort-Adapter entstehen nur bei echtem Bedarf. | [11.2](#112-vier-schnittstellen-klassen), [11.4](#114-verträge-eingang-und-ausgang), [23](#23-risiken-und-schutzregeln) |
| 19 | Wie kommt die Bibliothek in Projekte und bestehende Pflichtenhefte? | Das Projekt pinnt einen Katalogstand, und die Profile Resolution erzeugt daraus die Produkt-Anforderungen. Nach Bestätigung fließen sie in der gewählten Form zurück nach codebeamer, Jira oder Azure DevOps, z. B. als Pflichtenheft-Items oder als Epics und Stories. | [7.7](#77-die-sicherheitsstufe-als-steuergröße), [11.6](#116-anforderungsarten-ein-baustein-viele-formen), [11.1](#111-was-hinein--und-was-zurückfließt), [D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell) |
| 20 | Was muss ein Projekt zum Start mitbringen? | Links zu Repository, Planungswerkzeug und Anforderungen, die Antworten auf die Produktfragen und den gewählten Katalogstand. Alles Weitere schlägt die Schicht vor. Ein geführtes Onboarding durch den Assistenten, der diese Schritte abfragt und die `compliance.yaml` erzeugt, ist **Offen**. | [11.5](#115-projekt-konfiguration-complianceyaml), [19.1](#191-geführtes-po-tailoring-mit-kompetenz-ampel), [22](#22-vorgehen) |

**4. Werkzeugkasten und Monitoring**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 21 | Wie funktioniert das Monitoring, das bei Änderungen alarmiert? | Hooks, Webhooks, Pipelines und Zeitpläne erzeugen `ChangeEvent`s, Dependency-Track meldet neue CVEs. Benachrichtigt wird per Teams-Webhook, Dashboard und PR-Kommentar (Continuous Compliance). | [11.4](#114-verträge-eingang-und-ausgang), [11.5](#115-projekt-konfiguration-complianceyaml), [14.4](#144-auslöser-was-automatisch-angestoßen-wird) |
| 22 | Welche Werkzeuge sind für den CRA am wichtigsten? | Syft und ORT (SBOM), Trivy, Grype und OSV-Scanner (Schwachstellen), Dependency-Track v5 (Überwachung), DefectDojo (Befunde), CSAF und OpenVEX (Advisories), Semgrep und Gitleaks (Code, Secrets), Threat Dragon, OWASP ZAP, Sigstore/cosign, in-toto/SLSA und Docling. | [12](#12-bündeln-der-werkzeugkasten), [23](#23-risiken-und-schutzregeln) |
| 23 | Wo passt KernelScan (kernelscan.io)? | Für Produkte mit Linux-Kernel: Es erzeugt aus der Kernel-`.config` einen CycloneDX-VEX-Bericht je Kernel-CVE und liefert Daten für Trivy, Grype und Dependency-Track. Im Konzept wäre es ein Lieferant von Signalen und Nachweisen. Noch nicht aufgenommen: **Offen**. Alternativen: Yocto `cve-check`, cve-bin-tool, EMBA für Firmware. | [12](#12-bündeln-der-werkzeugkasten) |
| 24 | Wie werden Anmeldung und Zugriff gelöst (z. B. Keycloak)? | Das Konzept verlangt, dass die Schicht nur mit den Rechten des Anwenders arbeitet, nennt aber keine Lösung. Vorschlag: Keycloak als Identity Provider mit OIDC und Single Sign-on gegen das Firmenverzeichnis, Rollen aus Gruppen. **Offen**. | H8 in [7.6](#76-regeln-des-modells), G9 in [6](#6-leitprinzipien), [16](#16-technik) |
| 25 | Welche Pipelines und Visualisierungswerkzeuge? | Die vorhandenen Pipelines (Azure Pipelines, GitHub Actions, GitLab CI) rufen den Werkzeugkasten per Task oder CLI auf. Visualisiert wird im eigenen Dashboard. Ob zusätzlich ein Werkzeug wie Grafana für Kennzahlen angebunden wird: **Offen**. | [12](#12-bündeln-der-werkzeugkasten), [15.4](#154-visualisierungen) |
| 26 | Welche Werkzeuge fehlen noch? | Vorschläge, noch nicht im Konzept (**Offen**): ein Fuzzing-Werkzeug wie AFL++ oder libFuzzer (Fuzzing ist ab SL-C 2 Pflicht), Renovate (Abhängigkeiten aktuell halten), OpenSSF Scorecard (Zustand von Open-Source-Komponenten), Checkov oder KICS (Infrastructure as Code), EMBA (Firmware-Analyse), Keycloak (Anmeldung). | [7.7](#77-die-sicherheitsstufe-als-steuergröße), [12](#12-bündeln-der-werkzeugkasten) |

**5. KI und Automatisierung**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 27 | Wie wird die Wissensbasis (RAG) aufgebaut, die alles im Projekt kennt? | GraphRAG: Der Graph filtert zuerst, dann sucht eine hybride Suche (`pgvector` und Volltext) nur in diesem Ausschnitt. Quellen sind CRA, Normen, Richtlinien, Anforderungen, Architektur, Nachweise, E-Mails und Protokolle. Gesucht wird nur, worauf der Fragende Zugriff hat; jede Antwort nennt ihre Fundstelle. | [14.2](#142-graphrag-erst-filtern-dann-lesen), [14.3](#143-der-agentische-assistent), [16](#16-technik) |
| 28 | Wie wird die KI dynamisch genug, um Werkzeuge einfach anzubinden? | Heute: MCP-Server und REST-API als einheitliche Schnittstelle; der Assistent ruft den Werkzeugkasten auf. Dass die KI neue Werkzeuge erkennt und Adapter aus deren OpenAPI- oder MCP-Beschreibung selbst entwirft, geprüft und von Menschen bestätigt: **Offen**. | [10](#10-architektur-im-überblick), [14.3](#143-der-agentische-assistent) |
| 29 | Kann der Assistent wie ein Coding-Agent (z. B. Claude Code) Werkzeuge auf Wunsch installieren, verknüpfen und einbinden? | Das Konzept hat die Schleife aus Planen, Ausführen, Prüfen und Vorlegen, und Claude ist schon als MCP-Client vorgesehen. Ein Coding-Agent als Ausführungsumgebung, der Werkzeuge bereitstellt und Pipeline-Schritte und `compliance.yaml` als Pull Request vorschlägt, ist **Offen**. Leitplanken: nur aus dem Werkzeugkasten, fest gepinnt, als Pull Request mit Review und mit den Rechten des Anwenders. | [14.3](#143-der-agentische-assistent), [23](#23-risiken-und-schutzregeln) |
| 30 | Wie hilft die KI bei all diesen Fragen? | Sie liest ein, übersetzt Normtext in Produktfragen, gleicht Normen ab, schlägt Relevanz und Verknüpfungen vor, erklärt Änderungen, bedient Werkzeuge, schreibt Entwürfe und Berichte und beantwortet Fragen jeder Rolle. Alles bleibt ein Vorschlag mit Quelle. | [14.1](#141-die-rolle-der-ki-struktur-zuerst) |
| 31 | Wie werden Fehler der KI abgefangen? | Regeln vor KI; KI-Vorschläge bleiben `proposed`, bis ein Mensch bestätigt (H6); ohne Quelle keine Aussage; Rückmeldungen erst als Hinweis (`advisory`), dann blockierend. | G5 in [6](#6-leitprinzipien), [7.6](#76-regeln-des-modells), [8.7](#87-grenzen-der-engine), [23](#23-risiken-und-schutzregeln) |

**6. Bedienung, Rollen und Entscheidungen**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 32 | Wer entscheidet was? | CRA-Klasse, Sicherheitsstufe, Support-Zeitraum, Risikoakzeptanz, Freigaben und Meldungen entscheidet immer ein Mensch mit passender Rolle (H7). Die Kompetenz-Ampel legt fest, was der PO selbst entscheidet und was zum Security-Team geht. | [7.6](#76-regeln-des-modells), [8.6](#86-wer-entscheidet-was), [19.1](#191-geführtes-po-tailoring-mit-kompetenz-ampel) |
| 33 | Wie sieht jede Rolle, was sie betrifft, ohne CRA-Fachwissen? | Jede Rolle bekommt ihren Ausschnitt in ihrem Werkzeug: PR-Kommentar, Ticket, Overlay, Fristen-Board oder eine Überblicksseite in Alltagssprache. | [15.2](#152-ist-das-produkt-cra-konform-der-überblick-für-alle), [19](#19-für-jede-rolle-auf-knopfdruck) |
| 34 | Passt das Werkzeug zu Scrum, V-Modell und den vorhandenen Phasen? | Ja. Es kennt neutrale Phasen von der Idee bis zum Betrieb und ordnet sie dem jeweiligen Vorgehensmodell zu. | [18](#18-in-jeder-phase-mit-jedem-vorgehensmodell) |
| 35 | Was kostet Compliance je Produkt und je Änderung? | Die Finanzsicht schätzt Mehraufwand, Kosten über den Support-Zeitraum und das Risiko fehlender Konformität, immer mit genannten Annahmen. | [19.2](#192-finanzsicht) |

**7. Betrieb, Sicherheit und Einführung**

| # | Frage | Antwort in Kürze | Wo im Konzept |
|---|---|---|---|
| 36 | Wo läuft das Werkzeug, und bleiben die Daten im Haus? | Als Docker-Container im eigenen Haus, wahlweise mit lokalem Sprachmodell (Ollama, vLLM). | G9 in [6](#6-leitprinzipien), [14.2](#142-graphrag-erst-filtern-dann-lesen), [16](#16-technik) |
| 37 | Wie sicher ist die eigene Werkzeugkette? | Werkzeuge werden auf volle Commit-SHAs gepinnt, Dependency-Track v5 wird eingeplant, und aktive Exploit-Frameworks laufen nicht automatisiert in der Pipeline. | [23](#23-risiken-und-schutzregeln) |
| 38 | Wie werden die Meldepflichten nach Art. 14 unterstützt? | Meldestelle mit Formular und security.txt, Zuordnung zu Produkten über die SBOM, Fristen-Board und Entwürfe für Frühwarnung und Advisory. Melden darf nur das PSIRT. | [14.4](#144-auslöser-was-automatisch-angestoßen-wird), [20.2](#202-eine-schwachstelle-wird-gemeldet) |
| 39 | Wo fangen wir an? | Mit einem dünnen Durchstich ohne KI an einem realen Produkt: 15 bis 25 Bausteine, eine Kette, eine Änderungsregel, ein angebundenes Werkzeug. | [22](#22-vorgehen) |
| 40 | Woran messen wir den Erfolg? | Die Schicht bewertet eine reale Änderung richtig, verglichen mit einer unabhängigen Bewertung durch das Security-Team. | [22](#22-vorgehen) |
| 41 | Was gibt es schon, und was ist neu? | Es gibt Anforderungswerkzeuge, CRA-Plattformen, Scanner und GRC-Werkzeuge. Neu ist die Begründung als prüfbare Daten über alle Werkzeuge hinweg. | [5](#5-die-kernidee-die-begründung-wird-zu-daten), [21](#21-abgrenzung-und-marktposition) |

---

# Teil A: Das Problem

## 1. Ausgangslage

Grundlage sind drei konkrete Unterlagen aus dem eigenen Umfeld.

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

## 2. Was die heutige Checkliste nicht abdeckt

Der Abgleich der Checkliste mit den Folien und dem CRA zeigt konkrete Lücken:

| Lücke | Warum sie wichtig ist |
|---|---|
| **Keine Responsible Disclosure Policy**, keine Kontaktstelle, keine Security Advisories | Fordert der CRA (Anhang I, Teil II) und die zweite Folie; vorhanden sind nur „Continuous monitoring“ und „Patch development“ |
| **Keine Meldepflicht nach Art. 14** | Aktiv ausgenutzte Schwachstellen und schwere Vorfälle müssen seit 11.09.2026 binnen 24 Stunden als Frühwarnung gemeldet werden |
| **Kopffelder „Device Class“ und „Responsible“ sind leer** | Die CRA-Klasse bestimmt das Konformitätsverfahren; ohne Verantwortlichen gibt es keine Rechenschaft |
| **Keine Zuordnung zu Normen** (IEC 62443-4-1/-4-2, ISO 21434, harmonisierte Normen) | Ohne Zuordnung ist weder Konformitätsvermutung noch Zertifizierung belegbar |
| **Keine Frage nach Zertifizierung und Konformitätsverfahren**, keine EU-Konformitätserklärung, keine CE-Kennzeichnung | Pflichtbestandteile vor dem Inverkehrbringen |
| **Bedingungen wie „SL-C 2 & higher“ ohne Begründung** | Wer hat die Sicherheitsstufe festgelegt, warum, und gilt sie noch? An ihr hängt, welche Punkte überhaupt gelten. |
| **N/A ohne Begründung** | Auch „gilt für uns nicht“ muss im Audit begründet und freigegeben sein |
| **Nachweise nicht verknüpft** | Ein Häkchen ersetzt keine SBOM-Version, keinen Testbericht und kein Review-Protokoll |
| **Keine Reaktion auf Änderungen** | Ändert sich das Produkt, bleibt der Status unverändert, auch wenn neue Pflichten entstehen |

Die Checkliste sagt, **was** zu tun ist. Sie sagt nicht, **warum**, **womit belegt** und **was sich durch eine Änderung verschiebt**. Trotzdem ist sie eine gute Basis; eine um die Lücken ergänzte Fassung beschreibt [Kapitel 17](#17-die-bestehende-checkliste-als-basis).

## 3. Die Kernprobleme

Die Lücken der Checkliste sind Beispiele für grundsätzlichere Probleme. Sie betreffen jedes Unternehmen, das Produkte unter den CRA bringt. Die Nummern P1 bis P11 werden im ganzen Dokument verwendet.

### P1 Gesetze sind keine Anforderungen
Der CRA und Normen wie IEC 62443 oder ISO 21434 beschreiben Ziele. Wie sie für ein bestimmtes Produkt umzusetzen sind, steht dort nicht. Jedes Unternehmen muss sie selbst auslegen: Wie kritisch ist das Produkt? Welche Schnittstellen hat es? Wie lange wird es unterstützt? Was erwarten die Kunden? Diese Auslegung leisten oft Product Owner und Projektmanager ohne Security-Ausbildung. Sie treffen dabei unbemerkt Fehlentscheidungen, während das Security-Team mit Routinefragen überlastet ist und echte Grenzfälle zu spät sieht.

### P2 Annahmen werden nicht festgehalten
Hinter jeder Entscheidung stehen stillschweigende Annahmen, zum Beispiel „Das Produkt hat nur eine lokale Schnittstelle“, „Es verarbeitet keine personenbezogenen Daten“ oder „Es fällt in die Default-Klasse des CRA“. Diese Annahmen werden selten dokumentiert. Ändert sich das Produkt, prüft niemand, ob sie noch stimmen.

### P3 Kopien verlieren ihre Quelle
Konzernvorgaben und Lastenhefte werden in Word, Excel oder ins Anforderungswerkzeug kopiert. Danach hat die Kopie keine Verbindung mehr zur Quelle. Erscheint eine neue Fassung der Vorgabe, weiß niemand, welche Produkte sie betrifft und was sich für das einzelne Produkt tatsächlich ändert.

### P4 Das Wissen ist über viele Werkzeuge verteilt
Vorgaben liegen in PDFs und Normen. Anforderungen stehen in DOORS, Polarion, codebeamer oder Jira. Die Architektur liegt in Modellierungswerkzeugen, der Code in Git, Befunde in Scannern, Kosten im Controlling, Entscheidungen manchmal nur in E-Mails. Jedes Werkzeug sieht nur seinen Ausschnitt. **Die Verbindung zwischen den Werkzeugen existiert nur in den Köpfen einzelner Personen.**

### P5 Änderungen werden gemeldet, aber nicht bewertet
Checklisten merken nicht, wenn eine Änderung einen Punkt neu auslöst. Ein Beispiel: Eine neue Fernschnittstelle kann die Sicherheitsstufe anheben; dann werden Threat Modelling, Fuzzing und weitere Tests Pflicht. Anforderungswerkzeuge markieren verknüpfte Elemente nach einer Änderung als „verdächtig“, aber nur innerhalb des eigenen Werkzeugs und ohne Bewertung. Ein Text- oder Git-Diff erzeugt viele Treffer, aus denen niemand schnell erkennt, was sich fachlich ändert. Die Folge: Nach jeder Änderung wird vorsichtshalber alles neu geprüft, oder gar nichts.

### P6 Plan und Realität laufen auseinander
Die dokumentierte Architektur und das, was tatsächlich gebaut wird (Code, Konfiguration, SBOM), laufen unbemerkt auseinander (*Architecture Drift*). Eine Schnittstelle im Code, die in keinem Diagramm steht, fällt niemandem auf, obwohl die Sicherheitsbewertung auf dem Diagramm beruht.

### P7 Nachweise sind nicht verknüpft
Ein Häkchen ersetzt keine SBOM-Version, keinen Testbericht und kein Review-Protokoll. Die Nachweise liegen in Scannern, Pipelines und Laufwerken. Für jedes Audit muss die Kette aus vielen Systemen zusammengesucht werden, und niemand merkt, wenn ein Nachweis veraltet ist.

### P8 Schwachstellenmeldungen haben keinen festen Weg
Meldet ein Kunde oder Forscher eine Schwachstelle, ist oft unklar, wo die Meldung ankommt, wer sie bewertet, welche Produkte und Versionen betroffen sind und welche Fristen laufen. Seit dem 11.09.2026 gelten die Meldepflichten nach Art. 14 CRA. Damit wird das zum Risiko.

### P9 Fast alles ist Handarbeit
Normen und PDFs lesen und auslegen, Anforderungen ableiten, Checklisten pflegen, Scanner auswählen und bedienen, Ergebnisse ablegen, Änderungen nachverfolgen, Berichte für das Audit zusammenstellen: All das erledigen heute Menschen von Hand. Das ist teuer, fehleranfällig, wächst nicht mit der Zahl der Produkte und hängt an wenigen Fachleuten.

### P10 Produktdaten dürfen das Haus nicht verlassen
Viele neue CRA-Plattformen mit KI sind reine Cloud-Dienste, oft für Auditoren gebaut. Sie passen nicht zu internen Schutzanforderungen, denn Produktunterlagen dürfen nicht in fremde Clouds. Und sie passen nicht zur Arbeitsweise der Entwicklung, die in Azure DevOps, Jira, Confluence, DOORS oder codebeamer stattfindet.

### P11 Der Stand ist für Nicht-Fachleute unsichtbar
Geschäftsführung, Vertrieb, Einkauf und Kunden wollen wissen, ob ein Produkt CRA-konform ist, und das Management will wissen, was Compliance kostet und wo Risiken liegen. Dafür müssen sie heute Fachleute fragen.

## 4. Die gemeinsame Ursache

Hinter jeder Compliance-Aussage steht eine Kette von Begründungen, von der Vorgabe bis zum Nachweis:

```
Vorgabe            Gesetz, Norm, Konzernrichtlinie, Kundenvorgabe
  → Auslegung        eigener Anspruch: CRA-Klasse, Sicherheitsstufe, Support-Zeitraum, gewählte Normen
    → Annahmen         „nur lokale Schnittstelle“, „keine personenbezogenen Daten“
      → Anforderung      gilt oder gilt nicht, mit Begründung
        → Umsetzung        Architektur, Epics, Code
          → Nachweis         Tests, Scans, Reviews, Freigaben
```

Heute ist nur ein Teil dieser Kette als Daten vorhanden, und ohne Verbindungen:

| Kettenglied | Wo es heute liegt | Als Daten gespeichert? |
|---|---|---|
| Vorgabe | PDFs, Normen, Konzernrichtlinien | Als Dokument, ohne Bezug zum Produkt |
| Auslegung | Köpfe, Folien, Besprechungen | Nein |
| Annahmen | Köpfe | Nein |
| Anforderung | DOORS, codebeamer, Jira, SPDLC-Checkliste | Ja, aber ohne Begründung und oft ohne Quelle |
| Umsetzung | Architekturwerkzeuge, Jira, Azure DevOps, Git | Ja, jeweils für sich |
| Nachweis | Scanner, Pipelines, Laufwerke | Ja, jeweils für sich |
| **Verbindungen zwischen den Gliedern** | **Köpfe einzelner Personen** | **Nein** |

Es fehlen die Glieder in der Mitte und alle Verbindungen. Daraus folgen die Probleme aus [Kapitel 3](#3-die-kernprobleme):

- Weil Annahmen nicht als Daten vorliegen, kann niemand prüfen, ob eine Änderung sie bricht (**P2, P5**).
- Weil Verbindungen fehlen, bleibt das Wissen in den Werkzeugen getrennt, und die Nachweiskette muss für jedes Audit neu gesucht werden (**P4, P7**).
- Weil Anforderungen kopiert statt verwiesen werden, verlieren sie ihre Quelle (**P3**).
- Weil niemand den Plan mit dem gebauten Produkt vergleicht, fällt Drift nicht auf (**P6**).
- Weil die Auslegung nirgends festgehalten wird, hängt sie an wenigen Fachleuten, und alle anderen raten (**P1**).
- Weil nichts davon maschinenlesbar ist, bleibt alles Handarbeit, und den Stand erkennen nur Fachleute (**P9, P11**).
- Meldungen brauchen genau diese Kette: Welche Produkte und Versionen sind betroffen, was gilt für sie, und welche Fristen laufen (**P8**)?

**P10** ist keine Folge, sondern eine Bedingung an jede Lösung: Sie muss im eigenen Haus laufen können.

---

# Teil B: Die Idee

## 5. Die Kernidee: Die Begründung wird zu Daten

Wenn die fehlende Kette die Ursache ist, liegt die Lösung darin, sie als Daten festzuhalten: vollständig, mit Quelle und prüfbar.

> **Kernidee:** Die gesamte Begründungskette eines Produkts wird als **versionierter, typisierter Graph** gespeichert. Jedes Glied ist ein eigener Knoten, jede Verbindung eine Kante mit festgelegter Bedeutung. Auslegungen nennen ihre Annahmen. Annahmen nennen die Fakten, auf die sie sich stützen, und sind als **prüfbare Bedingungen** formuliert. Inhalte werden nicht kopiert: Jeder Knoten verweist mit Version und Prüfsumme auf seine Quelle im Ursprungswerkzeug.

Drei Eigenschaften machen den Unterschied zu allem, was heute vorhanden ist:

| Eigenschaft | Bedeutung | Folge |
|---|---|---|
| **Vollständig** | Auch Auslegung und Annahmen sind Knoten, nicht nur Vorgabe, Anforderung und Nachweis | Die Kette reißt nicht mehr in der Mitte ab |
| **Mit Herkunft und Version** | Jeder Knoten verweist auf Quelle, Fundstelle, Version und Prüfsumme; nichts wird überschrieben | Jeder frühere Stand ist rekonstruierbar, jede Änderung einer Quelle erkennbar |
| **Prüfbar** | Annahmen und Anwendbarkeit sind Bedingungen über Fakten, die eine Maschine auswerten kann | Jede Änderung lässt sich automatisch gegen die Annahmen prüfen |

### Was daraus möglich wird

Aus diesen Eigenschaften folgen fünf Fähigkeiten. Jede löst bestimmte Probleme:

| # | Fähigkeit | Was sie leistet | Löst |
|---|---|---|---|
| F1 | **Änderungen bewerten statt markieren** | Jede Änderung wird gegen die Annahmen geprüft. Danach ist jedes Glied der Kette betroffen, nachweislich unberührt oder nicht entscheidbar. | P2, P5 |
| F2 | **Vererben statt kopieren** | Ein zentraler Katalog, an den jede Produktversion mit einem festen Stand gebunden ist. Ändert sich der Katalog, sieht jedes Produkt nur das, was sich für es tatsächlich ändert. | P3 |
| F3 | **Gefordert, dokumentiert und gebaut abgleichen** | Jeder Fakt trägt die Ebene, aus der er stammt. Widersprechen sich Plan und Code, ist das sofort ein Signal. | P6 |
| F4 | **Nachweiskette als Nebenprodukt** | Scan- und Testergebnisse werden automatisch Nachweise mit Herkunft. Der Status wird aus gültigen Nachweisen berechnet, nicht von Hand gesetzt. | P7, P9, P11 |
| F5 | **Laien entscheiden sicher** | Normtext wird zu Produktfragen, feste Regeln werten die Antworten aus, und eine Kompetenz-Ampel holt Fachleute nur bei Grenzfällen dazu. | P1 |

### Was daran neu ist

Neu sind nicht die einzelnen Bausteine. Graphen, Regelsprachen, Scanner, SBOMs und KI gibt es längst, ebenso Prinzipien wie Security by Design, Policy-as-Code oder Continuous Compliance ([Einordnung](#einordnung-in-bekannte-prinzipien-und-fachbegriffe)). Neu ist:

- **Annahmen sind prüfbare Bausteine.** Weder Checklisten noch Anforderungswerkzeuge noch CRA-Plattformen speichern, worauf eine Auslegung beruht, und prüfen das bei jeder Änderung.
- **„Unberührt“ ist ein Ergebnis mit Beleg, kein Standardwert.** Suspect Links markieren nur. Die Schicht begründet auch, warum etwas **nicht** neu geprüft werden muss.
- **Die Kette läuft über Werkzeuggrenzen, ohne Kopie.** Sie verbindet DOORS, codebeamer, Jira, Git und Scanner per Verweis.
- **Gefordert, dokumentiert und gebaut stehen in einem Modell.** Drift wird damit zu einem Signal für die Bewertung.

Werkzeugkasten, KI und Dashboard sind **Mittel**: Sie füllen den Graphen, werten ihn aus und machen ihn sichtbar. Ohne das Datenmodell wären sie ein weiteres Werkzeugbündel. Mit ihm entsteht ein System, das Compliance-Entscheidungen begründen, prüfen und bei Änderungen neu bewerten kann.

## 6. Leitprinzipien

Die Prinzipien legen fest, wie Datenmodell und Werkzeug gebaut werden. Jedes antwortet auf bestimmte Probleme.

| # | Prinzip | Was es bedeutet | Löst |
|---|---|---|---|
| G1 | **Herkunft statt Kopie** | Kein Inhalt wird kopiert. Jeder Knoten verweist auf seine Quelle mit System, Fundstelle, Version und Prüfsumme. Ohne Quelle gibt es keine Aussage, auch nicht von der KI. | P3, P4, P7 |
| G2 | **Annahmen sind Bausteine** | Jede Auslegung und jedes „gilt nicht“ nennt die Annahmen, auf denen es beruht. Das gilt auch für VEX-Aussagen („nicht betroffen, weil …“). | P2 |
| G3 | **Vorgabe, Baustein und Produkt sind getrennt** | Quelle und Textstelle (Recht), Katalog-Anforderung (wiederverwendbarer Baustein) und Produkt-Anforderung (konkrete Ableitung) sind getrennte Objekte. Derselbe Katalog lässt sich so auf weitere Regelwerke ausdehnen. | P1, P3 |
| G4 | **Bewerten, nicht nur melden** | Jede Änderung wird bewertet: betroffen, unberührt oder nicht entscheidbar. „Unberührt“ gibt es nur mit Beleg. | P5 |
| G5 | **Regeln vor KI, Mensch vor Verbindlichkeit** | Versionen, Prüfsummen, Verknüpfungen, SBOM-Vergleiche und Regelprüfungen laufen ohne KI. Die KI arbeitet nur innerhalb dieses Rahmens und schlägt vor. Verbindlich wird etwas erst durch einen Menschen. | P1, P9 |
| G6 | **Gefordert, dokumentiert, gebaut** | Die Schicht vergleicht laufend, was gelten muss, was geplant ist und was gebaut wurde. Gegenüber Architekturwerkzeugen bleibt sie nur lesend. | P6 |
| G7 | **Feste Stände statt Dauer-Alarm** | Produkte hängen an festen Katalogständen, nicht an „latest“. Änderungen setzen Folgeelemente auf „Prüfung offen“, statt sofort Releases zu blockieren. Rückmeldungen sind zuerst Hinweise und erst auf Wunsch blockierend. | P5 |
| G8 | **Verbinden statt ersetzen** | Gearbeitet wird weiter in den vorhandenen Werkzeugen. Die Schicht dockt über offene Standards an; jedes angebundene Werkzeug ist austauschbar. | P4, P9 |
| G9 | **Daten bleiben im Haus** | Betrieb als selbst betriebener Container, wahlweise mit lokalem Sprachmodell. Die Schicht liest und handelt nur mit den Rechten des jeweiligen Menschen. | P10 |
| G10 | **Automatisieren, was möglich ist; Menschen entscheiden, was zählt** | Auslöser starten Analyse, Scans und Bewertung ohne Zutun. Einstufungen, Risikoentscheidungen und Freigaben bleiben beim Menschen. | P9 |

### Einordnung in bekannte Prinzipien und Fachbegriffe

Viele bekannte Begriffe aus Security und Compliance stecken im Konzept. Sie sind nicht die Idee selbst, aber die Idee macht sie **prüfbar**. Statt zu behaupten, ein Produkt sei „secure by design“, zeigt der Graph, welche Anforderung woraus folgt, worauf sie beruht und womit sie belegt ist. Die Begriffe gehören zu zwei Gruppen.

**Prinzipien für das Produkt: Die Schicht prüft und belegt sie**

| Begriff | Was er bedeutet | Grundlage | So setzt das Konzept es um |
|---|---|---|---|
| **Security by Design** | Sicherheit wird von Anfang an mitgeplant, nicht am Ende angebaut. Eine Risikobewertung fließt in Planung, Entwurf, Entwicklung und Wartung ein. | CRA Art. 13 Abs. 1 bis 3 und Anhang I, Teil I, Nr. 1 (der CRA nennt den Begriff selbst nicht); IEC 62443-4-1, Praktik 3 „Secure by design“ (SD-1 bis SD-4) | Pflicht-Auslegungen schon in der Idee-Phase (V6); Architektur-Eigenschaften erzeugen Anforderungsvorschläge ([13.1](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen)); Threat-Model-Entwurf und Design-Review ([18](#18-in-jeder-phase-mit-jedem-vorgehensmodell)); Design-Punkte der Checkliste ([17.2](#172-die-ergänzten-punkte)) |
| **Secure by Default** (auch Security by Default) | Das Produkt wird mit sicherer Standardkonfiguration ausgeliefert und lässt sich in den Originalzustand zurücksetzen. | CRA Anhang I, Teil I, Nr. 2 Buchst. b | Vorschlag für jede Komponente mit Konfiguration ([13.1](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen)); Checklistenpunkt im Design ([17.2](#172-die-ergänzten-punkte)) |
| **Risikobasierter Ansatz** | Welche Anforderungen gelten, folgt aus einer dokumentierten Risikobewertung, die während des Support-Zeitraums aktuell gehalten wird. | CRA Art. 13 Abs. 2 und 3; Anhang I, Teil I, Nr. 2 | Die Sicherheitsstufe ist das Ergebnis der Risikobewertung und bestimmt den Anforderungssatz ([7.7](#77-die-sicherheitsstufe-als-steuergröße)); Anwendbarkeit folgt aus Auslegung und Annahmen (`applicability_cel`, H4); Risikobewertung mit Threat Model als Nachweis ([12](#12-bündeln-der-werkzeugkasten)); fällige Bewertungen meldet der Zeitplan ([14.4](#144-auslöser-was-automatisch-angestoßen-wird)) |
| **Minimale Angriffsfläche und Defense in Depth** | Nur nötige Schnittstellen und Dienste anbieten; mehrere Schutzschichten, damit ein einzelner Fehler nicht ausreicht. | CRA Anhang I, Teil I, Nr. 2 Buchst. j und k; IEC 62443-4-1 SD-2 | Vorschläge für von außen erreichbare Schnittstellen und Vertrauensgrenzen ([13.1](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen)); eine neue Schnittstelle bricht Annahmen und wird bewertet ([8.5](#85-durchgespielt)) |
| **Privacy by Design und Datenminimierung** | Nur Daten verarbeiten, die für den Zweck nötig sind. | CRA Anhang I, Teil I, Nr. 2 Buchst. g; DSGVO Art. 25 | Vorschlag für Datenspeicher mit personenbezogenen Daten ([13.1](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen)) |
| **Monitoring im Produkt** | Das Produkt zeichnet sicherheitsrelevante interne Aktivitäten auf und überwacht sie. | CRA Anhang I, Teil I, Nr. 2 Buchst. l | Vorschlag „Protokollierung und Monitoring sicherheitsrelevanter Ereignisse“ ([13.1](#131-eigenschaften-beschreiben-statt-jede-anforderung-einzeln-zuordnen)) |
| **Schwachstellen-Monitoring** (Vulnerability Management) | Komponenten laufend auf neue Schwachstellen überwachen, Schwachstellen ohne Verzögerung beheben, Updates sicher und kostenlos verteilen. | CRA Anhang I, Teil II, Nr. 1 bis 8 | Dependency-Track mit EPSS ([12](#12-bündeln-der-werkzeugkasten)); jede neue CVE wird ein `ChangeEvent` ([14.4](#144-auslöser-was-automatisch-angestoßen-wird)); Betriebsphase ([18](#18-in-jeder-phase-mit-jedem-vorgehensmodell)) |
| **Coordinated Vulnerability Disclosure** | Ein fester, veröffentlichter Weg, auf dem Dritte Schwachstellen melden. | CRA Anhang I, Teil II, Nr. 5 und 6 | Meldeformular und security.txt als Eingang ([12](#12-bündeln-der-werkzeugkasten)); Fristen nach Art. 14 ([20.2](#202-eine-schwachstelle-wird-gemeldet)) |
| **Supply-Chain-Sicherheit** | Fremdkomponenten und die Herkunft jedes Builds kennen und absichern. | CRA Anhang I, Teil II, Nr. 1 (SBOM) | SBOM, VEX und SLSA als Nachweise ([7.10](#710-vorbilder-aus-dem-stand-der-technik)); eigene Werkzeuge fest auf Commit-SHA gepinnt ([23](#23-risiken-und-schutzregeln)) |

**Prinzipien, nach denen die Schicht selbst arbeitet**

| Begriff | Was er bedeutet | So setzt das Konzept es um | Wo |
|---|---|---|---|
| **Policy-as-Code** | Regeln sind maschinenlesbarer Code: versioniert, im Review geprüft, getestet und automatisch ausgewertet, statt als Text in Dokumenten zu stehen. | CEL für Anwendbarkeit und Annahmen (`applicability_cel`, `condition_cel`); OPA/Rego für Prüfungen von Pull Requests, IaC und Konfiguration (`policy_refs`) | [7.8](#78-beispiel-ein-baustein-im-katalog), [7.10](#710-vorbilder-aus-dem-stand-der-technik), [8.3](#83-bewertungsregeln) |
| **Compliance-as-Code** | Der ganze Anforderungskatalog ist Code in Git. Jede Änderung läuft über Pull Request, Review und Tag. | Katalog-Bausteine als YAML mit Herkunft, Produktfrage, Regel und erwarteten Nachweisen; unveränderliche Katalogstände (H2, H3); `compliance.yaml` je Projekt | [7.8](#78-beispiel-ein-baustein-im-katalog), [11.5](#115-projekt-konfiguration-complianceyaml) |
| **Evidence-as-Code** | Nachweise entstehen automatisch aus Pipelines, in Standardformaten und mit Herkunft. | SARIF, CycloneDX, VEX und SLSA werden `Evidence` mit Gültigkeit; der Status wird daraus berechnet (F4) | [7.5](#75-zustände), [12](#12-bündeln-der-werkzeugkasten) |
| **Continuous Compliance** (Continuous Monitoring) | Die Konformität wird laufend überwacht und bei jeder Änderung neu bewertet, nicht einmal vor dem Audit. | Auslöser erzeugen `ChangeEvent`s, die Engine bewertet sie, Nachweise laufen ab, die Produkt-Ampel ist immer aktuell | [8](#8-die-bewertungs-engine), [14.4](#144-auslöser-was-automatisch-angestoßen-wird), [15.3](#153-das-dashboard-als-einstieg) |
| **Shift Left** | Sicherheits- und CRA-Fragen so früh wie möglich klären: in Idee, Anforderung und Pull Request statt kurz vor dem Release. | CRA-Prüfung ab der Idee-Phase; Produktfragen beim Anlegen eines Epics; Hinweise als PR-Kommentar | [14.4](#144-auslöser-was-automatisch-angestoßen-wird), [18](#18-in-jeder-phase-mit-jedem-vorgehensmodell) |
| **DevSecOps** | Sicherheit ist fester Teil von Entwicklung und Lieferpipeline (CI/CD). | Die Schicht hängt sich als Pipeline-Task, Hook und Webhook ein; Scans, Nachweise und Release-Gate laufen in der Pipeline | [11](#11-verbinden-in-beide-richtungen), [12](#12-bündeln-der-werkzeugkasten) |
| **Human in the Loop** | Die Maschine schlägt vor, ein Mensch entscheidet verbindlich. | G5, G10, H6, H7; Kompetenz-Ampel | [8.6](#86-wer-entscheidet-was), [19.1](#191-geführtes-po-tailoring-mit-kompetenz-ampel) |
| **Least Privilege** | Jeder Zugriff nur mit den Rechten, die er wirklich braucht. | Die Schicht handelt nur mit den Rechten des jeweiligen Menschen (H8); der Assistent sieht nur, worauf der Fragende Zugriff hat; MCP zuerst nur lesend | [7.6](#76-regeln-des-modells), [14.3](#143-der-agentische-assistent), [16](#16-technik) |
| **Single Source of Truth** | Jede Information hat genau eine maßgebliche Quelle. | Die Quelle bleibt im Ursprungswerkzeug; die Schicht hält nur Verweise mit Version und Prüfsumme (G1). Der Graph ist die eine Quelle für die **Begründung**, nicht für die Inhalte. | [7.3](#73-herkunft-und-version) |
| **Traceability und Audit Trail** | Jede Vorgabe ist bis zur Quelle und bis zum Nachweis verfolgbar; jede Entscheidung ist protokolliert. | Der Graph selbst; Herkunft an jedem Knoten (H1); unveränderliches Audit-Protokoll (H2) | [7](#7-das-datenmodell), [15.5](#155-export) |

**Was das Konzept darüber hinaus leistet:** Policy-as-Code und Continuous Compliance prüfen üblicherweise Code, Konfiguration und ob Nachweise vorhanden sind. Im Konzept prüfen dieselben Regeln auch die **Annahmen** hinter Compliance-Entscheidungen. Erst dadurch kann die Schicht bei einer Änderung sagen, welche Entscheidung nicht mehr trägt, und belegen, was unberührt bleibt ([Was daran neu ist](#was-daran-neu-ist)).

---

# Teil C: Das Datenmodell

## 7. Das Datenmodell

Das Datenmodell ist der Kern des Konzepts. Es legt fest, welche Dinge die Schicht kennt, wie sie zusammenhängen und welche Regeln immer gelten. Knoten- und Kantentypen sind **fest vorgegeben**, damit der Graph von Anfang an nicht wuchert. Technische Namen, Statuswerte und Regel-Schlüssel sind englisch; Texte für Menschen liegen auf Deutsch und Englisch vor (`de` / `en`).

### 7.1 Überblick

Das Modell hat vier Bereiche:
- **Wissen** beschreibt, was gefordert ist, unabhängig vom Produkt.
- **Produkt** beschreibt, was für eine Produktversion gilt und warum.
- **Umsetzung und Nachweis** beschreibt, wie es umgesetzt und womit es belegt ist.
- **Änderung** beschreibt, was passiert ist, wie es bewertet wurde und wer was entschieden hat.

```mermaid
flowchart TB
    subgraph W["Wissen: was gefordert ist"]
        SRC["Source<br/>Quelle"]
        CL["Clause<br/>Textstelle"]
        REQ["Requirement<br/>Katalog-Anforderung"]
        CR["CatalogRelease<br/>Katalogstand"]
    end
    subgraph P["Produkt: was für uns gilt"]
        PV["ProductVersion<br/>Produktversion"]
        PR["ProductRequirement<br/>Produkt-Anforderung"]
        INT["Interpretation<br/>Auslegung"]
        AS["Assumption<br/>Annahme"]
        FA["Fact<br/>Fakt"]
        AE["ArchElement<br/>Architektur-Element"]
    end
    subgraph N["Umsetzung und Nachweis: womit es belegt ist"]
        WI["WorkItem<br/>Arbeitselement"]
        AR["Artifact<br/>Artefakt"]
        EV["Evidence<br/>Nachweis"]
    end
    subgraph C["Änderung: was passiert ist"]
        CE["ChangeEvent<br/>Änderung"]
        AM["Assessment<br/>Bewertung"]
        DE["Decision<br/>Entscheidung"]
    end

    CL -->|part_of| SRC
    REQ -->|derived_from| CL
    CR -->|contains| REQ
    PV -->|pins| CR
    PR -->|instantiates| REQ
    PR -->|scoped_to| PV
    PR -->|justified_by| INT
    INT -->|relies_on| AS
    AS -->|supported_by| FA
    PR -->|applies_to| AE
    PR -->|implemented_by| WI
    AE -->|built_from| AR
    PR -->|evidenced_by| EV
    EV -->|about| AR
    CE -->|touches| AR
    AM -->|triggered_by| CE
    AM -->|assesses| AS
    DE -->|confirms| AM
```

Das Diagramm zeigt die wichtigsten Kanten. Die vollständige Liste mit allen erlaubten Richtungen steht in [7.4](#74-kantentypen).

### 7.2 Knotentypen

**Wissen: was gefordert ist**

| Typ | Name | Bedeutung | Wichtige Attribute | Beispiel |
|---|---|---|---|---|
| `Source` | Quelle | Gesetz, Norm, Leitlinie, interne Richtlinie, Kundenvorgabe oder Entscheidungsdokument (E-Mail, Protokoll) | `kind`, `authority_tier`, `version`, `uri`, `sha256` | CRA 2024/2847; IEC 62443-4-1; SPDLC-Checkliste; E-Mail mit Kundenentscheidung |
| `Clause` | Textstelle | Konkreter Abschnitt einer Quelle im Wortlaut | `locator`, `excerpt`, `sha256` | CRA Anhang I, Teil II, Nr. 5 |
| `Requirement` | Katalog-Anforderung | Wiederverwendbare, produktunabhängige Anforderung | `id`, `version`, `status`, `text`, `po_question`, `applicability_cel`, `competence_gate`, `evidence_expectations`, `drift_signals`, `forms` | REQ-UPD-001 „Integritätsprüfung von Software-Updates“; „Fuzz testing“ |
| `CatalogRelease` | Katalogstand | Unveränderlicher, getaggter Stand des Katalogs | `tag`, `sha256`, `released_by` | `konzern-cra@1.2.0` |

**Produkt: was für uns gilt**

| Typ | Name | Bedeutung | Wichtige Attribute | Beispiel |
|---|---|---|---|---|
| `ProductVersion` | Produktversion | Das bewertete Produkt in einem Release | `product_id`, `version`, `support_end` | Sensor X v2.1 |
| `Fact` | Fakt | Beobachtete oder angegebene Eigenschaft des Produkts | `key`, `value`, `truth_level` | `remote_interfaces = []` |
| `Assumption` | Annahme | Aussage, auf der eine Entscheidung beruht | `statement`, `condition_cel` (optional), `kind` (`product` / `vex`), `state` | A1 „Keine Fernschnittstelle“ |
| `Interpretation` | Auslegung | Eigener Anspruch zu einer Produkteigenschaft, mit Begründung | `subject`, `value`, `rationale` | `security_level = SL-C 1`, „weil nur lokaler Zugriff“ |
| `ArchElement` | Architektur-Element | Komponente, Schnittstelle, Vertrauensgrenze, Datenspeicher oder Fremdkomponente | `kind`, `properties`, `truth_level`, `confidence`, `uri` | MQTT-Schnittstelle, `exposed = true` |
| `ProductRequirement` | Produkt-Anforderung | Eine Katalog-Anforderung für eine Produktversion | `applicability`, `status` (berechnet), `rationale` | Fuzz testing: `not_applicable`, weil SL-C 1 |

Für `Interpretation.subject` sind festgelegt: `cra_class`, `security_level`, `support_period`, `intended_purpose`, `standards` (gewählte Normen) und `conformity_procedure`. Die wichtigste davon, `security_level`, beschreibt [7.7](#77-die-sicherheitsstufe-als-steuergröße).

**Umsetzung und Nachweis: womit es belegt ist**

| Typ | Name | Bedeutung | Wichtige Attribute | Beispiel |
|---|---|---|---|---|
| `WorkItem` | Arbeitselement | Verweis auf Epic, Story, Task, Testfall, Pull Request oder Anforderung (z. B. Lasten- oder Pflichtenheft-Item) in einem Werkzeug. `kind` nennt die Anforderungsart, `form` die Formvorlage, aus der das Item erzeugt wurde ([11.6](#116-anforderungsarten-ein-baustein-viele-formen)) | `system`, `kind`, `form`, `uri`, `version` | PR #490; Epic „Cloud-Anbindung“; Story „Nur signierte Updates“ (`form = user_story@1.0`) |
| `Artifact` | Artefakt | Konkreter Bestandteil eines Builds oder Releases | `kind` (`repo`, `container`, `firmware`, `sbom`, `openapi`, `iac`), `uri`, `sha256` | Firmware-Image aus Build 1234 |
| `Evidence` | Nachweis | Ergebnis, das eine Produkt-Anforderung belegt | `kind` (`sarif`, `cyclonedx`, `vex`, `slsa`, `test_report`, `review`, `document`), `uri`, `sha256`, `valid_from`, `valid_until`, `renewal` | SAST-Bericht aus Build 1234 |

**Änderung: was passiert ist**

| Typ | Name | Bedeutung | Wichtige Attribute | Beispiel |
|---|---|---|---|---|
| `ChangeEvent` | Änderung | Eingegangenes Signal aus einem Werkzeug | `id`, `source`, `kind`, `triage_level`, `received_at` | PR #490 fügt einen MQTT-Client hinzu |
| `Assessment` | Bewertung | Bewertung eines Elements nach einer Änderung | `state`, `reason`, `proof`, `assessed_by` (`rule` / `ai` / `human`), `confidence` | A1 gebrochen, Beleg: Regel R-07 |
| `Decision` | Entscheidung | Verbindliche Festlegung durch einen Menschen | `by`, `role`, `rationale`, `baseline` | Security Champion legt SL-C 2 fest |

Das **Audit-Protokoll** ist kein Knoten, sondern ein unveränderliches Protokoll neben dem Graphen. Es hält jede Erfassung, Bewertung und Entscheidung fest: wer, was, wann, auf welchem Katalogstand, mit welcher Begründung und welchem Nachweis.

### 7.3 Herkunft und Version

Jeder Knoten und jede Kante trägt eine **Herkunft**. Sie ersetzt die Kopie des Inhalts:

| Attribut | Bedeutung | Beispiel |
|---|---|---|
| `origin.kind` | Art der Quelle | DOORS-Item, PDF, Norm, Epic, Commit, Scanner-Befund, E-Mail, Protokoll |
| `origin.system` | System | DOORS, codebeamer, SharePoint, Azure DevOps, Jira |
| `origin.locator` | Fundstelle | `REQ-1234`, PDF Seite 12, Norm-Klausel |
| `origin.version` | Version der Quelle | Baseline 7, Dokument v3.1 |
| `origin.sha256` | Prüfsumme des Inhalts bei Erfassung | `9f2c…` |
| `origin.excerpt` | Relevanter Ausschnitt im Wortlaut | die Textstelle |
| `captured_by` | Wer hat erfasst | `parser`, `rule`, `ai`, `human` |
| `confirmation` | Verbindlichkeit | `proposed` (Vorschlag) oder `confirmed` (bestätigt) |
| `confirmed_by`, `confirmed_at` | Wer hat wann bestätigt | Security Champion, 14.09.2026 |

Jeder Knoten ist außerdem **versioniert**: `version`, `valid_from`, `valid_to` und bei Nachfolgern die Kante `superseded_by`. So lässt sich jederzeit beantworten, wie der Stand bei Release 2.0 war.

Aus der Herkunft ergeben sich drei Fähigkeiten:
- **Traceability:** Jede Aussage lässt sich bis zur Quelle zurückverfolgen.
- **Änderungserkennung:** Ändert sich die Prüfsumme einer Quelle, ist sofort klar, was darauf beruht.
- **Vertrauen:** Jede Antwort, auch von der KI, nennt ihre Fundstelle.

### 7.4 Kantentypen

Kanten sind eigene Einträge mit Typ, Herkunft und Status. Andere als die hier genannten Typen und Richtungen sind nicht erlaubt.

| Kante | Von → Nach | Bedeutung | Anzahl |
|---|---|---|---|
| `part_of` | `Clause` → `Source` | Textstelle gehört zu einer Quelle | genau 1 |
| `derived_from` | `Requirement` → `Clause` | Anforderung stammt aus der Textstelle. Attribut `relation`: `derived_from` (bindend), `refined_by` (präzisiert), `relates_to` (Normabgleich, z. B. CRA ↔ IEC 62443) | mind. 1 |
| `contains` | `CatalogRelease` → `Requirement` | Katalogstand enthält die Anforderung in genau einer Version | |
| `pins` | `ProductVersion` → `CatalogRelease` | Produktversion hängt an einem festen Katalogstand | genau 1 je Regelwerk |
| `instantiates` | `ProductRequirement` → `Requirement` | Produkt-Anforderung erbt aus dem Katalog | genau 1 |
| `scoped_to` | `Fact`, `Assumption`, `Interpretation`, `ArchElement`, `ProductRequirement`, `WorkItem`, `Artifact`, `Evidence` → `ProductVersion` | Gehört zu dieser Produktversion; n:m, z. B. bei gemeinsamen Komponenten | mind. 1 |
| `justified_by` | `ProductRequirement` → `Interpretation` oder `Assumption` | Warum die Anforderung gilt oder nicht gilt | mind. 1 bei `not_applicable` |
| `relies_on` | `Interpretation` → `Assumption` | Worauf die Auslegung beruht | mind. 1 |
| `supported_by` | `Assumption` → `Fact` | Welche Fakten die Annahme stützen | |
| `applies_to` | `ProductRequirement` → `ArchElement` | Welche Elemente die Pflicht erfüllen müssen | 0 nur, wenn ausdrücklich „produktweit“ |
| `connects_to` | `ArchElement` → `ArchElement` | Datenfluss oder Schnittstelle; Attribute `protocol`, `crosses_trust_boundary` | |
| `implemented_by` | `ProductRequirement` → `WorkItem` | Umsetzung oder Ausprägung im Werkzeug: Pflichtenheft-Item, Epic, Story, Testfall oder PR ([11.6](#116-anforderungsarten-ein-baustein-viele-formen)) | |
| `built_from` | `ArchElement` → `Artifact` | Plan (dokumentiert) ↔ Realität (gebaut) | |
| `evidenced_by` | `ProductRequirement` → `Evidence` | Nachweis belegt die Anforderung | |
| `about` | `Evidence` → `Artifact` | Worüber der Nachweis etwas aussagt; bei SLSA/in-toto kryptografisch bestätigt (`attests = true`) | mind. 1 |
| `touches` | `ChangeEvent` → beliebiger Knoten | Einstiegspunkt der Änderung | mind. 1 |
| `triggered_by` | `Assessment` → `ChangeEvent` | Auslöser der Bewertung | genau 1 |
| `assesses` | `Assessment` → beliebiger Knoten | Bewertetes Element | genau 1 |
| `confirms` | `Decision` → `Assessment`, `Interpretation`, `ProductRequirement`, `Assumption` oder Kante | Mensch bestätigt oder legt fest | |
| `superseded_by` | Knoten → derselbe Knotentyp | Nachfolger-Version | |

Jede Kante hat einen **Verknüpfungsstatus** (`sync`, `suspect`, `broken`, siehe [7.5](#75-zustände)) und eine **Verbindlichkeit** (`proposed` oder `confirmed`). Von der KI vorgeschlagene Kanten bleiben `proposed`, bis ein Mensch sie bestätigt.

### 7.5 Zustände

**Annahme** (`Assumption.state`)

| Wert | Bedeutung |
|---|---|
| `valid` | Die Bedingung ist über den aktuellen Fakten wahr, oder ein Mensch hat die Annahme ohne Bedingung bestätigt |
| `broken` | Die Bedingung ist falsch: Ein Fakt widerlegt die Annahme |
| `unclear` | Ein nötiger Fakt fehlt, oder Fakten verschiedener Ebenen widersprechen sich |

**Anwendbarkeit** (`ProductRequirement.applicability`)

| Wert | Bedeutung |
|---|---|
| `applies` | Die Anforderung gilt für diese Produktversion |
| `not_applicable` | Gilt nicht; nur mit Begründung (`justified_by`) und bestätigender Entscheidung |
| `open` | Noch nicht entschieden, z. B. weil eine Produktfrage unbeantwortet ist |

**Umsetzungsstatus** (`ProductRequirement.status`): wird **berechnet, nie von Hand gesetzt**. Es gilt die erste zutreffende Zeile:

```
status(r, v) =
  not_applicable   wenn applicability(r) = not_applicable
  open             wenn applicability(r) = open
  evidenced        wenn es einen bestätigten Nachweis e gibt mit evidenced_by(r, e) und gültig(e, v)
  expired          wenn es Nachweise gibt, aber keiner gültig ist
  in_progress      wenn implemented_by(r) nicht leer ist
  missing          sonst

gültig(e, v)  ⇔  scoped_to(e, v)
              ∧  e.valid_from ≤ heute ≤ e.valid_until
              ∧  (  jedes Artefakt, über das e etwas aussagt (about), hat dieselbe Prüfsumme wie im Release v
                 ∨  e.renewal = manual und kein Nachtest ist gefordert  )
```

Ändert sich ein Artefakt, wird ein automatisch erzeugter Nachweis (`renewal = auto`) dazu also sofort `expired`, und der nächste Pipeline-Lauf erneuert ihn.

**Manuelle Nachweise** (`renewal = manual`), vor allem der Bericht eines Penetrationstests, lassen sich nicht bei jedem Build neu erzeugen. Ändert sich das geprüfte Artefakt, gilt deshalb:
- **Erst prüfen, nicht sofort verwerfen.** Die Kante `evidenced_by` wird `suspect`, und eine Bewertung wird geöffnet. Solange sie offen ist, wird die Produkt-Ampel nicht grün.
- **Nachtest gefordert:** wenn eine Schnittstelle nach außen hinzukommt, wenn sich Authentifizierung oder Zugriffskontrolle ändern oder wenn der Security Champion es festlegt. Der alte Bericht ist dann nicht mehr gültig (`expired`).
- **Kein Nachtest nötig:** Der Security Champion bestätigt mit Begründung (`Decision`), dass der Bericht auch für die neue Version gilt. Der Bericht wird ihr damit zugeordnet (`scoped_to`).
- **Höchstdauer:** Nach 12 Monaten läuft der Bericht in jedem Fall ab (`valid_until`).

Auslöser und Höchstdauer sind ein Vorschlag, keine Vorgabe des CRA. Das Security-Team legt sie verbindlich fest.

**Verknüpfungsstatus** (Attribut jeder Kante)

| Wert | Bedeutung |
|---|---|
| `sync` | Geprüft und passend zum aktuellen Stand |
| `suspect` | Ein Vorgänger hat sich geändert: Kurzprüfung nötig. Blockiert laufende Releases nicht. |
| `broken` | Eine Annahme, eine VEX-Aussage oder die Übereinstimmung von Plan und Code ist aktiv widerlegt |

**Bewertung** (`Assessment.state`)

| Wert | Bedeutung |
|---|---|
| `affected` | Betroffen: Das Element muss neu bewertet werden |
| `unaffected` | Unberührt: Das Element bleibt gültig, **nur mit Beleg** (`proof`), warum die Änderung es nicht berührt |
| `undecidable` | Nicht entscheidbar: Ein Beleg fehlt; ein Mensch entscheidet |

**Weitere Wertebereiche**

| Attribut | Werte | Bedeutung |
|---|---|---|
| `Fact.truth_level`, `ArchElement.truth_level` | `declared`, `documented`, `built` | Von Menschen angegeben (z. B. PO-Antwort), aus Dokumentation oder Architektur, aus Code, Konfiguration oder SBOM |
| `Source.authority_tier` | `binding_law`, `official_guidance`, `internal_policy`, `customer_requirement`, `best_practice` | Gesetz oder Norm; Leitlinie oder FAQ mit Stand-Datum; Konzernvorgabe; Kundenvorgabe; Empfehlung |
| `Requirement.competence_gate` | `green_po`, `yellow_ai_suggest`, `red_security_review` | Wer eine Produktfrage beantworten darf, siehe [Kapitel 19](#19-für-jede-rolle-auf-knopfdruck) |
| `ChangeEvent.triage_level` | `noise`, `local`, `semantic`, `broken_assumption` | Stufe 0 bis 3, siehe [8.4](#84-vier-stufen-triage) |
| `Requirement.status` | `draft`, `active`, `deprecated`, `superseded` | Lebenszyklus eines Katalog-Bausteins |
| `Interpretation.assurance` (nur bei `security_level`) | `ready`, `certified` | Stufe nur erfüllen oder auch zertifizieren lassen; entspricht „Security-ready“ und „Certified“ im codebeamer-Lastenheft ([7.7](#77-die-sicherheitsstufe-als-steuergröße)) |
| `Evidence.renewal` | `auto`, `manual` | Ein Werkzeug erneuert den Nachweis bei jedem Build; oder Menschen müssen ihn neu erbringen, z. B. beim Penetrationstest |

**Produkt-Ampel** (berechnet für jede Produktversion; die erste zutreffende Zeile gilt)

```
⚪ unbekannt   wenn kein Katalogstand gepinnt ist oder eine Pflicht-Auslegung (V6) fehlt
🔴 Lücke       wenn eine Annahme broken ist, eine Frist überschritten ist
               oder eine geltende Anforderung einer bereits ausgelieferten Version missing oder expired ist
🟢 belegt      wenn alle geltenden Produkt-Anforderungen evidenced sind, keine Bewertung offen ist
               und Konformitätsbewertung und EU-Konformitätserklärung von den Verantwortlichen bestätigt sind
🟡 in Arbeit   sonst
```

### 7.6 Regeln des Modells

Die Regeln machen die Idee überprüfbar. **Harte Regeln** erzwingt die Schicht beim Speichern. **Vollständigkeitsregeln** blockieren nichts; Verstöße erscheinen als Lücke im Dashboard.

**Harte Regeln**

| # | Regel |
|---|---|
| H1 | **Herkunft:** Jeder Knoten und jede Kante trägt eine Herkunft. Ohne Herkunft wird nichts gespeichert, auch kein KI-Vorschlag. |
| H2 | **Unveränderlichkeit:** Knoten werden nicht überschrieben; eine Änderung erzeugt eine neue Version (`superseded_by`). Katalogstände und Audit-Protokoll sind unveränderlich. |
| H3 | **Fester Stand:** Jede Produktversion hängt je Regelwerk an genau einem Katalogstand. Ein neuer Katalogstand wirkt erst nach ausdrücklicher Übernahme. |
| H4 | **N/A nur begründet:** `not_applicable` braucht mindestens eine `justified_by`-Kante und eine bestätigende `Decision`. |
| H5 | **Unberührt nur mit Beleg:** `unaffected` braucht einen `proof` nach den Bewertungsregeln in [8.3](#83-bewertungsregeln). |
| H6 | **Vorschlag ist nicht Verbindlichkeit:** Was die KI erfasst (`captured_by = ai`), bleibt `proposed`, bis ein Mensch es bestätigt. Regeln setzen Pflichten und Gates nur auf Grundlage bestätigter Kanten durch. |
| H7 | **Menschliche Entscheidungen:** CRA-Klasse, Sicherheitsstufe, Support-Zeitraum, Risikoakzeptanz, Ausnahmen, Freigaben, Konformitätserklärung, Meldungen an Behörden und die Veröffentlichung von Advisories entstehen nur durch eine `Decision` eines Menschen mit der passenden Rolle. |
| H8 | **Rechte:** Die Schicht liest und handelt nur mit den Rechten des Menschen, für den sie gerade arbeitet. |

**Vollständigkeitsregeln**

| # | Regel |
|---|---|
| V1 | Jede Katalog-Anforderung stammt aus mindestens einer Textstelle (`derived_from`). |
| V2 | Jede Auslegung beruht auf mindestens einer Annahme. Jede Annahme ist durch Fakten gestützt oder als `unclear` markiert. |
| V3 | Jede geltende Produkt-Anforderung hat mindestens einen Nachweis, der für genau diese Produktversion gültig ist. |
| V4 | Jede geltende Produkt-Anforderung ist Architektur-Elementen zugeordnet oder ausdrücklich als produktweit markiert. |
| V5 | Jedes dokumentierte Architektur-Element hat ein gebautes Gegenstück (`built_from`) und umgekehrt. Sonst liegt Drift vor. |
| V6 | Die Pflicht-Auslegungen liegen vor: CRA-Klasse, Sicherheitsstufe, Support-Zeitraum, gewählte Normen, Konformitätsverfahren. |

Ein Element heißt **vollständig verknüpft**, wenn es V1 bis V4 erfüllt, soweit sie auf seinen Typ zutreffen. Nur für vollständig verknüpfte Elemente kann die Engine belegen, dass eine Änderung sie nicht erreicht.

### 7.7 Die Sicherheitsstufe als Steuergröße

Von allen Auslegungen hat die Sicherheitsstufe die größte Wirkung. Sie legt fest, **welcher Anforderungssatz** für eine Produktversion gilt, welche Prüfungen Pflicht sind und was vor der Freigabe belegt sein muss. Im Haus ist das gelebte Praxis: Sieben Punkte der SPDLC-Checkliste hängen an der Stufe, und im codebeamer-Lastenheft steuert die Auswahl „Security-ready“ oder „Certified according to IEC 62443-4-2 Level 1–4“, welche Security-Items gelten ([D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)). Wer die Stufe festgelegt hat, warum, und ob sie nach einer Änderung noch stimmt, steht heute aber nirgends ([Kapitel 2](#2-was-die-heutige-checkliste-nicht-abdeckt)). Das Konzept macht sie deshalb zur zentralen, begründeten Steuergröße.

**Was die Stufen bedeuten**

Die Stufen stammen aus IEC 62443. Sie beschreiben, gegen welchen Angreifer ein Produkt schützt:

| Stufe | Schützt gegen | Zur Veranschaulichung |
|---|---|---|
| **SL-C 1** | Versehen und Zufall | Fehlbedienung, versehentlich falsche Konfiguration |
| **SL-C 2** | Absicht mit einfachen Mitteln, wenig Ressourcen und allgemeinem Wissen | Gelegenheitsangreifer mit frei verfügbaren Werkzeugen |
| **SL-C 3** | Absicht mit ausgefeilten Mitteln, mittleren Ressourcen und Fachwissen über Industrieanlagen | Gezielter Angriff einer organisierten Gruppe |
| **SL-C 4** | Wie SL-C 3, aber mit erheblichen Ressourcen und hoher Motivation | Staatlich unterstützter Angreifer |

IEC 62443 unterscheidet drei Sichten auf die Stufe:

- **SL-T** (Target): die Zielstufe einer Zone in der Anlage. Sie legt der Betreiber oder Integrator fest; beim Hersteller kommt sie meist über das Kundenlastenheft an.
- **SL-C** (Capability): was das Produkt technisch leisten kann. Sie legt der Hersteller fest; im Modell ist das die Auslegung `security_level`.
- **SL-A** (Achieved): was im Betrieb tatsächlich erreicht wird. Sie liegt beim Betreiber und ist nicht Teil der Schicht.

Ein Produkt passt in eine Zone, wenn seine SL-C mindestens die SL-T erreicht. Genau genommen vergibt die Norm je Grundanforderung (FR 1 bis 7) eine eigene Stufe. Das Modell führt zunächst eine Zahl und kann sie später zu einem Vektor erweitern.

**Wie der CRA dazu steht**

Der CRA kennt keine Stufen. Er verlangt ein „angemessenes Cybersicherheitsniveau auf der Grundlage der Risiken“ (Anhang I, Teil I, Nr. 1). Nach Art. 13 Abs. 3 muss die Risikobewertung angeben, ob und wie die Anforderungen aus Anhang I, Teil I, Nr. 2 anwendbar sind und wie sie umgesetzt werden. Nach Art. 13 Abs. 4 gehört sie in die technische Dokumentation. Die Sicherheitsstufe macht „angemessen“ messbar: **Risikobewertung → Sicherheitsstufe → Anforderungssatz**. Die begründete Stufe mit ihren Annahmen ist damit ein Kernstück der Risikobewertung, die der CRA fordert. Ob harmonisierte Normen zum CRA diese Stufen übernehmen, ist offen. Das Konzept nutzt sie, weil Checkliste und Lastenheft schon damit arbeiten.

Davon getrennt ist die **CRA-Klasse** (Anhang III und IV). Sie bestimmt das Konformitätsbewertungsverfahren (Art. 32), nicht den technischen Anforderungssatz. Beide sind eigene Pflicht-Auslegungen mit eigener Begründung (V6).

**Wie die Stufe entsteht**

1. **Fakten sammeln.** Aus den Produktfragen an den PO ([19.1](#191-geführtes-po-tailoring-mit-kompetenz-ampel)) und aus der Analyse von Code und Architektur ([Kapitel 13](#13-architektur-und-cra-verbinden)), z. B. welche Schnittstellen es gibt und ob das Produkt aus dem Internet erreichbar ist.
2. **Vorschlag berechnen.** Feste Vorschlagsregeln (Policy-as-Code, Tabelle unten) ergeben eine **Mindeststufe**; die höchste zutreffende Regel gewinnt. Fehlt ein Fakt, den eine Regel braucht, gibt es keinen Vorschlag. Die Produkt-Ampel bleibt dann ⚪, bis die Frage beantwortet ist (V6).
3. **Entscheiden.** Der Security Champion legt die Stufe per `Decision` fest (H7). Der natürliche Ort dafür ist der Security Workshop aus dem Pflichtenheft (12.2.2, [D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)). Eine höhere Stufe als vorgeschlagen ist jederzeit möglich. Eine niedrigere braucht eine Begründung und die Zustimmung des Security-Teams (Kompetenz-Ampel rot).
4. **Annahmen festhalten.** Was die Stufe trägt, wird automatisch zur Annahme der Auslegung (`relies_on`): die Bedingung der Regel, die gegriffen hat, und die Verneinung der Regeln für höhere Stufen. Für SL-C 1 ist das A1 „keine Fernschnittstelle“ aus [7.9](#79-beispiel-ein-produktstand). Bricht eine dieser Annahmen, ist die Stufe betroffen ([8.5](#85-durchgespielt)).

Die Auslegung hält außerdem fest, ob das Produkt die Stufe nur erfüllen oder auch zertifizieren lassen soll (`assurance` = `ready` oder `certified`). Das entspricht der Auswahl „Security-ready“ oder „Certified“ im Lastenheft.

**Vorschlagsregeln** (Entwurf; das Security-Team legt sie fest)

| Regel | Bedingung (CEL) | Vorschlag |
|---|---|---|
| SL-R1 | `size(fact.remote_interfaces) == 0` | SL-C 1 |
| SL-R2 | `size(fact.remote_interfaces) > 0` (z. B. Ethernet, MQTT, OPC UA, Funk) | SL-C 2 |
| SL-R3 | `fact.internet_reachable \|\| fact.cloud_connected` | SL-C 2 und Hinweis an den Security Champion, SL-C 3 zu prüfen |
| SL-R4 | `has(fact.customer_required_sl)` | Die vom Kunden geforderte Stufe (SL-T aus dem Lastenheft) |
| SL-R5 | `has(fact.certification_target)` | Die Stufe des Zertifizierungsziels |

**Was die Stufe steuert**

Jede Katalog-Anforderung, die an der Stufe hängt, trägt das in ihrer Anwendbarkeitsregel, z. B. `applicability_cel: "interp.security_level >= 2"`. Gespeichert wird die Stufe als Zahl von 1 bis 4, angezeigt als „SL-C n“. Weitere Bedingungen werden mit UND verknüpft, etwa „und Plattformen“ aus der Checkliste oder Merkmale aus dem Lastenheft (`AND_Logic`, [D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)).

Die **Profile Resolution** rechnet aus Katalogstand, Fakten und Stufe den **Anforderungssatz** der Produktversion aus. Das entspricht den Profilen in OSCAL, mit denen z. B. NIST die Baselines „low“, „moderate“ und „high“ aus einem Katalog auswählt, und der Stufen-Auswahl im codebeamer-Lastenheft. Die Sätze bauen aufeinander auf: Jede höhere Stufe enthält alles aus der niedrigeren.

| Stufe | Checkliste (SPDLC) | codebeamer-Pflichtenheft (Security-ready) |
|---|---|---|
| **SL-C 1** | Die 37 Originalpunkte mit „MUST“, z. B. SBOM generation and upload, Sign the code, Set up secret detection, Static code analysis, Software composition analysis; dazu die 25 ergänzten Punkte | 77 Items. Im Haus strenger als die Norm: Secure software update (12.11.12.1), Secure boot (12.11.14) und Product supplier roots of trust (12.18.3) verlangt IEC 62443-4-2 erst ab SL-C 2, das Lastenheft schon ab SL-C 1 |
| **SL-C 2** | + Threat modelling, Threat mitigation testing, Fuzz testing, Known vulnerability scanning, DAST; + Abuse case testing (zusätzlich „und Plattformen“) | + 16 Items, zusammen 93, z. B. persönliche Benutzerkonten (12.5.4), schwache Passwörter abweisen (12.4.7.4), physischer Manipulationsschutz (12.18.2), PKI-Zertifikate (12.8.4), Sitzungsintegrität (12.6.2), PROFINET Security Class 1 (12.20.1.1), Komponenteninventar (12.13.7) |
| **SL-C 3** | + Penetration test | + 4 Items, zusammen 97: Mehr-Faktor-Authentisierung an allen Schnittstellen (12.4.6), gleichzeitige Sitzungen begrenzen (12.6.1), Kryptografie mit konstanter Laufzeit (12.8.3), Rückmeldung bei der Anmeldung mit konstanter Laufzeit (12.4.4.1) |
| **SL-C 4** | Keine weiteren Punkte; ob der Penetrationstest auch hier gilt, ist zu klären ([17.2](#172-die-ergänzten-punkte)) | Keine weiteren Items; zusammen 96, siehe Befund |

**Befund aus dem Export:** Item 12.17.1 „User documentation requirements for CRA“ (Status Approved) ist nur mit „Security-ready“ Level 1 bis 3 verknüpft, nicht mit Level 4 und mit keiner „Certified“-Stufe. Deshalb hat Level 4 ein Item weniger als Level 3, und „Certified“ hat 76, 92, 96 und 96 Items. Wahrscheinlich fehlt dort eine Verknüpfung; das ist zu klären. Solche Widersprüche findet die Schicht mit einer einfachen Regel: Der Satz einer höheren Stufe muss den der niedrigeren vollständig enthalten.

**Anbinden, ausrollen, freigeben**

Steht die Stufe fest, wird der Anforderungssatz an das Projekt angebunden, in die Werkzeuge ausgerollt und vor der Auslieferung geprüft:

1. **Anbinden.** Die Profile Resolution erzeugt die `ProductRequirement`s der Produktversion. Alles, was wegen der Stufe gilt oder nicht gilt, ist per `justified_by` mit der Auslegung `security_level` verbunden.
2. **Vorschau.** Vor dem Ausrollen zeigt die Schicht das Netto-Delta: neue Pflichten, entfallende Pflichten, fehlende Nachweise und geschätzten Aufwand ([19.2](#192-finanzsicht)). Der PO bestätigt.
3. **Ausrollen.** Per Verweis, nicht als Kopie (G1): die Items im Projekt-Pflichtenheft in codebeamer, Aufgaben mit Akzeptanzkriterien und erwartetem Nachweis in Azure DevOps oder Jira und die nötigen Pipeline-Prüfungen, z. B. DAST und Fuzzing ab SL-C 2 ([11.5](#115-projekt-konfiguration-complianceyaml)).
4. **Freigeben.** Das Release-Gate prüft genau den Satz der entschiedenen Stufe. Fehlt ein Nachweis, bleibt die Produkt-Ampel gelb oder rot ([7.5](#75-zustände)), und die Version darf nicht als belegt ausgeliefert werden. Das Gate startet als Hinweis (`advisory`) und wird je Projekt auf `blocking` umgestellt (G7).

```mermaid
flowchart LR
    F["Fakten<br/>PO-Antworten,<br/>Code, Architektur"]
    R["Vorschlagsregeln<br/>SL-R1 bis SL-R5"]
    M["Mindeststufe<br/>als Vorschlag"]
    D["Entscheidung<br/>Security Champion (H7)"]
    S["Anforderungssatz<br/>Profile Resolution"]
    A["Ausrollen<br/>codebeamer, ADO/Jira,<br/>Pipeline"]
    G["Release-Gate<br/>Satz belegt?"]

    F --> R --> M --> D --> S --> A --> G
```

**Wenn sich die Stufe ändert**

| Fall | Was passiert |
|---|---|
| **Die Stufe steigt** | Meist bricht eine Annahme, z. B. durch eine neue Fernschnittstelle (Triage-Stufe 3, [8.4](#84-vier-stufen-triage)). Nach der neuen Entscheidung werden die zusätzlichen Anforderungen `applies` und, solange kein Nachweis vorliegt, `missing`. Items, Aufgaben und Pipeline-Prüfungen entstehen nach Bestätigung ([8.5](#85-durchgespielt)). |
| **Die Stufe sinkt** | Nur per `Decision` mit Begründung. Anforderungen werden nicht gelöscht, sondern `not_applicable` mit Begründung (H4); ihre bisherigen Nachweise bleiben im Audit-Protokoll. |
| **Ausgelieferte Versionen** | Behalten ihre Stufe und ihren Satz (`scoped_to`). Zeigt die Änderung, dass die Stufe schon für sie falsch war, ist das eine Lücke (🔴) und geht an das Security-Team. |

Die Vorschlagsregeln, die Regel „niedriger als vorgeschlagen nur mit dem Security-Team“ und die Behandlung von SL-C 4 sind Vorschläge dieses Konzepts. Das Security-Team muss sie bestätigen.

### 7.8 Beispiel: Ein Baustein im Katalog

Katalog-Bausteine liegen als YAML in Git (**Compliance-as-Code**). Prüfungen im Pull Request, Review und ein Tag mit SHA-256 erzeugen daraus einen Katalogstand. Die Anwendbarkeit (`applicability_cel`) und die technischen Prüfungen (`policy_refs`) sind **Policy-as-Code**.

```yaml
id: "REQ-UPD-001"
version: "1.0.0"
status: "active"                          # draft | active | deprecated | superseded
category: "Updates & Integrity"
tags: ["firmware", "software", "rdps", "lifecycle"]

text:
  de:
    title: "Integritätsprüfung von Software-Updates"
    summary: "Ausgelieferte Updates müssen gegen Manipulation geschützt sein (z. B. Signatur)."
  en:
    title: "Integrity verification of software updates"
    summary: "Delivered updates must be protected against tampering (e.g., signing)."

# 1. Herkunft: erzeugt derived_from-Kanten zu Textstellen (n:m, erweiterbar um DORA, NIS2, AI Act, BSI TR-03183)
source_refs:
  - source_id: "EU-CRA-2024-2847"
    locator: "Annex I (exakter Abschnitt zu Sicherheitsupdates)"
    doc_version: "Amtsblatt-Fassung 2024"
    url: "https://eur-lex.europa.eu/..."  # Platzhalter für exakten Direktlink
    sha256: "<hash-der-referenzierten-fassung>"
    relation: "derived_from"              # derived_from | refined_by | relates_to
    authority_tier: "binding_law"

# 2. Geführtes Tailoring (deterministisch via CEL)
tailoring:
  po_question_de: "Können Kunden oder Systeme nach Auslieferung Software-Updates einspielen?"
  applicability_cel: "fact.has_update_mechanism == true"
  competence_gate: "green_po"             # green_po | yellow_ai_suggest | red_security_review
  rationale_if_na_de: "Produkt erhält nach Auslieferung keine Software-Updates."

# 3. Erwartete Nachweise und Policies
verification:
  policy_refs: ["opa://cra/updates/signed_release_required"]
  evidence_expectations:
    - "cyclonedx_sbom"
    - "slsa_provenance"
    - "pipeline_signature_config"
    - "negative_test_report"

# 4. Signale für die Bewertung von unten
drift_signals:
  code_patterns: ["ota", "updater", "firmware_flash", "self_update"]
  epic_intents: ["automatisches Update", "Fern-Update", "Patch-Verteilung"]

# 5. Geprüfte Texte für einzelne Anforderungsarten (optional, 11.6)
#    Fehlt eine Art, erzeugt die Formvorlage einen Entwurf.
forms:
  epic_de: "Sichere Updates"
  spec_item_de: "Das Gerät muss jedes Software-Update vor dem Einspielen auf eine gültige Signatur prüfen und Updates ohne gültige Signatur ablehnen."
  user_story_de: "Als Betreiber möchte ich, dass das Gerät nur signierte Updates einspielt, damit niemand manipulierte Firmware aufspielen kann."
```

**So entsteht aus einer PO-Antwort eine Annahme:** Antwortet der Product Owner auf `po_question_de` mit „Nein“, entsteht ein Fakt `has_update_mechanism = false` (`truth_level = declared`) und automatisch eine Annahme. Ihr Text ist `rationale_if_na_de`, ihre Bedingung die Verneinung von `applicability_cel`. Die Produkt-Anforderung wird `not_applicable` und per `justified_by` mit dieser Annahme verbunden. Findet die Engine später `self_update` im Code, wird der gebaute Fakt `true`, die Annahme bricht, und die Anforderung ist betroffen.

### 7.9 Beispiel: Ein Produktstand

Derselbe Mechanismus für Auslegungen. Dieses Beispiel wird in [8.5](#85-durchgespielt) weitergeführt.

```yaml
product_version: "sensor-x@2.1"
pins: { cra: "konzern-cra@1.2.0" }

facts:
  - key: "remote_interfaces"
    value: []
    truth_level: "declared"             # PO-Antwort vom 14.09.2026
  - key: "remote_interfaces"
    value: []
    truth_level: "built"                # Code-Analyse, Build 1234

assumptions:
  - id: "A1"
    statement_de: "Das Produkt hat keine Fernschnittstelle."
    condition_cel: "size(fact.remote_interfaces) == 0"
    supported_by: ["remote_interfaces"]

interpretations:
  - subject: "security_level"
    value: 1                            # SL-C 1, als Zahl gespeichert (7.7)
    assurance: "ready"                  # Security-ready, ohne Zertifizierung
    rationale_de: "Nur lokaler Zugriff über IO-Link."
    relies_on: ["A1"]
    decision: "DEC-0042"                # Security Champion, 14.09.2026

requirements:
  - ref: "REQ-FUZZ-001@1.0.0"           # Fuzz testing, gilt ab SL-C 2
    applicability: "not_applicable"
    justified_by: ["interpretation:security_level"]
  - ref: "REQ-SIGN-001@1.0.0"           # Code-Signierung, immer Pflicht
    applicability: "applies"
    applies_to: ["arch:firmware-update"]
```

### 7.10 Vorbilder aus dem Stand der Technik

Kein einzelner Standard deckt alles ab. Das Modell übernimmt aus fünf Denkmodellen jeweils das, worin es am stärksten ist:

| # | Vorbild | Stärke | Was das Modell übernimmt | Wo im Modell | Bewusste Grenze | Später |
|---|---|---|---|---|---|---|
| 1 | **OSCAL** (NIST: `Catalog`, `Profile`, `Mapping`, `CDef`, `SSP`, `AP/AR`, `POA&M`) | Vererbung ohne Kopie, UUIDs, Semantic Versioning, `revisions`, SHA-256-Pinning, *Profile Resolution* | Trennung Katalog → Zuordnung → Profil, feste Stände, Profile Resolution; innen ein schlankes eigenes Schema | `Requirement`, `CatalogRelease`, `pins`, `instantiates`, `ProductRequirement` | Dokument- und US-Audit-zentriert; passiv, ohne Workflows und Suspect Links | Import und Export (`SSP`, `AR`, `POA&M`) |
| 2 | **ALM & Systems Engineering** (OSLC, ReqIF, MBSE/SysML) | Beidseitige Traceability über Werkzeuggrenzen ohne Kopie, Suspect Links, Lastenheft-Austausch | Verweise über externe URIs, beidseitige Kanten, Suspect-Status; die OSLC-Idee über schlankes REST und CloudEvents | `uri`-Attribute, Verknüpfungsstatus | Schwerfällig, kennt keine SBOMs und CVEs, nicht PO-freundlich | Import von ReqIF (z. B. DOORS) und MBSE/SysML |
| 3 | **Policy-as-Code** (CEL, OPA/Rego) | Deterministische, reproduzierbare Prüfung | CEL für Anwendbarkeit und Annahmen; OPA/Rego für PR-, IaC- und API-Prüfungen | `applicability_cel`, `condition_cel`, `policy_refs` | Ungeeignet für juristische Auslegung, Begründungen und Dokumentqualität | Regelbibliothek für CRA, DORA, NIS2, AI Act |
| 4 | **Graph / Ontologie & GraphRAG** | n:m-Zuordnungen über Regelwerke, Abfragen der Auswirkung, Vorfilter für die KI | Feste Knoten- und Kantentypen; typisierte Kanten in PostgreSQL; erst Graph, dann KI | das ganze Modell | Ohne festes Schema droht Wildwuchs; kennt allein keine Release-Stände | Eigene Graph-Datenbank (z. B. Neo4j) bei sehr großen Graphen |
| 5 | **Supply Chain & Provenance** (CycloneDX, SPDX, VEX, SARIF, in-toto/SLSA) | Standard für SBOM, Ausnutzbarkeit (VEX), Scan-Befunde (SARIF) und Build-Herkunft | Einlesen und Verknüpfen von CycloneDX, VEX und SARIF; VEX-Aussagen als Annahmen; SLSA als Nachweistyp | `Artifact`, `Evidence`, `Assumption` mit `kind = vex`, `about` | Deckt nur die Code- und Build-Ebene ab | Volle SLSA/in-toto-Prüfung, SPDX |

Die OSCAL-Bausteine entsprechen damit diesen Teilen des Modells: `Catalog` → Katalog-Anforderungen und Katalogstand; `Profile` und Profile Resolution → Produkt-Anforderungen mit Anwendbarkeit; `Mapping` → `derived_from` mit `relation = relates_to`; `CDef` → Architektur-Elemente mit Vorschlagskatalog ([Kapitel 13](#13-architektur-und-cra-verbinden)); `SSP` → Produkt-Anforderungen mit Status und Begründung; `AP/AR` → Nachweise und Bewertungen; `POA&M` → offene Punkte mit Verantwortlichen und Terminen.

---

## 8. Die Bewertungs-Engine

Die Engine beantwortet bei jeder Änderung: **Was muss neu bewertet werden, was bleibt gültig, und woran machen wir das fest?**

### 8.1 Zwei Richtungen

**Von oben: Eine Vorgabe ändert sich** (z. B. Konzernkatalog `v1.2` → `v1.3`)
1. Das Fach- oder Security-Team ändert den Katalog per Pull Request in Git. Schema-Prüfung und Review laufen, ein neuer Katalogstand mit SHA-256 entsteht.
2. Die **Profile Resolution** berechnet für jedes Produkt das **Netto-Delta**: altes aufgelöstes Profil gegen neues aufgelöstes Profil. Nicht betroffene Produkte bleiben still.
3. Betroffene Produkte erhalten eine **Vorschau**. Das laufende Release bleibt auf `v1.2` gepinnt.
4. Bei Übernahme (eine `Decision`) werden die betroffenen Folgeelemente `suspect`. Der PO bestätigt in Klartext-Fragen, und der neue Stand wird im Audit-Protokoll festgehalten.

**Von unten: Das Produkt ändert sich** (Pull Request, Epic, Architektur, SBOM, neue Schwachstelle, eingehende Meldung)
Dafür gilt der folgende Ablauf.

### 8.2 Ablauf

1. **Annehmen.** Ein Adapter übersetzt das Signal in ein `ChangeEvent` (CloudEvent). Eindeutige `id` und `contract_version` verhindern doppelte Bearbeitung.
2. **Vorfiltern, ohne KI.** Pfad-Muster, Abhängigkeits- und SBOM-Vergleich, OpenAPI- und IaC-Vergleich sowie OPA- und CEL-Regeln bestimmen die Triage-Stufe ([8.4](#84-vier-stufen-triage)). Stufe 0 wird verworfen.
3. **Fakten aktualisieren.** Strukturierte Signale werden zu neuen Fakt-Versionen, z. B. `remote_interfaces = ["mqtt"]` mit `truth_level = built`.
4. **Einstiegspunkte bestimmen.** Die Änderung wird mit `touches` an die Knoten gehängt, die sie direkt berührt: Code an Artefakt und Architektur-Element, ein Epic an ein Arbeitselement, ein Scan an einen Nachweis, ein Dokument an Quelle und Textstelle.
5. **Regeln auswerten.** Alle Annahmen-Bedingungen und Anwendbarkeitsregeln, die einen geänderten Fakt lesen, werden neu ausgewertet; OPA-Policies prüfen den Code.
6. **Kette ablaufen.** Die Engine folgt den Kanten in beide Richtungen und bewertet jedes erreichte Element nach [8.3](#83-bewertungsregeln).
7. **KI hinzuziehen**, nur ab Stufe 2 und nur innerhalb der gefundenen Elemente. Sie erklärt das Ergebnis und meldet Kandidaten, die keine Regel abdeckt, etwa fehlende Verknüpfungen.
8. **Zurückspielen.** Ergebnisse landen als Kommentar, Aufgabe oder Gate im Werkzeug der jeweiligen Rolle, zuerst als Hinweis (`advisory`), auf Wunsch blockierend (`blocking`). Nicht entscheidbare Fälle gehen an den zuständigen Menschen.
9. **Protokollieren.** Jede Bewertung und Entscheidung kommt ins Audit-Protokoll.

### 8.3 Bewertungsregeln

Bewertet werden alle Elemente, die von einem Einstiegspunkt oder einer gebrochenen Annahme aus erreichbar sind, sowie alle Produkt-Anforderungen, deren Anwendbarkeitsregel einen geänderten Fakt liest. Für jedes dieser Elemente gilt die **erste zutreffende Zeile**:

| # | Bedingung | Bewertung | Verknüpfungsstatus |
|---|---|---|---|
| 1 | Das Element stützt sich direkt oder über andere Glieder auf eine gebrochene Annahme | betroffen | `broken` |
| 2 | Seine Anwendbarkeitsregel ergibt mit den neuen Fakten ein anderes Ergebnis | betroffen | `broken` |
| 3 | Anwendbarkeit und Begründung ergeben mit den neuen Fakten dasselbe Ergebnis, und kein zugeordnetes Architektur-Element ist berührt | unberührt; Beleg: die Regelauswertung | `sync` |
| 4 | Es liegt auf einem Pfad vom Einstiegspunkt | betroffen | `suspect` |
| 5 | Sonst, z. B. weil ein Fakt fehlt oder die KI einen Kandidaten ohne Regel meldet | nicht entscheidbar | `suspect` |

**Elemente, die nicht erreicht werden,** gelten als unberührt, wenn sie vollständig verknüpft sind ([7.6](#76-regeln-des-modells)). Der Beleg lautet dann: vollständige Kette, kein Pfad zur Änderung. Ist ein Element nicht vollständig verknüpft, kann die Engine das nicht belegen. Solche Elemente stehen gesammelt im Änderungsbericht als „nicht beurteilbar, weil unvollständig verknüpft“, ohne einzeln eskaliert zu werden. So bleibt es ruhig, ohne dass etwas als unberührt gilt, was die Engine nicht belegen kann.

Ob die Nachweise eines Elements noch gültig sind, regelt getrennt davon der Umsetzungsstatus ([7.5](#75-zustände)).

### 8.4 Vier-Stufen-Triage

| Stufe | Typisches Beispiel | Reaktion der Schicht | Wer entscheidet |
|---|---|---|---|
| **0 · Rauschen** (`noise`) | Tippfehler, Formatierung, Kommentar | Sofort verworfen: kein Ticket, kein KI-Aufruf | Automatisch |
| **1 · Lokal** (`local`) | Patch-Update, kleiner Fix innerhalb bestehender Annahmen | Betroffene Nachweis- und Test-Verknüpfungen `suspect`, kurzer Hinweis im PR | Entwicklung, CI |
| **2 · Fachliche Änderung** (`semantic`) | Neue Nuance einer Vorgabe (`v1.2` → `v1.3`), neues Verhalten in einem Epic | KI-Erklärung und Auswirkungs-Vorschlag mit Vorschau | PO, Kompetenz-Ampel **gelb** |
| **3 · Annahmen- oder Grenzbruch** (`broken_assumption`) | Neuer Fernzugang widerlegt eine PO-Antwort, neue Vertrauensgrenze, gebrochene VEX-Begründung | `broken`, Drift-Markierung, Warnung vor dem Audit-Export | PO **und** Security, Kompetenz-Ampel **rot** |

### 8.5 Durchgespielt

**Vorher** (Produktstand aus [7.9](#79-beispiel-ein-produktstand)):
```
Fakt remote_interfaces = []                (declared und built)
  └─ stützt Annahme A1 „keine Fernschnittstelle“        valid
       └─ trägt Auslegung security_level = SL-C 1       bestätigt (DEC-0042)
            └─ begründet not_applicable: Fuzzing, DAST, Threat Modelling, Abuse Case Testing
```

**Änderung:** PR #490 fügt einen MQTT-Client für eine Cloud-Anbindung hinzu. Der Vorfilter erkennt eine neue Fernverbindung (Stufe 3). Der gebaute Fakt wird `remote_interfaces = ["mqtt"]`.

**Ergebnis:**

| Element | Bewertung | Regel und Beleg | Bewertet durch |
|---|---|---|---|
| Annahme A1 | gebrochen | `size(fact.remote_interfaces) == 0` ist falsch | Regel |
| Fakt `remote_interfaces`: angegeben `[]`, gebaut `["mqtt"]` | Drift | Plan und Code widersprechen sich (V5) | Regel |
| Auslegung SL-C 1 | betroffen (Zeile 1) | beruht auf A1; Neubewertung nur durch einen Menschen (H7) | Regel → Security Champion |
| Fuzzing, DAST, Threat Modelling, Abuse Case Testing | betroffen (Zeile 1) | „gilt nicht“ war mit SL-C 1 begründet | Regel |
| Code-Signierung, Secret-Erkennung | unberührt (Zeile 3) | Anwendbarkeit `true`, hängt weder an Schnittstellen noch an der Sicherheitsstufe; zugeordnete Elemente nicht berührt | Regel |
| Neue MQTT-Schnittstelle | neu, Entwurf | Aus dem Code abgeleitet; Vorschläge: Zugriffskontrolle, Authentifizierung, Vertraulichkeit, Integrität | Regel und KI → Architekt bestätigt |
| Gehört das Cloud-Backend als Datenfernverarbeitung (RDPS) zum Produkt? Muss die CRA-Klasse neu bewertet werden? | nicht entscheidbar (Zeile 5) | Keine Regel deckt den Fall ab | KI meldet → Security-Team entscheidet |

**Nach der Entscheidung:** Der Security Champion legt SL-C 2 fest (neue `Decision`), und die Profile Resolution löst den Anforderungssatz für SL-C 2 neu auf ([7.7](#77-die-sicherheitsstufe-als-steuergröße)). Fuzzing, DAST, Threat Modelling und Abuse Case Testing werden `applies` und, weil noch kein Nachweis existiert, `missing`. Nach Bestätigung legt die Schicht dafür Aufgaben in Azure DevOps an. Die Produkt-Ampel steht auf gelb, bis die Nachweise vorliegen. Alle Schritte stehen im Audit-Protokoll.

### 8.6 Wer entscheidet was

Was automatisch läuft und wo ein Mensch entscheidet, ist festgelegt:

| Stufe | Was dazugehört |
|---|---|
| **Vollautomatisch** | Dokumente einlesen, Änderungen erkennen, Scans ausführen, SBOM erzeugen, belegbare Fakten verknüpfen, Regeln auswerten, Nachweise ablegen, Berichte erstellen, Fristen überwachen |
| **Vorschlag mit Bestätigung** | Normen auslegen, Annahmen und Anforderungen ableiten, Architektur zuordnen, Anwendbarkeit vorschlagen, fehlende Verknüpfungen vorschlagen, Antworten auf Meldungen entwerfen |
| **Entscheidung durch Menschen** | Alles aus Regel H7: CRA-Klasse, Sicherheitsstufe, Risikoakzeptanz, Ausnahmen, Freigaben, Meldungen an Behörden, Veröffentlichung von Advisories |

- **Regeln** liefern die feste Logik, zum Beispiel: „Sicherheitsstufe ≥ 2 ⇒ Fuzzing und DAST sind Pflicht“ oder „Sicherheitsstufe ≥ 3 ⇒ zusätzlich ein Penetrationstest“. Alle stufenabhängigen Regeln stehen in [7.7](#77-die-sicherheitsstufe-als-steuergröße).
- **Die KI** findet Kandidaten, die keine Regel abdeckt, und erklärt Ergebnisse, immer mit Quelle und Sicherheitswert.
- **Menschen** entscheiden alles, was nicht belegt entscheidbar ist, und alles aus H7.

Je mehr Erfahrung vorliegt, desto mehr Vorgänge können von der zweiten in die erste Stufe wandern, aber nur, wenn das Unternehmen das ausdrücklich festlegt.

### 8.7 Grenzen der Engine

Die Engine prüft nicht „alles“, sondern **alles, was sie kennt**:

| Grenze | Folge | Vorgesehener Umgang |
|---|---|---|
| Sie sieht nur angebundene Quellen | Eine Entscheidung, die nur im Kopf oder in einer nicht erfassten E-Mail steckt, kennt sie nicht | Fehlende Quellen und unverknüpfte Elemente sichtbar machen |
| Sie folgt nur vorhandenen Verknüpfungen | Fehlt eine Verknüpfung, entgeht ihr die Auswirkung | „Unberührt“ ohne Pfad nur bei vollständiger Verknüpfung; die KI schlägt fehlende Verknüpfungen vor, z. B. Code ohne Architektur-Element |
| Regeln decken nicht jeden Fall ab | Neue Situationen fallen durchs Raster | Die KI meldet Kandidaten außerhalb der Regeln; Unklares wird *nicht entscheidbar* |
| Die KI kann sich irren | Falscher Vorschlag | Jeder Vorschlag mit Quelle und Sicherheitswert; ein Mensch bestätigt (H6) |
| Risiko bewertet sie nicht | Klasse, Sicherheitsstufe und Risikoakzeptanz bleiben offen | Diese Fälle gehen immer an einen Menschen (H7) |

Die wichtigste Sicherung: **„Unberührt“ gibt es nur mit Beleg.** Die Engine kann übersehen, was sie nicht kennt. Bei dem, was sie kennt, behauptet sie aber nichts, was sie nicht belegen kann. Je mehr Quellen angebunden und verknüpft sind, desto näher kommt sie an „prüft alles“.

### 8.8 Schutzregeln

- **Feste Stände:** Laufende Releases hängen nie an „latest“ (H3).
- **Idempotenz:** Jedes Ereignis trägt eine eindeutige `id` und `contract_version`; ein Wiederholungsversuch erzeugt keine doppelten Tickets.
- **Unveränderliches Audit-Protokoll:** Es hält fest, wer wann auf welchem Katalogstand mit welcher Begründung und welchem Nachweis entschieden hat.
- **Erst Hinweis, dann Gate:** Rückmeldungen beginnen als `advisory`; `blocking` wird pro Projekt ausdrücklich eingeschaltet.
- **Lesen ist frei, Schreiben braucht Bestätigung:** Alles, was in anderen Werkzeugen etwas ändert oder nach außen geht, wird erst zur Freigabe vorgelegt.

---

# Teil D: Vom Problem zum Werkzeug

## 9. Das Lösungsschema

### 9.1 Der Weg im Überblick

Das Werkzeug ist keine eigene Idee. Es setzt das Datenmodell um, und das Datenmodell folgt aus der Ursache der Probleme:

```mermaid
flowchart LR
    U["Ursache<br/>Die Begründungskette<br/>ist nicht als Daten vorhanden"]
    I["Idee<br/>Die Begründung wird zu Daten:<br/>vollständig, mit Herkunft, prüfbar"]
    M["Konzept<br/>Datenmodell + Regeln<br/>+ Bewertungs-Engine"]
    T["Werkzeug<br/>Compliance-Schicht neben<br/>den vorhandenen Werkzeugen"]
    E["Ergebnis<br/>Begründete, prüfbare,<br/>aktuelle Compliance"]

    U --> I --> M --> T --> E
```

Jeder Baustein des Werkzeugs hat **eine Aufgabe am Graphen**. Ohne den Graphen hätte er keine:

| Baustein des Werkzeugs | Aufgabe am Graphen | Kapitel |
|---|---|---|
| **Verbinden** (Adapter zu Jira, Azure DevOps, DOORS, codebeamer, Git, Confluence, E-Mail) | Füllt den Graphen mit Quellen, Arbeitselementen, Fakten und Änderungen, per Verweis statt Kopie; spielt Ergebnisse zurück | [11](#11-verbinden-in-beide-richtungen) |
| **Werkzeugkasten** (gebündelte Open-Source-Werkzeuge) | Erzeugt Artefakte und Nachweise mit Herkunft und liefert neue Fakten | [12](#12-bündeln-der-werkzeugkasten) |
| **Regeln und Bewertungs-Engine** | Wertet Annahmen und Anwendbarkeit aus, bewertet jede Änderung und berechnet jeden Status | [8](#8-die-bewertungs-engine) |
| **KI** | Schlägt Knoten und Kanten vor, wo Parser und Regeln nicht reichen, und erklärt Ergebnisse, nur innerhalb des Graphen | [14](#14-ki-und-automatisierung) |
| **Agentischer Assistent mit RAG** | Fragt den Graphen ab, bedient den Werkzeugkasten und bereitet Entscheidungen vor; für jede Rolle ansprechbar | [14.3](#143-der-agentische-assistent) |
| **Dashboard und Export** | Zeigt den berechneten Stand und exportiert die Nachweiskette | [15](#15-dashboard-ansichten-und-export) |
| **Mensch** | Trifft jede verbindliche Entscheidung (`Decision`) | [8.6](#86-wer-entscheidet-was) |

### 9.2 Jedes Problem, seine Lösung im Konzept und im Werkzeug

| Problem | Lösung im Konzept | Umsetzung im Werkzeug |
|---|---|---|
| **P1** Gesetze sind keine Anforderungen; Halbwissen, überlastetes Security-Team | Auslegung als eigener Knoten (`Interpretation`) mit Annahmen und Entscheidung; Katalog-Bausteine mit Produktfrage, Anwendbarkeitsregel und Kompetenz-Ampel (G3, G5, F5); Sicherheitsstufe als Steuergröße mit Vorschlagsregeln ([7.7](#77-die-sicherheitsstufe-als-steuergröße)) | Geführtes PO-Tailoring mit Kompetenz-Ampel ([19](#19-für-jede-rolle-auf-knopfdruck)); KI übersetzt Normtext in Produktfragen und gleicht Normen ab ([14](#14-ki-und-automatisierung)); nur Grenzfälle gehen ans Security-Team |
| **P2** Annahmen werden nicht festgehalten | `Assumption` mit prüfbarer Bedingung über Fakten; „gilt nicht“ nur mit Begründung (G2, H4) | Jede PO-Antwort erzeugt automatisch eine Annahme ([7.8](#78-beispiel-ein-baustein-im-katalog)); Annahmen-Wächter prüft sie bei jeder Änderung; VEX-Aussagen als Annahmen |
| **P3** Kopien verlieren ihre Quelle | Herkunft mit Prüfsumme an jedem Knoten; Katalogstände, Pinning und Vererbung (G1, H3, F2) | Katalog als YAML in Git; Top-Down-Ablauf mit Netto-Delta und Vorschau ([8.1](#81-zwei-richtungen)); Import aus DOORS, codebeamer oder ReqIF per Verweis |
| **P4** Wissen über viele Werkzeuge verteilt | Kanten über Werkzeuggrenzen per `uri` und Herkunft; E-Mails und Protokolle als Quellen (G1, G8) | Adapter in beide Richtungen, Quellen-Stufen bis „ein Link genügt“ ([11](#11-verbinden-in-beide-richtungen)); Deep-Links ins Ursprungswerkzeug |
| **P5** Änderungen gemeldet, nicht bewertet | `ChangeEvent`, `Assessment` mit drei Zuständen, Bewertungsregeln, Triage, „unberührt“ nur mit Beleg (G4, G7, H5, F1) | Bewertungs-Engine; Auslöser per Webhook und Pipeline; Ergebnis als PR-Kommentar, Aufgabe oder Gate; Änderungsbericht |
| **P6** Plan und Realität laufen auseinander | `truth_level` an Fakten und Architektur-Elementen; `built_from`; Regel V5 (G6, F3) | Architektur-Import für jeden Reifegrad, Ableitung aus Code, IaC und SBOM, Overlay mit Drift-Linse ([13](#13-architektur-und-cra-verbinden)) |
| **P7** Nachweise nicht verknüpft | `Evidence` mit `about`, Gültigkeitszeitraum und berechnetem Status; Regel V3 (F4) | Werkzeugkasten legt Ergebnisse automatisch als Nachweise ab ([12](#12-bündeln-der-werkzeugkasten)); Audit-Paket auf Knopfdruck ([15](#15-dashboard-ansichten-und-export)) |
| **P8** Meldungen ohne festen Weg | Meldung als `ChangeEvent`; Zuordnung über SBOM-Artefakte zu Produktversionen; Support-Zeitraum als Auslegung; Meldungen an Behörden nur durch Menschen (H7) | Meldestelle mit Formular und security.txt; Zuordnung über Dependency-Track; Fristen-Board nach Art. 14; Entwürfe für Frühwarnung und CSAF-Advisory |
| **P9** Fast alles Handarbeit | Alles maschinenlesbar; feste Automatisierungsstufen (G10, [8.6](#86-wer-entscheidet-was)) | Auslöser ohne Zutun, Werkzeugkasten auf Knopfdruck, KI in jedem Schritt, agentischer Assistent |
| **P10** Daten dürfen das Haus nicht verlassen | Rechte des Anwenders, Herkunft statt Datensammlung (G9, H8) | Selbst betriebener Container; Sprachmodell wahlweise lokal (Ollama, vLLM); von E-Mails nur der relevante Ausschnitt |
| **P11** Stand für Nicht-Fachleute unsichtbar | Berechneter Status und Produkt-Ampel ([7.5](#75-zustände)) | Dashboard und Produkt-Steckbrief; der Assistent beantwortet „Ist Sensor X v2.1 CRA-konform?“; Finanzsicht |

Die konkreten Lücken der heutigen Checkliste aus [Kapitel 2](#2-was-die-heutige-checkliste-nicht-abdeckt) schließt [Kapitel 17](#17-die-bestehende-checkliste-als-basis). Was jede Rolle davon in ihrem Werkzeug sieht, zeigt [Kapitel 19](#19-für-jede-rolle-auf-knopfdruck).

---

# Teil E: Das Werkzeug

## 10. Architektur im Überblick

Das Werkzeug ist ein **Headless Compliance Sidecar**:
- **Sidecar** (Beiwagen): Es legt sich neben die vorhandenen Werkzeuge und ersetzt keines.
- **Headless**: Es braucht keinen eigenen Arbeitsort. Gearbeitet wird in Jira, Azure DevOps, im Pull Request oder im Chat; das Dashboard ist ein Einstieg, kein Muss.
- **API-first**: Jede Funktion ist über REST-API und MCP-Server erreichbar, auch für Pipelines und KI-Assistenten.
- **Selbst betrieben**: Es läuft als Docker-Container im eigenen Haus, wahlweise mit lokalem Sprachmodell.

```mermaid
flowchart TB
    SRC["Rechts- und Konzernquellen<br/>Katalog als YAML in Git · URL · SHA-256"]

    subgraph CORE["Compliance-Schicht (Docker · API-first)"]
        direction TB
        L1["1 · Regelwerk und Vererbung<br/>Katalog → Katalogstand → Produkt-Anforderungen"]
        L2["2 · Datenmodell und Graph<br/>gefordert ↔ dokumentiert ↔ gebaut"]
        L3["3 · Regeln und Bewertungs-Engine<br/>CEL · OPA/Rego · CycloneDX/VEX/SARIF/SLSA"]
        L4["4 · KI und Assistent<br/>GraphRAG · Quellenpflicht · nur Vorschläge"]
        L5["5 · Ereignisse, Workflows, Audit<br/>CloudEvents · advisory/blocking · Audit-Protokoll"]
        TK["Werkzeugkasten<br/>gebündelte Open-Source-Werkzeuge"]

        L1 --> L2
        L2 --> L3
        L2 -.->|"Graph-Vorfilter"| L4
        L3 --> L5
        L4 -.->|"Vorschlag, Entwurf"| L5
        TK -->|"Artefakte, Nachweise"| L3
    end

    ALM["Anforderungen, Planung, Architektur<br/>Jira · Azure DevOps · Confluence<br/>DOORS/ReqIF · codebeamer · draw.io · Git"]
    SEC["Pipelines und Scanner<br/>CI/CD · Trivy · ORT Server<br/>Dependency-Track · DefectDojo"]
    UI["Rollen-Sichten und Schnittstellen<br/>PO-Dialog · Overlay · Dashboard<br/>Audit-Export · Assistent · MCP"]

    SRC -->|"Git-Tag + Hash"| L1
    ALM <-->|"REST, Webhooks, URI"| L5
    SEC <-->|"CycloneDX, VEX, SARIF, SLSA"| L3
    L5 --> UI
```

**Zwei Querschnittsaufgaben** laufen durch alle Schichten:
- **Verlinkung:** Stabile IDs, externe URIs und typisierte Kanten verbinden jede Ebene in beide Richtungen, ohne Kopie.
- **Änderungsmanagement:** Versionen, feste Katalogstände, Vier-Stufen-Triage, Verknüpfungsstatus, Top-Down-Vorschau und Annahmen-Wächter.

**Bewusste Grenzen:**
- Kein eigenes Architektur-Zeichenprogramm, nur ein lesendes Overlay über vorhandene Diagramme.
- Kein eigener Schwachstellen-Scanner, nur Bündelung, Aufruf und Vereinheitlichung vorhandener Werkzeuge.
- Kein Ersatz für Jira, Azure DevOps, DOORS, codebeamer oder GRC-Suiten.

---

## 11. Verbinden: in beide Richtungen

Die Schicht verbindet Werkzeuge, die heute nichts voneinander wissen. Gearbeitet wird weiter dort, wo die Menschen ohnehin arbeiten.

```
 Anforderungen       Projekt / ALM    Architektur           Wissen       Meldestelle      Finanzen          Assistenten
 DOORS · codebeamer  Jira · ADO       Enterprise Architect  Confluence   Formular         SAP/Controlling   Copilot · Claude · Teams
 Polarion                             draw.io · Text        E-Mail       security.txt
        └───────────────┴─────────────── offene Schnittstellen ───────────────┴────────────────┴──────────────────┘
                                   REST-API  ·  MCP-Server  ·  Webhooks  ·  CloudEvents
                                                      ▼  ▲
┌──────────────────────────────────────────── Kern ─────────────────────────────────────────────┐
│ Datenmodell mit Herkunft · Katalog (CRA, interne Vorgaben) · Regeln · Bewertungs-Engine       │
│ KI mit Dokumentenwissen (GraphRAG) · Agentischer Assistent · Phasen-Gates · Audit-Protokoll  │
├──────────────────────────────── Werkzeugkasten (Open Source) ─────────────────────────────────┤
│ SBOM: Syft, CycloneDX, ORT      Schwachstellen: Trivy, Grype, OSV-Scanner, Dependency-Track   │
│ Advisories: CSAF, OpenVEX       Code: Semgrep, Gitleaks      Threat Model: OWASP Threat Dragon │
│ Malware: ClamAV                 Signatur: Sigstore/cosign    Dokumente: Docling               │
└───────────────────────────────────────────────────────────────────────────────────────────────┘
                                                      ▼
                Ein-Klick-Ansichten: Dashboard · Produkt-Steckbrief · Rollen-Briefing · Audit-Paket
```

### 11.1 Was hinein- und was zurückfließt

Die angebundenen Werkzeuge liefern **Signale und Fakten** in den Kern. Der Kern spielt **Ergebnisse zurück** in das Werkzeug, in dem die Person arbeitet.

| Werkzeugart | Beispiele | Liefert an den Kern | Bekommt zurück | Im Modell |
|---|---|---|---|---|
| Anforderungen | DOORS, Polarion, Jama, codebeamer | Anforderungen, Baselines, Änderungen | Abgeleitete CRA-Anforderungen in der gewünschten Form (z. B. Lasten- oder Pflichtenheft-Item), Status, Hinweis auf betroffene Items | `Source`, `Clause`, `WorkItem` |
| Projekt / ALM | Jira, Azure DevOps | Epics, Work Items, Pull Requests, Pipeline-Läufe | Epics, Stories, Aufgaben und Testfälle aus dem Katalog ([11.6](#116-anforderungsarten-ein-baustein-viele-formen)), Kommentare, Gate-Ergebnis | `WorkItem`, `ChangeEvent` |
| Architektur | Enterprise Architect, Capella, draw.io, Text | Komponenten, Schnittstellen, Datenflüsse | Eingefärbtes Diagramm mit Lücken und Vorschlägen | `ArchElement`, `connects_to` |
| Wissen | Confluence, SharePoint, PDFs, Normen, E-Mails | Vorgaben, Richtlinien, Spezifikationen, Entscheidungen | Verknüpfte Fundstellen, Zusammenfassungen | `Source`, `Clause` |
| Code | Git-Repositories, Pipelines | Commits, Pull Requests, Abhängigkeiten, Build-Ergebnisse | PR-Kommentare, Gate-Ergebnis, automatisch abgelegte Nachweise | `Artifact`, `Fact` (`built`), `ChangeEvent` |
| Meldestelle / PSIRT | Meldeformular, security.txt, Postfach | Eingehende Schwachstellenmeldungen | Eingangsbestätigung, Zuordnung zu Produkten, laufende Fristen | `ChangeEvent` |
| Finanzen | SAP, Controlling | Kostensätze, Budgets | Geschätzter Aufwand pro Änderung und Produkt | Attribute an `WorkItem` und `ProductVersion` |
| Assistenten | Copilot, Claude, Teams | Fragen und Aufträge der Anwender | Antworten mit Quelle; Zugriff auf alle Funktionen per MCP | Abfragen des Graphen |

### 11.2 Vier Schnittstellen-Klassen

| Klasse | Standards und Formate | Automatisierung | Grenze für den Menschen |
|---|---|---|---|
| **1. Rechts- und Katalogquellen** | YAML/JSON in Git, URL + Fundstelle + SHA-256 | Import bei neuem Tag, Prüfung von Links und Prüfsummen | Juristische Auslegung und Freigabe des Katalogstands |
| **2. ALM, Planung und Code** | CloudEvents (JSON), REST/OpenAPI, OSLC-URIs; ersatzweise ReqIF, CSV, XML | Abgleich, PR-Filter, Entwürfe für Kommentare und Tickets | Wechsel `advisory` → `blocking`; Abschluss von `suspect` |
| **3. Scanner und Build-Artefakte** | CycloneDX/SPDX, VEX, SARIF, in-toto/SLSA, OPA/Rego | Vollautomatisch in CI/CD und Worker-Queue | VEX-Entscheidung „nicht ausnutzbar“, Risikoakzeptanz |
| **4. Architektur und KI-Agenten** | draw.io-XML, Mermaid/PlantUML, OpenAPI, IaC, ArchiMate/XMI, MBSE/SysML, PDF/PNG; MCP-Server | Text und XML vollautomatisch; MCP zuerst nur lesend, Schreiben nur mit Bestätigung | Extrakte aus PDF und Bildern bleiben Entwurf, bis der Architekt bestätigt |

### 11.3 Jede Quelle erschließen: Ein Link genügt

Anforderungen und Entscheidungen stehen nicht nur in Anforderungswerkzeugen, sondern auch in Kundenlastenheften, Normen, Protokollen und E-Mails. Die Schicht besorgt sie sich **selbst**, so einfach wie möglich für den Anwender und immer **mit seiner Zustimmung und seinen Rechten**.

| Stufe | Weg | Beispiele | Was die Schicht tut |
|---|---|---|---|
| 1 | **Schnittstelle** (REST, OSLC, MCP) | Jira, Azure DevOps, DOORS Next, Polarion, codebeamer, Confluence | Liest laufend mit; Änderungen kommen per Webhook oder Abgleich |
| 2 | **Export-Datei** (ReqIF, CSV, Excel, Word, PDF) | DOORS Classic, Kundenlastenheft, Normen | Liest die Datei ein; die Prüfsumme erkennt eine neue Version |
| 3 | **Link** | Ein Link auf ein Item, eine Seite oder ein Dokument | Holt den Inhalt mit den Rechten des Anwenders über die passende Schnittstelle |
| 4 | **Hochladen oder Einfügen** | Alles, was keine Schnittstelle hat | Speichert Ausschnitt, Herkunft und Prüfsumme |

**E-Mails und Protokolle** sind Quellen wie andere auch (`Source` mit `kind = email` oder `minutes`):
- **Festgehalten** werden Kennung der Nachricht, Betreff, Absender, Datum, Prüfsumme und **nur der relevante Ausschnitt**. Aus Datenschutzgründen wird nicht das ganze Postfach gespeichert.
- **Erfasst** wird per Weiterleitung an eine eigene Adresse, per Add-in im Mailprogramm oder per Hochladen der Nachricht.
- **Die KI** erkennt darin Anforderungen, Entscheidungen und Annahmen und schlägt Verknüpfungen vor. Ein Mensch bestätigt.
- **Empfehlung:** Wichtige Entscheidungen zusätzlich ins führende System übertragen, zum Beispiel als Entscheidung in Jira. Die E-Mail bleibt als Beleg verknüpft.

**Bewusst ausgeschlossen** ist das Fernsteuern von Browsern zum Auslesen von Webseiten. Es ist fehleranfällig, und Rechte und Nachvollziehbarkeit sind unklar.

### 11.4 Verträge: Eingang und Ausgang

Die Beispiele setzen das Szenario aus [8.5](#85-durchgespielt) fort.

**Eingang** (`CloudEvent`, Typ `cra.change.detected`):
```json
{
  "specversion": "1.0",
  "type": "cra.change.detected",
  "source": "adapter://azure-devops/sensor-x",
  "id": "evt-2026-00490",
  "contract_version": "1.0",
  "data": {
    "product_version": "sensor-x@2.1",
    "pinned_baseline": "konzern-cra@1.2.0",
    "artifact_uri": "https://dev.azure.com/org/sensor-x/_git/firmware/pullrequest/490",
    "artifact_kind": "pull_request",
    "diff_summary": "Neuer MQTT-Client für die Cloud-Anbindung",
    "structured_signals": {
      "remote_interfaces_added": ["mqtt"],
      "dependencies_added": ["paho-mqtt-c"]
    }
  }
}
```

**Ausgang** (`ComplianceVerdict`):
```json
{
  "event_id": "evt-2026-00490",
  "product_version": "sensor-x@2.1",
  "triage_level": "broken_assumption",
  "competence_gate": "red_security_review",
  "mode": "advisory",
  "deterministic_hits": ["CEL:A1 size(fact.remote_interfaces) == 0 ist false", "DRIFT:built_without_documented"],
  "assessments": [
    { "node": "assumption:A1", "state": "affected", "link_status": "broken",
      "assessed_by": "rule", "proof": "Fakt remote_interfaces (built) = [mqtt] aus PR #490" },
    { "node": "interpretation:security_level", "state": "affected", "link_status": "broken",
      "assessed_by": "rule", "proof": "relies_on assumption:A1" },
    { "node": "REQ-FUZZ-001@1.0.0", "state": "affected", "link_status": "broken",
      "assessed_by": "rule", "proof": "justified_by interpretation:security_level" },
    { "node": "REQ-SIGN-001@1.0.0", "state": "unaffected", "link_status": "sync",
      "assessed_by": "rule", "proof": "Anwendbarkeit unverändert true; arch:firmware-update nicht berührt" },
    { "node": "interpretation:cra_class", "state": "undecidable", "link_status": "suspect",
      "assessed_by": "ai", "confidence": "medium", "proof": null,
      "reason": "Cloud-Backend könnte als Datenfernverarbeitung (RDPS) zum Produkt gehören; keine Regel deckt den Fall ab" }
  ],
  "ai_explanation": {
    "confidence": "high",
    "evidence_quote": "src/net/cloud_client.c: mqtt_connect(broker_url, ...)",
    "po_summary": "Die neue Cloud-Anbindung widerspricht eurer Angabe „keine Fernschnittstelle“. Die Sicherheitsstufe muss neu festgelegt werden."
  },
  "recommended_actions": [
    "Security Champion: Sicherheitsstufe neu festlegen",
    "Security-Team: RDPS und CRA-Klasse prüfen",
    "Architekt: MQTT-Schnittstelle im Diagramm bestätigen"
  ]
}
```

### 11.5 Projekt-Konfiguration (`compliance.yaml`)

Jedes Projekt beschreibt in einer Datei, welche Quellen angebunden sind und welche Funktionen laufen:

```yaml
project: "sensor-x"
profile:
  framework: "cra"
  baseline: "konzern-cra@1.2.0"        # fest gepinnt, kein „latest“
  # CRA-Klasse und Sicherheitsstufe stehen bewusst nicht hier: Sie sind Auslegungen mit Begründung und Entscheidung (7.7, 7.9).

sources:
  requirements: { type: "codebeamer", project: "SENSOR-X" }
  planning:     { type: "azure_devops", project: "sensor-x", trigger_on: ["pull_request", "build"] }
  code:         { type: "azure_repos", repo: "sensor-x/firmware" }
  architecture: { type: "drawio_xml", path: "docs/arch.drawio", mode: "read_only" }
  knowledge:    { type: "confluence", space: "SENSX" }

requirement_forms:                       # welche Anforderungsarten das Projekt braucht (11.6)
  - { kind: "spec_item",  target: "requirements", template: "codebeamer-specbk@1.0" }
  - { kind: "epic",       target: "planning", group_by: "category" }
  - { kind: "user_story", target: "planning", template: "team-story@1.2", acceptance: "gherkin" }
  - { kind: "test_case",  target: "planning", template: "azure-test-case@1.0" }

capabilities:
  sbom:               { enabled: true, formats: ["cyclonedx", "vex"] }
  pr_compliance:      { enabled: true, mode: "advisory" }   # advisory → später blocking
  epic_impact_check:  { enabled: true }
  semantic_diff:      { enabled: true, notify: ["teams-webhook", "dashboard"] }
  assumption_watcher: { enabled: true }
  dast:               { enabled: "by_security_level" }   # Pflicht ab SL-C 2 (7.7)
  fuzzing:            { enabled: "by_security_level" }   # Pflicht ab SL-C 2
  disclosure_intake:  { enabled: true, channels: ["form", "security_txt", "mailbox"] }

output:
  dashboard: true
  comment_back: true
```

### 11.6 Anforderungsarten: ein Baustein, viele Formen

Der codebeamer-Export kennt zwei Anforderungsarten: Lastenheft und Pflichtenheft ([D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)). Teams arbeiten aber unterschiedlich. Ein Team im V-Modell braucht Pflichtenheft-Items, ein Scrum-Team Epics und User Stories, der Test Testfälle und der Einkauf Klauseln für Zulieferer. Die Schicht schreibt den Inhalt deshalb **einmal** in den Katalog-Baustein und erzeugt daraus die **Form**, in der das Team arbeitet.

**Inhalt und Form sind getrennt:**
- **Inhalt**, einmal im Katalog: was gefordert ist, woher es stammt, wann es gilt und welche Nachweise erwartet werden.
- **Form**, je Team als **Formvorlage**: wie die Anforderung im Zielwerkzeug aussieht, also Art, Felder, Satzmuster, Gliederung und Sprache.

Das ist das Prinzip G3 eine Stufe weiter: Nach Vorgabe, Baustein und Produkt-Anforderung ist auch die Darstellung im Werkzeug getrennt. Die Kette bleibt dieselbe, egal in welcher Form gearbeitet wird.

**Mögliche Anforderungsarten**

| Gruppe | Anforderungsart | Aufbau | Typisches Ziel |
|---|---|---|---|
| Dokumentbasiert | **Lastenheft-Anforderung** | Was gefordert ist, aus Sicht des Auftraggebers, ohne die Lösung vorzugeben | codebeamer (`REQBK`), DOORS, Word; auch als Lastenheft an Zulieferer |
| Dokumentbasiert | **Pflichtenheft-Anforderung** | Wie der Auftragnehmer es umsetzt; „muss“-Satz, gekennzeichnet als generisch oder anzupassen, mit Verweis auf das Lastenheft | codebeamer (`SPECBK`), DOORS, Polarion |
| Dokumentbasiert | **System- oder Software-Anforderung** | Eine eindeutige, prüfbare Aussage je Anforderung nach ISO/IEC/IEEE 29148 | DOORS, Polarion, Jama, ReqIF |
| Agil | **Epic** | Themenbereich, der mehrere Bausteine bündelt, z. B. „Sichere Updates“ | Jira, Azure DevOps |
| Agil | **Feature** | Lieferbare Fähigkeit unter einem Epic | Azure DevOps, Jira |
| Agil | **User Story** | „Als … möchte ich …, damit …“ mit Akzeptanzkriterien | Jira, Azure DevOps |
| Agil | **Abuse Case** (Security Story) | Aus Sicht eines Angreifers: „Als Angreifer will ich …“ und was das Produkt verhindern muss | Jira, Azure DevOps, Threat Dragon |
| Agil | **Akzeptanzkriterien** | Angenommen / Wenn / Dann (Gherkin), erzeugt aus den erwarteten Nachweisen | in der Story; als Test ausführbar |
| Agil | **Eintrag in der Definition of Done** | Bedingung für alle Stories, z. B. „SBOM erzeugt, keine kritische Schwachstelle offen“ | Team-Wiki, Board-Regeln |
| Agil | **Task** | Technische Aufgabe, z. B. „Signatur im Build einrichten“ | Jira, Azure DevOps |
| Modellbasiert | **SysML-Requirement** | `«requirement»` mit `satisfy`- und `verify`-Beziehungen | Cameo, Capella, Enterprise Architect |
| Prüfung | **Testfall** | Vorbedingung, Schritte, erwartetes Ergebnis | Azure Test Plans, Xray, codebeamer |
| Prüfung | **Checklistenpunkt oder Review-Frage** | Ja-Nein-Frage mit verlangtem Nachweis | SPDLC-Checkliste, Review-Vorlage |
| Maschinell | **Policy-Regel oder Pipeline-Gate** | OPA/Rego-Regel oder Pipeline-Schritt; im Baustein schon als `policy_refs` | Pipeline, OPA |
| Maschinell | **OSCAL-Control** | `control` im Katalog, Auswahl im `Profile` | OSCAL-Werkzeuge |
| Organisation | **Vertragsklausel für Zulieferer** | Pflichten des Zulieferers, z. B. SBOM liefern, Schwachstellen melden, Support-Zeitraum zusagen (Sorgfaltspflicht nach CRA Art. 13 Abs. 5) | Einkauf, Vertrag |
| Organisation | **Prozessanweisung** | Ablauf für ein Team, z. B. was das PSIRT bei einer Meldung tut | Confluence, QM-Handbuch |
| Organisation | **Nutzerinformation** | Text für Handbuch und Sicherheitshinweise (CRA Anhang II) | Technische Redaktion |

Aus dem codebeamer-Export belegt sind nur Lasten- und Pflichtenheft. Alle anderen Arten sind Vorschläge dieses Konzepts; die Liste ist erweiterbar.

**Derselbe Baustein in fünf Formen** (REQ-UPD-001 aus [7.8](#78-beispiel-ein-baustein-im-katalog)):

| Form | Ergebnis |
|---|---|
| Epic | „Sichere Updates“ (Kategorie `Updates & Integrity`) |
| Pflichtenheft-Anforderung | „Das Gerät muss jedes Software-Update vor dem Einspielen auf eine gültige Signatur prüfen und Updates ohne gültige Signatur ablehnen.“ |
| User Story | „Als Betreiber möchte ich, dass das Gerät nur signierte Updates einspielt, damit niemand manipulierte Firmware aufspielen kann.“ |
| Testfall | Update mit ungültiger Signatur einspielen; erwartet: Ablehnung und Protokolleintrag. Ergebnis ist der Nachweis `negative_test_report`. |
| Pipeline-Gate | Release nur mit Signatur und SLSA-Provenienz (`opa://cra/updates/signed_release_required`) |

**So funktioniert es:**
1. **Formvorlage:** Für jede Art gibt es eine Vorlage mit Zielwerkzeug und Item-Typ, Feldzuordnung, Satzmuster und Gliederung, z. B. ein Epic je Kategorie und eine Story je Baustein. Vorlagen liegen wie der Katalog in Git und sind versioniert.
2. **Auswahl im Projekt:** In der `compliance.yaml` legt das Projekt fest, welche Arten es braucht und in welches Werkzeug sie gehen ([11.5](#115-projekt-konfiguration-complianceyaml)).
3. **Erzeugen:** Die Profile Resolution liefert den Anforderungssatz ([7.7](#77-die-sicherheitsstufe-als-steuergröße)). Daraus erzeugt die Schicht je Produkt-Anforderung die gewählten Formen. Titel, Quelle und Nachweise füllt die Vorlage. Geprüfte Texte aus dem Baustein (`forms`) werden übernommen. Was fehlt, etwa Story-Text oder Akzeptanzkriterien, schreibt die KI als Entwurf.
4. **Vorschau und Bestätigung:** Der PO oder der Requirements Engineer sieht, was angelegt wird, und bestätigt. Erst dann schreibt die Schicht ins Werkzeug ([14.3](#143-der-agentische-assistent)).
5. **Verknüpfen:** Jedes erzeugte Item wird ein `WorkItem` mit `kind` und `form` und ist per `implemented_by` mit der Produkt-Anforderung verbunden. Seine Herkunft nennt Katalogstand und Vorlagenversion.
6. **Änderungen:** Ändern sich Baustein, Anforderungssatz oder Vorlage, werden die erzeugten Items `suspect`, und die Schicht schlägt die Aktualisierung vor. Ändert das Team ein Item im Werkzeug, entsteht ein `ChangeEvent`. Die Triage trennt dann Umformulierung von fachlicher Änderung ([8.4](#84-vier-stufen-triage)).

**Akzeptanzkriterien aus Nachweisen.** Die erwarteten Nachweise eines Bausteins (`evidence_expectations`) werden zu Akzeptanzkriterien und zu Einträgen in der Definition of Done. Eine Story ist fertig, wenn ihr Nachweis vorliegt. So schließt sich die Kette ohne Zusatzarbeit:

```gherkin
# language: de
Szenario: Manipuliertes Update wird abgelehnt
  Angenommen ein Update-Paket mit ungültiger Signatur
  Wenn das Gerät das Update einspielen soll
  Dann lehnt es das Update ab
  Und es protokolliert den Versuch
```

**Neue Arten nach Wunsch.** Wünscht ein Team eine Art, die es noch nicht gibt, oder ein eigenes Muster, liest die KI einige vorhandene Items des Teams und die Feldbeschreibung des Zielwerkzeugs. Daraus schlägt sie eine Formvorlage vor. Ein Mensch prüft sie; danach ist sie versioniert und für alle Projekte nutzbar. So passt sich die Schicht an die Arbeitsweise des Teams an, statt eine neue vorzuschreiben.

**Grenzen:**
- Die Form ändert nie den Inhalt. Was gilt und warum, steht nur im Baustein und in der Produkt-Anforderung.
- Von der KI formulierte Texte bleiben Vorschläge, bis ein Mensch sie bestätigt (H6).
- Hierarchien wie Epic → Feature → Story entstehen im Zielwerkzeug. Die Schicht hält nur die Verweise (G8).

---

## 12. Bündeln: der Werkzeugkasten

Heute wählt jedes Team Scanner selbst aus, installiert und konfiguriert sie und legt ihre Ergebnisse von Hand ab. Die Schicht stellt diese Werkzeuge **einmal zentral und einheitlich konfiguriert** bereit:
- **Aus jedem Werkzeug aufrufbar.** Der PO klickt in Jira auf „SBOM erstellen“. Die Entwicklerin fragt Copilot: „Prüfe dieses Repository auf Secrets.“ Die Pipeline ruft denselben Dienst auf.
- **Ergebnisse werden automatisch zu Nachweisen**, mit Herkunft, Version und Zuordnung zur Produkt-Anforderung. Niemand legt Berichte von Hand ab.
- **Neue Befunde sind Signale** für die Bewertungs-Engine, zum Beispiel eine neue kritische Schwachstelle.

| Aufgabe | Beispielwerkzeuge | CRA-Bezug | Ergebnis im Modell |
|---|---|---|---|
| Ausgangspunkt und Selbstbewertung | OpenChain CRA-Checkliste, cyberresilienceact.eu-Toolbox, OCCTET | Scoping | Vorlagen für Katalog-Bausteine |
| SBOM erzeugen | Syft, CycloneDX, ORT Server (Eclipse Apoapsis) | Komponenten dokumentieren (Anhang I, Teil II) | `Artifact` (`sbom`), `Evidence` (`cyclonedx`) |
| SBOM prüfen | Cenitia SBOM Validator | Validierung nach BSI TR-03183 | `Evidence` |
| Schwachstellen finden | Trivy, Grype, OSV-Scanner; im Netz Greenbone (OpenVAS) | Keine bekannten ausnutzbaren Schwachstellen ausliefern | `Evidence` (`sarif`), `ChangeEvent` |
| Schwachstellen überwachen | OWASP Dependency-Track v5 mit EPSS | Laufende Überwachung im Support-Zeitraum | `ChangeEvent` bei neuer CVE |
| Befunde bündeln | DefectDojo | Doppelte Befunde zusammenführen, Fristen verfolgen | Zuordnung zu `Evidence` |
| Advisories und VEX | CSAF-Werkzeuge, OpenVEX | Behobene Schwachstellen veröffentlichen | `Evidence` (`vex`), `Assumption` (`vex`) |
| Meldungen annehmen | Meldeformular, security.txt | Responsible Disclosure Policy und Kontaktstelle (Anhang I, Teil II) | `ChangeEvent` |
| Code und Secrets prüfen | Semgrep, Gitleaks | Sichere Entwicklung | `Evidence` (`sarif`) |
| Bedrohungen modellieren | OWASP Threat Dragon | Risikobewertung | `Evidence`, Vorschläge für `ArchElement` |
| Dynamisch testen | OWASP ZAP | DAST, z. B. ab SL-C 2 | `Evidence` (`test_report`) |
| Malware prüfen | ClamAV | Integrität der Auslieferung | `Evidence` |
| Signieren und Herkunft belegen | Sigstore/cosign, in-toto/SLSA | Sichere Updates, Integrität | `Evidence` (`slsa`), `about` mit `attests = true` |
| Dokumente einlesen | Docling, Unstructured | Grundlage für KI und Herkunft | `Source`, `Clause` |
| Konformitätsdokumente | CISO Assistant, OSCRAT | Übersicht über Regelwerke, EU-Konformitätsdokumente | Export |
| Brücke zu Azure DevOps | Eigene schlanke Marketplace-Extension: YAML-Task, Service Hook, Work-Item-Tab | Verbindet die SPDLC-Extension und vorhandene Tasks (Trivy, Microsoft Security DevOps, SonarQube, Dependency-Track) mit der Schicht | `WorkItem`, `ChangeEvent` |

Die genannten Werkzeuge sind Beispiele; jedes ist austauschbar. Hinweise zur sicheren Einbindung stehen in [Kapitel 23](#23-risiken-und-schutzregeln).

**Was kein Werkzeug ersetzt: der Penetrationstest.** Ein Schwachstellen-Scan sucht automatisch nach **bekannten** Schwachstellen in den Komponenten. Beim Penetrationstest greifen Security-Experten das Produkt gezielt an und finden auch **unbekannte** Lücken, Logikfehler und Kombinationen kleiner Schwächen. Beides ist nötig; IEC 62443-4-1 führt sie getrennt (SVV-3 und SVV-4). Der Penetrationstest ist eine Prüfmaßnahme: Sicherer wird das Produkt erst, wenn die Befunde behoben sind.

| Frage | Festlegung |
|---|---|
| **Wann Pflicht?** | Ab SL-C 3. Bei SL-C 2 empfohlen, wenn das Produkt aus dem Netz erreichbar ist. |
| **Grundlage** | SPDLC-Checkliste „Penetration test“; IEC 62443-4-1 SVV-4; CRA Anhang I, Teil II, Nr. 3 (wirksame und regelmäßige Tests, ohne den Penetrationstest zu nennen) |
| **Was macht die Schicht?** | Aufgabe vorschlagen, Frist überwachen, Bericht ablegen, Befunde verfolgen |
| **Was machen Menschen?** | Test durchführen, Befunde bewerten, über einen Nachtest entscheiden |
| **Im Modell** | Katalog-Anforderung (`Requirement`); Bericht als `Evidence` (`test_report`, `renewal = manual`); jeder Befund als `WorkItem`; Gültigkeit nach [7.5](#75-zustände) |

---

## 13. Architektur und CRA verbinden

### 13.1 Eigenschaften beschreiben statt jede Anforderung einzeln zuordnen

Fast jede Architektur besteht aus denselben Bausteinen: Komponenten, Schnittstellen, Datenflüsse, Vertrauensgrenzen, Datenspeicher und Fremdkomponenten. Der Architekt beschreibt deren **Eigenschaften**. Regeln **schlagen daraus vor**, welche CRA-Anforderungen wahrscheinlich relevant sind (`applies_to`, Verbindlichkeit `proposed`). So wird **Security by Design** konkret: Schon beim Entwurf zeigt jede Eigenschaft, welche Sicherheitsanforderungen sie nach sich zieht.

| Eigenschaft des Elements | Wahrscheinlich relevante CRA-Anforderung (Anhang I), zu prüfen |
|---|---|
| Schnittstelle ist von außen erreichbar | Zugriffskontrolle, Authentifizierung, kleine Angriffsfläche, DoS-Schutz |
| Datenfluss überquert eine Vertrauensgrenze (`crosses_trust_boundary`) | Vertraulichkeit, Integrität, mehrere Schutzschichten (Defense in Depth) |
| Datenspeicher enthält personenbezogene oder sensible Daten | Datenminimierung (Privacy by Design), sichere Löschung, Vertraulichkeit |
| Komponente hat einen Update-Mechanismus | Sichere Updates, Integritätsprüfung, Signatur |
| Komponente hat eine Konfiguration | Secure by Default, Zurücksetzen auf Werkseinstellungen |
| Fremd- oder Open-Source-Komponente | SBOM, Sorgfaltspflicht, Schwachstellen-Monitoring |
| Komponente ist sicherheitsrelevant | Protokollierung und Monitoring sicherheitsrelevanter Ereignisse |

Diese Tabelle ist ein **Vorschlagskatalog**, keine Pflichtableitung. Ob eine Anforderung gilt, hängt vom Produktkontext ab: bestimmungsgemäße Verwendung, Einsatzumgebung, Risikobewertung, CRA-Klasse und bestehende Gegenmaßnahmen. Verbindlich wird ein Vorschlag erst, wenn eine fachkundige Person ihn bestätigt.

### 13.2 Wer macht was

| Rolle | Aufgabe |
|---|---|
| **Security-Team** | Pflegt den Vorschlagskatalog, einmal pro Unternehmen und danach laufend |
| **KI** | Erkennt Elemente und Eigenschaften in der Architektur und schlägt Zuordnungen vor, mit Quelle und Sicherheitswert |
| **Architekt** | Bestätigt oder korrigiert Elemente und Eigenschaften und nennt bestehende Schutzmaßnahmen |
| **Security Champion** | Prüft die vorgeschlagenen Anforderungen im Produktkontext und entscheidet Grenzfälle |
| **Product Owner** | Beantwortet Produktfragen, etwa zu Verwendung, Einsatzumgebung und Kunden |

Der Architekt braucht so deutlich weniger CRA-Fachwissen. Grundlegendes Security-Verständnis bleibt aber nötig, etwa was eine Vertrauensgrenze ist.

### 13.3 Jeder Reifegrad wird angenommen

Alles wird in dasselbe neutrale Modell übersetzt (`ArchElement`, `connects_to`):

| Wie das Team arbeitet | Wie die Architektur hereinkommt | Darstellung |
|---|---|---|
| Diagramme als Code und strukturierte Formate: draw.io-XML, Mermaid, PlantUML, C4/Structurizr, OpenAPI | Wird direkt eingelesen | `documented`, durchgezogener Rand |
| Profi-Werkzeuge: Enterprise Architect, Capella, Cameo, LeanIX, Threat Dragon; ArchiMate/XMI, ReqIF, MBSE/SysML | Import über Exportformate oder Schnittstellen | `documented`, durchgezogener Rand |
| Text: Word, Confluence, PDF, Bilder aus draw.io oder Visio | Die KI extrahiert Elemente, der Architekt bestätigt | `documented`, gestrichelter Rand bis zur Bestätigung |
| Nichts dokumentiert | Ableitung aus Code, API-Beschreibungen, Deployment-Dateien (docker-compose, Kubernetes, Terraform) und SBOM | `built`, als Entwurf zur Bestätigung |

### 13.4 Gefordert, dokumentiert, gebaut

| Ebene | Bedeutung | Im Modell | Typische Quellen |
|---|---|---|---|
| **Gefordert** | Was gelten *muss* | Produkt-Anforderungen des gepinnten Katalogstands | Katalog, Auslegungen, Entscheidungen |
| **Dokumentiert** | Was *geplant* ist | Fakten und Architektur-Elemente mit `truth_level` `declared` oder `documented` | PO-Antworten, Architektur, Spezifikationen |
| **Gebaut** | Was *wirklich läuft* | Fakten und Architektur-Elemente mit `truth_level = built` | Code, IaC, OpenAPI, CycloneDX/SPDX, Pull Requests |

Widersprechen sich dokumentiert und gebaut, liegt Drift vor (Regel V5). Drift ist ein Signal für die Bewertungs-Engine, wie im Beispiel in [8.5](#85-durchgespielt).

### 13.5 Overlay statt Editor

Die Schicht zeichnet keine eigenen Diagramme. Sie respektiert die Original-Koordinaten (z. B. draw.io oder SVG) und **überlagert** sie nur mit Status- und Drift-Markierungen. Drei umschaltbare Linsen verhindern Linien-Chaos:
- **Auswirkung:** Was hat die letzte Änderung erreicht?
- **Drift:** Wo widersprechen sich Dokumentation und Code?
- **CRA-Status:** grün = bestätigt und belegt, rot = Lücke, gelb = Vorschlag ungeprüft, grau = gilt nicht, mit Begründung.

Jedes Element verweist per **Deep-Link** zurück ins Ursprungswerkzeug (Confluence, Enterprise Architect, Jira, Azure DevOps, Git).

---

## 14. KI und Automatisierung

### 14.1 Die Rolle der KI: Struktur zuerst

Die KI ist überall beteiligt, aber immer **nach** dem Graphen und den Regeln (G5):
- Versionen, Prüfsummen, Verknüpfungen, SBOM-Vergleiche und Regelprüfungen laufen ohne KI.
- Die KI arbeitet nur in dem Ausschnitt, den der Graph vorgibt, und nur für Sprachverständnis, Übersetzung und Einordnung.
- Was sie erzeugt, bleibt ein Vorschlag mit Quelle und Sicherheitswert, bis ein Mensch es bestätigt (H6).

| Schritt | Was die KI tut | Ergebnis im Modell |
|---|---|---|
| **Einlesen** | Liest PDFs, Normen, Anforderungen und Architekturtexte und extrahiert Elemente, Annahmen und Eigenschaften | `Clause`, `ArchElement`, `Assumption` als Vorschlag |
| **Übersetzen** | Macht aus Normtext verständliche Produktfragen | Entwurf für `po_question` |
| **Normen abgleichen** | Ordnet CRA-Anforderungen Klauseln aus IEC 62443-4-1/-4-2, ISO 21434 und harmonisierten Normen zu und zeigt, ob Selbstbewertung reicht oder eine benannte Stelle nötig ist | `derived_from` mit `relation = relates_to` als Vorschlag |
| **Anforderungen analysieren** | Prüft Anforderungen und Epics auf Lücken, Widersprüche, fehlende Sicherheitsaspekte und gebrochene Annahmen | Hinweise, `Assessment` (`assessed_by = ai`) |
| **Repositories analysieren** | Erkennt Schnittstellen, Protokolle und Konfigurationen, wo Parser nicht reichen, und vergleicht sie mit Architektur und Annahmen | `Fact` (`built`) als Vorschlag |
| **Verknüpfen** | Schlägt fehlende Verbindungen zwischen Anforderungen, Architektur, Code und Nachweisen vor | Kanten mit `confirmation = proposed` |
| **Beobachten** | Trennt reine Umformulierungen von fachlichen Änderungen | Triage-Stufe 2 |
| **Bedienen** | Ruft Werkzeuge aus dem Werkzeugkasten auf, z. B. „Erstelle die SBOM für Release 2.1“ | `Artifact`, `Evidence` |
| **Meldungen vorbereiten** | Ordnet Schwachstellenmeldungen Produkten zu und entwirft Antworten, Advisories und Frühwarnungen nach Art. 14 | Entwürfe zur Freigabe |
| **Erklären** | Begründet, warum etwas betroffen, unberührt oder nicht entscheidbar ist | `ai_explanation` |
| **Antworten** | Chat für jede Rolle in ihrer Sprache, in jedem angebundenen Assistenten | Abfragen des Graphen |
| **Berichten** | Schreibt Audit-Texte, Änderungsberichte und die Tageszusammenfassung im Dashboard | Exporte |

### 14.2 GraphRAG: erst filtern, dann lesen

1. **Graph-Vorfilter, ohne KI:** Bevor das Sprachmodell aufgerufen wird, holt die Datenbank nur die Produkt-Anforderungen des gepinnten Katalogstands und die direkt verbundenen Architektur- und Nachweis-Knoten.
2. **Hybride Suche** (`pgvector` + Volltext): Nur in diesem Ausschnitt sucht RAG nach Textstellen aus Leitlinien, Produkt-PDFs, Confluence-Seiten, Epics und Diffs. Gesucht wird nur in dem, worauf der fragende Mensch Zugriff hat.
3. **Fachliche Änderung erkennen:** Reine Umformulierungen werden von sicherheitsrelevanten Änderungen getrennt (z. B. „Neu: lokales Web-Interface für den Support“).
4. **Antwort in drei Punkten:** Was hat sich geändert? Warum ist das sicherheitsrelevant (genaue ID und Version)? Was ist der nächste Schritt? Dazu der Vertrauensstatus: Fakt, Ableitung aus dem Graphen oder Unsicherheit mit Rückfrage.
5. **Quellenklasse nennen:** Jede Aussage nennt die `authority_tier` ihrer Quelle ([7.5](#75-zustände)), damit niemand eine Empfehlung mit einer gesetzlichen Pflicht verwechselt.
6. **Mensch und Datenschutz:** Aus PDFs oder Bildern extrahierte Elemente bleiben Entwurf bis zur Bestätigung. Über LiteLLM läuft dieselbe Pipeline wahlweise mit einem Cloud-Modell oder vollständig im Haus (Ollama, vLLM).

### 14.3 Der agentische Assistent

Der Assistent ist das **Gesicht** der Schicht, nicht ihr Kern. Er beantwortet nicht nur Fragen, sondern **erledigt Aufgaben selbstständig in mehreren Schritten**. Sein Wissen (RAG) ist das Datenmodell mit Herkunft und die dort verknüpften Dokumente: CRA-Text, Normen, interne Richtlinien, die SPDLC-Checkliste, Anforderungen, Architektur, Nachweise, E-Mails und Protokolle. Er sieht davon nur, worauf der fragende Mensch Zugriff hat. Jede Antwort nennt ihre Fundstelle.

**Wie er arbeitet:**
```
Auftrag („Bereite Release 2.1 fürs Audit vor“)
  → Plan: Welche Schritte und Werkzeuge sind nötig?
    → Ausführen: SBOM erzeugen, Scans starten, Nachweise prüfen, Lücken im Graphen suchen
      → Ergebnis prüfen: Ist alles belegt? Was fehlt?
        → Vorlegen: Ergebnis, offene Punkte, Vorschläge mit Quellen
          → Mensch bestätigt, was verbindlich wird
```

**Was er kann:**

| Fähigkeit | Beispiel |
|---|---|
| Fragen beantworten | „Ist Sensor X v2.1 CRA-konform?“, „Warum ist Fuzzing für uns Pflicht?“ |
| Dokumente auslegen | „Was bedeutet Anhang I, Teil II, Nr. 5 für unser Produkt?“ |
| Werkzeuge bedienen | „Erstelle die SBOM für v2.1 und prüfe sie auf Schwachstellen.“ |
| Änderungen erklären | „Was bedeutet PR #490 für die Compliance?“ |
| Entwürfe schreiben | Anforderungen, Threat Model, Advisory, Frühwarnung nach Art. 14, Konformitätserklärung |
| Aufgaben anlegen | Tickets für betroffene Punkte in Jira oder Azure DevOps, nach Bestätigung |
| Berichte erzeugen | „Exportiere das Audit-Paket zum Stichtag 1.12.“ |

**Wo er erreichbar ist:** im Dashboard, in Teams, in Copilot oder Claude über den MCP-Server und als Kommentar direkt in Jira, Azure DevOps oder im Pull Request.

**Leitplanken:**
- **Lesen ist frei, Schreiben braucht Bestätigung.** Alles, was in anderen Werkzeugen etwas ändert oder nach außen geht, legt er erst zur Freigabe vor, zum Beispiel ein Ticket, eine Meldung oder ein Advisory.
- **Nur mit den Rechten des Anwenders** (H8).
- **Ohne Quelle keine Aussage.** Findet er nichts, sagt er das, statt zu raten.
- **Jeder Schritt wird protokolliert**, mit Auftrag, verwendeten Quellen, aufgerufenen Werkzeugen und Ergebnis.
- **Keine Risikoentscheidungen** (H7).

### 14.4 Auslöser: Was automatisch angestoßen wird

Niemand muss daran denken, eine Prüfung zu starten. Hooks, Webhooks, Pipelines und Zeitpläne lösen die Arbeit aus. Jeder Auslöser erzeugt ein `ChangeEvent` und durchläuft den Ablauf aus [8.2](#82-ablauf).

| Auslöser | Typische Quelle | Was automatisch passiert | Menschliche Kontrolle |
|---|---|---|---|
| Neue oder geänderte Norm, Richtlinie, PDF | SharePoint, Confluence, Normen-Datenbank | Neue Version einlesen, mit der alten vergleichen, betroffene Auslegungen markieren | Security-Team bestätigt die neue Auslegung |
| Neuer Katalogstand | Git-Tag im Katalog-Repository | Netto-Delta je Produkt, Vorschau | PO übernimmt den Stand |
| Sicherheitsstufe festgelegt oder geändert | Entscheidung im Dashboard oder im Security Workshop | Anforderungssatz neu auflösen, Netto-Delta als Vorschau, nach Bestätigung Items, Aufgaben und Pipeline-Prüfungen anlegen ([7.7](#77-die-sicherheitsstufe-als-steuergröße)) | Security Champion entscheidet, PO bestätigt das Ausrollen |
| Neue Anforderung oder Baseline | DOORS, Polarion, Jama, codebeamer | Anforderung analysieren, CRA und Normen zuordnen, Lücken melden | Requirements Engineer bestätigt |
| Epic angelegt oder geändert | Jira, Azure DevOps | Prüfung auf gebrochene Annahmen, Produktfragen an den PO, Kostenschätzung | PO beantwortet, Security Champion prüft Grenzfälle |
| Architektur geändert | Enterprise Architect, Diagramm-Dateien, Text | Elemente und Eigenschaften erkennen, CRA-Anforderungen vorschlagen | Architekt bestätigt |
| Commit oder Pull Request | Git-Hook, Pipeline | Repository-Analyse, Secret- und Code-Scan, Abgleich mit Architektur und Annahmen, PR-Kommentar | Entwickler und Reviewer |
| Build oder Release | Pipeline | SBOM, Schwachstellen- und Malware-Scan, Signatur; Nachweise werden angelegt; Gate prüft Vollständigkeit | Release-Verantwortlicher gibt frei |
| Neue Schwachstelle (CVE) | Dependency-Track, Scanner | Betroffene Produkte und Versionen bestimmen, Support-Zeitraum prüfen, VEX-Entwurf | Security/PSIRT bewertet |
| Eingehende Schwachstellenmeldung | Meldeformular, security.txt, Postfach | Eingangsbestätigung, Zuordnung über SBOM, Fristen starten, Entwurf der Frühwarnung | PSIRT entscheidet und meldet an Behörden |
| Zeitplan | Planer im Kern | Ablaufende Nachweise, fällige Risikobewertungen, nahendes Support-Ende melden | Verantwortliche planen |

Jede automatische Aktion wird mit Auslöser, Ergebnis und Herkunft protokolliert. So entsteht die Traceability **als Nebenprodukt der Automatisierung**, nicht als zusätzliche Arbeit.

Zusammen ergeben die Auslöser **Continuous Compliance**: Der Stand wird laufend überwacht und bei jeder Änderung neu bewertet, statt einmal vor dem Audit erhoben zu werden. Weil die Prüfungen schon bei Idee, Epic und Pull Request ansetzen, verschieben sie die Sicherheitsarbeit nach vorn (**Shift Left**).

---

## 15. Dashboard, Ansichten und Export

Alle Ansichten arbeiten auf demselben Datenmodell. Jede Zahl ist berechnet, nicht von Hand gepflegt.

### 15.1 Ansichten

| Ansicht | Was sie zeigt | Für wen |
|---|---|---|
| **Ketten-Ansicht** | Eine Anforderung über alle Glieder, von der CRA-Stelle bis zum Nachweis, jedes Glied farbig nach Status | Auditor, Security |
| **Architektur-Overlay** | Das eigene Diagramm mit den drei Linsen aus [13.5](#135-overlay-statt-editor) | Architekt, Entwickler |
| **Abdeckungsmatrix** | CRA-Anforderungen × Komponenten und CRA-Anforderungen × Normklauseln | Auditor, Team Lead |
| **Auswirkungs-Ansicht** | Nach einer Änderung: betroffen, unberührt mit Beleg, nicht entscheidbar | Team Lead, PO |
| **Zeitleiste** | Stand an einem Stichtag und was sich seitdem geändert hat | Auditor, Management |

### 15.2 Ist das Produkt CRA-konform? Der Überblick für alle

Viele Menschen brauchen keine Details, sondern eine klare Antwort: Geschäftsführung, Vertrieb, Einkauf, Kunden, neue Teammitglieder. Für sie gibt es pro Produkt und Version **eine Seite** mit der Produkt-Ampel aus [7.5](#75-zustände):

| Status | Bedeutung |
|---|---|
| 🟢 **Belegt** | Alle geltenden Anforderungen sind mit gültigen Nachweisen belegt; Konformitätsbewertung und Erklärung sind bestätigt |
| 🟡 **In Arbeit** | Es gibt offene Punkte; die Seite nennt sie in einfachen Worten, mit Verantwortlichen und Terminen |
| 🔴 **Lücke** | Eine Annahme ist gebrochen, eine Frist überschritten, oder einer ausgelieferten Version fehlt ein Pflichtnachweis |
| ⚪ **Unbekannt** | Zu wenig Daten, um etwas zu sagen; die Seite nennt, was fehlt |

Darunter stehen in Alltagssprache: CRA-Klasse, Sicherheitsstufe, Support-Ende, offene Schwachstellen, die drei wichtigsten offenen Punkte und „Was hat sich seit dem letzten Release geändert?“.

Wichtig: Die Schicht **erklärt kein Produkt eigenständig für konform**. Sie zeigt, wie gut die Konformität **belegt** ist. Die rechtliche Erklärung gibt der Hersteller ab, also ein Mensch. Grün heißt deshalb: belegt und von den Verantwortlichen bestätigt. Dieselbe Antwort gibt der Assistent auf die Frage „Ist Sensor X v2.1 CRA-konform?“, mit Begründung und Links zu den Nachweisen.

### 15.3 Das Dashboard als Einstieg

Das Dashboard bietet einen **Portfolio-Überblick** über alle Produkte, eine **Produktseite** je Produkt und eine **Detailansicht** je Anforderung. Pro Produkt steht oben die Ampel, darunter:
- CRA-Abdeckung und offene Pflichtpunkte, **getrennt nach bestätigt und nur vorgeschlagen**
- Gebrochene Annahmen seit der letzten Freigabe
- Abgelaufene Nachweise
- Schwachstellen und Meldungen mit laufenden Fristen
- Normabdeckung und erforderliches Konformitätsverfahren
- Support-Zeitraum und Restlaufzeit
- Geschätzte Kosten offener Punkte
- Status je Regelwerk, sobald weitere Regelwerke angebunden sind

Jede Zahl führt mit einem Klick in die passende Ansicht. Die Rolle bestimmt, was standardmäßig sichtbar ist.

### 15.4 Visualisierungen

| Visualisierung | Frage, die sie beantwortet |
|---|---|
| **Ampel und Kennzahlen** | Wie steht es um dieses Produkt oder das ganze Portfolio? |
| **Traceability-Graph** | Wie hängen Vorgabe, Auslegung, Annahme, Anforderung, Architektur, Code und Nachweis zusammen? |
| **Sankey- oder Kettendiagramm** | Wie viele CRA-Anforderungen sind ausgelegt, umgesetzt und belegt, und wo bricht die Kette ab? |
| **Heatmap** | Welche Komponenten oder Phasen haben die meisten Lücken? |
| **Architektur-Overlay** | Wo im eigenen Diagramm liegen Lücken, Drift und Vorschläge? |
| **Auswirkungsbaum** | Was hat diese Änderung ausgelöst? |
| **Zeitleiste und Trend** | Wird es besser oder schlechter? Wie war der Stand zum Stichtag? |
| **Fristen-Board** | Welche Meldungen nach Art. 14 und welche Nachweise laufen bald ab? |
| **Vergleich** | Was unterscheidet Version 2.0 von 2.1 oder Produkt A von B? |

### 15.5 Export

Jeder Export ist versioniert und trägt eine Prüfsumme, damit er später selbst als Beleg dient:

| Export | Inhalt | Format | Für wen |
|---|---|---|---|
| **Audit-Paket** | Technische Dokumentation nach Anhang VII mit allen Nachweisen und der Kette | PDF, ZIP mit Anhängen | Auditor, benannte Stelle, Marktüberwachung |
| **Produkt-Steckbrief** | Die Überblicksseite als Dokument | PDF, Word | Management, Vertrieb, Kunden |
| **Traceability-Matrix** | Anforderung × Nachweis × Status | Excel, CSV | Team Lead, Requirements Engineer |
| **Änderungsbericht** | Was eine Änderung betroffen hat, was unberührt blieb und warum, wer was entschieden hat | PDF, Markdown | Team, Audit |
| **Konformitätserklärung (Entwurf)** | Vorbefüllt aus dem Datenmodell | Word, PDF | Verantwortliche zur Unterschrift |
| **SBOM, VEX, Advisories** | Maschinenlesbare Sicherheitsinformationen | CycloneDX, SPDX, CSAF, OpenVEX | Kunden, Behörden, Werkzeuge |
| **Daten-Export** | Das ganze Datenmodell mit Herkunft | JSON, ReqIF, OSCAL (`SSP`, `AR`, `POA&M`) | Andere Werkzeuge, Archiv |
| **Stichtags-Export** | Stand zu einem bestimmten Datum oder Release | alle oben genannten | Auditor |

Exporte lassen sich auch automatisch erzeugen, zum Beispiel bei jedem Release oder monatlich für das Management.

---

## 16. Technik

| Schicht | Empfehlung | Begründung |
|---|---|---|
| **Backend und API** | FastAPI (Python) | Schnell, automatische OpenAPI-Dokumentation, starkes Ökosystem für KI und RAG |
| **Datenbank, Graph und Vektoren** | PostgreSQL 14+ mit `pgvector` | *Eine* Datenbank für Knoten, typisierte Kanten, Katalogstände, Audit-Protokoll und hybride Suche; eine eigene Graph-Datenbank (z. B. Neo4j) erst bei Bedarf |
| **Aufgaben-Warteschlange** | Celery + Redis (oder Dramatiq) | Scans, Importe und PDF-Analysen laufen asynchron |
| **Regeln** | CEL + OPA/Rego | CEL für Anwendbarkeit und Annahmen; OPA für tiefe technische Prüfungen von Code, IaC und APIs |
| **Dokumente einlesen** | Docling oder Unstructured | Zerlegt Normen, Produkt-PDFs, Handbücher und Verträge in Abschnitte mit Fundstelle |
| **KI und RAG** | LiteLLM + LlamaIndex oder LangGraph | Modellunabhängig, in der Cloud oder lokal über Ollama oder vLLM; LangGraph auch für die Schritte des Assistenten |
| **Werkzeugkasten** | Die Werkzeuge aus [Kapitel 12](#12-bündeln-der-werkzeugkasten) als eigene Container | Einheitlich konfiguriert, über die Warteschlange aufgerufen, austauschbar |
| **Oberfläche** | Next.js oder Vue/Nuxt | Rollen-Sichten, Dashboard und Overlay |
| **Agenten-Schnittstelle** | MCP-Server | Zugriff für Copilot, Claude und interne Agenten; zuerst nur lesend |

Ausgeliefert wird ein schlankes `docker-compose.yml` mit Backend, PostgreSQL mit `pgvector`, Worker mit Redis und OPA, optional mit lokalem Sprachmodell und den Containern des Werkzeugkastens.

---

# Teil F: Nutzen im Alltag

## 17. Die bestehende Checkliste als Basis

Die SPDLC-Checkliste ist eine gute Grundlage: Die Teams kennen sie, sie ist nach Phasen gegliedert und kennt schon Bedingungen wie „SL-C 2 & higher“. Die Schicht **ersetzt sie nicht, sondern macht sie vollständig und lebendig**.

Im Datenmodell ist die Checkliste eine Quelle (`Source`, `authority_tier = internal_policy`). Jeder Punkt wird eine Katalog-Anforderung, die per `derived_from` auf den Originalpunkt verweist; der Wortlaut bleibt erhalten (G1). Bedingungen wie „SL-C 2 & higher“ werden Anwendbarkeitsregeln über die Auslegung `security_level` ([7.7](#77-die-sicherheitsstufe-als-steuergröße)). Ergänzte Punkte sind als solche gekennzeichnet.

Eine ausgearbeitete Fassung liegt als [spdlc_checklist_erweitert.html](./spdlc_checklist_erweitert.html) vor: 44 Originalpunkte plus 25 neue Punkte.

### 17.1 Was jeder Punkt zusätzlich bekommt

| Ergänzung | Heute | Mit der Schicht | Im Modell |
|---|---|---|---|
| **CRA- und Norm-Bezug** | Nur Link auf interne Doku | Artikel, Anhang und Normklausel, z. B. CRA Anhang I, Teil II, Nr. 1; IEC 62443-4-1 SVV-3 | `derived_from` zu `Clause` |
| **Erwarteter Nachweis** | Häkchen | Konkretes Artefakt mit Version, z. B. SBOM des Builds, Testbericht | `evidence_expectations`, `Evidence` |
| **Status** | Von Hand gesetzt | Ergibt sich aus gültigen Nachweisen; abgelaufene Nachweise werden gemeldet | berechneter `status` |
| **Bedingungen** (SL-C, Plattform) | Fest, ohne Begründung | Werden aus Fakten und Auslegungen abgeleitet und bei jeder Änderung neu geprüft | `applicability_cel`, `justified_by` |
| **N/A** | Ohne Begründung | Nur mit Begründung und Freigabe | Regel H4 |
| **Automatisierung** | Keine | Welcher Auslöser und welches Werkzeug den Punkt vorbereitet oder belegt | Auslöser, Werkzeugkasten |
| **Rolle** | Ein Feld „Responsible“ (leer) | Zuständige Rolle je Punkt | `competence_gate`, `Decision.role` |

### 17.2 Die ergänzten Punkte

| Phase | Neue Punkte | Grundlage |
|---|---|---|
| **Requirements** | CRA-Produktklasse bestimmen; Konformitätsverfahren und Zertifizierungsbedarf festlegen; Ziel-Sicherheitsstufe festlegen und begründen; eigenen Anspruch definieren (Normen wählen, Anhang I abbilden); Annahmen dokumentieren; Verantwortliche benennen | CRA Art. 7, 8, 13, 27, 32; Anhang I, III, IV; IEC 62443 |
| **Design** | Anforderungen auf Architektur-Elemente abbilden; alle Punkte aus Anhang I, Teil I adressieren (Security by Design); Secure by Default und Rücksetzung (Anhang I, Teil I, Nr. 2 Buchst. b); Update-Mechanismus entwerfen | CRA Anhang I, Teil I und II; Anhang VII |
| **Verification** | Traceability prüfen: jede Anforderung hat einen gültigen Nachweis | CRA Anhang VII Nr. 6 |
| **Release** | Release-Gate ohne bekannte ausnutzbare Schwachstellen (mit VEX); technische Dokumentation zusammenstellen und aufbewahren; Konformitätsbewertung; EU-Konformitätserklärung und CE; Nutzerinformationen nach Anhang II | CRA Art. 13, 28, 30, 31, 32; Anhang I, II, V, VII |
| **Operation/Maintenance** | Responsible Disclosure Policy veröffentlichen; Kontaktstelle einrichten; Meldeprozess nach Art. 14 (24 h / 72 h / Abschlussbericht); Nutzer informieren; Security Advisories; kostenlose Sicherheitsupdates verfügbar halten; Schwachstellen in Fremdkomponenten an Maintainer melden; Änderungen bewerten (inkl. wesentlicher Änderung); Support-Ende planen | CRA Art. 3, 13, 14; Anhang I, Teil II |

Die Requirements-Punkte entsprechen den Pflicht-Auslegungen aus Regel V6. Die Zuordnungen zu Artikeln und Normklauseln sind **Vorschläge**. Security-Team bzw. Rechtsabteilung müssen sie bestätigen, genau wie alle anderen KI-Vorschläge.

**Zu klären beim Penetrationstest:** Die Checkliste nennt als Bedingung nur „SL-C 3“, bei anderen Tests dagegen „SL-C 2 & higher“. Dieses Konzept liest sie als „ab SL-C 3“, also auch für SL-C 4, weil sonst die höchste Stufe weniger geprüft würde. Der Wortlaut der Checkliste bleibt unverändert, bis das Security-Team das bestätigt.

---

## 18. In jeder Phase, mit jedem Vorgehensmodell

Die Schicht kennt neutrale Projektphasen und ordnet sie dem jeweiligen Vorgehensmodell zu, ob Scrum, V-Modell oder ein anderes. Auch die Anforderungen bekommt jedes Team in der Form, die sein Vorgehensmodell erwartet: im V-Modell als Lasten- und Pflichtenheft, in Scrum als Epics, User Stories und Akzeptanzkriterien ([11.6](#116-anforderungsarten-ein-baustein-viele-formen)). In jeder Phase arbeitet die Automatisierung vor, und der Mensch kontrolliert. Sicherheit beginnt so in der Idee-Phase und nicht erst beim Test (Security by Design, Shift Left).

| Phase | Was automatisch passiert | Was der Mensch kontrolliert |
|---|---|---|
| **Idee** | Prüfen, ob der CRA gilt; Vorschläge für CRA-Klasse und Sicherheitsstufe ([7.7](#77-die-sicherheitsstufe-als-steuergröße)); Abgleich mit Normen; Konformitätsverfahren anzeigen; Aufwand schätzen | Produktverantwortlicher bestätigt Einstufung und eigenen Anspruch; Entscheidung über Zertifizierung |
| **Anforderung** | Sicherheitsanforderungen und Annahmen aus Normen, PDFs und Kundenvorgaben ableiten; Anforderungen auf Lücken prüfen | Requirements Engineer und Security Champion bestätigen |
| **Design** | Architektur einlesen, Eigenschaften erkennen, CRA-Anforderungen vorschlagen, Threat-Model-Entwurf erstellen | Architekt und Security Champion prüfen im Design-Review |
| **Umsetzung** | Jeder Commit und PR löst Repository-Analyse, Scans und Abgleich mit Architektur und Annahmen aus | Entwickler und Reviewer bearbeiten Hinweise |
| **Test** | Testergebnisse und Scans werden automatisch als Nachweise abgelegt; abgelaufene Nachweise werden gemeldet; ab SL-C 3 wird der Penetrationstest als Aufgabe vorgeschlagen ([12](#12-bündeln-der-werkzeugkasten)) | Team Lead prüft die Abdeckung; Security-Experten führen den Penetrationstest durch; Security Champion bewertet die Befunde |
| **Release** | Finale SBOM, Signatur, Vollständigkeitsprüfung, Entwurf von technischer Dokumentation und EU-Konformitätserklärung | Release-Verantwortlicher gibt frei und unterzeichnet die Erklärung |
| **Betrieb** | Laufendes Schwachstellen-Monitoring der SBOM-Komponenten, Annahme von Meldungen über die RDP, Fristenüberwachung nach Art. 14, Entwürfe für Advisories und Updates | PSIRT entscheidet, meldet und veröffentlicht |

---

## 19. Für jede Rolle, auf Knopfdruck

Alle arbeiten auf derselben Kette. Jede Rolle sieht ihren Ausschnitt, in ihrem Werkzeug.

| Rolle | Typische Frage | Antwort der Schicht | Wo |
|---|---|---|---|
| **Product Owner / Projektmanager** | Was bedeutet diese Änderung für Umfang und Termin? | Verständliche Produktfragen statt Normtext, Vorschau bei Katalog-Updates, offene Annahmen-Konflikte, Auswirkung auf die Planung | Jira, Azure DevOps, Dashboard |
| **Team Lead** | Was muss mein Team wirklich neu prüfen? | Nur die betroffenen Punkte; der Rest ist mit Beleg als unberührt markiert | Änderungsbericht, Dashboard |
| **Architekt** | Welche Annahmen hängen an dieser Schnittstelle? | Overlay mit Drift und Auswirkung, Warnung, wenn ein Entwurf Annahmen bricht, Deep-Links ins Original-Modell | Overlay |
| **Entwickler** | Hat mein Change Compliance-Folgen? | PR-Kommentar mit dem benötigten Nachweis, Akzeptanzkriterien im Ticket, konkrete Vorschläge | Pull Request, Ticket |
| **Security-Team** | Wo braucht es mein Fachurteil? | Nur echte Grenzfälle (Kompetenz-Ampel rot), mit Kontext und Quellen | Eskalations-Warteschlange |
| **PSIRT** | Welche Produkte betrifft diese Meldung, und welche Frist läuft? | Zuordnung über SBOM, Fristen nach Art. 14, Entwürfe für Frühwarnung und Advisory | Fristen-Board |
| **Management / Finanzen** | Was kostet Compliance, wo liegt das Risiko? | Ampel je Produkt und Regelwerk, Fristen, geschätzte Kosten mit genannten Annahmen | Dashboard, Steckbrief |
| **Auditor** | Wie ist Vorgabe X belegt, und seit wann? | Vollständige, versionierte Nachweiskette mit Stichtags-Ansicht | Ketten-Ansicht, Audit-Paket |
| **Jeder ohne Fachwissen** (Vertrieb, Einkauf, Kunde, neues Teammitglied) | Ist das Produkt CRA-konform? | Überblicksseite mit Ampel und Begründung in Alltagssprache, oder einfach den Assistenten fragen | Steckbrief, Assistent |

### 19.1 Geführtes PO-Tailoring mit Kompetenz-Ampel

Der PO liest keine Paragrafen. Er beantwortet Produktfragen aus dem Katalog (`po_question`), zum Beispiel „Können sich Menschen oder Systeme anmelden?“, „Gibt es Schnittstellen nach außen?“ oder „Liefert ihr Updates aus?“. Jede Antwort wird ein Fakt (`truth_level = declared`), feste Regeln werten sie aus, und jedes „gilt nicht“ wird automatisch eine Annahme ([7.8](#78-beispiel-ein-baustein-im-katalog)). Die **Kompetenz-Ampel** (`competence_gate`) legt fest, wer was entscheiden darf:

| Ampel | Art der Frage | Ablauf |
|---|---|---|
| 🟢 **Grün** (`green_po`) | Faktenfrage | Der PO entscheidet selbst in Minuten, mit Klartext-Begründung fürs Audit |
| 🟡 **Gelb** (`yellow_ai_suggest`) | Grenzfall oder Auslegung | Die KI schlägt eine Einordnung mit Quelle vor; der PO muss aktiv bestätigen oder korrigieren |
| 🔴 **Rot** (`red_security_review`) | Hohes Risiko, Abweichung, gebrochene Annahme oder eine Entscheidung nach H7 | Automatisches Ticket an das Security-Team |

So entscheiden Fachfremde sicher, und das knappe Security-Team sieht nur, was sein Fachurteil braucht.

### 19.2 Finanzsicht

Compliance wird in Geld übersetzt: Mehraufwand durch eine Änderung, Kosten über den Support-Zeitraum, Compliance-Kosten pro Produkt, Risiko bei fehlender Konformität (Bußgelder nach Art. 64, siehe [Anhang B](#anhang-b-regulierungskalender)). Alle Zahlen sind **als Schätzung gekennzeichnet** und nennen ihre Annahmen und Quellen, genau wie jede andere Aussage im Modell.

---

## 20. Zwei Beispiele aus Sicht der Anwender

### 20.1 Eine Cloud-Anbindung kommt hinzu

Das Beispiel aus [8.5](#85-durchgespielt), so wie es die Menschen erleben:

1. Eine Entwicklerin öffnet PR #490 mit einem MQTT-Client für Sensor X. Wenige Minuten später steht im PR ein Kommentar: „Neue Fernschnittstelle. Sie widerspricht der Angabe ‚keine Fernschnittstelle‘ vom 14.09.2026. Bitte nicht mergen, bevor die Sicherheitsstufe geklärt ist.“ (zuerst als Hinweis, nicht als Sperre)
2. Der Security Champion erhält ein rotes Ticket in Azure DevOps mit der Kette: Annahme A1 gebrochen → Sicherheitsstufe SL-C 1 nicht mehr belegt → vier Pflichten betroffen. Außerdem die offene Frage, ob das Cloud-Backend als RDPS zum Produkt gehört.
3. Der Architekt sieht im Overlay eine neue, gestrichelte MQTT-Schnittstelle und eine Drift-Markierung, weil sie im Diagramm fehlt. Er bestätigt sie.
4. Der Team Lead liest im Änderungsbericht, was sein Team **nicht** neu prüfen muss: Code-Signierung, Secret-Erkennung und Coding Guidelines bleiben gültig, jeweils mit Beleg.
5. Der Security Champion legt SL-C 2 fest. Nach seiner Bestätigung legt die Schicht Aufgaben für Fuzzing, DAST, Threat Modelling und Abuse Case Testing an.
6. Im Dashboard steht Sensor X v2.1 auf 🟡 mit genau diesen vier offenen Punkten und dem Verantwortlichen. Das Audit-Protokoll ist automatisch aktualisiert.

### 20.2 Eine Schwachstelle wird gemeldet

1. Ein Forscher meldet über das Formular aus der security.txt eine Schwachstelle in einer MQTT-Bibliothek. Die Schicht bestätigt den Eingang automatisch.
2. Über die SBOMs aller Releases findet sie die betroffenen Produktversionen, darunter alle Sensor-X-Versionen mit `paho-mqtt-c`, und prüft, welche davon noch im Support-Zeitraum sind.
3. Das PSIRT bekommt das Fristen-Board mit der Frage, ob die Schwachstelle aktiv ausgenutzt wird. Wenn ja, laufen die Fristen nach Art. 14: 24 Stunden für die Frühwarnung, 72 Stunden für die Meldung.
4. Die Schicht entwirft Frühwarnung, VEX-Aussagen und ein CSAF-Advisory. Ist eine Version „nicht betroffen“, wird die VEX-Begründung als Annahme gespeichert und bei jeder späteren Code-Änderung neu geprüft.
5. Das PSIRT entscheidet, meldet und veröffentlicht (H7). Jeder Schritt steht mit Zeitstempel im Audit-Protokoll.

---

# Teil G: Einordnung, Vorgehen und Risiken

## 21. Abgrenzung und Marktposition

**Was die Schicht nicht ist:** keine schwere GRC-Suite, kein eigener Code- oder Container-Scanner, kein neues Ticket-System, kein Architektur-Zeichenwerkzeug.

**Was sie ist:** das fehlende Verbindungsstück zwischen dem Regelwerk aus Recht und Konzernvorgaben (oben), der Auslegung und dem Architektur-Abgleich (Mitte) und den Fakten aus Entwicklung und Scannern (unten).

| Was es schon gibt | Was es nicht leistet | Was die Schicht ergänzt |
|---|---|---|
| Anforderungswerkzeuge mit Suspect Links (DOORS, Polarion, Jama, codebeamer) | Wirken nur innerhalb eines Werkzeugs; markieren nur, bewerten nicht | Werkzeugübergreifend, mit Annahmen und begründetem „unberührt“ |
| CRA-Plattformen (z. B. ConformOps, ArmorCode, ONEKEY) | Eigener Arbeitsort, Daten müssen hinein; oft nur als Cloud-Dienst | Dockt an vorhandene Werkzeuge an und läuft im eigenen Haus |
| Threat-Modelling-Agenten (z. B. Apiiro, DevArmor) | Fokus auf Bedrohungen, nicht auf CRA-Auslegung | Verbindet Änderung, Auslegung und Nachweis |
| Scanner und SBOM-Werkzeuge | Liefern Befunde, keine Begründung | Nutzt ihre Ergebnisse als Signale und Nachweise |
| GRC-Werkzeuge (z. B. CISO Assistant) | Übersicht über Regelwerke, aber ohne Verbindung zu Code und Änderungen | Liefert ihnen belegte Daten und nutzt sie für Konformitätsdokumente |
| OSCAL-Werkzeuge | Passive Dokumente, ohne Workflows und Änderungsbewertung | Übernimmt die Vererbung und exportiert OSCAL |
| Interne Checklisten (z. B. SPDLC-Extension in Azure DevOps) | Statisch, ohne Begründung, ohne Nachweislinks; RDP und Meldepflicht fehlen | Macht sie lebendig und änderungssensitiv und ergänzt die fehlenden Punkte |

**Skalierung über den CRA hinaus:** Weil Quelle, Katalog-Anforderung und Produkt-Anforderung getrennt sind (G3), kann ein Baustein auf Textstellen mehrerer Regelwerke verweisen. Derselbe Kern lässt sich so auf DORA, NIS2 und den EU AI Act erweitern, und ein Nachweis belegt mehrere Pflichten zugleich („test once, comply many“).

Diese Abgrenzung beruht auf einer ersten Recherche und muss mit Demos der genannten Anbieter überprüft werden.

---

## 22. Vorgehen

Die Vision ist breit. Der Start ist bewusst klein: **erst ein dünner, durchgehender Durchstich ohne KI**. Er soll zeigen, dass schon das Datenmodell mit festen Regeln den Kern leistet, nämlich Änderungen begründet zu bewerten. Die KI kommt danach dazu und macht es bequemer.

### Phase 1: Durchstich ohne KI

1. **Ein Regelwerk:** 15 bis 25 Katalog-Bausteine aus CRA und SPDLC-Checkliste, inklusive der fehlenden Punkte aus [Kapitel 17](#17-die-bestehende-checkliste-als-basis) (u. a. RDP, Meldepflicht, Konformitätserklärung); als YAML in Git mit Herkunft, Produktfrage, CEL-Regel und Nachweistypen; dazu die stufenabhängigen Punkte für SL-C 1 und 2 und die Vorschlagsregeln für die Sicherheitsstufe ([7.7](#77-die-sicherheitsstufe-als-steuergröße))
2. **Das Datenmodell:** PostgreSQL-Schema mit Knoten, Kanten, Herkunft, Katalogständen, Profile Resolution und Audit-Protokoll; harte Regeln H1 bis H8
3. **Eine Kette:** Vorgabe → Auslegung → Annahme → Anforderung → Nachweis, jeweils mit Herkunft
4. **Eine Änderungsregel:** neue Fernschnittstelle ⇒ Annahme gebrochen ⇒ Sicherheitsstufe und abhängige Pflichten betroffen; alles andere mit Beleg unberührt oder nicht entscheidbar
5. **Zwei automatische Auslöser:** Pull Request und Build
6. **Ein angebundenes Werkzeug** (z. B. Azure DevOps) plus generische REST- und CloudEvents-Schnittstelle für weitere
7. **Drei Werkzeuge im Werkzeugkasten** (SBOM, Schwachstellen, Secrets), deren Ergebnisse automatisch zu Nachweisen werden
8. **Produktfragen als einfaches Formular** mit grüner und roter Kompetenz-Ampel
9. **Eine Ein-Klick-Ansicht:** der Produkt-Steckbrief mit Ampel

Getestet wird an **einem realen Produkt**.

### Phase 2: Die deterministische Schleife verbreitern

- Parser für CycloneDX, VEX und SARIF; erste OPA-Regeln
- Architektur-Import aus Textformaten (draw.io-XML, docker-compose, OpenAPI) mit Drift-Erkennung
- Formvorlagen für die ersten Anforderungsarten (Pflichtenheft-Item, Epic, User Story) mit Rückschreiben ins angebundene Werkzeug ([11.6](#116-anforderungsarten-ein-baustein-viele-formen))
- Top-Down-Ablauf mit Netto-Delta und Vorschau
- Gültigkeit von Nachweisen und Fristenüberwachung
- Meldestelle (Formular, security.txt) mit Zuordnung über SBOM und Fristen nach Art. 14, weil diese Pflicht bereits gilt

### Phase 3: PO-Dialog und KI

- Geführtes Tailoring mit allen drei Stufen der Kompetenz-Ampel
- GraphRAG; KI-Vorschläge beim Einlesen, Verknüpfen und Erklären
- KI formuliert Anforderungen in der gewünschten Form und leitet neue Formvorlagen aus Beispielen des Teams ab
- Agentischer Assistent, über den MCP-Server zuerst nur lesend
- `advisory`-Kommentare in Pull Requests, Overlay-Oberfläche, volles Dashboard

### Phase 4: Ausbau

- Komfort-Adapter: Azure-DevOps-Extension, Jira, Confluence, ReqIF/DOORS, codebeamer, MBSE/SysML
- Import von PDFs und Bildern mit Bestätigungs-Workflow; E-Mails als Quelle
- SLSA/in-toto-Prüfung, OSCAL-Import und -Export
- Schreibende Aktionen des Assistenten über MCP, immer mit Bestätigung
- Finanzsicht
- Weitere Regelwerke: DORA, NIS2, EU AI Act

**Erfolgskriterium:** Bei einer realen Änderung zeigt die Schicht korrekt, was betroffen ist, was mit Beleg unberührt bleibt und was ein Mensch entscheiden muss. Geprüft wird das, indem das Security-Team dieselbe Änderung unabhängig bewertet. Jede Abweichung ist ein Befund, vor allem jedes Element, das die Schicht als unberührt einstuft, das Security-Team aber als betroffen.

---

## 23. Risiken und Schutzregeln

| Risiko | Gegenmaßnahme |
|---|---|
| **Adapter-Verzettelung** | Erst *einen* generischen Webhook-, REST- und CLI-Adapter bauen; er reicht für kurze Pipeline-Skripte in fast jedem System. Komfort-Adapter erst bei echtem Bedarf. |
| **OSCAL-Purismus** | Nicht das verschachtelte NIST-JSON in jedes interne Feld pressen. Innen schlank bleiben, volles OSCAL nur für Import und Export. |
| **Perfektionismus vor dem ersten Durchstich** | Nicht monatelang am vollständigen Katalog sitzen; erst 15 bis 25 Bausteine an einem Produkt testen. |
| **Fehlalarme und Halluzinationen der KI** | Ohne Vorfilter und festen Katalogstand liefert RAG unbrauchbares Rauschen. Deshalb Struktur zuerst, Lesen vor Schreiben, `advisory` vor `blocking`. |
| **Unvollständige Verknüpfung** | Die Engine behauptet „unberührt“ nur bei vollständiger Verknüpfung; alles andere erscheint gesammelt als „nicht beurteilbar“ ([8.3](#83-bewertungsregeln)). Die Lücken sind im Dashboard sichtbar. |
| **Pflegeaufwand des Katalogs** | Klein anfangen, Bausteine wiederverwenden, Änderungen per Pull Request mit Review; das Security-Team pflegt einmal für alle Produkte. |
| **Falsches Vertrauen in die Ampel** | Die Schicht erklärt kein Produkt für konform; Grün heißt belegt und von Menschen bestätigt (H7). |
| **Sicherheit der eigenen Werkzeugkette** | Siehe die folgenden Punkte. |

**Fallen in der Werkzeugkette:**
- **Trivy:** Nach der Kompromittierung der Lieferkette im März 2026 (`CVE-2026-33634`) Releases und GitHub Actions **nicht über Versions-Tags, sondern fest auf einen vollen Commit-SHA pinnen**.
- **Dependency-Track:** Version 4 erreicht Ende Dezember 2026 das Support-Ende. Für neue Installationen direkt **v5** einplanen (PostgreSQL 14+, nur als Container).
- **Azure DevOps:** Die inoffizielle Dependabot-Extension (`tingle-software.dependabot`) wird nicht mehr gepflegt und sollte vermieden werden.
- **Metasploit in CI/CD:** Keine aktiven Exploitation-Frameworks automatisiert in Compliance-Pipelines laufen lassen. Stattdessen defensive Werkzeuge wie OWASP ZAP, OpenSCAP, Trivy und Semgrep.

---

# Anhang

## Anhang A: Glossar

| Begriff | Einfache Erklärung |
|---|---|
| **Annahme** (`Assumption`) | Aussage über das Produkt, auf der eine Entscheidung beruht, z. B. „keine Fernschnittstelle“. Im Modell eine prüfbare Bedingung über Fakten. |
| **Auslegung** (`Interpretation`) | Eigener Anspruch zu einer Produkteigenschaft, z. B. CRA-Klasse oder Sicherheitsstufe, mit Begründung und Entscheidung. |
| **Fakt** (`Fact`) | Beobachtete oder angegebene Eigenschaft des Produkts, mit der Ebene, aus der sie stammt (angegeben, dokumentiert, gebaut). |
| **Katalogstand** (`CatalogRelease`) | Unveränderlicher, getaggter Stand des Anforderungskatalogs; jede Produktversion hängt an genau einem. |
| **Headless Compliance Sidecar** | Ein „Beiwagen“ ohne eigenen Arbeitsort, der sich mit normierten Steckdosen (Ports & Adapters) neben vorhandene Werkzeuge hängt. |
| **OSCAL-Prinzip** | Regelbuch, Produktauswahl und Nachweise sauber trennen und per ID verbinden statt kopieren. |
| **Profile Resolution** | Automatisch ausrechnen, welche Regeln *für genau dieses Produkt* gelten und was nach einem Katalog-Update oder einer neuen Sicherheitsstufe neu oder anders ist. |
| **Anforderungssatz** | Alle Anforderungen, die für eine Produktversion gelten. Die Profile Resolution rechnet ihn aus Katalogstand, Fakten und Sicherheitsstufe aus ([7.7](#77-die-sicherheitsstufe-als-steuergröße)). Entspricht in OSCAL einem aufgelösten Profil, im codebeamer-Lastenheft der Auswahl einer Stufe. |
| **Lastenheft / Pflichtenheft** | Lastenheft: was der Auftraggeber fordert, ohne die Lösung vorzugeben. Pflichtenheft: wie der Auftragnehmer die Forderungen umsetzt. In codebeamer `REQBK` und `SPECBK` ([D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)). |
| **Epic / User Story / Akzeptanzkriterien** | Anforderungsarten aus Scrum: Ein Epic bündelt ein Thema, eine User Story beschreibt einen Nutzen („Als … möchte ich …, damit …“), Akzeptanzkriterien sagen, wann sie erfüllt ist. |
| **Anforderungsart / Formvorlage** | Die Form, in der ein Team eine Anforderung braucht, z. B. Pflichtenheft-Item, User Story oder Testfall. Die Formvorlage erzeugt sie aus dem Katalog-Baustein; der Inhalt bleibt derselbe ([11.6](#116-anforderungsarten-ein-baustein-viele-formen)). |
| **OSLC / Suspect Link** | Faden zu fremden Werkzeugen; ändert sich vorne etwas, erscheint hinten ein Hinweis „Kurz nachprüfen!“. |
| **ReqIF / MBSE (SysML)** | Standardformate aus dem Systems Engineering zum Austausch von Lastenheften und formalen Systemmodellen. |
| **CEL / OPA (Rego)** | Klare Maschinen-Regeln: CEL für einfache Ja/Nein-Formeln, OPA für tiefe Prüfungen von Code, Cloud und Konfiguration. |
| **Policy-as-Code** | Regeln als maschinenlesbarer, versionierter Code statt als Text; im Konzept CEL und OPA/Rego. |
| **Compliance-as-Code** | Der ganze Anforderungskatalog als Code in Git, geändert nur über Pull Request, Review und Tag. |
| **Architecture Drift** | Wenn der echte Code oder Betrieb (gebaut) vom gezeichneten Plan (dokumentiert) abweicht. |
| **CycloneDX / SPDX** | Digitale Zutatenliste (SBOM) aller Software-Komponenten und Abhängigkeiten. |
| **VEX** | Beipackzettel zur SBOM: „Sind wir von dieser Lücke wirklich betroffen, und wenn nein, warum?“ (`not_affected`, `affected`, `fixed`, `under_investigation`). Im Modell wird die Begründung eine Annahme. |
| **in-toto / SLSA** | Kryptografischer Herkunftsnachweis, dass ein Build unverfälscht aus einer bestimmten Pipeline stammt. |
| **SARIF / EPSS** | Einheitsformat für Scanner-Befunde (SARIF) und Wahrscheinlichkeit einer aktiven Ausnutzung (EPSS). |
| **GraphRAG** | Erst in Datenbank und Graph genau filtern, dann die KI *nur* in diesem Ausschnitt lesen und zitieren lassen. |
| **RDPS** | *Remote Data Processing Solution*: Datenfernverarbeitung, z. B. eine Cloud-API, die für die Funktion eines Produkts nötig ist und mit unter den CRA fällt. |
| **RDP / CVD** | Responsible Disclosure Policy bzw. Coordinated Vulnerability Disclosure: veröffentlichte Regeln, wie Schwachstellen gemeldet und bearbeitet werden. |
| **PSIRT** | Product Security Incident Response Team: bearbeitet Schwachstellenmeldungen und Sicherheitsvorfälle zu Produkten. |
| **SL-C** | Security Level Capability nach IEC 62443: Sicherheitsstufe, die ein Produkt technisch erreichen kann. Sie sagt, gegen welchen Angreifer es schützt: **1** Versehen und Zufall; **2** Absicht mit einfachen Mitteln; **3** Absicht mit ausgefeilten Mitteln, mittleren Ressourcen und Fachwissen über Industrieanlagen; **4** wie 3, aber mit erheblichen Ressourcen und hoher Motivation. Im Modell die Auslegung `security_level`, gestützt auf Annahmen und Fakten und festgelegt durch einen Menschen (H7). Wie sie entsteht und welchen Anforderungssatz sie steuert: [7.7](#77-die-sicherheitsstufe-als-steuergröße); Beispiel in [7.9](#79-beispiel-ein-produktstand) und [8.5](#85-durchgespielt). Davon zu unterscheiden sind **SL-T**, die Zielstufe einer Zone beim Betreiber, und **SL-A**, die im Betrieb erreichte Stufe. Im codebeamer-Lastenheft die Auswahl „Security-ready“ oder „Certified according to IEC 62443-4-2 Level 1–4“ ([D.2](#d2-aufbau-des-pflichtenhefts-und-entsprechung-im-datenmodell)). |
| **Penetrationstest** | Security-Experten greifen das Produkt gezielt an, um auch unbekannte Lücken zu finden (IEC 62443-4-1 SVV-4). Prüfmaßnahme, ab SL-C 3 Pflicht ([Kapitel 12](#12-bündeln-der-werkzeugkasten)). |
| **Schwachstellen-Scan** (CVE-Scan) | Ein Werkzeug gleicht die Komponenten automatisch mit Listen bekannter Schwachstellen (CVE) ab. Ersetzt keinen Penetrationstest. |
| **Kompetenz-Ampel** | Legt je Produktfrage fest, ob der PO selbst entscheidet (grün), einen KI-Vorschlag bestätigt (gelb) oder das Security-Team entscheidet (rot). |
| **Security by Design** | Sicherheit von Anfang an mitplanen statt am Ende anbauen, auf Grundlage einer Risikobewertung (CRA Art. 13, Anhang I, Teil I, Nr. 1; IEC 62443-4-1, Praktik 3). |
| **Secure by Default** | Auslieferung mit sicherer Standardkonfiguration und der Möglichkeit, in den Originalzustand zurückzusetzen (CRA Anhang I, Teil I, Nr. 2 Buchst. b). Im Pflichtenheft: 12.3.4 Secure by default und 12.18.6 Reset to factory settings ([D.5](#d5-security-begriffe-aus-kapitel-12-security-features)). |
| **Defense in Depth** | Mehrere Schutzschichten hintereinander, damit ein einzelner Fehler nicht ausreicht (IEC 62443-4-1 SD-2). |
| **Privacy by Design** | Datenschutz von Anfang an mitplanen, z. B. nur nötige Daten verarbeiten (DSGVO Art. 25; CRA Anhang I, Teil I, Nr. 2 Buchst. g). |
| **Monitoring** | Hat im Konzept drei Bedeutungen: Das Produkt überwacht sicherheitsrelevante Aktivitäten (CRA Anhang I, Teil I, Nr. 2 Buchst. l); Komponenten werden laufend auf neue Schwachstellen überwacht (Anhang I, Teil II); die Schicht überwacht laufend den Compliance-Stand. |
| **Continuous Compliance** | Konformität laufend überwachen und bei jeder Änderung neu bewerten, statt sie einmal vor dem Audit zu erheben. |
| **Shift Left** | Sicherheits- und Compliance-Fragen so früh wie möglich im Projekt klären. |
| **DevSecOps** | Sicherheit als fester Teil von Entwicklung, Build und Auslieferung. |
| **Human in the Loop** | Die Maschine schlägt vor, ein Mensch entscheidet verbindlich. |
| **Least Privilege** | Jeder Zugriff nur mit den Rechten, die er wirklich braucht. Im Pflichtenheft: 12.3.1; verwandt ist Least Functionality, 12.3.2 ([D.5](#d5-security-begriffe-aus-kapitel-12-security-features)). |
| **SPDLC** | Secure Product Development Lifecycle: sicherer Entwicklungsprozess über den ganzen Lebenszyklus eines Produkts (IEC 62443-4-1). Im Pflichtenheft: 12.2.1; die SPDLC-Checkliste ist Basis von [Kapitel 17](#17-die-bestehende-checkliste-als-basis). |
| **Produkt mit digitalen Elementen** | Software- oder Hardwareprodukt samt seiner Datenfernverarbeitung (RDPS), auch separat in Verkehr gebrachte Komponenten; der Geltungsbereich des CRA (Art. 3 Nr. 1). Im Pflichtenheft definiert in 16.10.59 ([D.7](#d7-definitionen-aus-item-161059)). |
| **Support-Zeitraum** | Zeitraum, in dem der Hersteller Schwachstellen behandelt und Sicherheitsupdates liefert. Er wird vor dem Inverkehrbringen festgelegt (CRA Art. 13 Abs. 8). Im Modell eine Auslegung (`Interpretation`); im Pflichtenheft 12.17.3 mit den Kriterien zur Festlegung ([D.5](#d5-security-begriffe-aus-kapitel-12-security-features)). |
| **Konformitätsbewertung** | Verfahren, mit dem der Hersteller nachweist, dass das Produkt die Anforderungen erfüllt; Grundlage der EU-Konformitätserklärung und der CE-Kennzeichnung. Im Pflichtenheft: 13.4.1.1 ([D.6](#d6-rechtliche-begriffe-aus-kapitel-13-legal-constraints)). |
| **Wesentliche Funktionen** (Essential Functions) | Funktionen, die Gesundheit, Sicherheit, Umwelt und Verfügbarkeit der gesteuerten Anlage erhalten. Sicherheitsmaßnahmen dürfen sie nicht beeinträchtigen (IEC 62443; CRA Anhang I, Teil I, Nr. 2 Buchst. h). Im Pflichtenheft: 12.13.8 ([D.5](#d5-security-begriffe-aus-kapitel-12-security-features)). |
| **Zonen und Conduits** | Modell aus IEC 62443: Assets mit gleichen Sicherheitsanforderungen bilden eine Zone; Conduits sind die kontrollierten Kommunikationswege zwischen Zonen. Im Pflichtenheft: 12.19.6 und Definition in 16.10.59 ([D.7](#d7-definitionen-aus-item-161059)). |

Wie diese Begriffe im Konzept umgesetzt sind, zeigt die [Einordnung in Kapitel 6](#einordnung-in-bekannte-prinzipien-und-fachbegriffe). Begriffe aus dem Pflichtenheft in codebeamer stehen mit Fundstelle im JSON-Export in [Anhang D](#anhang-d-begriffe-aus-dem-codebeamer-export).

---

## Anhang B: Regulierungskalender

Stand Dezember 2026.

| Datum | Regelwerk / Meilenstein | Bedeutung für das Produkt |
|---|---|---|
| **17. Jan. 2025** *(in Kraft)* | **DORA** `(EU) 2022/2554` | Finanzsektor im laufenden Prüfbetrieb (inkl. Informationsregister RoI, 4h/24h-Incident-Meldungen, 19 kritische CTPPs seit Dez. 2026). |
| **27. Jul. 2026** *(veröffentlicht)* | **CRA-Leitlinie** `C(2026) 5252` | Klärt Abgrenzung für Banken/Cloud: Browser-SaaS = DORA; installierbare Apps + deren API-Layer (RDPS) & eigener PaaS-Code = CRA. |
| **11. Sep. 2026** *(in Kraft)* | **CRA Art. 14** (Meldepflichten) | Aktiv ausgenutzte Schwachstellen meldepflichtig (24h Frühwarnung, 72h Meldung, Abschlussbericht über ENISA-Plattform). |
| **2. Dez. 2027** *(kommender Termin)* | **EU AI Act** (Annex III) | Eigenständige Hochrisiko-KI-Systeme (nach Digital-Omnibus-Verschiebung). |
| **11. Dez. 2027** *(kommender Termin)* | **CRA Vollpflichten** `(EU) 2024/2847` | Volle Geltung aller Herstellerpflichten (Bußgelder nach Art. 64 bis 15 Mio. € bzw. 2,5 % Jahresumsatz für Kern-/Meldepflichten). |

---

## Anhang C: Begriffe aus den Vorgängerdokumenten

Dieses Dokument ersetzt die „Grundidee“ und das „Master-Konzept: Headless Compliance Sidecar“. Die Tabelle zeigt, wo deren Begriffe hier wiederzufinden sind.

**Datenmodell**

| Grundidee | Master-Konzept | Gesamtkonzept |
|---|---|---|
| Vorgabe (Gesetz, Norm, Konzernrichtlinie) | `LegalSource` | `Source` + `Clause` ([7.2](#72-knotentypen)) |
| Anforderung, Checklistenpunkt | `GenericRequirement` | `Requirement` (Katalog-Anforderung) |
| – | `CatalogRelease` (Baseline) | `CatalogRelease` (Katalogstand) + `pins` |
| Produkt | `ProductProfile` | `ProductVersion` + `ProductRequirement` |
| Eigene Auslegung (Kritikalität, Sicherheitsstufe, Support-Zeitraum) | `class` in `compliance.yaml`; sonst nicht abgebildet | `Interpretation` |
| Annahme | `Assumption` (PO-Antwort oder VEX) | `Assumption` mit `condition_cel`, `kind`, `state` |
| Fakten aus Dokumentation und Code (implizit) | As-Documented, As-Built | `Fact` mit `truth_level` |
| Architektur-Element (inkl. Datenspeicher) | `ArchElement` (ohne Datenspeicher) | `ArchElement` mit `kind = datastore` |
| Umsetzung (Epics, Code) | `WorkItem`, `Artifact` | `WorkItem`, `Artifact` |
| Nachweis | `Evidence` | `Evidence` mit Gültigkeit und `about` |
| Änderung | `ChangeEvent` (CloudEvent) | `ChangeEvent` |
| Betroffen / unberührt / nicht entscheidbar | `ComplianceVerdict` | `Assessment` mit `affected` / `unaffected` / `undecidable` |
| Entscheidung, Freigabe | Audit-Trail | `Decision` + Audit-Protokoll |
| Herkunft (Prinzip 2) | Referenzieren statt Kopieren, SHA-256 | Herkunft an jedem Knoten und jeder Kante ([7.3](#73-herkunft-und-version)) |

**Kanten und Status**

| Master-Konzept | Gesamtkonzept | Warum geändert |
|---|---|---|
| `derived_from` (`GenericRequirement → LegalSource`) | `derived_from` (`Requirement → Clause`) | Verweis auf die genaue Textstelle |
| `inherits` | `pins` + `instantiates` | Produktversion → Katalogstand und Produkt-Anforderung → Katalog-Anforderung getrennt |
| `decided_by` | `justified_by` + `relies_on` + `Decision` | Die Begründung läuft über Auslegung und Annahme; wer entschieden hat, ist eine eigene `Decision` |
| `applies_to`, `implemented_by`, `evidenced_by` (ab `GenericRequirement`) | dieselben Kanten ab `ProductRequirement` | Zuordnung, Umsetzung und Nachweis gelten je Produktversion, nicht für den Katalog-Baustein |
| `attests` | `about` mit `attests = true` | Jeder Nachweis sagt, worüber er etwas aussagt |
| `breaks_assumption` | `Assessment` mit `state = affected` und Verknüpfungsstatus `broken` | Bruch ist ein Bewertungsergebnis mit Beleg |
| – | `scoped_to` | Zuordnung zur Produktversion fehlte |
| Link-Status `unaffected` | entfällt als Verknüpfungsstatus; `Assessment` mit `unaffected` und Beleg | „Unberührt“ nur mit Beleg (H5) |

**Struktur**

| Grundidee | Master-Konzept | Gesamtkonzept |
|---|---|---|
| Die Idee in einem Satz, sieben Säulen (entfallen) | Kernidee, Leitmotiv | Die Idee wird in [Kapitel 5](#5-die-kernidee-die-begründung-wird-zu-daten) aus dem Problem abgeleitet; Kurzfassung am Anfang |
| Auf einen Blick | – | [Kapitel 9](#9-das-lösungsschema) (Lösungsschema) |
| Teil A: Das Problem | A. Problem, Vision, Markt | Teil A (P1 bis P11) |
| Prinzipien 1 bis 6, Leitgedanke | B. Sieben Architektur-Prinzipien | [Kapitel 6](#6-leitprinzipien) (G1 bis G10) |
| 3. Datenmodell | C. Master-Matrix, E. Mini-Ontologie | [Kapitel 7](#7-das-datenmodell) |
| 4. Bewertungs-Engine | F. Verlinkung, G. Änderungsmanagement | [Kapitel 8](#8-die-bewertungs-engine) |
| – | D. Zielarchitektur | [Kapitel 10](#10-architektur-im-überblick) |
| Prinzip 1 (Verbinden und Bündeln), Prinzip 6 (Quellen) | J. Schnittstellen und Toolchain | Kapitel [11](#11-verbinden-in-beide-richtungen) und [12](#12-bündeln-der-werkzeugkasten) |
| 5. Architektur und CRA | F. Drei Wahrheits-Ebenen | [Kapitel 13](#13-architektur-und-cra-verbinden) |
| 7. KI und Automatisierung | I. KI- und GraphRAG-Strategie | [Kapitel 14](#14-ki-und-automatisierung) |
| 6. Traceability sichtbar machen | (Rollen-Sichten in H) | [Kapitel 15](#15-dashboard-ansichten-und-export) |
| – | K. Tech-Stack | [Kapitel 16](#16-technik) |
| 8. Checkliste, 9. Phasen, 10. Rollen, 11. Beispiel | H. PO-Tailoring und Rollen | Teil F |
| 12. Abgrenzung, 13. Erster Schritt | A. Markt, L. Roadmap, M. Risiken | Teil G |
| – | N. Glossar, O. Kalender | Anhang A und B |

---

## Anhang D: Begriffe aus dem codebeamer-Export

Viele Begriffe dieses Konzepts gibt es im Unternehmen bereits, im generischen Pflichtenheft in codebeamer. Dieser Anhang sammelt sie und nennt zu jedem Begriff, wo er im Export steht. Gliederungsnummer und codebeamer-ID führen zum Original-Item.

> **Hinweis:** Die Exporte sind interne Unternehmensdaten. Vor einer Weitergabe nach außen ist dieser Anhang zu entfernen. Personenbezogene Angaben aus dem Export sind bewusst nicht übernommen.

### D.1 Quelle und Lesart der Fundstellen

| Angabe | Wert |
|---|---|
| Dateien | `codebeamer_90115_cra_eu.json`, kurz **`cra_eu`**: Fokus-Export mit Security Features, Legal Constraints und allen weiteren Items mit CRA-Bezug (530 Items). `codebeamer_90115_full.json`, kurz **`full`**: das ganze Pflichtenheft (2.718 Items). |
| System und Tracker | codebeamer 3.2.0.1, Projekt Generic_Library, Tracker 90115 „Specification Book PH“ (Schlüssel `SPECBK`) |
| Exportstand | 28.12.2026 (`source.exportedAt`), über die codebeamer REST API v3 |
| Kapitel 12 „Security Features“ | `cra_eu` → `sections[0]` (Wurzel-ID 56655, 165 Items) |
| Kapitel 13 „Legal Constraints“ | `cra_eu` → `sections[1]` (Wurzel-ID 56689, 358 Items) |
| CRA-Items außerhalb dieser Kapitel | `cra_eu` → `additionalCraItems` (7 Items) |
| Felder und Status im ganzen Pflichtenheft | `full` → `items[]` und `statistics` |

**So sind die Tabellen zu lesen.** Bei Items stehen Gliederungsnummer, codebeamer-ID (mit Link) und Status zum Exportzeitpunkt. Die CRA-Spalte stammt aus dem Item-Feld `craMapping`:
- **zitiert** (`explicit`): Der Item-Text nennt die CRA-Stelle selbst.
- **abgeleitet** (`derived`): Die Stelle wurde inhaltlich zugeordnet, mit der Konfidenz hoch, mittel oder niedrig.

Laut Export sind alle Zuordnungen Vorschläge, bis Security und Recht sie bestätigen (`craMapping.reviewStatus`).

Kurzformen der CRA-Stellen: `I.1` steht für CRA Anhang I, Teil I, Nr. 1 und `I.2.b` für Anhang I, Teil I, Nr. 2 Buchst. b. `II.5` steht für Anhang I, Teil II, Nr. 5. `Art13` steht für Art. 13 und `AnnexII` für Anhang II.

### D.2 Aufbau des Pflichtenhefts und Entsprechung im Datenmodell

Das Pflichtenheft in codebeamer arbeitet schon nach dem Muster dieses Konzepts. Es gibt einen generischen Katalog, das Lastenheft wählt daraus aus, und das Projekt passt die Auswahl an. Was fehlt, sind die Begründung als Daten, prüfbare Annahmen und die automatische Bewertung von Änderungen. Lasten- und Pflichtenheft sind im Konzept zwei von mehreren Anforderungsarten, die aus demselben Katalog entstehen; andere Teams bekommen dieselben Bausteine z. B. als Epics und User Stories ([11.6](#116-anforderungsarten-ein-baustein-viele-formen)).

| Begriff im Export | Bedeutung | Fundstelle | Entspricht im Gesamtkonzept |
|---|---|---|---|
| **Generic Library** / **Specification Book** (`SPECBK`) | Generisches Pflichtenheft des Unternehmens. Für jedes Projekt wird daraus ein eigenes Specification Book erzeugt. | `cra_eu` → `source.project`, `source.tracker`; Item 12.2.2 · [487665](https://balluff.codebeamer.com/issue/487665) | Katalog-Anforderungen (`Requirement`) und Katalogstand (`CatalogRelease`), [7.2](#72-knotentypen) |
| **Requirements Book** (`REQBK`) | Vorgelagertes Lastenheft. Dort werden Merkmale des Produkts gewählt, und diese bestimmen, welche Items ins Pflichtenheft kommen. | `full` → `items[].derivedFrom[].tracker` (alle 3.554 Verweise zeigen auf `REQBK`) | Angaben zum Produkt (`Fact` mit `truth_level = declared`) und Auslegungen (`Interpretation`) |
| **Security-ready / Certified according to IEC 62443-4-2 Level 1–4** | Wahl der Sicherheitsstufe im Lastenheft, je Stufe als „Security-ready“ oder „Certified“. Sie steuert, welche Security-Items gelten. | `derivedFrom` der Security-Items, z. B. 12.3.4 · [487699](https://balluff.codebeamer.com/issue/487699): REQBK 308759, 276087, 276088, 308760 (Security-ready, Level 1–4) und 308761 bis 308764 (Certified, Level 1–4) | `Interpretation` „Sicherheitsstufe“ (SL-C, Anhang A) mit `assurance` = `ready` oder `certified`; Anforderungssätze je Stufe in [7.7](#77-die-sicherheitsstufe-als-steuergröße) |
| **derivedFrom** (in codebeamer „subjects“) | Verweis nach oben: aus welcher Lastenheft-Auswahl ein Item stammt. Oft gibt es mehrere Einträge, z. B. alle Sicherheitsstufen, für die das Item gilt (565 Items haben mehr als einen). | `full` → `items[].derivedFrom`; `cra_eu` → `notes[1]` | Anwendbarkeitsregel (`applicability_cel`). **Nicht** dasselbe wie `derived_from` im Modell, das auf die Rechtsquelle zeigt; dem entsprechen im Export `references` und `craMapping`. |
| **AND_Logic** | Zusätzliche Bedingung: Das Item gilt nur, wenn auch diese Merkmale gewählt sind, z. B. „Functional Safety“ oder „Explosion Hazardous Areas“. 33 der 38 Werte sind Titel von Lastenheft-Items. | `full` → `items[].fields.AND_Logic` (265 Items) | Anwendbarkeitsregel mit UND-Verknüpfung, als CEL-Bedingung |
| **Generic content. Do not change!** | Kennzeichnet einen verbindlichen Baustein, der im Projekt unverändert bleibt. | Textmarker in `items[].text` (1.058 Items im ganzen Pflichtenheft, 20 in Kapitel 12) | Katalog-Anforderung, die ohne Anpassung übernommen wird |
| **This item must be adapted to your project** | Kennzeichnet einen Baustein, den das Projekt anpassen muss; nur der Titel bleibt. | Textmarker in `items[].text` (317 Items, davon 83 in Kapitel 12) | Produkt-Anforderung (`ProductRequirement`) mit Auslegung und Begründung |
| **Editable** / **Noneditable item** | Ja/Nein-Felder: Darf das Item im Projekt geändert werden? | `full` → `items[].fields.Editable` (1.533 Ja, 1.145 Nein) und `fields.Noneditable item` | Trennung von Katalog und Produktauswahl (OSCAL-Prinzip) |
| **Security Workshop** | Workshop, in dem das Projektteam die generischen Security-Items an das Projekt anpasst oder streicht. | `cra_eu` → `sections[0]` → 12.2.2 · [487665](https://balluff.codebeamer.com/issue/487665) · In Review | Geführtes PO-Tailoring mit Kompetenz-Ampel ([19.1](#191-geführtes-po-tailoring-mit-kompetenz-ampel)) |
| **Traceability** (downstream) | Verweise nach unten: produktspezifische Spezifikationen, Testfälle, Architektur und Change Requests. | Item-Feld `traceability` (`downstreamCount`, `byTracker`, `productSpecificationsIds`); `cra_eu` → `notes[3]` | `instantiates` (Produkt- zu Katalog-Anforderung), `implemented_by`, `evidenced_by` ([7.4](#74-kantentypen)) |
| **references** | Im Item-Text gefundene EU-Rechtsakte, mit Textbeleg und CELEX-Link. | Item-Feld `references`; `cra_eu` → `notes[4]` | `derived_from` zur Rechtsquelle (`Requirement` → `Clause`) |

### D.3 Felder, Status und Auswertungen

| Begriff im Export | Bedeutung | Fundstelle | Entspricht im Gesamtkonzept |
|---|---|---|---|
| **Status**: Approved, In Review, Specifying, New, On Hold, Rejected, Unset | Bearbeitungsstand eines Items; Unset heißt, kein Status ist gesetzt. Im ganzen Pflichtenheft: 692 Approved, 487 Unset, 408 Rejected, 366 New, 300 Specifying, 251 On Hold, 214 In Review. | `full` → `statistics.byStatus`; `cra_eu` → `summary.byStatus` | Lebenszyklus `Requirement.status` ([7.5](#75-zustände)), ungefähr so: New, Specifying, In Review → `draft`; Approved → `active`; Rejected → `deprecated`, bei Verschiebung in einen anderen Tracker `superseded` |
| **Reason for rejection** / **Reason for on hold** | Begründung beim Ablehnen oder Zurückstellen, z. B. „Moved to Component tracker“ (84 Items) oder „too detailed for a specbook“. | `full` → `fields.Reason for rejection` (374 Items) und `fields.Reason for on hold` (203 Items) | Entscheidung (`Decision`) mit Begründung |
| **Verification Responsible** | Wer die Erfüllung prüft und wie tief: Developer Test (I0), 4 Eyes Developer Test (I1), PQD (I2). | `full` → `fields.Verification Responsible` (2.406 Items, davon 2.398 mit PQD (I2)) | Wer einen Nachweis (`Evidence`) erbringt und bestätigt |
| **Testability** | Art des Nachweises: Test Case, Checklist DQ, Checklist Dev, not testable. | `full` → `fields.Testability` (62 Items) | Art des Nachweises (`Evidence`) |
| **Target Group** | Zuständige Gruppen als interne Kürzel, z. B. DQ, PM, PQ, SPM TEC. | `full` → `fields.Target Group` (825 Items) | Rollen-Sichten ([19](#19-für-jede-rolle-auf-knopfdruck)) |
| **legalSpecification** / **mentionsCRA** | Kennzeichen: Das Item ist eine rechtliche Vorgabe (291 Items) oder nennt den CRA (35 Items). | `cra_eu` → `summary.legalSpecification`, `summary.mentionsCRA`; Item-Feld `legalSpecification` | Quelle mit `authority_tier = binding_law` |
| **craMapping** (`explicit`, `derived`, `reviewStatus`) | Zuordnung eines Items zu CRA-Stellen, zitiert oder abgeleitet mit Konfidenz. Status jeweils „Vorschlag – fachlich zu bestätigen (Security/Recht)“. | Item-Feld `craMapping`; `cra_eu` → `notes[5]` | `derived_from` mit Herkunft; gilt erst nach Bestätigung (Vorschlag mit Bestätigung, [8.6](#86-wer-entscheidet-was)) |
| **craCoverage** | Abdeckung je CRA-Stelle mit Urteil und der Zahl aktiver und freigegebener Items. | `cra_eu` → `craCoverage` | Abdeckungs-Ansicht im Dashboard ([15](#15-dashboard-ansichten-und-export)) |
| **sourceQualityFindings** | Auffälligkeiten im Quelltracker, z. B. veraltete Angaben oder falsche Aktennummern. | `cra_eu` → `sourceQualityFindings` (5 Befunde) | Konsistenzprüfungen der Engine; offene Punkte mit Verantwortlichen |

### D.4 Lücken laut Abdeckungsmatrix

Alle anderen Stellen aus CRA Anhang I und II sowie Art. 13 gelten im Export als abgedeckt, zitiert oder abgeleitet. Lücken und Teilabdeckungen (`cra_eu` → `craCoverage`, jeweils `verdict` und `gapNote`):

| CRA-Stelle | Urteil im Export | Begründung im Export (übersetzt) |
|---|---|---|
| **Art. 14** Meldepflichten | Lücke im Tracker (0 aktive Items) | Frühwarnung nach 24 h, Meldung nach 72 h und Abschlussbericht sind im Tracker nicht abgebildet. Möglicherweise sind sie als Prozess außerhalb des Pflichtenhefts geregelt; das ist zu klären. |
| **II.5** CVD-Policy | nur indirekt | Keine eigene Anforderung, nur die Kontaktstelle (12.17.1) und ein Sammelverweis auf den SPDLC |
| **II.4** Behobene Schwachstellen offenlegen | teilweise | Nur Metadaten mit Advisory-Links (12.11.12); keine Anforderung, behobene Schwachstellen öffentlich zu machen |
| **II.2** Schwachstellen beheben, Sicherheitsupdates getrennt | teilweise | Laut Export fordert kein Item die Trennung von Sicherheits- und Funktionsupdates. *Abweichung:* Item 12.11.12.3 · [2256049](https://balluff.codebeamer.com/issue/2256049) (Status New) fordert sie wörtlich („Separate security updates from feature updates“), ist im `craMapping` aber nur I.2.c und II.7 zugeordnet. |
| **I.2.i** Auswirkungen auf andere Geräte und Netze gering halten | teilweise | Nur über Ressourcenmanagement und Netzsegmentierung abgeleitet |

Die Lücke bei Art. 14 deckt sich mit [P8](#p8-schwachstellenmeldungen-haben-keinen-festen-weg) und dem ergänzten Meldeprozess in [17.2](#172-die-ergänzten-punkte).

### D.5 Security-Begriffe aus Kapitel 12 (Security Features)

Fundstelle aller Zeilen: `cra_eu` → `sections[0]`.

| Begriff | Erklärung | Nr. · ID · Status | CRA |
|---|---|---|---|
| **Secure Product Development Lifecycle** (SPDLC) | Das Produkt wird über den ganzen Lebenszyklus nach einem sicheren Entwicklungsprozess entwickelt und betreut, konform zu CRA und IEC 62443-4-1. | 12.2.1 · [634846](https://balluff.codebeamer.com/issue/634846) · In Review | zitiert: CRA allgemein; abgeleitet: I.1 (mittel), II.1 bis II.8 (niedrig bis mittel) |
| **Least Privilege** | Jede Instanz (Prozess, Benutzer usw.) erhält nur Zugriff auf die Informationen und Ressourcen, die sie für ihren Zweck braucht. | 12.3.1 · [276094](https://balluff.codebeamer.com/issue/276094) · In Review | abgeleitet: I.2.d, I.2.k (mittel) |
| **Least Functionality** | Das Produkt enthält nur Funktionen, Schnittstellen, Konten und Werkzeuge, die es wirklich braucht. | 12.3.2 · [2250521](https://balluff.codebeamer.com/issue/2250521) · In Review | zitiert: I.2.b; abgeleitet: I.2.j (hoch). Laut Export passt inhaltlich I.2.j besser. |
| **Nicht benötigte Funktionen ab Werk aus** (Non-essential functionality is disabled by default) | Funktionen, Ports, Protokolle und Dienste, die für die Kernfunktion nicht nötig sind, sind ab Werk deaktiviert; ein Admin kann sie einschalten. | 12.3.3 · [276142](https://balluff.codebeamer.com/issue/276142) · Specifying | zitiert: I.2.b; abgeleitet: I.2.j (hoch) |
| **Secure by Default** | Sichere Standardwerte für alle sicherheitsrelevanten Einstellungen; nicht benötigte Funktionen, Dienste und Schnittstellen sind aus. | 12.3.4 · [487699](https://balluff.codebeamer.com/issue/487699) · In Review | zitiert: I.2.b, I.2.j |
| **Fail Securely** | Bei Fehlern bleibt das Produkt in einem sicheren Zustand, ohne unkontrolliertes Verhalten, unbefugten Zugriff oder Datenverlust. | 12.3.5 · [551191](https://balluff.codebeamer.com/issue/551191) · New | abgeleitet: I.2.k (mittel), I.2.h (niedrig) |
| **Sichere Ersteinrichtung** (Secure Setup Before First Use) | Vor dem ersten Betrieb führt das Produkt durch eine Pflicht-Einrichtung der wichtigsten Schutzfunktionen. | 12.3.6 · [2250489](https://balluff.codebeamer.com/issue/2250489) · New | zitiert: Anhang I, I.2.d; abgeleitet: I.2.b (hoch) |
| **Auslieferung ohne aktive Anmeldung** (Delivery without any active login) | Bei Auslieferung sind alle Benutzer abgemeldet. | 12.5.5 · [487700](https://balluff.codebeamer.com/issue/487700) · On Hold | abgeleitet: I.2.b, I.2.d (hoch) |
| **Nichtabstreitbarkeit** (Non-repudiation) | Das Produkt kann belegen, dass ein bestimmter Benutzer eine bestimmte Aktion ausgeführt hat. | 12.7.4 · [541160](https://balluff.codebeamer.com/issue/541160) · In Review | abgeleitet: I.2.l (mittel) |
| **Prüfbarkeit der Sicherheitsfunktionen** (Security functionality verification) | Die Benutzerdokumentation beschreibt, wie man die Sicherheitsfunktionen testet, z. B. mit einer Anmeldung mit falschem Passwort. | 12.11.5 · [541162](https://balluff.codebeamer.com/issue/541162) · In Review | abgeleitet: I.2.f (mittel), II.3 (niedrig) |
| **Keine bekannten Schwachstellen** (No known vulnerabilities) | Das Produkt kommt ohne bekannte ausnutzbare Schwachstellen auf den EU-Markt, und zwar jedes einzelne Exemplar. | 12.11.6 · [538320](https://balluff.codebeamer.com/issue/538320) · In Review | zitiert: I.2.a; abgeleitet: II.1, II.2 (hoch), II.6, Art13 (mittel) |
| **Sicheres Software-Update** (Secure software update) | Vor der Installation prüft das Produkt Echtheit und Unversehrtheit des Updates über dessen digitale Signatur. | 12.11.12.1 · [435607](https://balluff.codebeamer.com/issue/435607) · In Review | zitiert: I.2.c, Art13; abgeleitet: I.2.f, II.7 (hoch) |
| **Automatische Sicherheitsupdates** (Automated Security Updates and Maintenance) | Automatische Sicherheitsupdates sind ab Werk eingeschaltet, getrennt von Funktionsupdates und vor der Installation geprüft. | 12.11.12.3 · [2256049](https://balluff.codebeamer.com/issue/2256049) · New | zitiert: Anhang I; abgeleitet: I.2.c, II.7 (hoch) |
| **Secure Boot** | Vor der Verwendung prüft das Produkt die Integrität der Firmware, Software und Konfiguration, die es für Start und Betrieb braucht. | 12.11.14 · [435606](https://balluff.codebeamer.com/issue/435606) · In Review | abgeleitet: I.2.f (hoch) |
| **Status der Sicherheitskonfiguration** (Security Configuration Status / Reporting) | Ein angemeldeter Benutzer kann den aktuellen Stand der Sicherheitseinstellungen abrufen, je nach Produkt über Oberfläche, REST (JSON) oder Gerätebeschreibungsdatei. | 12.13.6.1 · [648255](https://balluff.codebeamer.com/issue/648255) · New | abgeleitet: I.2.b (mittel) |
| **Komponenteninventar** (Control system component inventory) | Das Produkt meldet seine ID, seine Fähigkeiten und die angeschlossenen Unterkomponenten (IEC 62443-4-2, CR 7.8). | 12.13.7 · [276143](https://balluff.codebeamer.com/issue/276143) · In Review | abgeleitet: II.1 (mittel) |
| **Wesentliche Funktionen** (Essential functions) | Sicherheitsmaßnahmen dürfen keinen Verlust von Schutz-, Steuer- oder Beobachtungsfunktion verursachen (Loss of Protection, Control, View). Definition siehe [D.7](#d7-definitionen-aus-item-161059). | 12.13.8 · [276092](https://balluff.codebeamer.com/issue/276092) · In Review | abgeleitet: I.2.h (hoch) |
| **Netzsegmentierung** (Network segmentation) | Das Produkt lässt sich in segmentierten Netzen betreiben, z. B. mit einstellbarem Standard-Gateway. | 12.14.4 · [541164](https://balluff.codebeamer.com/issue/541164) · In Review | abgeleitet: I.2.i, I.2.j (mittel) |
| **CRA-Benutzerinformationen** (User documentation requirements for CRA) | Das Produkt kommt mit einer ausführlichen Anleitung oder einer Internetadresse dazu, mit den Pflichtangaben nach CRA. | 12.17.1 · [487662](https://balluff.codebeamer.com/issue/487662) · Approved | zitiert: Art13 (Abs. 16 bis 18), AnnexII; abgeleitet: II.6 (hoch), II.1 (mittel) |
| **Kompensierende Gegenmaßnahmen** (Compensating countermeasures) | Erfüllt das Produkt eine Sicherheitsanforderung nur mit einer Maßnahme außerhalb des Produkts, beschreibt die Dokumentation diese Maßnahme. | 12.17.2 · [276093](https://balluff.codebeamer.com/issue/276093) · Approved | abgeleitet: AnnexII (niedrig) |
| **Support-Zeitraum** (Support period) | Wird vor dem Inverkehrbringen festgelegt. Kriterien sind die Erwartung der Nutzer, Art und Zweck des Produkts, einschlägiges EU-Recht, vergleichbare Produkte, die Einsatzumgebung und die Support-Zeiträume der Komponenten. | 12.17.3 · [487725](https://balluff.codebeamer.com/issue/487725) · In Review | zitiert: Art13 (Abs. 8) |
| **Vertrauensanker des Herstellers** (Provisioning product supplier roots of trust) | Schlüssel des Herstellers im Produkt, z. B. zum Entschlüsseln von Firmware und zum Prüfen ihrer Echtheit; das Produkt schützt diese Schlüssel. | 12.18.3 · [505525](https://balluff.codebeamer.com/issue/505525) · In Review | abgeleitet: I.2.f (mittel) |
| **Schutz von Debug-Schnittstellen** (Protect debug interfaces) | Zugänge wie JTAG oder Diagnose- und Testschnittstellen, über die man das Gerät steuern oder Schutzmaßnahmen umgehen kann, werden geschützt. | 12.18.5 · [538329](https://balluff.codebeamer.com/issue/538329) · In Review | abgeleitet: I.2.j (hoch), I.2.d (mittel) |
| **Werksreset** (Reset to factory settings) | Ein Verfahren, mit dem der Benutzer das Produkt zuverlässig auf Werkseinstellungen zurücksetzt, auch nach einer Fehlkonfiguration. | 12.18.6 · [542465](https://balluff.codebeamer.com/issue/542465) · In Review | zitiert: I.2.b, I.2.m |
| **Schutz von Zonengrenzen** (Zone boundary protection) | Netzwerkgeräte an Zonengrenzen im Zonen-und-Conduits-Modell schützen die Assets innerhalb der Zone. | 12.19.6 · [544483](https://balluff.codebeamer.com/issue/544483) · In Review | abgeleitet: I.2.i, I.2.j (mittel) |
| **PROFINET Security Class 1** | Erste Sicherheitsklasse von PROFINET, u. a. mit digital signierten GSD-Dateien und erweiterter SNMP-Konfiguration. | 12.20.1.1 · [487666](https://balluff.codebeamer.com/issue/487666) · In Review | abgeleitet: I.2.d, I.2.e, I.2.f (mittel) |
| **Sicheres Löschen** (Secure Deletion of Data, Sanitization) | Ein Administrator kann alle gespeicherten Daten mit mindestens zwei Bedienschritten dauerhaft löschen, auch alle Anmeldedaten. | 12.22 · [551208](https://balluff.codebeamer.com/issue/551208) · New | zitiert: I.2.m |

### D.6 Rechtliche Begriffe aus Kapitel 13 (Legal Constraints)

Fundstelle: `cra_eu` → `sections[1]`. Ausnahme ist 11.6.5, das unter `additionalCraItems` steht.

| Begriff | Erklärung | Nr. · ID · Status | Hinweis aus dem Export |
|---|---|---|---|
| **Vollständigkeit der rechtlichen Vorgaben** (Completeness of legal constraints) | Alle anwendbaren rechtlichen Vorgaben werden ermittelt und ins Pflichtenheft übernommen. Die Liste in der Generic Library ist nicht für alle Länder und Anwendungen vollständig. | 13.1 · [488931](https://balluff.codebeamer.com/issue/488931) · Approved | generischer Baustein („Generic content“) |
| **Open Source Compliance** | Software mit Open-Source-Komponenten durchläuft den festgelegten Freigabeprozess. Vor Nutzung oder Veröffentlichung stimmt sich das Projekt mit dem Open-Source-Verantwortlichen ab. | 13.3 · [2272195](https://balluff.codebeamer.com/issue/2272195) · In Review | generischer Baustein; Bezug zur SBOM ([12](#12-bündeln-der-werkzeugkasten)) |
| **CE-Kennzeichnung** (CE – Conformité Européenne) | Produkt und Verpackung tragen das CE-Zeichen. Zuerst werden die anwendbaren CE-Rechtsakte bestimmt. | 13.4.1 · [56690](https://balluff.codebeamer.com/issue/56690) · Approved | 124 nachgelagerte Verweise |
| **Konformitätsbewertung** (Conformity assessment) | Strukturierte CE-Bewertung mit Vorlage über die EU-Sicherheitsgesetze und eine Risikoanalyse des Produkts. Ergebnis ist ein Konformitätsbewertungsdokument. | 13.4.1.1 · [81607](https://balluff.codebeamer.com/issue/81607) · Approved | generischer Baustein; im Modell Teil der Produkt-Ampel ([7.5](#75-zustände)) |
| **Funkanlagenrichtlinie** (RED) 2014/53/EU | Gilt für Produkte, die absichtlich Funkwellen senden oder empfangen. | 13.4.1.6 · [77099](https://balluff.codebeamer.com/issue/77099) · Approved | Die Delegierte Verordnung (EU) 2022/30 zur Cybersicherheit wird im Export einmal genannt (`summary.euLegislationMentioned`). |
| **Maschinenverordnung** (EU) 2023/1230 | Gilt ab 20.01.2027 und ersetzt dann die Maschinenrichtlinie 2006/42/EG. | 13.4.1.9 · [2271367](https://balluff.codebeamer.com/issue/2271367) · Approved | – |
| **Cyber Resilience Act** (EU) 2024/2847 | Cybersicherheitsanforderungen an Produkte mit digitalen Elementen; erweitert die CE-Kennzeichnung auf Software. Umgesetzt über Kapitel 12. | 13.4.1.13 · [487726](https://balluff.codebeamer.com/issue/487726) · Approved | Der Text nennt den CRA noch „proposed“. Das ist veraltet: Er ist seit 10.12.2024 in Kraft (`sourceQualityFindings`). |
| **CRA-Sammelanforderungen** (Essential Product Requirements of CRA; Requirements about User information and Instructions according CRA) | Sammel-Items zu CRA Anhang I und II | 13.4.1.13.1 · [504158](https://balluff.codebeamer.com/issue/504158) und 13.4.1.13.2 · [504159](https://balluff.codebeamer.com/issue/504159) · Rejected | Begründung: „too detailed for a specbook“. Die Abdeckung läuft über die Einzel-Items in Kapitel 12. |
| **Datenschutz-Grundverordnung** (DSGVO) (EU) 2016/679 | Schutz personenbezogener Daten in der EU | 13.4.10 · [504172](https://balluff.codebeamer.com/issue/504172) · New | Bezug zu Privacy by Design (Anhang A) |
| **CRA-Risikoanalyse** (CRA Risk Analysis) | Die Risikobewertung ist Teil der technischen Dokumentation und wird mit jedem Funktions-Release aktualisiert. | 11.6.5 · [528985](https://balluff.codebeamer.com/issue/528985) · Specifying | zitiert: CRA; abgeleitet: I.1, Art13 (hoch). Der Linktext nennt 2019/1020 statt 2024/2847 (`sourceQualityFindings`). |

**Weitere EU-Rechtsakte im Export** (`cra_eu` → `summary.euLegislationMentioned`, 28 Rechtsakte), u. a.:
- **Richtlinien:** EMV-Richtlinie 2014/30/EU, Niederspannungsrichtlinie 2014/35/EU, ATEX-Richtlinie 2014/34/EU, RoHS-Richtlinie 2011/65/EU, Ökodesign-Richtlinie 2009/125/EG, Druckgeräterichtlinie 2014/68/EU, WEEE-Richtlinie 2012/19/EU.
- **Verordnungen:** Produktsicherheitsverordnung (EU) 2023/988, Batterieverordnung (EU) 2023/1542, Verpackungsverordnung (EU) 2025/40, Medizinprodukteverordnung (EU) 2017/745, REACH (EG) 1907/2006, Marktüberwachungsverordnung (EU) 2019/1020.

Diese Rechtsakte zeigen, warum das Modell neben dem CRA weitere Rahmenwerke aufnehmen muss.

### D.7 Definitionen aus Item 16.10.59

Fundstelle: `cra_eu` → `additionalCraItems`, Item 16.10.59 „Definitions of security-related terms“ · [541202](https://balluff.codebeamer.com/issue/541202) · Unset. Das Item liegt im Ordner „Templates, On-Hold and Obsolete Specifications / # Trash Bin“ und wird also nicht mehr gepflegt. Die Definitionen sind hier zur Orientierung übernommen, nicht als gültige Anforderung. Quellen laut Item: IEC 62443-3-3, IEC 62443-4-2 und CRA Art. 3 Nr. 1.

| Begriff | Erklärung (sinngemäß übersetzt) |
|---|---|
| **Authenticator** | Mittel, mit dem ein Benutzer seine Identität nachweist, z. B. Passwort, API-Schlüssel, Passkey oder FIDO2-Token. |
| **CA** (Certificate Authority) | Stelle, die Zertifikatsanträge prüft, Zertifikate ausstellt und widerruft. |
| **CSR** (Certificate Signing Request) | Vom Antragsteller signierter Antrag an eine CA, ein Zertifikat mit seinem öffentlichen Schlüssel auszustellen. |
| **CRL** (Certificate Revocation List) | Von der CA signierte Liste der widerrufenen Zertifikate. |
| **OCSP** (Online Certificate Status Protocol) | Protokoll, mit dem man online prüft, ob ein Zertifikat noch gültig ist. |
| **PKI** (Public Key Infrastructure) | System, das Zertifikate erstellt, veröffentlicht und widerruft; meist von einer CA betrieben. |
| **X.509-Zertifikat** | Signiertes Dokument nach dem ITU-T-Standard X.509, das einen Namen an einen öffentlichen Schlüssel bindet. |
| **HSM** (Hardware Security Module) | Gerät, das Schlüssel sicher speichert und kryptografische Operationen ausführt. |
| **TPM** (Trusted Platform Module) | Mikrocontroller auf einer Plattform, der Schlüssel speichert, kryptografische Operationen ausführt und die Integrität der Plattform prüft. |
| **PBKDF** (Password-Based Key Derivation Function) | Funktion, die aus einem Passwort immer gleich einen kryptografischen Schlüssel erzeugt. |
| **DoS** (Denial of Service) | Angriff, der ein Gerät oder einen Dienst für seine Nutzer unbenutzbar macht, z. B. durch eine Flut von Anfragen. |
| **Input Validation** | Programmiertechnik, die nur gültige und richtig formatierte Daten annimmt und verarbeitet. |
| **Mobile Code** | Code, der zwischen Geräten übertragen und ohne ausdrückliche Installation ausgeführt wird, z. B. JavaScript oder Office-Makros. |
| **Embedded Device** | Spezialgerät, das einen Industrieprozess direkt überwacht oder steuert, z. B. SPS, Feldsensor oder IO-Link-Master. |
| **Host Device** | Allzweckgerät mit Betriebssystem (z. B. Windows oder Linux), auf dem Anwendungen laufen. |
| **Network Device** | Gerät, das Datenflüsse weiterleitet oder einschränkt, z. B. Switch, Router oder Firewall. |
| **Software Application** | Ein oder mehrere Programme samt Abhängigkeiten, die auf Host Devices oder Embedded Devices laufen. |
| **Essential Functions** (wesentliche Funktionen) | Funktionen, die Gesundheit, Sicherheit, Umwelt und Verfügbarkeit der gesteuerten Anlage erhalten, z. B. Sicherheits- und Steuerfunktion sowie die Sicht des Bedieners auf die Anlage. Ihr Verlust heißt Loss of Protection, Loss of Control und Loss of View. |
| **Zones and Conduits Model** | Modell aus IEC 62443: Zonen sind Gruppen von Assets mit gleichen Sicherheitsanforderungen, Conduits die Kommunikationskanäle zwischen ihnen. Die Kommunikation über Conduits wird eingeschränkt. |
| **Products with digital elements** | Software- oder Hardwareprodukt samt seiner Datenfernverarbeitung (RDPS), auch separat in Verkehr gebrachte Komponenten (CRA Art. 3 Nr. 1). |

### D.8 Verweise auf das ProdSec-Glossar

Viele Items verlinken Fachbegriffe auf das interne ProdSec-Glossar (`docs.balluff.tools/projects/prodsec/support/glossary/`). Die Begriffe sind dort erklärt und werden hier nicht wiederholt. Fundstelle: Links im Item-Text (`text`, `textRaw`) in `cra_eu`, insgesamt 47 verschiedene Glossar-Anker.

| Gruppe | Begriffe | Verwendet in (Nr.) |
|---|---|---|
| Verschlüsselung und Betriebsarten | AES, CTR, ECB, GCM, GCM-SIV, IV, Nonce | 12.8.1 Use of cryptography, 12.11.12.1, 12.4.8.2 |
| Asymmetrische Verfahren und Signaturen | RSA, OAEP, MGF1, DSA, ECDSA, EdDSA, DH, ECDH, ECIES, KEM | 12.8.1, 12.8.4.1, 12.11.12.1 |
| Hash, MAC und Schlüsselableitung | SHA, SHA-2, SHA-3, SHA-256, SHA-512, HMAC, MAC, PBKDF, PBKDF2 | 12.8.1, 12.4.8.2, 12.4.11.1 Secure storage of credentials, 12.11.12.1 |
| Zertifikate und PKI | CA, CSR, CRL, OCSP, PKI, X.509, PEM, PKCS#12 | 12.8.4 Public key infrastructure certificates, 12.8.4.1, 12.8.1, 12.13.6, 12.14.4 |
| Protokolle | TLS, SSH | TLS: 12.3.3, 12.4.8.2, 12.8.1, 12.8.4.1, 12.12.6, 12.13.6; SSH: 12.8.1 |
| Hardware- und Plattformschutz | HSM, TPM, ASLR | 12.4.11.1, 12.18.1 Protection from malicious code |
| IEC 62443 und Industrie | IACS, Zones and Conduits Model, Host Device, Network Device, Software Application, Mobile Code | 12.13.8, 12.14.4, 12.19.2, 12.19.6, 12.19.7, 12.11.7, 12.11.9, 12.11.10, 12.11.11 |
| Angriffe und Regelwerk | DoS, CRA | DoS: 12.13.2 Denial of service protection, 12.13.8; CRA: 12.17.1 |
