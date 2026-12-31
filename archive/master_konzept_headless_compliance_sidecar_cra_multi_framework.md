# Master-Konzept: Headless Compliance Sidecar (CRA & Multi-Framework)

> **Kernidee:** Ein schlanker, selbst-hostbarer **Docker-Container (API-first)**, der sich als **intelligentes Gedächtnis, Übersetzungs- und Änderungs-Schicht** *neben* bestehende Unternehmens-Tools legt — ohne Jira, Azure DevOps, IBM DOORS, Scanner oder Architektur-Werkzeuge zu ersetzen.  
> **Leitmotiv:** *Bring Your Own Process* · *Referenzieren statt Kopieren* · *Struktur & Deterministik vor KI* · *Local-First*.

**Dokument-Stand:** Dezember 2026 · **Fokus:** EU Cyber Resilience Act (CRA), erweiterbar auf DORA, NIS2 und EU AI Act.

---

## A. Problem, Vision & Markt-Positionierung

### Welches reale Problem gelöst wird
Unternehmen scheitern bei CRA-Compliance selten an fehlenden PDF-Berichten oder fehlenden Scannern, sondern an **fünf operativen Brüchen**:

1. **Vererbungs- & Kopier-Chaos:** Konzern-Lastenhefte werden in Word/Excel kopiert und verlieren jede Verbindung zur Quelle.
2. **Das „Halbwissen“-Problem:** Product Owner (PO) und Projektmanager ohne Security-Ausbildung müssen juristische/technische Anforderungen ableiten und machen dabei stille Fehlentscheidungen.
3. **Unentschlüsselte Änderungen:** Ein klassischer Text- oder Git-Diff produziert Lärm — niemand erkennt schnell, *was* sich fachlich ändert und *wo* die Kettenreaktion hinläuft (Top-Down und Bottom-Up).
4. **Architecture Drift:** Geplante Architektur (*As-Documented*) und realer Code/SBOM (*As-Built*) laufen unbemerkt auseinander.
5. **Tool-Silos & Datenschutz:** Viele neue KI-CRA-Plattformen sind reine Cloud-SaaS-Lösungen für Auditoren — sie passen weder zu internen Schutzanforderungen (keine Produkt-PDFs in fremde Clouds) noch zu Engineering-Realitäten (Azure DevOps, Jira, Confluence, IBM DOORS, Oracle).

### Die Positionierung im Markt (Burggraben)
* **Was es *nicht* ist:** Keine schwere GRC-Suite, kein eigener Code-/Container-Scanner, kein neues Ticket-System, kein Architektur-Zeichentool.
* **Was es *ist*:** Das fehlende Verbindungsstück zwischen **Rechts-/Konzern-Regelwerk** (oben), **PO-Tailoring & Architektur-Abgleich** (Mitte) und **DevSecOps-/Scanner-Fakten** (unten).
* **Skalierungshebel (Banken, FinTechs & Enterprise):** Durch die strikte Trennung von Rechtsquelle und generischer Anforderung lässt sich derselbe Kern nahtlos von **CRA** auf **DORA**, **NIS2** und **EU AI Act** erweitern (*„Test once, comply many“*).

---

## B. Sieben verbindliche Architektur-Prinzipien

1. **Struktur & Deterministik vor KI:** Versionen, Hashes, Verknüpfungen, Abhängigkeiten, SBOM-Diffs und klare Regelprüfungen laufen **100 % ohne LLM**. KI/RAG greift erst *innerhalb* dieses vorgefilterten Rahmens — nur für Sprachverständnis, Übersetzung und semantische Einordnung.
2. **Referenzieren statt Kopieren (*Single Source of Truth*):** Keine toten Kopien von Anforderungen, Tickets oder Diagrammen. Alles hängt über stabile IDs, externe URIs und versionierte Verweise zusammen.
3. **Trennung von Recht, Baustein & Produkt:** `LegalSource` (Gesetz/Norm), `GenericRequirement` (wiederverwendbarer Baustein) und `ProductProfile` (konkrete Produkt-Ableitung) sind strikt getrennte Objekte.
4. **Annahmen-getrieben (*Assumption-Driven Tailoring*):** Jede PO-Entscheidung (auch *„nicht anwendbar“*) speichert die **zugrunde liegende Produkt-Annahme** (z. B. *„kein Fernwartungszugriff“*). Dasselbe gilt für **VEX**-Entwarnungen im Code.
5. **Dreifache Wahrheit & Drift-Erkennung:** Dauerhafter Abgleich zwischen **As-Required** (Pflicht), **As-Documented** (Doku/Architektur) und **As-Built** (Code, IaC, API-Specs, SBOM). Gegenüber Architektur-Tools bleibt das System strikt **read-only**.
6. **Baseline-Pinning & *Suspect Links* statt Dauer-Alarm:** Produkte hängen an eingefrorenen Baselines (`pinned`), nicht an einem beweglichen Live-Stand. Änderungen setzen nachgelagerte Artefakte auf *„Prüfung offen“* statt sofort Releases zu blockieren (*Advisory → Blocking*).
7. **Open Standards, Loose Coupling & Local-First:** Austausch über offene Verträge; Betrieb als Docker-Container mit austauschbarem bzw. lokalem LLM (Ollama / vLLM).

---

## C. Master-Matrix: Die 5 State-of-the-Art-Konzepte im Gesamtbild

