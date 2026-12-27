-- KAAKlass database (Cloudflare D1, SQLite). Only what the classes need: no email, surname, phone or school.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  google_sub TEXT UNIQUE,
  login TEXT UNIQUE COLLATE NOCASE,
  key_hash TEXT,
  hint TEXT NOT NULL DEFAULT '',
  must_change INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade INTEGER,
  archived INTEGER NOT NULL DEFAULT 0,
  code TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS classes_teacher ON classes(teacher_id);
-- name_key keeps two equal profile names out of one class.
CREATE TABLE IF NOT EXISTS members (
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name_key TEXT NOT NULL,
  approved INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (class_id, user_id),
  UNIQUE (class_id, name_key)
);
CREATE INDEX IF NOT EXISTS members_user ON members(user_id);
-- sealed is what a student gets; answer_key stays here.
CREATE TABLE IF NOT EXISTS tasks (
  code TEXT PRIMARY KEY,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  ref TEXT NOT NULL,
  title TEXT NOT NULL,
  day INTEGER,
  attempts INTEGER NOT NULL,
  files TEXT NOT NULL,
  sealed TEXT,
  answer_key TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tasks_class ON tasks(class_id);
-- who is 'u:<user>' or 'g:<hash>' for a guest who only has a task code.
CREATE TABLE IF NOT EXISTS results (
  id TEXT PRIMARY KEY,
  task_code TEXT NOT NULL REFERENCES tasks(code) ON DELETE CASCADE,
  who TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  attempt_id TEXT NOT NULL,
  score REAL,
  items TEXT,
  responses TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (task_code, who, attempt_id)
);
CREATE INDEX IF NOT EXISTS results_user ON results(user_id);
CREATE INDEX IF NOT EXISTS results_time ON results(created_at);
-- A score the teacher wrote. It wins over the counted one.
CREATE TABLE IF NOT EXISTS marks (
  task_code TEXT NOT NULL REFERENCES tasks(code) ON DELETE CASCADE,
  who TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (task_code, who)
);
CREATE INDEX IF NOT EXISTS marks_user ON marks(user_id);
-- A worksheet's copy, one for each student. state: 'draft', 'sent', or 'back' when the teacher asks for more work.
-- A copy in state 'sent' has a row in results, so everything that counts finished work sees it.
CREATE TABLE IF NOT EXISTS copies (
  task_code TEXT NOT NULL REFERENCES tasks(code) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers TEXT NOT NULL,
  filled INTEGER NOT NULL,
  state TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (task_code, user_id)
);
CREATE INDEX IF NOT EXISTS copies_user ON copies(user_id);
-- Records of the Circle Board on the home page. Older ones stay, so deleting a bad name brings back the one before.
CREATE TABLE IF NOT EXISTS circle_records (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  score REAL NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS hits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
