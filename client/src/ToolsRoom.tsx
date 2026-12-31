import { useState, type FormEvent } from "react";
import { api, KIND, when, type Kind, type Tools } from "./api";
import { Problem } from "./Room";
import { useData } from "./useData";

export function Connect({ busy, onConnect }: { busy: boolean; onConnect: (link: string, pat: string) => void }) {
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

export function Signals({ tools }: { tools: Tools }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const { data: list, error } = useData(() => api.signals(kind), `${kind}${tools.connection?.lastSyncAt}`);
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
      {tools.repositories.length > 0 && <p className="soft"><b>Repositories:</b> {tools.repositories.join(", ")}</p>}
      <Problem text={error} />
      {list?.length === 0 && <p className="soft">Hier ist in den letzten {tools.days} Tagen nichts passiert.</p>}
      <ul className="list four">
        {list?.map((s) => (
          <li key={s.id}>
            <time dateTime={s.occurredAt}>{when(s.occurredAt)}</time>
            <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
            <span>{s.detail}</span>
            <span>{s.actor}</span>
          </li>
        ))}
      </ul>
      {list?.length === 200 && <p className="soft">Angezeigt werden die neuesten 200.</p>}
    </>
  );
}
