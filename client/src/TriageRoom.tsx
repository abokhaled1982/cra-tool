import { useState } from "react";
import { api, when, type State, type Triaged } from "./api";
import { Problem } from "./Room";
import { useData } from "./useData";

const WAY: Record<Triaged["outcome"], [string, string]> = {
  stop: ["Endet hier", "Rauschen: kein Ticket, keine Nachricht"],
  engine: ["Weiter zur Engine", "Berührt etwas, wovon Pflichten abhängen"],
  express: ["Eilweg zum PSIRT", "Schwachstelle wird aktiv ausgenutzt"],
};

export function TriageRoom({ project, version }: { project: NonNullable<State["project"]>; version: string }) {
  const [way, setWay] = useState<Triaged["outcome"] | null>(null);
  const t = project.triage;
  const { data, error } = useData(api.triage, version);
  const list = data?.filter((s) => !way || s.outcome === way);
  return (
    <>
      <div className="cards">
        {(Object.keys(WAY) as Triaged["outcome"][]).map((k) => (
          <button key={k} className={k === "express" && t.express ? "bad" : ""} aria-pressed={way === k} onClick={() => setWay(way === k ? null : k)}>
            <span>{WAY[k][0]}</span>
            <b>{t[k]}</b>
            <small>{WAY[k][1]}</small>
          </button>
        ))}
      </div>
      <Problem text={error} />
      {list?.length === 0 && <p className="soft">Hier ist noch nichts angekommen.</p>}
      <ul className="list why">
        {list?.map((s) => (
          <li key={s.id}>
            <time dateTime={s.occurredAt}>{when(s.occurredAt)}</time>
            <div>
              {s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : <b>{s.title}</b>}
              <p>{s.reason}</p>
              {s.matches.length > 0 && (
                <details>
                  <summary>Beleg ansehen</summary>
                  <ul>{s.matches.map((m, i) => <li key={i}><b>{m.label}</b> in {m.where}: <code>{m.excerpt || m.term}</code></li>)}</ul>
                </details>
              )}
            </div>
            <span className={`tagx ${s.outcome}`}>{WAY[s.outcome][0]}</span>
          </li>
        ))}
      </ul>
      {data?.length === 300 && <p className="soft">Angezeigt werden die neuesten 300.</p>}
    </>
  );
}
