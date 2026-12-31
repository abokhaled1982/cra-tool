import { useEffect, useRef, useState } from "react";
import { api, type Tools } from "./api";
import { Board, type Phase } from "./Board";
import { Min } from "./icons";
import { ToolsRoom } from "./ToolsRoom";

export function App() {
  const [tools, setTools] = useState<Tools | null>(null);
  const [offline, setOffline] = useState("");
  const [room, setRoom] = useState<"" | "open" | "closing">("");
  const [phase, setPhase] = useState<Phase>("rest");
  const [run, setRun] = useState(0);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const block = useRef<HTMLElement>(null);

  useEffect(() => {
    api.tools().then(setTools, (e: Error) => setOffline(e.message));
  }, []);

  const busy = phase === "reading";
  const close = () => setRoom((r) => (r === "open" ? "closing" : r));
  const open = () => {
    if (!tools || room) return;
    setError("");
    setNote("");
    setRoom("open");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  async function act(action: () => Promise<Tools>) {
    if (busy) return;
    setPhase("reading");
    setRun(0);
    setError("");
    setNote("");
    try {
      const next = await action();
      setTools(next);
      setPhase(next.connection ? "read" : "rest");
      if (next.added !== undefined) {
        setNote(next.added === 0 ? "Nichts Neues." : next.added === 1 ? "1 neues Signal." : `${next.added} neue Signale.`);
        if (next.added > 0) setRun(Date.now());
      }
    } catch (e) {
      setError((e as Error).message);
      setPhase("rest");
    }
  }

  const c = tools?.connection;
  const status = offline || error
    ? { color: "red", text: offline || error }
    : !tools
      ? { color: "steel", text: "Wird geladen." }
      : busy
        ? { color: "blue", text: "Liest Azure DevOps." }
        : !c
          ? { color: "amber", text: "Noch nichts verbunden. Fang bei den Werkzeugen an." }
          : tools.sources.some((s) => s.error)
            ? { color: "amber", text: `${note} Nicht jede Quelle ist lesbar.`.trim() }
            : { color: "green", text: note || "Verbunden. Das Tool liest nur." };

  return (
    <div className={`app${room === "open" ? " open" : ""}`}>
      <Board tools={tools} phase={phase} run={room ? 0 : run} status={status} hidden={room === "open"} toolsRef={block} onTools={open} />
      {room && tools && (
        <ToolsRoom
          tools={tools}
          busy={busy}
          error={error}
          note={note}
          closing={room === "closing"}
          from={block}
          onConnect={(link, pat) => void act(() => api.connect(link, pat))}
          onClose={close}
          onGone={() => {
            setRoom("");
            block.current?.querySelector("button")?.focus({ preventScroll: true });
          }}
        />
      )}
      <footer className="bar">
        <p className="st2" aria-hidden="true">{status.text}</p>
        {room === "open" && (
          <button className="bk" onClick={close} aria-label="Zurück zum Board" title="Zurück zum Board">{Min}</button>
        )}
        <span>Azure DevOps</span>
        {c && <button className="pl" disabled={busy} onClick={() => void act(api.sync)}>{busy ? "Liest …" : "Jetzt lesen"}</button>}
        {room === "open"
          ? c && <button className="pl" disabled={busy} onClick={() => void act(api.disconnect)}>Verbindung trennen</button>
          : <button className="pl" disabled={!tools} onClick={open}>{c ? "Signale ansehen" : "Verbinden"}</button>}
      </footer>
    </div>
  );
}
