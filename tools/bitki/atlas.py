"""1. adım: yaprakların GERÇEK geometrisini kurar, tek 2048 atlasa pişirir (renk+alfa, normal).
blender -b --factory-startup -P atlas.py   → dino-atolye/bitki/{renk,normal}_ham.png (4096)"""
import bpy, math, sys, os
import numpy as np
CIK = r"C:\Users\gktgk\dino-atolye\bitki"; sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from karolar import KARO
R = np.random.default_rng(7)
def u(a, b): return R.uniform(a, b)
def renk(h):  # sRGB hex → doğrusal
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c < 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
class Ag:
    def __init__(s): s.v, s.f, s.c, s.n = [], [], [], 0
    def izgara(s, P, C):  # P: (a,b,3)
        a, b = P.shape[:2]; i = np.arange(a * b).reshape(a, b) + s.n
        s.f.append(np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)); s.v.append(P.reshape(-1, 3)); s.c.append(C.reshape(-1, 3)); s.n += a * b
def norm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-9)
P_YAP = lambda t: np.sin(np.pi * np.clip(t, 0, 1) ** 0.75) ** 0.85      # oval yaprak
P_IGNE = lambda t: np.minimum(1, t * 8) * (1 - np.clip(t, 0, 1) ** 3) ** 0.7  # iğne/şerit
P_TAC = lambda t: np.clip(t, 0, 1) ** .8 * np.maximum(1 - np.clip(t, 0, 1) ** 5, 0) ** .6 * 1.25
P_DAMLA = lambda t: np.sin(np.pi * np.clip(t, 0, 1) ** 0.55)
def yaprak(ag, o, yon, L, W, c0, c1, prof=P_YAP, kat=0.35, kiv=-0.25, ust=(0, 0, 1), na=9, nb=5, damar=0.0, dalga=0.0, orta=None, yalpa=0.0):
    """o'dan yon'e uzanan tek yaprak. kat: V katlanma, kiv: uca doğru sarkma, damar: yan damar kabarıklığı."""
    y = norm(yon); s = norm(np.cross(y, ust)); z = np.cross(s, y)
    if yalpa: s = norm(s * math.cos(yalpa) + z * math.sin(yalpa)); z = np.cross(s, y)
    t = np.linspace(0, 1, na)[:, None]; k = np.linspace(-1, 1, nb)[None, :]; w = np.maximum(np.nan_to_num(prof(t)), 0) * W * 0.5
    yan = kiv * L * t ** 2 + kat * w * np.abs(k) + dalga * W * np.sin(t * 17 + k * 2.0) * np.abs(k)
    if damar: yan = yan + damar * W * np.abs(np.sin((t * 1.0 - np.abs(k) * 0.16) * np.pi * 9)) * np.minimum(1, w / W * 4)
    P = np.asarray(o, float) + y * (L * t)[..., None] + s * (w * k)[..., None] + z * yan[..., None]
    P = np.broadcast_to(P, (na, nb, 3)).copy()
    g = np.clip(t * 0.8 + 0.15 * np.abs(k), 0, 1)[..., None]; C = c0 * (1 - g) + c1 * g
    if orta is not None: m = np.exp(-(k * 3.2) ** 2)[..., None] * np.ones_like(t)[..., None] * 0.65; C = C * (1 - m) + orta * m
    if damar: C = C * (0.86 + 0.28 * np.abs(np.sin((t - np.abs(k) * 0.16) * np.pi * 9)))[..., None]
    ag.izgara(P, np.broadcast_to(C, (na, nb, 3)))
def boru(ag, pts, r0, r1, c0, c1, n=7):
    pts = np.asarray(pts, float); m = len(pts); T = np.gradient(pts, axis=0); a = np.linspace(0, 2 * math.pi, n); P = np.zeros((m, n, 3)); C = np.zeros((m, n, 3))
    for i in range(m):
        t = norm(T[i]); s = norm(np.cross(t, (0, 0, 1)) if abs(t[2]) < 0.95 else (1, 0, 0)); q = np.cross(s, t); r = r0 + (r1 - r0) * i / (m - 1)
        P[i] = pts[i] + r * (np.cos(a)[:, None] * s + np.sin(a)[:, None] * q); C[i] = c0 + (c1 - c0) * i / (m - 1)
    ag.izgara(P[:, ::-1], C)
