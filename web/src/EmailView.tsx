import { useState } from "react";
import { approveReply, draftReply, rejectReply, type Email } from "./api.ts";

type Props = {
  email: Email;
  busy: boolean;
  run: (action: () => Promise<Email>) => void;
};

export default function EmailView({ email, busy, run }: Props) {
  const [reply, setReply] = useState(email.reply ?? "");
  const { details } = email;

  return (
    <main className="view">
      <h2>{email.subject}</h2>
      <p className="muted">From {email.from_address}</p>
      <p className="body">{email.body}</p>

      {details && (
        <section>
          <h3>What the AI found</h3>
          <dl>
            <div><dt>Type of email</dt><dd>{details.intent}</dd></div>
            <div><dt>Subject</dt><dd>{details.subject ?? "Not given"}</dd></div>
            <div><dt>Grade</dt><dd>{details.grade ?? "Not given"}</dd></div>
            <div><dt>Time</dt><dd>{details.requestedTime ?? "Not given"}</dd></div>
          </dl>
        </section>
      )}

      {email.status === "new" && (
        <button className="primary" disabled={busy} onClick={() => run(() => draftReply(email.id))}>
          {busy ? "Writing..." : "Write a reply with AI"}
        </button>
      )}

      {email.status === "drafted" && (
        <section>
          <h3><label htmlFor="reply">Reply (you can edit it)</label></h3>
          <textarea
            id="reply"
            rows={8}
            value={reply}
            disabled={busy}
            onChange={(event) => setReply(event.target.value)}
          />
          <div className="buttons">
            <button
              className="primary"
              disabled={busy || !reply.trim()}
              onClick={() => run(() => approveReply(email.id, reply))}
            >
              Approve
            </button>
            <button disabled={busy} onClick={() => run(() => rejectReply(email.id))}>
              Reject
            </button>
            <button disabled={busy} onClick={() => run(() => draftReply(email.id))}>
              {busy ? "Working..." : "Write it again"}
            </button>
          </div>
        </section>
      )}

      {(email.status === "approved" || email.status === "rejected") && (
        <section>
          <h3>{email.status === "approved" ? "Approved reply" : "Rejected reply"}</h3>
          <p className="body">{email.reply}</p>
        </section>
      )}
    </main>
  );
}