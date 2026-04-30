# Workflow

## Overview

Notes-first AI-assisted video editor prototype. The human reviewer drives the workflow; AI acts on the structured notes.

## Basic loop

1. Open the app at `http://localhost:3000`.
2. The timeline shows all seeded clips grouped by section.
3. Click any clip block to select it — the preview pane updates immediately.
4. Review the selected clip's metadata in the preview pane.
5. Add a note via the note form (top-right). The clip selector defaults to the selected clip.
6. Use quick-action buttons in the preview pane to log structured issues (rotate, trim, move, general issue). These create notes only — they do not edit video.
7. The notes ledger (bottom-right) shows all notes newest-first.

## Selecting clips

- Clicking a clip in the timeline updates the preview pane and sets the default target for the note form.
- Selected clip is highlighted with a bright ring.
- You can override the clip in the note form dropdown at any time.

## Quick issue actions

| Button | Note body format |
|---|---|
| Rotate CW | `[ACTION: rotate_clockwise] …` |
| Rotate CCW | `[ACTION: rotate_counterclockwise] …` |
| Trim | `[ACTION: trim_start_end] …` |
| Move Earlier | `[ACTION: move_earlier] …` |
| Move Later | `[ACTION: move_later] …` |
| Issue | `[ACTION: general_issue] …` |

All quick actions create a note with `note_type = issue` and `pass = pass-4`.

## Persistence

SQLite DB at `.cut-notes/cut-notes.sqlite`. Do not commit this file.

## Video playback

Not implemented in this pass. Thumbnail preview uses `thumbnail_path` if set on the clip. Video route support is the next follow-up.
