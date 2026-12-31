/** Geometrie aus dem Mockup: A quer, B hochkant. In beiden kreuzt sich keine Linie. */
export type BlockId = "tools" | "filter" | "engine" | "you" | "lib" | "kb" | "proof" | "clock";
type Point = [number, number];
type Layout = {
  w: number;
  h: number;
  ttl: [number, number, number];
  b: Record<BlockId, [number, number, number, number]>;
  l: Record<string, Point[]>;
  n: Record<string, Point>;
  t: Record<string, [string, number, number, string, number?]>;
};

export const LAY: Record<"A" | "B", Layout> = {
A:{w:1406,h:744,ttl:[43,4,400],
  b:{tools:[43,96,230,250],filter:[373,96,230,250],engine:[703,96,270,250],you:[1073,96,290,250],lib:[43,446,230,240],kb:[373,446,600,240],proof:[1073,446,290,240],clock:[688,4,300,66]},
  l:{l1:[[273,221],[373,221]],l2:[[603,221],[703,221]],k:[[838,346],[838,446]],l4:[[973,221],[1073,221]],l5:[[1218,346],[1218,446]],l6:[[1363,221],[1391,221],[1391,722],[15,722],[15,221],[43,221]],m:[[1073,566],[973,566]],ls:[[273,566],[373,566]],ln:[[158,446],[158,396],[488,396],[488,346]],e1:[[488,96],[488,37],[688,37]],e2:[[988,37],[1218,37],[1218,96]]},
  n:{l1:[323,221],l2:[653,221],k:[838,396],l4:[1023,221],l5:[1218,396],l6:[616,722]},
  t:{l1:['Signal',323,244,'c'],l2:['Fakten',653,244,'c'],k:['Regeln und Kontext',862,396,'lm'],l4:['Hinweis mit Grund',1023,244,'c',78],l5:['Entscheidung',1242,396,'lm'],l6:['zurück ins Werkzeug',638,722,'lm pill'],m:['wird gemerkt',1023,526,'c',70],ls:['fester Stand',323,526,'c',60],ln:['neuer Stand',323,376,'c'],e1:['Eilweg',588,17,'c']}},
B:{w:760,h:1426,ttl:[44,4,640],
  b:{tools:[44,104,290,250],filter:[426,104,290,250],clock:[230,387,300,66],you:[44,486,290,250],engine:[426,486,290,250],kb:[44,836,672,240],proof:[44,1168,290,236],lib:[426,1168,290,236]},
  l:{l1:[[334,229],[426,229]],l2:[[672,354],[672,486]],k:[[571,736],[571,836]],l4:[[426,611],[334,611]],l5:[[44,611],[18,611],[18,1286],[44,1286]],l6:[[72,486],[72,354]],m:[[189,1168],[189,1076]],ls:[[571,1168],[571,1076]],ln:[[716,1286],[743,1286],[743,229],[716,229]],e1:[[600,354],[600,420],[530,420]],e2:[[230,420],[190,420],[190,486]]},
  n:{l1:[380,229],l2:[672,420],k:[571,786],l4:[380,611],l5:[18,786],l6:[72,420]},
  t:{l1:['Signal',380,252,'c'],l2:['Fakten',648,464,'r'],k:['Regeln und Kontext',595,786,'lm'],l4:['Hinweis mit Grund',380,634,'c',74],l5:['Entscheidung',42,786,'lm'],l6:['zurück ins Werkzeug',94,420,'lm',72],m:['wird gemerkt',205,1122,'lm'],ls:['fester Stand',555,1122,'r'],ln:['neuer Stand',732,1122,'r'],e1:['Eilweg',566,400,'c']}}};

export const LINE: Record<string, { no?: number; soft?: true; two?: true }> = {
  l1: { no: 1 }, l2: { no: 2 }, k: { no: 3, two: true }, l4: { no: 4 }, l5: { no: 5 }, l6: { no: 6 },
  m: {}, ls: {}, ln: { soft: true }, e1: { soft: true }, e2: { soft: true },
};

/** Linienzug mit runden Ecken. */
export function route(p: Point[], r = 22): string {
  let d = `M${p[0].join(" ")}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [x0, y0] = p[i - 1], [x, y] = p[i], [x2, y2] = p[i + 1];
    const a = Math.min(r, Math.hypot(x - x0, y - y0) / 2);
    const b = Math.min(r, Math.hypot(x2 - x, y2 - y) / 2);
    d += `L${x + Math.sign(x0 - x) * a} ${y + Math.sign(y0 - y) * a}Q${x} ${y} ${x + Math.sign(x2 - x) * b} ${y + Math.sign(y2 - y) * b}`;
  }
  return `${d}L${p[p.length - 1].join(" ")}`;
}

/** Pfeilspitze am Ende der Strecke p nach q. */
export function arrow(p: Point, q: Point): string {
  const dx = Math.sign(q[0] - p[0]), dy = Math.sign(q[1] - p[1]);
  const x = q[0] - dx * 2, y = q[1] - dy * 2;
  return `M${x} ${y}L${x - dx * 13 - dy * 8} ${y - dy * 13 - dx * 8}L${x - dx * 13 + dy * 8} ${y - dy * 13 + dx * 8}Z`;
}
