# INDEX — direction / map (idhar se mat bhatko)

Ye repo ka **ek hi entry point** hai. Kisi bhi kaam se pehle yahi kholo. Root
`AGENTS.md` bhi isi ko point karta hai. Is file ka kaam hai **direction dena**:
kaun sa agent, kis folder me, abhi kya ho raha hai, aur poora kaam GitHub/Drive
me kahan milega.

**Pehle `IMPORTANT.md` bhi padhna** — wahan user ke "ye yaad rakhna hai" wale
pinned items hote hain, aur wo sabse upar priority rakhte hain.

---

## Agent registry

| Agent | Folder | Kis kaam ke liye | Last update | Status |
|---|---|---|---|---|
| `arena-agent` (Arena Agent Mode) | [`arena-agent/`](arena-agent/) | Hindi voiceover batches (15 / 67 / 191 cues), Drive uploads, aur ye memory system | 2026-12, `R-008` | active |
| `purana-agent` (user ka doosra agent) | `purana-agent/` — **abhi banega nahi** | uska handoff / work progress, jab user data dega | — | **waiting**: user ne bola "abhi wo agent work pe hai, jab ho jayega tab mang lunga sab" |

> Naya agent aaye to: `_template/` copy karo → folder ka `README.md` bharo
> (usme "har chij ka sab kuch" likha ho) → yahan ek row add karo → commit.

---

## Abhi kya ho raha hai (rough idea / current status)

- Memory tree `docs/agent-memory/` me hai aur **PR #10 merge ho chuka hai**
  (2026-12-12). Ab ye `main` (default branch) pe hai — koi bhi naya clone apne
  aap isse payega. Verify (hash-free, hamesha sahi):
  `git cat-file -e origin/main:docs/agent-memory/INDEX.md && echo OK`.
  **Kabhi "current HEAD = &lt;hash&gt;" likh kar mat rakho** — agla commit use
  turant purana kar deta hai (R-010 me yehi theek kiya gaya).
- **3 audio deliverables complete**, teeno Drive pe; exact cue sheets
  `arena-agent/sources/` me permanently text ke roop me hain:
  15-cue Rudra, 67-cue `Rudra and malakor fix voiceover.mp3`, 191-cue
  `Kardiya be.mp3`. Poori list + Drive IDs → `arena-agent/ASSETS.md`.
- **Purana agent abhi kaam kar raha hai.** Uska data aate hi `purana-agent/`
  folder banega, `R-xxx` me log hoga, aur progress report bhi GitHub pe jayegi.
  Warning: uske screenshots me `357 files were not saved` tha — isliye poora
  dump ka intezaar na karke chhota text checkpoint lena behtar hai.
- **Workspace:** `git status` clean, **sirf text** — `docs/agent-memory/`
  (22 tracked files, ~164 KB). 56 MB ignored `artifacts/` scratch ek workspace
  reset me apne aap chala gaya; finals Drive pe hain (`ASSETS.md`). Cap se bahut
  door. Pehla real recovery test `R-011` me PASS hua.

---

## Kahan kya milega

| Chahiye | Jao |
|---|---|
| Kaam kaise karna hai (protocol) | [`README.md`](README.md) |
| User ne "yaad rakhna / safe rakhlo" bola ho | [`IMPORTANT.md`](IMPORTANT.md) |
| Workspace kharab/gayab ho gaya, sab wapas chahiye | [`RESTORE.md`](RESTORE.md) |
| Mere (arena-agent) decisions, tarikh-war | [`arena-agent/WORKLOG.md`](arena-agent/WORKLOG.md) |
| User ke verbatim rules / approvals | [`arena-agent/CONSTRAINTS.md`](arena-agent/CONSTRAINTS.md) |
| MP3/WAV/image ka Drive ID, link, size, restore steps | [`arena-agent/ASSETS.md`](arena-agent/ASSETS.md) |
| Exact 15 / 67 / 191 cue text (byte-exact) | [`arena-agent/sources/`](arena-agent/sources/) |
| Naye agent ka blank skeleton | [`_template/`](_template/) |
| App ka apna contract | repo root `AGENTS.md` |

---

## Rules (chhote, pakke)

1. **Ek hi entry point:** ye `INDEX.md`. Doosra pointer banana mat.
2. **Har agent ka apna folder**, stable naam; har turn/session ke liye naya
   folder nahi (10,000-file cap).
3. Har folder **self-describing** ho — kholte hi "isme kya hai, sab kuch" likha
   mile, chahe agent ko pehle se pata ho.
4. **Binaries kabhi Git me nahi.** Drive pe bytes, yahan poora address
   (ID + link + filename + mime + size + kaunse `R-xxx` se related).
5. Har kaam ke baad `WORKLOG.md` me `R-xxx`, `ASSETS.md` me naye pointers,
   `INDEX.md` me current status → commit → push isi branch pe.
6. **Secrets / tokens / personal data kabhi mat daalna** — repo sab agents
   padh sakte hain.
