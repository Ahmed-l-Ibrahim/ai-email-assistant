import express from "express";
import { pool } from "./db.ts";
import { extractDetails } from "./extract.ts";
import { writeReply } from "./reply.ts";

const app = express();
app.use(express.json());

app.param("id", (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    res.status(400).json({ error: "id must be a whole number" });
    return;
  }
  next();
});

app.get("/emails", async (req, res) => {
  const result = await pool.query("SELECT * FROM emails ORDER BY received_at DESC, id DESC");
  res.json(result.rows);
});

app.get("/emails/:id", async (req, res) => {
  const result = await pool.query("SELECT * FROM emails WHERE id = $1", [req.params.id]);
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

app.post("/emails/:id/draft", async (req, res) => {
  const found = await pool.query("SELECT * FROM emails WHERE id = $1", [req.params.id]);
  const email = found.rows[0];
  if (!email) {
    res.status(404).json({ error: "email not found" });
    return;
  }
  if (email.status !== "new" && email.status !== "drafted") {
    res.status(409).json({ error: `email is already ${email.status}` });
    return;
  }

  let details;
  let reply;
  try {
    details = await extractDetails(email.subject, email.body);
    reply = await writeReply(email.subject, email.body, details);
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "the AI could not write a reply, try again" });
    return;
  }

  const result = await pool.query(
    `UPDATE emails SET details = $1, reply = $2, status = 'drafted'
     WHERE id = $3 AND status IN ('new', 'drafted') RETURNING *`,
    [details, reply, email.id],
  );
  if (result.rows.length === 0) {
    res.status(409).json({ error: "someone already finished this email" });
    return;
  }
  res.json(result.rows[0]);
});

app.post("/emails/:id/approve", async (req, res) => {
  const reply = req.body?.reply;
  if (typeof reply !== "string" || !reply.trim()) {
    res.status(400).json({ error: "reply is required" });
    return;
  }

  const result = await pool.query(
    `UPDATE emails SET reply = $1, status = 'approved'
     WHERE id = $2 AND status = 'drafted' RETURNING *`,
    [reply.trim(), req.params.id],
  );
  if (result.rows.length === 0) {
    res.status(409).json({ error: "only a drafted email can be approved" });
    return;
  }
  res.json(result.rows[0]);
});

app.post("/emails/:id/reject", async (req, res) => {
  const result = await pool.query(
    "UPDATE emails SET status = 'rejected' WHERE id = $1 AND status = 'drafted' RETURNING *",
    [req.params.id],
  );
  if (result.rows.length === 0) {
    res.status(409).json({ error: "only a drafted email can be rejected" });
    return;
  }
  res.json(result.rows[0]);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});