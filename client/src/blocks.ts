import type { BlockId } from "./layout";

/** Jeder Block beantwortet genau eine Frage. */
export const BLOCK: Record<BlockId, { color: "steel" | "vio" | "teal" | "blue"; name: string; ask: string }> = {
  tools: { color: "steel", name: "Werkzeuge", ask: "Womit arbeitet ihr?" },
  filter: { color: "steel", name: "Triage", ask: "Ist das wichtig?" },
  engine: { color: "vio", name: "Bewertungs-Engine", ask: "Was ist betroffen?" },
  you: { color: "blue", name: "Du und dein Team", ask: "Was ist zu entscheiden?" },
  lib: { color: "teal", name: "Generic Library", ask: "Was gilt für alle?" },
  kb: { color: "teal", name: "Knowledge Base", ask: "Warum gilt das für uns?" },
  proof: { color: "steel", name: "Nachweise", ask: "Ist alles belegt?" },
  clock: { color: "steel", name: "Meldepflicht Art. 14", ask: "Welche Frist läuft?" },
};

/** Diese beiden haben noch keinen Raum, nur ein Aufklappfenster. */
export const INFO: Partial<Record<BlockId, { tag: string; intro: string; rows: [string, string][]; foot: string }>> = {
  proof: {
    tag: "kommt nach dem ersten POC",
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
    tag: "Eilweg der Triage",
    intro: "Nur für den Ernstfall: aktiv ausgenutzte Schwachstellen und schwere Vorfälle.",
    rows: [
      ["24 Stunden", "Frühwarnung an CSIRT und ENISA"],
      ["72 Stunden", "Ausführliche Meldung"],
      ["Abschlussbericht", "14 Tage nach der Korrektur, bei Vorfällen einen Monat nach der Meldung"],
    ],
    foot: "Das Tool erinnert nur und rechnet ab dem Eingang des Signals. Melden darf nur das PSIRT.",
  },
};
