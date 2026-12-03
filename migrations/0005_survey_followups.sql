-- Private organizer workflow for reviewing and following up on survey responses.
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
