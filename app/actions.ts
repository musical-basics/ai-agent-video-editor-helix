"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import type { NoteType } from "@/lib/types";

export async function createNote(formData: FormData) {
  const db = getDb();

  const timelineClipId = formData.get("timeline_clip_id");
  const pass = (formData.get("pass") as string) || "pass-4";
  const noteType = (formData.get("note_type") as NoteType) || "observation";
  const body = (formData.get("body") as string)?.trim();
  const startTime = (formData.get("start_time") as string) || null;
  const endTime = (formData.get("end_time") as string) || null;

  if (!body) return { error: "Body is required" };

  const clip = timelineClipId
    ? (db
        .prepare("SELECT project_id FROM timeline_clips WHERE id = ?")
        .get(Number(timelineClipId)) as { project_id: number } | undefined)
    : null;

  const project = clip
    ? { id: clip.project_id }
    : (db.prepare("SELECT id FROM projects LIMIT 1").get() as
        | { id: number }
        | undefined);

  if (!project) return { error: "No project found" };

  db.prepare(`
    INSERT INTO notes (project_id, timeline_clip_id, pass, note_type, body, start_time, end_time)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    project.id,
    timelineClipId ? Number(timelineClipId) : null,
    pass,
    noteType,
    body,
    startTime || null,
    endTime || null
  );

  revalidatePath("/");
}

export async function createQuickNote(
  clipId: number,
  action: string,
  body: string
) {
  const db = getDb();

  const clip = db
    .prepare("SELECT project_id FROM timeline_clips WHERE id = ?")
    .get(clipId) as { project_id: number } | undefined;
  if (!clip) return { error: "Clip not found" };

  db.prepare(`
    INSERT INTO notes (project_id, timeline_clip_id, pass, note_type, body)
    VALUES (?, ?, 'pass-4', 'issue', ?)
  `).run(clip.project_id, clipId, body);

  revalidatePath("/");
}
