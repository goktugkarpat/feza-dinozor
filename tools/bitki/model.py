"""3. adım (düz python+numpy): oyunda çizilen düşük üçgenli bitkiler → bitki.glb → model/bitki.js.   python model.py [--js]
Köşe rengi: rgb = ton/gölge (AO), a = esneklik (yaprak) ya da yosun (kabuk). Y yukarı, metre."""
import numpy as np, math, json, struct, sys, os, base64
sys.path.append(os.path.dirname(os.path.abspath(__file__))); from karolar import KARO
D = r"C:\Users\gktgk\dino-atolye\bitki" + "\\"; KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); PI = math.pi
R = np.random.default_rng(11)
def u(a, b): return float(R.uniform(a, b))
def nz(v): v = np.asarray(v, float); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
MODEL = {}
class Ag:
    def __init__(s, ad, malz="yaprak"): s.P, s.N, s.U, s.C, s.I, s.n, s.M = [], [], [], [], [], 0, []; s.malz = malz; MODEL[ad] = s
    def izgara(s, P, N, U, C, ters=False, mrk=None):
        a, b = P.shape[:2]; i = np.arange(a * b).reshape(a, b) + s.n; q = [i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]]
        t = np.concatenate([np.stack([q[0], q[1], q[2]], -1).reshape(-1, 3), np.stack([q[0], q[2], q[3]], -1).reshape(-1, 3)]); s.I.append(t[:, ::-1] if ters else t)
        s.M.append(P.reshape(-1, 3) if mrk is None else np.broadcast_to(np.asarray(mrk, float), P.shape).reshape(-1, 3)); s.P.append(P.reshape(-1, 3)); s.N.append(nz(N).reshape(-1, 3)); s.U.append(U.reshape(-1, 2)); s.C.append(np.clip(C, 0, 1).reshape(-1, 4)); s.n += a * b
def kuv(karo, s, t):
    x, y, w, h = KARO[karo]; e = .012
    return np.stack([(x + e + (w - 2 * e) * s) / 16, 1 - (y + e + (h - 2 * e) * t) / 16], -1)
# kartların boş kenarları kırpılır (iPad'de boş piksel boyanmasın): karonun dolu eni/köşesi atlasın saydamlığından okunur
_AL = None; _KE = {}
def _alfa(karo):
    global _AL
    if _AL is None:
        from PIL import Image; f = D + "renk.webp"; _AL = np.asarray(Image.open(f).convert("RGBA"))[..., 3][::-1] if os.path.exists(f) else np.full((2048, 2048), 255, np.uint8)
    x, y, w, h = [int(v * 128) for v in KARO[karo]]; return _AL[y:y + h, x:x + w] > 40
def kenar(karo, ta, tb):
    """ta..tb boy aralığında dolu en: (sol, sağ), -1..1"""
    a = _alfa(karo); h, w = a.shape; c = a[int(max(0, min(ta, tb) - .02) * h):int(min(1, max(ta, tb) + .02) * h) + 1].any(0); i = np.flatnonzero(c)
    if not len(i): return -.1, .1
    return max(-1., i[0] / w * 2 - 1 - .03), min(1., (i[-1] + 1) / w * 2 - 1 + .03)
def kose(karo):
    """3×3 küme kartının dört köşesi ne kadar içeri çekilebilir (sx, sy) → c"""
    if karo not in _KE:
        a = _alfa(karo); h, w = a.shape; Y, X = np.nonzero(a); X = np.abs((X + .5) / w * 2 - 1) * np.sign(X + .5 - w / 2); Y = (Y + .5) / h * 2 - 1; _KE[karo] = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                q = (X * sx > 0) & (Y * sy > 0); p, r = X[q] * sx, Y[q] * sy; c = .5
                while c < 1 and len(p) and (np.maximum(p, r) + (1 - c) / c * np.minimum(p, r) > 1.0).any(): c += .02   # kıyı: (1,0)→(c,c)→(0,1)
                _KE[karo][sx, sy] = min(1, c + .02)
    return _KE[karo]
