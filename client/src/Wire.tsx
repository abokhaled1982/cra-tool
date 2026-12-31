import { useEffect, useRef } from "react";
import { arrow, LINE, route } from "./layout";

const NS = "http://www.w3.org/2000/svg";
const INK = { "--a": "#2B4159", "--g": "#8DB4D8" } as React.CSSProperties;

/** Eine Leitung. Ändert sich `run`, läuft ein Signal hindurch und meldet am Ende `onArrive`. */
export function Wire({ id, points, lit, run, idle, onArrive }: {
  id: string;
  points: [number, number][];
  lit: boolean;
  run?: number;
  idle?: boolean;
  onArrive?: () => void;
}) {
  const line = useRef<SVGPathElement>(null), glow = useRef<SVGPathElement>(null), fx = useRef<SVGGElement>(null);
  const arrive = useRef(onArrive);
  arrive.current = onArrive;
  const { soft, two } = LINE[id], end = points.length - 1;

  const circle = (r: number, fill: string, opacity = 1) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("r", String(r));
    c.setAttribute("fill", fill);
    c.setAttribute("opacity", String(opacity));
    return fx.current!.appendChild(c);
  };
  const place = (c: SVGCircleElement, k: number) => {
    const p = line.current!.getPointAtLength(line.current!.getTotalLength() * k);
    c.setAttribute("cx", String(p.x));
    c.setAttribute("cy", String(p.y));
  };

  useEffect(() => {
    if (!run) return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return arrive.current?.();
    const dots = [circle(19, "#2B4159", 0.2), circle(9, "#2B4159"), circle(3.6, "#fff")];
    let frame = 0, t0 = 0;
    const tick = (t: number) => {
      t0 ||= t;
      const q = Math.min(1, (t - t0) / 700), k = q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
      dots.forEach((c) => place(c, k));
      for (const w of [line, glow]) w.current!.style.strokeDasharray = `${k} 1.2`;
      if (q < 1) frame = requestAnimationFrame(tick);
      else {
        dots.forEach((c) => c.remove());
        arrive.current?.();
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      dots.forEach((c) => c.remove());
    };
  }, [run]);

  useEffect(() => {
    if (!idle || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.hidden || !fx.current) return;
      const c = circle(3.2, "#7F95AA");
      let t0 = 0;
      requestAnimationFrame(function tick(t) {
        t0 ||= t;
        const k = (t - t0) / 900;
        if (k >= 1 || !c.isConnected) return c.remove();
        place(c, k);
        requestAnimationFrame(tick);
      });
    }, 520);
    return () => clearInterval(timer);
  }, [idle]);

  const d = route(points), dash = { strokeDasharray: lit ? "1 0" : "0 1.2" };
  return (
    <g className={`${soft ? "soft" : ""}${lit ? " lit" : ""}`} style={lit || run ? INK : undefined}>
      <path className="w0" d={d} />
      <path className="w1" d={d} pathLength={1} ref={glow} style={dash} />
      <path className="w2" d={d} pathLength={1} ref={line} style={dash} />
      <path className="hd" d={arrow(points[end - 1], points[end])} />
      {two ? (
        <path className="hd" d={arrow(points[1], points[0])} />
      ) : (
        <circle className="pt" cx={points[0][0]} cy={points[0][1]} r={5} />
      )}
      <g ref={fx} />
    </g>
  );
}
