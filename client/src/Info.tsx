import { useEffect, useLayoutEffect, useRef } from "react";
import { BLOCK, INFO } from "./blocks";
import type { BlockId } from "./layout";

/** Aufklappfenster aus dem Mockup. */
export function Info({ id, at, onClose }: { id: BlockId; at: DOMRect; onClose: () => void }) {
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

  const b = BLOCK[id], i = INFO[id]!;
  return (
    <div className="pop" ref={ref} popover="auto" role="dialog" aria-label={b.name} onClick={(e) => e.stopPropagation()} onToggle={(e) => e.newState === "closed" && onClose()}>
      <p className="bl">{b.name}, {i.tag}</p>
      <h2>{b.ask}</h2>
      <p>{i.intro}</p>
      <dl>{i.rows.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      <p className="ft">{i.foot}</p>
    </div>
  );
}
