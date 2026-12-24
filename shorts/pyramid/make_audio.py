"""Generate procedural non-voice foley SFX + gentle desert music bed and build cues.json synced to v2 1852-frame audio."""
import json
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
BASE = os.path.dirname(os.path.abspath(__file__))
SFX_DIR = os.path.join(BASE, "sfx")
os.makedirs(SFX_DIR, exist_ok=True)


def save_wav(name, x):
    x = np.asarray(x, dtype=np.float32)
    m = np.max(np.abs(x)) or 1.0
    x = x / max(m, 1.0) * 0.85
    p = os.path.join(SFX_DIR, name)
    wavfile.write(p, SR, (x * 32767).astype(np.int16))
    return f"sfx/{name}"


def bp(x, lo, hi):
    sos = signal.butter(2, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, hi):
    sos = signal.butter(2, hi, btype="lowpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


rng = np.random.default_rng(42)

t = np.linspace(0, 0.14, int(SR * 0.14), False)
save_wav("step.wav", np.sin(2 * np.pi * 115 * np.exp(-t * 18) * t) * np.exp(-t * 28) * 0.8 + lp(rng.standard_normal(len(t)), 1400) * np.exp(-t * 22) * 0.45)

t = np.linspace(0, 0.45, int(SR * 0.45), False)
save_wav("whoosh.wav", bp(rng.standard_normal(len(t)), 240, 1800) * np.sin(np.pi * t / 0.45) ** 1.4)

t = np.linspace(0, 0.08, int(SR * 0.08), False)
save_wav("tick.wav", np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 65) + bp(rng.standard_normal(len(t)), 1500, 4500) * np.exp(-t * 70) * 0.6)

t = np.linspace(0, 0.09, int(SR * 0.09), False)
save_wav("snap.wav", np.sin(2 * np.pi * 2400 * np.exp(-t * 40) * t) * np.exp(-t * 55) + bp(rng.standard_normal(len(t)), 1800, 6000) * np.exp(-t * 75))

t = np.linspace(0, 0.3, int(SR * 0.3), False)
save_wav("thud.wav", np.sin(2 * np.pi * 88 * np.exp(-t * 12) * t) * np.exp(-t * 14) + lp(rng.standard_normal(len(t)), 420) * np.exp(-t * 18) * 0.4)

t = np.linspace(0, 0.55, int(SR * 0.55), False)
save_wav("paper.wav", bp(rng.standard_normal(len(t)), 900, 4800) * (0.4 + 0.6 * np.sin(np.pi * t / 0.55)) * np.exp(-t * 2.2))

t = np.linspace(0, 0.12, int(SR * 0.12), False)
save_wav("pop.wav", np.sin(2 * np.pi * (420 + 420 * t / 0.12) * t) * np.exp(-t * 30))

t = np.linspace(0, 0.45, int(SR * 0.45), False)
save_wav("chime.wav", (np.sin(2 * np.pi * 1046.5 * t) + 0.6 * np.sin(2 * np.pi * 1568 * t)) * np.exp(-t * 6.5))

t = np.linspace(0, 0.9, int(SR * 0.9), False)
save_wav("boom.wav", np.sin(2 * np.pi * 62 * np.exp(-t * 3.5) * t) * np.exp(-t * 4.2) + lp(rng.standard_normal(len(t)), 240) * np.exp(-t * 5.0) * 0.5)

t = np.linspace(0, 0.16, int(SR * 0.16), False)
save_wav("pat.wav", np.sin(2 * np.pi * 130 * np.exp(-t * 20) * t) * np.exp(-t * 24) * 0.7 + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 28) * 0.35)

dur = 16.0
tm = np.linspace(0, dur, int(SR * dur), False)
pad = 0.12 * np.sin(2 * np.pi * 73.42 * tm) + 0.08 * np.sin(2 * np.pi * 110.0 * tm)
notes = [293.66, 311.13, 369.99, 440.0, 369.99, 311.13, 293.66, 220.0]
pluck = np.zeros_like(tm)
for beat in range(32):
    t0 = beat * 0.5
    i0 = int(t0 * SR)
    f0 = notes[beat % len(notes)]
    nt = np.linspace(0, 0.48, int(SR * 0.48), False)
    w = (np.sin(2 * np.pi * f0 * nt) + 0.25 * np.sin(2 * np.pi * f0 * 2 * nt)) * np.exp(-nt * 6.5) * 0.16
    end = min(len(tm), i0 + len(w))
    pluck[i0:end] += w[: end - i0]
