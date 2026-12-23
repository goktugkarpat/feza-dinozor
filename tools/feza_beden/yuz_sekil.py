"""Feza'nın yeni yüzü (5. tur): biçim, ağız/göz halkaları, ifadeler. Yalnız numpy/scipy (Blender gerekmez).
Ölçüler oyundaki son ölçülerdir (three.js: +Y yukarı, +Z ileri, metre). Yazan: yuz_kur.py kullanır."""
import numpy as np
from scipy.spatial import Delaunay
A = lambda *p: np.array(p, dtype=np.float64)
def boy(v): return np.sqrt((v * v).sum(-1))
def kure(p, c, r): return boy(p - A(*c)) - r
def elips(p, c, r):
    q = p - A(*c); r = A(*r); k0 = boy(q / r); k1 = boy(q / (r * r)) + 1e-9; return k0 * (k0 - 1) / k1
def kapsul(p, a, b, ra, rb=None):
    a, b = A(*a), A(*b); rb = ra if rb is None else rb; ab = b - a
    h = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return boy(p - a - h[:, None] * ab) - (ra + (rb - ra) * h)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def birim(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def nokta_normali(v, f):
    f = np.asarray(f); n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); o = np.zeros_like(v)
    for i in range(3): np.add.at(o, f[:, i], n)
    return birim(o)
M = A(0, .975, 0)                        # ışınsal izdüşüm merkezi
GOZ, GR, GW = A(.0436, .9850, .0520), .0415, .0275      # göz küresi, yarıçapı, göz yarı genişliği
BURUN = A(0, .9405, .1085)
TABAN = dict(w=.0290, yc=.9060, yu=.9012, yl=.9010, tu=.0040, tl=.0064, one=0., cene=0., yanak=0., sis=0., kirik=0., ust=.0163, alt=-.0134, kas=(0, 0, 0), kaskat=0.)
IFADE = dict(
    gulme=dict(w=.0405, yc=.9150, yu=.9075, yl=.8945, tu=.0030, tl=.0056, cene=.002, yanak=1.15, ust=.0142, alt=-.0078, kas=(.0008, .0030, .0028)),
    kahkaha=dict(w=.0400, yc=.9150, yu=.9100, yl=.8755, tu=.0030, tl=.0060, cene=.014, yanak=1.15, ust=.0128, alt=-.0060, kas=(.0040, .0068, .0050)),
    sasirma=dict(yuv=1., w=.0125, yc=.8950, yu=.9040, yl=.8830, tu=.0042, tl=.0052, one=.003, cene=.011, yanak=.05, ust=.0194, alt=-.0156, kas=(.0095, .0105, .0060)),
    tedirgin=dict(w=.0240, yc=.8985, yu=.9022, yl=.9012, tu=.0038, tl=.0058, cene=.000, yanak=-.1, ust=.0168, alt=-.0134, kas=(.0080, .0020, -.0025), kaskat=1.),
    goz_kirp=dict(ust=-.0096, alt=-.0098),
    agiz_ac=dict(w=.0275, yc=.9035, yu=.9050, yl=.8830, cene=.012),
    goz_kis=dict(ust=.0096, alt=-.0068, yanak=.25, kas=(-.0008, -.0005, 0)),
    goz_iri=dict(ust=.0196, alt=-.0156),
    kas_yukari=dict(kas=(.0085, .0110, .0080), ust=.0166),
    kas_cat=dict(kas=(-.0062, -.0030, .0020), kaskat=1.8, ust=.0140),
    kas_tek=dict(kas=(.0060, .0125, .0095), ust=.0176),
    kas_ic=dict(kas=(.0085, .0020, -.0022), kaskat=.8),
    gulum=dict(w=.0385, yc=.9150, yu=.9020, yl=.9018, tu=.0036, tl=.0062, yanak=.75, alt=-.0112),
    dudak_o=dict(yuv=1., w=.0088, yc=.9000, yu=.9050, yl=.8950, tu=.0050, tl=.0058, one=.0085, cene=.004, yanak=-.15),
    dudak_buz=dict(w=.0150, yc=.9015, yu=.9014, yl=.9012, tu=.0062, tl=.0074, one=.0095, yanak=-.15),
    burun_kir=dict(kirik=1.7, yc=.9072, yu=.9032, tu=.0034, alt=-.0092, ust=.0150, yanak=.35, kas=(-.0046, -.0022, 0), kaskat=.8),
    yanak_sis=dict(sis=1., w=.0215, yc=.9022, yu=.9014, yl=.9012, tu=.0040, tl=.0060, one=.003))
