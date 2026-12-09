# Style guide: "In this town…" blocky story shorts

Based on two reference shorts the user supplied: 71 s and 86 s long, 720×1280,
30 fps. This guide describes the **format**. We use our own characters, names,
catchphrase and worlds and never copy the creator's (no "Huss", no
"huss huss huss", no copied outfits, no Roblox branding).

## 1. Story formula

Both samples follow the same seven beats:

| # | Beat | Time | Example from samples (paraphrased) |
|---|------|------|-------------------------------------|
| 1 | **Hook rule**: "In this town, [absurd rule]." | 0–3 s | Every kid looks like their dad / saying your name pays $1 |
| 2 | **Signature sting**: narrator's catchphrase plus a whoosh, hero pose | 3–5 s | Repeated name chant |
| 3 | **Rule in action**: 3–5 quick named side characters, one line each | 5–18 s | Mayor "OK", girl "Like", gym guy "Bro", baby "Wow" |
| 4 | **"Except me."** The narrator is the exception and says why it hurts, with a concrete number | ~8–22 s | "In 12 years I made three dollars." |
| 5 | **Escalation**: plans or clues, numbered and specific, each one a small gag | 22–55 s | Plan one: name tag. Plan two: free pizza… |
| 6 | **Twist**: an unexpected reversal that turns the rule upside down | 55–70 s | Everyone starts saying the catchphrase while training |
| 7 | **Payoff + callback** (catchphrase as the last word) **or a cliffhanger cut** ("…and") that loops back to the start | last 5 s | "He just said, [catchphrase]." / "pressed my face against the glass, and…" |

Writing rules:
- First person, past tense after the hook, present tense for the rule.
- Short sentences: 4–10 words. Every sentence is one shot.
- Use specific numbers ($3, 12 years, 50 points, 2 minutes later).
- Comedy comes from **deadpan understatement** and the rule of three.
- Hide the joke in a misunderstanding the audience gets before the narrator
  does (sample 1: "Mom must be helping him train").
- About 245–275 words for 70–85 s.

## 2. Pacing

| Measure | Sample 1 | Sample 2 | Target |
|---|---|---|---|
| Length | 70.9 s | 86.4 s | 60–85 s |
| Narration speed | 208 wpm | 191 wpm | ~200 wpm |
| Shot cuts | 42 | 50 | one cut every **1.5–2.0 s** |
| Silent gag beat | 3 s (60.5–63.5) | 0.5 s gaps | one 1–3 s visual-only beat near the climax |

Shots are hard cuts, with an occasional quick whip-pan or flash for emphasis.

## 3. Visual look

- **Characters**: blocky avatars with a large cube head, a flat 2D face (big
  glossy eyes with highlights, thick brows, blush and freckles), rectangular
  torso and limbs. Each character has one "loud" signature trait: a big curly
  hairdo, a huge beard, a tiny mustache, a name tag, a gold body, sweatbands.
  Patterned clothes (stripes, argyle, plaid, logo badges).
- **Expressions** drive the comedy: squint-smile, suspicious glare, wide-eyed shock.
- **Worlds**: bright suburban town. Pastel houses with porches, palm or round
  trees, roads, mountains, hot-air balloons, water tower, mall, gym, basketball
  court, a party with string lights. Golden-hour warm light (sample 1) or
  saturated day and purple night (sample 2).
- **Rendering**: soft shadows, mild depth of field, slightly glossy materials.
  Brighter and more saturated than our current hazy look.
- **Camera**: mostly close-ups and medium shots at eye level. Slow push-ins,
  low angles for "big" characters, a top-down establishing shot of the town,
  over-the-shoulder shots, peeking through bushes, and an extreme close-up for
  the final reaction.
- **On-screen effects**: floating "+$1" coins, sparkles, confetti, speed
  lines, simple emoji-like props.

## 4. Captions

- **One word at a time**, synced to the voice, centred horizontally, just below
  the middle of the frame (about 58–62% down).
- Bold rounded sans (our `Fredoka-Bold.ttf` fits). Fill **lime yellow
  (~#E4FF3A)** with a thick black outline and a soft shadow. No box.
- Word height ≈ 5–6% of frame height. Character names can be ALL CAPS and larger.
- Small pop-in (scale 90% → 100% over about 80 ms).

## 5. Audio

- **Narrator**: young male voice, fast, deadpan, conversational, natural
  pauses before the punchlines. Side characters get one-line voices.
- **Music bed**: a constant light, bouncy loop. It's loud: only about
  5–7 dB under the voice (pauses measure about −23 dB, speech about −18 dB).
- **SFX**: whoosh on cuts, coin "ding" for money, record scratch or silence
  for the twist, crowd cheer, door and doorbell.
- **Catchphrase**: a short repeated chant, used as the sting (beat 2) and the
  final callback (beat 7).

## 6. Gap vs. our engine today (v0.1)

| Area | Today | Needed |
|---|---|---|
| Characters | Blocky body, small dot face | Bigger head, expressive 2D face textures, signature hair, beards and patterns |
| Worlds | Medieval village or castle, hazy pale sky | Modern suburb, mall, gym, court, party, night variant; saturated light |
| Shot length | Several seconds per scene | One shot per sentence (~1.7 s) |
| Captions | One word, white | Lime word with black outline, below centre |
| Story generator | Generic templates | The seven-beat "In this town" formula with a library of rules and twists |
| Voice | eSpeak (robotic) | Natural voice (ElevenLabs, if credits allow; otherwise Piper) |
| Music | Procedural, ducked low | Bouncy loop, mixed louder |
