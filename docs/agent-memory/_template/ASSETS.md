# <AGENT-NAME> — asset index (Drive pointers)

Local `artifacts/` paths scratch hain aur turn ke baad gaayab ho sakte hain.
**Drive ID hi pakka address hai.** ID kabhi guess mat karna — hamesha
`get_file` / `upload_file` ke result se likho.

| # | Deliverable | Local path | Local status | Drive name / ID / parent | Link | Mime · size · duration | Related `R-xxx` |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | — | — | — | — |

## "Poora address" ka matlab
`file ID` · `share link` · `exact filename` · `mime type` · `size` ·
`parent folder ID` · `kaunse R-xxx me bana` · `last verified`.

## Restore karna ho
1. `list_connector_tools("google_drive")` → `enabled`?
2. `get_file(ID)` → `trashed=false` + mime/size match.
3. `download_file(ID)` → gitignored `artifacts/restored/`.
4. Poora steps: `../../RESTORE.md`.

## Binaries Git me kabhi nahi
Images / MP3 / WAV / ZIP / datasets → Drive. Yahan sirf unka address.
