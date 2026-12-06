# Documentary films

Cinematic 3D documentaries rendered by the studio's own engine: stylized 3D
characters and sets (Three.js), narrator voice (ElevenLabs), an original
procedural score and sound design, documentary captions, title cards and a
colour grade.

Each film lives in its own folder:

| File | What it is |
|---|---|
| `script.json` | narration file, caption timings (from the voice's word timings), title cards, duration |
| `narration.mp3` | the voiceover |

The pictures are code: `src/docu/films/<film>.js` (shots, cameras, characters,
effects, timed to the narration) and `src/docu/films/<film>-audio.js` (music and
sound-effect cue sheet). Shared building blocks are in `src/docu/lib.js`
(characters, sky, particles, fire, textures) and `src/audio/cinematic.js`
(pads, choir, braams, booms, risers, whooshes).

```bash
npm run docu -- --dir docu/doom-teaser --res 720p      # → output/doom-teaser-720p.mp4
npm run docu -- --dir docu/doom-teaser --res 1080p
npm run docu:stills -- doom-teaser /tmp/stills 3.5 12 40   # preview frames
```

## Doom teaser (60 s)

`doom-teaser` – 13 shots: cosmic god-power, throne room, Romani camp, the
sorceress and Mephisto, the blizzard, the vow, the young genius, rivalry with
Reed Richards, the explosion, the Tibetan forge and the mask, the kingdom, the
powers montage, and the title.

## doom-full — The Entire History of Doctor Doom (~9:49, 1080p)

1. `segments.json` — narration sentences, chapter cards (`ch`) and the shot tags (`set:variant`) for each.
2. `raw/n0..n2.mp3` — ElevenLabs narration (Connery voice, eleven_v4), one file per chunk (`chunk*.txt`).
3. `node scripts/doom-full-align.mjs` — aligns sentences to the audio by silence detection, slows the read
   slightly (TEMPO=0.92), adds sentence and chapter pauses → `narration.wav` + `timing.json`.
4. `node scripts/doom-full-script.mjs` — captions, chapter titles, place tags and end card → `script.json`.
5. `node scripts/docu-contact.mjs doom-full <dir>` — one still per shot for review.
6. `node render/docu-cli.js --dir docu/doom-full --res 1080p --workers 4` — final render.

Sets live in `src/docu/films/doom-full/` (sets-a.js, sets-b.js); the score/SFX cue sheet is
`src/docu/films/doom-full-audio.js` and follows the same shot list (`timeline.js`).
