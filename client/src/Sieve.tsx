import { useEffect, useRef } from "react";

type Dot = { x: number; y: number; v: number; r: number; a: number; ok: boolean };

/** Das Sieb aus dem Mockup: Rauschen bleibt hängen, Wichtiges geht durch. Nur Bild, keine Daten. */
export function Sieve({ scale }: { scale: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!;
    const W = cv.offsetWidth, H = cv.offsetHeight, m = W * 0.6;
    const k = (devicePixelRatio || 1) * scale;
    cv.width = W * k;
    cv.height = H * k;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const dots: Dot[] = Array.from({ length: 22 }, () => ({
      x: Math.random() * (m - 14), y: 7 + Math.random() * (H - 14),
      v: 0.05 + Math.random() * 0.04, r: 1.7 + Math.random() * 1.6, a: 1, ok: false,
    }));
    const draw = (dt: number) => {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, H);
      c.globalAlpha = 1;
      c.strokeStyle = "#5B7A98";
      c.lineWidth = 3;
      c.lineCap = "round";
      for (let y = 4; y < H - 3; y += 10) {
        c.beginPath(); c.moveTo(m, y); c.lineTo(m, y + 4); c.stroke();
      }
      for (let i = dots.length; i--;) {
        const p = dots[i];
        p.x += p.v * dt;
        if (!p.ok && p.x > m - 6) { p.x = m - 6; p.a -= dt / 800; p.y += dt * 0.014; }
        if (p.a <= 0 || p.x > W + 5) { dots.splice(i, 1); continue; }
        c.globalAlpha = p.a;
        c.fillStyle = p.ok ? "#5B7690" : "#93A6B8";
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
      }
    };
    if (still) return draw(0);
    let frame = 0, last = 0, since = 0;
    const tick = (t: number) => {
      const dt = Math.min(48, t - (last || t));
      last = t;
      if ((since += dt) > 125) {
        since = 0;
        dots.push({ x: -4, y: 7 + Math.random() * (H - 14), v: 0.05 + Math.random() * 0.04, r: 1.7 + Math.random() * 1.6, a: 1, ok: Math.random() < 0.02 });
      }
      draw(dt);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [scale]);
  return <canvas ref={ref} style={{ height: 92, width: "calc(100% + 36px)", margin: "0 -18px" }} aria-hidden="true" />;
}
