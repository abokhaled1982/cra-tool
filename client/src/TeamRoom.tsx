import { useState, type FormEvent } from "react";
import { api, when, type Assessment, type Product, type State } from "./api";
import { Stage } from "./EngineRoom";
import { Problem } from "./Room";
import { useData } from "./useData";

type Act = (action: () => Promise<State>) => Promise<boolean>;
const NAME = "cra-name";

function useSignature() {
  const [by, setBy] = useState(() => localStorage.getItem(NAME) ?? "");
  const [rationale, setRationale] = useState("");
  const fields = (
    <>
      <label>Begründung<textarea rows={2} value={rationale} onChange={(e) => setRationale(e.target.value)} required /></label>
      <label>Name oder Rolle<input value={by} onChange={(e) => (setBy(e.target.value), localStorage.setItem(NAME, e.target.value))} required /></label>
    </>
  );
  return { by, rationale, fields };
}

const Level = ({ value, min, onPick }: { value: number | null; min: number; onPick: (n: number) => void }) => (
  <fieldset className="opts">
    <legend>Sicherheitsstufe</legend>
    {[1, 2, 3, 4].map((n) => (
      <label key={n}><input type="radio" name="level" checked={value === n} disabled={n < min} onChange={() => onPick(n)} required />SL-C {n}</label>
    ))}
    {min > 1 && <small>Nach den Regeln mindestens SL-C {min}</small>}
  </fieldset>
);

export function TeamRoom({ project, version, focus, busy, act }: { project: NonNullable<State["project"]>; version: string; focus: number | null; busy: boolean; act: Act }) {
  const { data: all, error } = useData(api.assessments, version);
  const { data: product, error: failed } = useData(api.product, version);
  const open = all?.filter((a) => a.status === "open");
  const ready = project.product?.level != null;
  return (
    <>
      <Problem text={error || failed} />
      {product && !ready && <Profile p={product} busy={busy} act={act} />}
      {ready && open?.length === 0 && <p className="soft">Gerade nichts zu entscheiden.</p>}
      {open?.filter((a) => ready || a.kind === "library" || a.outcome === "express").map((a) => (
        <Decision key={a.id} a={a} start={a.id === focus || open.length === 1} busy={busy} act={act} level={project.product?.level ?? 1} />
      ))}
      {product && ready && (
        <details className="fold">
          <summary>Produktprofil ändern (SL-C {product.level})</summary>
          <Profile p={product} busy={busy} act={act} />
        </details>
      )}
      {product && product.decisions.length > 0 && (
        <details className="fold">
          <summary>Bisherige Entscheidungen ({product.decisions.length})</summary>
          <ul className="reqs">
            {product.decisions.map((d) => (
              <li key={d.id}><b>DEC-{String(d.id).padStart(4, "0")}: {d.title}</b><p>{d.rationale} <small>{d.decidedBy}, {when(d.decidedAt)}</small></p></li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function Profile({ p, busy, act }: { p: Product; busy: boolean; act: Act }) {
  const [facts, setFacts] = useState(p.facts);
  const [level, setLevel] = useState(p.level);
  const { by, rationale, fields } = useSignature();
  const min = facts.remote_interfaces || facts.cloud_connected ? 2 : 1;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void act(() => api.saveProduct({ facts, level: Math.max(level ?? 0, min), by, rationale }));
  };
  return (
    <form className="form wide" onSubmit={submit}>
      <p>Jedes „Nein“ wird zur Annahme. Ab dann prüft die Engine jede Änderung dagegen.</p>
      {p.questions.map((q) => (
        <fieldset className="opts line" key={q.key}>
          <legend>{q.ask}</legend>
          {[true, false].map((v) => (
            <label key={String(v)}><input type="radio" name={q.key} checked={facts[q.key] === v} onChange={() => setFacts({ ...facts, [q.key]: v })} required />{v ? "Ja" : "Nein"}</label>
          ))}
        </fieldset>
      ))}
      <Level value={level && Math.max(level, min)} min={min} onPick={setLevel} />
      {fields}
      <button className="go" disabled={busy}>{busy ? "Bewertet …" : "Festlegen"}</button>
    </form>
  );
}

function options(a: Assessment): [string, string][] {
  if (a.kind === "library") return [["adopt", "Stand übernehmen"], ["later", "Noch nicht"]];
  if (a.outcome === "express") return [["no_emergency", "Kein Notfall"], ["warned", "Frühwarnung ist gesendet"]];
  if (a.result.broken.length) return [["accept", "Annahme gilt nicht mehr"], ["reject", "Annahme gilt weiter"]];
  return [["reviewed", "Geprüft"]];
}

function Decision({ a, start, busy, act, level: now }: { a: Assessment; start: boolean; busy: boolean; act: Act; level: number }) {
  const list = options(a), min = Math.max(a.result.level?.to ?? now, now);
  const [action, setAction] = useState(list[0][0]);
  const [level, setLevel] = useState(min);
  const { by, rationale, fields } = useSignature();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void act(() => api.decide({ signalId: a.id, action, by, rationale, ...(action === "accept" && { level }) }));
  };
  return (
    <details className="fold" open={start}>
      <summary><Stage a={a} /> {a.title}</summary>
      <p><b>{a.result.summary}</b> {a.counts.affected} betroffen, {a.counts.unaffected} unberührt, {a.counts.undecidable} nicht entscheidbar.</p>
      {a.result.broken.map((b) => <p key={b.fact} className="soft">Beleg: <code>{b.proof}</code></p>)}
      {a.result.questions.length > 0 && <ul className="dots">{a.result.questions.map((q) => <li key={q}>{q}</li>)}</ul>}
      <form className="form" onSubmit={submit}>
        {list.length > 1 && (
          <fieldset className="opts">
            <legend>Entscheidung</legend>
            {list.map(([k, t]) => <label key={k}><input type="radio" name={`a${a.id}`} checked={action === k} onChange={() => setAction(k)} />{t}</label>)}
          </fieldset>
        )}
        {action === "accept" && <Level value={level} min={min} onPick={setLevel} />}
        {fields}
        <button className="go" disabled={busy}>{busy ? "Speichert …" : list.length > 1 ? "Entscheiden" : "Als geprüft festhalten"}</button>
      </form>
    </details>
  );
}