AGY = .0030      # ağız burna yakın
for _e in (TABAN, *IFADE.values()):
    for _k in ('yc', 'yu', 'yl'):
        if _k in _e: _e[_k] += AGY
def ifade(ad): e = dict(TABAN); e.update(IFADE.get(ad, {})); return e
def bas_sdf(p, e=TABAN):
    q = p.copy(); q[:, 0] = np.abs(q[:, 0]); s, j, o, z, b = e["yanak"], e["cene"], e["one"], e["sis"], e["kirik"]
    d = elips(q, (0, 1.0250, -.0132), (.1054, .1070, .1177))                 # kafatası
    d = smin(d, elips(q, (0, .9694, -.0517), (.0824, .0888, .0642)), .032)            # ense
    d = smin(d, elips(q, (0, .9530 - .2 * j, .0160), (.0915, .0900, .0800)), .046)    # yüz
    d = smin(d, elips(q, (0, .8685 - j, .0590), (.0215, .0165, .0200)), .046)       # çene ucu: küçük, yumuşak
    d = smin(d, elips(q, (.0470 + .0020 * s + .009 * z, .9300 + .0060 * s - .011 * z, .0560 + .0035 * s + .004 * z), (.0350 + .0025 * s + .007 * z, .0320 + .0010 * s + .007 * z, .0350 + .0025 * s + .005 * z)), .030)   # yanak
    d = smin(d, elips(q, (.0310 + .010 * z, .8975 - .5 * j, .0460 + .004 * z), (.0300 + .004 * z, .0275, .0340 + .004 * z)), .036)        # alt yanak - çene dolgusu
    d = smin(d, kapsul(q, (.022, 1.0160, .0830), (.056, 1.0170, .0700), .0070), .028)    # kaş kemeri
    d = smax(d, -kure(q, (.0400, .9880, .1310), .0275), .022)                       # göz çukuru
    d = smin(d, kure(q, GOZ, GR + .0030), .0080)                                  # kapaklar
    d = smin(d, kapsul(q, (0, .9880, .0850), (0, .9560, .1015), .0045, .0085), .016)   # burun sırtı
    d = smin(d, elips(q, (0, .9412 + .0012 * b, .1105), (.0136, .0120, .0136)), .009)             # burun ucu: yuvarlak düğme
    d = smin(d, elips(q, (.0150 + .0014 * max(s, 0) + .0010 * b, .9375 + .0032 * b, .0990), (.0074, .0072, .0090)), .0055)   # kanatlar
    if b > 0:                                                                       # kırışan burun: sırtın iki yanı kabarır
        d = smin(d, kapsul(q, (.0085, .9640, .0940), (.0165, .9560, .0905), .0022 + .0022 * b), .008)
    d = smin(d, elips(q, (0, .9020 + AGY - .4 * j, .0850 + .8 * o), (.0330 - 1.2 * o, .0205, .0170)), .018)        # ağız tümseği
    d = smax(d, -kapsul(q, (0, .9235, .1190), (0, .9155, .1160), .0055, .0045), .010)      # dudak üstü oluğu
    d = smax(d, -kapsul(q, (0, .8835 + AGY - .8 * j, .1095 + .4 * o), (.018, .8845 + AGY - .8 * j, .1010 + .4 * o), .0050), .014)   # dudak altı çukuru
    if s > 0:   # gülünce burun kanadından ağız köşesine yumuşak kıvrım
        d = smax(d, -(kapsul(q, (.0290, .9400, .1020), (.0520, .9120, .0905), .0012) + .0034 * (1 - min(s, 1))), .014)
    return d
def isin(d, e=TABAN):
    lo = np.full(len(d), .02); hi = np.full(len(d), .17)
    for _ in range(34):
        m = (lo + hi) / 2; ic = bas_sdf(M + d * m[:, None], e) < 0; lo = np.where(ic, m, lo); hi = np.where(ic, hi, m)
    return M + d * lo[:, None]
