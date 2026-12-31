import { useState } from "react";
import { api, type LibraryItem, type State } from "./api";
import { Problem } from "./Room";
import { useData } from "./useData";

const APPLIES = { applies: "gilt", not_applicable: "gilt nicht", open: "offen" };

export function LibraryRoom({ state, version, onDecide }: { state: State; version: string; onDecide: () => void }) {
  const p = state.project?.product;
  const { data, error } = useData(api.library, version + state.library?.latest);
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState<keyof typeof APPLIES | null>(null);
  const q = query.trim().toLowerCase();
  const n = (k: keyof typeof APPLIES) => data?.items.filter((i) => i.applicability === k).length ?? 0;
  const list = data?.items.filter((i) => (!only || i.applicability === only) && (!q || `${i.number} ${i.title} ${i.text} ${i.clauses.join(" ")}`.toLowerCase().includes(q)));
  const groups = Object.entries(Object.groupBy(list ?? [], (i) => (i.source === "codebeamer" ? `${i.number.split(".").slice(0, 2).join(".")} ${i.group}` : `SPDLC-Checkliste: ${i.group}`)));
  return (
    <>
      <Problem text={error} />
      {data?.release && data.latest! > data.release.id && (
        <p className="note warn">Stand {data.latest} ist verfügbar. Euer Projekt bleibt auf Stand {data.release.id}, bis ihr entscheidet. <button className="lnk" onClick={onDecide}>Zur Entscheidung</button></p>
      )}
      <div className="tools-line">
        <input aria-label="Bausteine durchsuchen" placeholder="Bausteine durchsuchen" value={query} onChange={(e) => setQuery(e.target.value)} />
        {p?.level != null && (
          <div className="tabs">
            {(Object.keys(APPLIES) as (keyof typeof APPLIES)[]).filter(n).map((k) => (
              <button key={k} aria-pressed={only === k} onClick={() => setOnly(only === k ? null : k)}><b>{n(k)}</b> {APPLIES[k]}</button>
            ))}
          </div>
        )}
      </div>
      {list?.length === 0 && <p className="soft">Kein Baustein passt dazu.</p>}
      {groups.map(([g, items]) => (
        <details className="fold" key={g} open={!!q}>
          <summary>{g} <small>{items!.length}</small></summary>
          <ul className="reqs">{items!.map((i) => <Item key={i.key} i={i} />)}</ul>
        </details>
      ))}
    </>
  );
}

const Item = ({ i }: { i: LibraryItem }) => (
  <li>
    <details>
      <summary>{i.source === "codebeamer" ? `${i.number} ${i.title}` : i.title}{i.applicability && <span className={`ap ${i.applicability}`}>{APPLIES[i.applicability]}</span>}</summary>
      {i.because && <p>{i.because}</p>}
      <p className="pre">{i.text}</p>
      <dl>
        <dt>Stufe</dt><dd>ab SL-C {i.minLevel}{i.platform ? ", nur Plattformen" : ""}</dd>
        {i.clauses.length > 0 && <><dt>Herkunft</dt><dd>{i.clauses.join(", ")} <small>(Vorschlag, fachlich zu bestätigen)</small></dd></>}
        {i.norms.length > 0 && <><dt>Norm</dt><dd>{i.norms.join(", ")}</dd></>}
        {i.evidence && <><dt>Nachweis</dt><dd>{i.evidence}</dd></>}
        <dt>Themen</dt><dd>{i.topics.join(", ")}</dd>
        <dt>Status</dt><dd>{i.status}{i.url && <>, <a href={i.url} target="_blank" rel="noreferrer">in codebeamer öffnen</a></>}</dd>
      </dl>
    </details>
  </li>
);
