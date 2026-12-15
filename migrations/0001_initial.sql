CREATE TABLE IF NOT EXISTS content (
  key TEXT PRIMARY KEY NOT NULL CHECK (key IN ('classes', 'site')),
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT PRIMARY KEY NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_window ON login_attempts(window_start);
