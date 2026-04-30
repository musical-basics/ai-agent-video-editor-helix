"use client";

import { useRef, useTransition } from "react";
import type { Note, TimelineClipWithCount } from "@/lib/types";
import { NOTE_TYPES, PASSES } from "@/lib/types";
import { createNote } from "@/app/actions";

interface Props {
  clips: TimelineClipWithCount[];
  selectedClipId: number | null;
  onNoteCreated?: (note: Note) => void;
}

export function NoteForm({ clips, selectedClipId, onNoteCreated }: Props) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createNote(data);
      if (!result.ok && result.note && onNoteCreated) {
        onNoteCreated(result.note);
      }
      formRef.current?.reset();
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-2">
      <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-1">
        Add Note
      </p>

      <div className="flex gap-2">
        {/* Pass */}
        <select
          name="pass"
          defaultValue="pass-4"
          className="text-xs bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-neutral-300 focus:outline-none focus:border-blue-600"
        >
          {PASSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {/* Note type */}
        <select
          name="note_type"
          defaultValue="observation"
          className="text-xs bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-neutral-300 focus:outline-none focus:border-blue-600"
        >
          {NOTE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {/* Clip selector — key forces remount on selection change */}
        <select
          key={selectedClipId ?? "none"}
          name="timeline_clip_id"
          defaultValue={selectedClipId ?? ""}
          className="flex-1 text-xs bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-neutral-300 focus:outline-none focus:border-blue-600"
        >
          <option value="">— no clip —</option>
          {clips.map((c) => (
            <option key={c.id} value={c.id}>
              {c.clip_name}
            </option>
          ))}
        </select>
      </div>

      {/* Optional timecodes */}
      <div className="flex gap-2">
        <input
          name="start_time"
          type="text"
          placeholder="Start TC (optional)"
          className="text-xs bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-neutral-300 placeholder-neutral-600 focus:outline-none focus:border-blue-600 w-36 font-mono"
        />
        <input
          name="end_time"
          type="text"
          placeholder="End TC (optional)"
          className="text-xs bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-neutral-300 placeholder-neutral-600 focus:outline-none focus:border-blue-600 w-36 font-mono"
        />
      </div>

      {/* Body */}
      <div className="flex gap-2">
        <textarea
          name="body"
          required
          rows={2}
          placeholder="Note body…"
          className="flex-1 text-xs bg-neutral-800 border border-neutral-700 rounded px-2 py-1.5 text-neutral-300 placeholder-neutral-600 focus:outline-none focus:border-blue-600 resize-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="self-end text-xs px-3 py-1.5 bg-blue-700 hover:bg-blue-600 disabled:opacity-40 text-white rounded transition-colors"
        >
          {pending ? "…" : "Add"}
        </button>
      </div>
    </form>
  );
}