def egri(o, a, L, bukul, n=14, z0=0.0, z1=0.0):  # a: açı (y'den sağa), bukul: toplam dönüş
    p = [np.array([o[0], o[1], z0])]
    for i in range(n): b = a + bukul * (i / n); p.append(p[-1] + np.array([math.sin(b) * L / n, math.cos(b) * L / n, (z1 - z0) / n]))
    return np.array(p)
def ara(p, t): i = t * (len(p) - 1); k = min(int(i), len(p) - 2); return p[k] + (p[k + 1] - p[k]) * (i - k), norm(p[k + 1] - p[k])
def oyna(c, k=0.12): return np.clip(c * (1 + u(-k, k)) * np.array([1 + u(-k, k), 1, 1 + u(-k, k) * 0.6]), 0, 1)
def don(v, a): c, s = math.cos(a), math.sin(a); return np.array([v[0] * c + v[1] * s, -v[0] * s + v[1] * c, v[2]])

# --- karolar: yerel koordinat x∈[-w/2,w/2], y∈[0,h], birim=128px ---
def tuy(ag, w, h, cift, c0, c1, sap, pin=11, aci=1.12, sekil=lambda t: (np.sin(np.pi * min(1, 0.16 + t * 0.84)) ** 0.7), sarkma=-0.22, pw=0.34):
    """iki kat tüysü eğrelti yaprağı"""
    rx = egri((0, 0.02 * h), 0.0, h * 0.95, 0.05, 30); boru(ag, rx, 0.05, 0.012, sap, c1 * 0.8)
    for i in range(cift):
        t = 0.06 + 0.93 * (i / (cift - 1)) ** 0.92; p, yo = ara(rx, t); L0 = w * 0.49 * max(0.03, abs(sekil(t))) * u(0.93, 1.0)
        for s in (-1, 1):
            a = s * (aci - 0.45 * t) + u(-0.05, 0.05); L = L0 / math.sin(min(1.45, abs(a))) * 0.97; cz = oyna((c0 * (1 - t) + c1 * t), 0.13)
            px = egri(p[:2], a, L, -s * 0.28, 10, 0.03, L * sarkma + u(-0.05, 0.05)); boru(ag, px, 0.02, 0.006, sap * 0.7 + cz * 0.3, cz, 5)
            n = max(4, int(pin * (0.45 + 0.55 * L0 / (w * 0.49))))
            for j in range(n):
                q = (j + 0.6) / n; o, y2 = ara(px, q); l = h * 0.95 / cift * pw * 1.85 * (1 - q ** 2.2 * 0.82) * u(0.9, 1.08)
                for k in (-1, 1): yaprak(ag, o + np.array([0, 0, u(0, .012)]), don(y2, k * 1.12), l, L / n * 1.18, cz * 0.86, cz * 1.16, P_IGNE, 0.25, -0.2, na=6, nb=3)
def igne_dal(ag, w, h, c0, c1, sap):  # sekoya: yassı iğneli sürgünler, 3 kat
    for kat in range(3):
        z = -0.5 + kat * 0.35; a0 = [(-0.5), 0.5, 0.0][kat]; ana = egri((a0 * 0.25, 0.03), a0 * 0.55, h * [0.86, 0.86, 0.96][kat], -a0 * 0.5, 16, z, z - 0.1); boru(ag, ana, 0.05, 0.015, sap, sap * 1.3)
        for i in range(17):
            t = 0.1 + 0.9 * i / 16; p, y = ara(ana, t); s = -1 if i % 2 else 1; L = w * (0.47 - 0.33 * t) * u(0.8, 1.12) if i < 16 else 0.5
            d = egri(p[:2], math.atan2(y[0], y[1]) + (s * u(0.75, 1.0) if i < 16 else 0), L, -s * 0.35, 12, z, z - 0.25 * L + u(-.1, .1)); boru(ag, d, 0.018, 0.008, sap, c1, 5); cz = oyna(c0, 0.16) * (0.75 + 0.2 * kat); n = int(L * 17)
            for j in range(n):
                q = (j + 0.5) / n; o, y2 = ara(d, q); l = 0.23 * (1 - 0.55 * q ** 3) * min(1, 0.5 + q * 3)
                for k in (-1, 1): yaprak(ag, o, don(y2, k * u(0.8, 1.0)), l * u(.9, 1.1), 0.062, cz, cz * 0.5 + c1 * (0.5 + 0.5 * q), P_IGNE, 0.5, -0.1, na=4, nb=3)
