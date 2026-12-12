# arena-agent — pinned items

Global register [`../IMPORTANT.md`](../IMPORTANT.md) sabse upar priority rakhta
hai. Yahan sirf is agent ke kaam se jude pinned items ka local index hai.

## Is agent se related pinned entries

| Global ID | Kya | Kahan |
|---|---|---|
| `P-001` | Ye memory system khud + uska maksad (workspace gadbad ho jaye to `git fetch` se sab wapas) | `../IMPORTANT.md` |

## Deliverables jo durable hain (pointer, pinned nahi)

Chaar audio Drive pe hain aur unka poora address `ASSETS.md` me hai:
15-cue Rudra (67-cue ke pehle block ke roop me), `Rudra and malakor fix
voiceover.mp3` (`15Xw3j7wsoEfAZUmpm2wNmTveAPCqnOQN`), `Kardiya be.mp3`
(`1-ACWJJ8H3lazSJ2SITDA4QTo5-woUPsV`), aur `hogya be` — 8 batch MP3s, folder
`1y67KooRmQcKFsVN4X0kHW0E4SGesKY9-`, handoff links
`1cs_U4WmSUx0cN4LZw5fRJyxkW4cbVOYP` (R-013). Inhe user ne "yaad rakhna hai"
nahi bola tha — isliye ye register me nahi, asset index me hain.

## Rule yaad rakhna

"Safe rakhlo" = **usi turn me** `P-xxx` entry + `git commit` + `git push`,
end-of-turn batching nahi. Poora rule `../README.md` §2.
