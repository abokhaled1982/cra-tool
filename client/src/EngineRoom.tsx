import { useState } from "react";
import { api, count, STAGE, when, type Assessment, type ItemState } from "./api";
import { Problem } from "./Room";
import { useData } from "./useData";

const STATE: Record<ItemState, string> = { affected: "Betroffen", undecidable: "Nicht entscheidbar", unaffected: "Unberührt" };

export const Stage = ({ a }: { a: Assessment }) => (
  <span className={`stg s${a.status === "open" ? a.stage : 0}`}>
    {a.outcome === "express" ? "Eilfall" : `Stufe ${a.stage}, ${STAGE[a.stage]}`}
  </span>
);

export function EngineRoom({ version, onDecide }: { version: string; onDecide: (id: number) => void }) {
  const { data, error } = useData(api.assessments, version);
  const [picked, setPicked] = useState<number | null>(null);
  const a = data?.find((x) => x.id === picked) ?? data?.[0];
  return (
    <>
      <Problem text={error} />
      {data?.length === 0 && <p className="soft">Noch nichts zu bewerten. Sobald etwas durch die Triage kommt, steht es hier.</p>}
      {a && (
        <div className="split">
          <ul className="pick">
            {data!.map((x) => (
              <li key={x.id}>
                <button aria-pressed={x.id === a.id} onClick={() => setPicked(x.id)}>
                  <Stage a={x} />
                  <b>{x.title}</b>
                  <small>{x.status === "open" ? "Entscheidung offen" : x.status === "decided" ? "entschieden" : "ohne Entscheidung erledigt"}</small>
                </button>
              </li>
            ))}
          </ul>
          <Detail key={`${a.id}${version}`} a={a} onDecide={() => onDecide(a.id)} />
        </div>
      )}
    </>
  );
}

function Detail({ a, onDecide }: { a: Assessment; onDecide: () => void }) {
  const [state, setState] = useState<ItemState>(a.counts.affected ? "affected" : a.counts.undecidable ? "undecidable" : "unaffected");
  const { data, error } = useData(() => api.assessment(a.id), a.id);
  const { broken, level, questions, summary } = a.result;
  return (
    <article className="det">
      <h3>{summary}</h3>
      <p className="soft">{a.reason} {when(a.occurredAt)}{a.url && <>, <a href={a.url} target="_blank" rel="noreferrer">im Werkzeug öffnen</a></>}</p>
      {broken.map((b) => <p key={b.fact} className="note bad"><b>Annahme „{b.statement}“ stimmt nicht mehr.</b><br /><code>{b.proof}</code></p>)}
      {level && <p><b>Sicherheitsstufe:</b> Festgelegt ist SL-C {level.from}. Nach den Regeln ist jetzt mindestens SL-C {level.to} nötig.</p>}
      {questions.length > 0 && <><h4>Klärt keine Regel, sondern ihr</h4><ul className="dots">{questions.map((q) => <li key={q}>{q}</li>)}</ul></>}
      {a.status === "open" && <button className="go" onClick={onDecide}>Zur Entscheidung</button>}
      {a.decisionTitle && <p className="note"><b>{a.decisionTitle}</b><br />{a.rationale} ({a.decidedBy}, {when(a.decidedAt!)})</p>}
      <div className="tabs">
        {(Object.keys(STATE) as ItemState[]).map((k) => (
          <button key={k} aria-pressed={state === k} onClick={() => setState(k)}><b>{a.counts[k]}</b> {STATE[k]}</button>
        ))}
      </div>
      <Problem text={error} />
      <ul className="reqs">
        {data?.filter((i) => i.state === state).map((i) => (
          <li key={i.key}>
            {i.url ? <a href={i.url} target="_blank" rel="noreferrer">{i.title}</a> : <b>{i.title}</b>}
            <p>{i.reason} <small>Regel {i.rule}</small></p>
          </li>
        ))}
      </ul>
      {data && !a.counts[state] && <p className="soft">{count(0, "Pflicht", "Pflichten")}</p>}
    </article>
  );
}
