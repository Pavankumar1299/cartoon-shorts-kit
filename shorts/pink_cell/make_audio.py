"""Procedural foley SFX + subtle whimsical/curious marimba-bass bed for pink_cell 20.17s (605 frames)."""
import json
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
BASE = os.path.dirname(os.path.abspath(__file__))
SFX_DIR = os.path.join(BASE, "sfx")
os.makedirs(SFX_DIR, exist_ok=True)


def save_wav(name: str, x: np.ndarray) -> str:
    x = np.asarray(x, dtype=np.float32)
    m = float(np.max(np.abs(x))) or 1.0
    x = x / max(m, 1.0) * 0.85
    p = os.path.join(SFX_DIR, name)
    wavfile.write(p, SR, (x * 32767).astype(np.int16))
    return f"sfx/{name}"


def bp(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    sos = signal.butter(2, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x: np.ndarray, hi: float) -> np.ndarray:
    sos = signal.butter(2, hi, btype="lowpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


rng = np.random.default_rng(101)

# Paint roller wet roll swipe
t = np.linspace(0, 0.35, int(SR * 0.35), False)
save_wav("roller.wav", bp(rng.standard_normal(len(t)), 600, 3200) * np.sin(np.pi * t / 0.35) ** 1.1)

# Whip pan whoosh
t = np.linspace(0, 0.28, int(SR * 0.28), False)
save_wav("whip.wav", bp(rng.standard_normal(len(t)), 250, 2200) * np.sin(np.pi * t / 0.28) ** 1.4)

# Paint pour + liquid glug
t = np.linspace(0, 0.75, int(SR * 0.75), False)
glug = np.sin(2 * np.pi * (240 + 120 * np.sin(2 * np.pi * 11 * t)) * t) * 0.45
save_wav("pour.wav", (glug + bp(rng.standard_normal(len(t)), 400, 2400) * 0.4) * np.sin(np.pi * t / 0.75) ** 0.7)

# Wooden stir splash
t = np.linspace(0, 0.55, int(SR * 0.55), False)
save_wav("stir.wav", bp(rng.standard_normal(len(t)), 350, 1900) * (0.4 + 0.6 * np.sin(2 * np.pi * 5 * t) ** 2) * np.sin(np.pi * t / 0.55))

# Paper swatch flick
t = np.linspace(0, 0.14, int(SR * 0.14), False)
save_wav("paper.wav", bp(rng.standard_normal(len(t)), 1400, 5800) * np.exp(-t * 28))

# Porcelain mug clink (cafeteria)
t = np.linspace(0, 0.24, int(SR * 0.24), False)
save_wav("mug.wav", (np.sin(2 * np.pi * 1850 * t) + 0.5 * np.sin(2 * np.pi * 2780 * t)) * np.exp(-t * 26))

# Footsteps (prisoner walking in / out)
t = np.linspace(0, 0.12, int(SR * 0.12), False)
save_wav("step.wav", np.sin(2 * np.pi * 115 * np.exp(-t * 20) * t) * np.exp(-t * 30) * 0.8 + lp(rng.standard_normal(len(t)), 1200) * np.exp(-t * 25) * 0.4)

# Crisp chrome stopwatch click + chime
t = np.linspace(0, 0.18, int(SR * 0.18), False)
save_wav("stopwatch.wav", (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 50) + np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 16) * 0.55))

# Curious plucked bass/marimba loop
dur = 10.0
tm = np.linspace(0, dur, int(SR * dur), False)
pad = 0.09 * np.sin(2 * np.pi * 98.0 * tm) + 0.06 * np.sin(2 * np.pi * 146.83 * tm)
notes = [196.0, 220.0, 246.94, 293.66, 246.94, 220.0, 196.0, 164.81]
pluck = np.zeros_like(tm)
for beat in range(25):
    t0 = beat * 0.4
    i0 = int(t0 * SR)
    f0 = notes[beat % len(notes)]
    nt = np.linspace(0, 0.36, int(SR * 0.36), False)
    w = (np.sin(2 * np.pi * f0 * nt) + 0.25 * np.sin(2 * np.pi * f0 * 2 * nt)) * np.exp(-nt * 8.0) * 0.16
    end = min(len(tm), i0 + len(w))
    pluck[i0:end] += w[:end - i0]
save_wav("music_bed.wav", lp(pad + pluck, 1500))

cues = [
    {"f": 0, "file": "sfx/roller.wav", "db": -11},
    {"f": 30, "file": "sfx/roller.wav", "db": -12},
    {"f": 64, "file": "sfx/whip.wav", "db": -8},
    {"f": 100, "file": "sfx/paper.wav", "db": -10},
    {"f": 115, "file": "sfx/whip.wav", "db": -12},
    {"f": 165, "file": "sfx/whip.wav", "db": -10},
    {"f": 188, "file": "sfx/pour.wav", "db": -8},
    {"f": 212, "file": "sfx/stir.wav", "db": -9},
    {"f": 244, "file": "sfx/whip.wav", "db": -10},
    {"f": 292, "file": "sfx/paper.wav", "db": -7},
    {"f": 337, "file": "sfx/whip.wav", "db": -11},
    {"f": 365, "file": "sfx/mug.wav", "db": -13},
    {"f": 433, "file": "sfx/whip.wav", "db": -10},
    {"f": 475, "file": "sfx/stopwatch.wav", "db": -11},
    {"f": 506, "file": "sfx/step.wav", "db": -14},
    {"f": 518, "file": "sfx/step.wav", "db": -14},
    {"f": 544, "file": "sfx/step.wav", "db": -14},
    {"f": 556, "file": "sfx/step.wav", "db": -14},
    {"f": 576, "file": "sfx/whip.wav", "db": -9},
    {"f": 584, "file": "sfx/stopwatch.wav", "db": -6},
]

cues_path = os.path.join(BASE, "cues.json")
with open(cues_path, "w", encoding="utf-8") as fh:
    json.dump(cues, fh, indent=2)
print(f"Wrote {len(cues)} cues -> {cues_path}")
