"""Dekor dokularını çizgi roman tarzında boyar (düz renk + 2-3 ton fırça gölgesi + değişken kalınlıkta mürekkep) ve model/dekor.js'e koyar.
python dekor_atlas.py <glb.py klasörü>   (glb.py = S\\dino)"""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dekor')); sys.path.insert(0, sys.argv[1])
from dokular import perlin, fbm, worley, bul, serp, yum, N, S, U, V
MUR = np.array([0x2a, 0x17, 0x22], np.float32) / 255
def r(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
def boya(c, m, renk): m = m[..., None]; return c * (1 - m) + renk * m
def kes(t, x, g=.012): return yum(x - g, x + g, t)          # keskin ama tırtıksız basamak
def kaydir(a, du, dv): return np.roll(a, (int(dv * N), int(du * N)), (0, 1))
def tabaka(t, koyu, orta, acik, a=-.12, b=.16):
    c = np.zeros(t.shape + (3,), np.float32) + r(koyu); c = boya(c, kes(t, a), r(orta)); return boya(c, kes(t, b), r(acik))
def catlak(f1f2, kalin, tohum, var=.9):
    """f2-f1 sınırlarından değişken kalınlıkta mürekkep çizgisi"""
    w = kalin * np.clip(1 + var * 2.2 * fbm(U, V, 7, 7, 2, tohum), .12, 2.2)
    return 1 - yum(w * .75, w * 1.15, f1f2)

def kabuk():
    wu = U + .07 * fbm(U, V, 3, 4, 3, 11); wv = V + .045 * fbm(U, V, 3, 4, 3, 21)
    f1, f2, k = worley(wu, wv, 3, 9, 31); e = f2 - f1
    firca = fbm(wu, wv, 4, 16, 3, 51) + .5 * (k - .5)
    c = tabaka(firca, '9c4f2c', 'bd6a34', 'd5873f', -.14, .14)
    cizgi = catlak(e, .075, 61)
    golge = np.clip(kaydir(cizgi, 0, .016) - cizgi, 0, 1); isik = np.clip(kaydir(cizgi, 0, -.014) - cizgi - golge, 0, 1)   # oluğun altı koyu, üstü ışıklı
    c = boya(c, golge, r('7a3826')); c = boya(c, isik * .9, r('eba65a'))
    g1, g2, k2 = worley(wu + .03, wv, 7, 24, 41); ince = catlak(g2 - g1, .035, 71, 1.2) * kes(fbm(U, V, 5, 8, 2, 81), .08, .05)
    c = boya(c, ince, r('5e2a22')); c = boya(c, cizgi, MUR)
    return c, 1 - bul(cizgi, 9), .012
def icodun():
    wv = V + .040 * fbm(U, V, 2, 3, 3, 111) + .008 * fbm(U, V, 6, 8, 2, 121)
    bud = np.zeros_like(U); halkalar = np.zeros_like(U)
    for (bu, bv, ra) in [(.22, .31, .034), (.71, .78, .042), (.56, .12, .022)]:
        dx = (U - bu + .5) % 1 - .5; dy = (V - bv + .5) % 1 - .5; d = np.sqrt((dx / 2.0) ** 2 + dy ** 2)
        wv = wv - dy * np.exp(-(d / (ra * 1.9)) ** 2) * .62; bud = np.maximum(bud, 1 - yum(ra * .9, ra * 1.1, d))
        halkalar = np.maximum(halkalar, (1 - yum(.0016, .0034, np.abs(d - ra))) + (1 - yum(.001, .0028, np.abs(d - ra * .55))))
    firca = fbm(U, wv, 2, 9, 3, 131)
    c = tabaka(firca, 'b06a34', 'cf8a45', 'e6a95a', -.1, .15)
    s = wv * 13 + .9 * fbm(U, V, 3, 5, 2, 141)
    kalin = np.clip(.07 + .22 * fbm(U, wv, 3, 13, 2, 151), .006, .2)
    lif = (1 - yum(kalin * .6, kalin, np.abs((s % 1) - .5))) * kes(fbm(U, wv, 3, 11, 2, 161), -.08, .04)
    f1, f2, k = worley(U + .03 * fbm(U, V, 4, 4, 2, 5), wv, 3, 13, 171); yar = catlak(f2 - f1, .05, 181) * kes(perlin(U, V, 3, 6, 191), .05, .06)
    c = boya(c, np.clip(kaydir(yar, 0, -.012) - yar, 0, 1) * .9, r('ffd488'))
    c = boya(c, lif, r('8a4630')); c = boya(c, bud, r('9a5230')); c = boya(c, np.clip(halkalar, 0, 1), MUR); c = boya(c, yar, MUR)
    return c, 1 - bul(yar, 8), .010
def kaya():
    wu = U + .06 * fbm(U, V, 3, 3, 3, 211); wv = V + .06 * fbm(U, V, 3, 3, 3, 221)
    f1, f2, k = worley(wu, wv, 4, 4, 261)
    c = tabaka(fbm(wu, wv, 3, 3, 3, 231) + .55 * (k - .5), '8c8ea6', 'aab0c2', 'cfd4de', -.13, .13)
    cat = catlak(f2 - f1, .040, 271, 1.0) * kes(perlin(U, V, 4, 4, 281), -.02, .08)
    c = boya(c, np.clip(kaydir(cat, -.010, -.014) - cat, 0, 1), r('eef2fa')); c = boya(c, np.clip(kaydir(cat, .006, .012) - cat, 0, 1), r('77748f'))
    # sıcak leke ve seyrek tarama
    c = boya(c, kes(fbm(wv, wu, 3, 3, 3, 301), .24) * .55, r('c9a9b8'))
    tara = (1 - yum(.10, .17, np.abs(((U + V) * 46) % 1 - .5))) * kes(-fbm(wu, wv, 3, 3, 2, 311), .2, .04)
    c = boya(c, tara * .5, r('4d4a72'))
    g1, g2, k2 = worley(U, V, 15, 15, 321); nokta = (1 - yum(.07, .10, g1)) * (k2 > .84); c = boya(c, nokta * .8, r('6a7099'))
    c = boya(c, cat, MUR)
    return c, 1 - bul(cat, 9) + .2 * fbm(U, V, 3, 3, 2, 231), .012
def dokuntu():
    n = fbm(U, V, 4, 4, 3, 411); c = tabaka(n, 'a8713f', 'c28b4c', 'd8a45e', -.12, .14).astype(np.float32); h = (20 * n).astype(np.float32)
    rg = np.random.default_rng(5)
    pal = [('e8a234', 'ffd052'), ('d9622f', 'f58a3c'), ('5fae3c', '9ada50'), ('c94a3c', 'ee6a52'), ('b9822f', 'ddaa48')]
    for kat in range(2):
        for i in range([230, 170][kat]):
            x, y = rg.random(2) * N; b = rg.uniform(130, 230); p = pal[rg.integers(len(pal))]; a = rg.uniform(0, 6.3); en = b * rg.uniform(.38, .52); kv = rg.uniform(-.12, .12); z = 40 + kat * 40 + i * .12
            serp(h, c, x, y, a, b + 16, en + 16, z, MUR, MUR, 'yaprak', kv); serp(h, c, x, y, a, b, en, z + 30 + en * .3, r(p[0]), r(p[1]), 'yaprak', kv)
    return c, bul(h, 6) / 200, .012
def yosun():
    wu = U + .02 * fbm(U, V, 8, 8, 2, 511); wv = V + .02 * fbm(U, V, 8, 8, 2, 521)
    c = tabaka(fbm(wu, wv, 4, 4, 3, 531), '4f9e3a', '6fc23e', '9be04a', -.11, .10)
    f1, f2, k = worley(wu, wv, 11, 11, 541)
    dv = kaydir(f1, 0, .012)
    ay = (1 - yum(.022, .05, np.abs(f1 - .40))) * kes(f1 - dv, .012, .008)  # tutamların alt yayı
    c = boya(c, (1 - yum(.14, .2, kaydir(f1, .006, .012))) * (k > .45), r('c6f266')); c = boya(c, ay * kes(k, .25, .02), r('2c6b33'))
    g1, g2, k2 = worley(wu, wv, 9, 9, 551); cicek = (1 - yum(.085, .11, g1)) * (k2 > .9); c = boya(c, (1 - yum(.13, .155, g1)) * (k2 > .9), MUR); c = boya(c, cicek, r('fff2a0'))
    return c, .5 * bul(1 - yum(0, .5, f1), 6), .008

def kuc(a): return a.reshape(S, N // S, S, N // S, -1).mean((1, 3))
C = Image.new('RGB', (S, S * 5)); P = Image.new('RGB', (S, S * 5))
for i, (fn, puruz) in enumerate([(kabuk, .93), (icodun, .85), (kaya, .88), (dokuntu, .92), (yosun, .95)]):
    c, h, guc = fn(); h = bul(h.astype(np.float32), 3)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * guc * N / 2; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * guc * N / 2
    n = np.stack([-dx, -dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    p = np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, np.full_like(h, puruz)], -1)
    C.paste(Image.fromarray((np.clip(kuc(c), 0, 1) * 255 + .5).astype(np.uint8)), (0, S * i)); P.paste(Image.fromarray((np.clip(kuc(p), 0, 1) * 255 + .5).astype(np.uint8)), (0, S * i)); print(fn.__name__, flush=True)
from glb import oku, yaz
g = oku('dekor'); g.resim_koy(0, C, 90); g.resim_koy(1, P, 90); print('bayt', yaz(g, 'dekor'))
h = os.path.join(sys.argv[1], 'gecici', 'dekor'); C.save(os.path.join(h, 'doku_0.png')); P.save(os.path.join(h, 'doku_1.png'))
C.resize((410, 2048)).save(os.path.join(sys.argv[1], 'ss', 'dekor_atlas_yeni.jpg'))
