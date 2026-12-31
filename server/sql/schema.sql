CREATE TABLE IF NOT EXISTS emails (
  id SERIAL PRIMARY KEY,
  from_address TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'drafted', 'approved', 'rejected')),
  details JSONB,
  reply TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);