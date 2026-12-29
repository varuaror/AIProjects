"""Draws video/lut-{wide,phone}: the 15 source photos of PCH Sunshine drawn into its real LUT, then a photo graded with it.
python3 lut.py wide|phone SHEETS_DIR [frame ...]   (with frame numbers: saves only those, as PNG)"""
import subprocess, sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

cut, sheets = sys.argv[1], Path(sys.argv[2])
only = [int(a) for a in sys.argv[3:]]
SITE = Path(__file__).resolve().parent.parent
W, H = (1200, 900) if cut == "wide" else (700, 800)
FPS, BG = 30, (20, 19, 15)
font = ImageFont.truetype("/System/Library/Fonts/HelveticaNeue.ttc", 32 if cut == "wide" else 28, index=1)
ease = lambda t: (lambda t: t * t * (3 - 2 * t))(min(max(t, 0), 1))

# The photos, from two sheets of 4 x 2
photos = []
for sheet, count in (("s3.png", 8), ("s4.png", 7)):
    s = Image.open(sheets / sheet).convert("RGB")
    for n in range(count):
        x, y = 2 + n % 4 * 313, 3 + n // 4 * 417
        photos.append(s.crop((x + 9, y + 24, x + 300, y + 412)))
plate = (186, 238, 241, 276)   # number plate on the second photo
photos[1].paste(photos[1].crop(plate).filter(ImageFilter.GaussianBlur(7)), plate[:2])

# The LUT itself: 9 x 9 x 9 of its points, each moving from the color put in to the color it gives back
lut = np.loadtxt(SITE.parent / "PhotoGrade/pch_sunshine.cube", skiprows=2).reshape(33, 33, 33, 3)[::4, ::4, ::4].reshape(-1, 3)
g = np.linspace(0, 1, 9); b, gr, r = np.meshgrid(g, g, g, indexing="ij")
plain = np.stack([r, gr, b], -1).reshape(-1, 3)

# The graded photo: same crop and same blurred bystanders as the pictures on the page
def fit(im):
    w = im.width; h = round(w * H / W)
    if h > 2900: h = 2900; w = round(h * W / H)
    x = (im.width - w) // 2; y = min(3950 - h, im.height - h) if cut == "wide" else 3950 - h
    return im.crop((x, y, x + w, y + h)).resize((W, H), Image.LANCZOS)
def load(path):
    im = Image.open(path).convert("RGB"); m = Image.new("L", im.size); d = ImageDraw.Draw(m)
    d.ellipse((2265, 2690, 2390, 2835), fill=255); d.ellipse((2725, 2725, 2845, 2850), fill=255)
    box = (2150, 2600, 2950, 2960); a = im.crop(box)
    im.paste(Image.composite(a.filter(ImageFilter.GaussianBlur(24)), a, m.crop(box).filter(ImageFilter.GaussianBlur(8))), box[:2])
    return fit(im)
after = load(SITE.parent / "PhotoGrade/PCH Sunshine/IMG_8002_pch.jpg")

gap = 10
tw = min((W - 60 - 4 * gap) / 5, (H - 130 - 2 * gap) / 3 * .75); th = tw / .75
left, top = (W - 5 * tw - 4 * gap) / 2, (H - 70 - 3 * th - 2 * gap) / 2
CX, CY = W / 2, H / 2 - 20
order = [7, 2, 12, 6, 8, 1, 13, 3, 11, 5, 9, 0, 14, 4, 10]
GO, STEP, FLY = 1.3, .16, .8                       # seconds: first photo leaves, between photos, flight
FULL = GO + 14 * STEP + FLY                        # the last photo has arrived
SHOW = FULL + 2.0; END = SHOW + 2.6; TOTAL = END + .5

