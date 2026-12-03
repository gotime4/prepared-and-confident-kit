-- Account-owned survey campaigns with public, privacy-safe responses.
-- Raw IP addresses, user-agent strings, and device fingerprints are intentionally not stored.

CREATE TABLE IF NOT EXISTS survey_campaigns (
  id TEXT PRIMARY KEY,
  owner_user_id INTEGER NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  audience TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'closed')),
  questions_json TEXT NOT NULL DEFAULT '[]',
  settings_json TEXT NOT NULL DEFAULT '{}',
  opens_at DATETIME,
  closes_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_responses (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL,
  answers_json TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'direct',
  channel TEXT NOT NULL DEFAULT '',
  completion_seconds INTEGER,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (campaign_id) REFERENCES survey_campaigns (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_survey_campaigns_owner ON survey_campaigns (owner_user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_survey_campaigns_slug ON survey_campaigns (slug);
CREATE INDEX IF NOT EXISTS idx_survey_responses_campaign ON survey_responses (campaign_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_survey_responses_source ON survey_responses (campaign_id, source);