Kein einzelner Standard deckt alles ab. Das Zielkonzept kombiniert **alle fünf Denkmodelle** — jeweils genau dort, wo sie am stärksten sind, und sauber getrennt nach Ausbaustufe:

| # | Konzept / Standard-Familie | Stärken im System | Bewusste Abgrenzung | MVP-Kern | Prinzip-Übernahme | Späterer Ausbau |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **OSCAL** *(NIST: `Catalog`, `Profile`, `Mapping`, `CDef`, `SSP`, `AP/AR`, `POA&M`)* | Vererbung ohne Copy-Paste, UUIDs, Semantic Versioning, `revisions`, `SHA-256`-Hash-Pinning, *Profile Resolution*. | Dokument- & US-Audit-zentriert; passiv (keine Workflows, keine *Suspect Links*). | Schlankes `Catalog → Mapping → Profile`-Modell + `SHA-256`-Pinning | Schichten-Trennung & *Profile Resolution* (vereinfachtes internes YAML/DB-Schema) | Nativer NIST-OSCAL-Import/Export-Adapter (`SSP`, `AR`, `POA&M`) |
| **2** | **ALM & Systems Engineering** *(OSLC, ReqIF, MBSE / SysML)* | Lebende, bidirektionale Traceability über Tool-Grenzen ohne Kopieren, echte *Suspect Links*, strukturierter Lasten-/Pflichtenheft-Austausch. | Historisch schwerfällig; kennt keine SBOMs/CVEs; nicht PO-freundlich. | Externe URI-Referenzen, bidirektionale Kanten & *Suspect Links* | **OSLC**-Link-Idee über schlankes REST/CloudEvents statt schwerem OSLC-Protokoll | Read-Only-Import-Adapter für **ReqIF** (z. B. IBM DOORS) & **MBSE / SysML** |
| **3** | **Policy-as-Code** *(CEL, OPA / Rego)* | Deterministische, schnelle, reproduzierbare Prüfung als ausführbare Regel (*As-Built* vs. *As-Required*). | Ungeeignet für juristische Auslegung, PO-Begründungen & Doku-Qualität. | **CEL** für Tailoring-/Anwendbarkeitsregeln; **OPA/Rego** für PR/IaC/API-Checks | Klare Trennung: harte Ja/Nein-Prüfung per Engine, Sprache per KI | Wachsende Regel-Bibliothek (CRA, DORA, NIS2, AI Act) |
| **4** | **Graph / Ontologie & GraphRAG** | n:m-Mappings über viele Regelwerke, *Blast-Radius*-Abfragen über Architektur, präzise KI-Vorfilterung (erst Graph, dann RAG). | Ohne festes Schema droht Wildwuchs; definiert allein keine Release-Baselines. | Feste **Mini-Ontologie** + typisierte `edges`-Tabelle in Postgres + Hybrid-RAG (`pgvector` + Volltext) | „Struktur zuerst, RAG danach“ | Optional eigene Graph-DB (z. B. Neo4j) bei sehr großen Konzern-Graphen |
| **5** | **Supply Chain & Provenance** *(CycloneDX, SPDX, VEX, SARIF, `in-toto` / `SLSA`)* | De-facto-Standard für Stücklisten (SBOM), Ausnutzbarkeits-Nachweis (VEX), Scan-Befunde (SARIF) und Build-Herkunft (Attestations). | Deckt die untere Code-/Build-Ebene ab, keine Konzern-Lastenhefte oder PO-Fragen. | Parser & Verknüpfung für **CycloneDX**, **VEX** & **SARIF**; `SLSA/in-toto` als Evidenz-Typ vorsehen | VEX-Aussagen = gespeicherte Sicherheits-Annahmen (mit Re-Check bei Code-Änderung) | Volle **SLSA/`in-toto`**-Signaturverifikation & **SPDX**-Vollausbau |

---

## D. Zielarchitektur: 5 Schichten + 2 Querschnittsschichten

```mermaid
flowchart TB
    SRC["Rechts- & Konzernquellen<br/>(GitOps YAML · URL · SHA-256)"]

    subgraph CORE["Headless Compliance Sidecar (Docker · API-first)"]
        direction TB
        L1["1 · Regelwerk & Vererbung<br/>OSCAL-Prinzip (Catalog → Mapping → Profile)"]
        L2["2 · Mini-Ontologie & Traceability-Graph<br/>As-Required ↔ As-Documented ↔ As-Built"]
        L3["3 · Verifikation & Policy-Engine<br/>CEL · OPA/Rego · CycloneDX/VEX/SARIF/SLSA"]
        L4["4 · KI- & Übersetzungs-Schicht<br/>GraphRAG · Change-Decoder · Quellenpflicht"]
        L5["5 · Event-, Workflow- & Audit-Bus<br/>CloudEvents · Advisory/Blocking · Audit-Trail"]

        L1 --> L2
        L2 --> L3
        L2 -.->|"Graph-Vorfilter"| L4
        L3 --> L5
        L4 -.->|"Vorschlag / Entwurf"| L5
    end

    ALM["ALM, Planung & Architektur<br/>Jira · Azure DevOps · Confluence<br/>DOORS/ReqIF · draw.io · Git"]
    SEC["DevSecOps & Scanner-Kette<br/>CI/CD · Trivy · ORT Server<br/>Dependency-Track · DefectDojo"]
    UI["Rollen-Sichten & APIs<br/>PO-Dialog · Read-Only-Overlay<br/>Mgmt-Ampel · Audit-Export · MCP"]

    SRC -->|"Git-Tag + Hash"| L1
    ALM <-->|"REST / Webhooks / OSLC-URI"| L5
    SEC <-->|"CycloneDX / VEX / SARIF / SLSA"| L3
    L5 --> UI
```

