-- Support bounded chronological deletion after the event table was rebuilt.
CREATE INDEX IF NOT EXISTS idx_user_events_created_at ON user_events(created_at);
