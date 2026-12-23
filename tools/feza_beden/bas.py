"""Baş: yüz ağı, göz kapakları, dudaklar, dişler, gözler, kulaklar, boyun ve yüz ifadeleri."""
from temel import *
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
M = A(0, .985, 0)                       # ışınsal izdüşüm merkezi
GOZ, GR = A(.0430, .9945, .0540), .0345   # göz küresi
TABAN = dict(w=.0272, yc=.9240, yu=.9168, yl=.9166, tu=.0042, tl=.0050, cene=0., yanak=0., ust=.0134, alt=-.0098, kas=(0, 0, 0), kaskat=0.)
IFADE = dict(
    gulme=dict(w=.0385, yc=.9322, yu=.9222, yl=.9080, tu=.0030, tl=.0046, cene=.002, yanak=1., ust=.0110, alt=-.0064, kas=(.0006, .0030, .0030)),
    kahkaha=dict(w=.0375, yc=.9322, yu=.9248, yl=.8910, tu=.0032, tl=.0055, cene=.014, yanak=1.15, ust=.0112, alt=-.0062, kas=(.0036, .0068, .0050)),
    sasirma=dict(yuv=1., w=.0098, yc=.9100, yu=.9200, yl=.9000, tu=.0040, tl=.0048, cene=.009, yanak=.30, ust=.0186, alt=-.0116, kas=(.0112, .0118, .0045)),
    tedirgin=dict(w=.0235, yc=.9130, yu=.9185, yl=.9135, tu=.0040, tl=.0056, cene=.002, yanak=-.1, ust=.0162, alt=-.0108, kas=(.0075, .002, -.002), kaskat=1.),
    goz_kirp=dict(ust=-.0078, alt=-.0084),
    agiz_ac=dict(w=.0250, yc=.9165, yu=.9210, yl=.8960, cene=.012))
def ifade(ad): e = dict(TABAN); e.update(IFADE.get(ad, {})); return e
def bas_sdf(p, e=TABAN):
    q = p.copy(); q[:, 0] = np.abs(q[:, 0]); s, j = e["yanak"], e["cene"]
    d = elips(q, (0, 1.032, -.012), (.0985, .1000, .1100))                 # kafatası
    d = smin(d, elips(q, (0, .9800, -.0480), (.0770, .0830, .0600)), .030)            # ense
    d = smin(d, elips(q, (0, .9600 - .2 * j, .0160), (.0840, .0860, .0770)), .060)    # yüz
    d = smin(d, elips(q, (0, .8880 - j, .0530), (.0270, .0185, .0215)), .050)       # çene ucu
    d = smin(d, elips(q, (.0460 + .001 * s, .9420 + .0045 * s, .0530 + .0025 * s), (.0315 + .002 * s, .0300 + .0015 * s, .0330 + .002 * s)), .032)        # yanak
    d = smin(d, elips(q, (.0285, .9140 - .5 * j, .0430), (.0270, .0265, .0330)), .034)        # alt yanak - çene dolgusu
    d = smin(d, kapsul(q, (.024, 1.0230, .0800), (.052, 1.0240, .0690), .0070), .026)    # kaş kemeri
    d = smax(d, -kure(q, (.0360, .9960, .1190), .0230), .022)                       # göz çukuru
    d = smax(d, -elips(q, (.0215, .9945, .1010), (.0105, .0180, .0145)), .014)        # burun kökü yanı
    d = smin(d, kure(q, GOZ, GR + .0032), .0085)                                  # kapaklar
    d = smin(d, kapsul(q, (0, .9960, .0785), (0, .9680, .0965), .0048, .0078), .015)   # burun sırtı
    d = smin(d, elips(q, (0, .9585, .1010), (.0138, .0115, .0125)), .010)             # burun ucu
    d = smin(d, elips(q, (.0143 + .001 * max(s, 0), .9556, .0924), (.0074, .0072, .0086)), .0065)   # kanatlar
    d = smin(d, elips(q, (0, .9180 - .4 * j, .0790), (.0310, .0190, .0150)), .018)        # ağız tümseği
    d = smax(d, -kapsul(q, (0, .9000 - .8 * j, .1015), (.018, .9010 - .8 * j, .0935), .0045), .014)   # dudak altı çukuru
    if s > 0:   # gülünce burun kanadından ağız köşesine kıvrım
        d = smax(d, -(kapsul(q, (.0245, .9560, .0935), (.0455, .9270, .0820), .0012) + .0030 * (1 - min(s, 1))), .012)
    return d