### Die 2 Querschnittsschichten (das Rückgrat des Systems)
In der Gesamtarchitektur laufen **Verlinkung** und **Änderungsmanagement** quer über alle 5 Schichten:
* **Querschnitt 1 – Verlinkung (das Straßennetz):** Stabile IDs, externe OSLC-URIs und typisierte Kanten verbinden jede Ebene beidseitig ohne Copy-Paste.
* **Querschnitt 2 – Änderungsmanagement (die Ampeln & Meldeketten):** Versionen, Baseline-Pinning, 4-Stufen-Triage, *Suspect Links*, Top-Down-Simulation und Bottom-Up-Annahmen-Wächter.

### Bewusste Abgrenzung (Scope-Schutz)
* Kein eigenes Architektur-Zeichenprogramm (nur read-only Overlay über vorhandene Exporte).
* Kein eigener Vulnerability-Scanner (nur Orchestrierung & Normalisierung).
* Kein Ersatz für Jira / Azure DevOps / IBM DOORS / GRC-Suiten.

---

## E. Mini-Ontologie & Kanonisches Datenmodell

Um **Schema-Wildwuchs** im Graphen von Tag 1 an zu verhindern, sind Knoten- und Kantentypen fest vorgegeben.

### 1. Erlaubte Knotentypen (10 Kern-Objekte)
| Knotentyp | Funktion |
| :--- | :--- |
| `LegalSource` | Externe Rechtsquelle / Leitlinie / Norm (URL, Absatz-Locator, Stand-Datum, Hash). |
| `GenericRequirement` | Stabile, normunabhängige Anforderung (`de`/`en`, PO-Frage, Regel, Drift-Signale). |
| `CatalogRelease` | Unveränderliche, getaggte Baseline des Master-Katalogs (`SHA-256`-gepinnt). |
| `ProductProfile` | Produkttailoring — erbt Anforderungen per Referenz aus einer gepinnten Baseline. |
| `Assumption` | Gespeicherte PO-Produktannahme **oder** technische VEX-Entwarnungsbegründung. |
| `ArchElement` | Read-only-Komponente, Schnittstelle oder Trust Boundary (inkl. Quelle & Konfidenz). |
| `WorkItem` | Normierte Referenz auf Epic, Feature, Story, Task oder Pull Request (externe URI). |
| `Artifact` | Konkreter Release-/Build-Bestandteil (Container, Repo, SBOM-Hash, OpenAPI, IaC). |
| `Evidence` | Nachweis-Artefakt (`SARIF`, `CycloneDX`, `VEX`, `SLSA/in-toto`-Attestation, Testbericht). |
| `ComplianceVerdict` | Ergebnis einer Prüfung (Triage-Stufe, Kompetenz-Ampel, Belegzitat, Aktion). |

### 2. Erlaubte Kantentypen (11 feste Beziehungen)
| Kantentyp | Richtung | Bedeutung |
| :--- | :--- | :--- |
| `derived_from` | `GenericRequirement → LegalSource` | Norm-Ursprung (inkl. `refined_by` / `relates_to` als Attribut) |
| `inherits` | `ProductProfile → CatalogRelease / GenericRequirement` | Vererbung statt Copy-Paste |
| `decided_by` | `ProductProfile → Assumption` | Warum eine Anforderung aktiv oder `N/A` ist |
| `applies_to` | `GenericRequirement → ArchElement` | Welche Komponente eine Pflicht erfüllen muss |
| `connects_to` | `ArchElement → ArchElement` | Datenfluss / Schnittstelle (mit Trust-Boundary-Info) |
| `implemented_by` | `GenericRequirement → WorkItem` | Verknüpfung zu Epic / Feature / PR |
| `built_from` | `ArchElement → Artifact` | Verknüpfung Plan (*As-Documented*) ↔ Realität (*As-Built*) |
| `evidenced_by` | `GenericRequirement / Artifact → Evidence` | Nachweis (Scan, VEX, SLSA, Test) |
| `attests` | `Evidence → Artifact` | Kryptografische Build-Herkunft (`in-toto` / `SLSA`) |
| `breaks_assumption` | `WorkItem / Artifact / Evidence → Assumption` | **Bottom-Up-Alarm:** Fakt widerlegt PO- oder VEX-Annahme |
| `superseded_by` | `Version A → Version B` | Nachfolger-Beziehung bei Katalog- oder Anforderungs-Updates |

### 3. Beispiel-Schema eines generischen Bausteins (GitOps-YAML)
Technische IDs, Statuswerte, Tags und Regel-Schlüssel sind von Tag 1 an **englisch**; Menschentexte liegen mehrsprachig (`de` / `en`) vor.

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

