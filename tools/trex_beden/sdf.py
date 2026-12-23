"""Küçük SDF heykel kitaplığı (numpy). Eksen: three.js (x sol, y yukarı, z ileri). Yalnız x>=0 yarısı hesaplanır, sonra aynalanır."""
import numpy as np
F = np.float32
class Izgara:
    def __init__(s, h, x1=1.35, y0=-0.05, y1=5.8, z0=-7.6, z1=5.6):
        s.h = h; s.x = np.arange(0, x1, h, dtype=F); s.y = np.arange(y0, y1, h, dtype=F); s.z = np.arange(z0, z1, h, dtype=F)
        s.D = np.full((len(s.x), len(s.y), len(s.z)), 1.0, F)
    def kutu(s, lo, hi):
        r = []
        for a, l, u in zip((s.x, s.y, s.z), lo, hi):
            i = max(0, int(np.searchsorted(a, l)) - 1); j = min(len(a), int(np.searchsorted(a, u)) + 1); r.append(slice(i, max(j, i + 2)))
        return tuple(r)
    def P(s, k): return s.x[k[0]][:, None, None], s.y[k[1]][None, :, None], s.z[k[2]][None, None, :]
    def ekle(s, lo, hi, fn, k=0.05, pay=None):
        """smooth union"""
        pay = pay if pay is not None else k + 3 * s.h
        b = s.kutu([l - pay for l in lo], [u + pay for u in hi]); d = fn(*s.P(b)); s.D[b] = smin(s.D[b], d, k)
    def oy(s, lo, hi, fn, k=0.05):
        """smooth çıkarma"""
        pay = k + 3 * s.h; b = s.kutu([l - pay for l in lo], [u + pay for u in hi]); d = fn(*s.P(b)); s.D[b] = -smin(-s.D[b], d, k)
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return (np.minimum(a, b) - h * h * h * k * (1 / 6.0)).astype(F)
def pchip(xs, ys, x):
    xs = np.asarray(xs, float); ys = np.asarray(ys, float); h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros_like(ys)
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0:
            w1 = 2 * h[i] + h[i - 1]; w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    x = np.clip(np.asarray(x, float), xs[0], xs[-1]); i = np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2); t = (x - xs[i]) / h[i]
    return ((1 + 2 * t) * (1 - t) ** 2 * ys[i] + t * (1 - t) ** 2 * h[i] * m[i] + t * t * (3 - 2 * t) * ys[i + 1] + t * t * (t - 1) * h[i] * m[i + 1]).astype(F)