def isin(d, e=TABAN):
    """M merkezinden d yönünde yüzey noktası."""
    lo = np.full(len(d), .02); hi = np.full(len(d), .16)
    for _ in range(34):
        m = (lo + hi) / 2; ic = bas_sdf(M + d * m[:, None], e) < 0; lo = np.where(ic, m, lo); hi = np.where(ic, hi, m)
    return M + d * lo[:, None]
def on(xy, e=TABAN):
    """Önden (x,y) → yüzey noktası (z boyunca)."""
    xy = np.asarray(xy, float); z = np.linspace(.15, .0, 120); hit = np.zeros(len(xy)); var = np.zeros(len(xy), bool)
    for k in z:
        i = (~var) & (bas_sdf(np.stack([xy[:, 0], xy[:, 1], np.full(len(xy), k)], -1), e) < 0); hit[i] = k; var |= i
    lo, hi = hit, hit + .15 / 119
    for _ in range(18):
        m = (lo + hi) / 2; ic = bas_sdf(np.stack([xy[:, 0], xy[:, 1], m], -1), e) < 0; lo = np.where(ic, m, lo); hi = np.where(ic, hi, m)
    return np.stack([xy[:, 0], xy[:, 1], lo], -1)
def alan(p): d = birim(p - M); th = np.arccos(np.clip(d[:, 2], -1, 1)); ph = np.arctan2(d[:, 1], d[:, 0]); return np.stack([th * np.cos(ph), th * np.sin(ph)], -1)
def alandan(a): th = np.linalg.norm(a, axis=-1); ph = np.arctan2(a[:, 1], a[:, 0]); return np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)
# --- göz kapağı ---
NG = 36
def kapak(e, gen=0., yuk=0.):
    """Göz açıklığı çevresi, xy (sol göz +x). Badem: iç köşe biraz aşağıda, dış köşe yukarıda."""
    t = 2 * np.pi * np.arange(NG) / NG; c, s = np.cos(t), np.sin(t); W = .0238 + gen
    x = c * W; k = c * .0016; g = 1 - np.abs(c) ** 2.3
    ust = (e["ust"] + yuk) * g * (1 - .10 * c); alt = (e["alt"] - yuk) * g * (1 + .10 * c)
    y = np.where(s >= 0, ust, alt) + k + (0 if gen == 0 else np.sign(s) * 0)
    return np.stack([GOZ[0] + x, GOZ[1] + y], -1), s
def kureye(xy, R): d = R * R - (xy[:, 0] - GOZ[0]) ** 2 - (xy[:, 1] - GOZ[1]) ** 2; return np.stack([xy[:, 0], xy[:, 1], GOZ[2] + np.sqrt(np.maximum(d, (R * .30) ** 2))], -1)
def goz_halkalari(e):
    a, s = kapak(e); h = [kureye(a, GR - .0012), kureye(a, GR + .0006)]
    b, _ = kapak(e, .0011, .0011); h.append(kureye(b, GR + .0026))
    for g in (.0030, .0056, .0090):
        b, _ = kapak(e, g, g * .95); h.append(on(b, e))
    return h, s
# --- ağız ---
NA = 44
def agiz_xy(e, g=0., sekil=0.):
    """g: 0 açıklık, 1 dudak dış sınırı (arada orta), >1 dışarı metre=(g-1)."""
    t = 2 * np.pi * np.arange(NA) / NA; c, s = np.cos(t), np.sin(t); dis = max(g - 1, 0); k = min(g, 1.)
    w = e["w"] + .0022 * k + dis; x = c * w; u = np.abs(c); gu = 1 - u ** 2.2; gl = 1 - u ** (2.4 + .5 * max(e["yanak"], 0))
    yu = e["yc"] + (e["yu"] - e["yc"]) * gu; yl = e["yc"] + (e["yl"] - e["yc"]) * gl
    yay = 1 - .30 * np.exp(-(x / .0035) ** 2) + .14 * np.exp(-((np.abs(x) - .0065) / .0045) ** 2)
    kal = 1 - u ** 3.2
    y = np.where(s >= 0, yu + e["tu"] * k * kal * yay + dis * (.25 + .75 * np.sqrt(np.maximum(1 - u * u, 0))), yl - e["tl"] * k * kal - dis * (.25 + .75 * np.sqrt(np.maximum(1 - u * u, 0))))
    y = np.where(np.abs(s) < 1e-6, e["yc"], y)
    if e.get("yuv"): T = .0044 * k + dis; x = c * (e["w"] + T); y = e["yc"] + s * ((e["yu"] - e["yl"]) / 2 + T); kal = np.ones(NA)      # yuvarlak "o"
    return np.stack([x, y], -1), s, kal
