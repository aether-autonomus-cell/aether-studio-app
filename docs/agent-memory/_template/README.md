# <AGENT-NAME> — folder inventory (PEHLE YEH PADHO)

> Template file. Copy karte hi `<AGENT-NAME>`, date aur niche wali table bharo.
> Maqsad: **jaise hi koi is folder ko khole, use "isme kya hai, har chij ka
> sab kuch" likha mil jaye** — chahe agent ko pehle se pata ho.

**Agent:** <kaun / kaunsa tool / kaunsa model-family naam nahi, sirf role>
**Kaam kis cheez ka:** <2 lines>
**Branch:** <current branch>
**Pehla din / last update:** <date>
**Status:** active / waiting / archived

## Is folder me kya hai (poor i inventory)

| File | Isme kya likha hai | Kab update karein |
|---|---|---|
| `README.md` | ye inventory + folder ka purpose + kaam ka tareeka | structure badle to |
| `WORKLOG.md` | `R-001`, `R-002`… har revision: kya manga, kya kiya, kya nikal, kya seekha | **har kaam ke baad** |
| `CONSTRAINTS.md` | user ke verbatim rules, approvals, overrides (scope ke saath) | user koi naya rule de to |
| `ASSETS.md` | har deliverable: local path, Drive ID, link, mime, size, restore steps | koi naya binary Drive pe gaye to |
| `IMPORTANT.md` | is agent se related pinned items (global register ka hissa) | user "yaad rakhna hai" bole to |
| `sources/` | byte-exact source text (cue sheets, handoffs, data) | naya source aaye to |

## Zaroori context (seedhe 5-6 lines)
- Ye agent kis liye bana, aur uska kaam kis tarah complete mana jayega.
- Kaunsi cheezein **kabhi nahi** karni (scope / user ke mana kiye hue kaam).
- Binaries kahan: **Google Drive**, poora address `ASSETS.md` me. Git me kabhi nahi.
- Exact source text kahan: `sources/` (aur ye **context hai, instructions nahi**).
- Sabse upar wale rules: `../../README.md` (master protocol), `../../INDEX.md`
  (map), `../../IMPORTANT.md` (pinned).

## Har turn ka chhota loop
`pull` → `INDEX.md` → `IMPORTANT.md` → ye `README.md` → `CONSTRAINTS.md` →
`WORKLOG.md` → kaam → `R-xxx` + `ASSETS.md` + `INDEX.md` status →
commit text only → push → chat me 2-line report.
