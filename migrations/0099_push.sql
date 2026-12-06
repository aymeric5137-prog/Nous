CREATE TABLE IF NOT EXISTS nous_push_keys (
 id INTEGER PRIMARY KEY CHECK(id=1), public_key TEXT NOT NULL, private_jwk TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS nous_push_subs (
 endpoint TEXT PRIMARY KEY, user_id TEXT NOT NULL, session_hash TEXT NOT NULL,
 p256dh TEXT NOT NULL, auth TEXT NOT NULL, prefs TEXT NOT NULL,
 created_at INTEGER NOT NULL, last_test INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS nous_push_subs_user ON nous_push_subs(user_id);
CREATE INDEX IF NOT EXISTS nous_push_subs_session ON nous_push_subs(session_hash);
CREATE TABLE IF NOT EXISTS nous_push_sent (
 endpoint TEXT NOT NULL, notice_key TEXT NOT NULL, created_at INTEGER NOT NULL,
 PRIMARY KEY(endpoint,notice_key)
);
