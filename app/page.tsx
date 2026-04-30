export const dynamic = "force-dynamic";

import { getDb } from "@/lib/db";
import { SEED_PROJECT, SEED_CLIPS } from "@/lib/seed-data";
import type { Project, TimelineClipWithCount, Note } from "@/lib/types";
import { EditorWorkbench } from "@/app/components/editor-workbench";

export default function Home() {
  const db = getDb();

  let project: Project;
  let timelineClips: TimelineClipWithCount[];
  let notes: Note[];
  let isDemo: boolean;

  if (db) {
    isDemo = false;

    const dbProject = db
      .prepare("SELECT * FROM projects LIMIT 1")
      .get() as Project | undefined;

    if (!dbProject) {
      return (
        <div className="flex h-screen items-center justify-center bg-neutral-950 text-neutral-400">
          No project found. Check DB seed.
        </div>
      );
    }

    project = dbProject;

    timelineClips = db
      .prepare(
        `SELECT tc.*, COUNT(n.id) as note_count
         FROM timeline_clips tc
         LEFT JOIN notes n ON n.timeline_clip_id = tc.id
         WHERE tc.project_id = ?
         GROUP BY tc.id
         ORDER BY tc.id ASC`
      )
      .all(project.id) as TimelineClipWithCount[];

    notes = db
      .prepare(
        `SELECT n.*, tc.clip_name
         FROM notes n
         LEFT JOIN timeline_clips tc ON tc.id = n.timeline_clip_id
         WHERE n.project_id = ?
         ORDER BY n.created_at DESC`
      )
      .all(project.id) as Note[];
  } else {
    // No SQLite available (e.g. Vercel serverless) — serve seed data in-memory
    isDemo = true;

    project = {
      id: 1,
      name: SEED_PROJECT.name,
      description: SEED_PROJECT.description,
      created_at: new Date().toISOString(),
    };

    timelineClips = SEED_CLIPS.map((clip, i) => ({
      id: i + 1,
      project_id: 1,
      note_count: 0,
      ...clip,
    })) as TimelineClipWithCount[];

    notes = [];
  }

  return (
    <EditorWorkbench
      project={project}
      timelineClips={timelineClips}
      notes={notes}
      isDemo={isDemo}
    />
  );
}