def agiz_halkalari(e):
    d = 2 * np.pi * np.arange(NA) / NA; h = []
    def kab(xy, dz): p = on(xy, e); y = birim(p - M); return p + y * np.asarray(dz)[:, None]
    a, s, kal = agiz_xy(e, 0); o = np.full(NA, 1.); acik = e["yu"] - e["yl"]
    # iç cep: arkaya doğru
    c = kab(a, -.0045 * o); mer = c.mean(0)
    ic1 = c.copy(); ic1[:, 1] += np.where(s >= 0, .004, -.004) * kal; ic1[:, 2] -= .008
    ic2 = mer + (c - mer) * A(.92, 1.1, .5); ic2[:, 1] += np.where(s >= 0, .005, -.006) * kal; ic2[:, 2] -= .024
    ic3 = mer + (c - mer) * A(.45, .7, .3); ic3[:, 2] -= .036
    h += [ic3, ic2, ic1, c]
    b, _, _ = agiz_xy(e, .30); h.append(kab(b, .0008 * o + .0014 * kal))
    b, _, _ = agiz_xy(e, .66); h.append(kab(b, .0006 * o + np.where(s >= 0, .0009, .0011) * kal))
    b, _, _ = agiz_xy(e, 1.0); h.append(kab(b, .0004 * o))
    b, _, _ = agiz_xy(e, 1.0024); h.append(kab(b, .0 * o))
    b, _, _ = agiz_xy(e, 1.0060); h.append(kab(b, -.0001 * o - .0004 * max(e["yanak"], 0) * ss(.55, .95, np.abs(np.cos(d))))) 
    return h
KASX = np.linspace(.0145, .0640, 7)
def kas_y(x): u = (x - .0145) / .0495; return 1.0207 + .0050 * np.sin(np.pi * np.clip(u, 0, 1) ** .92) - .0026 * u
def denetim(e):
    """Serbest noktaların kayması için denetim noktaları (xy) ve yeni yerleri."""
    s0, s1 = [], []
    def ek(p0, p1): s0.append(np.asarray(p0, float)[:, :2]); s1.append(np.asarray(p1, float)[:, :2])
    for g in (.66, 1.0, 1.006): ek(agiz_xy(TABAN, g)[0], agiz_xy(e, g)[0])
    for g in (.0011, .0056, .0090): ek(kapak(TABAN, g, g)[0], kapak(e, g, g)[0])
    kx = np.stack([KASX, kas_y(KASX)], -1); u = np.linspace(0, 1, 7); k = e["kas"]; dy = k[0] * (1 - u) ** 2 + 2 * k[1] * u * (1 - u) * 1.3 + k[2] * u ** 2
    ek(kx, kx + np.stack([-.002 * e["kaskat"] * (1 - u), dy], -1)); ek(kx - A(0, .0052), kx - A(0, .0052) + np.stack([0 * u, dy * .92], -1)); ek(kx + A(0, .02), kx + A(0, .02) + np.stack([0 * u, dy * .45], -1))
    j, s = e["cene"], e["yanak"]
    ek([[.0, .8700], [.016, .872], [.034, .880]], [[0, .8700 - j], [.016, .872 - j * .95], [.034, .880 - j * .7]])
    ek([[.050, .938], [.060, .925]], [[.050 + .001 * s, .938 + .0045 * s], [.0605, .925 + .002 * s]])
    sab = [[0, .958], [0, .966], [0, .975], [0, .99], [.012, .955], [.014, .962], [.019, .956], [.008, .949], [0, .948], [.075, .905], [.083, .93], [.088, .96], [.088, .99], [.085, 1.02], [0, 1.06], [.03, 1.06], [.06, 1.055], [0, 1.09], [.05, 1.09], [.06, .885], [.004, 1.0], [.095, .95], [.095, 1.05], [0, .84], [.05, .85], [.09, .87]]
    ek(sab, sab); return np.concatenate(s0), np.concatenate(s1)
