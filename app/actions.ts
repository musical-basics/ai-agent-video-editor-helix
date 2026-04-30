"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import type { Note, NoteType } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  /** Populated when ok=false and db unavailable — client appends to local state */
  note: Note | null;
}

export async function createNote(formData: FormData): Promise<ActionResult> {
  const timelineClipId = formData.get("timeline_clip_id");
  const pass = (formData.get("pass") as string) || "pass-4";
  const noteType = (formData.get("note_type") as NoteType) || "observation";
  const body = (formData.get("body") as string)?.trim();
  const startTime = (formData.get("start_time") as string) || null;
  const endTime = (formData.get("end_time") as string) || null;

  if (!body) return { ok: false, note: null };

  const clipId = timelineClipId ? Number(timelineClipId) : null;

  const db = getDb();

  if (!db) {
    // Demo mode — return the note so the client can add it to local state
    const demoNote: Note = {
      id: Date.now(),
      project_id: 1,
      timeline_clip_id: clipId,
      pass,
      note_type: noteType,
      body,
      start_time: startTime || null,
      end_time: endTime || null,
      created_at: new Date().toISOString(),
    };
    return { ok: false, note: demoNote };
  }

  const clip = clipId
    ? (db
        .prepare("SELECT project_id FROM timeline_clips WHERE id = ?")
        .get(clipId) as { project_id: number } | undefined)
    : null;

  const project = clip
    ? { id: clip.project_id }
    : (db.prepare("SELECT id FROM projects LIMIT 1").get() as
        | { id: number }
        | undefined);

  if (!project) return { ok: false, note: null };

  db.prepare(`
    INSERT INTO notes (project_id, timeline_clip_id, pass, note_type, body, start_time, end_time)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    project.id,
    clipId,
    pass,
    noteType,
    body,
    startTime || null,
    endTime || null
  );

  revalidatePath("/");
  return { ok: true, note: null };
}

export async function createQuickNote(
  clipId: number,
  action: string,
  body: string
): Promise<ActionResult> {
  const db = getDb();

  if (!db) {
    const demoNote: Note = {
      id: Date.now(),
      project_id: 1,
      timeline_clip_id: clipId,
      pass: "pass-4",
      note_type: "issue",
      body,
      start_time: null,
      end_time: null,
      created_at: new Date().toISOString(),
    };
    return { ok: false, note: demoNote };
  }

  const clip = db
    .prepare("SELECT project_id FROM timeline_clips WHERE id = ?")
    .get(clipId) as { project_id: number } | undefined;
  if (!clip) return { ok: false, note: null };

  db.prepare(`
    INSERT INTO notes (project_id, timeline_clip_id, pass, note_type, body)
    VALUES (?, ?, 'pass-4', 'issue', ?)
  `).run(clip.project_id, clipId, body);

  revalidatePath("/");
  return { ok: true, note: null };
}