def arokarya_dal(ag, w, h, c0, c1, sap):  # pullu, ip gibi kalın sürgünler yukarı kıvrılır
    for a0, L, z in ((0, .95, .2), (-.42, .84, 0), (.42, .84, .05), (-.8, .62, -.2), (.8, .62, -.25)):
        ana = egri((0, 0.05), a0 * 1.25, h * L, -a0 * 0.75, 20, z, z + 0.1); dal = [(ana, 0.13)]
        for i in range(9):
            t = 0.22 + 0.72 * i / 8; p, y = ara(ana, t); s = -1 if i % 2 else 1; dal.append((egri(p[:2], math.atan2(y[0], y[1]) + s * u(.6, .85), h * u(.2, .32) * (1.15 - t * .6), -s * .6, 9, p[2], p[2] - u(0, .2)), 0.1))
        for d, r in dal:
            Ld = np.linalg.norm(np.diff(d, axis=0), axis=1).sum(); n = int(Ld * 15); cz = oyna(c0, 0.15); boru(ag, d, r * .45, r * .25, sap, c0, 5)
            for j in range(n):
                q = (j + .5) / n; o, y2 = ara(d, q); rr = r * (1 - .45 * q)
                for k in range(5): b = -1.25 + 2.5 * k / 4 + (j % 2) * .3; yaprak(ag, o + np.array([0, 0, .03 * math.cos(b)]), norm(don(y2, b * .8) + np.array([0, 0, .55 * math.cos(b)])), rr * 2.1, rr * .85, cz * .8, cz * .4 + c1 * .6, P_DAMLA, .3, .15, na=4, nb=3)
def cicek_koy(ag, o, R0, c_uc, c_dip, n=9, kat=2, acik=1.0):
    for k in range(kat):
        for i in range(n):
            a = 2 * math.pi * (i + k * .5) / n + u(-.08, .08); d = norm([math.cos(a), math.sin(a), .25 + .55 * k]); yaprak(ag, o + np.array([0, 0, .03 * k]), d, R0 * (1 - .22 * k) * u(.92, 1.06), R0 * .62, c_dip, c_uc * u(.93, 1), P_TAC, .35, .12 * acik, na=12, nb=7)
    for i in range(26): a = i * 2.4; r = R0 * .17 * math.sqrt(i / 26); yaprak(ag, o + np.array([math.cos(a) * r, math.sin(a) * r, .06]), norm([math.cos(a) * .4, math.sin(a) * .4, 1]), R0 * .24, R0 * .05, renk("d9a531"), renk("ffe27a"), P_IGNE, na=4, nb=3)
def yaprak_kume(ag, w, h, n, c0, c1, sap, L=(.55, .8), en=.5, uc=None, cicek=0, damar=.035, dolu=1.0):  # yuvarlak, dolgun yaprak kümesi
    if w < 3:  # yalnız manolya karosunda dal görünür
        for i in range(5): a = -1 + .5 * i; boru(ag, egri((0, .05), a * .55, h * .45, a * .4, 10, -1.3, -1.1), .045, .015, sap, sap * 1.2, 5)
    al = 2.399963
    for i in range(n):
        q = math.sqrt((i + .5) / n); r = q * w * .385 * dolu * (1 + .16 * math.sin(3 * i * al + 1) + u(-.1, .1)); a = i * al; p = np.array([math.cos(a) * r, h * .5 + math.sin(a) * r * h / w, .9 * (1 - q * q) - .75 + u(-.12, .12)]); d = norm(np.array([math.cos(a) * (q + .15) + u(-.75, .75), math.sin(a) * (q + .15) + .3 + u(-.7, .7), .55 * (1 - q) + u(-.15, .1)]))
        l = u(*L) * (1.0 - .12 * q); cz = oyna(c0, .16) * (.62 + .45 * (1 - q) + .1 * u(0, 1)); ck = oyna(c1, .12)
        if uc is not None and u(0, 1) < .13: cz, ck = oyna(c1, .1), oyna(uc, .1)
        yaprak(ag, p - d * l * .3, d, l, l * en, cz, ck, P_YAP, .3, -.22, na=12, nb=7, damar=damar, orta=ck * 1.15, yalpa=u(-.5, .5))
