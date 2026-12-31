import { useEffect, useState } from "react";
import { getEmails, type Email } from "./api.ts";
import EmailView from "./EmailView.tsx";

export default function App() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getEmails()
      .then(setEmails)
      .catch((problem: Error) => setError(problem.message));
  }, []);

  async function run(action: () => Promise<Email>) {
    setBusy(true);
    setError("");
    try {
      const updated = await action();
      setEmails((old) => old.map((email) => (email.id === updated.id ? updated : email)));
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const selected = emails.find((email) => email.id === selectedId) ?? emails[0];
  const waiting = emails.filter((email) => email.status === "new" || email.status === "drafted");

  return (
    <>
      <header>
        <h1>AI Email Assistant</h1>
        <span>{waiting.length} waiting for you</span>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="layout">
        <nav aria-label="Emails">
          {emails.map((email) => (
            <button
              key={email.id}
              className={email.id === selected?.id ? "item active" : "item"}
              onClick={() => setSelectedId(email.id)}
            >
              <strong>{email.subject}</strong>
              <span className="muted">{email.from_address}</span>
              <span className={`status ${email.status}`}>{email.status}</span>
            </button>
          ))}
        </nav>

        {selected && (
          <EmailView key={`${selected.id}-${selected.reply}`} email={selected} busy={busy} run={run} />
        )}
      </div>
    </>
  );
}