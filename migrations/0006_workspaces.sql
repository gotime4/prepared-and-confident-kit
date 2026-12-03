CREATE TABLE IF NOT EXISTS organizations (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'community',
 owner_user_id INTEGER NOT NULL REFERENCES users(id), retention_days INTEGER NOT NULL DEFAULT 365,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS organization_members (
 organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 role TEXT NOT NULL CHECK(role IN ('owner','admin','coordinator')),
 PRIMARY KEY(organization_id,user_id)
);
CREATE TABLE IF NOT EXISTS workspace_preferences (
 user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 intent TEXT NOT NULL DEFAULT 'household', guided INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS workspace_invitations (
 id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, inviter_id INTEGER NOT NULL REFERENCES users(id),
 organization_id TEXT REFERENCES organizations(id) ON DELETE CASCADE,
 email TEXT NOT NULL, role TEXT NOT NULL, expires_at TEXT NOT NULL, accepted_at TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS household_helpers (
 owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 helper_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 PRIMARY KEY(owner_id,helper_id)
);
CREATE TABLE IF NOT EXISTS organization_documents (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 kind TEXT NOT NULL, title TEXT NOT NULL, content_json TEXT NOT NULL DEFAULT '{}',
 revision INTEGER NOT NULL DEFAULT 1, updated_by INTEGER NOT NULL REFERENCES users(id),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS organization_audit (
 id TEXT PRIMARY KEY, organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
 actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL, action TEXT NOT NULL, target_id TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE survey_campaigns ADD COLUMN organization_id TEXT REFERENCES organizations(id);
INSERT OR IGNORE INTO organizations(id,name,kind,owner_user_id)
 SELECT 'legacy-' || owner_user_id, 'My organization', 'community', owner_user_id FROM survey_campaigns GROUP BY owner_user_id;
INSERT OR IGNORE INTO organization_members(organization_id,user_id,role)
 SELECT id,owner_user_id,'owner' FROM organizations;
UPDATE survey_campaigns SET organization_id = 'legacy-' || owner_user_id WHERE organization_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_org_documents ON organization_documents(organization_id,kind);
CREATE INDEX IF NOT EXISTS idx_org_campaigns ON survey_campaigns(organization_id);
