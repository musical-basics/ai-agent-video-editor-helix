"use client";

import type { Note, TimelineClipWithCount } from "@/lib/types";

interface Props {
  notes: Note[];
  clips: TimelineClipWithCount[];
}

const NOTE_TYPE_BADGE: Record<string, string> = {
  observation: "bg-neutral-700 text-neutral-300",
  fix: "bg-orange-800 text-orange-200",
  edit: "bg-blue-900 text-blue-300",
  issue: "bg-red-900 text-red-300",
  approve: "bg-green-900 text-green-300",
};

export function NotesLedger({ notes, clips }: Props) {
  const clipMap = Object.fromEntries(clips.map((c) => [c.id, c.clip_name]));

  if (notes.length === 0) {
    return (
      <p className="text-xs text-neutral-600">No notes yet. Add one above.</p>
    );
  }

  return (
    <div className="space-y-1.5">
      <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-2">
        Notes ({notes.length})
      </p>
      {notes.map((note) => {
        const badgeCls =
          NOTE_TYPE_BADGE[note.note_type] ??
          "bg-neutral-700 text-neutral-300";
        const clipName =
          note.timeline_clip_id != null
            ? (clipMap[note.timeline_clip_id] ?? note.clip_name ?? "—")
            : "—";

        return (
          <div
            key={note.id}
            className="rounded border border-neutral-800 bg-neutral-900 px-3 py-2 space-y-1"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded ${badgeCls}`}
              >
                {note.note_type}
              </span>
              <span className="text-[10px] text-neutral-500">{note.pass}</span>
              {clipName !== "—" && (
                <span className="text-[10px] text-neutral-500 truncate max-w-[180px]">
                  {clipName}
                </span>
              )}
              {(note.start_time || note.end_time) && (
                <span className="text-[10px] text-neutral-600 font-mono">
                  {note.start_time}
                  {note.end_time ? ` → ${note.end_time}` : ""}
                </span>
              )}
              <span className="ml-auto text-[10px] text-neutral-700">
                {new Date(note.created_at).toLocaleTimeString()}
              </span>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              {note.body}
            </p>
          </div>
        );
      })}
    </div>
  );
}