def sikad(ag, w, h, c0, c1, sap):
    rx = egri((0, .02), 0, h * .93, .03, 30); boru(ag, rx, .055, .02, sap, sap)
    for i in range(38):
        t = .07 + .93 * i / 37; p, y = ara(rx, t); L0 = w * .5 * min(1, .35 + t * 3.2) * (1 - max(0, t - .5) ** 2 * 2.6)
        for s in (-1, 1): a = s * (1.12 - .8 * t ** 1.5) + u(-.05, .05); cz = oyna(c0, .12); yaprak(ag, p + np.array([0, 0, .02]), norm(don(np.array([0, 1, 0]), a) + np.array([0, 0, .16])), L0 / math.sin(max(.5, abs(a))) * .95 * u(.95, 1.03), .135, cz, cz * .45 + c1 * .55, P_IGNE, .55, -.12, na=8, nb=5, orta=c1 * 1.1)
def genis_a(ag, w, h, c0, c1, sap):  # tek dev yaprak: fil kulağı
    boru(ag, egri((0, 0), 0, h * .3, 0, 6), .06, .045, sap, sap); f = lambda t: (np.clip(t, 0, 1) ** .42) * (1 - np.clip(t, 0, 1) ** 2.4) ** .75 * 1.12
    yaprak(ag, (0, h * .13, 0), (0, 1, 0), h * .85, w * .97, c0, c1 * .9 + c0 * .1, f, .22, -.1, na=70, nb=41, damar=.035, dalga=.012, orta=c1 * 1.35)
def genis_b(ag, w, h, c0, c1, sap):  # loplu dev yaprak
    boru(ag, egri((0, 0), 0, h * .4, 0, 6), .06, .04, sap, sap)
    for a, L in ((-1.75, .21), (1.75, .21), (-1.2, .24), (1.2, .24), (-.62, .39), (.62, .39), (0, .62)): cz = oyna(c0, .06); yaprak(ag, (0, h * .34, .02 - abs(a) * .03), (math.sin(a), math.cos(a), .02), h * L, h * .19, cz, c1, P_YAP, .16, -.12, na=40, nb=17, damar=.04, dalga=.02, orta=c1 * 1.3)
def atkuyrugu(ag, w, h, c0, c1):
    boru(ag, egri((0, 0), 0, h * .97, .0, 40), .075, .02, c0 * .8, c1); n = 17
    for i in range(n):
        t = .05 + .9 * i / (n - 1); y = h * .97 * t; r = w * .5 * (1 - t * .6) * (.6 + .4 * min(1, t * 5)); boru(ag, [(0, y - .05, .02), (0, y + .05, .02)], .085 * (1 - t * .6), .085 * (1 - t * .6), renk("2f3b1c"), renk("6d7a3a"), 7)
        for k in range(11): b = -1.45 + 2.9 * k / 10 + u(-.06, .06); cz = oyna(c0, .15); boru(ag, egri((0, y), b, r * 1.12 / max(.75, abs(math.sin(b))), -b * .35, 7, .05 * math.cos(b), .1 * math.cos(k * 2.0)), .024, .011, cz, c1, 4)
def ot(ag, w, h, n, c0, c1, en=.085, yay=.75, tohum=0):
    for i in range(n):
        x = (i + .5) / n * 2 - 1; x0 = x * w * .2 + u(-.1, .1); a = x * yay * .75 + u(-.16, .16); L = h * u(.6, 1.0) * (1 - .22 * abs(x)); z = u(-.3, .3); p = egri((x0, -.02), a * .45, L * .95, a * 1.0, 12, z, z); cz = oyna(c0, .16); m = len(p); W = en * u(.8, 1.25)
        t = np.linspace(0, 1, m); T = np.gradient(p, axis=0); S = np.stack([T[:, 1], -T[:, 0], 0 * t], -1); S /= np.linalg.norm(S, axis=1)[:, None] + 1e-9; k = np.array([-1, 0, 1.0])[None, :, None]; ww = (W * (1 - t ** 2.2) * .5 + .006)[:, None, None]
        p[:, 0] = np.clip(p[:, 0], -w * .485, w * .485); p[:, 1] = np.minimum(p[:, 1], h * .985); P = p[:, None] + S[:, None] * k * ww + np.array([0, 0, 1.0]) * (np.abs(k) * ww * .6); g = (t ** .8)[:, None, None]; ag.izgara(P, np.broadcast_to((cz * .75) * (1 - g) + (c1 * u(.85, 1.1)) * g, P.shape))
        if tohum and i % tohum == 0:
            for j in range(9): q = .74 + .25 * j / 8; o, y = ara(p, q); yaprak(ag, o + np.array([0, 0, .05]), don(y, (-1) ** j * .5), .13, .06, renk("b08d4a"), renk("e6cf8c"), P_YAP, na=4, nb=3)
