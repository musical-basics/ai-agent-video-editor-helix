"use client";

import { useTransition } from "react";
import type { Note, TimelineClipWithCount } from "@/lib/types";
import { createQuickNote } from "@/app/actions";

interface Props {
  selectedClip: TimelineClipWithCount | null;
  onNoteCreated?: (note: Note) => void;
}

const QUICK_ACTIONS = [
  {
    label: "↻ Rotate CW",
    action: "rotate_clockwise",
    body: "[ACTION: rotate_clockwise] Rotate selected clip clockwise.",
  },
  {
    label: "↺ Rotate CCW",
    action: "rotate_counterclockwise",
    body: "[ACTION: rotate_counterclockwise] Rotate selected clip counterclockwise.",
  },
  {
    label: "✂ Trim",
    action: "trim_start_end",
    body: "[ACTION: trim_start_end] Trim start/end of selected clip. Details: ",
  },
  {
    label: "← Move Earlier",
    action: "move_earlier",
    body: "[ACTION: move_earlier] Move selected clip earlier in the timeline.",
  },
  {
    label: "→ Move Later",
    action: "move_later",
    body: "[ACTION: move_later] Move selected clip later in the timeline.",
  },
  {
    label: "⚠ Issue",
    action: "general_issue",
    body: "[ACTION: general_issue] General issue with selected clip. Details: ",
  },
];

const ROLE_BADGE: Record<string, string> = {
  "a-roll": "bg-blue-700 text-blue-200",
  "b-roll": "bg-teal-800 text-teal-200",
  ambient: "bg-neutral-700 text-neutral-300",
  title: "bg-purple-800 text-purple-200",
  still: "bg-amber-800 text-amber-200",
  placeholder: "bg-neutral-800 text-neutral-400",
};

export function PreviewPane({ selectedClip, onNoteCreated }: Props) {
  const [pending, startTransition] = useTransition();

  if (!selectedClip) {
    return (
      <div className="flex items-center justify-center h-40 text-neutral-600 text-xs">
        Select a clip
      </div>
    );
  }

  function handleQuickAction(action: string, body: string) {
    if (!selectedClip) return;
    startTransition(async () => {
      const result = await createQuickNote(selectedClip.id, action, body);
      if (!result.ok && result.note && onNoteCreated) {
        onNoteCreated(result.note);
      }
    });
  }

  const badgeCls =
    ROLE_BADGE[selectedClip.role] ?? "bg-neutral-700 text-neutral-300";

  return (
    <div className="p-4 space-y-4">
      {/* Thumbnail placeholder */}
      <div className="w-full aspect-video bg-neutral-800 border border-neutral-700 rounded flex items-center justify-center">
        {selectedClip.thumbnail_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/media/${encodeURIComponent(selectedClip.thumbnail_path)}`}
            alt={selectedClip.clip_name}
            className="w-full h-full object-cover rounded"
          />
        ) : (
          <span className="text-xs text-neutral-600">
            {selectedClip.source_id}
          </span>
        )}
      </div>

      {/* Metadata */}
      <div className="space-y-1.5">
        <div className="flex items-start gap-2">
          <h2 className="flex-1 text-sm font-semibold text-neutral-100 leading-snug">
            {selectedClip.clip_name}
          </h2>
          <span
            className={`flex-none text-[10px] px-1.5 py-0.5 rounded ${badgeCls}`}
          >
            {selectedClip.role}
          </span>
        </div>

        <table className="w-full text-xs text-neutral-400 border-collapse">
          <tbody>
            <Row label="Source ID" value={selectedClip.source_id} />
            <Row label="Section" value={selectedClip.section} />
            <Row label="Timeline In" value={selectedClip.timeline_in} mono />
            <Row label="Timeline Out" value={selectedClip.timeline_out} mono />
            <Row label="Source In" value={selectedClip.source_in} mono />
            <Row label="Source Out" value={selectedClip.source_out} mono />
            <Row label="Notes" value={String(selectedClip.note_count)} />
          </tbody>
        </table>

        {selectedClip.purpose && (
          <p className="text-xs text-neutral-500 pt-1 border-t border-neutral-800 leading-relaxed">
            {selectedClip.purpose}
          </p>
        )}
      </div>

      {/* Quick actions */}
      <div>
        <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-2">
          Quick Actions
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {QUICK_ACTIONS.map((qa) => (
            <button
              key={qa.action}
              onClick={() => handleQuickAction(qa.action, qa.body)}
              disabled={pending}
              className="text-xs px-2 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 disabled:opacity-40 text-left transition-colors"
            >
              {qa.label}
            </button>
          ))}
        </div>
        {pending && (
          <p className="text-[10px] text-neutral-600 mt-1">Creating note…</p>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <tr className="border-b border-neutral-800/50">
      <td className="py-0.5 pr-2 text-neutral-600 whitespace-nowrap">
        {label}
      </td>
      <td className={`py-0.5 text-neutral-300 ${mono ? "font-mono" : ""}`}>
        {value}
      </td>
    </tr>
  );
}