def yumusak(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
def loft(T, h):
    """T satırı: z, üst, alt, yarıGenişlik, enGenişYer(0-1), üstÜs, altÜs. z boyunca kesitler → yaklaşık uzaklık."""
    T = np.array(T, float); Z = T[:, 0]
    def f(X, Y, z):
        zz = z.ravel(); c = [pchip(Z, T[:, i], zz)[None, None, :] for i in range(1, 7)]; ust, alt, W, s, pu, pl = c
        yc = alt + (ust - alt) * s; dy = Y - yc; yuk = np.where(dy > 0, ust - yc, yc - alt); p = np.where(dy > 0, pu, pl)
        a = np.maximum(X, 1e-4) / W; b = np.maximum(np.abs(dy), 1e-4) / yuk
        n = (a ** p + b ** p) ** (1 / p)
        # analitik eğim (kesit içinde) ile uzaklığa çevir
        gx = (a ** (p - 1)) / W; gy = (b ** (p - 1)) / yuk; g = np.sqrt(gx * gx + gy * gy) * n ** (1 - p)
        d = (n - 1) / np.maximum(g, 0.6 / np.maximum(W, yuk))
        disi = np.maximum(Z[0] - z, z - Z[-1]); d = np.where(disi > 0, np.sqrt(np.maximum(d, 0) ** 2 + disi ** 2), d)
        return d.astype(F)
    return f
def eksen(yon, ust=(0, 1, 0)):
    """satırlar: a (genişlik), b (kalınlık), c = yon"""
    c = np.array(yon, float); c /= np.linalg.norm(c); a = np.cross(np.array(ust, float), c); a /= np.linalg.norm(a); return np.array([a, np.cross(c, a), c], F)
def elips(m, r, R=None):
    m = np.array(m, F); r = np.array(r, F)
    def f(X, Y, Z):
        q = [X - m[0], Y - m[1], Z - m[2]]
        if R is not None: q = [R[i, 0] * q[0] + R[i, 1] * q[1] + R[i, 2] * q[2] for i in range(3)]
        k0 = np.sqrt((q[0] / r[0]) ** 2 + (q[1] / r[1]) ** 2 + (q[2] / r[2]) ** 2); k1 = np.sqrt((q[0] / r[0] ** 2) ** 2 + (q[1] / r[1] ** 2) ** 2 + (q[2] / r[2] ** 2) ** 2)
        return (k0 * (k0 - 1) / np.maximum(k1, 1e-5)).astype(F)
    return f
def kapsul(a, b, ra, rb, sx=1.0):
    """yuvarlak koni; sx: x yönünde yassılık (1'den küçük = ince)"""
    a = np.array(a, float); b = np.array(b, float); ab = b - a
    ab2 = ab.copy(); ab2[0] /= sx; L2 = float(ab2 @ ab2)
    def f(X, Y, Z):
        px, py, pz = (X - a[0]) / sx, Y - a[1], Z - a[2]; t = np.clip((px * ab2[0] + py * ab2[1] + pz * ab2[2]) / L2, 0, 1)
        d = np.sqrt((px - t * ab2[0]) ** 2 + (py - t * ab2[1]) ** 2 + (pz - t * ab2[2]) ** 2) - (ra + (rb - ra) * t)
        return (d * (sx if sx < 1 else 1)).astype(F)
    return f
# ---- gürültü (yüzey noktaları için)
def _kar(i, j, k, s):
    h = (i.astype(np.uint32) * np.uint32(374761393) + j.astype(np.uint32) * np.uint32(668265263) + k.astype(np.uint32) * np.uint32(2147483647 // 3) + np.uint32(s * 1013 + 7)); h = (h ^ (h >> np.uint32(13))) * np.uint32(1274126177); h ^= h >> np.uint32(16)
    return h
def gurultu(P, olcek=1.0, tohum=0):
    """değer gürültüsü, -1..1"""
    p = P * olcek; i = np.floor(p).astype(np.int64); f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10); i = i.astype(np.int32); r = 0
    for a in (0, 1):
        for b_ in (0, 1):
            for c in (0, 1):
                w = (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b_ else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
                r = r + w * (_kar(i[:, 0] + a, i[:, 1] + b_, i[:, 2] + c, tohum) / 4294967295.0)
    return (r * 2 - 1).astype(F)
def fbm(P, olcek, n=4, tohum=0): return sum(gurultu(P, olcek * 2.03 ** i, tohum + i) * 0.5 ** i for i in range(n)) / 1.6
def hucre(P, olcek, tohum=0):
    """Worley: (kenara uzaklık F2-F1, F1, hücre kimliği 0-1)"""
    p = P * olcek; i0 = np.floor(p).astype(np.int32); n = len(p); f1 = np.full(n, 9.0, F); f2 = np.full(n, 9.0, F); idn = np.zeros(n, F)
    for a in (-1, 0, 1):
        for b_ in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i0 + np.array([a, b_, c], np.int32); h = _kar(q[:, 0], q[:, 1], q[:, 2], tohum)
                hx = (h & np.uint32(1023)) / 1023.0; hy = ((h >> np.uint32(10)) & np.uint32(1023)) / 1023.0; hz = ((h >> np.uint32(20)) & np.uint32(1023)) / 1023.0
                d = np.sqrt((q[:, 0] + .1 + .8 * hx - p[:, 0]) ** 2 + (q[:, 1] + .1 + .8 * hy - p[:, 1]) ** 2 + (q[:, 2] + .1 + .8 * hz - p[:, 2]) ** 2).astype(F)
                y = d < f1; f2 = np.where(y, f1, np.minimum(f2, d)); idn = np.where(y, hx, idn); f1 = np.where(y, d, f1)
    return f2 - f1, f1, idn.astype(F)
def hat(nokta, r):
    """kırık çizgi boyunca tek parça boru (boğum yapmaz)"""
    f = [kapsul(nokta[i], nokta[i + 1], r[i], r[i + 1]) for i in range(len(nokta) - 1)]
    def g(X, Y, Z):
        d = f[0](X, Y, Z)
        for q in f[1:]: d = np.minimum(d, q(X, Y, Z))
        return d
    return g
