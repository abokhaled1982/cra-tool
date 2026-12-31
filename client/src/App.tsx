import { useEffect, useState } from "react";
import { api, type Tools } from "./api";
import { Board } from "./Board";
import { ToolsView } from "./ToolsView";

export function App() {
  const [tools, setTools] = useState<Tools | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.tools().then(setTools, (e: Error) => setError(e.message));
  }, []);

  const c = tools?.connection;
  const broken = tools?.sources.some((s) => s.error);
  const [color, status] = error
    ? ["red", error]
    : !tools
      ? ["steel", "Wird geladen."]
      : !c
        ? ["amber", "Noch nichts verbunden. Fang bei den Werkzeugen an."]
        : broken
          ? ["amber", "Verbunden, aber nicht jede Quelle ist lesbar."]
          : ["green", "Verbunden. Das Tool liest nur, es schreibt nichts zurück."];

  return (
    <div className="app">
      <header className="ttl">
        <h1>
          Mentoring <small>{c?.project ?? "kein Projekt"}</small>
        </h1>
        <p className="stt" role="status">
          <i style={{ background: `var(--${color})` }} />
          {status}
        </p>
      </header>
      {tools &&
        (open ? (
          <ToolsView tools={tools} onChange={setTools} onClose={() => setOpen(false)} />
        ) : (
          <Board tools={tools} onTools={() => setOpen(true)} />
        ))}
    </div>
  );
}
