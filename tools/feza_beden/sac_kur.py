"""Feza'nın yeni saçı: düz-dağınık orta kahve, kahküllü. Az sayıda iri ve yumuşak tutam; çizgi yalnız tutam aralarında. yuz_kur.py çağırır."""
from yuz_sekil import *
K = A(0, 1.0272, -.0112); D = np.pi / 180
def yon(az, el): az, el = np.asarray(az, float) * D, np.asarray(el, float) * D; return np.stack([np.sin(az) * np.cos(el), np.sin(el) + 0 * az, np.cos(az) * np.cos(el)], -1)
_yuz = dict(TABAN)
def deri(u):
    lo = np.full(len(u), .02); hi = np.full(len(u), .18)
    for _ in range(24): m = (lo + hi) / 2; ic = bas_sdf(K + u * m[:, None], _yuz) < 0; lo = np.where(ic, m, lo); hi = np.where(ic, hi, m)
    return lo
def cizgi(a): return np.interp(np.abs(a), [0, 40, 54, 62, 70, 82, 95, 110, 130, 150, 180], [6, 4, -8, -24, -29, -22, -27, -42, -55, -62, -64])
def kep(n=30, m=8):
    az = np.arange(n) * 360 / n - 180; v = [K + yon(0, 90) * (deri(yon([0.], [90.]))[0] + .047)]; uv = [(.25, .98)]; f = []
    sinir = np.interp(np.abs(az), [0, 25, 45, 58, 66, 80, 95, 112, 135, 180], [27, 25, 17, 2, -14, -14, -20, -38, -52, -58])
    for i in range(1, m + 1):
        s = i / m; el = 90 + (sinir - 90) * s; u = yon(az, el); h = .0045 + .0315 * ss(1.02, .50, s) + .0130 * ss(.62, .20, s); v += list(K + u * (deri(u) + h)[:, None]); uv += [(.10 + .30 * abs(((j * 3 / n) % 1) * 2 - 1), 1 - s) for j in range(n)]
    for j in range(n): f.append([0, 1 + j, 1 + (j + 1) % n])
    for i in range(m - 1):
        for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; f += [[a, a + n, b + n], [a, b + n, b]]
    v, f = np.array(v), np.array(f); q = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f[:, ::-1] if (q * (v[f].mean(1) - K)).sum() < 0 else f; return v, f, np.array(uv), np.full((len(v), 3), .86)
KES = np.array([-1, -.38, .38, 1.]); KAB = np.array([-.20, .11, .11, -.20])
def tutam(kok, uc, h0, h1, h2, gen, rng, kiv=0., kalk=0., seg=6, sivri=3., ton=1.):
    """Kökten uca, deriden yükseklikleri verilen yassı-bombeli tutam; ucu yumuşakça sivrilir."""
    a, b = yon(*kok), yon(*uc); ac = np.arccos(np.clip(a @ b, -1, 1)); s = np.linspace(0, 1, seg + 1) ** .9
    u = (np.sin((1 - s) * ac)[:, None] * a + np.sin(s * ac)[:, None] * b) / np.sin(ac); y0 = birim(np.cross(u, np.gradient(u, axis=0))); u = birim(u + y0 * (kiv * D * np.sin(s * np.pi * 1.25) * s)[:, None])
    h = h0 * (1 - s) ** 2 + 2.5 * h1 * s * (1 - s) + h2 * s ** 2 + kalk * s ** 3; p = K + u * (deri(u) + h)[:, None]; t = birim(np.gradient(p, axis=0)); n = birim(u - t * (u * t).sum(-1, keepdims=True)); y = np.cross(t, n)
    w = gen * np.minimum(1, .45 + 1.9 * s) * np.maximum(1 - s ** sivri, 0) ** .75; m = 4; V, U, C = [], [], []; var = rng.integers(0, 2)
    for i in range(seg):
        for c, d in zip(KES, KAB): V.append(p[i] + y[i] * c * w[i] * .5 + n[i] * d * w[i]); U.append(((var + .03 + .94 * (c * .5 + .5)) / 2, 1 - s[i])); C.append(ton * (.80 + .20 * ss(0, .4, s[i])) * (1 if abs(c) < .9 else .90))
    V.append(p[-1]); U.append(((var + .5) / 2, 0.)); C.append(ton); F = []
    for i in range(seg - 1):
        for j in range(m - 1): q = i * m + j; F += [[q, q + m, q + m + 1], [q, q + m + 1, q + 1]]
    q = (seg - 1) * m; F += [[q + j, len(V) - 1, q + j + 1] for j in range(m - 1)]; V, F = np.array(V), np.array(F); nn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (nn[:3] * n[0]).sum() < 0: F = F[:, ::-1]
    return V, F, np.array(U), np.repeat(np.array(C)[:, None], 3, 1), np.r_[np.repeat(s[:seg], m), 1.]
