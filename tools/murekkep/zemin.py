"""Arazinin elle boyanmis cizgi roman dokulari -> model/arazi.js   (python tools/murekkep/zemin.py)
Kanallar (renkleri golgelendirici verir): R = murekkep cizgisi, G = acik firca izi, B = ton (0.5 = duz). Hepsi karo (periyodik)."""
import numpy as np, io, base64, os, sys, json
from PIL import Image
N = 1024
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def gurultu(f, tohum):
    r = np.random.default_rng(tohum); g = r.random((f, f)).astype(np.float32)
    t = np.arange(N) * f / N; i = t.astype(int); k = (t - i); k = k * k * (3 - 2 * k)
    a = g[i % f] * (1 - k)[:, None] + g[(i + 1) % f] * k[:, None]
    return (a[:, i % f] * (1 - k) + a[:, (i + 1) % f] * k).astype(np.float32)

def firca(hedef, noktalar, kalin, deger=1.0, sivri=True):
    """noktalar: (x,y) dizisi; kalinlik uclara dogru incelir. Karo sarar."""
    P = np.array(noktalar, np.float32); n = len(P)
    uz = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for s in range(n - 1):
        a, b = P[s], P[s + 1]; m = kalin + 2
        x0, x1 = int(min(a[0], b[0]) - m), int(max(a[0], b[0]) + m + 1); y0, y1 = int(min(a[1], b[1]) - m), int(max(a[1], b[1]) + m + 1)
        X, Y = np.meshgrid(np.arange(x0, x1, dtype=np.float32), np.arange(y0, y1, dtype=np.float32))
        d = b - a; L2 = float(d @ d) + 1e-6; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / L2, 0, 1)
        u = np.hypot(X - a[0] - t * d[0], Y - a[1] - t * d[1])
        q = (uz[s] + t * (uz[s + 1] - uz[s])) / max(uz[-1], 1e-6)
        w = kalin * (np.clip(np.sin(np.pi * (0.08 + 0.84 * q)), 0, 1) ** 0.7 if sivri else 1.0)
        v = np.clip(w / 2 - u + 0.5, 0, 1) * deger
        ix = np.ix_(np.arange(y0, y1) % N, np.arange(x0, x1) % N)
        hedef[ix] = np.maximum(hedef[ix], v)

def egri(p0, p1, p2, n=10):
    t = np.linspace(0, 1, n)[:, None]; p0, p1, p2 = map(np.array, (p0, p1, p2))
    return (1 - t) ** 2 * p0 + 2 * t * (1 - t) * p1 + t ** 2 * p2

def blob(hedef, x, y, rx, ry, r, deger, puruz=0.18):
    m = int(max(rx, ry) * 1.5) + 2; xs = np.arange(int(x) - m, int(x) + m); ys = np.arange(int(y) - m, int(y) + m)
    X, Y = np.meshgrid(xs - x, ys - y); a = np.arctan2(Y, X); f = 1 + puruz * np.sin(3 * a + r.random() * 6) + puruz * 0.6 * np.sin(5 * a + r.random() * 6)
    d = (np.hypot(X / rx, Y / ry) / f - 1) * min(rx, ry)
    v = np.clip(0.5 - d, 0, 1); ix = np.ix_(ys % N, xs % N); hedef[ix] = hedef[ix] * (1 - v) + deger * v
    return d, ix, X, Y

def sacil(adet, tohum):
    r = np.random.default_rng(tohum); k = int(np.ceil(np.sqrt(adet))); h = N / k
    return r, [((i + 0.15 + 0.7 * r.random()) * h, (j + 0.15 + 0.7 * r.random()) * h) for i in range(k) for j in range(k) if r.random() < adet / (k * k)]

def bos(): return np.zeros((N, N), np.float32), np.zeros((N, N), np.float32), np.full((N, N), 0.5, np.float32)

