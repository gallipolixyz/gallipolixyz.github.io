CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('career', 'guest')),
  applicant_email TEXT NOT NULL,
  applicant_name TEXT NOT NULL,
  message TEXT NOT NULL,
  portfolio TEXT NOT NULL,
  delivery TEXT NOT NULL DEFAULT 'pending' CHECK (delivery IN ('pending', 'sent', 'failed')),
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'in_review', 'information_requested', 'closed')),
  result TEXT NOT NULL DEFAULT '',
  owner_subject TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT
);
CREATE INDEX applications_owner ON applications(owner_subject, created_at);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  google_subject TEXT NOT NULL,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE oauth_attempts (
  state_hash TEXT PRIMARY KEY,
  verifier TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
