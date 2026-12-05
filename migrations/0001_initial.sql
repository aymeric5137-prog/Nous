-- NOUS – migration initiale. Aucun jeu de données personnel.
CREATE TABLE IF NOT EXISTS nous_users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 name TEXT NOT NULL, nickname TEXT NOT NULL DEFAULT '',
 salt TEXT NOT NULL, password_hash TEXT NOT NULL,
 verified INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nous_sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES nous_users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nous_sessions_exp ON nous_sessions(expires_at);
CREATE TABLE IF NOT EXISTS nous_auth_tokens (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES nous_users(id) ON DELETE CASCADE,
 purpose TEXT NOT NULL CHECK(purpose IN ('verify','reset')), expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nous_rate_limits (
 bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nous_couples (
 id TEXT PRIMARY KEY, a TEXT NOT NULL REFERENCES nous_users(id), b TEXT NOT NULL REFERENCES nous_users(id),
 created_at INTEGER NOT NULL, CHECK(a<>b)
);
CREATE TRIGGER IF NOT EXISTS nous_unique_couple BEFORE INSERT ON nous_couples
WHEN EXISTS(SELECT 1 FROM nous_couples WHERE a IN (NEW.a,NEW.b) OR b IN (NEW.a,NEW.b))
BEGIN SELECT RAISE(ABORT,'partner_already_linked'); END;
CREATE TABLE IF NOT EXISTS nous_invitations (
 token_hash TEXT PRIMARY KEY, sender TEXT NOT NULL REFERENCES nous_users(id),
 target_email TEXT NOT NULL COLLATE NOCASE, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nous_entries (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES nous_users(id),
 couple_id TEXT REFERENCES nous_couples(id), kind TEXT NOT NULL,
 payload TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nous_entries_owner_kind ON nous_entries(owner_id,kind,created_at);
CREATE INDEX IF NOT EXISTS nous_entries_couple_kind ON nous_entries(couple_id,kind,created_at);
CREATE TABLE IF NOT EXISTS nous_photos (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES nous_users(id),
 couple_id TEXT NOT NULL REFERENCES nous_couples(id), object_key TEXT NOT NULL UNIQUE,
 mime TEXT NOT NULL, size INTEGER NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nous_photos_couple ON nous_photos(couple_id,created_at);