def on(xy, e=TABAN):
    """Önden (x,y) → yüzey noktası (z boyunca)."""
    xy = np.asarray(xy, float); z = np.linspace(.16, .0, 130); hit = np.zeros(len(xy)); var = np.zeros(len(xy), bool)
    for k in z:
        i = (~var) & (bas_sdf(np.stack([xy[:, 0], xy[:, 1], np.full(len(xy), k)], -1), e) < 0); hit[i] = k; var |= i
    lo, hi = hit, hit + .16 / 129
    for _ in range(18):
        m = (lo + hi) / 2; ic = bas_sdf(np.stack([xy[:, 0], xy[:, 1], m], -1), e) < 0; lo = np.where(ic, m, lo); hi = np.where(ic, hi, m)
    return np.stack([xy[:, 0], xy[:, 1], lo], -1)
def ynorm(p, e=TABAN, h=5e-4): g = np.stack([bas_sdf(p + A(*d), e) - bas_sdf(p - A(*d), e) for d in ((h, 0, 0), (0, h, 0), (0, 0, h))], -1); return birim(g)
def alan(p): d = birim(p - M); th = np.arccos(np.clip(d[:, 2], -1, 1)); ph = np.arctan2(d[:, 1], d[:, 0]); return np.stack([th * np.cos(ph), th * np.sin(ph)], -1)
def alandan(a): th = np.linalg.norm(a, axis=-1); ph = np.arctan2(a[:, 1], a[:, 0]); return np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)
# --- göz kapağı ---
NG = 40
def kapak(e, gen=0., yuk=0.):
    """Badem göz açıklığı (sol göz +x): iç köşe biraz aşağıda, dış köşe yukarıda; üst kapak dışa doğru dolgun."""
    t = 2 * np.pi * np.arange(NG) / NG; c, s = np.cos(t), np.sin(t); x = c * (GW + gen); k = c * .0020
    gu = (1 - np.abs(c) ** 2.5) * (1 + .10 * c); gl = (1 - np.abs(c) ** 2.2) * (1 + .12 * c)
    y = np.where(s >= 0, (e["ust"] + yuk) * gu, (e["alt"] - yuk) * gl) + k
    return np.stack([GOZ[0] + x, GOZ[1] + y], -1), s
def kureye(xy, R): d = R * R - (xy[:, 0] - GOZ[0]) ** 2 - (xy[:, 1] - GOZ[1]) ** 2; return np.stack([xy[:, 0], xy[:, 1], GOZ[2] + np.sqrt(np.maximum(d, (R * .30) ** 2))], -1)
KAPAK_G = ((.0032, .82), (.0062, .42), (.0100, .14))      # kapaktan dışa halkalar ve kapakla birlikte ne kadar kaydıkları (kaş yerinde kalsın)
def sonum(e, k): q = dict(e); q["ust"] = TABAN["ust"] + (e["ust"] - TABAN["ust"]) * k; q["alt"] = TABAN["alt"] + (e["alt"] - TABAN["alt"]) * k; return q
def goz_halkalari(e):
    a, s = kapak(e); h = [kureye(a, GR - .0022), kureye(a, GR + .0007)]
    b, _ = kapak(e, .0010, .0012); h.append(kureye(b, GR + .0025))
    for g, k in KAPAK_G:
        b, _ = kapak(sonum(e, k), g, g * .95); h.append(on(b, e))
    return h, s
# --- ağız ---
NA = 48
def agiz_xy(e, g=0.):
    """g: 0 açıklık, 1 dudak dış sınırı, >1 dışarı metre=(g-1)."""
    t = 2 * np.pi * np.arange(NA) / NA; c, s = np.cos(t), np.sin(t); dis = max(g - 1, 0); k = min(g, 1.)
    w = e["w"] + .0020 * k + dis; x = c * w; u = np.abs(c); gy = max(min(e["yanak"], 1), 0); gu = 1 - u ** 2.1; gl = 1 - u ** (2.2 + .5 * gy)
    yu = e["yc"] + (e["yu"] - e["yc"]) * gu; yl = e["yc"] + (e["yl"] - e["yc"]) * gl
    yay = 1 - .26 * np.exp(-(x / .0034) ** 2) + .16 * np.exp(-((np.abs(x) - .0068) / .0045) ** 2); kal = 1 - u ** 3.0
    dk = .25 + .75 * np.sqrt(np.maximum(1 - u * u, 0))
    y = np.where(s >= 0, yu + e["tu"] * k * kal * yay + dis * dk, yl - e["tl"] * k * (1 - u ** 2.4) - dis * dk)
    y = np.where(np.abs(s) < 1e-6, e["yc"], y)
    if e.get("yuv"): T = .0046 * k + dis; x = c * (e["w"] + T); y = e["yc"] + s * ((e["yu"] - e["yl"]) / 2 + T); kal = np.ones(NA)      # yuvarlak "o"
    return np.stack([x, y], -1), s, kal
