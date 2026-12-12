# Arena agent memory — START HERE

Tracked, **text-only** revision memory for this repository. No audio, no
binaries, no generated media ever go in here.

Owner: the Arena coding agent working on branch
`arena/d24a37ca-aether-studio-app` (branched from
`main@88d2c6ad8be63ced89f684d546e674ad0d1f509d`).

**The model the user asked for:** the workspace is a workbench, GitHub is the
permanent memory/revision log, and at the start of any new work the agent
recovers "what was to be done" and "where everything is" by reading these files
instead of re-asking the user. Google Drive is the vault for the actual large
files; this folder stores only their **pointers** (file ID, link, size).

---

## Start-of-turn protocol (do this before any work)

1. `git status -sb` — confirm the branch. **Never** switch, create or rename
   branches. Commit and push only to `arena/d24a37ca-aether-studio-app`.
2. If the remote has newer commits, `git pull --ff-only` first (another agent
   or session may have appended to the log).
3. Read in order: `README.md` → `WORKLOG.md` (newest entry first) →
   `CONSTRAINTS.md` → `ASSETS.md` → `sources/` as needed.
4. Verify whether `artifacts/` from earlier turns still exists. It is
   gitignored (`.gitignore:4`) and **not durable**. Verified on 2026-12:
   `artifacts/legacy_rudra/` and `artifacts/rudra_final/` disappeared in a
   later turn while `artifacts/kardiya_be/` survived. Never rely on it.
5. If a binary deliverable is missing locally, re-download it from Drive using
   the IDs in `ASSETS.md` (connector `google_drive` → `download_file`). If the
   connector is off, ask the user to enable it — do not guess IDs.
6. Do the work. Keep bulky intermediate files in `artifacts/` or `/tmp`.
7. End-of-turn: append a revision entry to `WORKLOG.md`, update `ASSETS.md`
   with any new Drive ID / path, `git add` **only** these text files, commit,
   and `git push -u origin arena/d24a37ca-aether-studio-app`.
8. Report to the user in chat. Present a local deliverable with `present_file`;
   otherwise give the Drive link.

---

## Storage model — why it is this way

| Layer | What lives there | Durable? |
|---|---|---|
| GitHub (these tracked text files) | revision log, standing instructions, exact cue sheets, Drive pointers | **Yes.** Automatically present in every checkout. Target total < 150 KB. |
| Google Drive | final MP3s, request `.txt`/`.zip`, anything binary | **Yes**, as long as the files are not trashed. Reachable via the connector. |
| `artifacts/` (gitignored) | scratch renders, clips, WAVs, assembly scripts | **No.** Disposable; can vanish between turns. |
| `/tmp/arena-coding-uploads/` | user attachments | No. |

- Arena's turn-end patchset cap is best-effort **~128 MB / 10,000 files**.
  Connecting GitHub does **not** remove it, and tracked large files count
  against it. That is the reason no MP3/WAV is ever committed: the user's older
  agent hit `196.0 MB / 128.0 MB`, `357 files were not saved`.
- Snapshot-excluded directory names (including `.arena/`) are **not** suitable
  for memory — they may not survive the turn.
- GitHub also keeps the diff clean: `git status --short` stays empty after the
  memory commit, while all bulky work stays ignored.

## Honest limits (do not over-promise)

- A memory file is **external memory, not automatic recall**. It only works if
  the agent actually reads it — hence the pointer in the root `AGENTS.md`.
  A brand-new session should be told once: *"pehle `docs/arena-agent-memory/`
  padh lo"*.
- Pushing does not delete local files. Local cleanup needs an explicit `rm` and
  an explicit user instruction. The user's standing preference is **"keep
  everything"**, so do not delete `artifacts/` on your own.
- Drive is a separate service. If its connector is off, pointers still tell you
  *where* the file is, but the bytes are not fetchable until the user re-enables
  it.
- Session summary/condensation is an additional, separate memory mechanism.
  This folder is the durable cross-session one.

## Files here

- `WORKLOG.md` — chronological revision log: what was done, decisions, outcomes.
- `CONSTRAINTS.md` — the user's verbatim standing instructions and overrides.
- `ASSETS.md` — every deliverable: local path, current status, Drive ID, link,
  size, duration, and how to restore it.
- `sources/README.md` — important disclaimer about archived handoff text.
- `sources/` — byte-exact archived text of the cue sheets and handoff docs
  (~58 KB), so "kya karna tha" is never lost even if Drive files move.