def bukum(p, e):
    a, b = denetim(e); fl = a[:, 0] > 1e-6; a = np.concatenate([a, a[fl] * A(-1, 1)]); b = np.concatenate([b, b[fl] * A(-1, 1)])
    _, i = np.unique(np.round(a, 6), axis=0, return_index=True); a, b = a[i], b[i]
    K = lambda x, y: (lambda r: r)(np.linalg.norm(x[:, None] - y[None], axis=-1))
    n = len(a); S = np.zeros((n + 3, n + 3)); S[:n, :n] = K(a, a) - np.eye(n) * 2e-4; S[:n, n] = 1; S[:n, n + 1:] = a; S[n:, :n] = S[:n, n:].T; r = np.zeros((n + 3, 2)); r[:n] = b - a
    c = np.linalg.solve(S, r); d = K(p[:, :2], a) @ c[:n] + c[n] + p[:, :2] @ c[n + 1:]
    s = ss(-.01, .035, p[:, 2]); return np.concatenate([d * s[:, None], np.zeros((len(p), 1))], -1)
SINIR = 2.45
def yuz_agi():
    rng = np.random.default_rng(5); gh, gs = goz_halkalari(TABAN); ah = agiz_halkalari(TABAN)
    # alan düzleminde halkalar
    G = [alan(h) for h in gh[1:]]; H = [alan(h) for h in ah[3:]]
    def aralik(p):
        x, y = np.abs(p[:, 0]), p[:, 1]; r = np.full(len(p), .0150)
        for c, a, b in (((0, .957), .0036, .018), ((.0, .918), .0050, .038), ((.043, .9945), .0050, .036), ((.036, .935), .0062, .034), ((.04, 1.022), .0065, .03)):
            r = np.minimum(r, a + .20 * np.maximum(np.hypot(x - c[0], y - c[1]) - b, 0))
        return np.where(p[:, 2] < 0, .020, np.minimum(r, .013 + .05 * np.maximum(.06 - p[:, 2], 0)))
    ns = 40; ph = 2 * np.pi * np.arange(ns) / ns; sinir = np.stack([np.cos(ph), np.sin(ph)], -1) * SINIR
    a = rng.uniform(-SINIR, SINIR, (90000, 2)); a = a[(np.linalg.norm(a, axis=1) < SINIR - .06) & (a[:, 0] > .012)]
    orta = np.stack([np.zeros(400), np.linspace(-SINIR + .06, SINIR - .06, 400)], -1); a = np.concatenate([orta, a])
    p = isin(alandan(a)); r = aralik(p); sab = np.concatenate([isin(alandan(G[-1])), isin(alandan(H[-1]))]); sab = np.concatenate([sab, sab * A(-1, 1, 1)])
    from mathutils.kdtree import KDTree
    # açıklık içindekileri at
    def icinde(q, c): return np.logical_xor.reduce([((c[i][1] > q[:, 1]) != (c[i - 1][1] > q[:, 1])) & (q[:, 0] < (c[i - 1][0] - c[i][0]) * (q[:, 1] - c[i][1]) / (c[i - 1][1] - c[i][1] + 1e-15) + c[i][0]) for i in range(len(c))])
    iy = ~(icinde(a, G[-1]) | icinde(a, H[-1])); a, p, r = a[iy], p[iy], r[iy]
    sec_ = []; h = .02; kova = {}
    def yakin(q, rr):
        k = tuple(np.floor(q / h).astype(int)); m = 9
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    for o in kova.get((k[0] + dx, k[1] + dy, k[2] + dz), ()):
                        d = np.sqrt(((o - q) ** 2).sum()); m = min(m, d)
        return m
    def koy(q): kova.setdefault(tuple(np.floor(q / h).astype(int)), []).append(q)
    for q in sab: koy(q)
    for i in range(len(a)):
        if a[i, 0] > 0 and p[i, 0] < r[i] * .55: continue
        if yakin(p[i], r[i]) > r[i] * .92: sec_.append(i); koy(p[i]); koy(p[i] * A(-1, 1, 1))
    s = a[sec_]; ort = s[:, 0] < 1e-9
    def ucgenle(s):
        yan = s[~ort]; pts = [sinir]; ed = [np.stack([np.arange(ns), (np.arange(ns) + 1) % ns], -1)]; say = ns
        for c in (H[-1], G[-1], G[-1] * A(-1, 1)): n = len(c); pts.append(c); ed.append(np.stack([np.arange(n), (np.arange(n) + 1) % n], -1) + say); say += n
        pts += [s[ort], yan, yan * A(-1, 1)]; P = np.concatenate(pts); r = delaunay_2d_cdt([Vector(q) for q in P], np.concatenate(ed).tolist(), [], 0, 1e-7)
        assert len(r[0]) == len(P), (len(r[0]), len(P)); f = np.array(r[2]); o = np.array([q[0] for q in r[3]]); f = o[f]; c = P[f].mean(1)
        f = f[~(icinde(c, H[-1]) | icinde(c, G[-1]) | icinde(c, G[-1] * A(-1, 1)))]; return P, f, say
    for tur in range(6):   # yumuşat
        P, f, say = ucgenle(s); X = isin(alandan(P)); top = np.zeros_like(X); n = np.zeros(len(X))
        for i, j in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)): np.add.at(top, f[:, i], X[f[:, j]]); np.add.at(n, f[:, i], 1)
        Y = alan(top / np.maximum(n, 1)[:, None]); no, ny = ort.sum(), (~ort).sum(); s2 = s.copy(); k = Y[say:say + no]; k[:, 0] = 0; s2[ort] = .4 * s[ort] + .6 * k; s2[~ort] = .4 * s[~ort] + .6 * Y[say + no:say + no + ny]; s = s2
    P, f, say = ucgenle(s)
    # tam ağ: P noktaları + iç halkalar
    halkaH = ns + np.arange(NA); halkaG = ns + NA + np.arange(NG); halkaGR = halkaG + NG; n = len(P); F = [f]; ek = []
    nn = [n]
    def bag(d, i, m, ters):   # dış halka d, iç halka i
        q = np.arange(m); r = (q + 1) % m; a_, b_, c_, d_ = d[q], d[r], i[r], i[q]; t = np.concatenate([np.stack([a_, b_, c_], -1), np.stack([a_, c_, d_], -1)]); F.append(t[:, ::-1] if ters else t)
    ringler = {"agiz": [halkaH], "gozL": [halkaG], "gozR": [halkaGR]}
    for ad, m, k in (("agiz", NA, len(ah) - 1), ("gozL", NG, len(gh) - 1), ("gozR", NG, len(gh) - 1)):
        for _ in range(k):
            y = nn[0] + np.arange(m); nn[0] += m; bag(ringler[ad][-1], y, m, ad == "gozR"); ringler[ad].append(y)
    mer = nn[0]; nn[0] += 1; y = ringler["agiz"][-1]; F.append(np.stack([y, np.roll(y, -1), np.full(NA, mer)], -1)); F = np.concatenate(F); toplam = nn[0]
    HAL = np.zeros(0, int); TB = []
    def konum(e):
        V = np.zeros((toplam, 3)); T = isin(alandan(P))
        if e is TABAN: V[:n] = T
        else: V[:n] = isin(birim(T + bukum(T, e) - M), e)
        gg, _ = goz_halkalari(e); aa = agiz_halkalari(e)
        for r, h in zip(ringler["agiz"], aa[::-1]): V[r] = h
        for r, h in zip(ringler["gozL"], gg[::-1]): V[r] = h
        for r, h in zip(ringler["gozR"], gg[::-1]): V[r] = h * A(-1, 1, 1)
        if e is not TABAN:      # ağız çevresinde kaymayı yumuşat (dudaklar sabit)
            D = V - TB[0]; yak = np.exp(-(np.maximum(np.hypot(np.abs(T[:, 0]) - .030, T[:, 1] - .922) - .010, 0) / .008) ** 2) * (T[:, 2] > .03); yak[HAL] = 0; yak[halkaG] = yak[halkaGR] = 0; yak[halkaH] = .6
            for _ in range(6): t = np.zeros_like(D); c = np.zeros(toplam); [(np.add.at(t, F[:, i], D[F[:, j]]), np.add.at(c, F[:, i], 1)) for i, j in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2))]; m = np.zeros(toplam); m[:n] = yak; D = D + (t / np.maximum(c, 1)[:, None] - D) * m[:, None] * .7
            V = TB[0] + D
        V[mer] = aa[0].mean(0) - A(0, 0, .004); return V
    V = konum(TABAN); TB.append(V); nrm = nokta_normali(V, F)
    if (nrm[say:n] * birim(V[say:n] - M)).sum(-1).mean() < 0: F = F[:, ::-1]
    # uv: alan düzlemi; iç halkalar kendi yönünde içeri
    a = alan(V); r = np.linalg.norm(a, axis=1); a = a / (1 + .30 * r)[:, None]
    dud = np.zeros(toplam); ag_ = np.zeros(toplam); kpk = np.zeros(toplam)
    R = ringler["agiz"]; dud[R[2]] = .75; dud[R[3]] = 1; dud[R[4]] = 1; dud[R[5]] = 1; ag_[R[5]] = .30; ag_[R[6]] = 1
    for x in R[7:]: ag_[x] = 1
    ag_[mer] = 1
    for k in ("gozL", "gozR"): R = ringler[k]; kpk[R[3]] = .45; kpk[R[4]] = 1; kpk[R[5]] = 1
    for ad, der in (("agiz", 3), ("gozL", 1), ("gozR", 1)):    # uv'de iç halkalar üst üste binmesin
        R = ringler[ad]; c = a[R[-1 - der]].mean(0); d0 = a[R[-1 - der]]
        for q, y in enumerate(R[-der:]): a[y] = c + (d0 - c) * ((.80 - .17 * q) if ad == "agiz" else .90)
        if ad == "agiz": a[mer] = c
    lim = SINIR / (1 + .30 * SINIR); uv = np.stack([a[:, 0] / lim * .5 + .5, a[:, 1] / lim * .5 + .5], -1); uv[:, 1] = np.clip((uv[:, 1] - .10) / .90, 0, 1)
    print("yüz", len(V), "nokta", len(F), "üçgen"); return V, F, uv, konum, dict(dudak=dud, agiz=ag_, kapak=kpk), ringler
