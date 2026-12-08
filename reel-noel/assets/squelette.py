"""Calcule le trait de plume (squelette) de la phrase pour que la luciole l'écrive comme à la main.
Entrée : rendu blanc sur noir de la phrase (x2, fenêtre y 650-1050). Sortie : src/trace.json"""
import json, math, sys
import numpy as np
from PIL import Image
from skimage.morphology import skeletonize
from scipy import ndimage

src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert("L")) > 110
sk = skeletonize(im)
dist = ndimage.distance_transform_edt(im)
H, W = sk.shape
N8 = [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
pts = set(zip(*np.nonzero(sk)))
def voisins(p):
    return [(p[0]+a, p[1]+b) for a,b in N8 if (p[0]+a, p[1]+b) in pts]
deg = {p: len(voisins(p)) for p in pts}
noeuds = {p for p in pts if deg[p] != 2}
# arêtes : chemins entre nœuds
vu_arete = set(); aretes = []
def cle(a,b): return (min(a,b), max(a,b))
for n in noeuds:
    for v in voisins(n):
        if cle(n,v) in vu_arete: continue
        chemin = [n, v]; vu_arete.add(cle(n,v))
        prev, cur = n, v
        while cur not in noeuds:
            nxt = [q for q in voisins(cur) if q != prev and cle(cur,q) not in vu_arete]
            if not nxt: break
            q = nxt[0]; vu_arete.add(cle(cur,q)); chemin.append(q); prev, cur = cur, q
        aretes.append(chemin)
# boucles fermées sans nœud (ex. « o »)
restants = pts - {p for a in aretes for p in a}
while restants:
    s = min(restants, key=lambda p: p[1]); chemin=[s]; prev=None; cur=s
    while True:
        nxt=[q for q in voisins(cur) if q!=prev and q in restants and q not in chemin]
        if not nxt: break
        prev, cur = cur, nxt[0]; chemin.append(cur)
    chemin.append(s); restants -= set(chemin); aretes.append(chemin)
lon = lambda c: sum(math.dist(c[i], c[i+1]) for i in range(len(c)-1))
# élague les petits ergots (arêtes terminales très courtes)
aretes = [a for a in aretes if not ((deg.get(a[0],2)==1 or deg.get(a[-1],2)==1) and lon(a) < 14)]
# composantes connexes d'arêtes
parent = list(range(len(aretes)))
def f(i):
    while parent[i]!=i: parent[i]=parent[parent[i]]; i=parent[i]
    return i
par_pt = {}
for i,a in enumerate(aretes):
    for p in (a[0], a[-1]):
        if p in par_pt: parent[f(i)] = f(par_pt[p])
        else: par_pt[p] = i
comps = {}
for i in range(len(aretes)): comps.setdefault(f(i), []).append(i)
comps = list(comps.values())
def bornes(c):
    xs=[p[1] for i in c for p in aretes[i]]; return min(xs), max(xs)
tot = lambda c: sum(lon(aretes[i]) for i in c)
grands = [c for c in comps if tot(c) > 120]
petits = [c for c in comps if tot(c) <= 120]
grands.sort(key=lambda c: bornes(c)[0])
ordre = []
for g in grands:
    ordre.append(g)
# les petits (points, accents, apostrophe) sont tracés juste après le mot qu'ils surplombent
final = []
rattache = {id(p): min(range(len(grands)), key=lambda k: max(0, bornes(grands[k])[0]-sum(bornes(p))/2, sum(bornes(p))/2-bornes(grands[k])[1])) for p in petits}
for k, g in enumerate(grands):
    final.append(g)
    final += sorted([p for p in petits if rattache[id(p)] == k], key=lambda c: bornes(c)[0])
# parcours de chaque composante : on suit en priorité l'arête qui prolonge la direction
traits = []
pos = None
for c in final:
    reste = set(c)
    ext = {}
    for i in c:
        for p in (aretes[i][0], aretes[i][-1]): ext.setdefault(p, []).append(i)
    def depart():
        cands = [(p,i) for i in reste for p in (aretes[i][0], aretes[i][-1])]
        if pos is None or True:
            # le plus à gauche, de préférence une extrémité libre
            return min(cands, key=lambda t: (t[0][1] + (0 if len(ext[t[0]])==1 else 25)))
    cur_trait = []
    while reste:
        p, i = depart() if not cur_trait else (None, None)
        if p is None:
            # continuer depuis la fin du trait courant
            fin = cur_trait[-1]; dirn = (fin[0]-cur_trait[-4][0], fin[1]-cur_trait[-4][1]) if len(cur_trait)>4 else (0,1)
            cands = [j for j in ext.get(fin, []) if j in reste]
            if not cands:
                traits.append(cur_trait); cur_trait = []; continue
            def score(j):
                a = aretes[j] if aretes[j][0]==fin else aretes[j][::-1]
                k = min(5, len(a)-1); v=(a[k][0]-fin[0], a[k][1]-fin[1])
                n1=math.hypot(*dirn) or 1; n2=math.hypot(*v) or 1
                return -(dirn[0]*v[0]+dirn[1]*v[1])/(n1*n2)
            j = min(cands, key=score)
            a = aretes[j] if aretes[j][0]==fin else aretes[j][::-1]
            cur_trait += a[1:]; reste.discard(j)
        else:
            a = aretes[i] if aretes[i][0]==p else aretes[i][::-1]
            cur_trait = list(a); reste.discard(i)
    if cur_trait: traits.append(cur_trait)
    pos = traits[-1][-1]
# conversion en coordonnées vidéo, lissage léger, sous-échantillonnage
res = []
for t in traits:
    xy = np.array([[p[1]/2, p[0]/2 + 650] for p in t], float)
    if len(xy) > 7:
        k = 5; pad = np.pad(xy, ((k,k),(0,0)), mode="edge")
        lis = np.array([pad[i:i+2*k+1].mean(0) for i in range(len(xy))]); lis[0]=xy[0]; lis[-1]=xy[-1]; xy = lis
    xy = xy[::2] if len(xy) > 4 else xy
    if len(xy) >= 2: res.append([[round(x,1), round(y,1)] for x,y in xy])
epais = float(np.percentile(dist[sk], 90)) / 2
json.dump({"traits": res, "epaisseur": round(epais*2+4, 1)}, open(out, "w"))
print(len(res), "traits, épaisseur", round(epais*2,1), "longueur", round(sum(lon([tuple(p) for p in r]) for r in res)))
