# python3 timing.py voice.mp3 script.txt  ->  work/words.json, work/phrases.json
# Word timestamps from whisper (whisper.cpp `whisper-cli` or faster-whisper), re-labelled with the SCRIPT's words
# (TTS emotion tags removed), then snapped to real pauses found by ffmpeg silencedetect.
# Without any ASR it falls back to spreading the script's syllables over the detected speech.
import sys, os, re, json, glob, shutil, subprocess, unicodedata, difflib

voice, script = sys.argv[1], sys.argv[2]
os.makedirs('work', exist_ok=True)
FPS = 30

def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
D = dur(voice)

# ---------- script words (tags and stage marks removed) ----------
raw = open(script, encoding='utf-8').read()
clean = re.sub(r'`?\[[^\]]*\]`?', ' ', raw)          # [serio], `[provocativo]`, [laughter]
clean = re.sub(r'<[^>]*>', ' ', clean)                  # TTS tags: <speed ratio="1.1"/>, <break time="1s"/>
clean = re.sub(r'=+\s*PARTE\s*\d+\s*=+', ' ', clean, flags=re.I)
clean = clean.replace('"', ' ').replace('“', ' ').replace('”', ' ')
TOK = re.compile(r"[0-9A-Za-zÀ-ÿ]+(?:[-'][0-9A-Za-zÀ-ÿ]+)*[^\sA-Za-zÀ-ÿ0-9]*")
script_toks = TOK.findall(clean)            # keep trailing punctuation to split phrases
words = [re.sub(r"[^0-9A-Za-zÀ-ÿ'-]", '', t) for t in script_toks]
ends = [bool(re.search(r'[.!?…,;:]', t)) for t in script_toks]
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn' and c.isalnum())
syl = lambda w: max(1, len(re.findall(r'[aeiouáéíóúâêôãõàyw]+', w.lower())))

