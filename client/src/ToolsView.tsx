import { useEffect, useState, type FormEvent } from "react";
import { api, KIND, when, type Kind, type Signal, type Tools } from "./api";

type Props = {
  tools: Tools;
  onChange: (t: Tools) => void;
  onClose: () => void;
};

export function ToolsView({ tools, onChange, onClose }: Props) {
  const c = tools.connection;
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function run(label: string, action: () => Promise<Tools>) {
    setBusy(label);
    setError("");
    setNote("");
    try {
      const next = await action();
      onChange(next);
      if (next.added !== undefined)
        setNote(
          next.added === 0
            ? "Nichts Neues."
            : `${next.added} ${next.added === 1 ? "neues Signal" : "neue Signale"}.`,
        );
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="room">
      <button className="back" onClick={onClose}>← Zum Board</button>
      <div className="head">
        <div>
          <h2>Werkzeuge</h2>
          <p>
            {c
              ? `${c.organization} / ${c.project}${c.lastSyncAt ? `, gelesen am ${when(c.lastSyncAt)}` : ""}`
              : "Verbinde ein Azure-DevOps-Projekt. Das Tool liest nur."}
          </p>
        </div>
        {c && (
          <div className="acts">
            <button className="go" disabled={!!busy} onClick={() => run("sync", api.sync)}>
              {busy === "sync" ? "Liest …" : "Jetzt lesen"}
            </button>
            <button className="go alt" disabled={!!busy} onClick={() => run("off", api.disconnect)}>
              Verbindung trennen
            </button>
          </div>
        )}
      </div>
      {error && <p className="msg bad" role="alert">{error}</p>}
      {note && <p className="msg" role="status">{note}</p>}
      {c ? (
        <Signals tools={tools} />
      ) : (
        <Connect busy={!!busy} onConnect={(link, pat) => run("connect", () => api.connect(link, pat))} />
      )}
    </main>
  );
}

function Connect({ busy, onConnect }: {
  busy: boolean;
  onConnect: (link: string, pat: string) => Promise<boolean>;
}) {
  const [link, setLink] = useState("");
  const [pat, setPat] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void onConnect(link, pat);
  };
  return (
    <form className="form" onSubmit={submit}>
      <label>
        Link zum Projekt
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://dev.azure.com/organisation/projekt"
          autoComplete="off"
          required
        />
      </label>
      <label>
        Personal Access Token (PAT)
        <input
          type="password"
          value={pat}
          onChange={(e) => setPat(e.target.value)}
          autoComplete="off"
          required
        />
      </label>
      <p>
        Nötige Rechte, alle nur lesend: <b>Work Items</b>, <b>Code</b>, <b>Build</b> und{" "}
        <b>Project and Team</b>. Der PAT bleibt auf diesem Rechner und wird verschlüsselt gespeichert.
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
      <div className="tiles">
        {tools.sources.map((s) => (
          <button
            key={s.kind}
            className={`tile${s.error ? " bad" : ""}`}
            aria-pressed={kind === s.kind}
            onClick={() => setKind(kind === s.kind ? null : s.kind)}
          >
            <b>{s.count}</b>
            {KIND[s.kind]}
            {s.error && <small>{s.error}</small>}
            {s.truncated && <small>Nur die neuesten gelesen, es gibt mehr.</small>}
          </button>
        ))}
      </div>
      {tools.repositories.length > 0 && (
        <p className="repos">
          {tools.repositories.length} {tools.repositories.length === 1 ? "Repository" : "Repositories"}: {tools.repositories.join(", ")}
        </p>
      )}
      <h3>{kind ? KIND[kind] : "Alle Signale"}, letzte {tools.days} Tage{kind === "pullrequest" ? " und alle offenen" : ""}</h3>
      {error && <p className="msg bad" role="alert">{error}</p>}
      {list && list.length === 0 && <p>Hier ist in den letzten {tools.days} Tagen nichts passiert.</p>}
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
      {list?.length === 200 && <p>Angezeigt werden die neuesten 200.</p>}
    </>
  );
}
