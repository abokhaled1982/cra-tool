type Point = [number, number];

/** Form und Punkte wie im Mockup. Reine Darstellung, noch keine Daten. */
export const LOBE: Point[][] = [[[140,300],[132,245],[150,185],[192,132],[252,96],[318,76],[378,72],[388,120],[374,172],[366,222],[352,262],[300,290],[244,318],[190,338],[152,330]],
  [[400,71],[462,70],[530,82],[590,108],[636,146],[624,190],[600,232],[590,262],[530,262],[470,258],[410,264],[372,266],[381,222],[390,172],[404,120]],
  [[652,160],[690,202],[714,252],[724,306],[714,352],[690,386],[650,380],[622,344],[604,302],[606,262],[620,226],[640,190]],
  [[214,352],[262,324],[318,298],[372,282],[440,274],[510,274],[586,278],[602,320],[624,362],[612,392],[560,418],[490,436],[420,444],[350,440],[286,424],[236,396]],
  [[508,452],[566,434],[624,410],[680,404],[706,424],[704,464],[672,500],[622,518],[568,512],[526,488]]];
export const STEM: Point[] = [[448,458],[494,450],[512,494],[530,548],[540,604],[503,606],[484,556],[466,506]];

export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function spline(p: Point[], steps = 8): Point[] {
  const out: Point[] = [], n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const at = (j: 0 | 1) =>
        0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  return out;
}

export const outline = (p: Point[]) =>
  `M${spline(p).map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;

export function inside(x: number, y: number, P: Point[]) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i], [d, e] = P[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
}

const { dots, edges } = (() => {
  const R = random(17), counts = [26, 22, 10, 25, 10];
  const dots: { x: number; y: number; r: number; blink: number | null }[] = [];
  let edges = "";
  LOBE.forEach((lobe, i) => {
    const P = spline(lobe), X = P.map((p) => p[0]), Y = P.map((p) => p[1]);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    const pts: Point[] = [];
    const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (let n = 0; n < counts[i]; n++) {
      let best: Point | null = null, distance = -1;
      for (let t = 0; t < 50; t++) {
        const q: Point = [x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)];
        if (![[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]].every(([a, c]) => inside(q[0] + a, q[1] + c, P))) continue;
        const d = Math.min(1e9, ...pts.map((p) => far(p, q)));
        if (d > distance) { distance = d; best = q; }
      }
      if (best) pts.push(best);
    }
    for (const p of pts) {
      const blink = R() < 0.2 ? (dots.length * 7) % 19 : null;
      dots.push({ x: p[0], y: p[1], r: 4 + R() * 2.2, blink });
      for (const q of pts.filter((o) => o !== p).sort((a, b) => far(a, p) - far(b, p)).slice(0, 2))
        edges += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    }
  });
  return { dots, edges };
})();

export const Brain = () => (
  <svg className="brain" viewBox="122 56 612 494" aria-hidden="true">
    {[...LOBE, STEM].map((p, i) => <path key={i} className="lo" d={outline(p)} />)}
    <path className="ed" d={edges} />
    {dots.map((d, i) => (
      <circle
        key={i}
        className={d.blink === null ? "dt" : "dt tw"}
        style={d.blink === null ? undefined : { ["--i" as string]: d.blink }}
        cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(1)}
      />
    ))}
  </svg>
);
