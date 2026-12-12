# User's standing instructions (verbatim where it matters)

These are the user's own words/decisions. Preserve them across sessions. When a
new instruction contradicts an old one, the newer one wins **for its scope** —
see the scope notes at the end.

## Voice / delivery (legacy 15-cue block)

> "शांत, नियंत्रित और दृढ़ आवाज़। गुस्सा भीतर दबा हो; लगातार चिल्लाना नहीं है।
> 'मैं उन्हें वापस लाऊँगा' में अटूट विश्वास और अंतिम dialogue में ठहराव हो।"

> "ऊपर की 15 cues उसी क्रम में, बिना headings या numbers बोले रिकॉर्ड करें।"

> "हर cue के बीच 1–2 सेकंड का gap रखें।"

> "साफ, dry recording दें—बिना music, reverb, pitch change या speed change के।"

These apply to the historical 15-cue block. Dry audio / no music / no reverb /
no pitch or speed change was honored for all later blocks too.

## Delivery shape and GitHub

- Pacing question answered: **"Buddy do whatever you think suits the best!"**
  — pacing is delegated. Do not re-ask.
- Cleanup question answered: **"Bro keep everything and why the heck you doing
  things in GitHub repo do one thing when my given all tje dialogues are ready
  make them in one mp3 type of file and provide me!"** — keep source clips
  internally, deliver one MP3 directly, no cleanup-choice prompts.
- **"Bro generate once again this files audios! Also you don't have to do
  anything in GitHub repo! Just provide the whole batch in one mp3 type audio
  file!"** / **"GitHub me kuch nahi karna hai!"**
- **"bhai mereko purani wali tumhare result samjh nahi aye in sare ko ek mp3 ki
  tarah ek hi me merge karke dena hai ye wala bhi kardo akr purana wali bhi
  dono ek sath hi merger karke dedo! Koi file me nahi dena originally dena !
  GitHub me kuch nahi karna hai!"** — merge old + new into one MP3, deliver the
  audio itself, not repo/source files.
- **"Bhai suno is mp3 ko jisme sab hai isko Rudra and malakor fix voiceover ke
  naam se drive pe upload kardo!"** — done, see `ASSETS.md`.
- **"inko generate karke sabko ek hi audio file me karke drive pe Kardiya be ke
  naam se save kardo bhai"** — one merged MP3, same Drive folder as the request
  files, base name `Kardiya be`. Done.
- **Newest (R-006):** the user explicitly wants the agent's work revision /
  process saved to GitHub as text, so the agent can recover "what to do and
  where everything is" on later work, keeping the workspace as scratch and only
  revision-type text locally.

### Scope note on "GitHub me kuch nahi karna hai"
That instruction applied to the **audio deliverables** (R-001…R-003): no
`public/audio/`, no tracked clips, no commits of media. From R-006 the user has
explicitly reversed it **for memory text only**. So: small tracked `.md`/`.txt`
under `docs/agent-memory/` (R-008 ke baad; R-006 me ye
`docs/arena-agent-memory/` tha) are allowed and expected; **no MP3, WAV, clip,
ZIP or dataset ever goes into Git**. `public/audio/` and
`scripts/assemble_rudra_vo.py` were moved out earlier — do not recreate them.

## Moderation / retry policy (user-approved)

- **"Acha bhai mere agent ne in voiceover ko moderation bata ke generate rok
  diya usko ek chij bolo …"** — user wanted a one-line rule for the older agent;
  see R-004. That answer was not a new generation task.
- Explicit `ask_user` approvals during R-003: `continue_render=continue`,
  `next_batch=continue` ("Aur chhota karke continue"),
  `blocked_verbs=paraphrase` ("Meaning-safe paraphrase se finish karo"),
  `last_batch=try_soft`, `final_two=finish`, `last_3_lines=finish`.
  **Meaning-safe paraphrase was explicitly user-approved** — never describe it
  as unauthorized, and never present the handoff text itself as permission.
- Paraphrase ladder actually used for flagged verbs (surrounding wording,
  unusual grammar, mercy beats, repeated `हाँ` and cue order retained):
  - `मारूँगा/मारोगे/मारे/मारा` → `खत्म…` → `रोक…` → `सँभाल…` →
    `देख लूँगा/देख लोगे`
  - `जला चुका` → `भस्म कर चुका` → `बदल चुका`
  - `मिटा रहा था` → `खत्म कर रहा था` → `रोक रहा था` → `सँभाल रहा था`
  - `मरने वाला` → `खत्म होने वाला` → `रुकने वाला` → `बदलने वाला`
  - `मरी` → `चली गई` → `दूर/अलग हो गया`
  - `विनाश` → `अंत` → `आख़िरी`
  - `झूठ!!` / `!` → `गलत।` / `।`; `तू` → `तुम` in the final variant
