export type Email = {
  id: number;
  from_address: string;
  subject: string;
  body: string;
  status: "new" | "drafted" | "approved" | "rejected";
  details: {
    intent: string;
    subject: string | null;
    grade: number | null;
    requestedTime: string | null;
    summary: string;
  } | null;
  reply: string | null;
};

async function send<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(data?.error ?? "Could not reach the server");
  }
  return data;
}

export function getEmails() {
  return send<Email[]>("/emails");
}

export function draftReply(id: number) {
  return send<Email>(`/emails/${id}/draft`, { method: "POST" });
}

export function approveReply(id: number, reply: string) {
  return send<Email>(`/emails/${id}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reply }),
  });
}

export function rejectReply(id: number) {
  return send<Email>(`/emails/${id}/reject`, { method: "POST" });
}