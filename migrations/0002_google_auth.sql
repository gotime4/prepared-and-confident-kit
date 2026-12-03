-- Run once before deploying the Google-only authentication worker.
-- Existing password accounts are retained for data migration but can no longer
-- sign in through the application.
ALTER TABLE users ADD COLUMN google_sub TEXT;
ALTER TABLE users ADD COLUMN avatar_url TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users (google_sub);
