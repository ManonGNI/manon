# Carton final animé 1080x1920 : fond marine charte + neige douce, « Noël s'installe au siège » en doré, logo blanc.
# Usage : python3 endcard.py <dossier_sortie> [durée_s]
# Rendu suréchantillonné x2 pour un mouvement de neige parfaitement fluide (positions sous-pixel).
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, SS, FPS = 1080, 1920, 2, 30
BLEU, OR = (0x2B, 0x42, 0x58), (0xD9, 0xAE, 0x57)  # charte : marine #2B4258, or #D9AE57
out = sys.argv[1] if len(sys.argv) > 1 else "build/end"
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 3.0
os.makedirs(out, exist_ok=True)

# --- premier plan (texte + logo), fixe ---
fg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(fg)
TXT = "Noël s'installe au siège"
size = 200
while True:  # phrase sur une ligne, ~680 px de large
    script = ImageFont.truetype("assets/allison-latin-400-normal.ttf", size)
    if d.textlength(TXT, font=script) <= 680: break
    size -= 2
d.text((W / 2, 800), TXT, font=script, fill=OR, anchor="mm")
logo = Image.open("assets/nouveau-logo-blanc.png").convert("RGBA")
lw = 480; logo = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
fg.alpha_composite(logo, ((W - lw) // 2, 900))

# --- neige : flocons sur 3 plans de profondeur (petits = lents et discrets) ---
rnd = random.Random(2026)
flakes = []
for _ in range(90):
    z = rnd.random()                         # 0 = loin, 1 = proche
    flakes.append(dict(
        x=rnd.uniform(0, W), y=rnd.uniform(-H, H),
        r=1.6 + 4.2 * z,                     # rayon (px)
        v=35 + 75 * z,                       # vitesse de chute (px/s)
        a=int(70 + 120 * z),                 # opacité
        amp=6 + 16 * z, per=rnd.uniform(3.5, 6.0), ph=rnd.uniform(0, 2 * math.pi),
    ))

n = int(round(dur * FPS))
for i in range(n):
    t = i / FPS
    snow = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    sd = ImageDraw.Draw(snow)
    for f in flakes:
        y = (f["y"] + f["v"] * t) % (H + 40) - 20
        x = f["x"] + f["amp"] * math.sin(2 * math.pi * t / f["per"] + f["ph"])
        r = f["r"] * SS; cx, cy = x * SS, y * SS
        sd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, f["a"]))
    snow = snow.filter(ImageFilter.GaussianBlur(1.2 * SS)).resize((W, H), Image.LANCZOS)
    frame = Image.new("RGBA", (W, H), BLEU + (255,))
    frame.alpha_composite(snow)
    frame.alpha_composite(fg)
    frame.convert("RGB").save(f"{out}/{i:03d}.png")
    if i == n // 2: frame.convert("RGB").save("assets/endcard.png")  # aperçu