def yaprak(R, G, B, x, y, a, aci):   # dusmus yaprak: B = 1 (rengi golgelendirici verir), orta damar R
    c, s = np.cos(aci), np.sin(aci); d = np.array((c, s)); n = np.array((-s, c)); p = np.array((x, y))
    ust = egri(p - d * a, p + n * a * 0.95, p + d * a, 14); alt = egri(p - d * a, p - n * a * 0.95, p + d * a, 14)
    for u, v in zip(ust, alt): firca(B, [u, v], 6, 1.0, False)
    for k in (ust, alt): firca(R, k, 2.6, 0.55, False)
    firca(R, [p - d * a * 1.35, p, p + d * a * 0.7], 2.6, 0.55)

def toprak():   # yol: yumusak firca tonlari, seyrek tas / catlak / yaprak
    R, G, B = bos()
    r, P = sacil(22, 1)
    for x, y in P:                          # uzun yumusak firca darbeleri (yol boyunca)
        ton = r.choice([0.36, 0.64])
        for k in range(3): blob(B, x + r.uniform(-25, 25), y + r.uniform(-70, 70), r.uniform(22, 55), r.uniform(60, 120), r, ton, 0.12)
    r, P = sacil(12, 2)
    for x, y in P:
        for k in range(r.integers(1, 4)):
            a = r.uniform(9, 19) * (1 if k == 0 else 0.55); b = a * r.uniform(0.62, 0.82); px, py = x + k * 24, y + r.uniform(-12, 12)
            d, ix, X, Y = blob(B, px, py, a, b, r, 0.24, 0.1)
            R[ix] = np.maximum(R[ix], np.clip(2.4 - np.abs(d - 0.5), 0, 1) * (Y > b * 0.1) * 0.8)
            firca(G, egri((px - a * 0.6, py - b * 0.1), (px - a * 0.35, py - b * 0.8), (px + a * 0.3, py - b * 0.55)), 5)
    r, P = sacil(5, 3)
    for x, y in P:
        p = np.array((x, y)); yon = r.uniform(-0.5, 0.5); Q = [p]
        for s in range(3):
            yon += r.uniform(-0.8, 0.8); p = p + np.array((np.cos(yon), np.sin(yon))) * r.uniform(16, 30); Q.append(p)
        firca(R, Q, 3.6, 0.65); firca(G, [q + (0, 4.5) for q in Q], 2.6, 0.8)
    r, P = sacil(7, 4)
    for x, y in P: yaprak(R, G, B, x, y, r.uniform(19, 27), r.uniform(0, 6.28))
    r, P = sacil(70, 5)
    for x, y in P: blob(G if r.random() < 0.5 else R, x, y, 3.4, 2.8, r, 0.6)
    return R, G, B

