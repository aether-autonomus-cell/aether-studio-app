# RESTORE — workspace kharab / gayab / naya agent aaye to

Ye file kaam aati hai jab user bole *"kal ko kuch gadbad ho gayi to waha safe ho
aur tum fetch kar pao"*. Text memory GitHub pe tracked hai, to `git` se hamesha
wapas aati hai. Binaries Drive pe hain, to unke liye connector chahiye.

---

## Case A — repo to hai, par state purani / gadgets kharab

```bash
git fetch origin
git pull --ff-only
git log --oneline -1 origin/main          # memory yahan honi chahiye
cat docs/agent-memory/INDEX.md            # direction / map
cat docs/agent-memory/IMPORTANT.md        # pinned items — sabse pehle
cat docs/agent-memory/<agent>/README.md   # apne folder ka poora inventory
cat docs/agent-memory/<agent>/WORKLOG.md  # R-xxx, newest last
cat docs/agent-memory/<agent>/ASSETS.md   # Drive IDs
```

**Timeless check:** `git cat-file -e origin/main:docs/agent-memory/INDEX.md`.
Agar ye fail ho to memory abhi `main` pe nahi hai — tab apni current branch
(jaise `arena/d24a37ca-aether-studio-app`) dekho. PR #10 ye tree 2026-12-12 ko
`main` pe laaya tha; uske baad ke commits HEAD ko aage le gaye honge, isliye
kisi fixed hash par bharosa mat karo (R-010).

## Case B — workspace bilkul khaali, sirf GitHub pata hai

```bash
git clone https://github.com/aether-autonomus-cell/aether-studio-app.git
cd aether-studio-app
git log --oneline -1 origin/main
# phir Case A ke `cat` commands
```

Koi special tooling nahi chahiye — **sirf text files**, ~120 KB.

## Case C — MP3 / WAV / image chahiye (bytes)

1. `docs/agent-memory/<agent>/ASSETS.md` me us deliverable ka **Drive file ID**
   dhoondo (kabhi ID guess mat karna).
2. `list_connector_tools("google_drive")` → state `enabled` hona chahiye.
   Off ho to user se enable karne ko bolo.
3. `get_file` se verify karo: `trashed=false`, `audio/mpeg` / image mime, size
   table se match.
4. `download_file` → **gitignored** path, jaise `artifacts/restored/<name>.mp3`.
5. `present_file` se user ko do, ya assembly me use karo.

## Case D — Drive connector band hai

Pointer se pata chal jayega *kya* chahiye aur *kahan* tha, par bytes nahi
milenge. User se connector on karvao. ID/link invent karna mana hai.

---

## Yaad rakhne wali 4 baatein

1. `artifacts/` **kabhi restore source nahi** — wo scratch hai. Verified: is
   session me `artifacts/legacy_rudra/` aur `artifacts/rudra_final/` ek later
   turn me gaayab ho gaye the, jabki unke Drive pointers bache rahe.
2. Text memory tracked hai → `git pull --ff-only` se hamesha wapas aati hai,
   chahe workspace kitna bhi kharab ho.
3. User ne kabhi "ye yaad rakhna hai" bola ho to wo `IMPORTANT.md` me `P-xxx`
   hai — **sabse pehle wahi** padho, worklog baad me.
4. Do agents ek saath kaam kar rahe ho to pehle `git pull --ff-only`, aur sirf
   apne `<agent>/` folder me likho.

## Restore ke baad

`WORKLOG.md` me ek naya `R-xxx` entry daalo: *"restore kiya, kis commit se,
kya mila, kya missing tha"* → commit → push isi branch pe. Isse agli baar
pata chalega ki recovery sach me kaam kari ya nahi.
