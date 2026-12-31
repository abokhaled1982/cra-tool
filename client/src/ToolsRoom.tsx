import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { api, KIND, when, type Kind, type Signal, type Tools } from "./api";
import { Min } from "./icons";

type Props = {
  tools: Tools;
  busy: boolean;
  error: string;
  note: string;
  closing: boolean;
  from: RefObject<HTMLElement | null>;
  onConnect: (link: string, pat: string) => void;
  onClose: () => void;
  onGone: () => void;
};

/** Der Raum wächst wie im Mockup aus seinem Block heraus und wieder zurück. */
export function ToolsRoom({ tools, busy, error, note, closing, from, onConnect, onClose, onGone }: Props) {
  const room = useRef<HTMLElement>(null), shell = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [tall, setTall] = useState(false);

  useLayoutEffect(() => {
    const el = room.current!;
    const fit = () => {
      const W = el.clientWidth, H = el.clientHeight;
      setTall(W < 1040);
      el.style.setProperty("--z", W < 1040 ? "1" : Math.max(0.87, Math.min(W / 1310, H / 690, 1.5)).toFixed(3));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useLayoutEffect(() => {
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches || !from.current;
    if (!closing) title.current?.focus({ preventScroll: true });
    if (still) {
      if (closing) onGone();
      return;
    }
    const a = from.current!.getBoundingClientRect(), b = room.current!.getBoundingClientRect();
    const px = (r: DOMRect, opacity = 1) => ({
      left: `${r.left - b.left}px`, top: `${r.top - b.top}px`, width: `${r.width}px`, height: `${r.height}px`, opacity,
    });
    const easing = "cubic-bezier(.2,.7,.2,1)";
    const moves = closing
      ? [
          inner.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }),
          shell.current!.animate([px(b), { ...px(a), offset: 0.8 }, px(a, 0)], { duration: 470, easing, fill: "forwards" }),
        ]
      : [
          shell.current!.animate([px(a), px(b)], { duration: 560, easing }),
          inner.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 220, fill: "backwards" }),
        ];
    let live = true;
    if (closing) void moves[1].finished.then(() => live && onGone(), () => {});
    return () => {
      live = false;
      moves.forEach((m) => m.cancel());
    };
  }, [closing]);

  const c = tools.connection;
  return (
    <section className={`room tools-room${tall ? " tall" : ""}`} ref={room} aria-labelledby="rq">
      <div className="shell" ref={shell} />
      <div className="rin" ref={inner}>
        <header className="rh">
          <div>
            <button className="bt" onClick={onClose}>Werkzeuge{Min}</button>
            <h2 id="rq" ref={title} tabIndex={-1}>{c ? "Was ist passiert?" : "Womit arbeitet ihr?"}</h2>
            <p>
              {c
                ? `${c.organization} / ${c.project}${c.lastSyncAt ? `, gelesen am ${when(c.lastSyncAt)}` : ""}. Das Tool liest nur.`
                : "Ein Link zum Azure-DevOps-Projekt genügt. Das Tool liest nur, es schreibt nichts zurück."}
            </p>
          </div>
        </header>
        {error && <p className="note bad" role="alert">{error}</p>}
        {note && <p className="note" role="status">{note}</p>}
        {c ? <Signals tools={tools} /> : <Connect busy={busy} onConnect={onConnect} />}
      </div>
    </section>
  );
}

function Connect({ busy, onConnect }: { busy: boolean; onConnect: Props["onConnect"] }) {
  const [link, setLink] = useState("");
  const [pat, setPat] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onConnect(link, pat);
  };
  return (
    <form className="form" onSubmit={submit}>
      <label>
        Link zum Projekt
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://dev.azure.com/organisation/projekt" autoComplete="off" required />
      </label>
      <label>
        Personal Access Token (PAT)
        <input type="password" value={pat} onChange={(e) => setPat(e.target.value)} autoComplete="off" required />
      </label>
      <p>
        Nötige Rechte, alle nur lesend: <b>Work Items</b>, <b>Code</b>, <b>Build</b> und <b>Project and Team</b>.
        Der PAT wird verschlüsselt auf diesem Rechner gespeichert.
      </p>
      <button className="go" disabled={busy}>{busy ? "Verbindet und liest …" : "Verbinden"}</button>
    </form>
  );
}

function Signals({ tools }: { tools: Tools }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const [list, setList] = useState<Signal[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stale = false;
    api.signals(kind).then(
      (l) => !stale && (setList(l), setError("")),
      (e: Error) => !stale && setError(e.message),
    );
    return () => {
      stale = true;
    };
  }, [kind, tools]);

  return (
    <>
      <div className="cards">
        {tools.sources.map((s) => (
          <button key={s.kind} className={s.error ? "bad" : ""} aria-pressed={kind === s.kind} onClick={() => setKind(kind === s.kind ? null : s.kind)}>
            <span>{KIND[s.kind]}</span>
            <b>{s.count}</b>
            <small>
              {s.error ?? (s.truncated ? "Nur die neuesten gelesen, es gibt mehr." : s.kind === "pullrequest" ? `${tools.days} Tage und alle offenen` : `in ${tools.days} Tagen`)}
            </small>
          </button>
        ))}
      </div>
      {tools.repositories.length > 0 && (
        <p className="repos"><b>Repositories:</b> {tools.repositories.join(", ")}</p>
      )}
      {error && <p className="note bad" role="alert">{error}</p>}
      {list?.length === 0 && <p className="repos">Hier ist in den letzten {tools.days} Tagen nichts passiert.</p>}
      <ul className="list">
        {list?.map((s) => (
          <li key={s.id}>
            <time dateTime={s.occurredAt}>{when(s.occurredAt)}</time>
            <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
            <span>{s.detail}</span>
            <span>{s.actor}</span>
          </li>
        ))}
      </ul>
      {list?.length === 200 && <p className="repos">Angezeigt werden die neuesten 200.</p>}
    </>
  );
}