AGIZ_G = (.16, .42, .74, 1.0, 1.0009, 1.0036, 1.0080)      # açıklıktan dışa halkalar
def agiz_halkalari(e):
    def kab(xy, dz): p = on(xy, e); y = birim(p - M); return p + y * np.asarray(dz)[:, None]
    a, s, kal = agiz_xy(e, 0); o = np.full(NA, 1.); c = kab(a, -.0030 * o + .5 * e["one"] * 0); mer = c.mean(0)
    ic1 = c.copy(); ic1[:, 1] += np.where(s >= 0, .003, -.003) * kal; ic1[:, 2] -= .008
    ic2 = mer + (c - mer) * A(.94, 1.1, .5); ic2[:, 1] += np.where(s >= 0, .005, -.006) * kal; ic2[:, 2] -= .026
    ic3 = mer + (c - mer) * A(.45, .7, .3); ic3[:, 2] -= .040
    h = [ic3, ic2, ic1, c]; al = np.where(s >= 0, .0020, .0030) * kal
    for g, k in zip(AGIZ_G, (.10, .80, .95, .22, .08, 0., 0.)):
        b, _, _ = agiz_xy(e, g); h.append(kab(b, .0002 * o + al * k))
    return h
KASX = np.linspace(.0165, .0680, 9)
def kas_u(x): return np.clip((x - .0165) / .0515, 0, 1)
def kas_y(x): u = kas_u(x); return 1.0152 + .0034 * np.sin(np.pi * u ** .95) - .0022 * u
def kas_kay(e, u): k = e["kas"]; return np.stack([-.0022 * e["kaskat"] * (1 - u), k[0] * (1 - u) ** 2 + 2.6 * k[1] * u * (1 - u) + k[2] * u ** 2], -1)
def denetim(e):
    """Serbest noktaların kayması için denetim noktaları (xy) ve yeni yerleri."""
    s0, s1 = [], []
    def ek(p0, p1): s0.append(np.asarray(p0, float)[:, :2]); s1.append(np.asarray(p1, float)[:, :2])
    for g in (.74, 1.0, 1.0080): ek(agiz_xy(TABAN, g)[0], agiz_xy(e, g)[0])
    for g, k in ((.0010, 1.),) + KAPAK_G[1:]: ek(kapak(TABAN, g, g * .95)[0], kapak(sonum(e, k), g, g * .95)[0])
    kx = np.stack([KASX, kas_y(KASX)], -1); D = kas_kay(e, kas_u(KASX))
    ek(kx, kx + D); ek(kx + A(0, .018), kx + A(0, .018) + D * A(.6, .55))
    j, s, z, b = e["cene"], e["yanak"], e["sis"], e["kirik"]
    ek([[.0, .8520], [.018, .854], [.038, .862]], [[0, .8520 - j], [.018, .854 - j * .95], [.038, .862 - j * .7]])
    ek([[.054, .922], [.066, .905]], [[.054 + .001 * s + .003 * z, .922 + .0055 * s], [.0665 + .003 * z, .905 + .0025 * s]])
    ek([[.0150, .9335], [.0235, .9375], [.0090, .9330], [.017, .945]], [[.0150 + .0010 * s, .9335 + .0030 * b], [.0235 + .0012 * s, .9375 + .0032 * b], [.0090, .9330 + .0015 * b], [.017 + .001 * s, .945 + .0026 * b]])
    sab = [[0, .941], [0, .950], [0, .962], [0, .980], [0, .9290], [.082, .885], [.092, .92], [.096, .95], [.096, .985], [.092, 1.015], [0, 1.052], [.035, 1.052], [.066, 1.05], [0, 1.085], [.055, 1.085], [.07, .868], [.004, .992], [.104, .94], [.104, 1.045], [0, .82], [.055, .83], [.10, .85]]
    ek(sab, sab); return np.concatenate(s0), np.concatenate(s1)
