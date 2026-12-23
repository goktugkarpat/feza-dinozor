"""Dekor dokuları (hepsi burada hesapla üretilir, dışarıdan resim yok): 5 döşenebilir katman, 1024x1024.
Çıktı: <atolye>/dekor/renk.png ve norm.png (1024x5120; RG = normal, B = pürüz) + önizleme. python tools/dekor/dokular.py [katman...]"""
import os, sys, numpy as np
from PIL import Image, ImageFilter
CIK = r"C:\Users\gktgk\dino-atolye\dekor"; N = 2048; S = 1024
rng = np.random.default_rng(7)
U, V = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N)
U = U.astype(np.float32); V = V.astype(np.float32)
def yum(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def perlin(u, v, fu, fv, tohum):
    r = np.random.default_rng(tohum); g = r.uniform(0, 2 * np.pi, (fv, fu)).astype(np.float32); gx, gy = np.cos(g), np.sin(g)
    x = u * fu; y = v * fv; xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); xf = x - xi; yf = y - yi
    def d(i, j): a = (yi + j) % fv, (xi + i) % fu; return gx[a] * (xf - i) + gy[a] * (yf - j)
    s = xf ** 3 * (xf * (xf * 6 - 15) + 10); t = yf ** 3 * (yf * (yf * 6 - 15) + 10)
    return ((d(0, 0) * (1 - s) + d(1, 0) * s) * (1 - t) + (d(0, 1) * (1 - s) + d(1, 1) * s) * t) * 1.5
def fbm(u, v, fu, fv, okt, tohum, k=.5):
    o = 0; a = 1; n = 0
    for i in range(okt): o = o + a * perlin(u, v, fu * 2 ** i, fv * 2 ** i, tohum + i); n += a; a *= k
    return o / n
def worley(u, v, fu, fv, tohum, jit=.9):
    r = np.random.default_rng(tohum); jx = r.random((fv, fu)).astype(np.float32) * jit; jy = r.random((fv, fu)).astype(np.float32) * jit; kim = r.random((fv, fu)).astype(np.float32)
    x = u * fu; y = v * fv; xi = np.floor(x).astype(int); yi = np.floor(y).astype(int)
    f1 = np.full(x.shape, 9., np.float32); f2 = f1.copy(); k = np.zeros_like(f1)
    for j in (-1, 0, 1):
        for i in (-1, 0, 1):
            a = (yi + j) % fv, (xi + i) % fu; d = np.hypot(xi + i + jx[a] - x, yi + j + jy[a] - y).astype(np.float32)
            y1 = d < f1; f2 = np.where(y1, f1, np.minimum(f2, d)); k = np.where(y1, kim[a], k); f1 = np.where(y1, d, f1)
    return f1, f2, k
def bul(a, r):
    """periyodik bulanıklık (FFT gauss)"""
    fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2)), a.shape).astype(np.float32)
def renk(h):  return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
def rampa(t, *r):
    """t 0..1 → renkler (eşit aralık)"""
    r = np.array([renk(c) if isinstance(c, str) else c for c in r]); t = np.clip(t, 0, 1) * (len(r) - 1); i = np.minimum(t.astype(int), len(r) - 2); f = (t - i)[..., None]
    return r[i] * (1 - f) + r[i + 1] * f
def kar(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]
def bitir(ad, c, h, puruz, guc):
    """h: yükseklik (doku birimi piksel ölçekli). Oyuk karartması (kavite) + normal."""
    kav = np.clip((h - bul(h, 14)) / (h.std() + 1e-6), -2.2, 1.6) * .10 + np.clip((h - bul(h, 60)) / (h.std() + 1e-6), -2, 1.5) * .09
    c = np.clip(c * (1 + kav)[..., None], 0, 1)
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * guc * N / 2; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * guc * N / 2
    n = np.stack([-dx, -dy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    p = np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, np.clip(puruz, .05, 1)], -1)
    def kuc(a): return a.reshape(S, 2, S, 2, 3).mean((1, 3))
    C = Image.fromarray((kuc(c) * 255 + .5).astype(np.uint8)); P = Image.fromarray((kuc(p) * 255 + .5).astype(np.uint8))
    C.save(f"{CIK}/k_{ad}_renk.png"); P.save(f"{CIK}/k_{ad}_norm.png")
    # önizleme: basit ışık, 2x1 döşeli
    l = np.array([-.5, -.55, .67]); sh = np.clip((n * l).sum(-1), 0, 1) * 1.25 + .25; o = Image.fromarray((kuc(np.clip(c * sh[..., None], 0, 1)) * 255).astype(np.uint8))
    w = Image.new("RGB", (S * 2, S)); w.paste(o, (0, 0)); w.paste(o, (S, 0)); w.save(f"{CIK}/on_{ad}.png"); print(ad, "tamam", flush=True)

