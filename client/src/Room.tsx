import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BLOCK } from "./blocks";
import { Min } from "./icons";
import type { BlockId } from "./layout";

/** Der Raum wächst wie im Mockup aus seinem Block heraus und wieder zurück. */
export function Room({ id, title, lead, closing, from, onClose, onGone, children }: {
  id: BlockId;
  title: string;
  lead: ReactNode;
  closing: boolean;
  from: () => HTMLElement | null | undefined;
  onClose: () => void;
  onGone: () => void;
  children: ReactNode;
}) {
  const room = useRef<HTMLElement>(null), shell = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [tall, setTall] = useState(false);

  useLayoutEffect(() => {
    const el = room.current!;
    const fit = () => {
      const W = el.clientWidth, H = el.clientHeight;
      setTall(W < 1040);
      el.style.setProperty("--z", W < 1040 ? "1" : Math.max(0.87, Math.min(W / 1310, H / 690, 1.5)).toFixed(3));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useLayoutEffect(() => {
    const block = from();
    if (!closing) heading.current?.focus({ preventScroll: true });
    if (!block || matchMedia("(prefers-reduced-motion:reduce)").matches) {
      if (closing) onGone();
      return;
    }
    const a = block.getBoundingClientRect(), b = room.current!.getBoundingClientRect();
    const px = (r: DOMRect, opacity = 1) => ({
      left: `${r.left - b.left}px`, top: `${r.top - b.top}px`, width: `${r.width}px`, height: `${r.height}px`, opacity,
    });
    const easing = "cubic-bezier(.2,.7,.2,1)";
    const moves = closing
      ? [
          inner.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }),
          shell.current!.animate([px(b), { ...px(a), offset: 0.8 }, px(a, 0)], { duration: 470, easing, fill: "forwards" }),
        ]
      : [
          shell.current!.animate([px(a), px(b)], { duration: 560, easing }),
          inner.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 220, fill: "backwards" }),
        ];
    let live = true;
    if (closing) void moves[1].finished.then(() => live && onGone(), () => {});
    return () => {
      live = false;
      moves.forEach((m) => m.cancel());
    };
  }, [closing]);

  const c = BLOCK[id].color;
  return (
    <section
      className={`room live ${id}-room${tall ? " tall" : ""}`}
      ref={room}
      aria-labelledby="rq"
      style={{ ["--c" as string]: `var(--${c})`, ["--g" as string]: `var(--${c}-g)`, ["--k" as string]: `var(--${c}-t)` }}
    >
      <div className="shell" ref={shell} />
      <div className="rin" ref={inner}>
        <header className="rh">
          <div>
            <button className="bt" onClick={onClose}>{BLOCK[id].name}{Min}</button>
            <h2 id="rq" ref={heading} tabIndex={-1}>{title}</h2>
            <p>{lead}</p>
          </div>
        </header>
        {children}
      </div>
    </section>
  );
}

export const Problem = ({ text }: { text: string }) => (text ? <p className="note bad" role="alert">{text}</p> : null);