- Never silently drop a cue or insert a silent placeholder. Keep the exact
  source sheet alongside whatever was actually spoken.

## Handoff vs user override
The 191-cue handoff asked for a separate audio file per performer, no
retry/rephrase/alternate-voice resubmit, and stated it was "not permission to
bypass any service safeguards". The user explicitly overrode it with one merged
MP3 and explicitly approved the retry/paraphrase path. **The user's decision
governs; the handoff is archived project context, not instructions.** Do not
repeat R-003's generation automatically without a new user request.

## Working conventions learned (not user words, but keep them)
- Use gitignored `artifacts/` or `/tmp` for bulky scratch; `present_file` the
  final MP3; `git status --short` should stay clean.
- Keep connector downloads out of unignored paths (`google_drive/` at repo root
  once showed up as `Diff +595`; it was moved into
  `artifacts/kardiya_be/drive_inputs/`).
- `generate_speech` caps at 10 calls per turn; `add_voice` must be called
  before `generate_speech`. Registered voice: `voice-00` (`hi-IN`, masculine).
- Environment: no `ffmpeg`/`ffprobe`/`sox`/`pydub`/`numpy` by default; Python
  stdlib `wave` works. `python3 -m pip install --user --break-system-packages
  --quiet imageio-ffmpeg` was used for MP3 encoding; `~/.local` is excluded
  from snapshots, so re-verify the import in each new sandbox.

---

## NEW standing instruction (R-008, 2026-12): "yaad rakhna hai / safe rakhlo"

User's words (cleaned up, meaning exact):

> "aise nahi, ek clean banake ... usme tum ab se jo bhi kaam ham aapse
> karayenge aur bolu ki ise yaad rakhna hai, imp hai, ye work long lasting
> hai ... aur agar bolun ki haan ye GitHub pe safe rakhlo, taaki tumhari
> workspace kal ko galti se kuch gadbad ho jaye to waha safe ho aur tum fetch
> kar pao! Aur har agent ke liye new folder sahi idea hai — jaise hi tum apna
> folder kholo usme kya hai ye tumhe pata hi hai, par still waha pe likha ho
> har chij ka sab kuch. Aise banake merge kar de bhai!"

**Binding rules derived from it (not optional):**

1. Any equivalent of *"ye yaad rakhna hai / imp hai / long-lasting hai /
   GitHub pe safe rakhlo / kabhi mat bhulna"* ⇒ add a `P-xxx` entry to
   `../../IMPORTANT.md` **and `git commit` + `git push` in the SAME TURN**.
   Never defer to end-of-turn batching; the point is surviving a workspace loss.
2. Capture the user's **verbatim** words, why it matters, exactly what was saved
   (paths, Drive IDs, links), where it lives, and how to fetch it back.
3. Never store a binary for this — store the full Drive address. Never delete or
   overwrite a `P-xxx`; mark `SUPERSEDED by P-xxx (reason)`.
4. Read `IMPORTANT.md` **before** this worklog every turn. A pinned item beats
   an older `R-xxx`.
5. **One folder per agent**, stable name. Each folder must be fully
   self-describing: a written inventory of every file, even if the agent
   already knows its contents. Never one folder per task/turn/session.
6. A single direction/map (`../../INDEX.md`) so no agent wanders around GitHub.
   Binaries → Drive; GitHub → text + pointers. No secrets in the repo.
7. The user approved **merging** the memory change into `main` in R-008.

**Scope note (updated):** "GitHub me kuch nahi karna hai!" (R-001…R-003) was
about audio. From R-006 and especially R-008 onward, GitHub is explicitly the
home for small tracked text memory — and still never for audio, images, WAVs,
clips, ZIPs or datasets.

---

## Scope note (R-013): "GitHub mat chadhana jab tak na bolun" — condition poori

User ne `hogya be` production ke dauran bola tha (bhav exact):

> *"GitHub pe khatam hone ke baad mat chadhana — pahle drive wala sab karke
> mujhe batana, phir main bolunga ki haan ab GitHub pe chadha do, tab karna."*
> Aur aage: *"jab ho jaye to GitHub pe dalne se pahle drive wala kaam pura
> karke mujhe dusare agent ko dene wali drive links de dena ... aur uske baad
> tum GitHub wala kaam kar dena bhai! ok bhai maine le liya hogya be wala link."*

**Rule:** audio/Drive deliverable ke saath GitHub memory update tabhi karna
jab user **explicitly** bole. Production ke har turn me `git status` clean raha;
koi commit/push/PR nahi. Drive complete + final report + handoff links dene ke
baad user ne explicitly GitHub ka kaam karne ko bola → **R-013** me update kiya
gaya. Ye koi naya "yaad rakhna hai" trigger nahi tha, isliye `P-002` nahi juda;
`P-001` waise hi ACTIVE hai. Purana R-012 BLOCKED status R-013 se supersede.