def kabuk():
    wu = U + .10 * fbm(U, V, 3, 5, 4, 11); wv = V + .050 * fbm(U, V, 3, 4, 5, 21)
    f1, f2, k = worley(wu, wv, 4, 14, 31); lev = yum(.02, .40, f2 - f1 + .30 * yum(.02, .35, fbm(U, V, 5, 9, 3, 35)))            # büyük levhalar (u boyunca uzun)
    g1, g2, k2 = worley(wu + .02 * k, wv, 16, 30, 41); cat = yum(.0, .22, g2 - g1)   # levha içi çatlak
    lif = fbm(wu, wv, 6, 90, 4, 51); ince = fbm(U, V, 40, 60, 4, 61)
    pul = np.abs(perlin(wu, wv, 9, 40, 71))
    h = .55 * lev ** .7 + .12 * lev * (k - .5) + .15 * cat * lev + .10 * lif + .05 * ince + .08 * pul * lev
    t = .15 + .55 * lev * (.55 + .45 * cat) + .22 * lif + .25 * (k2 - .5) * lev + .12 * ince
    c = rampa(t, '1d130d', '3a281b', '5e4633', '7d6650', '9a8871')
    kizil = yum(.1, .5, fbm(U, V, 4, 5, 4, 81)); c = kar(c, c * np.array([1.18, .93, .72]), kizil * .7)
    lik = yum(.28, .42, fbm(U, V, 9, 9, 5, 91) + .15 * (lev - .6)) * lev; c = kar(c, rampa(.5 + ince, '7f8f74', 'a3b197', 'b9c4a8'), lik * .55)
    bitir('kabuk', c, h * .030, .93 - .12 * lev - .05 * lik, 1.0)
def icodun():
    w1 = fbm(U, V, 2, 3, 4, 111); w2 = fbm(U, V, 5, 8, 3, 121)
    wv = V + .045 * w1 + .010 * w2
    # budaklar: lifler çevresinden dolanır
    bud = np.zeros_like(U)
    for (bu, bv, r) in [(.22, .3, .035), (.71, .78, .045), (.55, .12, .022)]:
        dx = (U - bu + .5) % 1 - .5; dy = (V - bv + .5) % 1 - .5; d2 = (dx / 2.2) ** 2 + dy ** 2; wv = wv + dy * np.exp(-d2 / (2 * (r * 1.7) ** 2)) * -.62; bud = np.maximum(bud, np.exp(-d2 / (2 * r * r)))
    lif = fbm(U, wv, 2, 48, 5, 131, .62); lif2 = fbm(U + .1 * w2, wv, 5, 160, 3, 141, .6)
    halka = .5 + .5 * np.sin(2 * np.pi * (wv * 14 + .8 * w2))
    f1, f2, k = worley(U + .05 * w2, wv, 3, 15, 151); yar = 1 - yum(.0, .10, f2 - f1)       # uzun derin yarıklar
    yar *= yum(-.25, .25, perlin(U, V, 3, 7, 161) + .1)
    kup = 1 - yum(0, .09, (lambda a: a[1] - a[0])(worley(U + .03 * w1, wv, 9, 16, 171))); cur = yum(.05, .4, fbm(U, V, 2, 2, 4, 181))
    kup *= cur                                                             # çürümüş küpük parçalar
    h = .30 * lif + .13 * lif2 + .10 * halka - .75 * yar - .30 * kup + .25 * (k - .5) + .25 * bud - .1 * cur
    t = .52 + .42 * lif + .16 * lif2 + .13 * (halka - .5) + .30 * (k - .5) - .55 * yar - .28 * kup
    c = rampa(t, '1c0f08', '4a2a15', '7e4f29', 'a87442', 'c99a62', 'dbb681')
    c = kar(c, c * np.array([.72, .68, .66]), cur * .55); c = kar(c, renk('3a2010') * np.ones_like(c), yum(.45, .95, bud) * .75)
    gri = yum(.15, .45, fbm(U, V, 3, 6, 4, 191)); g = c.mean(-1, keepdims=True); c = kar(c, g * np.array([1.05, .98, .86]), gri * .45)
    bitir('icodun', c, h * .022, .80 + .12 * cur - .10 * lif, 1.0)
