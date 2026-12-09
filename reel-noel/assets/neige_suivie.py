"""Neige qui réagit au mouvement : les flocons sont poussés par les personnes qui passent.
Analyse le flux optique du montage (sans le mouvement de caméra) et simule la trajectoire de chaque flocon.
Usage : python3 neige_suivie.py reel.mp4 nb_images sortie.json"""
import json, math, random, sys
import cv2
import numpy as np

src, n_images, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
W, H = 1080, 1920
w, h = 270, 480  # résolution d'analyse
ech = W / w
COUPES = [21, 69, 102, 141, 168, 222, 288, 372, 463, 490, 520, 571, 601, 679]

cap = cv2.VideoCapture(src)
prec = None
flux = []
for f in range(n_images):
    ok, img = cap.read()
    if not ok:
        break
    g = cv2.cvtColor(cv2.resize(img, (w, h)), cv2.COLOR_BGR2GRAY)
    if prec is None or any(abs(f - c) <= 1 for c in COUPES):
        flux.append(np.zeros((h, w, 2), np.float32))
    else:
        fl = cv2.calcOpticalFlowFarneback(prec, g, None, 0.5, 3, 21, 3, 5, 1.1, 0)
        # on retire le mouvement global (caméra) pour ne garder que ce qui bouge dans l'image
        fl -= np.median(fl.reshape(-1, 2), axis=0)
        mag = np.linalg.norm(fl, axis=2)
        fl[mag < 1.5] = 0  # ignore le bruit
        fl = cv2.GaussianBlur(fl, (0, 0), 9)
        flux.append(fl * ech)  # en px vidéo par image
    prec = g

rng = random.Random(7)
N = 60
flocons = []
for i in range(N):
    z = rng.random()
    flocons.append({
        "x": rng.random() * W, "y": rng.random() * H, "vx": 0.0, "vy": 0.0,
        "chute": (35 + 75 * z) / 30, "amp": 0.3 + 0.6 * z, "per": 3.5 + 2.5 * rng.random(),
        "ph": rng.random() * 6.28, "r": round(1.6 + 4.2 * z, 2), "a": round((70 + 120 * z) / 255, 3),
        "reactif": 0.6 + 0.8 * z,  # les flocons proches (gros) réagissent plus
    })
traj = []
for f in range(len(flux)):
    fl = flux[f]
    t = f / 30
    ligne = []
    for p in flocons:
        cx = int(min(w - 1, max(0, p["x"] / ech)))
        cy = int(min(h - 1, max(0, p["y"] / ech)))
        u, v = float(fl[cy, cx][0]), float(fl[cy, cx][1])
        mag = math.hypot(u, v)
        if mag > 30:
            u, v = u * 30 / mag, v * 30 / mag
        bx = p["amp"] * math.cos(2 * math.pi * t / p["per"] + p["ph"])
        by = p["chute"]
        # inertie : le flocon est entraîné par le mouvement puis retrouve doucement sa chute
        p["vx"] = 0.86 * p["vx"] + 0.14 * (bx + 0.65 * p["reactif"] * u)
        p["vy"] = 0.86 * p["vy"] + 0.14 * (by + 0.65 * p["reactif"] * v)
        p["x"] += p["vx"]
        p["y"] += p["vy"]
        if p["y"] > H + 20: p["y"] -= H + 40
        if p["y"] < -20: p["y"] += H + 40
        if p["x"] > W + 20: p["x"] -= W + 40
        if p["x"] < -20: p["x"] += W + 40
        ligne += [round(p["x"], 1), round(p["y"], 1)]
    traj.append(ligne)
json.dump({"flocons": [{"r": p["r"], "a": p["a"]} for p in flocons], "trajets": traj}, open(out, "w"), separators=(",", ":"))
vit = [np.abs(np.array(traj[i+1]) - np.array(traj[i])).max() for i in range(len(traj) - 1)]
print(len(traj), "images, déplacement max/image", round(max(vit), 1))
