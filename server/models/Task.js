/**
 * Task Model Reference
 *
 * The tasks table schema is defined in db/database.js (SQLite).
 *
 * Columns:
 *   id            TEXT PRIMARY KEY (UUID)
 *   user_id       TEXT NOT NULL (FK -> users.id)
 *   title         TEXT NOT NULL
 *   description   TEXT DEFAULT ''
 *   due_date      TEXT NOT NULL (ISO 8601)
 *   priority      TEXT DEFAULT 'medium' CHECK(priority IN ('low','medium','high','urgent'))
 *   category      TEXT DEFAULT 'personal' CHECK(category IN ('work','personal','health','study','other'))
 *   is_completed  INTEGER DEFAULT 0
 *   completed_at  TEXT
 *   reminder_sent INTEGER DEFAULT 0
 *   created_at    TEXT (datetime)
 *   updated_at    TEXT (datetime)
 *
 * All queries are done via better-sqlite3 in routes/tasks.js and scheduler/taskReminder.js.
 */
