"""Generate fresh 20s narration matching pink_cell exact sentence slots using Gemini TTS + faster-whisper alignment."""
import base64
import json
import os
import pathlib
import subprocess
import time
import urllib.request
import urllib.error
import numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel

API_KEY = "AQ.Ab8RN6KzlvedFPJwlNbVg9XJw3P0nDDy-d7DELTf1G8A_dWHxw"
MODEL = "gemini-3.1-flash-tts-preview"
OUT_DIR = pathlib.Path(__file__).resolve().parent
RAW_DIR = OUT_DIR / "tts_raw"
RAW_DIR.mkdir(exist_ok=True)
SR = 48000

# Sentence slots matched directly to reference timestamps [start_s, end_s, voice_name, text]
SLOTS = [
    (0.00, 3.28, "Achird", "They painted the jail cell pink, and not just any pink."),
    (3.38, 7.12, "Achird", "A scientist mixes exactly one pint of red into a gallon of white,"),
    (7.22, 11.00, "Achird", "and makes the guards repaint the whole thing because the first coat was the wrong shade."),
    (11.22, 12.50, "Achird", "The guards are thrilled."),
    (12.88, 14.24, "Charon", "Barbie's gonna love it in here."),
    (14.42, 16.45, "Achird", "Then, he gives them one strange rule."),
    (16.58, 20.15, "Achird", "Every prisoner who goes in comes out after exactly fifteen minutes."),
]

def tts_line(idx: int, voice: str, text: str) -> pathlib.Path:
    raw_pcm = RAW_DIR / f"s{idx}_{voice}.pcm"
    wav_48 = RAW_DIR / f"s{idx}_{voice}.wav"
    if not wav_48.exists():
        prompt = f"Speak briskly, expressively, like a sharp YouTube Shorts narrator with crisp articulation:\n{text}"
        if voice == "Charon":
            prompt = f"Speak deadpan and sarcastically like a tired prison guard:\n{text}"
        body = {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
            },
        }
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}",
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        for attempt in range(5):
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    res = json.loads(resp.read().decode("utf-8"))
                break
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt < 4:
                    time.sleep(10 * (attempt + 1))
                else:
                    raise
        time.sleep(3)
        b64 = res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
        raw_pcm.write_bytes(base64.b64decode(b64))
        # Gemini PCM is 24kHz mono 16-bit LE -> trim silence & convert to 48kHz mono WAV
        subprocess.run(
            [
                "ffmpeg", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", str(raw_pcm),
                "-af", "silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.12:stop_threshold=-40dB,highpass=f=110,treble=g=2:f=3500,aresample=48000",
                str(wav_48),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
    return wav_48

total_samples = int(20.17 * SR)
canvas = np.zeros(total_samples, dtype=np.float32)

for idx, (t0, t1, voice, text) in enumerate(SLOTS):
    wpath = tts_line(idx, voice, text)
    sr_in, data = wavfile.read(wpath)
    arr = data.astype(np.float32) / 32768.0
    # Trim trailing digital silence strictly below -42 dB
    nz = np.where(np.abs(arr) > 0.008)[0]
    if len(nz):
        arr = arr[nz[0]:nz[-1] + 1]
    dur = len(arr) / SR
    max_slot = (t1 - t0) - 0.03
    if dur > max_slot:
        trimmed = RAW_DIR / f"s{idx}_trim.wav"
        wavfile.write(trimmed, SR, (np.clip(arr, -0.95, 0.95) * 32767).astype(np.int16))
        tempo = min(1.85, dur / max_slot)
        stretched = RAW_DIR / f"s{idx}_fit.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(trimmed), "-af", f"atempo={tempo:.4f}", str(stretched)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        _, sdata = wavfile.read(stretched)
        arr = sdata.astype(np.float32) / 32768.0
        nz = np.where(np.abs(arr) > 0.008)[0]
        if len(nz):
            arr = arr[nz[0]:nz[-1] + 1]
    # Normalize each clip gently to consistent RMS (~0.16)
    rms = float(np.sqrt(np.mean(arr ** 2))) or 1.0
    arr = arr * (0.14 / rms)
    arr = np.clip(arr, -0.88, 0.88)
    s0 = int(t0 * SR)
    s1 = min(total_samples, s0 + len(arr))
    canvas[s0:s1] += arr[:s1 - s0]
    print(f"Slot {idx}: [{t0:5.2f}..{s0/SR + len(arr)/SR:5.2f}s] (limit {t1:5.2f}s) voice={voice}")

out_voice = OUT_DIR / "voice_en.wav"
wavfile.write(out_voice, SR, (np.clip(canvas, -0.95, 0.95) * 32767).astype(np.int16))
(OUT_DIR / "voice_en.txt").write_text("\n".join(s[3] for s in SLOTS) + "\n", encoding="utf-8")

# Align words cleanly via faster-whisper without initial_prompt
model = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = model.transcribe(str(out_voice), word_timestamps=True)
w_tokens = []
for s in segs:
    for w in (s.words or []):
        w_tokens.append({"w": w.word.strip(), "a": round(float(w.start), 3), "b": round(float(w.end), 3)})

script_words = " ".join(s[3] for s in SLOTS).split()
print("Whisper tokens:", len(w_tokens), "Script words:", len(script_words))
(OUT_DIR / "words_en.json").write_text(json.dumps(w_tokens, indent=2), encoding="utf-8")
