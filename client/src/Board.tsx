import type { ReactNode } from "react";
import { KIND, when, type Tools } from "./api";

function Next({ name, color, ask, children }: {
  name: string;
  color: string;
  ask: string;
  children: ReactNode;
}) {
  return (
    <section className={`b next ${color}`}>
      <h2>{name}</h2>
      <p className="su">{ask}</p>
      <p className="m">{children}</p>
      <p className="tag">folgt</p>
    </section>
  );
}

export function Board({ tools, onTools }: { tools: Tools; onTools: () => void }) {
  const c = tools.connection;
  const total = tools.sources.reduce((n, s) => n + s.count, 0);
  return (
    <main className="board">
      <button className="b steel" onClick={onTools}>
        <h2>Werkzeuge</h2>
        <span className="su">Womit arbeitet ihr?</span>
        {c ? (
          <>
            <ul className="rows">
              {tools.sources.map((s) => (
                <li key={s.kind} className={s.error ? "bad" : "ok"}>
                  {KIND[s.kind]}
                  <b>{s.error ? "kein Zugriff" : s.count}</b>
                </li>
              ))}
            </ul>
            <span className="m">
              {total} Signale in {tools.days} Tagen.
              {c.lastSyncAt && ` Gelesen am ${when(c.lastSyncAt)}.`}
            </span>
          </>
        ) : (
          <>
            <span className="m">Azure DevOps ist noch nicht verbunden.</span>
            <span className="go">Verbinden</span>
          </>
        )}
      </button>
      <span className="wire" aria-hidden="true">Signal</span>
      <Next name="Triage" color="steel" ask="Ist das wichtig?">
        Sortiert Rauschen aus. Feste Regeln, keine KI.
      </Next>
      <span className="wire" aria-hidden="true">Fakten</span>
      <Next name="Bewertungs-Engine" color="vio" ask="Was ist betroffen?">
        Betroffen, unberührt oder nicht entscheidbar.
      </Next>
      <span className="wire down" aria-hidden="true">Regeln und Kontext</span>
      <div className="wide">
        <Next name="Knowledge Base" color="teal" ask="Warum gilt das für uns?">
          Graph und Suche (RAG) über alles, was das Projekt weiß, jede Antwort mit Quelle.
        </Next>
      </div>
    </main>
  );
}
