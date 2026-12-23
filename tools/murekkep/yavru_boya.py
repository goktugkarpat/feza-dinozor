from ortak import *
from scipy import ndimage as nd
g = oku('yavru', KOKY); g.bin = bytearray(g.bin)
W = H = 1024   # atlas 2x (çizgiler temiz olsun)
A = prim(g, 0); P, Nr, UV, T = A['POSITION'], A['NORMAL'].astype(np.float32) / 127, A['TEXCOORD_0'], A['idx']
C = A['COLOR_0'][:, :3].astype(np.float32)
comp = bilesen(P, T); body = comp == np.bincount(comp).argmax()
# kıvrım (içbükeylik) köşe başına, dikişler birleştirilmiş
_, w = np.unique(np.round(P * 20000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); n = w.max() + 1
Tb = w[T[body]]; E = np.vstack([Tb[:, [0, 1]], Tb[:, [1, 2]], Tb[:, [2, 0]]]); E = np.vstack([E, E[:, ::-1]])
pw = np.zeros((n, 3)); pw[w] = P; nw = np.zeros((n, 3)); np.add.at(nw, w, Nr); nw /= np.linalg.norm(nw, axis=1)[:, None] + 1e-9
d = pw[E[:, 1]] - pw[E[:, 0]]; k = (d * nw[E[:, 0]]).sum(1) / (np.linalg.norm(d, axis=1) + 1e-9)
kv = np.bincount(E[:, 0], k, n) / (np.bincount(E[:, 0], minlength=n) + 1e-9)
kv2 = np.bincount(E[:, 0], kv[E[:, 1]], n) / (np.bincount(E[:, 0], minlength=n) + 1e-9); kv = (kv + kv2) / 2
# eski renk = doku * köşe rengi
eski = np.asarray(g.resim(0).convert('RGB').resize((W, H), Image.LANCZOS), np.float32) / 255
srgb = lambda x: np.clip(x, 0, 1) ** (1 / 2.2)
J = [g.json['nodes'][i].get('name') for i in g.json['skins'][0]['joints']]
cw = (A['WEIGHTS_0'] / 255.0 * (A['JOINTS_0'] == J.index('cene'))).sum(1)
oz = np.hstack([P, Nr, C, kv[w][:, None], cw[:, None]]).astype(np.float32)
o, tn = raster(UV, T[body], W, H, oz)
dolu = tn >= 0
p, no, col, kiv = o[..., :3], o[..., 3:6], o[..., 6:9], o[..., 9]
cene = o[..., 10]
no = no / (np.linalg.norm(no, axis=2, keepdims=True) + 1e-9)
ef = ((eski ** 2.2) * col) @ np.array([.3, .6, .1]); ef = ef ** (1 / 2.2)
ren = lambda h: np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], np.float32)
def kar(img, m, c): m = np.clip(m, 0, 1)[..., None]; return img * (1 - m) + c * m
def yum(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def gur(q, f, s):  # 3B yumuşak gürültü
    r = np.random.RandomState(s); v = 0
    for i in range(4):
        d = r.randn(3); d /= np.linalg.norm(d); v = v + np.sin(q @ (d * f * r.uniform(.7, 1.4)) + r.uniform(0, 6.3))
    return v / 4
img = np.zeros((H, W, 3), np.float32) + ren('ffd14a')
basm = yum(.15, .19, p[..., 2]) * yum(.23, .27, p[..., 1])
# karın, çene altı: krem
karin = yum(0.05, 0.45, -no[..., 1] * .75 + no[..., 2] * .55 - basm * yum(.34, .38, p[..., 1]) + gur(p, 45, 1) * .08 - np.abs(no[..., 0]) * .35)
karin = np.maximum(karin * (1 - basm), yum(.4, .6, cene) * basm)
img = kar(img, karin, ren('fff0c2'))
# turuncu benekler: sırt, baş üstü, kalça
Q = pw[np.unique(Tb)]; QN = nw[np.unique(Tb)]
uyg = (QN[:, 1] * .8 + np.abs(QN[:, 0]) * .5 - QN[:, 2] * .2 > .35) & ~((Q[:, 2] > .2) & (QN[:, 2] > .15)) & (Q[:, 1] > .1) & ~((Q[:, 2] > .16) & (Q[:, 1] < .43))
Q = Q[uyg]; sec = [Q[np.argmax(Q[:, 1])]]; dm = np.linalg.norm(Q - sec[0], axis=1)
r = np.random.RandomState(4)
while dm.max() > .062 and len(sec) < 40:
    i = np.argmax(dm + r.rand(len(Q)) * .03); sec.append(Q[i]); dm = np.minimum(dm, np.linalg.norm(Q - Q[i], axis=1))
ben = np.zeros((H, W), np.float32); halka = ben.copy()
for i, c in enumerate(sec):
    rr = r.uniform(.017, .034); dd = np.linalg.norm(p - c, axis=2) + gur(p, 110, 2) * .004
    ben = np.maximum(ben, yum(rr + .0012, rr - .0012, dd)); halka = np.maximum(halka, yum(.0035, .001, np.abs(dd - rr)))
img = kar(img, ben, ren('ff8a2b'))
img = kar(img, halka * .65, ren('c2521f'))
# pembe yanaklar
for s in (-1, 1):
    c = np.array([s * .072, .325, .235]); img = kar(img, yum(.028, .008, np.linalg.norm(p - c, axis=2)) * .55, ren('ff8f7a'))
# ağız içi / pençe / göz çevresi
kirmizi = yum(.08, .16, eski[..., 0] - eski[..., 1]) * yum(.40, .28, eski[..., 1])
kirmizi = kirmizi * basm * yum(.37, .34, p[..., 1])
img = kar(img, kirmizi, ren('a93a55'))
ayak = yum(.05, .025, p[..., 1]); img = kar(img, ayak, ren('f2a63c'))
penc = yum(.25, .15, nd.gaussian_filter(ef, 1.5)) * (1 - kirmizi) * (1 - basm) * yum(.16, .1, p[..., 1])
img = kar(img, penc, ren('6a3a30'))
# boya gölgesi (2-3 ton) + fırça
img *= (1 + gur(p, 60, 7) * .035 + gur(p, 22, 9) * .03)[..., None]
golge = yum(-.12, -.22, no[..., 1] + gur(p, 70, 3) * .08) * (1 - karin * .5) * (1 - basm * .75)
img = kar(img, golge * .8, img * kar(np.zeros_like(img) + ren('d59ac0'), karin, ren('f2cf90')))
isik = yum(.78, .86, no[..., 1] + gur(p, 70, 5) * .09) * (1 - ben * .4)
img = kar(img, isik * .6, np.minimum(img * 1.12 + .08, 1))
# mürekkep: kıvrımlar (kalınlık içbükeylikle değişir)
on_ = yum(.17, .22, p[..., 2]) * yum(.24, .28, p[..., 1])  # yüz önü temiz kalsın
ink = yum(.085, .18, kiv) * (1 - on_ * .85)
img = kar(img, yum(.04, .11, kiv) * .35 * (1 - on_), img * ren('c07a70'))
img = kar(img, ink * .95, ren('2a1a24'))
# eski dokudaki burun deliği / ağız çizgisi
bas_m = (p[..., 2] > .19) & (p[..., 1] > .27)
koyu = yum(.09, .18, nd.gaussian_filter(ef, 5) - ef) * yum(.38, .2, ef) * bas_m
img = kar(img, koyu, ren('2a1a24'))
agiz = yum(.16, .07, np.abs(cene - .45)) * yum(.19, .22, p[..., 2]) * yum(.22, .25, p[..., 1])
img = kar(img, agiz * .9, ren('5a2630'))
bp = P[np.unique(T[~(np.bincount(comp)[comp] <= 2) & (comp == np.bincount(comp).argmax())])]
uc = bp[:, 2].max()
on2 = bp[bp[:, 2] > uc - .025]
ty = on2[:, 1].max()
for sx in (-1, 1):
    c_ = np.array([sx * .017, ty - .006, uc - .016]); img = kar(img, yum(.0055, .0038, np.linalg.norm((p - c_) * [1, 1, .6], axis=2)), ren('7a3a28'))
idx = nd.distance_transform_edt(~dolu, return_distances=False, return_indices=True)
img = img[idx[0], idx[1]]
rgba = np.dstack([img, np.ones((H, W))])
alt = int(424 / 512 * H)
# tüy kartları: saydam
rgba[alt:, :, 3] = 0; rgba[alt:, :, :3] = ren('ffd14a')
rgba[1004:, 500:524] = [*ren('f0a92c'), 1]
rgba[1004:, 528:552] = [*ren('3a1c14'), 1]  # kapali goz yayi (yavru_bas.py) icin murekkep dokusu
g.resim_koy(0, Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), 'RGBA'), 90)
# kartları yozlaştır (köşe sırası aynı)
a = g.json['accessors'][g.json['meshes'][0]['primitives'][0]['indices']]; v = g.json['bufferViews'][a['bufferView']]
kart = np.bincount(comp)[comp] <= 2
I = T.copy(); I[kart] = I[kart][:, :1]
off = v.get('byteOffset', 0) + a.get('byteOffset', 0); raw = I.astype(np.uint16).tobytes(); g.bin[off:off + len(raw)] = raw
def renk_beyaz(mi):
    i = g.json['meshes'][mi]['primitives'][0]['attributes']['COLOR_0']; a = g.json['accessors'][i]; v = g.json['bufferViews'][a['bufferView']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or 8
    for j in range(a['count']): g.bin[off + j * st:off + j * st + 8] = b'\xff' * 8
renk_beyaz(0)
# normal: neredeyse düz
nm = np.asarray(g.resim(1).convert('RGB'), np.float32)
nm = nd.gaussian_filter(nm, (2, 2, 0)); flat = np.array([128, 128, 255], np.float32)
g.resim_koy(1, Image.fromarray((flat + (nm - flat) * .15).astype(np.uint8)), 90)
# GÖZ: iri koyu gözbebeği, kehribar halka, iki parıltı (3B'de boyanır)
G = prim(g, 0, 1); eo, en_ = raster(G['TEXCOORD_0'], G['idx'][G['POSITION'][G['idx'][:, 0], 0] > 0], 512, 512, G['POSITION'])   # iki göz aynı dokuyu paylaşır
gz = np.asarray(g.resim(2).convert('RGB').resize((512, 512), Image.LANCZOS), np.float32) / 255
yy, xx = np.mgrid[0:512, 0:512]; rr = np.hypot(xx - 255.5, yy - 255.5) / 512
e = np.zeros((512, 512, 3), np.float32) + ren('fff4d8')
e = kar(e, yum(.395, .385, rr), ren('2a1420'))
iris = ren('ffa51f') * 1.0
e = kar(e, yum(.355, .345, rr), kar(np.zeros_like(e) + ren('c85a14'), yum(-.2, .2, (yy - 255.5) / 512), ren('ffc233')))
e = kar(e, yum(.265, .255, rr), ren('1e0f18'))
m = en_ >= 0; q = eo[..., :3]
merk = [G['POSITION'][G['POSITION'][:, 0] > 0].mean(0)]
for s, c in zip((1,), merk):
    V = G['POSITION'][np.sign(G['POSITION'][:, 0]) == s]; dv = V - c
    yan = (q[..., 0] * s > 0) & m
    bak = np.array([s * .8, .12, .6]); bak /= np.linalg.norm(bak)
    dq = q - c; dq /= np.linalg.norm(dq, axis=2, keepdims=True) + 1e-9
    for kay, ang in ((np.array([0, .42, .22]), .965), (np.array([0, -.28, -.2]), .99)):
        h = bak + kay; h /= np.linalg.norm(h)
        e = kar(e, yum(ang - .004, ang + .004, dq @ h) * yan, ren('ffffff'))
g.resim_koy(2, Image.fromarray((np.clip(e, 0, 1) * 255).astype(np.uint8)), 92)
# yumurta: renkli benekler
ew, eh = 512, 256
y = np.zeros((eh, ew, 3), np.float32) + ren('fff1cc')
yy, xx = np.mgrid[0:eh, 0:ew]
r = np.random.RandomState(11); renkler = ['ff4d5e', 'ff9a3c', '5fd668', '3fd3d0', '4b8dff', 'a864f0']
i = 0
for gy in range(6):
    for gx in range(12):
        cx = (gx + .5 * (gy % 2)) * ew / 12 + r.uniform(-9, 9); cy = (gy + .5) * eh / 6 + r.uniform(-9, 9); rad = r.uniform(7, 14); i += 1
        dx = (xx - cx + ew / 2) % ew - ew / 2; dd = np.hypot(dx, yy - cy) + np.sin(np.arctan2(yy - cy, dx) * 3 + i) * 1.4
        y = kar(y, yum(rad + 1.6, rad + .4, dd), ren('5a3040') * 1); y = kar(y, yum(rad, rad - 1.2, dd), ren(renkler[(gx + gy * 2) % 6]))
        y = kar(y, yum(rad * .3 + 1, rad * .3 - 1, np.hypot(dx + rad * .3, yy - cy + rad * .3)) * .6, ren('ffffff'))
g.resim_koy(3, Image.fromarray((np.clip(y, 0, 1) * 255).astype(np.uint8)).convert('RGBA'), 90)
for m_ in g.json['materials']:
    if m_['name'] == 'yavru': m_['pbrMetallicRoughness']['roughnessFactor'] = 1.0
print('yavru', yaz(g, 'yavru'), len(sec), 'benek')
