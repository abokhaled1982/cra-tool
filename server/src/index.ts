import express, { type ErrorRequestHandler } from "express";
import { migrate } from "./db";
import * as tools from "./tools";

const app = express();
app.use(express.json());

app.get("/api/tools", async (_req, res) => {
  res.json(await tools.overview());
});
app.post("/api/tools/connect", async (req, res) => {
  const { link, pat } = req.body ?? {};
  if (typeof link !== "string" || typeof pat !== "string" || !link.trim() || !pat.trim())
    throw new tools.UserError("Link und PAT müssen ausgefüllt sein.");
  res.json(await tools.connect(link, pat));
});
app.post("/api/tools/sync", async (_req, res) => {
  res.json(await tools.sync());
});
app.delete("/api/tools", async (_req, res) => {
  await tools.disconnect();
  res.json(await tools.overview());
});
app.get("/api/signals", async (req, res) => {
  const { kind } = req.query;
  res.json(await tools.signals(typeof kind === "string" ? kind : undefined));
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const known = err instanceof tools.UserError;
  if (!known) console.error(err);
  res
    .status(known ? 400 : (err.status ?? 500))
    .json({ error: known ? err.message : "Interner Fehler. Details stehen im Server-Log." });
};
app.use(onError);

await migrate();
// Nur lokal erreichbar: Es gibt noch keine Anmeldung.
app.listen(3001, "127.0.0.1", () => console.log("API: http://127.0.0.1:3001"));
