# In This Town, Laughing Makes You Float

An original 83-second short in the "In this town…" blocky story format
(see `docs/STYLE-IN-THIS-TOWN.md`).

| File | What it is |
|---|---|
| `script.txt` | Narration, one line per shot (31 lines) |
| `takeA.mp3` | Original ElevenLabs voice take (voice "Toby – Young & Friendly, Storytelling", model eleven_v4) |
| `narration.mp3` | Take A sped up 1.08x without changing pitch (`ffmpeg -i takeA.mp3 -af atempo=1.08 ...`) |
| `narration.json` | Every script word with its time in `narration.mp3` (made by `align.py` from Whisper word timestamps) |
| `storyboard.mjs` | Scenes, cast, camera shots, actions, effects; beat *i* is narration line *i* |

Render:

```bash
npm install
node render/cli.js --storyboard stories/laugh-float/storyboard.mjs \
  --narration stories/laugh-float/narration.json --res 1080p --out output/laugh-float.mp4
```

Re-align after changing the voice track (needs `pip install faster-whisper`):

```bash
ffmpeg -i narration.mp3 -ac 1 -ar 16000 /tmp/n16.wav
# transcribe with word timestamps -> words.json  [{w, s, e}, ...]
python3 align.py script.txt words.json narration.json
```