def ot():       # cimen: az ve temiz tutam + seyrek cicek (B = 1)
    R, G, B = bos()
    r, P = sacil(18, 11)
    for x, y in P: blob(B, x, y, r.uniform(70, 150), r.uniform(50, 100), r, r.choice([0.38, 0.62]), 0.1)
    r, P = sacil(42, 12)
    for x, y in P:
        boy = r.uniform(28, 44); acik = r.random() < 0.5; hedef = G if acik else R
        for k, (dx, h) in enumerate(((-13, 0.68), (0, 1.0), (13, 0.74))):
            alt = (x + dx * 0.45, y); uc = (x + dx * 1.35 + r.uniform(-3, 3), y - boy * h); ort = (x + dx * 0.35, y - boy * h * 0.6)
            firca(hedef, egri(alt, ort, uc), r.uniform(6, 8) if acik else r.uniform(4.5, 5.5))
    r, P = sacil(14, 14)
    for x, y in P:                          # bes yaprakli cicek
        if (x // 260 + y // 310) % 2: continue
        for q in range(int(r.integers(1, 4))):
            px, py = x + q * 34 + r.uniform(-8, 8), y + r.uniform(-28, 28); a = r.uniform(9, 13)
            for k in range(5):
                t = k * 1.2566 + q; blob(B, px + np.cos(t) * a * 0.85, py + np.sin(t) * a * 0.85, a * 0.66, a * 0.66, r, 1.0, 0.02)
            blob(G, px, py, a * 0.45, a * 0.45, r, 1.0, 0.02)
    return R, G, B

def hucreler(k, tohum, ger=1.0, carp=30.0):
    """periyodik Voronoi: (no, kenara uzaklik px, ton)"""
    r = np.random.default_rng(tohum)
    P = np.array([((i + r.uniform(0.1, 0.9)) / k, (j + r.uniform(0.1, 0.9)) / k) for i in range(k) for j in range(k)]) * N
    X, Y = np.meshgrid(np.arange(N, dtype=np.float32), np.arange(N, dtype=np.float32))
    X = X + (gurultu(8, tohum + 1) - 0.5) * carp * 2 + (gurultu(32, tohum + 2) - 0.5) * carp * 0.4
    Y = Y + (gurultu(8, tohum + 3) - 0.5) * carp * 2 + (gurultu(32, tohum + 4) - 0.5) * carp * 0.4
    d1 = np.full((N, N), 1e9, np.float32); d2 = d1.copy(); no = np.zeros((N, N), np.int32)
    for n, p in enumerate(P):
        dx = (X - p[0] + N / 2) % N - N / 2; dy = ((Y - p[1] + N / 2) % N - N / 2) * ger
        d = np.sqrt(dx * dx + dy * dy).astype(np.float32); y = d < d1
        d2 = np.where(y, d1, np.minimum(d2, d)); no = np.where(y, n, no); d1 = np.minimum(d1, d)
    return no, (d2 - d1) * 0.5, r.random(len(P)).astype(np.float32), P

def kaya():     # iri duz yuzeyler + kalin catlak
    R, G, B = bos()
    no, e, ton, P = hucreler(4, 21, 1.5, 34)
    B = np.array([0.18, 0.42, 0.62, 0.85], np.float32)[(ton[no] * 3.999).astype(int)]
    kal = 3.0 + 11.0 * gurultu(6, 25) ** 1.5
    R = np.clip(kal * 0.5 - e + 0.5, 0, 1) * np.clip((gurultu(5, 26) - 0.22) * 8, 0, 1)
    R = np.maximum(R, np.clip(1.6 - e, 0, 1) * 0.8)
    ust = np.roll(e, 11, axis=0)           # catlagin altindaki isikli kenar
    G = np.clip((13 - ust) / 3, 0, 1) * np.clip(e - kal * 0.5 - 1, 0, 1) * np.clip((gurultu(7, 27) - 0.35) * 5, 0, 1)
    r, Q = sacil(30, 28)
    for x, y in Q:                          # seyrek tarama + kucuk catlak
        if r.random() < 0.55:
            for k in range(4): firca(R, [(x + k * 13, y + k * 2), (x + k * 13 - 14, y + 26 + k * 2)], 3.2, 0.85)
        else:
            firca(R, [(x, y), (x + r.uniform(-12, 12), y + 26), (x + r.uniform(-25, 25), y + 48)], 5)
    return R, G, B

def cakil():
    R, G, B = bos()
    no, e, ton, P = hucreler(11, 31, 1.15, 12)
    B = 0.2 + 0.65 * ton[no]
    R = np.clip(4.2 - e + 1.5 * gurultu(16, 32), 0, 1)
    r = np.random.default_rng(33)
    for x, y in P:
        if r.random() < 0.7: firca(G, egri((x - 24, y - 2), (x - 16, y - 24), (x + 8, y - 24)), 7)
    return R, G, B

def camur():
    R, G, B = bos()
    r, P = sacil(34, 41)
    for x, y in P: blob(B, x, y, r.uniform(60, 150), r.uniform(30, 60), r, r.choice([0.25, 0.75]), 0.2)
    r, P = sacil(46, 42)
    for x, y in P:
        L = r.uniform(40, 110); k = r.uniform(8, 20) * r.choice([-1, 1])
        firca(G, egri((x, y), (x + L / 2, y + k), (x + L, y)), r.uniform(5, 9))
        if r.random() < 0.6: firca(R, egri((x + 8, y + 11), (x + L / 2, y + k + 12), (x + L - 8, y + 11)), r.uniform(3.5, 5))
    return R, G, B

def kum():
    R, G, B = bos()
    r, P = sacil(30, 51)
    for x, y in P: blob(B, x, y, r.uniform(60, 130), r.uniform(25, 60), r, r.choice([0.35, 0.65]))
    r, P = sacil(34, 52)
    for x, y in P:
        L = r.uniform(40, 80)
        firca(R, egri((x, y), (x + L / 2, y - 13), (x + L, y)), 3.5, 0.75); firca(G, egri((x, y + 7), (x + L / 2, y - 6), (x + L, y + 7)), 5)
    r, P = sacil(110, 53)
    for x, y in P: blob(R, x, y, 3.2, 2.6, r, 0.8)
    return R, G, B

def ortu():     # tepeden agac taclari (uzak yamaclar)
    R, G, B = bos()
    r, P = sacil(150, 61)
    r.shuffle(P); P.sort(key=lambda p: p[1])
    B[:] = 0.05
    for x, y in P:
        a = r.uniform(48, 74); ton = r.choice([0.35, 0.55, 0.75])
        d, ix, X, Y = blob(B, x, y, a, a * 0.9, r, ton, 0.1)
        ic = d < 0
        R[ix] = np.where(ic, 0, R[ix]); G[ix] = np.where(ic, 0, G[ix])
        B[ix] = np.where(ic & (Y + 0.35 * X > a * 0.35), ton * 0.55, B[ix])
        R[ix] = np.maximum(R[ix], np.clip(3.6 - np.abs(d), 0, 1) * (Y > -a * 0.45))
        firca(G, egri((x - a * 0.65, y - a * 0.1), (x - a * 0.5, y - a * 0.7), (x + a * 0.15, y - a * 0.62)), 11)
        firca(R, egri((x - a * 0.1, y + a * 0.15), (x + a * 0.15, y + a * 0.35), (x + a * 0.4, y + a * 0.12)), 4.5)
    return R, G, B

def yaz():
    K = []; on = []
    for ad, f in (('toprak', toprak), ('ot', ot), ('kaya', kaya), ('cakil', cakil), ('camur', camur), ('kum', kum), ('ortu', ortu)):
        a = (np.clip(np.stack(f(), -1), 0, 1) * 255).astype(np.uint8); b = io.BytesIO()
        Image.fromarray(a, 'RGB').save(b, 'WEBP', quality=92, method=5)
        K.append({'ad': ad, 'renk': base64.b64encode(b.getvalue()).decode()}); print(ad, len(b.getvalue()) // 1024, 'KB')
        R, G, B = [a[..., i:i + 1] / 255.0 for i in range(3)]
        c = np.full((N, N, 3), 180.0) * (0.6 + 0.8 * B); c = c * (1 - G) + 255 * G; c = c * (1 - R) + 25 * R
        on.append(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).resize((384, 384), Image.LANCZOS))
    yol = os.path.join(KOK, 'model', 'arazi.js'); bas = '(window.DV_MODEL=window.DV_MODEL||{}).arazi='
    with open(yol + '.gecici', 'w', encoding='utf-8', newline='\n') as d:
        d.write(bas + json.dumps(K, separators=(',', ':')) + ';\n')
    V = json.loads(open(yol + '.gecici', encoding='utf-8').read()[len(bas):-2]); assert len(V) == 7
    for k in V: assert Image.open(io.BytesIO(base64.b64decode(k['renk'], validate=True))).size == (N, N)
    os.replace(yol + '.gecici', yol)
    if len(sys.argv) > 1:
        o = Image.new('RGB', (384 * 4, 384 * 2), 'white')
        for i, g in enumerate(on): o.paste(g, (i % 4 * 384, i // 4 * 384))
        o.save(sys.argv[1])

if __name__ == '__main__': yaz()
