import { useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { api, count, type Answer, type Area, type Graph, type GraphNode, type State } from "./api";
import { inside, LOBE, outline, random, spline, STEM } from "./Brain";
import { Problem } from "./Room";
import { useData } from "./useData";

const AREA: [Area, string, string, [number, number]][] = [
  ["W", "Wissen", "was gefordert ist", [14, 72]],
  ["P", "Produkt", "was für uns gilt", [640, 52]],
  ["C", "Änderung", "was passiert ist", [750, 226]],
  ["U", "Umsetzung", "woran ihr arbeitet", [14, 512]],
  ["D", "Dokumente", "worauf alles verweist", [728, 486]],
];
const INVERSE: Record<string, string> = {
  "hängt fest an": "genutzt von", "Teil von": "umfasst", "gilt für": "hat", "beruht auf": "trägt", "enthält": "Teil von", "stammt aus": "Ursprung von",
  "gilt wegen": "macht zur Pflicht", "gilt nicht wegen": "schließt aus", "gehört zu": "umfasst", "ausgelöst durch": "löste aus", "folgt auf": "abgelöst durch",
  "widerlegt": "widerlegt durch", "geprüft gegen": "geprüft mit", "führte zu": "entstanden aus", "betrifft": "betroffen von", "entscheidet über": "entschieden durch",
  "legt fest": "festgelegt durch", "nennt": "genannt in",
};
/** Diese Beziehungen hat fast jedes Element. Gezeichnet werden sie nur beim Anklicken. */
const QUIET = new Set(["enthält", "gehört zu", "Teil von"]);
const IDEAS = ["Warum müssen Updates signiert sein?", "Was gilt für Passwörter?", "Was verlangt der CRA zu Schwachstellen?"];

const hub = (n: GraphNode) =>
  n.id === "cra" ? "CRA" : n.id === "release" ? n.title.replace("Generic Library, ", "") : n.id === "level" ? n.title.replace("Sicherheitsstufe ", "")
    : n.id === "product" ? n.title.slice(0, 22) : n.tone === "red" ? n.title.slice(0, 22) : "";

/** Verteilt die Elemente in ihrem Bereich. Gleiche Daten ergeben immer dasselbe Bild. */
function place(nodes: GraphNode[]) {
  const R = random(29), at = new Map<string, [number, number]>();
  AREA.forEach(([area], i) => {
    const P = spline(LOBE[i]), X = P.map((p) => p[0]), Y = P.map((p) => p[1]);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    const taken: [number, number, number][] = [];
    for (const n of nodes.filter((n) => n.area === area).sort((a, b) => Number(!!hub(b)) - Number(!!hub(a)))) {
      const big = !!hub(n), m = big ? 26 : 8;
      let best: [number, number] = [(x0 + x1) / 2, (y0 + y1) / 2], distance = -1;
      for (let t = 0; t < 70; t++) {
        const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0);
        if (![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inside(x + a, y + b, P))) continue;
        const d = Math.min(1e9, ...taken.map((p) => Math.hypot(p[0] - x, p[1] - y) - p[2]));
        if (d > distance) [distance, best] = [d, [x, y]];
      }
      taken.push([...best, big ? 16 : 0]);
      at.set(n.id, best);
    }
  });
  return at;
}

type View = { at: "index" } | { at: "node"; id: string } | { at: "area"; id: Area } | { at: "answer"; answer: Answer };

export function BrainRoom({ project, version, busy, act }: { project: NonNullable<State["project"]>; version: string; busy: boolean; act: (a: () => Promise<State>) => Promise<boolean> }) {
  const { data: graph, error } = useData(api.graph, version);
  const [view, setView] = useState<View>({ at: "index" });
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState("");
  const ask = async (q: string) => {
    if (asking || !q.trim()) return;
    setQuestion(q);
    setAsking(true);
    setFailed("");
    try {
      setView({ at: "answer", answer: await api.ask(q) });
    } catch (e) {
      setFailed((e as Error).message);
    } finally {
      setAsking(false);
    }
  };
  const { kb } = project;
  return (
    <div className="kbv">
      <div className="kbm">
        <Problem text={error || failed || kb.error} />
        {kb.embedded < kb.chunks && !kb.error && <p className="soft">Lernt noch: {kb.embedded} von {kb.chunks} Textstellen. Antworten werden gleich besser.</p>}
        {graph && <Picture graph={graph} view={view} onView={setView} />}
        <form className="askf" onSubmit={(e: FormEvent) => (e.preventDefault(), void ask(question))}>
          <input aria-label="Frag das Projekt" placeholder="Frag das Projekt" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <button className="go" disabled={asking}>{asking ? "Sucht …" : "Fragen"}</button>
        </form>
        <div className="ideas">{IDEAS.map((q) => <button key={q} className="pl" onClick={() => void ask(q)}>{q}</button>)}</div>
      </div>
      <aside className="kbp" aria-live="polite">
        {view.at !== "index" && <button className="lnk" onClick={() => setView({ at: "index" })}>← Übersicht</button>}
        {graph && view.at === "index" && <Index graph={graph} busy={busy} act={act} onView={setView} />}
        {graph && view.at === "area" && <AreaList graph={graph} id={view.id} onView={setView} />}
        {graph && view.at === "node" && <Element key={view.id} graph={graph} id={view.id} onView={setView} />}
        {view.at === "answer" && <Reply a={view.answer} onView={setView} />}
      </aside>
    </div>
  );
}

