import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { SEED_PROJECT, SEED_CLIPS } from "./seed-data";

const DB_DIR = path.join(process.cwd(), ".cut-notes");
const DB_PATH = path.join(DB_DIR, "cut-notes.sqlite");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");

  initSchema(_db);
  seedIfEmpty(_db);

  return _db;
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