# 1. Rechtsreferenzen (n:m — erweiterbar um DORA, NIS2, AI Act, BSI TR-03183)
source_refs:
  - source_id: "EU-CRA-2024-2847"
    locator: "Annex I (exakter Abschnitt zu Sicherheitsupdates)"
    doc_version: "Amtsblatt-Fassung 2024"
    url: "https://eur-lex.europa.eu/..."  # Platzhalter für exakten Direktlink
    sha256: "<hash-der-referenzierten-fassung>"
    relation: "derived_from"              # derived_from | refined_by | relates_to
    authority_tier: "binding_law"         # binding_law | official_guidance | best_practice

# 2. Geführtes PO-Tailoring (deterministisch via CEL)
tailoring:
  po_question_de: "Können Kunden oder Systeme nach Auslieferung Software-Updates einspielen?"
  applicability_cel: "product.has_update_mechanism == true"
  competence_gate: "yellow_ai_suggest"    # green_po | yellow_ai_suggest | red_security_review
  rationale_if_na_de: "Produkt erhält nach Auslieferung keine Software-Updates."

# 3. Erwartete Nachweise & Policies (OPA + Supply Chain)
verification:
  policy_refs: ["opa://cra/updates/signed_release_required"]
  evidence_expectations:
    - "cyclonedx_sbom"
    - "slsa_provenance"                   # in-toto / SLSA Build-Herkunft
    - "pipeline_signature_config"
    - "negative_test_report"

# 4. Signale für den Bottom-Up-Änderungs-Wächter
drift_signals:
  code_patterns: ["ota", "updater", "firmware_flash", "self_update"]
  epic_intents: ["automatisches Update", "Fern-Update", "Patch-Verteilung"]
```

---

## F. Querschnitt 1: Verlinkung, Traceability & Architektur-Abgleich

### Die durchgehende, beidseitige Kette
```text
LegalSource (URL + Absatz + Hash)
  ↔ GenericRequirement (ID + Version)
    ↔ ProductProfile + Assumption (PO-Antwort / VEX-Begründung)
      ↔ ArchElement (read-only, As-Documented)
        ↔ WorkItem (Jira / Azure / DOORS via externer URI)
          ↔ Artifact (Code / PR / Container / SBOM / OpenAPI, As-Built)
            ↔ Evidence (Trivy / SARIF / VEX / SLSA / Testbericht)
