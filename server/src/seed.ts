import { pool } from "./db.ts";
import { sampleEmails } from "./emails.ts";

await pool.query("TRUNCATE emails RESTART IDENTITY");

for (const email of sampleEmails) {
  await pool.query(
    "INSERT INTO emails (from_address, subject, body) VALUES ($1, $2, $3)",
    [email.from, email.subject, email.body],
  );
}

const result = await pool.query("SELECT id, from_address, status FROM emails ORDER BY id");
console.table(result.rows);

await pool.end();