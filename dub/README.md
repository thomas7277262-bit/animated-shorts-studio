# Hindi → English dubbing pipeline

Turns a Hindi-narrated video into an English-narrated one. The original music and
sound effects are kept, and the result is professionally mixed and captioned.

| Step | Tool | Script |
|---|---|---|
| 1. Separate the narration from the music/SFX bed | `audio-separator` (UVR-MDX-NET-Inst_HQ_3) | — |
| 2. Transcribe the Hindi with timestamps | faster-whisper `large-v3` | `transcribe.py` |
| 3. Translate to English, line by line, keeping the original timing | manual/LLM → `script_en.json` | — |
| 4. Synthesize the English narration, fitted into each original time slot (auto pace up to 1.22×) | Kokoro TTS (`am_michael`, via `kokoro-onnx`) | `tts_build.py` |
| 5. Mix, edit and render | ffmpeg | `render.py` |

The mix and edit in `render.py`:
- Voice chain: high-pass, low-mid cut, presence boost, high-frequency trim, compression
- Music bed raised and side-chain ducked under the narration
- Loudness normalized to −14 LUFS / −1.5 dBTP (the YouTube standard)
- Light colour grade (contrast, saturation), sharpening and vignette
- Fade in and fade out
- Burned-in English captions (Inter SemiBold, sentence-aware and line-balanced), plus an `.srt` file

```bash
audio-separator audio44.wav -m UVR-MDX-NET-Inst_HQ_3.onnx --output_dir work/sep
python transcribe.py audio16k.wav transcript_hi.json
VOICE=am_michael python tts_build.py script_en.json kokoro_models work/tts <duration_s>
python render.py work   # expects work/src/input.mp4, work/sep, work/tts
```

`doomsday-explainer/` holds the transcript, translation and captions for the
"Avengers: Doomsday / Multiverse Saga explained" video.
