-- NOUS – migration initiale. Aucun jeu de données personnel.
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 name TEXT NOT NULL, nickname TEXT NOT NULL DEFAULT '',
 salt TEXT NOT NULL, password_hash TEXT NOT NULL,
 verified INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_exp ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS auth_tokens (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 purpose TEXT NOT NULL CHECK(purpose IN ('verify','reset')), expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rate_limits (
 bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS couples (
 id TEXT PRIMARY KEY, a TEXT NOT NULL REFERENCES users(id), b TEXT NOT NULL REFERENCES users(id),
 created_at INTEGER NOT NULL, CHECK(a<>b)
);
CREATE TRIGGER IF NOT EXISTS unique_couple BEFORE INSERT ON couples
WHEN EXISTS(SELECT 1 FROM couples WHERE a IN (NEW.a,NEW.b) OR b IN (NEW.a,NEW.b))
BEGIN SELECT RAISE(ABORT,'partner_already_linked'); END;
CREATE TABLE IF NOT EXISTS invitations (
 token_hash TEXT PRIMARY KEY, sender TEXT NOT NULL REFERENCES users(id),
 target_email TEXT NOT NULL COLLATE NOCASE, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS entries (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id),
 couple_id TEXT REFERENCES couples(id), kind TEXT NOT NULL,
 payload TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS entries_owner_kind ON entries(owner_id,kind,created_at);
CREATE INDEX IF NOT EXISTS entries_couple_kind ON entries(couple_id,kind,created_at);
CREATE TABLE IF NOT EXISTS photos (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id),
 couple_id TEXT NOT NULL REFERENCES couples(id), object_key TEXT NOT NULL UNIQUE,
 mime TEXT NOT NULL, size INTEGER NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS photos_couple ON photos(couple_id,created_at);
