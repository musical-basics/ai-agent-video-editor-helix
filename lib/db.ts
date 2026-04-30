import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { SEED_PROJECT, SEED_CLIPS } from "./seed-data";

const DB_DIR = path.join(process.cwd(), ".cut-notes");
const DB_PATH = path.join(DB_DIR, "cut-notes.sqlite");
// Vercel and other read-only FS environments allow writes under /tmp
const TMP_DB_PATH = "/tmp/.cut-notes/cut-notes.sqlite";

let _db: Database.Database | null = null;
let _initialized = false;

export function getDb(): Database.Database | null {
  if (_initialized) return _db;
  _initialized = true;

  const candidates = [DB_PATH, TMP_DB_PATH];

  for (const dbPath of candidates) {
    try {
      const dir = path.dirname(dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const db = new Database(dbPath);
      db.pragma("journal_mode = WAL");
      db.pragma("foreign_keys = ON");
      initSchema(db);
      seedIfEmpty(db);
      _db = db;
      return _db;
    } catch {
      // try next candidate
    }
  }

  // No SQLite available — caller falls back to seed data
  return null;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS timeline_clips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id),
      clip_name TEXT NOT NULL,
      source_id TEXT NOT NULL,
      section TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'a-roll',
      timeline_in TEXT NOT NULL DEFAULT '00:00:00:00',
      timeline_out TEXT NOT NULL DEFAULT '00:00:00:00',
      source_in TEXT NOT NULL DEFAULT '00:00:00:00',
      source_out TEXT NOT NULL DEFAULT '00:00:00:00',
      purpose TEXT NOT NULL DEFAULT '',
      thumbnail_path TEXT
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id),
      timeline_clip_id INTEGER REFERENCES timeline_clips(id),
      pass TEXT NOT NULL DEFAULT 'pass-4',
      note_type TEXT NOT NULL DEFAULT 'observation',
      body TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedIfEmpty(db: Database.Database) {
  const existing = db
    .prepare("SELECT id FROM projects LIMIT 1")
    .get() as { id: number } | undefined;
  if (existing) return;

  const insertProject = db.prepare(
    "INSERT INTO projects (name, description) VALUES (?, ?)"
  );
  const result = insertProject.run(
    SEED_PROJECT.name,
    SEED_PROJECT.description
  );
  const projectId = result.lastInsertRowid as number;

  const insertClip = db.prepare(`
    INSERT INTO timeline_clips
      (project_id, clip_name, source_id, section, role,
       timeline_in, timeline_out, source_in, source_out, purpose, thumbnail_path)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const clip of SEED_CLIPS) {
    insertClip.run(
      projectId,
      clip.clip_name,
      clip.source_id,
      clip.section,
      clip.role,
      clip.timeline_in,
      clip.timeline_out,
      clip.source_in,
      clip.source_out,
      clip.purpose,
      clip.thumbnail_path
    );
  }
}
