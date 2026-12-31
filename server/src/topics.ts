/** Themen verbinden eine Änderung mit den Pflichten, die davon abhängen. Feste Regeln, keine KI. */
export type FactKey =
  | "remote_interfaces" | "cloud_connected" | "has_updates" | "has_auth" | "personal_data" | "is_platform";

export type Topic =
  | "remote" | "cloud" | "update" | "auth" | "data" | "crypto" | "logging" | "input"
  | "vuln" | "config" | "hardware" | "dependency" | "docs" | "process";

export const TOPIC: Record<Topic, { label: string; fact?: FactKey; pattern?: RegExp }> = {
  remote: {
    label: "Fernschnittstelle", fact: "remote_interfaces",
    pattern: /\b(mqtt\w*|opc ?ua|ethernet\w*|wlan|wi-?fi|bluetooth|ble|lorawan|profinet|modbus|ethercat|web ?sockets?|web ?server|http ?server|rest[ -]?api|tcp|udp|sockets?|fern(zugriff|zugang|wartung|schnittstelle)\w*|remote (access|control|interface)s?|funk(modul|schnittstelle)?|5g|lte)\b/i,
  },
  cloud: {
    label: "Cloud und Internet", fact: "cloud_connected",
    pattern: /\b(cloud\w*|azure iot\w*|iot ?hub|aws|internet\w*|saas)\b/i,
  },
  update: {
    label: "Software-Updates", fact: "has_updates",
    pattern: /\b((firmware|software|fern)[ -]?updates?|ota|bootloader|self ?update|updater|update-?(dienst|service)|signierte\w* updates?|secure ?boot|firmware ?flash\w*|software-?aktualisierung\w*)\b/i,
  },
  auth: {
    label: "Anmeldung und Rechte", fact: "has_auth",
    pattern: /\b(log ?in\w*|sign ?in|passw(o|ö)rt\w*|passwörter\w*|passwords?|anmeld\w*|authenti\w*|authori[sz]\w*|autorisier\w*|oauth\w*|jwt|credentials?|zugangsdaten|benutzerkont(o|en)|benutzerverwaltung|berechtigung\w*|rollenkonzept|mfa|2fa|zwei-?faktor\w*|mehr-?faktor\w*)\b/i,
  },
  data: {
    label: "Personenbezogene Daten", fact: "personal_data",
    pattern: /\b(personenbezogen\w*|dsgvo|gdpr|personal data|geburtsdatum|e-?mail-?adress\w*)\b/i,
  },
  crypto: {
    label: "Kryptografie",
    pattern: /\b(verschlüssel\w*|entschlüssel\w*|encrypt\w*|decrypt\w*|kryptogra\w*|cryptogra\w*|tls|ssl|aes|rsa|zertifikat\w*|certificates?|private ?key|signatur\w*|signiert\w*|hmac|sha-?\d+|md5)\b/i,
  },
  logging: {
    label: "Protokollierung",
    pattern: /\b(audit ?logs?|security ?logs?|protokollier\w*|syslog|log ?level|logging)\b/i,
  },
  input: {
    label: "Eingaben und Weboberfläche",
    pattern: /\b(web ?interface|weboberfläche|eingabeprüfung|input ?validation|sanitiz\w*|(datei-?|file ?)?uploads?|webhooks?|endpoints?)\b/i,
  },
  vuln: {
    label: "Schwachstellen",
    pattern: /\b(cve-\d{4}-\d+|schwachstellen?\w*|sicherheitslücken?|vulnerabilit(y|ies)|exploit\w*)\b/i,
  },
  config: {
    label: "Konfiguration und Betrieb",
    pattern: /\b(standard-?konfiguration|default ?config\w*|factory ?reset|werksreset|debug ?mode|backups?|wiederherstellung)\b/i,
  },
  hardware: {
    label: "Hardware und Debug",
    pattern: /\b(jtag|uart|swd|debug-? ?(port|schnittstelle|interface)s?|tamper\w*|manipulationsschutz)\b/i,
  },
  dependency: { label: "Fremdkomponenten", pattern: /\b(sbom|fremdkomponenten?|third[- ]party)\b/i },
  docs: { label: "Dokumentation", pattern: /\b(benutzerhandbuch|handbuch|betriebsanleitung|user manual)\b/i },
  process: { label: "Prozess" },
};
const TOPICS = Object.keys(TOPIC) as Topic[];