def goz_agi(R=GR):
    """Göz küresinin ön kısmı. uv önden düz."""
    n, hk = 20, 6; v = [A(0, 0, R)]; f = []
    for i in range(1, hk + 1):
        th = 1.22 * i / hk
        for j in range(n): p = 2 * np.pi * j / n; v.append(A(np.sin(th) * np.cos(p), np.sin(th) * np.sin(p), np.cos(th)) * R)
    for j in range(n): f.append([0, 1 + j, 1 + (j + 1) % n])
    for i in range(hk - 1):
        for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; f += [[a, a + n, b + n], [a, b + n, b]]
    v = np.array(v); return v, np.array(f), np.clip(v[:, :2] / R * .5 + .5, 0, 1)
def kirpik(e, ks=22):
    """Üst kirpik: kapak kenarından dışa kıvrılan ince şerit."""
    a, s = kapak(e, .0004, .0004); u = np.linspace(.02, .97, ks); t = u * np.pi; i = t / (2 * np.pi) * NG; i0 = np.floor(i).astype(int); fr = (i - i0)[:, None]
    b = kapak(e, .0011, .0011)[0]; k0 = kureye(a[i0 % NG] * (1 - fr) + a[(i0 + 1) % NG] * fr, GR + .0010); k1 = kureye(b[i0 % NG] * (1 - fr) + b[(i0 + 1) % NG] * fr, GR + .0030)
    dis = np.clip(1 - u / .62, 0, 1); uz = (.0006 + .0026 * dis ** .8) * np.minimum(1, np.minimum(u, 1 - u) * 14 + .25); kapali = ss(0, -.007, e["ust"])
    yon = birim(np.stack([.75 * np.cos(t), .55 * np.sin(t) * (1 - 2.0 * kapali), np.full(ks, .75)], -1)); uc = k1 + yon * uz[:, None] + A(0, .0006, 0) * (1 - 2 * kapali)
    return np.concatenate([k0, uc, k1 + A(0, .0004, .0002)])
