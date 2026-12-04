# Batch text-to-speech with Piper (free neural voices). Loads the voice once.
#   python3 piper_batch.py job.json   where job = {model, length_scale, items:[{text, out}]}
import json, sys, wave, warnings
warnings.filterwarnings("ignore")
try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:
    from piper import PiperVoice, SynthesisConfig

job = json.load(open(sys.argv[1]))
voice = PiperVoice.load(job["model"])
cfg = SynthesisConfig(length_scale=job.get("length_scale", 1.0), noise_scale=0.6, noise_w_scale=0.75)
for it in job["items"]:
    with wave.open(it["out"], "wb") as w:
        voice.synthesize_wav(it["text"], w, syn_config=cfg)
