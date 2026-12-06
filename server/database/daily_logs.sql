CREATE TABLE IF NOT EXISTS daily_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  systolic INTEGER,
  diastolic INTEGER,
  pulse INTEGER,
  sugar NUMERIC(5,1),
  sugar_context VARCHAR(20),
  weight_kg NUMERIC(5,1),
  temperature_c NUMERIC(4,1),
  note VARCHAR(300),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_logs_profile_id ON daily_logs(profile_id);
CREATE INDEX IF NOT EXISTS idx_daily_logs_log_date ON daily_logs(log_date);