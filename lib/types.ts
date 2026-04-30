export interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface TimelineClip {
  id: number;
  project_id: number;
  clip_name: string;
  source_id: string;
  section: string;
  role: "a-roll" | "b-roll" | "ambient" | "title" | "still" | "placeholder";
  timeline_in: string;
  timeline_out: string;
  source_in: string;
  source_out: string;
  purpose: string;
  thumbnail_path: string | null;
}

export interface TimelineClipWithCount extends TimelineClip {
  note_count: number;
}

export interface Note {
  id: number;
  project_id: number;
  timeline_clip_id: number | null;
  pass: string;
  note_type: "observation" | "fix" | "edit" | "issue" | "approve";
  body: string;
  start_time: string | null;
  end_time: string | null;
  created_at: string;
  clip_name?: string;
}

export const NOTE_TYPES = [
  "observation",
  "fix",
  "edit",
  "issue",
  "approve",
] as const;
export type NoteType = (typeof NOTE_TYPES)[number];

export const PASSES = [
  "pass-1",
  "pass-2",
  "pass-3",
  "pass-4",
  "pass-5",
] as const;
export type Pass = (typeof PASSES)[number];
