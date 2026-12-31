import { extractDetails } from "./extract.ts";
import { testEmails } from "./test-emails.ts";

const WAIT_MS = 5000;
const right = { intent: 0, subject: 0, grade: 0, time: 0, everything: 0 };
let tested = 0;

for (const [index, email] of testEmails.entries()) {
  if (index > 0) {
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
  }

  let found;
  try {
    found = await extractDetails("(no subject)", email.body);
  } catch (error) {
    console.error(`Stopped early: ${(error as Error).message}`);
    break;
  }
  tested++;

  const checks = {
    intent: found.intent === email.intent,
    subject: (found.subject?.toLowerCase() ?? null) === email.subject,
    grade: found.grade === email.grade,
    time: (found.requestedTime !== null) === email.hasTime,
  };

  if (checks.intent) right.intent++;
  if (checks.subject) right.subject++;
  if (checks.grade) right.grade++;
  if (checks.time) right.time++;

  if (Object.values(checks).every(Boolean)) {
    right.everything++;
    console.log(`${tested}. ok`);
  } else {
    console.log(`${tested}. WRONG: ${email.body}`);
    console.log("   expected:", email.intent, email.subject, email.grade, email.hasTime ? "a time" : "no time");
    console.log("   got:     ", found.intent, found.subject, found.grade, found.requestedTime);
  }
}

console.log(`\nTested ${tested} of ${testEmails.length} emails with ${process.env.AI_MODEL}`);
for (const [name, count] of Object.entries(right)) {
  const percent = tested === 0 ? 0 : (100 * count) / tested;
  console.log(`${name.padEnd(12)}${count}/${tested}  ${percent.toFixed(1)}%`);
}