def sarmasik(ag, w, h, c0, c1, sap):
    for x0, b in ((-.25, .5), (.2, -.5)):
        p = np.array([[x0 + .28 * math.sin(i * .5 + b * 4), h * (1 - i / 39), 0] for i in range(40)]); boru(ag, p, .03, .015, sap, c0, 5)
        for i in range(34): t = (i + .5) / 34; o, y = ara(p, t); s = -1 if i % 2 else 1; cz = oyna(c0, .16); l = u(.46, .64) * (1 - .4 * t); yaprak(ag, o + np.array([0, 0, u(0, .15)]), norm([s * u(.5, .9), -u(.4, .9), .12]), min(l, w * .5 - abs(o[0]) + .15), l * .72, cz, oyna(c1, .1), P_DAMLA, .22, -.2, na=10, nb=7, damar=.03, orta=c1 * 1.2)
def yosun(ag, w, h, c0, c1):  # yerde yayılan küçük yapraklılar, üstten
    for i in range(70):
        q = math.sqrt((i + .5) / 70); a = i * 2.4; o = np.array([math.cos(a) * q * w * .4, h / 2 + math.sin(a) * q * h * .4, .3 * (1 - q)]); cz = oyna(c0, .18) * (1.05 - .3 * q)
        for b in (0, 2.1, 4.2): yaprak(ag, o, norm([math.cos(a + b), math.sin(a + b), .3]), .2, .15, cz * .8, c1 * u(.8, 1.05), P_DAMLA, .3, -.15, na=6, nb=5)
def lif(ag, w, h):  # eğrelti ağacı/sikad gövdesi: üst üste kesik yaprak sapları (karoyu tam doldurur)
    for j in range(17):
        for i in range(-1, 9): x = -w / 2 + (i + (j % 2) * .5 + .25) * w / 8; cz = oyna(renk("8c6a48"), .22); yaprak(ag, (x, -.3 + j * h / 15, -.1), (u(-.1, .1), 1, .32), .42, .3, cz * .45, cz * 1.25, P_DAMLA, -.3, .2, na=7, nb=5)
    ag.izgara(np.array([[[-w, -.5, -.2], [w, -.5, -.2]], [[-w, h + .5, -.2], [w, h + .5, -.2]]], float), np.ones((2, 2, 3)) * renk("3a281a"))

