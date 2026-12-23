# python3 mix.py voice.mp3 music.wav sfx.wav -> audio/mix.wav ; music = 50 % of voice gated RMS (-6 dB), SFX <= 50 %, SFX peaks <= 0.7 x voice peak
import sys, subprocess, numpy as np, wave
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def grms(x):
    b = int(0.4 * SR); n = len(x) // b; r = np.sqrt((x[: n * b].reshape(n, b) ** 2).mean(1) + 1e-20)
    keep = r > r.max() * 10 ** (-30 / 20); return np.sqrt((r[keep] ** 2).mean())
db = lambda v: 20 * np.log10(v + 1e-20)
v, m, s = load(sys.argv[1]), load(sys.argv[2]), load(sys.argv[3])
N = len(v); m = np.pad(m, (0, max(0, N - len(m))))[:N]; s = np.pad(s, (0, max(0, N - len(s))))[:N]
rv = grms(v); m *= 0.5 * rv / grms(m); s *= 0.5 * rv / grms(s)
cap = 0.7 * np.abs(v).max()
if np.abs(s).max() > cap: s *= cap / np.abs(s).max()
print(f'voice gated RMS {db(rv):.1f} dBFS | music {db(grms(m)) - db(rv):+.1f} dB vs voice | sfx {db(grms(s)) - db(rv):+.1f} dB vs voice | sfx peak {db(np.abs(s).max()) - db(np.abs(v).max()):+.1f} dB vs voice peak')
mix = v + m + s
with wave.open('audio/mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix / max(1, np.abs(mix).max()), -1, 1) * 32767).astype(np.int16).tobytes())
print('peak', db(np.abs(mix).max()), 'len', N / SR)
