import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { count, KIND, STAGE, when, type State } from "./api";
import { BLOCK, INFO } from "./blocks";
import { Brain } from "./Brain";
import { Down, Max } from "./icons";
import { Info } from "./Info";
import { LAY, LINE, type BlockId } from "./layout";
import { Sieve } from "./Sieve";
import { Wire } from "./Wire";

export type RoomId = Exclude<BlockId, "proof" | "clock">;
type Tone = "ink" | "green" | "red" | "amber" | "blue";

const TONE: Record<Tone, [string, string]> = {
  ink: ["#2B4159", "#8DB4D8"], green: ["#1F9A61", "#3BCB8A"], red: ["#DE3A26", "#FF6550"], amber: ["#E8960C", "#FFB84D"], blue: ["#1F62E6", "#4F8AFF"],
};
const tint = (t: Tone) => ({ "--a": TONE[t][0], "--g": TONE[t][1] }) as CSSProperties;
/** Wo ein Signal ankommt, wenn es diese Leitung durchlaufen hat. */
const TARGET: Record<string, BlockId> = { ln: "filter", l1: "filter", e1: "clock", e2: "you", l2: "engine", k: "kb", l4: "you" };

type Props = {
  state: State | null;
  busy: boolean;
  /** Letzter Durchlauf, der noch gezeigt werden soll. */
  play: State["flow"] | null;
  status: { color: string; text: string };
  hidden: boolean;
  onBlock: (id: BlockId, el: HTMLElement | null) => void;
  onOpen: (id: RoomId) => void;
};

function messages(s: State | null, busy: boolean): Partial<Record<BlockId, string>> {
  if (!s) return {};
  const p = s.project, c = s.tools.connection;
  const lib = s.library ? `Stand ${p?.product?.release ?? s.library.latest}, ${s.library.items} Bausteine${p?.product?.applies != null ? `, ${p.product.applies} gelten für euch` : ""}.` : "Noch nicht eingelesen.";
  if (!p || !c) return { tools: "Azure DevOps ist noch nicht verbunden.", filter: "Wartet auf das erste Signal.", engine: "Wartet auf das erste Signal.", you: "Verbindet zuerst euer Projekt.", lib, kb: "Füllt sich, sobald ein Projekt verbunden ist.", proof: "Kommt nach dem ersten POC.", clock: "Noch nicht überwacht" };
  const total = s.tools.sources.reduce((n, x) => n + x.count, 0), passed = p.triage.engine + p.triage.express, ready = p.product?.level != null;
  return {
    tools: busy ? "Liest, was sich geändert hat." : `${count(total, "Signal", "Signale")} in ${s.tools.days} Tagen. Das Tool hört mit.`,
    filter: p.triage.total ? `${count(p.triage.total, "Signal", "Signale")} geprüft, ${passed} ${passed === 1 ? "kam" : "kamen"} durch.` : "Wartet auf das erste Signal.",
    engine: p.engine.open ? `${p.engine.open} offen. Höchste Stufe: ${STAGE[p.engine.stage]}.` : p.engine.total ? "Alles bewertet, nichts offen." : "Wartet auf das nächste Signal.",
    you: !ready ? "Zuerst sechs Produktfragen beantworten." : p.engine.open ? `${count(p.engine.open, "Entscheidung ist", "Entscheidungen sind")} offen.` : "Gerade nichts zu tun.",
    lib,
    kb: `${p.kb.nodes} Elemente und ${p.kb.edges} Beziehungen, jede mit Quelle.${p.kb.embedded < p.kb.chunks && !p.kb.error ? ` Lernt noch: ${p.kb.embedded} von ${p.kb.chunks}.` : ""}`,
    proof: "Kommt nach dem ersten POC.",
    clock: p.engine.deadline ? `Frühwarnung bis ${when(p.engine.deadline)}` : "Keine Eilmeldung offen",
  };
}

