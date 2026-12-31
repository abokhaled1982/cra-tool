import pg from "pg";

export const db = new pg.Pool({
  connectionString:
    process.env.DATABASE_URL ?? "postgres://cra:cra@127.0.0.1:5433/cra",
});

export async function transaction<T>(work: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function migrate() {
  await db.query(`
    CREATE EXTENSION IF NOT EXISTS vector;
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

    CREATE TABLE IF NOT EXISTS library_release (
      id         serial PRIMARY KEY,
      label      text NOT NULL,
      sha256     text NOT NULL,
      clauses    jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS library_item (
      release_id int REFERENCES library_release ON DELETE CASCADE,
      key        text NOT NULL,
      hash       text NOT NULL,
      data       jsonb NOT NULL,
      PRIMARY KEY (release_id, key)
    );

    -- Ein Produkt je Azure-DevOps-Projekt. facts: {key: true|false}, fehlt = noch offen.
    CREATE TABLE IF NOT EXISTS product (
      organization text NOT NULL,
      project      text NOT NULL,
      release_id   int NOT NULL REFERENCES library_release,
      facts        jsonb NOT NULL DEFAULT '{}',
      level        int CHECK (level BETWEEN 1 AND 4),
      PRIMARY KEY (organization, project)
    );
    -- Entscheidungen werden nie geändert, nur ergänzt.
    CREATE TABLE IF NOT EXISTS decision (
      id           serial PRIMARY KEY,
      organization text NOT NULL,
      project      text NOT NULL,
      signal_id    bigint REFERENCES signal,
      action       text NOT NULL,
      title        text NOT NULL,
      rationale    text NOT NULL,
      decided_by   text NOT NULL,
      decided_at   timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS triage (
      signal_id  bigint PRIMARY KEY REFERENCES signal,
      outcome    text NOT NULL CHECK (outcome IN ('stop', 'engine', 'express')),
      reason     text NOT NULL,
      matches    jsonb NOT NULL,
      decided_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS assessment (
      signal_id    bigint PRIMARY KEY REFERENCES signal,
      stage        int NOT NULL,
      status       text NOT NULL CHECK (status IN ('open', 'done', 'decided', 'superseded')),
      result       jsonb NOT NULL,
      decision_id  int REFERENCES decision,
      evaluated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS document (
      id           serial PRIMARY KEY,
      organization text NOT NULL,
      project      text NOT NULL,
      origin       text NOT NULL,
      title        text NOT NULL,
      url          text NOT NULL,
      text         text NOT NULL,
      updated_at   timestamptz NOT NULL DEFAULT now(),
      UNIQUE (organization, project, origin)
    );
    CREATE TABLE IF NOT EXISTS node (
      organization text NOT NULL,
      project      text NOT NULL,
      id           text NOT NULL,
      area         text NOT NULL,
      type         text NOT NULL,
      title        text NOT NULL,
      text         text NOT NULL,
      source       text NOT NULL,
      url          text NOT NULL,
      authority    text NOT NULL,
      state        text NOT NULL,
      tone         text NOT NULL,
      topics       text[] NOT NULL,
      PRIMARY KEY (organization, project, id)
    );
    CREATE TABLE IF NOT EXISTS edge (
      organization text NOT NULL,
      project      text NOT NULL,
      a            text NOT NULL,
      b            text NOT NULL,
      relation     text NOT NULL,
      hot          boolean NOT NULL,
      PRIMARY KEY (organization, project, a, b, relation)
    );
    CREATE TABLE IF NOT EXISTS chunk (
      organization text NOT NULL,
      project      text NOT NULL,
      node_id      text NOT NULL,
      ord          int NOT NULL,
      hash         text NOT NULL,
      text         text NOT NULL,
      embedding    vector(384),
      words        tsvector GENERATED ALWAYS AS (to_tsvector('simple', text)) STORED,
      PRIMARY KEY (organization, project, node_id, ord)
    );
    CREATE INDEX IF NOT EXISTS chunk_words ON chunk USING gin (words);
  `);
}
