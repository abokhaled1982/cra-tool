import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { api, count, when, type State } from "./api";
import { Board, type RoomId } from "./Board";
import { BrainRoom } from "./BrainRoom";
import { EngineRoom } from "./EngineRoom";
import { Min } from "./icons";
import type { BlockId } from "./layout";
import { LibraryRoom } from "./LibraryRoom";
import { Problem, Room } from "./Room";
import { TeamRoom } from "./TeamRoom";
import { Connect, Signals } from "./ToolsRoom";
import { TriageRoom } from "./TriageRoom";

const EVERY = 5000;

export function App() {
  const [state, setState] = useState<State | null>(null);
  const [offline, setOffline] = useState("");
  const [room, setRoom] = useState<{ id: RoomId; closing: boolean; focus: number | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const blocks = useRef<Partial<Record<BlockId, HTMLElement | null>>>({});
  /** Durchläufe von vor dem Laden der Seite werden nicht nachgespielt. */
  const [seen, setSeen] = useState<number | null>(null);
  const turn = useRef(0);

  const show = useCallback((s: State) => {
    setState(s);
    setOffline("");
    setSeen((x) => x ?? s.flow.id);
  }, []);

  useEffect(() => {
    let timer = 0, live = true;
    const poll = async () => {
      const mine = turn.current;
      if (!document.hidden)
        await api.state().then(
          // Eine Antwort von vor der letzten Aktion wäre schon veraltet.
          (s) => live && mine === turn.current && show(s),
          (e: Error) => live && setOffline(e.message),
        );
      if (live) timer = window.setTimeout(poll, EVERY);
    };
    void poll();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [show]);

  const close = () => setRoom((r) => r && { ...r, closing: true });
  const open = (id: RoomId, focus: number | null = null) => {
    if (!state) return;
    setError("");
    setNote("");
    setRoom({ id, closing: false, focus });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  async function act(action: () => Promise<State>, done: (s: State) => string = () => ""): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    setError("");
    setNote("");
    turn.current++;
    try {
      const next = await action();
      show(next);
      setNote(done(next));
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      turn.current++;
      setBusy(false);
    }
  }
  const added = (s: State) => (s.added ? count(s.added, "neues Signal.", "neue Signale.") : "Nichts Neues.");
  const sync = () => void act(api.sync, added);

  const tools = state?.tools, c = tools?.connection, p = state?.project ?? null;
  const status = offline || error
    ? { color: "red", text: offline || error }
    : !state
      ? { color: "steel", text: "Wird geladen." }
      : busy
        ? { color: "blue", text: "Einen Moment, das Tool arbeitet." }
        : !c || !p
          ? { color: "amber", text: "Noch nichts verbunden. Fang bei den Werkzeugen an." }
          : p.engine.deadline
            ? { color: "red", text: "Eilfall. Das PSIRT ist dran." }
            : p.product?.level == null
              ? { color: "blue", text: "Verbunden. Als Nächstes: sechs Produktfragen beantworten." }
              : p.engine.open
                ? { color: p.engine.stage === 3 ? "red" : "blue", text: `Du bist dran: ${count(p.engine.open, "Entscheidung", "Entscheidungen")} offen.` }
                : tools!.sources.some((s) => s.error)
                  ? { color: "amber", text: "Nicht jede Quelle ist lesbar." }
                  : { color: "green", text: note || "Alles ruhig. Das Tool hört mit." };

  const version = state ? JSON.stringify([state.flow.id, p?.triage, p?.engine, p?.product, p?.kb.nodes, p?.kb.edges]) : "";
  const none = <p className="soft">Verbinde zuerst ein Projekt unter „Werkzeuge“.</p>;
  const rooms: Record<RoomId, () => { title: string; lead: string; body: ReactNode }> = {
    tools: () => ({
      title: c ? "Was ist passiert?" : "Womit arbeitet ihr?",
      lead: c
        ? `${c.organization} / ${c.project}${c.lastSyncAt ? `, gelesen am ${when(c.lastSyncAt)}` : ""}. Liest alle ${state!.pollSeconds} Sekunden mit und schreibt nichts zurück.`
        : "Ein Link zum Azure-DevOps-Projekt genügt. Das Tool liest nur, es schreibt nichts zurück.",
      body: c ? <Signals tools={tools!} /> : <Connect busy={busy} onConnect={(link, pat) => void act(() => api.connect(link, pat), added)} />,
    }),
    filter: () => ({
      title: "Ist das wichtig?",
      lead: "Feste Regeln, keine KI. Gelesen wird der neue Text, bei Pull Requests jede neue Codezeile.",
      body: p ? <TriageRoom project={p} version={version} /> : none,
    }),
    engine: () => ({
      title: "Was ist betroffen?",
      lead: "Jede Pflicht wird einzeln geprüft. „Unberührt“ gibt es nur mit Beleg.",
      body: p ? <EngineRoom version={version} onDecide={(id) => open("you", id)} /> : none,
    }),
    you: () => ({
      title: p?.product?.level == null ? "Was ist das für ein Produkt?" : "Was ist zu entscheiden?",
      lead: "Das Tool bereitet vor. Entscheiden müssen immer Menschen, und jede Entscheidung bleibt mit Grund erhalten.",
      body: p ? <TeamRoom project={p} version={version} focus={room?.focus ?? null} busy={busy} act={(a) => act(a, () => "Festgehalten und neu bewertet.")} /> : none,
    }),
    lib: () => ({
      title: "Was gilt für alle?",
      lead: state?.library
        ? `Stand ${p?.product?.release ?? state.library.latest} aus ${state.library.label}. ${p ? "Euer Projekt hängt fest daran, ein neuer Stand wirkt erst nach eurer Entscheidung." : ""}`
        : "Die Library ist noch nicht eingelesen.",
      body: <LibraryRoom state={state!} version={version} onDecide={() => open("you")} />,
    }),
    kb: () => ({
      title: "Was das Projekt weiß",
      lead: p ? `${p.kb.nodes} Elemente und ${p.kb.edges} Beziehungen. Ohne Quelle keine Aussage.` : "Das Brain eures Projekts.",
      body: p ? <BrainRoom project={p} version={version} busy={busy} act={(a) => act(a, () => "Aufgenommen.")} /> : none,
    }),
  };
  const now = room && state ? rooms[room.id]() : null;
  const play = state && seen !== null && state.flow.id > seen && !room ? state.flow : null;

  return (
    <div className={`app${room && !room.closing ? " open" : ""}`}>
      <Board state={state} busy={busy} play={play} status={status} hidden={!!room && !room.closing} onBlock={(id, el) => (blocks.current[id] = el)} onOpen={open} />
      {room && now && (
        <Room
          key={room.id}
          id={room.id}
          title={now.title}
          lead={now.lead}
          closing={room.closing}
          from={() => blocks.current[room.id]}
          onClose={close}
          onGone={() => {
            setRoom(null);
            blocks.current[room.id]?.querySelector("button")?.focus({ preventScroll: true });
          }}
        >
          <Problem text={error || offline} />
          {note && <p className="note" role="status">{note}</p>}
          {now.body}
        </Room>
      )}
      <footer className="bar">
        <p className="st2" aria-hidden="true">{status.text}</p>
        {room ? (
          <>
            <button className="bk" onClick={close} aria-label="Zurück zum Board" title="Zurück zum Board">{Min}</button>
            {room.id === "tools" && c && <button className="pl" disabled={busy} onClick={sync}>{busy ? "Liest …" : "Jetzt lesen"}</button>}
            {room.id === "tools" && c && <button className="pl" disabled={busy} onClick={() => void act(api.disconnect)}>Verbindung trennen</button>}
            {room.id === "lib" && (
              <button className="pl" disabled={busy} onClick={() => void act(api.importLibrary, (s) => (s.created ? "Neuer Stand eingelesen." : "Die Quellen sind unverändert."))}>{busy ? "Liest …" : "Library neu einlesen"}</button>
            )}
          </>
        ) : !state ? null : !c ? (
          <button className="pl" onClick={() => open("tools")}>Azure DevOps verbinden</button>
        ) : (
          <>
            <button className="pl" disabled={busy} onClick={sync}>{busy ? "Liest …" : "Jetzt lesen"}</button>
            <button className="pl" onClick={() => open("kb")}>Frag das Projekt</button>
            {p?.product?.level == null
              ? <button className="pl" onClick={() => open("you")}>Produktfragen beantworten</button>
              : p.engine.open > 0 && <button className="pl" onClick={() => open("you")}>{count(p.engine.open, "Entscheidung", "Entscheidungen")} offen</button>}
          </>
        )}
      </footer>
    </div>
  );
}