def serit(ag, kok, az, e0, e1, L, W, karo, n=4, kol=3, V=.25, mer=None, kur=.5, esn=(0, 1), ton=(.45, 1), renk=(1, 1, 1), yatis=0.0, t0=0.0, t1=1.0, burk=0.0, guc=1.4):
    """Bir yaprak/dal kartı: kok'tan az yönüne, e0→e1 yükseliş açısıyla kıvrılan şerit. mer: normallerin yumuşatıldığı küre merkezi, kur: oranı."""
    t = np.linspace(0, 1, n + 1); p = np.zeros((n + 1, 3)); p[0] = kok; T = []
    for i in range(n + 1):
        a = az + burk * t[i]; e = e0 + (e1 - e0) * t[i] ** guc; d = np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)]); T.append(d)
        if i < n: em = e0 + (e1 - e0) * ((t[i] + t[i + 1]) / 2) ** guc; d = np.array([math.sin(a) * math.cos(em), math.sin(em), math.cos(a) * math.cos(em)]); p[i + 1] = p[i] + d * L / n
    T = np.array(T); yan = np.array([math.cos(az), 0, -math.sin(az)]); S = nz(np.broadcast_to(yan, T.shape) - T * (T @ yan)[:, None]); Nn = nz(np.cross(T, S))
    if yatis: S, Nn = S * math.cos(yatis) + Nn * math.sin(yatis), Nn * math.cos(yatis) - S * math.sin(yatis)
    tt = t0 + (t1 - t0) * t; ke = [kenar(karo, tt[max(0, i - 1)], tt[min(n, i + 1)]) for i in range(n + 1)]; k = np.array([np.linspace(a, b, kol) if kol == 2 or a > -.05 or b < .05 else np.concatenate([np.linspace(a, 0, kol // 2 + 1), np.linspace(0, b, kol // 2 + 1)[1:]]) for a, b in ke])
    P = p[:, None] + S[:, None] * (k * W / 2)[..., None] + Nn[:, None] * (np.abs(k) * V * W / 2)[..., None]
    N = Nn[:, None] - S[:, None] * (k * V * .8)[..., None]; N = np.where((N[..., 1:2] < 0) & (mer is None), -N, N)
    if mer is not None: N = nz(N * np.sign((N * nz(P - mer)).sum(-1, keepdims=True) + 1e-6)) * (1 - kur) + nz(P - np.asarray(mer)) * kur
    UU = kuv(karo, (k + 1) / 2, np.broadcast_to((t0 + (t1 - t0) * t)[:, None], (n + 1, kol)))
    to = ton[0] + (ton[1] - ton[0]) * t ** .8; C = np.zeros((n + 1, kol, 4)); C[..., :3] = to[:, None, None] * np.asarray(renk); C[..., 3] = (esn[0] + (esn[1] - esn[0]) * t ** 1.5)[:, None]
    ag.izgara(P, N, UU, C); return p, T
def kart(ag, o, N0, yukari, W, H, karo, mer, kur=.7, bom=.18, esn=1.0, ton=(.7, 1), renk=(1, 1, 1), n=2, rol=0.0):
    """N0'a bakan bombeli küme kartı"""
    N0 = nz(N0); x = nz(np.cross(yukari, N0)); y = np.cross(N0, x); x, y = x * math.cos(rol) + y * math.sin(rol), y * math.cos(rol) - x * math.sin(rol); k = np.linspace(-1, 1, n + 1); X, Y = np.meshgrid(k, k)
    if n == 2:
        for (sx, sy), c in kose(karo).items(): X[1 + sy, 1 + sx] = sx * c; Y[1 + sy, 1 + sx] = sy * c
    P = np.asarray(o) + x * (X * W / 2)[..., None] + y * (Y * H / 2)[..., None] - N0 * ((X ** 2 + Y ** 2) * bom * W / 2)[..., None]; N = nz(N0 + x * X[..., None] * .5 + y * Y[..., None] * .5) * (1 - kur) + nz(P - np.asarray(mer)) * kur
    C = np.zeros(P.shape[:2] + (4,)); C[..., :3] = (ton[0] + (ton[1] - ton[0]) * (Y + 1) / 2)[..., None] * np.asarray(renk); C[..., 3] = esn * (.55 + .45 * (Y + 1) / 2); ag.izgara(P, N, kuv(karo, (X + 1) / 2, (Y + 1) / 2), C, mrk=o)
def govde(ag, pts, rf, seg, uvf, cf):  # rf(i,θ)→r ; pts merkez çizgi
    pts = np.asarray(pts, float); m = len(pts); a = np.linspace(0, 2 * PI, seg + 1); T = nz(np.gradient(pts, axis=0)) if m > 1 else None; P = np.zeros((m, seg + 1, 3)); UU = np.zeros((m, seg + 1, 2)); C = np.zeros((m, seg + 1, 4))
    for i in range(m):
        s = nz(np.cross(T[i], (0, 0, 1))) if abs(T[i][2]) < .9 else np.array([1., 0, 0]); q = np.cross(s, T[i]); r = np.array([rf(i, x) for x in a]); P[i] = pts[i] + (np.cos(a) * r)[:, None] * s + (np.sin(a) * r)[:, None] * q
        for j in range(seg + 1): UU[i, j] = uvf(i, a[j] / (2 * PI)); C[i, j] = cf(i, a[j])
    dT = np.gradient(P, axis=0); dA = np.empty_like(P); dA[:, 1:-1] = P[:, 2:] - P[:, :-2]; dA[:, 0] = dA[:, -1] = P[:, 1] - P[:, -2]; N = np.cross(dA, dT); d = P - pts[:, None]; N *= np.sign((N * d).sum(-1, keepdims=True).sum()); 
    ag.izgara(P, N, UU, C, ters=(np.cross(dA, dT) * d).sum() < 0)

# ---------------- dev ağaçlar (r=1.4 m, boy ~32 m) ----------------
R0 = 1.4
def dev_govde(ad, seg, ys, kok_n, tohum, H, incel, ton, dal=None, yosun=1.0):
    g = np.random.default_rng(tohum); ka = np.sort((np.arange(kok_n) + g.uniform(-.3, .3, kok_n)) / kok_n * 2 * PI); kg = g.uniform(.5, 1, kok_n); kw = g.uniform(.27, .42, kok_n); ag = Ag(ad, "kabuk"); faz = g.uniform(0, 6, 4); ys = np.array(ys, float); eg = g.uniform(-.012, .012, 2)
    pts = np.stack([eg[0] * ys ** 1.3 * (ys > 0) if False else eg[0] * np.maximum(ys, 0) ** 1.35, ys, eg[1] * np.maximum(ys, 0) ** 1.35], -1)
    def lob(a): d = (a - ka + PI) % (2 * PI) - PI; return float((kg * np.exp(-np.abs(d / kw) ** 1.6)).max())
    def rf(i, a):
        y = ys[i]; t = max(0, y) / H; b = 1.0 - .22 * (1 - math.exp(-max(0, y) / 2.6)) - incel * t; k = lob(a); e = math.exp(-max(0, y + .1) / .85); e2 = math.exp(-max(0, y) / 3.2)
        r = b * (1 + .035 * math.sin(3 * a + faz[0]) + .025 * math.sin(7 * a + faz[1] + y * .15)); r *= 1 + e2 * (.24 * k - .12); r += e * (.46 * k - .10) * (1 + .06 * math.sin(9 * a + faz[3])) + (max(0, -y) * .35 * k); return R0 * min(max(r, .05), 1.36 + max(0, -y) * .4)
    def cf(i, a):
        y = ys[i]; ao = .42 + .58 * min(1, max(0, y + .15) / 1.6) ** .6; ao *= .80 + .20 * (lob(a) if y < 3 else 1); m = yosun * max(0, 1 - max(0, y - .2) / 6.5) * (.55 + .45 * math.sin(a + faz[2])) ; return (*(np.array(ton) * ao), min(1, max(0, m)))
    govde(ag, pts, rf, seg, lambda i, s: (s * 3 * 1.0, -ys[i] / 3.0), cf)
    return ag, lambda y: (np.array([eg[0] * y ** 1.35, y, eg[1] * y ** 1.35]), R0 * (1 - .22 * (1 - math.exp(-y / 2.6)) - incel * y / H))
YS0 = [-.9, -.3, 0, .22, .5, .9, 1.5, 2.4, 3.8, 6, 9, 13, 18, 24, 30, 33]; YS1 = [-.7, 0, .5, 1.6, 5, 13, 24, 33]
def sekoya_tac(ad, gf, N, kn, H=33, y0=10.5, seg=2, dal=True):
    g = np.random.default_rng(5); ag = Ag(ad)
    for i in range(N):
        t = (i + .5) / N; y = y0 + (H - y0 - .6) * t ** .92; o, r = gf(y); az = i * 2.399 + g.uniform(-.3, .3); L = (6.2 * (1 - t) ** .75 + 1.2) * g.uniform(.8, 1.12) * min(1, .62 + t * 2.4); e0 = .30 - .35 * (1 - t) + .5 * t; mer = np.array([o[0], y - 3.5, o[2]]); d = np.array([math.sin(az), 0, math.cos(az)]); b = o + d * r * .8
        p, T = _yol(b, az, e0, e0 - .55, L)
        if dal: govde(ag, p[[0, 2, 4]], lambda q, a: [.13, .08, .02][q] * (.6 + L / 9), 3, lambda q, s: kuv('lif', np.float64(.3 + s * .2), np.float64(q * .4)), lambda q, a: (.62, .55, .5, .05 + .12 * q))
        for k in range(kn):
            q = (k + 1) / kn; j = min(3, int(q * 3.4)); s = -1 if k % 2 else 1; W = L * (.62 if kn > 2 else .95) * g.uniform(.9, 1.1); uc = k == kn - 1
            serit(ag, p[j] if not uc else p[max(0, 3 if kn > 2 else 0)], az + (0 if uc else s * .75), e0 - .15 * q, e0 - .75, W * (1.0 if kn > 2 else 1.05), W * .92, 'sekoya', seg, 3 if seg > 1 and dal else 2, -.28, mer, .62, (.1, .6), (.5 + .25 * t, .82 + .18 * t), yatis=g.uniform(-.45, .45))
    o, r = gf(H - 1.5); [serit(ag, o - [0, 1.5, 0], a, 1.35, 1.45, 4.2, 3.2, 'sekoya', 1, 2, 0, o - [0, 4, 0], .6, (.1, .7), (.75, 1)) for a in (0, PI / 2)]
def _yol(b, az, e0, e1, L, n=4):
    p = [np.array(b, float)]; T = []
    for i in range(n): e = e0 + (e1 - e0) * (i / n); d = np.array([math.sin(az) * math.cos(e), math.sin(e), math.cos(az) * math.cos(e)]); T.append(d); p.append(p[-1] + d * L / n)
    return np.array(p), T
def arokarya_tac(ad, gf, N, kn, H=33, seg=2, dal=True):  # şemsiye taç: dallar yanlara açılıp uçta yukarı kıvrılır
    g = np.random.default_rng(9); ag = Ag(ad)
    for i in range(N):
        t = (i + .5) / N; y = 15.5 + (H - 16.5) * t ** .8; o, r = gf(y); az = i * 2.399 + g.uniform(-.25, .25); L = (6.6 * (1 - .62 * t ** 2.2)) * g.uniform(.82, 1.08) * (.72 + .28 * min(1, t * 3)); e0 = -.05 + .35 * t; mer = np.array([o[0], y - 5, o[2]]); b = o + np.array([math.sin(az), 0, math.cos(az)]) * r * .8; p, T = _yol(b, az, e0, e0 + .7, L)
        if dal: govde(ag, p[[0, 2, 4]], lambda q, a: [.15, .10, .04][q], 3, lambda q, s: kuv('lif', np.float64(.3 + s * .2), np.float64(q * .4)), lambda q, a: (.6, .56, .5, .04 + .1 * q))
        for k in range(kn):
            a = k * 2.399 + i; W = L * (.50 if kn > 2 else .72) * g.uniform(.88, 1.12); q = p[3] if k % 2 and kn > 2 else p[4]; serit(ag, q - T[-1] * W * .38, az + math.sin(a) * .95, .55 + .55 * math.cos(a), 1.15, W, W, 'arokarya', seg, 3 if seg > 1 else 2, .3, mer, .6, (.1, .45), (.48 + .2 * t, .85 + .15 * t), yatis=g.uniform(-.6, .6))
def yaprakli_agac(on, seg, N, kn, KN, dal):  # C: geniş taçlı, 13 m (r 0.45)
    g = np.random.default_rng(21); ag = Ag(on + "_g", "kabuk"); ys = np.array([-.5, 0, .4, 1.2, 3, 5.5, 8]) if seg > 6 else np.array([-.5, 0, 1.2, 8]); f = lambda y: .45 * (1 - .07 * max(0, y)) + .2 * math.exp(-max(0, y) / .3); pts = np.stack([.25 * np.sin(np.maximum(ys, 0) * .5), ys, .2 * np.sin(np.maximum(ys, 0) * .38)], -1)
    govde(ag, pts, lambda i, a: f(ys[i]) * (1 + .1 * math.sin(5 * a)), seg, lambda i, s: (s, -ys[i] / 3), lambda i, a: (*(np.array([.98, 1.0, .95]) * (.5 + .5 * min(1, max(0, ys[i]) / 1.2))), .5 * max(0, 1 - ys[i] / 4)))
    # taç: farklı boy ve yükseklikte, aralarından gök görünen yassı yaprak kümeleri (çam fıstığı/dev çınar gibi katmanlı)
    KUM = [(0, .5, 10.9, 1.9), (2.6, 1.1, 9.4, 1.65), (-2.1, 2.0, 9.9, 1.7), (-3.0, -1.2, 8.3, 1.45), (1.2, -2.7, 8.8, 1.7), (3.6, -1.6, 7.5, 1.15), (-.9, 3.3, 7.6, 1.2), (.5, -.6, 12.3, 1.25), (-1.3, -3.2, 6.9, .95), (2.2, 3.0, 7.1, .95)]
    tac = Ag(on + "_y")
    for q, (x, z, y, R1) in enumerate(KUM):
        c = np.array([x, y, z]); yb = 3.7 + .72 * (y - 6.9) + .5 * math.sin(q * 2.3); b0 = np.array([.25 * math.sin(yb * .5), yb, .2 * math.sin(yb * .38)]); md = b0 * .5 + c * .5 + [0, -.35 - .1 * R1, 0]
        govde(ag, [b0, md, c + [0, .1, 0]], lambda k, a: [.17, .10, .035][k] * (.7 + R1 * .25), 4 if dal else 3, lambda k, s: (s * .3, k * .9), lambda k, a: (.72, .72, .68, .15))
        for k in range(N):
            f = 1 - 1.45 * (k + .5) / N; a = k * 2.399 + q; s0 = math.sqrt(max(0, 1 - f * f)); d = np.array([math.cos(a) * s0, f, math.sin(a) * s0]); o = c + d * np.array([R1 * 1.22, R1 * .46, R1 * 1.22]) * g.uniform(.6, 1.18); KB = KN * (.62 + .30 * R1) * g.uniform(.8, 1.2)
            isik = np.clip(.40 + .28 * (f + .45) + .05 * (y - 7), .3, .95); kart(tac, o, d * [1, .8, 1] + g.normal(size=3) * .45 + [0, .45, 0], [0, 1, .1], KB, KB * .85, 'yapdal', c - [0, R1 * .5, 0], .72, .34, .6, (isik * .72, min(1, isik * 1.12)), n=2 if dal else 1, rol=g.uniform(-2, 2))
_, ga = dev_govde('agacA0_g', 44, YS0, 6, 3, 33, .62, (1.0, .93, .88)); _, gb = dev_govde('agacA1_g', 9, YS1, 6, 3, 33, .62, (1.0, .93, .88))
sekoya_tac('agacA0_y', ga, 56, 4); sekoya_tac('agacA1_y', ga, 40, 2, seg=1, dal=False)
_, gc = dev_govde('agacB0_g', 38, YS0, 5, 8, 33, .55, (.86, .92, .95), yosun=.75); dev_govde('agacB1_g', 9, YS1, 5, 8, 33, .55, (.86, .92, .95), yosun=.75)
arokarya_tac('agacB0_y', gc, 36, 6); arokarya_tac('agacB1_y', gc, 22, 2, seg=1, dal=False)
yaprakli_agac('agacC0', 10, 12, 0, 1.55, True); yaprakli_agac('agacC1', 5, 5, 0, 2.3, False)

# ---------------- orta boy ----------------
def gov_ince(ag, H, r0, r1, seg, n, eg=.12, tek=3):
    ys = np.linspace(-.25, H, n); p = np.stack([eg * np.sin(np.maximum(ys, 0) / H * 1.6) * H * .5, ys, 0 * ys], -1); govde(ag, p, lambda i, a: r0 + (r1 - r0) * max(0, ys[i]) / H + .12 * math.exp(-max(0, ys[i]) / .25) * r0 / .2, seg, lambda i, s: kuv('lif', np.float64(abs(s * 2 - 1) * .98 + .01), np.float64((i % 2) * .98 + .01)), lambda i, a: (*([.62 + .38 * max(0, ys[i]) / H] * 3), .10 * max(0, ys[i]) / H)); return p[-1]
def agac_egreltisi(ad, nf, seg, kol, gs, gn, sark):
    ag = Ag(ad); u0 = gov_ince(ag, 3.6, .2, .15, gs, gn); mer = u0 - [0, .8, 0]
    for i in range(nf): az = i * 2 * PI / nf * (1 if nf < 12 else 1) + u(-.16, .16) + (i % 2) * .2; ust = i % 2; serit(ag, u0 + [0, .02, 0], az, .95 + .25 * ust + u(-.08, .08), -.72 + .35 * ust + u(-.1, .1), u(2.35, 2.7), .92, 'agacegr', seg, kol, -.30, mer, .45, (.10, 1), (.42, 1), guc=1.15, burk=u(-.2, .2))
    for i in range(3 if sark else 0): serit(ag, u0, i * 2.1 + .5, 1.3, .3, 1.1, .4, 'agacegr', 3, 2, 0, mer, .4, (.1, .6), (.7, 1.05), (1.05, 1.08, .8))
    for i in range(sark): serit(ag, u0 - [0, .1, 0], i * 2 * PI / sark + .3, -.5, -1.45, 1.5, .55, 'agacegr', 2, 2, .2, mer, .4, (.1, .5), (.4, .7), (1.05, .62, .36), guc=.7)
agac_egreltisi('agacegr0', 15, 6, 3, 8, 7, 7); agac_egreltisi('agacegr1', 11, 3, 2, 4, 3, 0)
def sikad(ad, nf, seg, kol, gs):
    ag = Ag(ad); H = .55; gov_ince(ag, H, .27 if gs > 4 else .2, .22 if gs > 4 else .13, gs, 3, 0); mer = np.array([0, -.1, 0.])
    for i in range(nf): kat = i / nf; az = i * 2.399; serit(ag, (math.sin(az) * .1, H - .04, math.cos(az) * .1), az, .35 + 1.0 * kat, -.35 + .95 * kat, 1.45 * u(.9, 1.08), .46, 'sikad', seg, kol, .32, mer, .4, (.03, .55), (.4 + .1 * kat, 1), guc=1.3)
sikad('sikad0', 22, 4, 3, 8); sikad('sikad1', 13, 2, 2, 4)
def atkuyrugu(ad, ns, seg, cap):
    ag = Ag(ad)
    for i in range(ns):
        a = i * 2.399; r = .34 * math.sqrt((i + .3) / ns); o = np.array([math.cos(a) * r, -.03, math.sin(a) * r]); L = u(.72, 1.1); az = a + 1.57
        for k in range(cap): serit(ag, o, PI / 2 - a, 1.5 - u(0, .1), 1.5 - u(.12, .34), L, L * .145, 'atkuyruk', seg, 2, 0, o - [0, .3, 0], .55, (0, .9), (.45, 1), yatis=k * PI / 2 + i)
atkuyrugu('atkuyruk0', 11, 3, 2); atkuyrugu('atkuyruk1', 7, 1, 1)
def egrelti(ad, karo, nf, seg, kol, L, W, e0, e1, dik=0):
    ag = Ag(ad); mer = np.array([0, -.35 * L, 0])
    for i in range(nf): k = (i % 3) / 2; az = i * 2 * PI / nf + u(-.2, .2); serit(ag, (math.sin(az) * .04, -.03, math.cos(az) * .04), az, e0 + .22 * k + u(-.06, .06), e1 + .5 * k + u(-.1, .1), L * u(.86, 1.08), W, karo, seg, kol, -.22, mer, .45, (0, 1), (.32, 1.0), guc=1.2, burk=u(-.3, .3))
    for i in range(dik): serit(ag, (0, 0, 0), i * 2.2, 1.4, .9, L * .6, W * .7, karo, 2, 2, 0, mer, .4, (0, .8), (.4, 1.05), (1.08, 1.06, .85))
egrelti('egrelti0', 'egreltiA', 12, 5, 3, 1.05, .30, 1.0, -.45, 2); egrelti('egrelti1', 'egreltiA', 8, 2, 2, 1.05, .34, 1.0, -.35)
egrelti('uzun0', 'egreltiB', 11, 4, 3, 1.05, .40, 1.32, .25, 2); egrelti('uzun1', 'egreltiB', 7, 2, 2, 1.05, .46, 1.3, .3)
def genis(ad, karo, nf, seg, kol, L, W, e0, e1, V):
    ag = Ag(ad); mer = np.array([0, -.3, 0])
    for i in range(nf): kat = (i + .5) / nf; az = i * 2.399 + u(-.1, .1); serit(ag, (0, -.03, 0), az, e0 + .55 * kat, e1 + .75 * kat, L * (.72 + .36 * kat) * u(.92, 1.08), W * (.8 + .25 * kat), karo, seg, kol, V, mer, .35, (0, .8), (.38 + .12 * kat, 1), guc=1.6, burk=u(-.15, .15))
genis('genisA0', 'genisA', 11, 4, 3, .95, .42, .75, -.45, .22); genis('genisA1', 'genisA', 7, 2, 2, .98, .46, .75, -.3, 0)
genis('genisB0', 'genisB', 9, 4, 3, .85, .50, .85, -.75, -.18); genis('genisB1', 'genisB', 6, 2, 2, .88, .54, .85, -.6, 0)
def manolya(ad, n, cn, KN, dal):
    ag = Ag(ad); M = np.array([0, 1.75, 0]); g = np.random.default_rng(3)
    if dal: [govde(ag, [(0, -.1, 0), (math.cos(a) * .25, .8, math.sin(a) * .25), (math.cos(a) * .7, 1.8, math.sin(a) * .7)], lambda i, b: [.07, .045, .02][i], 4, lambda i, s: kuv('lif', np.float64(.3 + s * .2), np.float64(i * .45)), lambda i, b: (.75, .72, .7, .1 * i)) for a in (0, 1.6, 3.1, 4.6)]
    for i in range(n): q = 1 - 1.75 * (i + .5) / n; a = i * 2.399; s = math.sqrt(max(0, 1 - q * q)); d = np.array([math.cos(a) * s, q, math.sin(a) * s]); kart(ag, M + d * [.95, .95, .95] * g.uniform(.8, 1.05), d + g.normal(size=3) * .25, [0, 1, .1], KN * g.uniform(.85, 1.1), KN, 'manolya', M - [0, .6, 0], .6, .3, .7, (.45 + .25 * (q + 1) / 2, .85 + .15 * q), n=2 if dal else 1, rol=g.uniform(-1.2, 1.2))
    for i in range(cn): q = .85 - 1.1 * (i + .5) / cn; a = i * 2.399 + .7; s = math.sqrt(1 - q * q); d = np.array([math.cos(a) * s, q, math.sin(a) * s]); kart(ag, M + d * 1.24, d + [0, .5, 0], [0, 1, .1], .36, .36, 'cicek', M, .3, -.35, .8, (.95, 1.0), n=2 if dal else 1)
manolya('manolya0', 26, 9, .95, True); manolya('manolya1', 11, 6, 1.4, False)
def ot(ad, karo, nk, W, seg, r0, egik):  # 1 m'lik yama: dağınık küçük kartlar → halı gibi birleşir (boy=1, örnekte ölçeklenir)
    ag = Ag(ad); g = np.random.default_rng(len(ad) * 7 + nk)
    for i in range(nk): a = i * 2.399 + g.uniform(-.4, .4); r = r0 * math.sqrt((i + .4) / nk); H = g.uniform(.62, 1.05); az = g.uniform(0, 2 * PI); serit(ag, (math.sin(a) * r, -.05, math.cos(a) * r), az, 1.45 - g.uniform(0, .1), 1.45 - egik * g.uniform(.5, 1), H, W * g.uniform(.85, 1.2), karo, seg, 2, 0, np.array([0, -1.6, 0]), .88, (0, 1), (.38, 1.0), t0=.02)
def cim(ad, oy, nb, W):  # yakın çimen: tek tek gerçek yaprak (yaprak başına 1 üçgen), öbek öbek
    ag = Ag(ad); g = np.random.default_rng(12); P, N, UU, C = [], [], [], []
    for i in range(oy):
        a = i * 2.399 + g.uniform(-.4, .4); r = .55 * math.sqrt((i + .3) / oy); m = np.array([math.sin(a) * r, -.04, math.cos(a) * r]); h0 = g.uniform(.6, 1.0)
        for j in range(nb):
            b = j * 2.399 + g.uniform(-.3, .3); q = math.sqrt((j + .5) / nb); d = np.array([math.sin(b), 0, math.cos(b)]); k = m + d * q * .07; y = b + g.uniform(-1.2, 1.2); s = np.array([math.cos(y), 0, -math.sin(y)]) * W * g.uniform(.8, 1.3) / 2; uc = k + d * (.05 + .13 * q) * g.uniform(.6, 1.3) + [0, h0 * g.uniform(.65, 1.05) * (1.05 - .3 * q), 0]
            P.append([k - s, k + s, uc]); n0 = nz(d * .35 + [0, 1, 0]); N.append([n0, n0, nz(d * .5 + [0, 1, 0])]); UU.append(kuv('genisA', np.array([.62, .70, .66]), np.array([.35, .35, .78]))); t = g.uniform(.85, 1.1); C.append([[.36 * t, .36 * t, .36 * t, 0]] * 2 + [[.98 * t, .98 * t, .86 * t, 1]])
    n = len(P) * 3; ag.P.append(np.array(P).reshape(-1, 3)); ag.N.append(np.array(N).reshape(-1, 3)); ag.U.append(np.array(UU).reshape(-1, 2)); ag.C.append(np.clip(np.array(C).reshape(-1, 4), 0, 1)); ag.I.append(np.arange(n).reshape(-1, 3)); ag.n = n
cim('ot0', 7, 8, .020); ot('ot1', 'otA', 6, .55, 1, .5, .2); ot('basak0', 'otB', 8, .66, 2, .52, .5); ot('basak1', 'otB', 4, 1.05, 1, .4, .3)
ag = Ag('yosun0'); g = np.random.default_rng(4)
for i in range(9): a = i * 2.399; r = .42 * math.sqrt(i / 9); W = g.uniform(.17, .30); kart(ag, (math.cos(a) * r, .03 + .05 * g.uniform(0, 1) * (1 - r), math.sin(a) * r), (g.normal() * .3, 1, g.normal() * .3), (math.sin(a), 0, math.cos(a)), W, W, 'yosun', (0, -.6, 0), .6, .3, .15, (.75, 1), n=1, rol=g.uniform(0, 6))
ag = Ag('sarmasik0')  # dev gövdeye dolanan sarmaşık (r=1.4 gövdeye oturur)
for i in range(6):
    az = [0, .75, 1.25, 2.3, 3.6, 4.4][i]; H = [6.5, 4.6, 7.4, 3.6, 5.4, 6.8][i]; n = 6; t = np.linspace(0, 1, n + 1); k = np.array([-1, 0, 1.]); P = np.zeros((n + 1, 3, 3)); N = np.zeros_like(P); W = 1.05
    for a in range(n + 1):
        y = .05 + H * t[a]; r = R0 * (1 - .22 * (1 - math.exp(-y / 2.6)) - .6 * y / 33) * 1.0 + .01 + .24 * math.exp(-y / .7)
        for b in range(3): q = az + .22 * math.sin(t[a] * 5 + i) + k[b] * W / 2 / r; rr = r + (.09 if b == 1 else -.05); P[a, b] = (math.sin(q) * rr, y, math.cos(q) * rr); N[a, b] = (math.sin(q), .25, math.cos(q))
    C = np.ones((n + 1, 3, 4)) * .9; C[..., 3] = .12; C[..., :3] *= (.62 + .38 * np.minimum(1, t * 3))[:, None, None]; ag.izgara(P, N, kuv('sarmasik', np.broadcast_to((k + 1) / 2, (n + 1, 3)), np.broadcast_to(t[:, None], (n + 1, 3))), C)
ag = Ag('sacak0')  # kaya kenarından sarkan sarmaşık perdesi (+Z'ye bakar, kök tepede)
for i in range(4):
    x = -1.35 + .9 * i; H = [2.6, 3.8, 3.1, 2.2][i]; n = 5; t = np.linspace(0, 1, n + 1); k = np.array([-1, 0, 1.]); P = np.zeros((n + 1, 3, 3)); N = np.zeros_like(P)
    for a in range(n + 1):
        for b in range(3): P[a, b] = (x + k[b] * .52 + .12 * math.sin(t[a] * 4 + i), .15 - H * t[a] ** 1.1, -.5 + .85 * min(1, t[a] * 3) + (.12 if b == 1 else 0) + .1 * math.sin(t[a] * 6 + i * 2)); N[a, b] = (k[b] * .4, .45, 1)
    C = np.ones((n + 1, 3, 4)); C[..., 3] = (.05 + .9 * t)[:, None]; C[..., :3] *= (.95 - .2 * t)[:, None, None]; ag.izgara(P, N, kuv('sarmasik', np.broadcast_to((k + 1) / 2, (n + 1, 3)), np.broadcast_to(1 - t[:, None], (n + 1, 3))), C)
# ---------------- saklanma çalısı (r=2.7, boy 1.4): ortası boş, yumuşak yuva ----------------
def cali(ad, adet, kn, KN, nf, cn, ns, nd):
    """Kabarık çalı: ortası oyuk halka üstünde farklı boyda öbekler; her öbeğin yüzünde yaprak kümeleri. Kümeler oyunda kameraya döner (BI_CALI), yandan ince/boru görünmez."""
    ag = Ag(ad); g = np.random.default_rng(23); OB = []
    for i in range(9): a = (i + g.uniform(-.22, .22)) / 9 * 2 * PI; Ro = g.uniform(.66, .92); OB.append((np.array([math.sin(a) * g.uniform(1.62, 1.82), g.uniform(.28, .50), math.cos(a) * g.uniform(1.62, 1.82)]), Ro))
    def yuz(n, ic=.93):
        C = []; k = 0
        while len(C) < n * 6 and k < 20000:
            k += 1; c, Ro = OB[g.integers(9)]; d = nz(g.normal(size=3)); q = c + d * Ro * np.array([1, .95, 1])
            if q[1] < .10 or math.hypot(q[0], q[2]) < 1.0 or any(np.linalg.norm(q - c2) < R2 * ic for c2, R2 in OB if c2 is not c): continue
            C.append((q, d))
        S = [C[0]]; D2 = np.full(len(C), 1e9)   # en uzak nokta seçimi: eşit dağılım
        while len(S) < n: D2 = np.minimum(D2, [np.linalg.norm(x[0] - S[-1][0]) for x in C]); S.append(C[int(np.argmax(D2 * g.uniform(.8, 1, len(C))))])
        return S
    etek = [(np.array([math.sin(b) * rr, g.uniform(.13, .24), math.cos(b) * rr]), np.array([math.sin(b), .1, math.cos(b)])) for b, rr in [((i + g.uniform(-.3, .3)) / nd * 2 * PI, g.uniform(2.2, 2.42)) for i in range(nd)]]   # zemine oturan etek
    for q, d in yuz(adet - nd) + etek:
        y = q[1]; K = KN * g.uniform(.72, 1.28); mer = np.array([q[0] * .82, .15, q[2] * .82]); ic = math.hypot(q[0], q[2]) < 1.35; v = g.uniform(.86, 1.12) * (.74 if ic else 1)
        kart(ag, q + d * g.uniform(-.10, .10), d, [.1, 1, .1] if abs(d[1]) < .9 else [1, 0, 0], K, K, 'calidal', mer, .8, .12, .3 + .6 * min(1, y), ((.30 + .34 * y) * v, min(1, (.60 + .36 * y) * v)), n=kn, rol=g.uniform(-3, 3))
    for q, d in yuz(ns, .98): h = math.atan2(d[0], d[2]) + g.uniform(-.5, .5); e = max(.35, math.asin(np.clip(d[1], -1, 1))) + g.uniform(-.1, .3); serit(ag, q - d * .12, h, min(1.45, e), min(1.45, e) - .7, g.uniform(.38, .58), .15, 'sarmasik', 3 if kn > 1 else 1, 2, 0, np.array([q[0] * .7, 0, q[2] * .7]), .7, (.4, 1), (.75, 1.05), t0=.55, t1=1.0)   # taşan ince sürgünler
    for i in range(nf): a = (i + .5 * u(0, 1)) / nf * 2 * PI; serit(ag, (math.sin(a) * 2.2, 0, math.cos(a) * 2.2), a + u(-.35, .35), 1.05, -.45, .85, .28, 'egreltiA', 4 if kn > 1 else 2, 3 if kn > 1 else 2, -.2, np.array([math.sin(a), -.5, math.cos(a)]), .45, (.05, .8), (.45, 1.0))
    CC = [x for x in yuz(cn * 3, .98) if x[0][1] > .5 and math.hypot(x[0][0], x[0][2]) > 1.4][:cn]
    for q, d in CC: W = g.uniform(.24, .34); kart(ag, q + d * .27, nz(d + [0, .35, 0]), [0, 1, .1], W, W, 'cicek', (0, 0, 0), .3, -.35, .65, (1, 1), n=2 if kn > 1 else 1, rol=g.uniform(-3, 3))
cali('cali0', 176, 2, .62, 15, 15, 26, 26); cali('cali1', 58, 1, .98, 7, 11, 8, 14)
# ---------------- uzak ağaçlar: kameraya dönen tek kart ----------------
UZ = {'uzakA': (15.0, 34.0, -.6), 'uzakB': (17.0, 35.0, -.6), 'uzakC': (11.5, 14.2, -.4)}  # en, boy, dip (oranlar karoyla doldurulur)
for ad, (W, H, y0) in UZ.items():
    ag = Ag(ad); ys = np.linspace(0, 1, 3); k = np.array([-1, 1.]); P = np.array([[[x * W / 2, y0 + (H - y0) * y, 0] for x in k] for y in ys]); C = np.ones((3, 2, 4)); C[..., 3] = ys[:, None] * .5; ag.izgara(P, np.broadcast_to([0, .15, 1.], P.shape), kuv(ad, np.broadcast_to((k + 1) / 2, (3, 2)), np.broadcast_to(ys[:, None], (3, 2))), C)

# ---------------- GLB yaz ----------------
def yaz():
    buf = bytearray(); bv, ac, me, no = [], [], [], []
    def ekle(b, hedef=None):
        while len(buf) % 4: buf.append(0)
        bv.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(b), **({"target": hedef} if hedef else {})}); buf.extend(b); return len(bv) - 1
    rap = {}
    for ad, a in MODEL.items():
        P = np.concatenate(a.P).astype("<f4"); N = np.concatenate(a.N); N = np.concatenate([np.round(N * 127).astype(np.int8), np.zeros((len(N), 1), np.int8)], 1); U = np.concatenate(a.U).astype("<f4"); C = np.round(np.concatenate(a.C) * 255).astype(np.uint8); I = np.concatenate(a.I); A = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1); I = I[A > 1e-9].astype("<u2").ravel()
        def acc(b, ct, n, tip, hed=34962, nr=False, **k): ac.append({"bufferView": ekle(b.tobytes(), hed), "componentType": ct, "count": n, "type": tip, **({"normalized": True} if nr else {}), **k}); return len(ac) - 1
        v = ekle(N.tobytes(), 34962); bv[v]["byteStride"] = 4
        at = {"POSITION": acc(P, 5126, len(P), "VEC3", min=P.min(0).tolist(), max=P.max(0).tolist())}; ac.append({"bufferView": v, "componentType": 5120, "count": len(P), "type": "VEC3", "normalized": True}); at["NORMAL"] = len(ac) - 1
        at["TEXCOORD_0"] = acc(U, 5126, len(P), "VEC2"); at["COLOR_0"] = acc(C, 5121, len(P), "VEC4", nr=True)
        if ad.startswith("cali"): at["_MERKEZ"] = acc(np.concatenate(a.M).astype("<f4"), 5126, len(P), "VEC3")  # kartın ortası: çalı aralanırken yaprak uzamasın
        me.append({"name": ad, "primitives": [{"attributes": at, "indices": acc(I, 5123, len(I), "SCALAR", 34963), "material": 0 if a.malz == "yaprak" else 1}]}); no.append({"mesh": len(me) - 1, "name": ad}); rap[ad] = len(I) // 3
    im = []
    for f in ("renk.webp", "normal.webp", "kabuk.webp", "kabuk_n.webp"): im.append({"bufferView": ekle(open(D + f, "rb").read()), "mimeType": "image/webp"})
    tx = [{"extensions": {"EXT_texture_webp": {"source": i}}, "sampler": 0} for i in range(4)]
    mt = [{"name": "yaprak", "doubleSided": True, "alphaMode": "MASK", "alphaCutoff": .5, "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": .8}, "normalTexture": {"index": 1}}, {"name": "kabuk", "pbrMetallicRoughness": {"baseColorTexture": {"index": 2}, "metallicFactor": 0, "roughnessFactor": .95}, "normalTexture": {"index": 3}}]
    while len(buf) % 4: buf.append(0)
    g = {"asset": {"version": "2.0"}, "extensionsUsed": ["EXT_texture_webp", "KHR_mesh_quantization"], "extensionsRequired": ["EXT_texture_webp"], "scene": 0, "scenes": [{"nodes": list(range(len(no)))}], "nodes": no, "meshes": me, "materials": mt, "textures": tx, "images": im, "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}], "accessors": ac, "bufferViews": bv, "buffers": [{"byteLength": len(buf)}]}
    j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); g = struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf); open(D + "bitki.glb", "wb").write(g)
    if "--js" in sys.argv: open(os.path.join(KOK, "model", "bitki.js"), "w", encoding="ascii", newline="\n").write('(window.DV_MODEL=window.DV_MODEL||{})["bitki"]="%s";\n' % base64.b64encode(g).decode())
    print(rap); print("glb MB", round(len(g) / 1e6, 2))
if __name__ == "__main__": yaz()