def tutamlar():
    rng = np.random.default_rng(23); L = []; r = lambda a: rng.uniform(-a, a)
    def ek(kok, uc, h0, h1, h2, gen, kat, **k): L.append(tutam(kok, uc, h0, h1, h2, gen, rng, ton=(.80, .92, 1., 1.05)[kat] * (1 + r(.05)), **k) + (kat,))
    # 1) yan ve ense: iki sıra, uçları deriye yakın
    for kat, n, e0, fark in ((0, 30, 26, 0), (1, 28, 44, 13)):
        for i in range(n):
            az = 60 + 240 * (i + .5 * (kat + 1) % 1) / (n - .5); az = az if az <= 180 else az - 360; a = abs(az); ek((az * .97, e0 + r(3)), (az + r(5), cizgi(az) + fark + r(6)), .014, (.027, .036)[kat] + r(.003), (.0045 if a < 85 else .008) + .004 * kat, (.031, .035)[kat] * rng.uniform(.75, 1.25), kat, kiv=r(5), kalk=0 if a < 85 else rng.uniform(-.001, .004), sivri=rng.uniform(2.6, 4.))
    # 2) kahkül: düz iner, uçları kaşın üstünde düzensiz; ortanın biraz solunda aralık
    for az, e, g, eg in ((-58, -9, .030, -3), (-47, 0, .034, 5), (-35, 6, .032, 5), (-23, 2, .036, 6), (-9, 7, .032, 5), (3, 1, .030, 4), (19, 9, .030, -5), (31, 3, .036, -5), (44, 5, .032, -4), (56, -8, .030, 3)):
        for q, k, h in ((-2.6, .62, 4), (0, 1., 0), (2.8, .60, 6)): ek((az * .55 + 4 + q, 62 + r(3)), (az + q * 1.25 + r(1), e + h + r(2)), .022, .037 + r(.0015) + (.001 if q == 0 else 0), .0060 + (.0008 if q == 0 else 0), g * k * .86, 1, kiv=eg + r(2), sivri=rng.uniform(2.2, 3.2))
    for az, e, g in ((-40, -4, .011), (-16, -5, .012), (-2, -7, .011), (25, -3, .012), (38, -4, .010)): ek((az * .62 + 5, 56), (az + r(3), e + r(1)), .020, .034, .0076, g, 1, kiv=r(12), sivri=2.0)   # alna düşen ince teller
    # 3) üst kahkül katı: tepeden öne akar
    for i in range(16): az = -60 + 120 * (i + .5) / 16 + r(3); ek((az * .45 + 14, 76 + r(3)), (az + r(4), 19 + r(8)), .032, .049 + r(.002), .0165, rng.uniform(.022, .034), 2, kiv=4 + r(9), sivri=rng.uniform(2.8, 4.))
    # 4) yan-arka üst kat
    for i in range(28): az = 60 + 240 * (i + .5) / 28 + r(4); az = az if az <= 180 else az - 360; a = abs(az); ek((az * .95 + 6, 68 + r(4)), (az + r(5), np.interp(a, [60, 100, 180], [10, 2, -16]) + r(10)), .030, .050 + r(.003), .020, rng.uniform(.030, .042), 2, kiv=3 + r(8), kalk=rng.uniform(-.001, .008), sivri=rng.uniform(2.6, 4.))
    # 5) tepe: dönmeden her yana yatar, hafif dağınık
    for i in range(22): az = -180 + 360 * (i + .5) / 22 + r(8); ek((az + 50, 82 + r(3)), (az + r(14), 42 + r(11)), .042, .060 + r(.005), .034, rng.uniform(.024, .038), 3, kiv=8 + r(14), kalk=rng.uniform(0, .008), sivri=rng.uniform(2.4, 3.6))
    for az, az2, e2, k, g in ((-20, 26, 52, .016, .030), (30, -14, 50, .012, .028), (70, 100, 48, .014, .026), (-80, -112, 46, .016, .026), (150, 188, 50, .016, .028), (-150, -120, 44, .012, .026), (5, 60, 58, .020, .022), (-60, -30, 56, .018, .022)): ek((az, 74), (az2, e2), .044, .062, .046, g, 3, kiv=r(12), kalk=k, sivri=2.2)      # kalkık uçlar
    # arkadan koşarken görünen: tepede dik duran bir iki tutam, ensede ve yanlarda dışa kıvrılan uçlar
    for az, az2, e2, k, g in ((168, 146, 52, .017, .026), (-165, -138, 50, .016, .024), (120, 96, 50, .015, .022), (-104, -84, 52, .014, .022), (178, -172, 38, .015, .030)): ek((az, 78), (az2, e2), .046, .064, .050, g, 3, kiv=r(16), kalk=k, sivri=2.0)
    for az in (146, 164, -171, -152): ek((az * .98, 8 + r(5)), (az + r(7), cizgi(az) + 3 + r(4)), .022, .040, .014, rng.uniform(.024, .032), 2, kiv=r(16), kalk=.010 + r(.004), sivri=2.0)
    for az in (-66, 68): ek((az * .8, 34), (az, -10), .020, .036, .022, .024, 2, kiv=-6, kalk=.008, sivri=2.4)   # şakakta dışa dönen
    return L
