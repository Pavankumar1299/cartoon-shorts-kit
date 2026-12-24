"""Generate industrial non-voice foley SFX + tense pulse music bed and cues.json synced to tanker 1817-frame audio."""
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


rng = np.random.default_rng(77)

# 1) Metallic wrench clank + short steel ring
t = np.linspace(0, 0.24, int(SR * 0.24), False)
save_wav(
    "wrench_clank.wav",
    (np.sin(2 * np.pi * 880 * t) + 0.65 * np.sin(2 * np.pi * 1420 * t)) * np.exp(-t * 24) * 0.7
    + bp(rng.standard_normal(len(t)), 1200, 4800) * np.exp(-t * 48) * 0.6,
)

# 2) Pressurized steam hiss burst
t = np.linspace(0, 0.75, int(SR * 0.75), False)
save_wav(
    "steam_hiss.wav",
    bp(rng.standard_normal(len(t)), 1800, 6800) * np.sin(np.pi * t / 0.75) ** 0.7 * 0.75
    + lp(rng.standard_normal(len(t)), 420) * np.exp(-t * 2.5) * 0.25,
)

# 3) Heavy torque bolt / rivet groan
t = np.linspace(0, 0.42, int(SR * 0.42), False)
f_sw = 180 + 95 * np.sin(2 * np.pi * 6 * t)
save_wav(
    "torque_creak.wav",
    bp(np.sin(2 * np.pi * np.cumsum(f_sw) / SR) + 0.4 * rng.standard_normal(len(t)), 240, 1400)
    * np.sin(np.pi * t / 0.42)
    * 0.8,
)

# 4) Crisp work-boot step on steel/concrete
t = np.linspace(0, 0.14, int(SR * 0.14), False)
save_wav(
    "boot_step.wav",
    np.sin(2 * np.pi * 110 * np.exp(-t * 18) * t) * np.exp(-t * 28) * 0.85
    + lp(rng.standard_normal(len(t)), 1300) * np.exp(-t * 24) * 0.45,
)

# 5) Mechanical clock / watch tick
t = np.linspace(0, 0.08, int(SR * 0.08), False)
save_wav(
    "clock_tick.wav",
    np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 72)
    + bp(rng.standard_normal(len(t)), 1800, 5200) * np.exp(-t * 80) * 0.6,
)

# 6) Clean X-ray slice / transition whoosh
t = np.linspace(0, 0.42, int(SR * 0.42), False)
save_wav(
    "xray_whoosh.wav",
    bp(rng.standard_normal(len(t)), 220, 2100) * np.sin(np.pi * t / 0.42) ** 1.35,
)

# 7) Metal plate tap / switch click
t = np.linspace(0, 0.09, int(SR * 0.09), False)
save_wav(
    "switch_snap.wav",
    np.sin(2 * np.pi * 2600 * np.exp(-t * 45) * t) * np.exp(-t * 60)
    + bp(rng.standard_normal(len(t)), 2000, 6200) * np.exp(-t * 75),
)

# 8) Boot kick into hollow steel tank ladder (thud + hollow tank boom)
t = np.linspace(0, 0.55, int(SR * 0.55), False)
save_wav(
    "ladder_kick.wav",
    np.sin(2 * np.pi * 78 * np.exp(-t * 8) * t) * np.exp(-t * 9) * 0.9
    + (np.sin(2 * np.pi * 245 * t) + 0.5 * np.sin(2 * np.pi * 388 * t)) * np.exp(-t * 7) * 0.5
    + lp(rng.standard_normal(len(t)), 650) * np.exp(-t * 22) * 0.4,
)

# 9) Heavy office door slam + glass rattle
t = np.linspace(0, 0.36, int(SR * 0.36), False)
save_wav(
    "door_slam.wav",
    np.sin(2 * np.pi * 70 * np.exp(-t * 14) * t) * np.exp(-t * 16) * 0.9
    + bp(rng.standard_normal(len(t)), 900, 3800) * np.exp(-t * 24) * 0.55,
)

# 10) Rain patter burst
t = np.linspace(0, 2.2, int(SR * 2.2), False)
save_wav(
    "rain_wash.wav",
    bp(rng.standard_normal(len(t)), 800, 5200) * (0.5 + 0.5 * np.sin(np.pi * t / 2.2)) * 0.55
    + lp(rng.standard_normal(len(t)), 350) * 0.25,
)

