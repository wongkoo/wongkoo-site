-- Both Pages sites use the same TOWN_JURY binding. No per-voter records.
CREATE TABLE IF NOT EXISTS town_jury_cases (
    case_key TEXT PRIMARY KEY NOT NULL CHECK(length(case_key) = 16),
    story INTEGER NOT NULL CHECK(story BETWEEN 0 AND 5),
    votes_a INTEGER NOT NULL DEFAULT 0 CHECK(votes_a >= 0),
    votes_b INTEGER NOT NULL DEFAULT 0 CHECK(votes_b >= 0),
    votes_c INTEGER NOT NULL DEFAULT 0 CHECK(votes_c >= 0),
    expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS town_jury_expiry ON town_jury_cases(expires_at);
