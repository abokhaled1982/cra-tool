import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { KIND, when, type Tools } from "./api";
import { BLOCK } from "./blocks";
import { Brain } from "./Brain";
import { Down, Max } from "./icons";
import { Info } from "./Info";
import { LAY, LINE, type BlockId } from "./layout";
import { Sieve } from "./Sieve";
import { Wire } from "./Wire";

export type Phase = "rest" | "reading" | "read";
type Glow = "ink" | "green" | "red";

const TINT: Record<Glow, CSSProperties> = {
  ink: { "--a": "#2B4159", "--g": "#8DB4D8" } as CSSProperties,
  green: { "--a": "#1F9A61", "--g": "#3BCB8A" } as CSSProperties,
  red: { "--a": "#DE3A26", "--g": "#FF6550" } as CSSProperties,
};

type Props = {
  tools: Tools | null;
  phase: Phase;
  /** Zählt hoch, sobald neue Signale zur Triage laufen sollen. 0: keine. */
  run: number;
  status: { color: string; text: string };
  hidden: boolean;
  toolsRef: Ref<HTMLElement>;
  onTools: () => void;
};

export function Board({ tools, phase, run, status, hidden, toolsRef, onTools }: Props) {
  const stage = useRef<HTMLElement>(null);
  const [{ k, scale, pan }, setFit] = useState({ k: "A" as "A" | "B", scale: 1, pan: false });
  const [arrived, setArrived] = useState(0);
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

  const Y = LAY[k], c = tools?.connection;
  const total = tools?.sources.reduce((n, s) => n + s.count, 0) ?? 0;
  const lit = run > 0 && arrived === run;
  const failed = tools?.sources.some((s) => s.error);

  const glow: Partial<Record<BlockId, Glow>> = {
    ...(phase === "reading" && { tools: "ink" }),
    ...(phase === "read" && { tools: failed ? "red" : "green" }),
    ...(lit && { filter: "ink" }),
  };
  const message: Partial<Record<BlockId, string>> = {
    tools: !tools
      ? ""
      : !c
        ? "Azure DevOps ist noch nicht verbunden."
        : phase === "reading"
          ? "Liest, was sich geändert hat."
          : `${total} ${total === 1 ? "Signal" : "Signale"} in ${tools.days} Tagen.${c.lastSyncAt ? ` Gelesen: ${when(c.lastSyncAt)}` : ""}`,
    ...(total > 0 && {
      filter: `${total} ${total === 1 ? "Signal wartet" : "Signale warten"}. Die Einordnung folgt.`,
    }),
  };
  const row = phase === "reading" ? "on" : phase === "read" ? "ok" : "";
  const visual: Partial<Record<BlockId, ReactNode>> = {
    tools: (
      <ul className="rows">
        {(["workitem", "pullrequest", "build"] as const).map((kind) => {
          const s = tools?.sources.find((s) => s.kind === kind);
          return (
            <li key={kind} className={c ? (s?.error ? "bad" : row) : ""}>
              {KIND[kind]}
              {s && <b>{s.error ? "Fehler" : s.count}</b>}
            </li>
          );
        })}
        <li>codebeamer<b className="soon">folgt</b></li>
      </ul>
    ),
    filter: <Sieve scale={scale} />,
    engine: <div className="mt" aria-hidden="true"><i /><i /><i /><i /></div>,
    you: (
      <div className="ppl" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="0 0 44 56"><circle cx="22" cy="14" r="10" /><path d="M3 54c0-17 8-25 19-25s19 8 19 25z" /></svg>
        ))}
      </div>
    ),
    lib: (
      <div className="shelf" aria-hidden="true">
        {[62, 80, 54, 72].map((h, i) => (
          <i key={h} style={{ height: `${h}%`, ["--m" as string]: `${24 + i * 9}%` }} />
        ))}
        <b />
      </div>
    ),
    proof: <div className="cells open-cells" aria-hidden="true">{Array.from({ length: 139 }, (_, i) => <i key={i} />)}</div>,
  };

  const [tx, ty, tw, th] = Y.b.tools;
  return (
    <main className={`stage${pan ? " pan" : ""}`} ref={stage} inert={hidden}>
      <div className="fit" style={{ width: Y.w * scale, height: Y.h * scale }}>
        <div className="board" style={{ width: Y.w, height: Y.h, transform: `scale(${scale})` }}>
          <div
            className={`amb${phase === "reading" ? " on" : ""}`}
            style={{ ...TINT.ink, transform: `translate(${tx + tw / 2}px,${ty + th / 2}px)` }}
          />
          {(Object.keys(BLOCK) as BlockId[]).map((id) => {
            const [x, y, w, h] = Y.b[id], g = glow[id];
            return (
              <div
                key={id}
                className={`halo${g ? " on" : ""}`}
                style={{ ["--g" as string]: `var(--${BLOCK[id].color}-g)`, ...(g && TINT[g]), left: x - 14, top: y - 12, width: w + 28, height: h + 26 }}
              />
            );
          })}
          <svg className="net" width={Y.w} height={Y.h} aria-hidden="true">
            {Object.entries(Y.l).map(([id, points]) => (
              <Wire
                key={`${k}${id}`}
                id={id}
                points={points}
                lit={id === "l1" && lit}
                run={id === "l1" && !lit ? run : 0}
                idle={id === "l1" && total > 0 && !lit}
                onArrive={() => setArrived(run)}
              />
            ))}
          </svg>
          <header className="ttl" style={{ left: Y.ttl[0], top: Y.ttl[1], width: Y.ttl[2] }}>
            <h1>Mentoring <small>{c?.project}</small></h1>
            <p className="stt" role="status" style={{ ["--sc" as string]: `var(--${status.color})` }}>
              <i /><span>{status.text}</span>
            </p>
          </header>
          {(Object.keys(BLOCK) as BlockId[]).map((id) => {
            const [x, y, w, h] = Y.b[id], b = BLOCK[id], g = glow[id], isTools = id === "tools";
            const head = (
              <button className="bt" aria-haspopup={isTools ? undefined : "dialog"}>
                {b.name}{isTools ? Max : Down}
              </button>
            );
            const text = <p className="m">{message[id] ?? b.soon}</p>;
            return (
              <section
                key={id}
                ref={isTools ? toolsRef : undefined}
                className={`b ${id}${g ? " on" : ""}${isTools && phase === "reading" ? " work" : ""}`}
                style={{ ["--c" as string]: `var(--${b.color})`, ["--g" as string]: `var(--${b.color}-g)`, ...(g && TINT[g]), left: x, top: y, width: w, height: h }}
                onClick={(e) => (isTools ? onTools() : setInfo({ id, at: e.currentTarget.getBoundingClientRect() }))}
              >
                {id === "kb" ? (
                  <><div className="in">{head}<p className="su">{b.ask}</p>{text}</div><Brain /></>
                ) : id === "clock" ? (
                  <>
                    <svg className="ring" width="42" height="42" viewBox="0 0 40 40" aria-hidden="true"><circle className="r0" cx="20" cy="20" r="15.9" /></svg>
                    <div className="tx">{head}{text}</div>
                  </>
                ) : (
                  <>{head}<p className="su">{b.ask}</p><div className="v">{visual[id]}</div>{text}</>
                )}
              </section>
            );
          })}
          {Object.entries(Y.n).map(([id, [x, y]]) => (
            <span key={id} className={`no${id === "l1" && lit ? " lit" : ""}`} style={{ ...TINT.ink, left: x, top: y }}>{LINE[id].no}</span>
          ))}
          {Object.entries(Y.t).map(([id, [text, x, y, cls, width]]) => (
            <span
              key={id}
              className={`lb ${cls}${id === "l1" && lit ? " lit" : ""}`}
              style={{ left: x, top: y, ...(width ? { width } : { whiteSpace: "nowrap" }) }}
            >{text}</span>
          ))}
        </div>
      </div>
      {info && <Info {...info} tools={tools} onClose={() => setInfo(null)} />}
    </main>
  );
}
