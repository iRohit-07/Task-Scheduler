/**
 * User Model Reference
 *
 * The users table schema is defined in db/database.js (SQLite).
 *
 * Columns:
 *   id                    TEXT PRIMARY KEY (UUID)
 *   name                  TEXT NOT NULL
 *   email                 TEXT UNIQUE NOT NULL
 *   password              TEXT NOT NULL (bcrypt hashed)
 *   notifications_enabled INTEGER DEFAULT 1
 *   created_at            TEXT (datetime)
 *   updated_at            TEXT (datetime)
 *
 * All queries are done via better-sqlite3 in routes/auth.js and middleware/auth.js.
 */