def dis_agi(ust=True):
    """Diş sırası: yay üzerinde hafif bombeli süt dişleri."""
    n = 8 if ust else 8; gen = A(*([.0052, .0060, .0072, .0082, .0082, .0072, .0060, .0052] if ust else [.0052, .0058, .0058, .0056, .0056, .0058, .0058, .0052])); boyl = A(*([.0066, .0074, .0074, .0082, .0082, .0074, .0074, .0066] if ust else [.0066] * 8))
    x = np.concatenate([[0], np.cumsum(gen)]); x -= x[-1] / 2; v, f, uv = [], [], []; R = .0290
    def yay(sx, y, d): th = sx / R; return A(np.sin(th) * (R + d), y, (np.cos(th) - 1) * (R + d))
    for i in range(n):
        us = [0, .10, .35, .65, .90, 1]; vs = [0, .14, .5, 1]; o = len(v)
        for b_, vv in enumerate(vs):
            for a_, u in enumerate(us):
                kose = 1 if vv > 0 else 0; bom = (.0013 * (1 - (2 * u - 1) ** 4) + .0002) * (1 if vv > 0 else .3); dar = 1 - .10 * vv
                kesik = (.0007 * abs(2 * u - 1) ** 4) if vv == 0 else 0; sx = x[i] + gen[i] * (.5 + (u - .5) * .97 * dar); y = -boyl[i] * (1 - vv) + kesik; v.append(yay(sx, y, bom)); uv.append(((i + .04 + .92 * u) / n, .05 + .9 * vv))
        w = len(us)
        for b_ in range(len(vs) - 1):
            for a_ in range(w - 1): p = o + b_ * w + a_; f += [[p, p + 1, p + w + 1], [p, p + w + 1, p + w]]
        o2 = len(v)   # alt yüzü (derinlik)
        for u in us: v.append(yay(x[i] + gen[i] * (.5 + (u - .5) * .9), -boyl[i] + .0006, -.0040)); uv.append(((i + .04 + .92 * u) / n, .02))
        for a_ in range(w - 1): f += [[o2 + a_, o2 + a_ + 1, o + a_ + 1], [o2 + a_, o + a_ + 1, o + a_]]
    v, f = np.array(v), np.array(f)
    v[:, 1] += (.0030 if ust else .0008) * (v[:, 0] / .0215) ** 2      # gülüş çizgisi: yan dişler yukarıda
    if not ust: v[:, 1] *= -1; f = f[:, ::-1]
    return v, f, np.array(uv)
