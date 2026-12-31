import express from "express";
import { pool } from "./db.ts";

const app = express();
app.use(express.json());

app.get("/emails", async (req, res) => {
  const result = await pool.query("SELECT * FROM emails ORDER BY received_at DESC, id DESC");
  res.json(result.rows);
});

app.get("/emails/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "id must be a whole number" });
    return;
  }

  const result = await pool.query("SELECT * FROM emails WHERE id = $1", [id]);
  if (result.rows.length === 0) {
    res.status(404).json({ error: "email not found" });
    return;
  }
  res.json(result.rows[0]);
});

app.post("/emails", async (req, res) => {
  const { from, subject, body } = req.body ?? {};
  if (!from || !subject || !body) {
    res.status(400).json({ error: "from, subject and body are required" });
    return;
  }

  const result = await pool.query(
    "INSERT INTO emails (from_address, subject, body) VALUES ($1, $2, $3) RETURNING *",
    [from, subject, body],
  );
  res.status(201).json(result.rows[0]);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});