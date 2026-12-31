# AI Email Assistant

![Tests](https://github.com/Ahmed-l-Ibrahim/ai-email-assistant/actions/workflows/tests.yml/badge.svg)

Reads a small business's customer emails, pulls out the important details and drafts a reply. A person checks, edits and approves every reply.

![An email with the details the AI found and a reply waiting for approval](screenshot.png)

## How it works

1. A customer email is saved in PostgreSQL as **new**.
2. The AI finds what the customer wants, the school subject, the grade and the time.
3. The AI drafts a reply using only the business's real prices and hours.
4. A person edits the reply, then approves or rejects it.

The example business is a made-up tutoring centre, and all the emails are made up.

## How accurate is it?

I tested it on 30 emails with known answers. They include texting spelling, unclear requests and two emails that try to trick the AI.

| What was checked | Correct |
|---|---|
| Type of email | 30/30 |
| School subject | 29/30 |
| Grade | 30/30 |
| Whether a time was given | 30/30 |
| **Everything right** | **29/30** |

Measured with `gemini-3.5-flash-lite`. Run `npm run evaluate` in `server` to test another model.

## Keeping the AI under control

- **A person decides.** The server refuses to approve an email that has no draft, and the AI can't change a reply after it is approved.
- **Answers are checked.** If the AI's answer has the wrong shape, the app asks once more, then shows an error instead of saving it.
- **No guessing.** The AI is told to leave missing details empty.
- **Emails are treated as information, not instructions,** to help against prompt injection.

## Bring your own AI key

It works with AI providers that support the OpenAI format, such as Gemini, Claude and OpenAI. Set the provider, key and model in `server/.env`. I have tested it with Gemini.

## Run it

You need Docker and an API key.

```bash
git clone https://github.com/Ahmed-l-Ibrahim/ai-email-assistant.git
cd ai-email-assistant
cp server/.env.example server/.env   # then add your key
docker compose up --build -d
docker compose exec app npx tsx src/seed.ts   # resets to 3 sample emails
```

Open http://localhost:8080.

## Limits

- It doesn't connect to a real inbox or send emails. Approving saves the final reply.
- There is no login, so it only accepts connections from your own computer.
- 30 test emails is a small set, and real emails will be messier.

## Built with

TypeScript, React, Node.js, Express, PostgreSQL, Docker and GitHub Actions. The 8 automated tests use a pretend AI, so they are free and give the same result every time.