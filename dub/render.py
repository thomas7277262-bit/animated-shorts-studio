"""Build ASS subtitles from subs.json and render the final dubbed, edited video.

usage: render.py work_dir
expects work_dir/src/input.mp4, work_dir/sep/*Instrumental*.flac, work_dir/tts/voice.wav, work_dir/tts/subs.json
"""
import json, sys, glob, subprocess, textwrap, os

w = sys.argv[1]
subs = json.load(open(f"{w}/tts/subs.json"))
music = glob.glob(f"{w}/sep/*Instrumental*.flac")[0]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{w}/src/input.mp4"]).decode())

def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def balance(c):
    if len(c) <= 46: return c
    mid = len(c) // 2
    sp = [i for i, ch in enumerate(c) if ch == ' ']
    i = min(sp, key=lambda k: abs(k - mid))
    return c[:i] + '\\N' + c[i + 1:]

# split long lines into readable caption chunks (<= ~42 chars/line, 2 lines), timed by char share
events = []
for s in subs:
    import re
    sents = re.split(r'(?<=[.?!:])\s+', s["text"])
    pieces = []
    for se in sents:  # split very long sentences at commas / words
        while len(se) > 84:
            cut = se.rfind(", ", 0, 84)
            cut = cut + 1 if cut > 30 else se.rfind(" ", 0, 84)
            pieces.append(se[:cut].strip()); se = se[cut:].strip()
        pieces.append(se)
    chunks, cur = [], ""
    for pc in pieces:
        if cur and len(cur) + len(pc) + 1 > 84:
            chunks.append(cur); cur = pc
        else:
            cur = (cur + " " + pc).strip()
    if cur: chunks.append(cur)
    total_chars = sum(len(c) for c in chunks)
    t = s["start"]; span = s["end"] - s["start"]
    for c in chunks:
        d = span * len(c) / total_chars
        events.append((t, t + d, balance(c)))
        t += d

ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter SemiBold,30,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,0.3,0,1,2.2,1.2,2,80,80,62,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
for a, b, txt in events:
    ass += f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{{\\fad(120,120)}}{txt}\n"
open(f"{w}/tts/subs.ass", "w").write(ass)

# SRT too, for uploading as a separate caption track
def srt_ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = int(t % 60); ms = int(round((t - int(t)) * 1000))
    if ms == 1000: s += 1; ms = 0
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
with open(f"{w}/tts/subs_en.srt", "w") as f:
    for i, (a, b, txt) in enumerate(events, 1):
        f.write(f"{i}\n{srt_ts(a)} --> {srt_ts(b)}\n{txt.replace(chr(92)+'N', chr(10))}\n\n")

fo = dur - 1.2
afilter = (
    # narration: clean-up EQ, gentle compression, de-ess-ish high shelf trim
    "[2:a]aresample=48000,highpass=f=70,equalizer=f=250:t=q:w=1.2:g=-2,"
    "equalizer=f=3200:t=q:w=1.5:g=2.5,equalizer=f=8500:t=q:w=2:g=-1.5,"
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=4,"
    "aformat=channel_layouts=stereo,asplit=2[vo][sc];"
    # music bed: lift it a bit, then duck under the voice
    "[1:a]aresample=48000,volume=6dB[mus];"
    "[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450:makeup=1[duck];"
    "[vo][duck]amix=inputs=2:weights='1 0.9':normalize=0,"
    f"afade=t=in:d=0.4,afade=t=out:st={fo:.2f}:d=1.2,"
    "loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
)
vfilter = (
    "[0:v]eq=contrast=1.05:saturation=1.10:gamma=0.98,"
    "unsharp=5:5:0.45:5:5:0.0,vignette=angle=PI/5:mode=forward,"
    f"fade=t=in:d=0.5,fade=t=out:st={fo:.2f}:d=1.2,"
    f"ass={w}/tts/subs.ass,format=yuv420p[vout]"
)
out = f"{w}/final_english_dub.mp4"
cmd = ["ffmpeg", "-v", "error", "-stats", "-y", "-i", f"{w}/src/input.mp4", "-i", music, "-i", f"{w}/tts/voice.wav",
       "-filter_complex", afilter + ";" + vfilter, "-map", "[vout]", "-map", "[aout]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-color_range", "tv",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-t", f"{dur:.3f}", out]
subprocess.run(cmd, check=True)
print("wrote", out)
