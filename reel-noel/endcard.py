# Carton final 1080x1920 : fond bleu charte, « Noël s'installe » en script, logo blanc
from PIL import Image, ImageDraw, ImageFont
W, H = 1080, 1920
BLEU, OR = (47, 74, 113), (217, 174, 87)
img = Image.new("RGB", (W, H), BLEU)
d = ImageDraw.Draw(img)
script = ImageFont.truetype("assets/allison-latin-400-normal.ttf", 210)
d.text((W/2, 640), "Noël s'installe", font=script, fill=OR, anchor="mm")
d.text((W/2, 800), "au siège", font=script, fill=OR, anchor="mm")
d.line([(W/2-60, 935), (W/2+60, 935)], fill=OR, width=5)
logo = Image.open("assets/nouveau-logo-blanc.png").convert("RGBA")
lw = 520; logo = logo.resize((lw, int(logo.height*lw/logo.width)), Image.LANCZOS)
img.paste(logo, ((W-lw)//2, 1020), logo)
img.save("assets/endcard.png")