```

### Drei Wahrheits-Ebenen & Read-Only-Visualisierung
| Ebene | Bedeutung | Typische Quellen | Konfidenz-Marker |
| :--- | :--- | :--- | :--- |
| **As-Required** | Was gelten *muss* | Aufgelöstes `ProductProfile` (gepinnte Baseline) | Verifiziert (Hash + Freigabe) |
| **As-Documented** | Was *geplant* ist | Stufe A: `draw.io`-XML, Mermaid/PlantUML, Structurizr, OpenAPI · Stufe B: ArchiMate/XMI, ReqIF, MBSE/SysML · Stufe C: PDF/PNG (KI-Entwurf) | Stufe A/B: durchgezogener Rand · Stufe C: gestrichelter Rand bis Bestätigung |
| **As-Built** | Was *wirklich läuft* | `docker-compose`, K8s, Terraform/IaC, CycloneDX/SPDX, Git-PRs | Verifiziert (deterministisch geparst) |

* **Overlay-Prinzip statt Editor:** Original-Koordinaten (z. B. `draw.io`/SVG) werden respektiert und nur mit Status-/Drift-Markern überlagert. Drei umschaltbare Linsen verhindern Linien-Chaos: **Change-Impact**, **Drift (Doku vs. Code)**, **CRA-Status**.
* **Deep-Links:** Jeder Knoten verweist direkt zurück ins Heimat-System (Confluence, Sparx EA, Jira, Azure DevOps, Git).

---

## G. Querschnitt 2: Änderungsmanagement & Kettenreaktionen

### 1. Vier-Stufen-Triage (Rauschen raus, Fokus rein)
| Stufe | Typisches Beispiel | System-Reaktion | Entscheidung |
| :--- | :--- | :--- | :--- |
| **0 · Rauschen** | Tippfehler, Formatierung, Kommentar | Sofort verworfen (kein Ticket, kein LLM-Call) | Automatisch |
| **1 · Lokal / Technisch** | Patch-Update, kleiner Fix innerhalb bestehender Annahme | Evidenz-/Test-Link auf `suspect`, Kurzticket / PR-Hinweis | Dev / CI |
| **2 · Semantisches Delta** | Neue Regel-Nuance (`v1.2 → v1.3`), neues Epic-Verhalten | KI-Erklärung + Impact-Vorschlag, **Vorschau-Simulation** | PO (**Gelb**) |
| **3 · Annahmen- / Grenzbruch** | Neuer Remote-Port widerlegt PO-Antwort, neue Trust-Boundary-Kante, gebrochene VEX-Begründung | `broken`, Drift-Flag, Warnung vor Audit-Export | PO **+** Security (**Rot**) |

### 2. Link-Status-Modell (ruhig statt Dauer-Alarm)
* `sync`: Geprüft und passend zur aktiven Baseline.
* `suspect`: Vorgänger geändert — **„Kurzprüfung nötig“** (blockiert laufende Releases nicht).
* `broken`: Gespeicherte PO-Annahme, VEX-Aussage oder Architektur-Konsistenz aktiv widerlegt.
* `unaffected`: Vom Netto-Delta nicht berührt — bleibt unangetastet.

### 3. Zwei standardisierte Abläufe

**Top-Down (Gesetz / Konzern-Lastenheft `v1.2 → v1.3`):**
1. Fach-/Security-Team ändert den Master-Katalog per **Git-PR** (Schema-Check, Review, neues `SHA-256`-Release).
2. **Profile Resolution** berechnet pro Produkt das exakte **Netto-Delta** (*alt aufgelöstes Profil vs. neu aufgelöstes Profil*). Nicht betroffene Produkte bleiben still.
3. Betroffene Produkte erhalten eine **Vorschau-Simulation** (aktueller Release bleibt auf `v1.2` gepinnt).
4. Bei Übernahme werden betroffene Nachfolger auf `suspect` gesetzt, der PO bestätigt in Klartext-Fragen, und die neue Baseline wird revisionssicher im Audit-Trail gespeichert.

**Bottom-Up (PR, Epic, SBOM oder Architektur ändert sich):**
1. Quellsystem schickt Event (`CloudEvent`) → Adapter normalisiert auf `ChangeEvent`.
2. Deterministischer Vorfilter (Pfad-Muster, Dependency-/SBOM-Diff, OpenAPI/IaC, **OPA/Rego**, **CEL**) sortiert Rauschen aus.
3. Graph-Abgleich prüft **Architecture Drift**, **Blast Radius** sowie gebrochene **PO-Annahmen** und **VEX-Entwarnungen** (`not_affected` wird sofort re-evaluiert, sobald betroffener Code wieder genutzt wird).
4. Nur echte Treffer laufen weiter in den **GraphRAG-Change-Decoder**.
5. Rückmeldung erfolgt im Quellsystem zunächst im Modus `advisory` (Entwurf/Kommentar), erst auf Wunsch `blocking`.

### 4. Schutzregeln & Audit-Fähigkeit
* **Baseline-Pinning:** Laufende Releases hängen nie live an „latest“.
* **Idempotenz:** Jedes Event trägt eine eindeutige `id` und `contract_version` (keine doppelten Tickets bei Retry).
* **Append-only Audit-Trail:** Protokolliert *wer*, *wann*, *auf welcher Baseline/Hash*, *mit welcher Begründung* und *welchem Nachweis* entschieden hat.

---

## H. Geführtes PO-Tailoring & Rollenmodell

### Lösung des „Halbwissen“-Problems
Der PO liest keine Paragrafen, sondern beantwortet faktenbasierte Produktfragen (*„Können sich Menschen/Systeme anmelden?“*, *„Gibt es Schnittstellen nach außen?“*, *„Liefert ihr Updates aus?“*). **CEL-Regeln** werten die Antworten deterministisch aus; die **Kompetenz-Ampel** schützt vor stillen Fehlern:

* **Grün (Faktenfrage):** PO entscheidet selbst in Minuten — inkl. Klartext-Begründung fürs Audit.
* **Gelb (Grenzfall / Auslegung):** KI schlägt eine Einordnung mit Quellenverweis vor — PO muss aktiv bestätigen oder korrigieren.
* **Rot (Hohes Risiko / Abweichung / Annahmenbruch):** Automatisches Eskalations-Ticket an das zentrale Security-Team (schont knappe Security-Ressourcen).

### Rollenspezifische Sichten aus derselben Datenbasis
| Rolle | Bekommt genau das |
| :--- | :--- |
| **Product Owner / PM** | Klartext-Fragebogen, Delta-Simulationen bei Updates, offene Annahmen-Konflikte |
| **Architekt** | Read-Only-Overlay (Drift, Blast Radius, Konfidenz-Marker), Deep-Links ins Original-Modell |
| **Entwickler** | Präzise PR-Kommentare, Ticket-Akzeptanzkriterien, konkrete Fix- & Update-Vorschläge |
| **Security / GRC / Management** | Compliance-Readiness-Score, Eskalations-Warteschlange (**Rot**), Multi-Framework-Status, Audit-Export (PDF/Word/OSCAL) |

---

## I. KI- & GraphRAG-Strategie

> **Goldene Regel:** *„Struktur zuerst, RAG danach.“* Keine ungefilterte Gesamtsuche über alle Dokumente.

1. **Graph-Vorfilter (deterministisch):** Bevor das LLM überhaupt aufgerufen wird, zieht Postgres nur die **exakt aktiven Anforderungen der gepinnten Produkt-Baseline** sowie direkt verbundene Architektur-/Evidenz-Knoten.
2. **Hybrid-Suche (`pgvector` + Volltext):** Innerhalb dieses engen Rahmens sucht RAG nach relevanten Textstellen aus Original-Leitlinien, Produkt-PDFs, Confluence-Seiten, Epics und Diffs.
3. **Semantischer Change-Decoder:** Trennt reine Umformulierungen von sicherheitsrelevanten Intent-Änderungen (z. B. *„Neu: lokales Web-Interface für Support“*).
4. **Drei-Punkte-Antwortformat:** *Was hat sich geändert?* · *Warum sicherheitsrelevant (exakte ID + Version)?* · *Konkreter nächster Schritt* — inklusive Vertrauensstatus (*Fakt* / *Graph-Ableitung* / *Unsicherheit → Rückfrage*).
5. **Strenge Quellen- & Faktentrennung:** Jede KI-Aussage markiert ihre Quellenklasse:
   * `binding_law` (Gesetz/Norm)
   * `official_guidance` (Leitlinie/FAQ mit Stand-Datum)
   * `best_practice` (interne Empfehlung / Tool-Vorschlag)
6. **Human-in-the-Loop & Datenschutz:** KI-extrahierte Architektur-Elemente (PDF/PNG) bleiben immer *Entwurf* bis zur Bestätigung. Durch **LiteLLM** läuft dieselbe Pipeline wahlweise in der Cloud oder vollständig **On-Premise (Ollama / vLLM)**.

---

## J. Schnittstellen, Automatisierung & Toolchain-Integration

### 1. Vier Schnittstellen-Klassen (Ports & Adapters)
| Klasse | Standards / Formate | Automatisierungsgrad | Human-Grenze |
| :--- | :--- | :--- | :--- |
| **1. Rechts- & Katalog-Quellen** | Git-YAML/JSON, URL + Locator + `SHA-256` | Auto-Import bei Tag, Link-/Hash-Prüfung | Juristische Auslegung & Baseline-Freigabe |
| **2. ALM, Planung & Code** | **CloudEvents (JSON)**, REST/OpenAPI, **OSLC-URIs**; Fallback: **ReqIF**/CSV/XML | Auto-Sync, PR-Filter, Kommentar-/Ticket-Entwürfe | Wechsel `advisory → blocking`, Abschluss von `suspect` |
| **3. Scanner & Build-Artefakte** | **CycloneDX / SPDX**, **VEX**, **SARIF**, **`in-toto` / `SLSA`**, **OPA/Rego** | Vollautomatisch in CI/CD & Worker-Queue | VEX-Entscheidung *„nicht ausnutzbar“*, Risikoakzeptanz |
| **4. Architektur & KI-Agenten** | `draw.io`-XML, Mermaid/PlantUML, OpenAPI, IaC, ArchiMate/XMI, MBSE/SysML, PDF/PNG · **MCP-Server** | Text/XML vollautomatisch; MCP bietet lesende Abfragen für IDEs/Agenten | PDF-/Bild-Extrakte bleiben bis Architekten-Klick *Entwurf* |

### 2. Minimale Standard-Verträge (Input & Output)

**Eingang (`CloudEvent` — `cra.change.detected`):**
```json
{
  "specversion": "1.0",
  "type": "cra.change.detected",
  "source": "adapter://azure-devops/projekt-gw2",
  "id": "evt-2026-00418",
  "contract_version": "1.0",
  "data": {
    "product_id": "gateway-controller-v2",
    "pinned_baseline": "konzern-cra@1.2.0",
    "artifact_uri": "https://dev.azure.com/org/proj/_git/gw/pullrequest/418",
    "artifact_kind": "pull_request",
    "diff_summary": "Neuer Port 8443 und Route /diag/reset",
    "structured_signals": {
      "exposed_ports_added": [8443],
      "auth_middleware_present": false
    }
  }
}
```

**Ausgang (`ComplianceVerdict`):**
```json
{
  "event_id": "evt-2026-00418",
  "triage_level": "broken_assumption",
  "competence_gate": "red_security_review",
  "deterministic_hits": ["OPA:no_unauth_admin_endpoint", "DRIFT:missing_edge_in_arch"],
  "affected_requirements": ["REQ-ACC-001@1.2.0"],
  "broken_assumptions": ["has_remote_access == false (PO-Antwort vom 14.09.2026)"],
  "ai_explanation": {
    "mode": "advisory_draft",
    "confidence": "high",
    "evidence_quote": "docker-compose.yml: ports ['8443:8443'] / route '/diag/reset'",
    "po_summary": "Der neue Wartungszugang widerspricht eurer gespeicherten Annahme 'kein Fernzugriff'."
  },
  "recommended_actions": [
    "Entscheiden: Wartungszugang entfernen oder PO-Tailoring anpassen",
    "Auth-Middleware ergänzen und Architektur-Diagramm abgleichen"
  ]
}
```

### 3. Projekt-Konfiguration („Compliance-as-Config“ — `compliance.yaml`)
```yaml
project: "gateway-controller-v2"
profile:
  framework: "cra"
  baseline: "konzern-cra@1.2.0"       # Gepinnt — kein unkontrolliertes Live-Update
  class: "important-class-i"