def cube(f, t, grow, fade):
    if grow <= 0 or fade <= 0: return f
    p = plain + (lut - plain) * grow; q = (p - .5) * [1, 1, 1]
    a = t * .75; c, s = np.cos(a), np.sin(a)
    x, z, y = q[:, 0] * c - q[:, 2] * s, q[:, 0] * s + q[:, 2] * c, q[:, 1]
    k = np.radians(24); y, z = y * np.cos(k) - z * np.sin(k), y * np.sin(k) + z * np.cos(k)
    d = 3 / (3 + z); size = min(W, H) * .56 * (.35 + .65 * grow) * 2
    col = (np.clip(plain + (lut - plain) * grow, 0, 1) * 255).astype(int)
    big = Image.new("RGB", (W * 2, H * 2), BG); big.paste(f.resize(big.size)) if f.getbbox() else None
    dr = ImageDraw.Draw(big); R = size * .021
    for n in np.argsort(-z):
        X, Y, rr = CX * 2 + x[n] * size * d[n], CY * 2 - y[n] * size * d[n], R * d[n] * (1.15 - .5 * z[n])
        dr.ellipse((X - rr, Y - rr, X + rr, Y + rr), fill=tuple(col[n]))
    out = big.resize((W, H), Image.LANCZOS)
    return Image.blend(f, out, fade)

def caption(f, words, alpha):
    if alpha <= 0: return f
    o = f.copy(); d = ImageDraw.Draw(o); d.text((30, H - 58), words, font=font, fill="white"); return Image.blend(f, o, alpha)

def grid():
    f = Image.new("RGB", (W, H), BG)
    for n, p in enumerate(photos): f.paste(p.resize((round(tw), round(th)), Image.LANCZOS), (round(left + n % 5 * (tw + gap)), round(top + n // 5 * (th + gap))))
    return caption(f, "15 photos", 1)

def frame(t):
    if t >= END: return Image.blend(frame(END - .001), grid(), ease((t - END) / .5))
    f = Image.new("RGB", (W, H), BG)
    f = cube(f, t, ease((t - GO - FLY * .7) / (FULL - GO - FLY * .7)), ease((t - GO - .4) / .5))
    for place in reversed(range(15)):               # later photos stay underneath
        n = order[place]; u = (t - GO - place * STEP) / FLY
        if u >= 1: continue
        e = max(u, 0) ** 2.2; size = 1 - .94 * e
        x, y = left + n % 5 * (tw + gap) + tw / 2, top + n // 5 * (th + gap) + th / 2
        bend = np.sin(np.pi * e) * 60 * (1 if x < CX else -1)
        x, y = x + (CX - x) * e, y + (CY - y) * e + bend
        p = photos[n].resize((max(2, round(tw * size)), max(2, round(th * size))), Image.LANCZOS)
        f.paste(p, (round(x - p.width / 2), round(y - p.height / 2)), Image.new("L", p.size, round(255 * (1 - max(0, e - .75) * 4))))
    f = caption(f, "15 photos", 1 - ease((t - GO) / .5))
    f = caption(f, "PCH Sunshine LUT", ease((t - FULL + .3) / .4))
    if t > SHOW:
        s = after.copy()
        shade = Image.new("L", (1, H)); [shade.putpixel((0, y), max(0, y - H + 130)) for y in range(H)]
        s.paste((0, 0, 0), (0, 0), shade.resize((W, H)))
        f = Image.blend(f, caption(s, "Graded with PCH Sunshine", 1), ease((t - SHOW) / .6))
    return f

if only:
    for n in only: frame(n / FPS).save(f"lut-{cut}-{n}.png")
    sys.exit(print("frames", round(TOTAL * FPS)))
out = SITE / "video" / f"lut-{cut}"
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart", f"{out}.mp4"], stdin=subprocess.PIPE)
for n in range(round(TOTAL * FPS)): ff.stdin.write(frame(n / FPS).tobytes())
ff.stdin.close(); assert ff.wait() == 0
grid().save(f"{out}.webp", quality=82)