def kur():
    v, f, u, c = kep(); V, F, U, C = [v], [f], [u], [c]; W = [ss(1.09, 1.17, v[:, 1]) * .35]; n = len(v)
    for v, f, u, c, s, kat in tutamlar(): V.append(v); F.append(f + n); U.append(u); C.append(c); n += len(v); W.append(np.clip(ss(1.066, 1.173, v[:, 1]) * .40 + ((.55 if kat == 3 else .16) + .34 * ss(.02, -.05, v[:, 2])) * s ** 1.5, 0, .9))   # uçlar savrulur: arka ve tepe çok, kahkül az
    return map(np.concatenate, (V, F, U, C, W))
YER = (325, 598, 556, 1024)      # doku karosu (px)
def boya(img, ren, kar):
    x0, y0, x1, y1 = YER; h, w = y1 - y0, x1 - x0; yy, xx = np.mgrid[0:h, 0:w]; v = 1 - (yy + .5) / h; u2 = (xx + .5) / w * 2; var = np.floor(u2); u = u2 - var; c = np.tile(ren("583c2a"), (h, w, 1)); c = kar(c, ren("70503a"), .55 * ss(.75, .15, v)); c = kar(c, ren("402a1e"), .7 * ss(.80, 1., v))
    for k, (x, g, m) in enumerate(((.24, .10, .5), (.55, .13, .6), (.80, .08, .4), (.38, .05, .5))): xc = x + .035 * np.sin(v * 5 + k * 2 + var * 1.7); c = kar(c, ren("7f5b40"), m * np.exp(-((u - xc) / g) ** 2) * ss(1., .7, v) * ss(-.05, .2, v))
    for k, (x, g) in enumerate(((.33, .013), (.68, .016))): xc = x + .03 * np.sin(v * 4.2 + k * 3 + var * 2.1); c = kar(c, ren("38241a"), .50 * ss(g * 1.8, g * .5, np.abs(u - xc)) * ss(.05, .22, v) * ss(.98, .7, v))      # iki ince tel çizgisi
    ken = np.minimum(u, 1 - u); c = kar(c, ren("2c1b14"), .75 * ss(.055, .012, ken)); hal = np.exp(-((v - .56 - .02 * np.sin(u * 9)) / .045) ** 2) * ss(.10, .3, ken); c = kar(c, ren("9c7452"), .45 * hal); img = img.copy(); img[y0:y1, x0:x1] = c; return img
def takis(g, img):
    """yuz_kur.kur içinden: gövde ağındaki eski saçı yenisiyle değiştirir."""
    import yuz_kur as Y; j = g.json; A0 = Y.prim(g, 0); J = [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]]; b, s = J.index("bas"), J.index("sac"); es = (A0["WEIGHTS_0"] * np.isin(A0["JOINTS_0"], (b, s))).sum(1) > .5; f = A0["idx"]; f = f[~es[f].any(1)]; kal = np.nonzero(~es)[0]; yn = -np.ones(len(es), int); yn[kal] = np.arange(len(kal))
    V, F, U, C, W = kur(); x0, y0, x1, y1 = YER; p = 3; uv = np.stack([(x0 + p + U[:, 0] * (x1 - x0 - 2 * p)) / 1024, (y1 - p - U[:, 1] * (y1 - y0 - 2 * p)) / 1024], -1); no = birim(.45 * nokta_normali(V, F) + .60 * birim(V - K)); n = len(V)
    jo = np.zeros((n, 4), np.uint8); jo[:, 0], jo[:, 1] = b, s; we = np.zeros((n, 4), np.float32); we[:, 0], we[:, 1] = 1 - W, W; co = np.c_[Y.lin(np.clip(C, 0, 1)), np.ones(n)]
    k = lambda a, y, t: np.concatenate([a[kal], y]).astype(t); P = k(A0["POSITION"], V, np.float32); pr = j["meshes"][0]["primitives"][0]; i = Y.yaz_acc(g, P, "VEC3", 5126); j["accessors"][i]["min"] = P.min(0).tolist(); j["accessors"][i]["max"] = P.max(0).tolist()
    pr["attributes"] = dict(POSITION=i, NORMAL=Y.yaz_acc(g, k(A0["NORMAL"], no, np.float32), "VEC3", 5126), TEXCOORD_0=Y.yaz_acc(g, k(A0["TEXCOORD_0"], uv, np.float32), "VEC2", 5126), COLOR_0=Y.yaz_acc(g, (k(A0["COLOR_0"], co, np.float64) * 65535).round().astype(np.uint16), "VEC4", 5123, True), JOINTS_0=Y.yaz_acc(g, k(A0["JOINTS_0"], jo, np.uint8), "VEC4", 5121), WEIGHTS_0=Y.yaz_acc(g, k(A0["WEIGHTS_0"], we, np.float32), "VEC4", 5126))
    f = np.concatenate([yn[f], F + len(kal)]); pr["indices"] = Y.yaz_acc(g, f.astype(np.uint16).reshape(-1), "SCALAR", 5123, hedef=34963); print("saç üçgen", len(F), "gövde toplam", len(f), "nokta", len(P)); return boya(img, Y.ren, Y.kar)
