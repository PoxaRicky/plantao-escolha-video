# Word-by-word pop captions + keyword tags over frames/ -> frames_cap/ (style matched to the user's reference)
import json, os, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FPS = 30
_first = sorted(os.listdir('frames'))[0]
W, H = Image.open('frames/' + _first).size
K = W / 1080  # scale everything from the 1080-wide design
F_EB = 'fonts/Montserrat-ExtraBold.ttf'; F_BL = 'fonts/Montserrat-Black.ttf'
words = json.load(open('work/words.json'))
INK = (22, 16, 30, 255)
POP = [0.70, 0.90, 1.08, 1.05, 1.0]

# keyword tags (optional): work/tags.json = [[f0, f1, "TEXT", "tag"|"pill", x, y, angle], ...] in 1080x1920 design px
TAGS = json.load(open('work/tags.json')) if os.path.exists('work/tags.json') else []
for w in words: w['w'] = w['w'][:1].upper() + w['w'][1:]

fonts = {}
def font(path, size):
    k = (path, int(size))
    if k not in fonts: fonts[k] = ImageFont.truetype(path, int(size))
    return fonts[k]

def word_at(t):
    for i, w in enumerate(words):
        nxt = words[i + 1]['t0'] if i + 1 < len(words) else 99
        end = nxt if nxt - w['t1'] < 0.45 else w['t1'] + 0.2
        if w['t0'] - 0.03 <= t < end: return i, w
    return None, None

def text_layer(txt, fnt, fill, stroke, sw, shadow=True):
    l, t, r, b = fnt.getbbox(txt, stroke_width=sw)
    pad = 30; im = Image.new('RGBA', (r - l + 2 * pad, b - t + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((pad - l, pad - t + 7), txt, font=fnt, fill=(0, 0, 0, 120), stroke_width=sw, stroke_fill=(0, 0, 0, 120))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(5))); d = ImageDraw.Draw(im)
    d.text((pad - l, pad - t), txt, font=fnt, fill=fill, stroke_width=sw, stroke_fill=stroke)
    return im

def pill_layer(txt, size):
    fnt = font(F_EB, size); l, t, r, b = fnt.getbbox(txt)
    dot = size * 0.32; padx, pady = size * 0.55, size * 0.38
    w = int(r - l + 2 * padx + dot * 2.2); h = int(b - t + 2 * pady)
    im = Image.new('RGBA', (w + 20, h + 26), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((10, 16, 10 + w, 16 + h), radius=h * 0.28, fill=(0, 0, 0, 90))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(6))); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 10, 10 + w, 10 + h), radius=h * 0.28, fill=(255, 255, 255, 250))
    cx = 10 + padx * 0.8 + dot / 2; cy = 10 + h / 2
    d.ellipse((cx - dot / 2, cy - dot / 2, cx + dot / 2, cy + dot / 2), fill=(45, 120, 220, 255))
    d.text((cx + dot * 1.2 - l, 10 + pady - t), txt, font=fnt, fill=(24, 22, 34, 255))
    return im

def paste_center(base, layer, x, y, scale=1.0, angle=0):
    if scale != 1.0: layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.LANCZOS)
    if angle: layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    base.alpha_composite(layer, (int(x - layer.width / 2), int(y - layer.height / 2)))

def overlay(f):
    t = f / FPS
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    i, w = word_at(t)
    if w:
        age = int(round((t - w['t0']) * FPS)); sc = POP[min(max(age, 0), len(POP) - 1)]
        last = i == len(words) - 1
        txt = w['w'].upper() if last else w['w']
        lay = text_layer(txt, font(F_EB, (96 if last else 84) * K), (255, 214, 58, 255) if last else (255, 255, 255, 255), INK, max(3, int(7 * K)))
        paste_center(ov, lay, W / 2, H * 0.74, sc)
    for f0, f1, txt, kind, x, y, ang in TAGS:
        if not (f0 <= f < f1): continue
        age = f - f0; sc = POP[min(age, len(POP) - 1)]
        if f1 - f <= 3: sc *= (f1 - f) / 4 + 0.2
        bob = 4 * K * math.sin(f * 0.25)
        lay = pill_layer(txt, 40 * K) if kind == 'pill' else text_layer(txt, font(F_BL, 62 * K), (255, 210, 58, 255), INK, max(3, int(6 * K)))
        paste_center(ov, lay, x * W / 1080, y * H / 1920 + bob, sc, ang)
    return ov

if __name__ == '__main__':
    src, dst = 'frames', 'frames_cap'; os.makedirs(dst, exist_ok=True)
    sel = [int(a) for a in sys.argv[1].split(',')] if len(sys.argv) > 1 else [int(n[1:5]) for n in sorted(os.listdir(src)) if n.endswith('.jpg')]
    for f in sel:
        im = Image.open(f'{src}/f{f:04d}.jpg').convert('RGBA')
        im = Image.alpha_composite(im, overlay(f)).convert('RGB')
        im.save(f'{dst}/f{f:04d}.jpg', quality=94)
    print('done', len(sel))
