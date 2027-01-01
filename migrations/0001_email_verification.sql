-- APEX OS email verification
ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0;

-- Existing accounts predate email verification; preserve their current access.
UPDATE users SET email_verified = 1;

CREATE TABLE email_verification_tokens (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_email_verification_tokens_user_id
  ON email_verification_tokens(user_id);

CREATE INDEX idx_email_verification_tokens_expires_at
  ON email_verification_tokens(expires_at);
