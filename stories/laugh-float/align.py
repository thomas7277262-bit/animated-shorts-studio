# Aligns the script (one line per shot) to word timestamps from Whisper.
# usage: python3 align.py script.txt words.json narration.json
import sys, json, re, difflib
script, wordsf, out = sys.argv[1:4]
NUM = {'1': 'one', '2': 'two', '10': 'ten', '11': 'eleven', '0': 'zero', '100': 'hundred', '2019': '2019'}
def norm(w):
    w = re.sub(r"[^a-z0-9']", '', w.lower())
    return NUM.get(w, w)
lines = [l.strip() for l in open(script) if l.strip()]
toks = []  # (line index, display word, normalized)
for li, l in enumerate(lines):
    for w in l.split():
        parts = w.split('-') if '-' in w and not w.endswith('-') else [w]
        for pi, p in enumerate(parts):
            toks.append((li, w if pi == 0 else None, norm(p)))
ww = json.load(open(wordsf))
hyp = [norm(x['w']) for x in ww]
ref = [t[2] for t in toks]
times = [None] * len(toks)
sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
for op, a0, a1, b0, b1 in sm.get_opcodes():
    if op == 'equal':
        for k in range(a1 - a0): times[a0 + k] = (ww[b0 + k]['s'], ww[b0 + k]['e'])
    elif op == 'replace' or (op == 'delete' and b0 > 0):
        s0 = ww[b0]['s'] if b0 < len(ww) else ww[-1]['e']
        e0 = ww[b1 - 1]['e'] if b1 > b0 else s0
        n = a1 - a0
        for k in range(n): times[a0 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
for i, t in enumerate(times):
    if t is None: times[i] = (times[i - 1][1], times[i - 1][1] + 0.1)
res = []
for li, l in enumerate(lines):
    idx = [i for i, t in enumerate(toks) if t[0] == li]
    words = []
    for i in idx:
        if toks[i][1] is None: words[-1]['end'] = round(times[i][1], 3); continue
        words.append({'w': toks[i][1], 'start': round(times[i][0], 3), 'end': round(times[i][1], 3)})
    res.append({'text': l, 'start': words[0]['start'], 'end': words[-1]['end'], 'words': words})
json.dump({'lines': res}, open(out, 'w'), indent=1)
for r in res: print(f"{r['start']:6.2f}-{r['end']:6.2f}  {r['text']}")
