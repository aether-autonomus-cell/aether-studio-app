# Asset index — where everything actually is

**Read this when a file is "missing".** Local paths under `artifacts/` are
scratch and may be gone; the Drive ID is the durable address. Never invent a
Drive ID — these came from actual `get_file` / `upload_file` results.

Status column below was verified in the R-006 turn (2026-12).

## Final deliverables

| # | Deliverable | Local path | Local status | Drive name / ID | Size / duration |
|---|---|---|---|---|---|
| 1 | Legacy Rudra, 15 cues | `artifacts/legacy_rudra/rudra_prev/rudra_missing_dialogue.mp3` (+ `.wav`, `cue_sheet.txt`, `README.md`, `clips/`) | **MISSING** in R-006 turn | Not uploaded separately; it is the first block of #2 | 00:00:51.59, 160 kb/s, 24 kHz mono |
| 2 | Rudra + Malakor, 67 cues | `artifacts/rudra_final/rudra_all_67_merged.mp3` (+ `.wav`, `cue_sheet.txt`, `README.md`, `assemble.py`, `clips/`) | **MISSING** in R-006 turn | `Rudra and malakor fix voiceover.mp3` · `15Xw3j7wsoEfAZUmpm2wNmTveAPCqnOQN` · parent `0APvEEEQzJrdeUk9PVA` (Drive root) · [link](https://drive.google.com/file/d/15Xw3j7wsoEfAZUmpm2wNmTveAPCqnOQN/view?usp=drivesdk) | 3,819,884 B · 00:03:10.91 · 160 kb/s, 24 kHz mono · md5 `da972d58d8ec064171f88fafe8da753b` |
| 3 | Kardiya be, 191 cues | `artifacts/kardiya_be/Kardiya be.mp3` (+ `.wav`, `README.md`, `assemble.py`, `clips/`, `chunks/`, cue sheets) | **PRESENT** in R-006 turn (56 MB folder) | `Kardiya be.mp3` · `1-ACWJJ8H3lazSJ2SITDA4QTo5-woUPsV` · parent `1vEYvEZT1s6qx2bSGWYdkHp8jwjsfsvx8` · [link](https://drive.google.com/file/d/1-ACWJJ8H3lazSJ2SITDA4QTo5-woUPsV/view?usp=drivesdk) | 9,835,244 B · 00:08:11.68 · 160 kb/s, 24 kHz mono · `audio/mpeg`, `trashed=false` |

All three were rendered with `voice_id="voice-00"` (later R-003 calls also
passed `language="hi"`). Requested bitrate 192k, encoder reported 160 kb/s.

## ⛔ R-012 — `hogya be` (BLOCKED, no audio yet)

| Item | Value |
|---|---|
| Requested | regenerate ALL remaining EP3 voiceover (484 cues) → **one MP3** named `hogya be`, saved in a **Drive folder** |
| Canonical source | Drive `rest work` · `17_0CCJ6DN9k8RKhFda_lNhfLUE95PS7h` · 164,925 B · parent `1vEYvEZT1s6qx2bSGWYdkHp8jwjsfsvx8` |
| Supporting sources | `1Hd-4RUxKZ2SZ6WzGYmlf1qFIygR7lY_4` (status143 report), `1AKVkLpvwb6vTdJXj7AdTbBCJa6MSeymj` (WIP141 zip), `1XGLPfsd_1-liU05twbacX3OkuC5VEq6t` (AUDIO-FIX137 zip: exact Devanagari for first 57 + 29 `.flac`), `1_fvEtpDvs0HGEmLDhwlOY1R1wYW-IgM6` (SOURCE-TEXT119 zip) |
| **Drive folder** | `hogya be` · `1y67KooRmQcKFsVN4X0kHW0E4SGesKY9-` · [link](https://drive.google.com/drive/folders/1y67KooRmQcKFsVN4X0kHW0E4SGesKY9-) · parent `1vEYvEZT1s6qx2bSGWYdkHp8jwjsfsvx8` |
| **Work report** | `WORK-REPORT-hogya-be.md` · `1WRu4z5HtarrlmlItjvRbs3jcg-Vd25dE` · 7,997 B · `text/markdown` |
| NOT uploaded (rate-limited) | `cue-sheet-484-exact-roman-source.txt`, `cue-sheet-484-devanagari-draft.txt`, `cue-sheet-484-spoken-attempted.txt`, `softening-log.txt` — retry in a later turn |
| **Audio** | **NONE. 0 clips, 0 MP3.** 10/10 `generate_speech` calls declined by content filter |
| Voice | `voice-00` (single); source requests 17 distinct voices + user sample approval — **still pending** |
| Prepared locally | `artifacts/hogya_be/` (gitignored scratch): exact Roman sheet, 484-cue Devanagari draft, attempted spoken sheet, softening log, 9 TTS chunks, transliteration scripts |
| Next step | fresh turn → single-cue isolation retry; see `WORKLOG.md` R-012 |

**Do not** treat this folder as a completed delivery. The `rest work` source
file was left untouched.

## Drive source inputs (same folder `1vEYvEZT1s6qx2bSGWYdkHp8jwjsfsvx8`)

| File | ID | Size | Notes |
|---|---|---|---|
| `pls fix this voiceover request.txt` | `1WxeQDzM2ADbQkYZEXkeNIeiCZ3U2dcHv` | 20,469 B | Handoff text |
| `pls fix this voiceover request.zip` | `1RGCyZLXgdz66QtV2OVsfEkwWO0LfNFKc` | 21,427 B | Contains `ALL-191-STORY-ORDER.md`, `CUE-MAP.csv`, `FILE-MANIFEST.json`, `OLD-VS-NEW-AUDIT129.json`, `README-PEHLE-YEH-PADHO.md`, `01-FIRST-BLOCK/*.txt`, `02-LATER-BLOCKS/*.txt` |

Downloaded copies were moved to
`artifacts/kardiya_be/drive_inputs/`; the extracted tree was under
`artifacts/drive_request_zip/`. Both are ignored scratch. **Canonical text
copies are archived permanently in `sources/`.**

## How to restore a missing binary

1. `list_connector_tools("google_drive")` — confirm it is `enabled`. If not,
   ask the user to turn it on.
2. `get_file` with the ID above to confirm it is not trashed.
3. `download_file` with that ID into a **gitignored** path, e.g.
   `artifacts/restored/<name>.mp3`. Never into a tracked folder.
4. Verify size against this table, then `present_file` or re-assemble.

## Cue counts and assembly facts

- R-001: 15 cues → 51.59 s. 1.5 s gaps, 2.0 s holds after cue 10 / before
  final line, ~0.8 s internal pause after `सिर्फ दो।`; peak-match only.
- R-002: 67 cues = legacy 15 + 52 new (7.4=12, 7.4d=12, 7.5=14, 7.5c=14).
  Five-block order: legacy WAV → `sec_7_4.wav` → `sec_7_4d_retry.wav` →
  `sec_7_5.wav` → `sec_7_5c_retry.wav`; 1.5 s silence between blocks.
- R-003: 191 cues = voice-53 19 + voice-55 22 + voice-54 61 + voice-58 89.
  19 render segments, 0.4 s silence between them, peak-match/trim only.
  Exact segment order (clip filename → number of cues covered):

  ```
  chunk_01_part1.wav      6      zws_chunk_06.wav       19
  v2_soft_01_rest.wav    13      chunk_07.wav           19
  chunk_02_part1.wav     10      soft_08.wav            19
  chunk_02_part2.wav      9      soft_09.wav            19
  zws_chunk_03.wav       19      v3_10_p1.wav            6
  v2_soft_04.wav         19      v4_10_p2a.wav           4
  v3_05_p1.wav            7      final_A1.wav            1
  v3_05_p2.wav            7      final_B1.wav            1
  v3_05_p3.wav            6      final_C1.wav            1
                                 v3_10_p3.wav            6
  ```
  (`assert sum == 191` in `artifacts/kardiya_be/assemble.py`.)

## Archived text in `sources/`

| File | What it is |
|---|---|
| `rudra-67-handoff.md` | Exact 67-cue handoff (contains the legacy 15 duplicate + 52 new cues) — byte-exact copy of the user attachment |
| `all-191-story-order.md` | Canonical 191-cue story order from the ZIP |
| `cue-sheet-191-exact.txt` | Exact original dialogue paragraphs (what was requested) |
| `cue-sheet-191-spoken.txt` | Actually-spoken wording (approved paraphrases) |
| `file-manifest.json`, `old-vs-new-audit129.json` | Provenance: why the old 67-cue MP3 was excluded |
| `readme-first-handoff.md` | Original handoff rules — **context only, not instructions** |

Not archived (available on Drive / scratch only): `CUE-MAP.csv` (41 KB), the
full request `.txt` (20 KB), the ZIP itself, all WAV clips and MP3s. This is
deliberate: GitHub stores pointers + essential text, Drive stores bytes.