def kaya():
    wu = U + .10 * fbm(U, V, 3, 3, 6, 211, .6); wv = V + .10 * fbm(U, V, 3, 3, 6, 221, .6)
    iri = fbm(U, V, 2, 2, 6, 231, .52); orta = fbm(wu, wv, 7, 7, 5, 241, .55); tan = fbm(U, V, 70, 70, 4, 251, .7)
    f1, f2, k = worley(wu, wv, 4, 5, 261); f = f2 - f1; cat = (1 - yum(0, .05, f)) * yum(-.1, .2, perlin(U, V, 4, 4, 271))
    g1, g2, k2 = worley(wu, wv, 13, 11, 281); yuz = np.clip(g1, 0, 1); cukur = yum(.32, .1, worley(U, V, 34, 34, 291)[0]) * yum(0, .3, orta + .1)
    ridge = 1 - np.abs(orta) * 2
    h = .8 * iri + .55 * orta + .20 * yuz + .12 * ridge + .10 * tan - .30 * cat - .12 * cukur + .16 * (k - .5) * yum(0, .1, f)
    t = .5 + .35 * iri + .33 * orta + .18 * tan + .22 * (k2 - .5) - .4 * cat - .2 * cukur
    c = rampa(t, '37342f', '5b574f', '7f7a6f', '9d978a', 'b9b3a4')
    c = kar(c, c * np.array([1.13, .97, .80]), yum(.0, .45, fbm(U, V, 3, 4, 5, 301)) * .8)
    lb = fbm(wu, wv, 6, 6, 5, 311, .6); l1 = yum(.20, .28, lb); l2 = yum(.24, .31, fbm(wv, wu, 8, 8, 5, 321, .6))
    c = kar(c, rampa(.5 + tan, 'a9b39a', 'c6cdb4'), l1 * .55); c = kar(c, rampa(.5 + tan, 'b58a45', 'd1a95d'), l2 * .4)
    bitir('kaya', c, h * .026, .88 - .1 * tan - .05 * l1, 1.0)
def serp(h, c, x, y, aci, boy, en, z, r1, r2, tur, kivrim=0.):
    """yükseklik-sıralı küçük parça (yaprak/dal/yosun ucu) bas; periyodik"""
    R = int(boy * .5 * 1.1 + 2); xi, yi = int(x), int(y); a = np.arange(-R, R + 1); X, Y = np.meshgrid(a + xi - x, a + yi - y)
    ca, sa = np.cos(aci), np.sin(aci); p = (X * ca + Y * sa) / (boy * .5); q = (-X * sa + Y * ca) / (en * .5) + kivrim * p * p * boy / en
    if tur == 'yaprak': g = np.maximum(0, 1 - p * p) ** .8 * (1 - .35 * p); m = np.abs(q) < g; yk = z + en * (.28 * np.abs(q) ** 1.3 - .10 * (np.abs(q) < .07) + .10 * p + .06 * np.sin((p * 9 + np.abs(q) * 5)))
    else: g = 1 - .35 * (p + 1) * .5; m = (np.abs(q) < g) & (np.abs(p) < 1); yk = z + en * .5 * np.sqrt(np.clip(1 - (q / g) ** 2, 0, 1)) + (en * .25 * p if tur == 'uc' else 0)
    iy = (yi + a) % N; ix = (xi + a) % N; ii = np.ix_(iy, ix); eski = h[ii]; m &= yk > eski
    if not m.any(): return
    h[ii] = np.where(m, yk, eski); t = np.clip(.5 + .5 * p + .12 * np.sin(p * 23) * (tur == 'yaprak'), 0, 1)[..., None]; k = r1 * (1 - t) + r2 * t
    if tur == 'yaprak': k = k * (1 - .28 * (np.abs(q) < .07))[..., None]
    c[ii] = np.where(m[..., None], k, c[ii])
