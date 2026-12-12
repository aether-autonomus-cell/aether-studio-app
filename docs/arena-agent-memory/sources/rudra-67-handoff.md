# Rudra EP3 — all pending voiceover cues and editing-agent handoff

**Status:** 67 cues lack usable recordings: 15 Rudra + 52 Malakor/Chotu. These counts refer to cues inside two declined combined requests, not 67 individually identified moderation triggers.

## Copyable editing-agent brief

```text
You are the audio-editing and continuity agent for Rudra Season 2, Episode 3.

TASK: Integrate existing, usable original recordings supplied by the user for the 67 pending cues listed below. This is an EDITING/PLACEMENT task, not a speech-generation request. Do not synthesize, regenerate, rephrase, split requests, change voices, splice words, or route declined generation requests through another service. If the recordings are absent, report the missing files and stop final assembly rather than fabricating speech or silent placeholders.

1. There are 15 missing Rudra cues in section 7.2c and 52 missing Malakor/Chotu cues across 7.4, 7.4d, 7.5 and 7.5c. The two combined generation requests were declined; this does not establish that each individual line was flagged. The exact moderation triggers are unknown.
2. Treat each cue ID as a placement key. Do not speak/render IDs, headings, or character labels. Preserve the original dialogue and source order. Repeated short utterances such as “हाँ” belong to separate canonical turns and must not be dropped.
3. Use the established Rudra performer and the same established Malakor performer for BOTH tiny Chotu and true form. Workspace voice labels are project-local references, not portable voice identities for another service. Do not promise identity matching without checking the actual recordings.
4. Keep the other 109 cues and their accepted recordings unchanged. Other speakers' replies occur BETWEEN the pending cues. Do not concatenate these 67 cues as one uninterrupted conversation or place them back-to-back over those replies.
5. Read the provided BATCH-74 through BATCH-80 cue manifests for the FULL 176-cue interleave. Exact final timestamps are NOT locked. Align the incoming recordings first, then retime shots and English captions. Never use estimated durations as exact cut points. Review the existing three uncertain brief cues and six boundary flags in the preparation ledger before final assembly.
6. Merge order: finished Part 1 -> caption interlude V2 (99) ONCE -> future Part 2 starting at section 7.2c/source character 261042. The interlude already covers section 7.2/source [256375,261042). Do not repeat it inside Part 2 and do not also include the superseded 95/97 inserts.
7. No caption-only exception is authorized for these 67 pending cues. The earlier 21-cue caption-only permission applies ONLY to the separate completed 7.2 interlude. Do not add new dance/apology replacements to these sections without a separate creative decision.
8. Use clean recordings without baked-in BGM; check intelligibility, missing/repeated words, clipping and character consistency. Apply any short fades only outside words. No speech speed or pitch changes to force a runtime. Keep English captions transparent, no more than two lines per displayed page. Main-story BGM target remains .0792 times voice RMS, applied once.
9. Runtime is provisional, approximately nine minutes for the current planned block through 7.5c; do not pad to ten minutes. Missing speech, timing reviews and action-animation work still prevent a finished release. Do not claim the block or the entire finale is complete.
10. Final release gate: complete cue order/coverage, checked caption/audio joins, sequential audio/video decode, measured duration, then Drive output and private source backup with independently verified size/checksums/privacy. Do not publish to YouTube or modify Colab/public-sharing settings as part of this task.

INPUTS TO REQUEST: the user-supplied recordings and the cue-manifest package accompanying this handoff. No user recordings had been received when this handoff was written. Never invent file paths or substitute generated audio.
```

## Exact pending dialogue — IDs/headings are not spoken

### 7.2c — 12 Kings: Maut ka intezaar
**Character:** Rudra · **Pending cues:** 15

- **EP3-B74-L002** — हाँ।
- **EP3-B74-L004** — हाँ।
- **EP3-B74-L006** — जानता हूँ।
- **EP3-B74-L008** — मैंने तुम्हें नहीं मारा, अभी।
- **EP3-B74-L010** — मैं अभी तुम सब को नहीं मारूँगा।
- **EP3-B74-L012** — मुझे एक चीज़ चाहिए।
- **EP3-B74-L014** — मुझे वो चाहिए जो तुमने एक करोड़ लोगों से लिया।
- **EP3-B74-L016** — पता है।
- **EP3-B74-L018** — तो तुम मेरे सामने खड़े रहोगे। और तुम देखते रहोगे।
- **EP3-B74-L020** — मैं उन्हें वापस लाऊँगा।
- **EP3-B74-L022** — देखो।
- **EP3-B74-L024** — हाँ।
- **EP3-B74-L026** — हाँ।
- **EP3-B74-L028** — क्योंकि तुमने उन्हें लिया। और मैं उन्हें वापस दूँगा। और इसके बीच में तुम और मैं — एक चीज़ हैं।
- **EP3-B74-L030** — सिर्फ दो। और मैं वो हूँ जो बनाता है।

