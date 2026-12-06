-- Ciel intérieur : une météo par personne et par jour, partage révocable.
CREATE TABLE IF NOT EXISTS nous_sky (
 owner_id TEXT NOT NULL REFERENCES nous_users(id) ON DELETE CASCADE,
 day TEXT NOT NULL,
 body INTEGER CHECK(body BETWEEN 0 AND 4),
 mind INTEGER CHECK(mind BETWEEN 0 AND 4),
 heart INTEGER CHECK(heart BETWEEN 0 AND 4),
 together INTEGER CHECK(together BETWEEN 0 AND 4),
 shared_couple_id TEXT REFERENCES nous_couples(id) ON DELETE SET NULL,
 causes TEXT NOT NULL DEFAULT '[]',
 needs TEXT NOT NULL DEFAULT '[]',
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(owner_id,day)
);
CREATE INDEX IF NOT EXISTS nous_sky_share ON nous_sky(shared_couple_id,day);
