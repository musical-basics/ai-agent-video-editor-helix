"use client";

import type { TimelineClipWithCount } from "@/lib/types";

const ROLE_COLORS: Record<string, string> = {
  "a-roll": "bg-blue-700 border-blue-500",
  "b-roll": "bg-teal-800 border-teal-600",
  ambient: "bg-neutral-700 border-neutral-500",
  title: "bg-purple-800 border-purple-600",
  still: "bg-amber-800 border-amber-600",
  placeholder: "bg-neutral-800 border-dashed border-neutral-600",
};

const ROLE_SELECTED: Record<string, string> = {
  "a-roll": "bg-blue-500 border-blue-300 ring-2 ring-blue-300",
  "b-roll": "bg-teal-600 border-teal-400 ring-2 ring-teal-400",
  ambient: "bg-neutral-500 border-neutral-300 ring-2 ring-neutral-300",
  title: "bg-purple-600 border-purple-400 ring-2 ring-purple-400",
  still: "bg-amber-600 border-amber-400 ring-2 ring-amber-400",
  placeholder: "bg-neutral-600 border-neutral-400 ring-2 ring-neutral-400",
};

interface Props {
  clips: TimelineClipWithCount[];
  selectedClipId?: number | null;
  onSelectClip?: (clip: TimelineClipWithCount) => void;
}

function tcToSeconds(tc: string): number {
  const parts = tc.split(":").map(Number);
  if (parts.length < 3) return 0;
  return parts[0] * 3600 + parts[1] * 60 + parts[2] + (parts[3] ?? 0) / 30;
}

export function TimelinePanel({ clips, selectedClipId, onSelectClip }: Props) {
  if (clips.length === 0) {
    return (
      <div className="px-4 py-3 text-xs text-neutral-600">
        No timeline clips.
      </div>
    );
  }

  const totalDuration = Math.max(
    ...clips.map((c) => tcToSeconds(c.timeline_out)),
    1
  );

  // Group by section
  const sections = Array.from(new Set(clips.map((c) => c.section)));

  return (
    <div className="bg-neutral-900 overflow-x-auto">
      {/* Ruler */}
      <div className="flex items-center h-5 px-2 border-b border-neutral-800 text-xs text-neutral-600 select-none">
        {Array.from({ length: 8 }).map((_, i) => {
          const t = Math.round((i / 7) * totalDuration);
          const m = Math.floor(t / 60)
            .toString()
            .padStart(2, "0");
          const s = (t % 60).toString().padStart(2, "0");
          return (
            <span
              key={i}
              style={{ left: `${(i / 7) * 100}%` }}
              className="absolute"
            >
              {m}:{s}
            </span>
          );
        })}
      </div>

      {/* Tracks by section */}
      <div className="relative" style={{ minWidth: "900px" }}>
        {sections.map((section) => {
          const sectionClips = clips.filter((c) => c.section === section);
          return (
            <div key={section} className="flex items-center border-b border-neutral-800/50">
              {/* Section label */}
              <div className="w-20 flex-none px-2 py-1 text-xs text-neutral-500 truncate border-r border-neutral-800">
                {section}
              </div>
              {/* Clip blocks */}
              <div className="relative flex-1 h-10">
                {sectionClips.map((clip) => {
                  const left =
                    (tcToSeconds(clip.timeline_in) / totalDuration) * 100;
                  const width = Math.max(
                    ((tcToSeconds(clip.timeline_out) -
                      tcToSeconds(clip.timeline_in)) /
                      totalDuration) *
                      100,
                    1.5
                  );
                  const isSelected = clip.id === selectedClipId;
                  const colorClass = isSelected
                    ? (ROLE_SELECTED[clip.role] ?? ROLE_SELECTED["placeholder"])
                    : (ROLE_COLORS[clip.role] ?? ROLE_COLORS["placeholder"]);

                  return (
                    <button
                      key={clip.id}
                      onClick={() => onSelectClip?.(clip)}
                      style={{
                        position: "absolute",
                        left: `${left}%`,
                        width: `${width}%`,
                        top: "4px",
                        bottom: "4px",
                      }}
                      className={`border rounded text-left overflow-hidden cursor-pointer transition-all ${colorClass}`}
                      title={`${clip.clip_name} [${clip.role}]`}
                    >
                      <span className="block px-1 text-[10px] truncate leading-tight text-white/80">
                        {clip.clip_name}
                      </span>
                      {clip.note_count > 0 && (
                        <span className="absolute top-0 right-0 bg-yellow-500 text-black text-[9px] px-0.5 rounded-bl">
                          {clip.note_count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-3 px-4 py-1.5 border-t border-neutral-800 text-xs">
        {Object.entries(ROLE_COLORS).map(([role, cls]) => (
          <span key={role} className="flex items-center gap-1 text-neutral-500">
            <span className={`inline-block w-3 h-3 rounded-sm border ${cls}`} />
            {role}
          </span>
        ))}
      </div>
    </div>
  );
}