const press = (run: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    run();
  }
};

function Picture({ graph, view, onView }: { graph: Graph; view: View; onView: (v: View) => void }) {
  const at = useMemo(() => place(graph.nodes), [graph]);
  const id = view.at === "node" ? view.id : "";
  const on = view.at === "node"
    ? new Set([id, ...graph.edges.filter((e) => e.a === id || e.b === id).flatMap((e) => [e.a, e.b])])
    : view.at === "area" ? new Set(graph.nodes.filter((n) => n.area === view.id).map((n) => n.id))
      : view.at === "answer" && view.answer.sources.length ? new Set(view.answer.sources.map((s) => s.id)) : null;
  return (
    <svg className={`gb${on ? " dim" : ""}`} viewBox="0 30 900 600" role="group" aria-label="Graph der Knowledge Base">
      {AREA.map(([k], i) => <path key={k} className={`gl${view.at === "area" && view.id === k ? " on" : ""}`} d={outline(LOBE[i])} onClick={() => onView({ at: "area", id: k })} />)}
      <path className="gl" style={{ pointerEvents: "none" }} d={outline(STEM)} />
      {graph.edges.map((e) => {
        const mine = !!id && (e.a === id || e.b === id), A = at.get(e.a), B = at.get(e.b);
        if (!A || !B || (QUIET.has(e.relation) && !mine)) return null;
        const lit = id ? mine : !!on?.has(e.a) && on.has(e.b), dx = B[0] - A[0], dy = B[1] - A[1];
        return <path key={`${e.a}|${e.b}|${e.relation}`} className={`ge${e.hot ? " h" : ""}${lit ? " on" : ""}`} d={`M${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${((A[0] + B[0]) / 2 - dy * 0.1).toFixed(1)} ${((A[1] + B[1]) / 2 + dx * 0.1).toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`} />;
      })}
      {graph.nodes.map((n) => {
        const h = hub(n), [x, y] = at.get(n.id)!, open = () => onView({ at: "node", id: n.id });
        return (
          <g key={n.id} className={`gn${h ? " hub" : ""} ${n.tone}${on?.has(n.id) ? " on" : ""}${n.id === id ? " sel" : ""}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
            role="button" tabIndex={h ? 0 : -1} aria-label={`${n.type}: ${n.title}`} onClick={open} onKeyDown={press(open)}>
            <title>{n.type}: {n.title}</title>
            <circle className="hit" r="9" /><circle className="o" r={h ? 7 : 3.8} />
            {h && <text y="22" textAnchor="middle">{h}</text>}
          </g>
        );
      })}
      {AREA.map(([k, name, about, [x, y]]) => (
        <text key={k} className="lt" x={x} y={y} role="button" tabIndex={0} onClick={() => onView({ at: "area", id: k })} onKeyDown={press(() => onView({ at: "area", id: k }))}>
          <tspan>{name}</tspan><tspan x={x} dy="1.3em">{about}</tspan>
        </text>
      ))}
    </svg>
  );
}

const Pick = ({ n, sub, onView }: { n: GraphNode; sub?: string; onView: (v: View) => void }) => (
  <li><button onClick={() => onView({ at: "node", id: n.id })}>{n.title}<small>{sub ?? n.type}</small></button></li>
);

function Index({ graph, busy, act, onView }: { graph: Graph; busy: boolean; act: (a: () => Promise<State>) => Promise<boolean>; onView: (v: View) => void }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (await act(() => api.addDocument(title, text))) (setTitle(""), setText(""));
  };
  return (
    <>
      <h3>Was drin ist</h3>
      <p className="ty">Klick auf einen Punkt oder Bereich, oder stell eine Frage.</p>
      <ul>
        {AREA.map(([k, name, about]) => (
          <li key={k}><button onClick={() => onView({ at: "area", id: k })}>{name}<small>{count(graph.nodes.filter((n) => n.area === k).length, "Element", "Elemente")}: {about}</small></button></li>
        ))}
      </ul>
      <h4>Dokument hinzufügen</h4>
      <form className="form" onSubmit={add}>
        <label>Titel<input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
        <label>Text<textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Protokoll, E-Mail-Ausschnitt oder Notiz" required /></label>
        <button className="go" disabled={busy}>Aufnehmen</button>
      </form>
      <p className="ty">Markdown-Dateien aus euren Repositories kommen von selbst dazu.</p>
    </>
  );
}

function AreaList({ graph, id, onView }: { graph: Graph; id: Area; onView: (v: View) => void }) {
  const [, name, about] = AREA.find(([k]) => k === id)!, list = graph.nodes.filter((n) => n.area === id);
  const groups = Object.entries(Object.groupBy(list, (n) => n.type));
  return (
    <>
      <p className="ty">{about[0].toUpperCase() + about.slice(1)}</p>
      <h3>{name}</h3>
      {!list.length && <p>Hier ist noch nichts.</p>}
      {groups.map(([type, ns]) => (
        <div key={type}><h4>{type} ({ns!.length})</h4><ul>{ns!.map((n) => <Pick key={n.id} n={n} sub={n.state} onView={onView} />)}</ul></div>
      ))}
    </>
  );
}

function Element({ graph, id, onView }: { graph: Graph; id: string; onView: (v: View) => void }) {
  const { data: n, error } = useData(() => api.node(id), id);
  if (error) return <Problem text={error} />;
  if (!n) return null;
  const by = new Map(graph.nodes.map((x) => [x.id, x]));
  const groups = new Map<string, GraphNode[]>();
  for (const e of graph.edges) {
    if (e.a !== id && e.b !== id) continue;
    const name = e.a === id ? e.relation : (INVERSE[e.relation] ?? e.relation), other = by.get(e.a === id ? e.b : e.a);
    if (other) groups.set(name, [...(groups.get(name) ?? []), other]);
  }
  return (
    <>
      <p className="ty">{n.type}{n.authority && `, ${n.authority}`}</p>
      <h3>{n.title}</h3>
      <dl>
        <dt>Stand</dt><dd>{n.state}</dd>
        <dt>Quelle</dt><dd>{n.source}{n.url && <>, <a href={n.url} target="_blank" rel="noreferrer">öffnen</a></>}</dd>
      </dl>
      {n.text && (n.text.length > 260
        ? <details className="txt"><summary>Inhalt lesen</summary><p className="pre">{n.text}</p></details>
        : <p className="pre">{n.text}</p>)}
      <h4>Beziehungen</h4>
      <ul className="gr">
        {[...groups].map(([name, list]) => (
          <li key={name}>
            <span>{name} ({list.length})</span>
            <ul>{list.slice(0, 6).map((o) => <Pick key={o.id} n={o} onView={onView} />)}</ul>
            {list.length > 6 && <details><summary>{list.length - 6} weitere</summary><ul>{list.slice(6).map((o) => <Pick key={o.id} n={o} onView={onView} />)}</ul></details>}
          </li>
        ))}
      </ul>
    </>
  );
}

const Reply = ({ a, onView }: { a: Answer; onView: (v: View) => void }) => (
  <>
    <h3>{a.question}</h3>
    {a.note && <p className="ty">{a.note}</p>}
    {a.text && <p className="reply">{a.text}</p>}
    {a.sources.length > 0 && (
      <>
        <p className="ty">Der Graph hat {a.scope} von {a.total} Elementen ausgewählt. {count(a.sources.length, "Fundstelle", "Fundstellen")}:</p>
        <ol className="found">
          {a.sources.map((s) => (
            <li key={s.id}>
              <button className="lnk" onClick={() => onView({ at: "node", id: s.id })}>{s.title}</button>
              <blockquote>{s.quote}</blockquote>
              <small>{s.type}{s.authority && `, ${s.authority}`}. {s.source}.</small>
              {s.reasons.map((r) => <small key={r}>{r}</small>)}
            </li>
          ))}
        </ol>
      </>
    )}
  </>
);
