require("dotenv").config();
const pool = require("./pool");

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS links (
        id          SERIAL PRIMARY KEY,
        code        VARCHAR(16) UNIQUE NOT NULL,
        target_url  TEXT NOT NULL,
        clicks      INTEGER NOT NULL DEFAULT 0,
        last_clicked_at TIMESTAMPTZ,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS links_code_idx ON links(code);
    `);
    console.log("✅ Migration complete — links table ready.");
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
