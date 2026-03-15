const express = require("express");
const router = express.Router();
const db = require("../db/links");

const startTime = Date.now();

// GET /health — human-readable health page
router.get("/health", (req, res) => {
  res.sendFile("healthz.html", { root: "src/views" });
});

// GET /healthz
router.get("/healthz", async (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  let dbOk = false;
  try {
    const pool = require("../db/pool");
    await pool.query("SELECT 1");
    dbOk = true;
  } catch {}

  res.json({
    ok: true,
    version: "1.0",
    uptime_seconds: uptimeSeconds,
    database: dbOk ? "connected" : "unreachable",
    node_version: process.version,
    env: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// GET / — Dashboard (served as static HTML, data loaded via JS fetch)
router.get("/", (req, res) => {
  res.sendFile("dashboard.html", { root: "src/views" });
});

// GET /code/:code — Stats page
router.get("/code/:code", (req, res) => {
  res.sendFile("stats.html", { root: "src/views" });
});

// GET /:code — Redirect
router.get("/:code", async (req, res) => {
  const { code } = req.params;
  // Don't try to redirect reserved paths
  if (["favicon.ico", "robots.txt"].includes(code)) return res.sendStatus(404);

  try {
    const link = await db.recordClick(code);
    if (!link) return res.status(404).sendFile("404.html", { root: "src/views" });
    res.redirect(302, link.target_url);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