# 11) Water droplet condensation ping
t = np.linspace(0, 0.14, int(SR * 0.14), False)
save_wav(
    "drop_plink.wav",
    np.sin(2 * np.pi * (680 + 520 * t / 0.14) * t) * np.exp(-t * 26),
)

# 12) Balloon pop
t = np.linspace(0, 0.12, int(SR * 0.12), False)
save_wav(
    "balloon_pop.wav",
    bp(rng.standard_normal(len(t)), 280, 3200) * np.exp(-t * 44) * 0.95
    + np.sin(2 * np.pi * 180 * np.exp(-t * 30) * t) * np.exp(-t * 32) * 0.65,
)

# 13) Deep vacuum / atmospheric press strain rumble
t = np.linspace(0, 1.1, int(SR * 1.1), False)
save_wav(
    "vacuum_strain.wav",
    (np.sin(2 * np.pi * 52 * t) + 0.6 * np.sin(2 * np.pi * 78 * t)) * np.sin(np.pi * t / 1.1) * 0.7
    + bp(rng.standard_normal(len(t)), 90, 420) * np.sin(np.pi * t / 1.1) * 0.5,
)

# 14) Floodlight electric flash buzz
t = np.linspace(0, 0.35, int(SR * 0.35), False)
save_wav(
    "flood_buzz.wav",
    bp(np.sin(2 * np.pi * 120 * t) + 0.5 * np.sin(2 * np.pi * 240 * t) + 0.3 * rng.standard_normal(len(t)), 110, 1800)
    * np.exp(-t * 6.0),
)

# 15) MASSIVE Steel Tank Implosion Crumple Boom
t = np.linspace(0, 1.35, int(SR * 1.35), False)
crunch_env = np.exp(-t * 3.8) * (1.0 + 0.4 * np.sin(2 * np.pi * 19 * t))
save_wav(
    "implosion_boom.wav",
    np.sin(2 * np.pi * 54 * np.exp(-t * 2.8) * t) * np.exp(-t * 3.0) * 0.95
    + bp(rng.standard_normal(len(t)), 160, 2600) * crunch_env * 0.78
    + lp(rng.standard_normal(len(t)), 220) * np.exp(-t * 4.2) * 0.65,
)

# 16) Ceramic Mug Shatter on Gravel
t = np.linspace(0, 0.45, int(SR * 0.45), False)
ping = (np.sin(2 * np.pi * 3100 * t) + 0.7 * np.sin(2 * np.pi * 4350 * t)) * np.exp(-t * 26)
save_wav(
    "mug_shatter.wav",
    ping * 0.55 + bp(rng.standard_normal(len(t)), 2400, 7500) * np.exp(-t * 16) * 0.85,
)

# 17) Tense subtle industrial bass + muted tick music bed (loops cleanly)
dur = 16.0
tm = np.linspace(0, dur, int(SR * dur), False)
pad = 0.11 * np.sin(2 * np.pi * 65.41 * tm) + 0.07 * np.sin(2 * np.pi * 98.0 * tm)
notes = [130.81, 130.81, 155.56, 146.83, 130.81, 174.61, 155.56, 116.54]
pluck = np.zeros_like(tm)
for beat in range(32):
    t0 = beat * 0.5
    i0 = int(t0 * SR)
    f0 = notes[beat % len(notes)]
    nt = np.linspace(0, 0.42, int(SR * 0.42), False)
    w = (np.sin(2 * np.pi * f0 * nt) + 0.25 * np.sin(2 * np.pi * f0 * 2 * nt)) * np.exp(-nt * 7.5) * 0.16
    end = min(len(tm), i0 + len(w))
    pluck[i0:end] += w[: end - i0]
save_wav("music_bed.wav", lp(pad + pluck, 1200))

