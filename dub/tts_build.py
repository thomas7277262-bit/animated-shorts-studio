"""Generate timed English narration with Kokoro and lay it on a timeline.

usage: tts_build.py script_en.json kmodels_dir out_dir total_seconds
script_en.json: [{"start": s, "end": e, "text": "..."}]  (start/end from the Hindi timing)
Writes out_dir/voice.wav (full-length, 24 kHz mono) and out_dir/subs.json (actual timings).
"""
import json, sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

script = json.load(open(sys.argv[1]))
kdir, out, total = sys.argv[2], sys.argv[3], float(sys.argv[4])
VOICE = os.environ.get("VOICE", "am_michael")
BASE_SPEED = float(os.environ.get("SPEED", "1.0"))
os.makedirs(out, exist_ok=True)
k = Kokoro(f"{kdir}/kokoro-v1.0.onnx", f"{kdir}/voices-v1.0.bin")
SR = 24000

def synth(text, speed):
    a, sr = k.create(text, voice=VOICE, speed=speed, lang="en-us")
    assert sr == SR
    # trim leading/trailing near-silence
    idx = np.where(np.abs(a) > 0.01)[0]
    if len(idx):
        a = a[max(0, idx[0] - 240): idx[-1] + 2400]
    return a.astype(np.float32)

timeline = np.zeros(int((total + 5) * SR), dtype=np.float32)
cursor = 0.0
subs = []
for i, seg in enumerate(script):
    nxt = script[i + 1]["start"] if i + 1 < len(script) else total
    start = max(seg["start"], cursor)
    avail = max(0.6, nxt - start - 0.08)
    speed = BASE_SPEED
    a = synth(seg["text"], speed)
    dur = len(a) / SR
    # speed up (max 1.22x) if it would run into the next line
    if dur > avail:
        speed = min(1.22, BASE_SPEED * dur / avail * 1.02)
        a = synth(seg["text"], speed)
        dur = len(a) / SR
    s = int(start * SR)
    timeline[s:s + len(a)] += a[: len(timeline) - s]
    cursor = start + dur + 0.05
    subs.append({"start": round(start, 3), "end": round(start + dur, 3), "text": seg["text"], "speed": round(speed, 3)})
    print(f"{i:3d} {start:7.2f} dur={dur:5.2f} avail={avail:5.2f} speed={speed:.2f} {'OVER' if dur > avail + 0.3 else ''}", flush=True)

timeline = timeline[: int(total * SR)]
sf.write(f"{out}/voice.wav", timeline, SR)
json.dump(subs, open(f"{out}/subs.json", "w"), indent=1)
