import { useEffect, useLayoutEffect, useRef } from "react";
import type { Tools } from "./api";
import { BLOCK } from "./blocks";
import type { BlockId } from "./layout";

/** Aufklappfenster aus dem Mockup: was in einem Block passiert. */
export function Info({ id, at, tools, onClose }: {
  id: BlockId;
  at: DOMRect;
  tools: Tools | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const pop = ref.current!;
    if (!pop.matches(":popover-open")) pop.showPopover();
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const x = at.right + 12 + w < innerWidth
      ? at.right + 12
      : at.left - 12 - w > 0 ? at.left - 12 - w : Math.max(12, (innerWidth - w) / 2);
    pop.style.left = `${x}px`;
    pop.style.top = `${Math.max(12, Math.min(innerHeight - h - 12, at.top))}px`;
  }, [id, at]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  const b = BLOCK[id], wide = id === "filter";
  const count = (kinds: string[]) =>
    tools?.connection ? tools.sources.filter((s) => kinds.includes(s.kind)).reduce((n, s) => n + s.count, 0) : null;
  const heard: [string, string, number | null][] = [
    ["Vorgaben", "Normen, Richtlinien, Library-Stand", null],
    ["Planung", "Epics, Stories, Anforderungen", count(["workitem"])],
    ["Architektur", "Diagramme, Schnittstellen", null],
    ["Code und Build", "Pull Requests, Builds", count(["pullrequest", "build"])],
    ["Schwachstellen", "CVEs, Meldungen von außen", null],
    ["Termine", "Nachweis läuft ab, Support endet", null],
  ];
  const rows = (
    <dl>{b.rows.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
  );
  return (
    <div
      className={`pop${wide ? " wd" : ""}`}
      ref={ref}
      popover="auto"
      role="dialog"
      aria-label={b.name}
      onClick={(e) => e.stopPropagation()}
      onToggle={(e) => e.newState === "closed" && onClose()}
    >
      <p className="bl">{b.name}, noch nicht gebaut</p>
      <h2>{b.ask}</h2>
      <p>{b.intro}</p>
      {wide ? (
        <div className="fl">
          <section>
            <h3>1. Monitoring: Was ist passiert?</h3>
            <ul>
              {heard.map(([t, d, n]) => (
                <li key={t}><b>{t}</b><span>{n ?? "–"}</span><small>{d}</small><small>{n === null ? "noch nicht angebunden" : "gelesen"}</small></li>
              ))}
            </ul>
          </section>
          <section><h3>2. Einordnung: Wohin damit?</h3>{rows}</section>
        </div>
      ) : rows}
      {b.foot && <p className="ft">{b.foot}</p>}
    </div>
  );
}
