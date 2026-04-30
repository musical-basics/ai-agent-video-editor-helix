export const dynamic = "force-dynamic";

import { getDb } from "@/lib/db";
import type { Project, TimelineClipWithCount, Note } from "@/lib/types";
import { EditorWorkbench } from "@/app/components/editor-workbench";

export default function Home() {
  const db = getDb();

  const project = db
    .prepare("SELECT * FROM projects LIMIT 1")
    .get() as Project | undefined;

  if (!project) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950 text-neutral-400">
        No project found. Check DB seed.
      </div>
    );
  }

  const timelineClips = db
    .prepare(
      `SELECT tc.*, COUNT(n.id) as note_count
       FROM timeline_clips tc
       LEFT JOIN notes n ON n.timeline_clip_id = tc.id
       WHERE tc.project_id = ?
       GROUP BY tc.id
       ORDER BY tc.id ASC`
    )
    .all(project.id) as TimelineClipWithCount[];

  const notes = db
    .prepare(
      `SELECT n.*, tc.clip_name
       FROM notes n
       LEFT JOIN timeline_clips tc ON tc.id = n.timeline_clip_id
       WHERE n.project_id = ?
       ORDER BY n.created_at DESC`
    )
    .all(project.id) as Note[];

  return (
    <EditorWorkbench
      project={project}
      timelineClips={timelineClips}
      notes={notes}
    />
  );
}
