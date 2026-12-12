# Agent memory — master protocol (READ FIRST)

Tracked, **text-only**, cross-agent memory for this repository.

> **GitHub = permanent memory. Google Drive = permanent binaries.
> Workspace = disposable workbench.**

Owner of this system: the user. Maintained by whichever agent is working.
A memory file only helps if it is actually read — hence the single entry point
`INDEX.md` and the pointer in the repo-root `AGENTS.md`.

---

## 1. The loop — every work turn

1. `git status -sb` and `git pull --ff-only`. Work only on the session's current
   branch; never switch, create or rename branches; push only to that branch.
2. Read **in this order**:
   1. `INDEX.md` — map, agent registry, current status ("kya ho raha hai")
   2. `IMPORTANT.md` — user-pinned long-term items (**highest priority**; an
      older worklog entry can never override these)
   3. your own `<agent>/README.md` — complete inventory of your folder
   4. your own `CONSTRAINTS.md` → `WORKLOG.md` (newest `R-xxx` first) → `ASSETS.md`
   5. `sources/` only when exact dialogue / source data is needed
3. Work. Scratch goes to gitignored `artifacts/` or `/tmp`; bytes go to Drive.
4. Update text: append `R-xxx` to your `WORKLOG.md`, add new Drive IDs to
   `ASSETS.md`, refresh the "current status" block in `INDEX.md`, and add a
   `P-xxx` entry to `IMPORTANT.md` if the user marked anything important.
5. `git add` **only text** under `docs/agent-memory/` (plus small doc edits),
   commit, `git push` to the current branch. Verify remote head == local HEAD.
6. Report in chat: 2-line summary + exactly where it landed on GitHub.

---

## 2. The "remember this" rule — the user's explicit standing instruction

The user asked (2026-12) for a clean system so that whenever they say, in
effect, *"ye yaad rakhna hai, imp hai, long-lasting hai"* or *"ise GitHub pe
safe rakhlo, kal ko workspace me kuch gadbad ho gayi to waha safe ho aur tum
fetch kar pao"*, the agent knows exactly what to do.

**When any such phrase appears (or anything equivalent):**

- **Persist it in the SAME TURN, immediately.** Do not wait for end-of-turn
  batching, do not say "baad me kar dunga". The whole point is surviving a
  workspace loss tomorrow.
- Add a new `P-xxx` entry to `IMPORTANT.md` containing: the user's **verbatim**
  words, why it matters, exactly what was saved (file paths, Drive IDs, links,
  sizes), where it lives, and how to fetch it back (`RESTORE.md`).
- Then `git add` → `git commit` → `git push` **before the turn ends**, and
  confirm the remote head matches local HEAD.
- **Never store a binary** to satisfy this rule. Store its Drive pointer.
- **Never delete or overwrite** a `P-xxx` entry. To retire one, mark it
  `SUPERSEDED by P-xxx (reason)` so the audit trail survives. If the user says
  "ye bhul jao / hata do", confirm in chat and mark superseded, don't hard-delete.
- On every later turn, read `IMPORTANT.md` **before** the worklog. A pinned item
  wins over an older `R-xxx` entry.

---

## 3. Storage model — why it is built this way

| Layer | What lives there | Durable? |
|---|---|---|
| GitHub / tracked text (this tree) | revision log, standing instructions, pinned items, exact cue sheets, Drive pointers | **Yes.** Present in every checkout; `git pull` brings it back after any workspace loss. Target total < 150 KB. |
| Google Drive | final MP3s, WAVs, images, request `.zip`/`.txt`, all binaries | **Yes**, while the file is not trashed. Reachable via the connector. |
| `artifacts/` (gitignored, `.gitignore:4`) | scratch renders, clips, temp WAVs | **No.** Verified: two earlier deliverable folders vanished in a later turn. Never use as storage. |
| `/tmp/arena-coding-uploads/` | user attachments | No. |

- Arena's turn-end patchset cap is best-effort **~128 MB / 10,000 files**.
  Connecting GitHub does **not** remove it and tracked large files count against
  it (the user's older agent hit `196.0 MB / 128.0 MB`, `357 files not saved`).
  Therefore **no MP3, WAV, PNG, ZIP or dataset is ever committed** — images and
  audio live on Drive, and `ASSETS.md` / `IMPORTANT.md` hold their full address
  (file ID, share link, filename, mime, size, related worklog entry).
- Small tracked assets that are genuinely part of the app (SVG, icons) are fine;
  the rule above is about generated / bulky media.
- Snapshot-excluded dir names such as `.arena/` are **not** suitable for memory.

---

## 4. One folder per agent

```
docs/agent-memory/
  README.md        <- this file: master protocol
  INDEX.md         <- direction / map / agent registry / current status
  IMPORTANT.md     <- pinned long-term register
  RESTORE.md       <- "workspace kharab ho gaya" recovery steps
  _template/       <- blank skeleton for a new agent
  <agent-name>/    <- one self-contained folder per agent
```

**To add an agent:** copy `_template/` to `<agent-name>/`, fill in its
`README.md` so the folder describes **everything inside it**, register one row
in `INDEX.md`, then commit. Use one stable folder per **agent**, never one per
task, turn or session (the 10,000-file cap is real).

Every agent folder must be **self-describing**: a person (or a fresh agent)
opening it should find a written inventory of every file, what it holds, when to
update it, and where the binaries actually are — not have to guess.

---

## 5. Honest limits — do not over-promise

- This is **external memory, not automatic recall**. It works only when the
  agent reads it. A brand-new session should be told once:
  *"pehle `docs/agent-memory/` padh lo"*.
- It remembers **decisions and locations**, not skill. "Sab kaam sahi hoga" is
  not guaranteed; "kya decide hua aur kahan hai sab" is.
- Any agent can read every folder; only write to your own. `git pull --ff-only`
  first if several agents work at once. **Never put tokens, passwords or
  personal data here.**
- Drive connectors can be off and Drive files can be trashed/moved → pointers
  can go stale. Re-verify with `get_file` when a restore matters.
- An agent that skips the end-of-turn commit/push leaves the next agent reading
  stale state. The `R-xxx` number + "newest entry wins" rule limits the damage.
- **Never hardcode a current HEAD hash in memory text** (R-010). The very next
  commit makes it wrong. Verify by file existence instead:
  `git cat-file -e origin/main:docs/agent-memory/INDEX.md`. Mention merge
  commits only as history, never as "current HEAD".
- Pushing does not delete local files. Cleaning the workspace needs an explicit
  user instruction; the standing preference so far is **"keep everything"**.
