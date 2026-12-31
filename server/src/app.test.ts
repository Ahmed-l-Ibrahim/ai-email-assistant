import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import { app } from "./app.ts";
import { pool } from "./db.ts";

const GOOD_DETAILS = JSON.stringify({
  intent: "book",
  subject: "math",
  grade: 9,
  requestedTime: null,
  summary: "Wants to book math.",
});

// A pretend AI, so the tests are free and always give the same answers.
let aiAnswers: string[] = [];
const fakeAI = createServer((req, res) => {
  req.resume();
  const content = aiAnswers.shift() ?? "";
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content } }] }));
});

const server = app.listen(0);
const address = `http://localhost:${(server.address() as AddressInfo).port}`;

async function post(path: string, data: object = {}) {
  const response = await fetch(address + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return { status: response.status, data: await response.json() };
}

function addEmail() {
  return post("/emails", { from: "sara@example.com", subject: "Math", body: "Grade 9 math please" });
}

before(() => {
  fakeAI.listen(4999);
});

beforeEach(async () => {
  aiAnswers = [];
  await pool.query("TRUNCATE emails RESTART IDENTITY");
});

after(async () => {
  server.close();
  fakeAI.close();
  await pool.end();
});

test("a new email is saved as new", async () => {
  const result = await addEmail();
  assert.equal(result.status, 201);
  assert.equal(result.data.status, "new");
});

test("an email with missing parts is refused", async () => {
  const result = await post("/emails", { from: "sara@example.com" });
  assert.equal(result.status, 400);
});

test("the AI reads the email and drafts a reply", async () => {
  await addEmail();
  aiAnswers = [GOOD_DETAILS, "Hello Sara!"];
  const result = await post("/emails/1/draft");
  assert.equal(result.data.status, "drafted");
  assert.equal(result.data.details.grade, 9);
  assert.equal(result.data.reply, "Hello Sara!");
});

test("nothing can be approved without a draft", async () => {
  await addEmail();
  const result = await post("/emails/1/approve", { reply: "Hi" });
  assert.equal(result.status, 409);
});

test("approving saves the person's edited reply", async () => {
  await addEmail();
  aiAnswers = [GOOD_DETAILS, "Hello Sara!"];
  await post("/emails/1/draft");
  const result = await post("/emails/1/approve", { reply: "Edited by a person" });
  assert.equal(result.data.status, "approved");
  assert.equal(result.data.reply, "Edited by a person");
});

test("an approved email cannot be changed by the AI", async () => {
  await addEmail();
  aiAnswers = [GOOD_DETAILS, "Hello Sara!"];
  await post("/emails/1/draft");
  await post("/emails/1/approve", { reply: "Final" });
  const result = await post("/emails/1/draft");
  assert.equal(result.status, 409);
});

test("a badly shaped AI answer is asked for again", async () => {
  await addEmail();
  aiAnswers = ['{"intent":"buy"}', GOOD_DETAILS, "Hello Sara!"];
  const result = await post("/emails/1/draft");
  assert.equal(result.status, 200);
  assert.equal(result.data.details.intent, "book");
});

test("if the AI keeps failing, the email stays new", async () => {
  await addEmail();
  aiAnswers = ["sorry", "sorry"];
  const result = await post("/emails/1/draft");
  assert.equal(result.status, 502);
  const email = await (await fetch(`${address}/emails/1`)).json();
  assert.equal(email.status, "new");
});