def dil_agi():
    n, m = 9, 6; v, f, uv = [], [], []
    for i in range(m):
        for j in range(n):
            u, w = j / (n - 1) * 2 - 1, i / (m - 1); g = .0150 * np.sqrt(max(1 - w ** 3.2, .04)); v.append(A(u * g, .0050 * (1 - u * u) - .0022 * np.exp(-(u * 4) ** 2) + .0040 * np.sin(w * 2.4) - .002, -.030 + .030 * w)); uv.append((u * .5 + .5, w))
    for i in range(m - 1):
        for j in range(n - 1): a = i * n + j; f += [[a, a + n + 1, a + 1], [a, a + n, a + n + 1]]
    return np.array(v), np.array(f), np.array(uv)
def kulak_sdf(p):
    """Sol kulak, yerel eksen: x dışa, y yukarı, z öne. Merkez (0,0,0), boy ~5 cm."""
    q = p.copy(); y, z = q[:, 1], q[:, 2]
    d = elips(q, (0, .002, 0), (.0062, .0250, .0165)); d = smin(d, elips(q, (-.001, -.0170, .0035), (.0060, .0105, .0085)), .008)
    d = smax(d, -elips(q, (.0085, .0030, .0025), (.0085, .0175, .0100)), .0035)      # çanak
    t = np.linspace(-.5, 3.5, 14); hel = np.stack([.0050 + 0 * t, .0030 + .0205 * np.sin(t), -.0128 * np.cos(t)], -1)
    for a, b in zip(hel[:-1], hel[1:]): d = smin(d, kapsul(q, a, b, .0033), .0020)
    d = smin(d, kapsul(q, (.0030, .0120, -.0030), (.0040, -.0070, -.0060), .0024, .0028), .0040); d = smin(d, elips(q, (.0036, -.0060, .0110), (.0030, .0042, .0030)), .003)
    return d
def boyun_sdf(p): q = p.copy(); d = kapsul(q, (0, .74, -.012), (0, .94, -.022), .0390, .0420); return smin(d, elips(q, (0, .752, -.006), (.085, .035, .045)), .03)