export function Board({ state, busy, play, status, hidden, onBlock, onOpen }: Props) {
  const stage = useRef<HTMLElement>(null);
  const [{ k, scale, pan }, setFit] = useState({ k: "A" as "A" | "B", scale: 1, pan: false });
  const [step, setStep] = useState({ id: 0, n: 0 });
  const [info, setInfo] = useState<{ id: BlockId; at: DOMRect } | null>(null);

  useLayoutEffect(() => {
    const el = stage.current!;
    const fit = () => {
      const W = el.clientWidth - 28, H = el.clientHeight - 28;
      const k = W / LAY.A.w >= 0.7 || W / H > 1.5 ? "A" : "B", Y = LAY[k];
      const scale = k === "A"
        ? Math.max(0.62, Math.min(W / Y.w, H / Y.h, 1.5))
        : Math.max(0.7, Math.min((W + 24) / Y.w, 1.12));
      setFit({ k, scale, pan: Y.w * scale > W + 2 || Y.h * scale > H + 2 });
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const Y = LAY[k], p = state?.project, connected = !!state?.tools.connection, ready = p?.product?.level != null;
  const done = play && step.id === play.id ? step.n : 0;
  const lit = new Set(play?.lines.slice(0, done)), running = play?.lines[done];
  const worst: Tone = !p?.engine.open ? "green" : p.engine.stage === 3 ? "red" : "amber";
  const failed = state?.tools.sources.some((s) => s.error);

  const glow: Partial<Record<BlockId, Tone>> = {};
  if (busy) glow.tools = "ink";
  else if (play) glow.tools = failed ? "red" : "green";
  for (const l of lit) glow[TARGET[l]] = l === "l2" || l === "k" ? worst : "ink";
  if (p?.engine.open) glow.engine ??= worst;
  if (connected && (!ready || p?.engine.open)) glow.you = "blue";
  if (p?.engine.deadline) glow.clock = "red";

  const message = messages(state, busy);
  const person = p?.engine.deadline ? 4 : !connected || (ready && !p?.engine.open) ? -1 : !ready ? 0 : p?.engine.stage === 3 ? 3 : 0;
  const visual: Partial<Record<BlockId, ReactNode>> = {
    tools: (
      <ul className="rows">
        {(["workitem", "pullrequest", "build"] as const).map((kind) => {
          const s = state?.tools.sources.find((s) => s.kind === kind);
          return (
            <li key={kind} className={s?.error ? "bad" : busy && connected ? "on" : play ? "ok" : ""}>
              {KIND[kind]}
              {s && <b>{s.error ? "Fehler" : s.count}</b>}
            </li>
          );
        })}
      </ul>
    ),
    filter: <Sieve scale={scale} />,
    engine: (
      <div className="mt" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <i key={i} className={p?.engine.open && i <= p.engine.stage ? "on" : ""} style={{ ["--lv" as string]: TONE[worst][0] }} />)}
      </div>
    ),
    you: (
      <div className="ppl" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="0 0 44 56" className={i === person ? "on" : undefined}><circle cx="22" cy="14" r="10" /><path d="M3 54c0-17 8-25 19-25s19 8 19 25z" /></svg>
        ))}
      </div>
    ),
    lib: (
      <div className={`shelf${state?.library && p?.product && state.library.latest > p.product.release ? " neu" : ""}`} aria-hidden="true">
        {[62, 80, 54, 72].map((h, i) => <i key={h} style={{ height: `${h}%`, ["--m" as string]: `${24 + i * 9}%` }} />)}
        <b>{p?.product?.release ?? state?.library?.latest}</b>
        <b className="nx">{state?.library?.latest}</b>
      </div>
    ),
    proof: <div className="cells open-cells" aria-hidden="true">{Array.from({ length: 139 }, (_, i) => <i key={i} />)}</div>,
  };

  const focus: BlockId = running ? TARGET[running] : "tools", [fx, fy, fw, fh] = Y.b[focus];
  return (
    <main className={`stage${pan ? " pan" : ""}`} ref={stage} inert={hidden}>
      <div className="fit" style={{ width: Y.w * scale, height: Y.h * scale }}>
        <div className="board" style={{ width: Y.w, height: Y.h, transform: `scale(${scale})` }}>
          <div className={`amb${busy || running ? " on" : ""}`} style={{ ...tint("ink"), transform: `translate(${fx + fw / 2}px,${fy + fh / 2}px)` }} />
          {(Object.keys(BLOCK) as BlockId[]).map((id) => {
            const [x, y, w, h] = Y.b[id], g = glow[id];
            return (
              <div
                key={id}
                className={`halo${g ? " on" : ""}${id === "you" && g ? " you" : ""}`}
                style={{ ["--g" as string]: `var(--${BLOCK[id].color}-g)`, ...(g && tint(g)), left: x - 14, top: y - 12, width: w + 28, height: h + 26 }}
              />
            );
          })}
          <svg className="net" width={Y.w} height={Y.h} aria-hidden="true">
            {Object.entries(Y.l).map(([id, points]) => (
              <Wire
                key={`${k}${id}`}
                id={id}
                points={points}
                lit={lit.has(id)}
                run={play && running === id ? play.id : 0}
                idle={id === "l1" && connected && !play}
                onArrive={() => play && setStep({ id: play.id, n: done + 1 })}
              />
            ))}
          </svg>
          <header className="ttl" style={{ left: Y.ttl[0], top: Y.ttl[1], width: Y.ttl[2] }}>
            <h1>Mentoring <small>{state?.tools.connection?.project}</small></h1>
            <p className="stt" role="status" style={{ ["--sc" as string]: `var(--${status.color})` }}><i /><span>{status.text}</span></p>
          </header>
          {(Object.keys(BLOCK) as BlockId[]).map((id) => {
            const [x, y, w, h] = Y.b[id], b = BLOCK[id], g = glow[id], small = !!INFO[id];
            const head = <button className="bt" aria-haspopup={small ? "dialog" : undefined}>{b.name}{small ? Down : Max}</button>;
            const text = <p className="m">{message[id]}</p>;
            return (
              <section
                key={id}
                ref={(el) => onBlock(id, el)}
                className={`b ${id}${g ? " on" : ""}${(id === "tools" && busy) || (running && TARGET[running] === id) ? " work" : ""}`}
                style={{ ["--c" as string]: `var(--${b.color})`, ["--g" as string]: `var(--${b.color}-g)`, ...(g && tint(g)), left: x, top: y, width: w, height: h }}
                onClick={(e) => (small ? setInfo({ id, at: e.currentTarget.getBoundingClientRect() }) : onOpen(id as RoomId))}
              >
                {id === "kb" ? (
                  <><div className="in">{head}<p className="su">{b.ask}</p>{text}</div><Brain /></>
                ) : id === "clock" ? (
                  <>
                    <svg className="ring" width="42" height="42" viewBox="0 0 40 40" aria-hidden="true">
                      <circle className="r0" cx="20" cy="20" r="15.9" />
                      <circle className="r1" cx="20" cy="20" r="15.9" style={{ strokeDashoffset: p?.engine.deadline ? 4 : 100 }} />
                    </svg>
                    <div className="tx">{head}{text}</div>
                  </>
                ) : (
                  <>{head}<p className="su">{b.ask}</p><div className="v">{visual[id]}</div>{text}</>
                )}
              </section>
            );
          })}
          {Object.entries(Y.n).map(([id, [x, y]]) => (
            <span key={id} className={`no${lit.has(id) ? " lit" : ""}`} style={{ ...tint("ink"), left: x, top: y }}>{LINE[id].no}</span>
          ))}
          {Object.entries(Y.t).map(([id, [text, x, y, cls, width]]) => (
            <span key={id} className={`lb ${cls}${lit.has(id) ? " lit" : ""}`} style={{ left: x, top: y, ...(width ? { width } : { whiteSpace: "nowrap" }) }}>{text}</span>
          ))}
        </div>
      </div>
      {info && <Info {...info} onClose={() => setInfo(null)} />}
    </main>
  );
}
