CREATE TABLE IF NOT EXISTS nous_native_push (
 token TEXT PRIMARY KEY, user_id TEXT NOT NULL, session_hash TEXT NOT NULL,
 prefs TEXT NOT NULL, created_at INTEGER NOT NULL, last_test INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS nous_native_push_user ON nous_native_push(user_id);
CREATE INDEX IF NOT EXISTS nous_native_push_session ON nous_native_push(session_hash);
CREATE TABLE IF NOT EXISTS nous_native_push_sent (
 token TEXT NOT NULL, notice_key TEXT NOT NULL, created_at INTEGER NOT NULL,
 PRIMARY KEY(token, notice_key)
);
