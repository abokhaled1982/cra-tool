import { env, pipeline, type FeatureExtractionPipeline } from "@huggingface/transformers";
import { fileURLToPath } from "node:url";
import { db } from "./db";
import type { Scope } from "./product";

/** Läuft lokal auf der CPU. Nur das Modell wird einmalig geladen, Projektdaten verlassen den Rechner nicht. */
env.cacheDir = fileURLToPath(new URL("../.models", import.meta.url));
let model: Promise<FeatureExtractionPipeline> | undefined;
const load = () =>
  (model ??= pipeline("feature-extraction", "Xenova/multilingual-e5-small", { dtype: "q8" }).catch((e) => {
    model = undefined;
    throw e;
  }) as Promise<FeatureExtractionPipeline>);

export async function embed(kind: "query" | "passage", texts: string[]): Promise<number[][]> {
  const run = await load();
  const out = await run(texts.map((t) => `${kind}: ${t}`), { pooling: "mean", normalize: true });
  return out.tolist() as number[][];
}
export const vector = (v: number[]) => `[${v.join(",")}]`;

let working: Promise<void> | null = null;
export let embedError = "";
/** Berechnet fehlende Vektoren im Hintergrund, in kleinen Paketen. */
export function embedMissing(s: Scope): Promise<void> {
  return (working ??= (async () => {
    try {
      for (;;) {
        const { rows } = await db.query(
          "SELECT node_id, ord, hash, text FROM chunk WHERE organization = $1 AND project = $2 AND embedding IS NULL ORDER BY length(text) LIMIT 16", [s.organization, s.project]);
        if (!rows.length) break;
        const vectors = await embed("passage", rows.map((r) => r.text));
        for (const [i, r] of rows.entries())
          await db.query("UPDATE chunk SET embedding = $5 WHERE organization = $1 AND project = $2 AND node_id = $3 AND ord = $4 AND hash = $6",
            [s.organization, s.project, r.node_id, r.ord, vector(vectors[i]), r.hash]);
      }
      embedError = "";
    } catch (e) {
      console.error("Vektoren:", e);
      embedError = "Das Suchmodell ist nicht geladen. Gesucht wird bis dahin nur nach dem Wortlaut.";
    } finally {
      working = null;
    }
  })());
}
