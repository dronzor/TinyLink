const pool = require("./pool");

/**
 * Return all links ordered by creation date descending.
 */
async function listLinks() {
  const { rows } = await pool.query(
    `SELECT id, code, target_url, clicks, last_clicked_at, created_at
       FROM links
      ORDER BY created_at DESC`
  );
  return rows;
}

/**
 * Return a single link by short code, or null if not found.
 */
async function getLinkByCode(code) {
  const { rows } = await pool.query(
    `SELECT id, code, target_url, clicks, last_clicked_at, created_at
       FROM links WHERE code = $1`,
    [code]
  );
  return rows[0] || null;
}

/**
 * Insert a new link. Throws with code "23505" (unique_violation) if code already exists.
 */
async function createLink(code, targetUrl) {
  const { rows } = await pool.query(
    `INSERT INTO links (code, target_url)
          VALUES ($1, $2)
     RETURNING id, code, target_url, clicks, last_clicked_at, created_at`,
    [code, targetUrl]
  );
  return rows[0];
}

/**
 * Increment clicks + set last_clicked_at. Returns the updated row or null.
 */
async function recordClick(code) {
  const { rows } = await pool.query(
    `UPDATE links
        SET clicks = clicks + 1,
            last_clicked_at = NOW()
      WHERE code = $1
  RETURNING id, code, target_url, clicks, last_clicked_at, created_at`,
    [code]
  );
  return rows[0] || null;
}

/**
 * Delete a link by code. Returns true if a row was deleted.
 */
async function deleteLink(code) {
  const result = await pool.query(`DELETE FROM links WHERE code = $1`, [code]);
  return result.rowCount > 0;
}

module.exports = { listLinks, getLinkByCode, createLink, recordClick, deleteLink };
