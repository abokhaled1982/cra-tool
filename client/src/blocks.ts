import type { BlockId } from "./layout";

/** Texte aus dem Mockup. Jeder Block beantwortet genau eine Frage, alles Weitere steht eine Ebene tiefer. */
export const BLOCK: Record<BlockId, {
  color: "steel" | "vio" | "teal" | "blue";
  name: string;
  ask: string;
  soon: string;
  intro: string;
  rows: [string, string][];
  foot?: string;
}> = {
  tools: {
    color: "steel", name: "Werkzeuge", ask: "Womit arbeitet ihr?", soon: "", intro: "", rows: [],
  },
  filter: {
    color: "steel", name: "Triage", ask: "Ist das wichtig?", soon: "Folgt als nächster Block.",
    intro: "Beobachtet rund um die Uhr und ordnet ein, wie dringend etwas ist. Feste Regeln, keine KI.",
    rows: [
      ["Endet hier", "Rauschen: Tippfehler, Formatierung, Kommentare. Kein Ticket, keine Nachricht."],
      ["Weiter zur Bewertungs-Engine", "Es berührt eine Schnittstelle, eine Abhängigkeit, eine Vorgabe oder einen Nachweis."],
      ["Eilweg zum PSIRT", "Eine Schwachstelle wird aktiv ausgenutzt. Die Frist läuft sofort, die Engine prüft parallel."],
    ],
    foot: "Die Triage fragt nur, ob es wichtig ist. Was betroffen ist, klärt die Engine.",
  },
  engine: {
    color: "vio", name: "Bewertungs-Engine", ask: "Was ist betroffen?", soon: "Folgt nach der Triage.",
    intro: "Feste Regeln, keine KI. Auf jede Änderung gibt es drei mögliche Antworten.",
    rows: [
      ["Betroffen", "Ein Glied ist gebrochen oder muss geprüft werden."],
      ["Unberührt", "Die Kette hält. Das gibt es nur mit Beleg."],
      ["Nicht entscheidbar", "Ein Glied fehlt. Ein Mensch klärt es."],
    ],
    foot: "Die vier Balken zeigen, wie ernst es ist: Rauschen, lokal, fachlich, Annahme gebrochen.",
  },
  you: {
    color: "blue", name: "Du und dein Team", ask: "Was ist zu entscheiden?", soon: "Kommt nach dem ersten POC.",
    intro: "Das Tool bereitet vor. Entscheiden müssen immer Menschen.",
    rows: [
      ["Product Owner", "Beantwortet Produktfragen statt Paragrafen"],
      ["Security Champion", "Sicherheitsstufe und Grenzfälle"],
      ["Architektur", "Bestätigt neue Schnittstellen"],
      ["PSIRT", "Meldungen nach außen"],
    ],
    foot: "Vor jeder Entscheidung siehst du, was sie auslöst.",
  },
  lib: {
    color: "teal", name: "Generic Library", ask: "Was gilt für alle?", soon: "Kommt nach dem ersten POC.",
    intro: "Die Bausteine für alle Projekte. Das Security-Team pflegt sie an einer Stelle.",
    rows: [
      ["Herkunft", "CRA, IEC 62443 und die SPDLC-Checkliste"],
      ["Feste Stände", "Ein Release hängt an einem festen Stand. Ein neuer wirkt erst, wenn ihr zustimmt."],
      ["Viele Formen", "Derselbe Baustein wird Pflichtenheft, User Story oder Testfall."],
    ],
  },
  kb: {
    color: "teal", name: "Knowledge Base", ask: "Warum gilt das für uns?",
    soon: "Folgt nach der Bewertungs-Engine: Graph und Suche, jede Antwort mit Quelle.",
    intro: "Das Brain des Projekts. Hier liegt alles, was das Projekt weiß.",
    rows: [
      ["Wissen", "Was gefordert ist"],
      ["Produkt", "Was für uns gilt und warum"],
      ["Umsetzung und Nachweis", "Womit es belegt ist"],
      ["Änderung", "Was passiert ist und wer entschieden hat"],
    ],
    foot: "Die KI liest nur hier und nennt immer die Quelle.",
  },
  proof: {
    color: "steel", name: "Nachweise", ask: "Ist alles belegt?", soon: "Kommt nach dem ersten POC.",
    intro: "Wächst von selbst mit. Niemand legt Berichte von Hand ab.",
    rows: [
      ["Berichte", "SBOM, Scans und Tests, gültig für genau diesen Build"],
      ["Entscheidungen", "Wer, wann und warum"],
      ["Freigabe", "Das Release-Gate prüft, ob zu jeder Pflicht ein Nachweis da ist."],
      ["Audit-Paket", "Jederzeit als Export"],
    ],
    foot: "Ein Produkt für konform erklären kann nur ein Mensch.",
  },
  clock: {
    color: "steel", name: "Meldepflicht Art. 14", ask: "Welche Frist läuft?", soon: "Noch nicht überwacht",
    intro: "Nur für den Ernstfall: aktiv ausgenutzte Schwachstellen und schwere Vorfälle.",
    rows: [
      ["24 Stunden", "Frühwarnung an CSIRT und ENISA"],
      ["72 Stunden", "Ausführliche Meldung"],
      ["Abschlussbericht", "14 Tage nach der Korrektur, bei Vorfällen einen Monat nach der Meldung"],
    ],
    foot: "Melden darf nur das PSIRT.",
  },
};
