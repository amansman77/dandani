-- 삭제 직전에 시작된 쓰기 요청이 삭제 후 사용자 데이터를 다시 만들지 못하게 한다.
-- 이 파일을 워커 배포 전에 적용해야 함.

CREATE TABLE IF NOT EXISTS deleted_user_tombstones (
  user_id TEXT PRIMARY KEY,
  deleted_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_deleted_user_tombstones_deleted_at
  ON deleted_user_tombstones(deleted_at);

CREATE TRIGGER IF NOT EXISTS trg_daily_phrases_reject_deleted_user
BEFORE INSERT ON daily_phrases
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_daily_phrase_logs_reject_deleted_user
BEFORE INSERT ON daily_phrase_logs
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_digital_postcards_reject_deleted_user
BEFORE INSERT ON digital_postcards
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_practice_records_reject_deleted_user
BEFORE INSERT ON practice_records
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_nuv_transactions_reject_deleted_user
BEFORE INSERT ON nuv_transactions
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_nuv_wallets_reject_deleted_user
BEFORE INSERT ON nuv_wallets
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_nuv_accounts_reject_deleted_user
BEFORE INSERT ON nuv_accounts
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;

CREATE TRIGGER IF NOT EXISTS trg_user_events_reject_deleted_user
BEFORE INSERT ON user_events
BEGIN
  SELECT RAISE(ABORT, 'user_deleted')
  WHERE EXISTS (SELECT 1 FROM deleted_user_tombstones WHERE user_id = NEW.user_id);
END;