### 7.4 — Malakor Unleashed
**Character:** Chotu/Malakor · **Pending cues:** 12

- **EP3-B76-L003** — हाँ मालिक?
- **EP3-B76-L007** — मालिक।
- **EP3-B76-L009** — आज मैं तुम्हें छोटा सा मालिक नहीं बोलूँगा।
- **EP3-B76-L011** — आज मैं तुम्हें मालिक बोलूँगा।
- **EP3-B76-L012** — हाहाहाहाहा!
- **EP3-B76-L013** — आखिरकार!
- **EP3-B76-L014** — तुम गंदे छोटे कीड़ों ने खुद को डीमन किंग बोलने की हिम्मत कैसे की?!
- **EP3-B76-L015** — आओ — अब वॉइड के असली सम्राट से मिलो!
- **EP3-B76-L017** — तुम।
- **EP3-B76-L019** — तुमने मेरे मालिक को धोखा दिया।
- **EP3-B76-L021** — तुमने पवित्र कहा था। और फिर तुमने करोड़ लोग मारे।
- **EP3-B76-L022** — इसलिए तुम पहले हो।

### 7.4d — Malakor: 4,000 saal ka pehla “tu”
**Character:** Malakor · **Pending cues:** 12

- **EP3-B78-L001** — तुम।
- **EP3-B78-L003** — तुम— तुमने चार सौ साल में किसी को तू कहा?
- **EP3-B78-L005** — तू। ये शब्द। मुझे— मुझे चार हज़ार साल में किसी ने तू नहीं कहा।
- **EP3-B78-L007** — और तुमने कहा।
- **EP3-B78-L009** — हाँ।
- **EP3-B78-L010** — तुमने मुझे अपना कहा। और तुम— और तुम झूठ बोल रही थी।
- **EP3-B78-L012** — हाँ।
- **EP3-B78-L014** — क्या?
- **EP3-B78-L017** — तो फिर तुमने धोखा क्यों दिया?
- **EP3-B78-L019** — किससे?
- **EP3-B78-L021** — तो तुमने पहले छोड़ दिया।
- **EP3-B78-L023** — वो बेकार था।

### 7.5 — 11 Kings ka safaya
**Character:** Malakor · **Pending cues:** 14

- **EP3-B79-L001** — साठ हाथ। और एक भी दिमाग नहीं।
- **EP3-B79-L002** — अच्छा था।
- **EP3-B79-L003** — अब मेरा।
- **EP3-B79-L004** — क्या?
- **EP3-B79-L005** — एक साँस। अब एक डब्बे में।
- **EP3-B79-L006** — ये क्या है?
- **EP3-B79-L008** — पूछो।
- **EP3-B79-L010** — मैं एक अंत हूँ।
- **EP3-B79-L012** — मैं—
- **EP3-B79-L014** — मैं एक रखवाला हूँ।
- **EP3-B79-L016** — और?
- **EP3-B79-L018** — तो फिर तुम भी।
- **EP3-B79-L019** — एक।
- **EP3-B79-L020** — एक बचा है।

### 7.5c — Kala-Vritra: nafrat ka asli matlab
**Character:** Malakor · **Pending cues:** 14

- **EP3-B80-L002** — हाँ।
- **EP3-B80-L004** — हाँ।
- **EP3-B80-L006** — हाँ।
- **EP3-B80-L007** — एक सवाल।
- **EP3-B80-L009** — तुम्हें क्यों किसी से नफ़रत है?
- **EP3-B80-L011** — मैं चार हज़ार साल से डीमन किंग्स के साथ हूँ। मैंने सात दुनिया जलाई। और मैं जानता हूँ — नफ़रत किसी से नहीं होती।
- **EP3-B80-L013** — खुद से।
- **EP3-B80-L015** — हाँ।
- **EP3-B80-L017** — हाँ।
- **EP3-B80-L019** — मैं भी था।
- **EP3-B80-L021** — चार हज़ार साल। एक अँधेरे दरार में। और एक दिन एक आदमी आया।
- **EP3-B80-L022** — और उसने मुझे बाहर निकाला।
- **EP3-B80-L024** — हाँ।
- **EP3-B80-L026** — क्योंकि उसने मुझे बाहर निकाला। और तुम अभी भी अंदर हो।

## Local project reference files

- `BLOCK-2/PREPARATION101.json`: full 176-cue shot map, missing-audio status and uncertainty flags.
- `BLOCK-2/CAPTION-PAGES101.json`: English caption pages, timing not final.
- `BATCH-74` through `BATCH-80` manifests: full canonical speaker interleave.
- `COLAB-MERGE-ORDER99.json`: current merge order; no merge has been executed.

The accompanying handoff ZIP contains copies of these metadata files. It does NOT contain user recordings or a finished Part 2.