# Build word-locked cues matching BEATS in layout.ts (no gap > 4.0 s!)
cues = [
    {"f": 0, "file": "sfx/steam_hiss.wav", "db": -11, "max": 0.6},
    {"f": 5, "file": "sfx/wrench_clank.wav", "db": -7},
    {"f": 32, "file": "sfx/xray_whoosh.wav", "db": -12, "max": 0.25},
    {"f": 79, "file": "sfx/torque_creak.wav", "db": -8},
    {"f": 122, "file": "sfx/boot_step.wav", "db": -16},
    {"f": 134, "file": "sfx/boot_step.wav", "db": -16},
    {"f": 152, "file": "sfx/clock_tick.wav", "db": -9},
    {"f": 162, "file": "sfx/clock_tick.wav", "db": -11},
    {"f": 194, "file": "sfx/xray_whoosh.wav", "db": -9},
    {"f": 254, "file": "sfx/steam_hiss.wav", "db": -10, "max": 0.6},
    {"f": 285, "file": "sfx/torque_creak.wav", "db": -8},
    {"f": 326, "file": "sfx/boot_step.wav", "db": -15},
    {"f": 377, "file": "sfx/xray_whoosh.wav", "db": -12, "max": 0.24},
    {"f": 419, "file": "sfx/switch_snap.wav", "db": -9},
    {"f": 481, "file": "sfx/boot_step.wav", "db": -15},
    {"f": 498, "file": "sfx/ladder_kick.wav", "db": -6},
    {"f": 560, "file": "sfx/door_slam.wav", "db": -7},
    {"f": 584, "file": "sfx/boot_step.wav", "db": -16},
    {"f": 614, "file": "sfx/wrench_clank.wav", "db": -8},
    {"f": 641, "file": "sfx/switch_snap.wav", "db": -9},
    {"f": 659, "file": "sfx/switch_snap.wav", "db": -8},
    {"f": 684, "file": "sfx/rain_wash.wav", "db": -14},
    {"f": 754, "file": "sfx/clock_tick.wav", "db": -7},
    {"f": 766, "file": "sfx/clock_tick.wav", "db": -7},
    {"f": 778, "file": "sfx/clock_tick.wav", "db": -7},
    {"f": 793, "file": "sfx/rain_wash.wav", "db": -16},
    {"f": 860, "file": "sfx/xray_whoosh.wav", "db": -13},
    {"f": 924, "file": "sfx/rain_wash.wav", "db": -15},
    {"f": 972, "file": "sfx/door_slam.wav", "db": -9, "max": 0.25},
    {"f": 1028, "file": "sfx/steam_hiss.wav", "db": -10, "max": 0.65},
    {"f": 1086, "file": "sfx/xray_whoosh.wav", "db": -11},
    {"f": 1112, "file": "sfx/drop_plink.wav", "db": -10, "rate": 0.9},
    {"f": 1138, "file": "sfx/drop_plink.wav", "db": -9, "rate": 1.1},
    {"f": 1148, "file": "sfx/drop_plink.wav", "db": -10, "rate": 1.25},
    {"f": 1187, "file": "sfx/xray_whoosh.wav", "db": -12, "max": 0.25},
    {"f": 1208, "file": "sfx/balloon_pop.wav", "db": -6},
    {"f": 1241, "file": "sfx/drop_plink.wav", "db": -7},
    {"f": 1304, "file": "sfx/vacuum_strain.wav", "db": -10},
    {"f": 1358, "file": "sfx/vacuum_strain.wav", "db": -8},
    {"f": 1423, "file": "sfx/torque_creak.wav", "db": -8},
    {"f": 1474, "file": "sfx/switch_snap.wav", "db": -6},
    {"f": 1514, "file": "sfx/flood_buzz.wav", "db": -8},
    {"f": 1563, "file": "sfx/implosion_boom.wav", "db": -5},
    {"f": 1616, "file": "sfx/steam_hiss.wav", "db": -13, "max": 0.5},
    {"f": 1676, "file": "sfx/mug_shatter.wav", "db": -6},
    {"f": 1750, "file": "sfx/xray_whoosh.wav", "db": -12, "max": 0.25},
    {"f": 1769, "file": "sfx/wrench_clank.wav", "db": -8},
]

cues_path = os.path.join(BASE, "cues.json")
with open(cues_path, "w", encoding="utf-8") as fh:
    json.dump(cues, fh, indent=2)
print(f"Wrote {len(cues)} cues -> {cues_path}")
