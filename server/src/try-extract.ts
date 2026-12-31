import { sampleEmails } from "./emails.ts";
import { extractDetails } from "./extract.ts";

for (const email of sampleEmails) {
  const details = await extractDetails(email.subject, email.body);
  console.log(email.from, details);
}