sources:
  requirements: { type: "confluence", space: "GW-ARCH" }
  planning:     { type: "jira", trigger_on: ["status:ready_for_refinement"] }
  code:         { type: "gitlab", repo: "embedded/gw-firmware" }
  architecture: { type: "drawio_xml", path: "docs/arch.drawio", mode: "read_only" }

capabilities:
  sbom:               { enabled: true, formats: ["cyclonedx", "vex"] }
  pr_compliance:      { enabled: true, mode: "advisory" }  # advisory → später blocking
  epic_impact_check:  { enabled: true }
  semantic_diff:      { enabled: true, notify: ["teams-webhook", "dashboard"] }
  assumption_watcher: { enabled: true }

output:
  dashboard: true
  comment_back: true
```

### 4. Anbindung der bestehenden Open-Source-Toolchain (Ketten-Prinzip)
| Stufe in der Kette | Empfohlene bestehende Tools | Rolle (nicht neu bauen!) |
| :--- | :--- | :--- |
| **Scoping / Checklisten** | OpenChain CRA-Checkliste, *cyberresilienceact.eu*-Toolbox, OCCTET | Ausgangspunkt & Selbstbewertung |
| **Scans & SBOM-Erzeugung** | **Trivy**, **Semgrep**, **Greenbone (OpenVAS)**, **ORT Server (Eclipse Apoapsis)**, *Cenitia SBOM Validator* | Code/Container/Lizenz/Netz-Checks + CycloneDX/SPDX + BSI-TR-03183-Validierung |
| **Kontinuierliche CVE-/VEX-Überwachung** | **OWASP Dependency-Track v5** + **EPSS** | Laufender Abgleich ausgelieferter SBOMs gegen neue CVEs & VEX-Verwaltung |
| **Finding-Aggregation** | **DefectDojo** (Community Edition; optional Pro + PSIRT-Add-on) | Deduplizierung & SLA-Tracking aus vielen Scannern |
| **GRC / Meldungen** | **CISO Assistant**, **OSCRAT** | Audit-/Rahmenwerk-Übersicht & EU-Konformitätsdokumente |
| **Brücke für Azure DevOps** | Dünne eigene Marketplace-Extension (YAML-Task + Service Hook + Work-Item-Tab) | Verbindet ADO mit dem Docker-Sidecar (ergänzt kostenlose Bausteine wie Aqua Trivy, MS Security DevOps, SonarQube, Dependency-Track-Task) |

---

## K. Empfohlener Tech-Stack (Schlank & Docker-First)

| Schicht | Empfehlung | Begründung |
| :--- | :--- | :--- |
| **Backend & API** | **FastAPI (Python)** | Schnell, automatische OpenAPI-Doku, starkes KI-/RAG-Ökosystem |
| **Datenbank + Graph + Vektor** | **PostgreSQL 14+ mit `pgvector`** | *Eine* Datenbank für Relationen, Baselines, typisierte `edges`-Kanten & Hybrid-RAG (Neo4j erst optional später) |
| **Task-Queue** | **Celery + Redis** (oder **Dramatiq**) | Asynchrone Verarbeitung von Scans, Imports und PDF-Analysen |
| **Deterministische Regeln** | **CEL** + **OPA / Rego** | CEL für leichte Tailoring-Ausdrücke; OPA für tiefe technische Policies |
| **Dokument-Parsing** | **Docling** oder **Unstructured** | Zerlegt Produkt-PDFs, Handbücher und Verträge sauber in Abschnitte |
| **KI / RAG** | **LiteLLM + LlamaIndex / LangGraph** | Modell-agnostisch (Cloud oder lokal via **Ollama / vLLM**) |
| **Frontend** | **Next.js** oder **Vue / Nuxt** | Rollenspezifische Sichten + Read-Only-Overlay |
| **Agenten-Interface (optional)** | **MCP-Server** | Lesender Zugriff für Entwickler-IDEs und interne KI-Agenten |

*(Auslieferung: Ein schlankes `docker-compose.yml` mit Backend, Postgres+pgvector, Worker/Redis und OPA — optional lokalem LLM.)*

---

## L. Pragmatische Ausbau-Roadmap (4 Phasen)

1. **Phase 1 – Das Fundament (ohne KI):**  
   GitOps-YAML-Katalog mit **15–25 zentralen CRA-Bausteinen** (`LegalSource`-Links, PO-Fragen, CEL-Regeln, Nachweis-Typen, Drift-Signale) + PostgreSQL-Schema (inkl. Mini-Ontologie, `SHA-256`-Pinning, *Profile Resolution*) → **an 1 realen Beispiel-Produkt testen**.
2. **Phase 2 – Deterministische Schleife:**  
   Generischer **REST/CloudEvents/CLI-Adapter** + Parser für `CycloneDX`, `VEX`, `SARIF` + erste `OPA/Rego`-Regeln + Text-Architektur-Import (`draw.io`-XML, `docker-compose`, OpenAPI) inkl. Drift-Detection und `suspect`-Logik.
3. **Phase 3 – PO-Dialog & KI-Übersetzer:**  
   Geführtes Tailoring mit Kompetenz-Ampel (**Grün / Gelb / Rot**), Annahmen-Wächter, **GraphRAG-Change-Decoder** (strikt nach Rauschfilter), `advisory`-PR-Kommentare und Read-Only-Overlay-UI.
4. **Phase 4 – Enterprise & Multi-Framework:**  
   Komfort-Adapter (Azure-DevOps-Extension, Jira, Confluence, **ReqIF / IBM DOORS**, **MBSE/SysML**), PDF/PNG-Import mit Bestätigungs-Workflow, **SLSA/`in-toto`**-Signaturprüfung, nativer **NIST-OSCAL**-Import/Export, optionaler **MCP-Server** sowie zusätzliche Regelwerke (**DORA, NIS2, EU AI Act**).

---

## M. Wichtige Risiken, Stolpersteine & Schutzregeln

* **Adapter-Verzettelung:** Erst *einen* generischen Webhook-/REST-/CLI-Adapter bauen (reicht für 20-Zeilen-Pipeline-Skripte in fast jedem System). Native Komfort-Adapter nur bei echtem Kundenvolumen.
* **OSCAL-Purismus:** Nicht das verschachtelte US-NIST-JSON in jedes interne Feld pressen — innen schlank bleiben, volles OSCAL nur als Export/Import.
* **Perfektionismus vor erstem Durchstich:** Keine Monate an 100 % des Katalogs sitzen — erst 15–25 Bausteine gegen 1 Produkt testen.
* **KI-Halluzinationen / Falschalarme:** Ohne deterministischen Vorfilter und Baseline-Scoping produziert RAG unbrauchbares Rauschen. Lese-/Advisory-Modus immer *vor* Schreib-/Blocking-Modus.
* **Sicherheit der eigenen Supply-Chain / Toolchain-Fallen:**
  * **Trivy:** Nach der Supply-Chain-Kompromittierung im März 2026 (`CVE-2026-33634`) Releases und GitHub Actions **nicht über Versions-Tags, sondern fest auf einen vollen Commit-SHA pinnen**.
  * **Dependency-Track:** Version 4 erreicht Ende Dezember 2026 das Support-Ende (EOL) — für neue Setups direkt **v5** (PostgreSQL 14+, Container-only) einplanen.
  * **Azure DevOps:** Die inoffizielle Dependabot-Extension (`tingle-software.dependabot`) wird nicht mehr gepflegt und sollte vermieden werden.
  * **Metasploit in CI/CD:** Keine aktiven Exploitation-Frameworks automatisiert in Compliance-Pipelines laufen lassen — auf defensive Scanner setzen (z. B. OWASP ZAP, OpenSCAP, Trivy, Semgrep).

---

## N. Kurz-Glossar (Klartext für alle Stakeholder)

| Begriff | Einfache Erklärung |
| :--- | :--- |
| **Sidecar / Ports & Adapters** | Ein kleiner „Beiwagen“ mit normierten Steckdosen, der sich neben bestehende Tools hängt. |
| **OSCAL-Prinzip** | Regelbuch, Produkt-Auswahl und Nachweise sauber trennen und per ID verlinken statt kopieren. |
| **Profile Resolution** | Automatisches Ausrechnen, welche konkreten Regeln nach einem Update *nur für dieses eine Produkt* neu sind. |
| **OSLC / Suspect Link** | Faden zu fremden Tools; ändert sich vorne etwas, erscheint hinten nur ein gelbes Schild: *„Kurz nachprüfen!“*. |
| **ReqIF / MBSE (SysML)** | Standardformate aus dem Systems Engineering zum Austausch von Lastenheften und formalen Systemmodellen. |
| **CEL / OPA (Rego)** | Klare Maschinen-Regeln (CEL = leicht für Ja/Nein-Formeln, OPA = tief für Code/Cloud/Config-Prüfungen). |
| **Architecture Drift** | Wenn der echte Code/Betrieb (*As-Built*) vom gezeichneten Plan (*As-Documented*) abweicht. |
| **CycloneDX / SPDX** | Digitale **Zutatenliste** (SBOM) aller Software-Komponenten und Abhängigkeiten. |
| **VEX** | **Beipackzettel** zur SBOM: *„Sind wir von dieser Lücke wirklich betroffen — und wenn nein, warum?“* (`not_affected`, `affected`, `fixed`, `under_investigation`). |
| **`in-toto` / SLSA** | Kryptografischer **Herkunftsnachweis**, aus welcher Pipeline ein Build/Release echt und unverfälscht stammt. |
| **SARIF / EPSS** | Einheitsformat für Scanner-Befunde (SARIF) und Wahrscheinlichkeits-Score für aktive Ausnutzung (EPSS). |
| **GraphRAG** | Erst in Datenbank & Graph exakt filtern — und die KI *nur* innerhalb dieses Rahmens lesen und zitieren lassen. |
| **RDPS** | *Remote Data Processing Solution* — Cloud-API-Schicht, die für die Funktion eines Produkts (z. B. App) nötig ist und mit unter den CRA fällt. |

---

## O. Regulierungskalender (Kontext-Anker, Stand Dez. 2026)

| Datum | Regelwerk / Meilenstein | Bedeutung für das Produkt |
| :--- | :--- | :--- |
| **17. Jan. 2025** *(in Kraft)* | **DORA** `(EU) 2022/2554` | Finanzsektor im laufenden Prüfbetrieb (inkl. Informationsregister RoI, 4h/24h-Incident-Meldungen, 19 kritische CTPPs seit Dez. 2026). |
| **27. Jul. 2026** *(veröffentlicht)* | **CRA-Leitlinie** `C(2026) 5252` | Klärt Abgrenzung für Banken/Cloud: Browser-SaaS = DORA; installierbare Apps + deren API-Layer (RDPS) & eigener PaaS-Code = CRA. |
| **11. Sep. 2026** *(in Kraft)* | **CRA Art. 14** (Meldepflichten) | Aktiv ausgenutzte Schwachstellen meldepflichtig (24h Frühwarnung, 72h Meldung, Abschlussbericht über ENISA-Plattform). |
| **2. Dez. 2027** *(kommender Termin)* | **EU AI Act** (Annex III) | Eigenständige Hochrisiko-KI-Systeme (nach Digital-Omnibus-Verschiebung). |
| **11. Dez. 2027** *(kommender Termin)* | **CRA Vollpflichten** `(EU) 2024/2847` | Volle Geltung aller Herstellerpflichten (Bußgelder nach Art. 64 bis 15 Mio. € bzw. 2,5 % Jahresumsatz für Kern-/Meldepflichten). |