save_wav("music_bed.wav", lp(pad + pluck, 1800))

cues = [
    {"f": 0, "file": "sfx/step.wav", "db": -12},
    {"f": 10, "file": "sfx/step.wav", "db": -16},
    {"f": 21, "file": "sfx/step.wav", "db": -16},
    {"f": 26, "file": "sfx/whoosh.wav", "db": -13, "max": 0.22},
    {"f": 60, "file": "sfx/whoosh.wav", "db": -12, "max": 0.28},
    {"f": 112, "file": "sfx/whoosh.wav", "db": -11},
    {"f": 135, "file": "sfx/paper.wav", "db": -14, "max": 0.25},
    {"f": 169, "file": "sfx/whoosh.wav", "db": -14, "max": 0.25},
    {"f": 196, "file": "sfx/pat.wav", "db": -15},
    {"f": 257, "file": "sfx/tick.wav", "db": -11},
    {"f": 271, "file": "sfx/tick.wav", "db": -8},
    {"f": 314, "file": "sfx/whoosh.wav", "db": -12, "max": 0.25},
    {"f": 367, "file": "sfx/pat.wav", "db": -13},
    {"f": 396, "file": "sfx/thud.wav", "db": -8},
    {"f": 420, "file": "sfx/pat.wav", "db": -15},
    {"f": 458, "file": "sfx/snap.wav", "db": -8},
    {"f": 495, "file": "sfx/step.wav", "db": -16},
    {"f": 540, "file": "sfx/step.wav", "db": -16},
    {"f": 602, "file": "sfx/pat.wav", "db": -15},
    {"f": 635, "file": "sfx/step.wav", "db": -15},
    {"f": 647, "file": "sfx/step.wav", "db": -15},
    {"f": 659, "file": "sfx/step.wav", "db": -15},
    {"f": 671, "file": "sfx/step.wav", "db": -15},
    {"f": 701, "file": "sfx/step.wav", "db": -13},
    {"f": 712, "file": "sfx/step.wav", "db": -14},
    {"f": 723, "file": "sfx/step.wav", "db": -14},
    {"f": 734, "file": "sfx/step.wav", "db": -14},
    {"f": 752, "file": "sfx/whoosh.wav", "db": -8},
    {"f": 775, "file": "sfx/paper.wav", "db": -10},
    {"f": 807, "file": "sfx/paper.wav", "db": -11},
    {"f": 830, "file": "sfx/pat.wav", "db": -12},
    {"f": 865, "file": "sfx/paper.wav", "db": -11},
    {"f": 920, "file": "sfx/paper.wav", "db": -10},
    {"f": 965, "file": "sfx/paper.wav", "db": -13},
    {"f": 1018, "file": "sfx/whoosh.wav", "db": -11},
    {"f": 1097, "file": "sfx/thud.wav", "db": -11, "max": 0.16},
    {"f": 1129, "file": "sfx/tick.wav", "db": -13},
    {"f": 1150, "file": "sfx/pat.wav", "db": -16},
]
for i in range(12):
    cues.append({"f": 1170 + i * 20, "file": "sfx/pop.wav", "db": -12, "rate": 0.9 + 0.03 * i})
for i in range(10):
    cues.append({"f": 1409 + i * 10, "file": "sfx/pop.wav", "db": -11, "rate": 1.15 + 0.04 * i})

cues.extend([
    {"f": 1514, "file": "sfx/chime.wav", "db": -8},
    {"f": 1549, "file": "sfx/whoosh.wav", "db": -10},
    {"f": 1589, "file": "sfx/boom.wav", "db": -7.5},
    {"f": 1604, "file": "sfx/thud.wav", "db": -9},
    {"f": 1661, "file": "sfx/whoosh.wav", "db": -11},
    {"f": 1680, "file": "sfx/whoosh.wav", "db": -12, "max": 0.2},
    {"f": 1710, "file": "sfx/pat.wav", "db": -12},
    {"f": 1723, "file": "sfx/thud.wav", "db": -12},
    {"f": 1769, "file": "sfx/pat.wav", "db": -9},
    {"f": 1830, "file": "sfx/step.wav", "db": -15},
    {"f": 1842, "file": "sfx/step.wav", "db": -15},
])

cues_path = os.path.join(BASE, "cues.json")
with open(cues_path, "w", encoding="utf-8") as fh:
    json.dump(cues, fh, indent=2)
print(f"wrote {len(cues)} cues -> {cues_path}")