G = renk
YAP = {
 'sekoya': lambda a, w, h: igne_dal(a, w, h, G("3f7036"), G("8db653"), G("6b4a2e")),
 'arokarya': lambda a, w, h: arokarya_dal(a, w, h, G("3a6a40"), G("86ab5c"), G("5d4630")),
 'yapdal': lambda a, w, h: yaprak_kume(a, w, h, 170, G("477a31"), G("86b049"), G("5a4227"), (.42, .62), .5, damar=.02),
 'calidal': lambda a, w, h: yaprak_kume(a, w, h, 170, G("578f35"), G("98c652"), G("6a4a2a"), (.44, .64), .6, uc=G("ffd98a"), damar=.03),
 'agacegr': lambda a, w, h: tuy(a, w, h, 24, G("4d8a35"), G("9cc850"), G("6d5a2c"), 12),
 'egreltiA': lambda a, w, h: tuy(a, w, h, 23, G("4f9237"), G("a4d052"), G("7a6a35"), 9, aci=1.2, sekil=lambda t: max(0, 1 - t) ** .75 * min(1, .55 + t * 3) + .09, pw=.38),
 'egreltiB': lambda a, w, h: tuy(a, w, h, 15, G("558634"), G("a2ba50"), G("8a6c35"), 9, aci=1.15, pw=.4),
 'sarmasik': lambda a, w, h: sarmasik(a, w, h, G("3f7a34"), G("86b84c"), G("5a4528")),
 'atkuyruk': lambda a, w, h: atkuyrugu(a, w, h, G("4f8a45"), G("9ac763")),
 'sikad': lambda a, w, h: sikad(a, w, h, G("35703c"), G("7fae4d"), G("8a7a3c")),
 'genisA': lambda a, w, h: genis_a(a, w, h, G("3d8040"), G("86bd55"), G("7f8f45")),
 'genisB': lambda a, w, h: genis_b(a, w, h, G("4c8638"), G("9cc251"), G("9a5a45")),
 'otA': lambda a, w, h: ot(a, w, h, 52, G("4e8030"), G("a6c858"), .1),
 'otB': lambda a, w, h: ot(a, w, h, 40, G("5c7a34"), G("b0ad5c"), .07, .9, 3),
 'cicek': lambda a, w, h: cicek_koy(a, np.array([0, h / 2, 0]), .9, G("fff6ea"), G("f3a7b6"), 7, 2),
 'yosun': lambda a, w, h: yosun(a, w, h, G("4b8432"), G("9ccb55")),
 'manolya': lambda a, w, h: yaprak_kume(a, w, h, 26, G("2f6a38"), G("77a851"), G("5a4227"), (.6, .8), .42),
 'lif': lambda a, w, h: lif(a, w, h),
}
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def malz(ad, normal):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new("ShaderNodeOutputMaterial")
    if normal:
        g = t.nodes.new("ShaderNodeNewGeometry"); e = t.nodes.new("ShaderNodeEmission"); v = t.nodes.new("ShaderNodeVectorMath"); v.operation = "MULTIPLY_ADD"; v.inputs[1].default_value = (.5, .5, .5); v.inputs[2].default_value = (.5, .5, .5)
        t.links.new(g.outputs["Normal"], v.inputs[0]); t.links.new(v.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
    else:
        a = t.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"; d = t.nodes.new("ShaderNodeBsdfDiffuse"); t.links.new(a.outputs[0], d.inputs[0]); t.links.new(d.outputs[0], o.inputs[0])
    return m
MR, MN = malz("r", False), malz("n", True)
for ad, (x, y, w, h) in KARO.items():
    if ad not in YAP: continue
    ag = Ag(); YAP[ad](ag, w - .12, h - .12); V = np.concatenate(ag.v); F = np.concatenate(ag.f); C = np.concatenate(ag.c)
    pay = 0 if ad == 'lif' else .04
    V[:, 0] = np.clip(V[:, 0], -w / 2 + pay, w / 2 - pay) + x + w / 2; V[:, 1] = np.clip(V[:, 1] + .06, 0, h - pay) + y
    me = bpy.data.meshes.new(ad); me.vertices.add(len(V)); me.vertices.foreach_set("co", V.ravel().astype("f")); me.loops.add(F.size); me.loops.foreach_set("vertex_index", F.ravel().astype("i")); me.polygons.add(len(F)); me.polygons.foreach_set("loop_start", np.arange(0, F.size, 4, dtype="i")); me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.ones(len(F), bool)); at = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", np.concatenate([np.clip(C, 0, 1), np.ones((len(C), 1))], 1).ravel().astype("f")); me.materials.append(MR)
    sc.collection.objects.link(bpy.data.objects.new(ad, me)); print(ad, len(F))
cam = bpy.data.cameras.new("k"); cam.type = "ORTHO"; cam.ortho_scale = 16; co = bpy.data.objects.new("k", cam); co.location = (8, 8, 20); sc.collection.objects.link(co); sc.camera = co
wo = bpy.data.worlds.new("w"); sc.world = wo; wo.use_nodes = True
bg = next((n for n in wo.node_tree.nodes if n.type == "BACKGROUND"), None)
if bg is None: bg = wo.node_tree.nodes.new("ShaderNodeBackground"); ow = wo.node_tree.nodes.new("ShaderNodeOutputWorld"); wo.node_tree.links.new(bg.outputs[0], ow.inputs[0])
bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1
sc.render.engine = "CYCLES"; pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.get_devices(); [setattr(d, "use", True) for d in pr.devices]
sc.cycles.device = "GPU"; sc.cycles.samples = 64; sc.cycles.max_bounces = 3; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 4096; sc.cycles.filter_width = 1.0
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.color_depth = "8"
sc.view_settings.view_transform = "Standard"; sc.render.filepath = CIK + r"\renk_ham.png"; bpy.ops.render.render(write_still=True)
for o in sc.objects:
    if o.type == "MESH": o.data.materials[0] = MN
sc.view_settings.view_transform = "Raw"; sc.cycles.samples = 16; sc.render.filepath = CIK + r"\normal_ham.png"; bpy.ops.render.render(write_still=True)
