import pg from "pg";

export const db = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ?? "postgres://cra:cra@127.0.0.1:5433/cra",
});

export async function migrate() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS connection (
      id            int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      organization  text NOT NULL,
      project       text NOT NULL,
      pat_encrypted text NOT NULL,
      last_sync_at  timestamptz,
      report        jsonb NOT NULL DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS signal (
      id           bigserial PRIMARY KEY,
      organization text NOT NULL,
      project      text NOT NULL,
      kind         text NOT NULL,
      external_id  text NOT NULL,
      version      text NOT NULL,
      title        text NOT NULL,
      detail       text NOT NULL,
      actor        text NOT NULL,
      url          text NOT NULL,
      occurred_at  timestamptz NOT NULL,
      received_at  timestamptz NOT NULL DEFAULT now(),
      raw          jsonb NOT NULL,
      UNIQUE (organization, project, kind, external_id, version)
    );
    CREATE INDEX IF NOT EXISTS signal_recent
      ON signal (organization, project, occurred_at DESC);
  `);
}