def bukum(p, e):
    a, b = denetim(e); fl = a[:, 0] > 1e-6; a = np.concatenate([a, a[fl] * A(-1, 1)]); b = np.concatenate([b, b[fl] * A(-1, 1)])
    _, i = np.unique(np.round(a, 6), axis=0, return_index=True); a, b = a[i], b[i]
    K = lambda x, y: np.linalg.norm(x[:, None] - y[None], axis=-1)
    n = len(a); S = np.zeros((n + 3, n + 3)); S[:n, :n] = K(a, a) - np.eye(n) * 4e-4; S[:n, n] = 1; S[:n, n + 1:] = a; S[n:, :n] = S[:n, n:].T; r = np.zeros((n + 3, 2)); r[:n] = b - a
    c = np.linalg.solve(S, r); d = K(p[:, :2], a) @ c[:n] + c[n] + p[:, :2] @ c[n + 1:]
    s = ss(-.01, .035, p[:, 2]); return np.concatenate([d * s[:, None], np.zeros((len(p), 1))], -1)
SINIR = 2.45
def icinde(q, c): return np.logical_xor.reduce([((c[i][1] > q[:, 1]) != (c[i - 1][1] > q[:, 1])) & (q[:, 0] < (c[i - 1][0] - c[i][0]) * (q[:, 1] - c[i][1]) / (c[i - 1][1] - c[i][1] + 1e-15) + c[i][0]) for i in range(len(c))])
def yuz_agi():
    """→ V, F, konum(ifade)→V, halkalar{agiz: içten.. , gozL, gozR}"""
    rng = np.random.default_rng(5); gh, _ = goz_halkalari(TABAN); ah = agiz_halkalari(TABAN); G = alan(gh[-1]); H = alan(ah[-1])
    def aralik(p):
        x, y = np.abs(p[:, 0]), p[:, 1]; r = np.full(len(p), .0155)
        for c, a, b in (((0, .940), .0030, .022), ((.0, .902), .0052, .044), ((.0432, .985), .0056, .038), ((.040, .918), .0060, .034), ((.042, 1.014), .0066, .03)):
            r = np.minimum(r, a + .20 * np.maximum(np.hypot(x - c[0], y - c[1]) - b, 0))
        return np.where(p[:, 2] < 0, .021, np.minimum(r, .013 + .05 * np.maximum(.06 - p[:, 2], 0)))
    ns = 36; ph = 2 * np.pi * np.arange(ns) / ns; sinir = np.stack([np.cos(ph), np.sin(ph)], -1) * SINIR
    a = rng.uniform(-SINIR, SINIR, (90000, 2)); a = a[(np.linalg.norm(a, axis=1) < SINIR - .06) & (a[:, 0] > .012)]
    a = np.concatenate([np.stack([np.zeros(400), np.linspace(-SINIR + .06, SINIR - .06, 400)], -1), a])
    iy = ~(icinde(a, G) | icinde(a, H)); a = a[iy]; p = isin(alandan(a)); r = aralik(p); sab = np.concatenate([gh[-1], ah[-1]]); sab = np.concatenate([sab, sab * A(-1, 1, 1)])
    h = .022; kova = {}; sec_ = []
    def koy(q): kova.setdefault(tuple(np.floor(q / h).astype(int)), []).append(q)
    def yakin(q):
        k = np.floor(q / h).astype(int); m = 9.
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    for o in kova.get((k[0] + dx, k[1] + dy, k[2] + dz), ()): m = min(m, (o[0] - q[0]) ** 2 + (o[1] - q[1]) ** 2 + (o[2] - q[2]) ** 2)
        return m ** .5
    for q in sab: koy(q)
    for i in range(len(a)):
        if a[i, 0] > 0 and p[i, 0] < r[i] * .55: continue
        if yakin(p[i]) > r[i] * .92: sec_.append(i); koy(p[i]); koy(p[i] * A(-1, 1, 1))
    s = a[sec_]; ort = s[:, 0] < 1e-9; say = ns + NA + 2 * NG
    def ucgenle(s):
        yan = s[~ort]; P = np.concatenate([sinir, H, G, G * A(-1, 1), s[ort], yan, yan * A(-1, 1)]); f = Delaunay(P).simplices.astype(np.int64); c = P[f].mean(1)
        f = f[~(icinde(c, H) | icinde(c, G) | icinde(c, G * A(-1, 1)))]; u, w = P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]; cr = u[:, 0] * w[:, 1] - u[:, 1] * w[:, 0]; f[cr < 0] = f[cr < 0][:, ::-1]; return P, f[np.abs(cr) > 1e-9]
    for _ in range(6):
        P, f = ucgenle(s); X = isin(alandan(P)); top = np.zeros_like(X); n = np.zeros(len(X))
        for i, j in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)): np.add.at(top, f[:, i], X[f[:, j]]); np.add.at(n, f[:, i], 1)
        Y = alan(top / np.maximum(n, 1)[:, None]); no, ny = ort.sum(), (~ort).sum(); s2 = s.copy(); k = Y[say:say + no]; k[:, 0] = 0; s2[ort] = .4 * s[ort] + .6 * k; s2[~ort] = .4 * s[~ort] + .6 * Y[say + no:say + no + ny]; s = s2
    P, f = ucgenle(s)
    halkaH = ns + np.arange(NA); halkaG = halkaH[-1] + 1 + np.arange(NG); halkaGR = halkaG + NG; n = len(P); F = [f]; nn = n
    ed = set(map(tuple, np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1).tolist()))
    for h_ in (halkaH, halkaG, halkaGR):
        ek = [1 for q, w in zip(h_, np.roll(h_, -1)) if tuple(sorted((int(q), int(w)))) not in ed]
        if ek: print("UYARI halka kenarı eksik", len(ek))
    R = {"agiz": [halkaH], "gozL": [halkaG], "gozR": [halkaGR]}
    for ad, m, k in (("agiz", NA, len(ah) - 1), ("gozL", NG, len(gh) - 1), ("gozR", NG, len(gh) - 1)):
        for _ in range(k):
            y = nn + np.arange(m); nn += m; d = R[ad][-1]; q = np.arange(m); r_ = (q + 1) % m; t = np.concatenate([np.stack([d[q], d[r_], y[r_]], -1), np.stack([d[q], y[r_], y[q]], -1)]); F.append(t[:, ::-1] if ad == "gozR" else t); R[ad].append(y)
    mer = nn; nn += 1; y = R["agiz"][-1]; F.append(np.stack([y, np.roll(y, -1), np.full(NA, mer)], -1)); F = np.concatenate(F); toplam = nn; TB = []
    def konum(e):
        V = np.zeros((toplam, 3)); T = isin(alandan(P))
        V[:n] = T if e is TABAN else isin(birim(T + bukum(T, e) - M), e)
        gg, _ = goz_halkalari(e); aa = agiz_halkalari(e)
        for r, h in zip(R["agiz"], aa[::-1]): V[r] = h
        for r, h in zip(R["gozL"], gg[::-1]): V[r] = h
        for r, h in zip(R["gozR"], gg[::-1]): V[r] = h * A(-1, 1, 1)
        if e is not TABAN:      # ağız çevresinde kaymayı yumuşat (dudaklar sabit)
            D = V - TB[0]; yak = np.exp(-(np.maximum(np.hypot(np.abs(T[:, 0]) - .032, T[:, 1] - .905) - .012, 0) / .010) ** 2) * (T[:, 2] > .03); yak[halkaG] = yak[halkaGR] = 0; yak[halkaH] = .5
            for _ in range(6):
                t = np.zeros_like(D); c = np.zeros(toplam)
                for i, j in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)): np.add.at(t, F[:, i], D[F[:, j]]); np.add.at(c, F[:, i], 1)
                m = np.zeros(toplam); m[:n] = yak; D = D + (t / np.maximum(c, 1)[:, None] - D) * m[:, None] * .7
            V = TB[0] + D
        V[mer] = aa[0].mean(0) - A(0, 0, .004); return V
    V = konum(TABAN); TB.append(V); print("yüz", len(V), "nokta", len(F), "üçgen"); return V, F, konum, R, mer
