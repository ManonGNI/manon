# Carton final 1080x1920 : fond marine charte, « Noël s'installe » en script, logo blanc
from PIL import Image, ImageDraw, ImageFont
W, H = 1080, 1920
BLEU, OR = (0x2B, 0x42, 0x58), (0xD9, 0xAE, 0x57)  # charte : marine #2B4258, or #D9AE57
img = Image.new("RGB", (W, H), BLEU)
d = ImageDraw.Draw(img)
# phrase sur une seule ligne, taille ajustée pour tenir dans 900 px de large
TXT = "Noël s'installe au siège"
size = 210
while True:
    script = ImageFont.truetype("assets/allison-latin-400-normal.ttf", size)
    if d.textlength(TXT, font=script) <= 900: break
    size -= 2
d.text((W/2, 760), TXT, font=script, fill=OR, anchor="mm")
logo = Image.open("assets/nouveau-logo-blanc.png").convert("RGBA")
lw = 520; logo = logo.resize((lw, int(logo.height*lw/logo.width)), Image.LANCZOS)
img.paste(logo, ((W-lw)//2, 930), logo)
img.save("assets/endcard.png")
