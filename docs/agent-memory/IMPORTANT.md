# IMPORTANT — pinned long-term memory (sabse upar priority)

Ye register **sirf** un cheezon ka hai jinhe user ne explicitly
*"yaad rakhna hai / imp hai / long-lasting hai / GitHub pe safe rakhlo"* bola ho.

- Har turn me **WORKLOG se pehle** yahi padho.
- Koi bhi purana `R-xxx` entry isse override nahi kar sakta.
- Entry format: `P-xxx` → user ke **verbatim** shabd → kyun zaroori → kya-kya
  save hua (paths, Drive IDs, links) → kahan hai → kaise wapas layenge.
- Naya trigger aate hi **usi turn me** entry + `git commit` + `git push`.
  Poora rule [`README.md`](README.md) §2 me.
- **Kabhi delete/overwrite mat karna.** Retire karna ho to
  `SUPERSEDED by P-xxx (reason)` likho taaki audit trail bache.

---

## Trigger shabd (Hinglish/Hindi, ya koi bhi equivalent)

> "ye yaad rakhna hai" · "imp hai ye work" · "long lasting hai" ·
> "ise GitHub pe safe rakhlo" · "kal ko tumhari workspace me kuch gadbad ho
> gayi to waha safe ho aur tum fetch kar pao" · "isko kabhi mat bhulna" ·
> "permanently save kar do"

Inme se kuch bhi aaye → **same-turn persistence**, end-of-turn ka intezaar nahi.

---

## Register

### P-001 — Ye memory system khud (aur iska maksad)

**User ke shabd (2026-12, thoda saaf karke likhe, bhav exact):**
> "aise nahi, ek clean banake ... usme tum ab se jo bhi kaam ham aapse
> karayenge aur bolu ki ise yaad rakhna hai, imp hai, ye work long lasting
> hai ... aur agar bolun ki haan ye GitHub pe safe rakhlo, taaki tumhari
> workspace kal ko galti se kuch gadbad ho jaye to waha safe ho aur tum fetch
> kar pao! Aur har agent ke liye new folder sahi idea hai — jaise hi tum apna
> folder kholo usme kya hai ye tumhe pata hi hai, par still waha pe likha ho
> har chij ka sab kuch. Aise banake merge kar de bhai!"

**Kyun zaroori:** workspace disposable hai; galti se / cap ki wajah se files
gayab ho sakti hain (verified: do purane deliverable folders ek later turn me
gaayab ho gaye). Gyaan ko workspace se zyada zinda rehna chahiye.

**Kya save hua:** poora `docs/agent-memory/` tree — master protocol
(`README.md`), ye register, direction map (`INDEX.md`), recovery
(`RESTORE.md`), naye agent ka `_template/`, aur self-describing
`arena-agent/` folder (worklog, constraints, assets, exact cue sheets). Saath me
repo-root `AGENTS.md` me pointer. **PR #10** is tree ko `main` pe le jata hai.

**Kahan milega:** GitHub → `docs/agent-memory/` (default branch `main`, merge ke
baad). Branch: `arena/d24a37ca-aether-studio-app`.

**Kaise wapas layenge:** [`RESTORE.md`](RESTORE.md) — `git clone` / `git fetch`
+ `git pull --ff-only`, phir `INDEX.md` → `IMPORTANT.md` → apna folder.

**Status:** ACTIVE · kabhi delete nahi · supersede karne par reason likhna.

---

_(Register me abhi **1** entry hai. Jaise hi user kisi aur kaam ko "yaad rakhna
hai / safe rakhlo" bolega, `P-002`, `P-003`… yahin judenge — har ek ke saath
usi turn me commit + push. Khaali hone ka matlab ye nahi ki rule band hai.)_
