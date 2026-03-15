const express = require("express");
const router = express.Router();
const { customAlphabet } = require("nanoid");
const db = require("../db/links");
const { isValidUrl, isValidCode } = require("../middleware/validate");

// nanoid: 7-character codes from alphanumeric alphabet
const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", 7);

// GET /api/links — list all links
router.get("/", async (req, res) => {
  try {
    const links = await db.listLinks();
    res.json(links);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/links — create a link
router.post("/", async (req, res) => {
  const { url, code: rawCode } = req.body || {};

  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "url is required" });
  }
  if (!isValidUrl(url)) {
    return res.status(400).json({ error: "Invalid URL — must start with http:// or https://" });
  }

  let code = rawCode && rawCode.trim();
  if (code) {
    if (!isValidCode(code)) {
      return res.status(400).json({
        error: "Custom code must be 6–8 alphanumeric characters (A-Z, a-z, 0-9)",
      });
    }
  } else {
    code = nanoid();
  }

  try {
    const link = await db.createLink(code, url);
    return res.status(201).json(link);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: `Code "${code}" already exists` });
    }
    console.error(err);
    return res.status(500).json({ error: "Database error" });
  }
});

// GET /api/links/:code — stats for one link
router.get("/:code", async (req, res) => {
  try {
    const link = await db.getLinkByCode(req.params.code);
    if (!link) return res.status(404).json({ error: "Link not found" });
    res.json(link);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// DELETE /api/links/:code — delete a link
router.delete("/:code", async (req, res) => {
  try {
    const deleted = await db.deleteLink(req.params.code);
    if (!deleted) return res.status(404).json({ error: "Link not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