const NEGATED = /\b(kein|keine|keinen|keiner|keinem|ohne|no|not|without)\s+(\S+\s+)?$/i;
/** mqttClient und mqtt_client werden zu einzelnen Wörtern. */
const words = (line: string) => line.replace(/([a-zäöü])([A-Z])/g, "$1 $2").replace(/_/g, " ");

export type Match = { topic: Topic; term: string; where: string; excerpt: string };

export function matchLine(line: string, where: string): Match[] {
  const text = words(line), out: Match[] = [];
  for (const topic of TOPICS) {
    const m = TOPIC[topic].pattern?.exec(text);
    if (m && !NEGATED.test(text.slice(0, m.index)))
      out.push({ topic, term: m[0], where, excerpt: line.trim().slice(0, 180) });
  }
  return out;
}

export const topicsOf = (text: string): Topic[] => [
  ...new Set(text.split(/\r?\n/).flatMap((l) => matchLine(l, "").map((m) => m.topic))),
];

/** Kapitel des Pflichtenhefts. Der längste passende Anfang gilt. */
const CHAPTER: Record<string, Topic[]> = {
  "12.2": ["process"], "12.3": ["config", "remote"], "12.4": ["auth"], "12.5": ["auth"],
  "12.6": ["auth", "remote"], "12.7": ["auth"], "12.7.3": ["remote"], "12.8": ["crypto"],
  "12.9": ["input"], "12.10": ["input"], "12.11": ["config"], "12.11.2": ["update", "crypto"],
  "12.11.3": ["crypto"], "12.11.4": ["remote", "crypto"], "12.11.6": ["vuln", "dependency"],
  "12.11.7": ["input"], "12.11.8": ["input"], "12.11.12": ["update"], "12.11.13": ["update"],
  "12.11.14": ["update", "crypto"], "12.12": ["data", "crypto"], "12.12.5": ["logging", "data"],
  "12.13": ["config"], "12.13.2": ["remote"], "12.13.7": ["dependency"], "12.14": ["remote"],
  "12.16": ["logging"], "12.17": ["docs"], "12.18": ["hardware"], "12.18.3": ["hardware", "crypto"],
  "12.18.6": ["config"], "12.19": ["remote"], "12.20": ["remote"],
};
export function chapterTopics(number: string): Topic[] {
  const parts = number.split(".");
  for (let n = parts.length; n > 1; n--) {
    const hit = CHAPTER[parts.slice(0, n).join(".")];
    if (hit) return hit;
  }
  return [];
}

const CHECK: [RegExp, Topic[]][] = [
  [/threat model|threat mitigation|abuse case/i, ["remote", "cloud", "auth"]],
  [/product and security architecture|secure design review|Architektur-Elemente|intended purpose|affected by the CRA|Produktklasse|Sicherheitsstufe/i, ["remote", "cloud"]],
  [/risk assessment/i, ["remote", "cloud", "data"]],
  [/fuzz|dynamic application/i, ["remote", "input"]],
  [/penetration/i, ["remote", "cloud", "auth"]],
  [/SBOM|mirror\/fork|composition|external manufacturer|third-party/i, ["dependency"]],
  [/dependency-track|known vulnerability|ausnutzbaren|monitoring for vuln|Fremdkomponenten/i, ["vuln", "dependency"]],
  [/patch development|Security Advisories|Schwachstellenmeldungen|Disclosure|Art\. 14|Betroffene Nutzer/i, ["vuln"]],
  [/Update-Mechanismus|Sicherheitsupdates/i, ["update"]],
  [/sign the code/i, ["update", "crypto"]],
  [/secret detection/i, ["crypto", "auth"]],
  [/basic security features/i, ["auth", "crypto"]],
  [/Standardkonfiguration/i, ["config"]],
  [/documentation|Dokumentation|Nutzerinformationen/i, ["docs"]],
];
export const checklistTopics = (title: string): Topic[] =>
  CHECK.find(([p]) => p.test(title))?.[1] ?? ["process"];
