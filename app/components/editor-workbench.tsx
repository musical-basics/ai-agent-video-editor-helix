"use client";

import { useState, useCallback } from "react";
import type { Project, TimelineClipWithCount, Note } from "@/lib/types";
import { TimelinePanel } from "./timeline-panel";
import { PreviewPane } from "./preview-pane";
import { NoteForm } from "./note-form";
import { NotesLedger } from "./notes-ledger";

interface Props {
  project: Project;
  timelineClips: TimelineClipWithCount[];
  notes: Note[];
  isDemo?: boolean;
}

export function EditorWorkbench({
  project,
  timelineClips,
  notes,
  isDemo,
}: Props) {
  const defaultClip =
    timelineClips.find((c) => c.role === "a-roll") ?? timelineClips[0] ?? null;
  const [selectedClipId, setSelectedClipId] = useState<number | null>(
    defaultClip?.id ?? null
  );
  // Local note state for demo mode (no DB) or optimistic pre-revalidation display
  const [localNotes, setLocalNotes] = useState<Note[]>([]);

  const selectedClip =
    timelineClips.find((c) => c.id === selectedClipId) ?? null;

  // Merge: local notes newest-first prepended to server notes
  const allNotes = [...localNotes, ...notes];

  const handleNoteCreated = useCallback(
    (note: Note) => {
      // Attach clip_name from our clips list for ledger display
      const clip = timelineClips.find((c) => c.id === note.timeline_clip_id);
      setLocalNotes((prev) => [{ ...note, clip_name: clip?.clip_name }, ...prev]);
    },
    [timelineClips]
  );

  return (
    <div className="flex flex-col h-screen bg-neutral-950 text-neutral-100 overflow-hidden font-mono">
      {/* Header */}
      <header className="flex-none flex items-center gap-3 px-4 py-2 bg-neutral-900 border-b border-neutral-800">
        <span className="text-xs text-neutral-500 uppercase tracking-widest">
          Editor
        </span>
        <span className="text-neutral-600">/</span>
        <span className="text-sm text-neutral-200 font-semibold">
          {project.name}
        </span>
        {isDemo && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-900 text-amber-300 border border-amber-700">
            demo · notes in-session only
          </span>
        )}
        <span className="ml-auto text-xs text-neutral-600">
          {timelineClips.length} clips · {allNotes.length} notes
        </span>
      </header>

      {/* Timeline */}
      <div className="flex-none border-b border-neutral-800">
        <TimelinePanel
          clips={timelineClips}
          selectedClipId={selectedClipId}
          onSelectClip={(clip) => setSelectedClipId(clip.id)}
        />
      </div>

      {/* Main panels */}
      <div className="flex flex-1 overflow-hidden">
        {/* Preview pane */}
        <div className="w-80 flex-none border-r border-neutral-800 overflow-y-auto">
          <PreviewPane
            selectedClip={selectedClip}
            onNoteCreated={handleNoteCreated}
          />
        </div>

        {/* Right column: note form + ledger */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-none border-b border-neutral-800 p-4">
            <NoteForm
              clips={timelineClips}
              selectedClipId={selectedClipId}
              onNoteCreated={handleNoteCreated}
            />
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <NotesLedger notes={allNotes} clips={timelineClips} />
          </div>
        </div>
      </div>
    </div>
  );
}
