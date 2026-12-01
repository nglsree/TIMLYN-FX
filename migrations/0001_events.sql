-- One row per anonymous event. No IPs, no cookies, no user IDs — just what happened and when.
CREATE TABLE IF NOT EXISTS events (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  type   TEXT    NOT NULL,          -- 'pageview' | 'section_view' | 'outbound'
  target TEXT    NOT NULL,          -- e.g. 'home', 'tools', 'youtube:hero'
  ts     INTEGER NOT NULL           -- unix time in milliseconds
);

CREATE INDEX IF NOT EXISTS idx_events_type_target ON events (type, target);
CREATE INDEX IF NOT EXISTS idx_events_ts ON events (ts);
