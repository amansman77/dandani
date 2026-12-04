-- One-time cleanup. For read-only preflight and verification, run only this SELECT:
-- SELECT COUNT(*) AS affected_rows
-- FROM user_events
-- WHERE ip_address IS NOT NULL OR user_agent IS NULL
--    OR user_agent NOT IN ('android', 'ios', 'windows', 'macos', 'chromeos', 'linux', 'unknown');

-- Match the order and word boundaries of getDeviceClass in workers/src/core.js.
WITH agents AS (
  SELECT id, ' ' || lower(COALESCE(user_agent, '')) || ' ' AS ua
  FROM user_events
)
UPDATE user_events AS events
SET ip_address = NULL,
    user_agent = CASE
      WHEN events.user_agent IN ('android', 'ios', 'windows', 'macos', 'chromeos', 'linux', 'unknown') THEN events.user_agent
      WHEN agents.ua LIKE '%android%' AND agents.ua GLOB '*[^a-z0-9_]android[^a-z0-9_]*' THEN 'android'
      WHEN agents.ua GLOB '*[^a-z0-9_]iphone[^a-z0-9_]*'
        OR agents.ua GLOB '*[^a-z0-9_]ipad[^a-z0-9_]*'
        OR agents.ua GLOB '*[^a-z0-9_]ipod[^a-z0-9_]*' THEN 'ios'
      WHEN agents.ua LIKE '%windows nt%' AND agents.ua GLOB '*[^a-z0-9_]windows nt[^a-z0-9_]*' THEN 'windows'
      WHEN agents.ua LIKE '%macintosh%' AND agents.ua GLOB '*[^a-z0-9_]macintosh[^a-z0-9_]*' THEN 'macos'
      WHEN agents.ua LIKE '%cros%' AND agents.ua GLOB '*[^a-z0-9_]cros[^a-z0-9_]*' THEN 'chromeos'
      WHEN agents.ua LIKE '%linux%' AND agents.ua GLOB '*[^a-z0-9_]linux[^a-z0-9_]*' THEN 'linux'
      ELSE 'unknown'
    END
FROM agents
WHERE events.id = agents.id
  AND (events.ip_address IS NOT NULL OR events.user_agent IS NULL
    OR events.user_agent NOT IN ('android', 'ios', 'windows', 'macos', 'chromeos', 'linux', 'unknown'));