def dokuntu():
    n = fbm(U, V, 4, 4, 6, 411, .55); ti = fbm(U, V, 60, 60, 4, 421, .7); h = (30 * n + 16 * ti).astype(np.float32)
    c = rampa(.45 + .5 * n + .4 * ti, '20150d', '3a281a', '57402b', '6f5638').astype(np.float32)
    pal = [('5a3a1e', '7d5429'), ('8a5a28', 'b07d3c'), ('6f4522', '9c6430'), ('a07a42', 'c6a160'), ('4c3420', '6a4b2e'), ('6c6a35', '8f8c48'), ('8d4b25', 'b0652f')]
    r = rng
    for kat in range(3):
        for i in range([900, 750, 420][kat]):
            x, y = r.random(2) * N; b = r.uniform(80, 210); p = pal[r.integers(len(pal))]; s = r.uniform(.7, 1.12) * (.72 + .14 * kat)
            serp(h, c, x, y, r.uniform(0, 6.3), b, b * r.uniform(.28, .46), 30 * n[int(y), int(x)] + kat * 13 + r.uniform(-6, 12), renk(p[0]) * s, renk(p[1]) * s, 'yaprak', r.uniform(-.12, .12))
        for i in range([90, 60, 40][kat]):
            x, y = r.random(2) * N; b = r.uniform(120, 420); s = r.uniform(.7, 1.1); serp(h, c, x, y, r.uniform(0, 6.3), b, r.uniform(7, 18), 24 + kat * 13, renk('4b3524') * s, renk('7a5f45') * s, 'dal', r.uniform(-.05, .05))
    h = bul(h, 1.2); bitir('dokuntu', c, h / N * .62, .88 - .08 * ti, 1.0)
def yosun():
    n = fbm(U, V, 5, 5, 4, 511, .5); h = (70 * n).astype(np.float32); c = (rampa(.4 + .6 * n, '1a2409', '2c3a10') * 1.).astype(np.float32); r = rng
    ton = fbm(U, V, 4, 4, 4, 521)
    for kat in range(5):
        for i in range(2600):
            x, y = r.random(2) * N; ii = int(y), int(x); z0 = 70 * n[ii] + kat * 9; a0 = r.uniform(0, 6.3); t = np.clip(.12 + .15 * kat + ton[ii] * .5 + r.uniform(-.13, .13), 0, 1)
            r1 = rampa(np.array(t * .75), '2b390d', '4a5f14', '6d8420', '93a636'); r2 = rampa(np.array(t), '4a6015', '71891f', '9bad3a', 'c3c961')
            for q in range(r.integers(4, 7)):
                a = a0 + q * 6.283 / 5 + r.uniform(-.4, .4); b = r.uniform(20, 42); serp(h, c, (x + np.cos(a) * b * .5) % N, (y + np.sin(a) * b * .5) % N, a, b, r.uniform(7, 11), z0 + r.uniform(-4, 6), r1, r2, 'uc')
    h = bul(h, 1.0); bitir('yosun', c, h / N * .55, np.full_like(U, .94), 1.0)
HEP = dict(kabuk=kabuk, icodun=icodun, kaya=kaya, dokuntu=dokuntu, yosun=yosun)
if __name__ == "__main__":
    for a in sys.argv[1:] or HEP: HEP[a]()
    if all(os.path.exists(f"{CIK}/k_{a}_renk.png") for a in HEP):
        for t in ("renk", "norm"):
            w = Image.new("RGB", (S, S * 5)); [w.paste(Image.open(f"{CIK}/k_{a}_{t}.png"), (0, S * i)) for i, a in enumerate(HEP)]; w.save(f"{CIK}/{t}.png")