# ---------- silences ----------
out = subprocess.run(['ffmpeg', '-hide_banner', '-i', voice, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
sil = list(zip(st, en + [D] * (len(st) - len(en))))
def in_sil(t):
    for a, b in sil:
        if a < t < b: return (a, b)
    return None

# ---------- ASR ----------
def whisper_cpp():
    exe = shutil.which('whisper-cli') or shutil.which('whisper-cpp')
    if not exe: return None
    cands = [os.environ.get('WHISPER_MODEL', '')] + sorted([m for d in ['~/whisper-models', '~/.timeline-narrada', '~/.cache', '~/code', '~/models', '~/Downloads', '/opt/homebrew/share'] for m in glob.glob(os.path.join(os.path.expanduser(d), '**/ggml-*.bin'), recursive=True)], key=lambda p: ('large' not in p, 'turbo' not in p, 'small' in p))
    model = next((m for m in cands if m and os.path.exists(m) and not m.endswith('.en.bin')), None)
    if not model: return None
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ar', '16000', '-ac', '1', 'work/voice16.wav'], check=True)
    lang = os.environ.get('LANG_CODE', 'pt')
    subprocess.run([exe, '-m', model, '-l', lang, '-f', 'work/voice16.wav', '-ojf', '-of', 'work/whisper', '-ml', '1', '-sow'], capture_output=True)
    d = json.load(open('work/whisper.json'))
    return [(s['text'].strip(), s['offsets']['from'] / 1000, s['offsets']['to'] / 1000) for s in d['transcription'] if s['text'].strip()]
def faster():
    try:
        from faster_whisper import WhisperModel
    except Exception: return None
    m = WhisperModel(os.environ.get('FW_MODEL', 'small'), compute_type='int8')
    segs, _ = m.transcribe(voice, word_timestamps=True, language=os.environ.get('LANG_CODE', 'pt'))
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
asr = whisper_cpp() or faster()

T0 = [None] * len(words); T1 = [None] * len(words)
if asr:
    a_norm = [norm(w) for w, _, _ in asr]; s_norm = [norm(w) for w in words]
    for blk in difflib.SequenceMatcher(None, s_norm, a_norm, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            i, j = blk.a + k, blk.b + k
            T0[i], T1[i] = asr[j][1], asr[j][2]
    # unmatched runs (numbers written out, misheard words): spread by syllables between known neighbours
    i = 0
    while i < len(words):
        if T0[i] is not None: i += 1; continue
        j = i
        while j < len(words) and T0[j] is None: j += 1
        a = T1[i - 1] if i > 0 else 0.0
        b = T0[j] if j < len(words) else D
        ws = [syl(w) for w in words[i:j]]; tot = sum(ws); t = a
        for k, wv in enumerate(ws):
            T0[i + k] = t; t += (b - a) * wv / tot; T1[i + k] = t
        i = j
    # Whisper word times drift (often ~0.5-1 s early). The real pauses do not: give every speech segment
    # (audio between silences) a contiguous run of words with a banded DP, using whisper only as a hint.
    speech, t = [], 0.0
    for a, b in sil + [(D, D)]:
        if a - t > 0.05: speech.append((t, a))
        t = b
    n, S = len(words), len(speech)
    sy = [syl(w) for w in words]; cs = [0]
    for v in sy: cs.append(cs[-1] + v)
    rate = sum(b - a for a, b in speech) / cs[-1]           # seconds per syllable
    BAND, MAXRUN = 4.0, 60
    INF = float('inf'); best = {(0, 0): (0.0, None)}
    for k, (s0, s1) in enumerate(speech):
        for (i, kk), (c, _) in list(best.items()):
            if kk != k or c == INF: continue
            # option: segment k is a breath/noise -> no words
            key = (i, k + 1); nc = c + 1.5 + (s1 - s0)
            if nc < best.get(key, (INF,))[0]: best[key] = (nc, (i, k, None))
            if i < n and abs(T0[i] - s0) > BAND: continue
            for j in range(i + 1, min(n, i + MAXRUN) + 1):
                if abs(T1[j - 1] - s1) > BAND + 2 and T1[j - 1] > s1: break
                exp = rate * (cs[j] - cs[i]); d = s1 - s0
                cost = ((d - exp) / max(d, exp, 0.3)) ** 2 * 4 + (abs(T0[i] - s0) + abs(T1[j - 1] - s1)) * 0.6
                if not ends[j - 1] and j < n: cost += 0.8                  # pauses mostly fall at punctuation
                key = (j, k + 1); nc = c + cost
                if nc < best.get(key, (INF,))[0]: best[key] = (nc, (i, k, j))
    if (n, S) in best:
        state, runs = (n, S), []
        while best[state][1]:
            i, k, j = best[state][1]
            if j is not None: runs.append((i, j, k))
            state = (i, k)
        for i, j, k in runs:
            s0, s1 = speech[k]
            wt = [0.5 * sy[x] / (cs[j] - cs[i]) + 0.5 * max(0.05, T1[x] - T0[x]) / sum(max(0.05, T1[y] - T0[y]) for y in range(i, j)) for x in range(i, j)]
            t = s0
            for x, w in zip(range(i, j), wt):
                T0[x] = t; t += (s1 - s0) * w; T1[x] = t
    else:  # DP failed (very noisy audio): just keep whisper, pushed out of silences
        for i in range(n):
            s = in_sil(T0[i]);  T0[i] = s[1] if s else T0[i]
            e = in_sil(T1[i]);  T1[i] = e[0] if e else T1[i]
    for i in range(1, n):
        if T0[i] < T1[i - 1]: T0[i] = T1[i - 1]
        if T1[i] <= T0[i]: T1[i] = T0[i] + 0.06
    mode = 'asr+pauses'
else:
    # fallback: syllables spread over speech (everything outside silences)
    speech, t = [], 0.0
    for a, b in sil + [(D, D)]:
        if a > t: speech.append((t, a))
        t = b
    total = sum(b - a for a, b in speech)
    def at(fr):
        r = fr * total
        for a, b in speech:
            if r <= b - a: return a + r
            r -= b - a
        return D
    ws = [syl(w) for w in words]; tot = sum(ws); c = 0
    for i, w in enumerate(ws):
        T0[i] = at(c / tot); c += w; T1[i] = at(c / tot)
    mode = 'syllables'

W = [{'w': w, 't0': round(a, 3), 't1': round(b, 3), 'end': e} for w, a, b, e in zip(words, T0, T1, ends)]
json.dump(W, open('work/words.json', 'w'), ensure_ascii=False, indent=0)
P, cur = [], []
for w in W:
    cur.append(w)
    if w['end']:
        P.append({'i': len(P), 'text': ' '.join(x['w'] for x in cur), 't0': cur[0]['t0'], 't1': cur[-1]['t1'], 'f0': round(cur[0]['t0'] * FPS), 'f1': round(cur[-1]['t1'] * FPS)}); cur = []
if cur: P.append({'i': len(P), 'text': ' '.join(x['w'] for x in cur), 't0': cur[0]['t0'], 't1': cur[-1]['t1'], 'f0': round(cur[0]['t0'] * FPS), 'f1': round(cur[-1]['t1'] * FPS)})
json.dump({'duration': D, 'frames': round(D * FPS), 'mode': mode, 'phrases': P}, open('work/phrases.json', 'w'), ensure_ascii=False, indent=1)
print(f'mode={mode} words={len(W)} phrases={len(P)} duration={D:.2f}s frames={round(D * FPS)}')
for p in P[:400]: print(f"{p['f0']:6d}-{p['f1']:6d}  {p['text']}")
