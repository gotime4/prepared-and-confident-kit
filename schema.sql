-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  name TEXT NOT NULL,
  google_sub TEXT UNIQUE,
  avatar_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT UNIQUE NOT NULL,
  user_id INTEGER NOT NULL,
  expiration DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Create user_data table
CREATE TABLE IF NOT EXISTS user_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  data TEXT DEFAULT '{}',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions (token);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_user_data_user_id ON user_data (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users (google_sub);

CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'community',
  owner_user_id INTEGER NOT NULL REFERENCES users(id), retention_days INTEGER NOT NULL DEFAULT 365,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS organization_members (
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('owner','admin','coordinator')), PRIMARY KEY(organization_id,user_id)
);
CREATE TABLE IF NOT EXISTS workspace_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  intent TEXT NOT NULL DEFAULT 'household', guided INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS workspace_invitations (
  id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, inviter_id INTEGER NOT NULL REFERENCES users(id),
  organization_id TEXT REFERENCES organizations(id) ON DELETE CASCADE, email TEXT NOT NULL, role TEXT NOT NULL,
  expires_at TEXT NOT NULL, accepted_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS household_helpers (
  owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  helper_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY(owner_id,helper_id)
);
CREATE TABLE IF NOT EXISTS organization_documents (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, title TEXT NOT NULL, content_json TEXT NOT NULL DEFAULT '{}', revision INTEGER NOT NULL DEFAULT 1,
  updated_by INTEGER NOT NULL REFERENCES users(id), updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS organization_audit (
  id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL, action TEXT NOT NULL, target_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Organization-owned campaigns; household data never joins this workspace.
CREATE TABLE IF NOT EXISTS survey_campaigns (
  id TEXT PRIMARY KEY,
  owner_user_id INTEGER NOT NULL,
  organization_id TEXT REFERENCES organizations(id),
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
CREATE INDEX IF NOT EXISTS idx_org_campaigns ON survey_campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_documents ON organization_documents(organization_id,kind);
CREATE INDEX IF NOT EXISTS idx_survey_campaigns_slug ON survey_campaigns (slug);
CREATE INDEX IF NOT EXISTS idx_survey_responses_campaign ON survey_responses (campaign_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_survey_responses_source ON survey_responses (campaign_id, source);

CREATE TABLE IF NOT EXISTS survey_response_followups (
  response_id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'review', 'planned', 'contacted', 'resolved', 'no_action')),
  assigned_to TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  next_follow_up DATETIME,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (response_id) REFERENCES survey_responses (id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id) REFERENCES survey_campaigns (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_survey_followups_campaign_status
  ON survey_response_followups (campaign_id, status, next_follow_up);
