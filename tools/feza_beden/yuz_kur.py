"""Feza'nın yeni yüzünü model/feza.js'e takar (Blender gerekmez): python yuz_kur.py [--kaynak eski.js] [--cikti model.js]
Kaynak: yüzü değişmeden önceki feza.js (dino-atolye/feza_yuz/feza_once.js). Gövde, giysi, iskelet, eller aynen kalır.
Ten rengi, yanak pembesi, dudak: köşe rengi. Kaş, kirpik, burun deliği, göz parıltısı: deriye yapışık küçük ağlar (mimikle birlikte kayar)."""
import sys, os, json, struct
B = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [B, os.path.join(os.path.dirname(B), "murekkep")]
from yuz_sekil import *
import glb
from ortak import acc, prim, bilesen
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
ATOLYE = r"C:\Users\gktgk\dino-atolye\feza_yuz"
SIRA = ["gulme", "kahkaha", "sasirma", "tedirgin", "goz_kirp", "agiz_ac", "goz_kis", "goz_iri", "kirp_L", "kirp_R", "kas_yukari", "kas_cat", "kas_ic", "kas_L", "kas_R", "gulum_L", "gulum_R", "dudak_o", "dudak_buz", "burun_kir", "yanak_sis"]
ren = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def kar(c, d, m): m = np.clip(np.broadcast_to(m, c.shape[:-1]), 0, 1)[..., None]; return c * (1 - m) + d * m
N = 1024; GOZ_K = (8, 8, 520, 520); GOZ_M = .0860      # göz dokusu karesi ve karşılık geldiği genişlik (m)
BEYAZ = np.array([80., 700.]) / N                      # bembeyaz doku noktası (renk köşeden gelir)
TEN = ren("fbc3a4")
class P_:
    def __init__(s, ad, V, F, renk, uv=None, sekil=None, nor=None, w=None): s.ad, s.V, s.F, s.renk, s.uv, s.sekil, s.nor, s.w = ad, np.asarray(V, float), np.asarray(F, np.int64), np.asarray(renk, float), uv, sekil or {}, nor, w
def yarim(V, D, yan, gen=.012):
    """Şeklin yalnız bir yanı (yan +1: sol = +x)."""
    return D * ss(-gen, gen, V[:, 0] * yan)[:, None]
def sekiller(V, konum):
    """ad → mutlak konum. konum(e): tam şekil."""
    o = {}
    for ad in SIRA:
        if ad in ("kirp_L", "kirp_R"): o[ad] = V + yarim(V, konum(ifade("goz_kirp")) - V, 1 if ad[-1] == "L" else -1)
        elif ad in ("kas_L", "kas_R"): o[ad] = V + yarim(V, konum(ifade("kas_tek")) - V, 1 if ad[-1] == "L" else -1, .008)
        elif ad in ("gulum_L", "gulum_R"): o[ad] = V + yarim(V, konum(ifade("gulum")) - V, 1 if ad[-1] == "L" else -1, .016)
        else: o[ad] = konum(ifade(ad))
    return o
def yapis(xy, V, F, sek, kal):
    """Deriye yapışık küçük ağ: xy noktalarını önden deriye indirir, bağlandığı üçgenle birlikte kayar. kal: deriden yükseklik."""
    c = V[F]; on_ = np.nonzero(c[:, :, 2].min(1) > .03)[0]; mer = c[on_].mean(1); t = cKDTree(mer[:, :2]); _, k = t.query(xy, k=40); en = np.full(len(xy), -9.); T = np.zeros(len(xy), int); BC = np.zeros((len(xy), 3)); hata = np.full(len(xy), 9.)
    for s in range(40):
        f = on_[k[:, s]]; a, b, d = V[F[f, 0], :2], V[F[f, 1], :2], V[F[f, 2], :2]; e0, e1, e2 = b - a, d - a, xy - a; de = e0[:, 0] * e1[:, 1] - e1[:, 0] * e0[:, 1] + 1e-15
        u = (e2[:, 0] * e1[:, 1] - e1[:, 0] * e2[:, 1]) / de; v = (e0[:, 0] * e2[:, 1] - e2[:, 0] * e0[:, 1]) / de; bc = np.stack([1 - u - v, u, v], -1); h = np.maximum(-bc.min(1), 0); z = (bc * V[F[f], 2]).sum(1)
        iyi = (h < hata - 1e-4) | ((h < 1e-4) & (hata < 1e-4) & (z > en)); T[iyi] = f[iyi]; BC[iyi] = np.clip(bc[iyi], 0, 1); hata[iyi] = h[iyi]; en[iyi] = z[iyi]
    BC /= BC.sum(1, keepdims=True); n0 = nokta_normali(V, F)
    def koy(X): n = nokta_normali(X, F); return (X[F[T]] * BC[..., None]).sum(1) + birim((n[F[T]] * BC[..., None]).sum(1)) * np.asarray(kal)[:, None]
    return koy(V), {k: koy(X) for k, X in sek.items()}, birim((n0[F[T]] * BC[..., None]).sum(1))
def serit(orta, yari, sat=(-1, -.35, .35, 1)):
    """xy eğrisi + yarı kalınlık → satır satır şerit (n*len(sat)) ve üçgenler (önden saat yönü tersi)."""
    t = np.gradient(orta, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); d = np.stack([-t[:, 1], t[:, 0]], -1); n, m = len(orta), len(sat)
    p = np.stack([orta + d * (yari * s)[:, None] for s in sat], 1).reshape(-1, 2); f = []
    for i in range(n - 1):
        for j in range(m - 1): a = i * m + j; f += [[a, a + m, a + m + 1], [a, a + m + 1, a + 1]]
    return p, np.array(f)
def onden(p, f):   # üçgenler kameraya (+z) baksın
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; k = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]); f = f.copy(); f[k < 0] = f[k < 0][:, ::-1]; return f
def aynala(p, L):
    """Sol parçadan sağı üretir; _L/_R şekilleri yer değiştirir."""
    t = lambda k: k[:-1] + ("R" if k[-1] == "L" else "L") if k[-2:] in ("_L", "_R") else k; e = A(-1, 1, 1)
    return P_(p.ad, p.V * e, p.F[:, ::-1], p.renk, p.uv, {t(k): x * e for k, x in p.sekil.items()}, None if p.nor is None else p.nor * e)
def yuz_rengi(V, R, mer):
    x, y, z = V.T; ax = np.abs(x); c = np.tile(TEN, (len(V), 1)); c = kar(c, ren("ffd0ae"), .35 * ss(.99, 1.05, y)); g = lambda x0, y0, sx, sy: np.exp(-((ax - x0) / sx) ** 2 - ((y - y0) / sy) ** 2) * (z > .03)
    c = kar(c, ren("f4877a"), .42 * g(.0570, .9280, .0235, .0165)); c = kar(c, ren("f08c78"), .30 * g(0, .9400, .0190, .0105) * ss(.095, .108, z)); c = kar(c, ren("ef9480"), .13 * g(0, .866, .018, .011))
    c = kar(c, ren("ec ab90".replace(" ", "")), .25 * g(.0432, .9990, .026, .0085))                     # üst kapak
    c = kar(c, ren("e39a86"), .30 * g(.0410, .9690, .020, .0050))                     # göz altı
    c = kar(c, ren("e8a083"), .55 * ss(.88, .845, y) * ss(.07, .02, z))              # çene altı gölgesi
    A_ = R["agiz"]; t = 2 * np.pi * np.arange(NA) / NA; co, si = np.abs(np.cos(t)), np.sin(t); ust = si > 0; dud = np.where(ust[:, None], ren("d48674"), ren("e59a88")); koyu = ren("6d2a2c")
    c[A_[2]] = kar(c[A_[2]], dud, .30); c[A_[3]] = kar(c[A_[3]], dud, .88); c[A_[4]] = dud; c[A_[5]] = kar(dud, ren("f2a79a"), np.where(ust, .05, .45)); c[A_[6]] = kar(dud, koyu, .80); c[A_[7]] = ren("4e171c")
    ks = ss(.955, .992, co); c[A_[5]] = kar(c[A_[5]], koyu, ks * .32); c[A_[4]] = kar(c[A_[4]], koyu, ks * .16); c[A_[3]] = kar(c[A_[3]], ren("b0604f"), ks * .15)   # köşe: yuvarlak ağızda leke kalmasın
    c[A_[8]] = ren("5a1a20"); c[A_[9]] = ren("40101a"); c[A_[10]] = ren("340c14"); c[mer] = ren("340c14")
    for k in ("gozL", "gozR"):
        G = R[k]; s = np.sin(2 * np.pi * np.arange(NG) / NG); al = ss(.1, -.4, s); c[G[3]] = kar(c[G[3]], ren("c97c66"), .42 * al + .5 * (1 - al)); c[G[4]] = kar(c[G[4]], ren("9c5646"), .55 * al + .9 * (1 - al)); c[G[5]] = ren("6a3a36")
    return c
def goz_parca(sek_ad):
    """Sol göz: beyaz yüzey + iki parıltı."""
    n, hk = 28, 6; g, h1, h2 = GW + .0030, .0225, -.0200; v = [A(0, 0)]; f = []
    for i in range(1, hk + 1): a = 2 * np.pi * np.arange(n) / n; r = i / hk; v += [A(np.cos(q) * g * r, np.sin(q) * (h1 if np.sin(q) > 0 else -h2) * r) for q in a]
    for j in range(n): f.append([0, 1 + j, 1 + (j + 1) % n])
    for i in range(hk - 1):
        for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; f += [[a, a + n, b + n], [a, b + n, b]]
    xy = np.array(v) + GOZ[:2]; V = kureye(xy, GR); y = xy[:, 1] - GOZ[1]; c = np.tile(ren("fffcf8"), (len(V), 1)); c = kar(c, ren("b9aacd"), .85 * ss(.0070, .0150, y + .08 * np.abs(xy[:, 0] - GOZ[0]))); c = kar(c, ren("f3cfc4"), .5 * ss(.021, .028, np.abs(xy[:, 0] - GOZ[0])))
    x0, y0, x1, y1 = GOZ_K; uv = np.stack([((x0 + x1) / 2 + (xy[:, 0] - GOZ[0]) / GOZ_M * (x1 - x0)) / N, ((y0 + y1) / 2 - (xy[:, 1] - GOZ[1]) / GOZ_M * (y1 - y0)) / N], -1)
    return V, np.array(f), c, uv
GERI = dict(goz_kirp=.0024, kirp_L=.0024, goz_kis=.0008)      # göz kapanırken küre biraz geri çekilir (kapak içinden beyaz çıkmaz)
def parilti(cx, cy, r, m=12):
    a = 2 * np.pi * np.arange(m) / m; xy = np.concatenate([[[cx, cy]], np.stack([cx + r * np.cos(a), cy + r * 1.12 * np.sin(a)], -1)]) + GOZ[:2]; V = kureye(xy, GR + .0005); f = np.array([[0, 1 + j, 1 + (j + 1) % m] for j in range(m)]); return V, f
def kirpik(e, ks=26):
    """Üst kirpik: kapak kenarında koyu, dışa doğru kalınlaşan şerit + dış köşede kanat ve üç tel."""
    a, _ = kapak(e, .0002, .0002); b, _ = kapak(e, .0012, .0014); u = np.linspace(.0, .985, ks); t = u * np.pi; i = t / (2 * np.pi) * NG; i0 = np.floor(i).astype(int); fr = (i - i0)[:, None]
    ar = lambda q: q[i0 % NG] * (1 - fr) + q[(i0 + 1) % NG] * fr; kap = ss(.002, -.0085, e["ust"]); k0 = kureye(ar(a) - A(0, .0010) * kap, GR + .0012 + .0036 * kap); k1 = kureye(ar(b) - A(0, .0008) * kap, GR + .0036 + .0016 * kap); dis = 1 - u
    kal = (.0010 + .0030 * ss(.05, .9, dis)) * np.minimum(1, (1 - u) * 9 + .25) * (1 - .45 * kap)      # kapalıyken kalın koyu yay
    yon = birim(np.stack([.55 * np.cos(t), .85 * np.sin(t) + .15, .55 - .30 * kap + 0 * t], -1)); k2 = k1 + yon * kal[:, None]
    alt = k0 + A(0, -.0004, .0003); alt = np.where((u > .9)[:, None], k0, alt)
    V = [alt, k1, k2]; ts = []
    for uu, uz, eg in ((.02, .0044, .22), (.10, .0046, .50), (.20, .0036, .85), (.30, .0024, 1.1)):      # teller: kök iki nokta, uç bir
        q = int(round(uu * (ks - 1))); q2 = min(q + 2, ks - 1); y = birim(A(np.cos(eg), np.sin(eg) * (1 - 1.75 * kap), .35)); ts.append(np.stack([k1[q], k1[q2], (k1[q] + k1[q2]) / 2 + y * uz]))
    return np.concatenate(V + ts)
def kirpik_ucgen(ks=26):
    f = []
    for r in range(2):
        for i in range(ks - 1): a = r * ks + i; f += [[a, a + 1, a + ks + 1], [a, a + ks + 1, a + ks]]
    o = 3 * ks
    for i in range(4): f += [[o + 3 * i, o + 3 * i + 1, o + 3 * i + 2], [o + 3 * i, o + 3 * i + 2, o + 3 * i + 1]]
    return np.array(f)
def disler(ust=True):
    """Tek parça süt dişi bandı: hafif taraklı kenar, yumuşak ayrım."""
    m = 8; gen = np.array([.0066, .0068, .0070, .0076, .0076, .0070, .0068, .0066]) if ust else np.full(8, .0054); x = np.concatenate([[0], np.cumsum(gen)]); x -= x[-1] / 2; X, C, K = [], [], []
    for i in range(m):
        for u in (.0, .10, .5, .90): X.append(x[i] + gen[i] * u); C.append(1. if u == 0 else 0.); K.append(1. if u == 0 else .15 if u != .5 else 0)
    X.append(x[-1]); C.append(1.); K.append(1.); X, C, K = map(np.array, (X, C, K)); n = len(X); z = on(np.stack([np.abs(X) * 1.0, 0 * X + .9030], -1))[:, 2] - .0085 - 55 * np.maximum(np.abs(X) - .008, 0) ** 2 * .35
    y0, h, eg = (.9118 + AGY, .0108, .0048) if ust else (.8840 + AGY, .0070, .0014); egri = eg * (np.abs(X) / .0215) ** 2; V, c = [], []
    for r, v in enumerate((0, .45, 1)):
        yy = (y0 - h * v + (.0005 * K if r == 2 else 0) + egri) if ust else (y0 + h * v - (.0007 * K if r == 2 else 0) + egri); V.append(np.stack([X * (1 if ust else .86), yy, z + .0010 * (1 - K) - (.0006 if r == 2 else 0) - (0 if ust else .0075)], -1)); q = np.tile(ren("fffaf0"), (n, 1)); q = kar(q, ren("e6cdbf"), .30 * C * (1 if r else .6)); q = kar(q, ren("f2c8bb"), .5 if r == 0 else 0); c.append(q)
    f = []
    for r in range(2):
        for i in range(n - 1): a = r * n + i; f += [[a, a + 1, a + n + 1], [a, a + n + 1, a + n]]
    V = np.concatenate(V); return V, onden(V[:, :2], np.array(f)), np.concatenate(c)
def dil():
    """Yuvarlak dil: alt çeneyle birlikte iner, kahkahada görünür."""
    n, m = 14, 6; z0 = on(A([0, .9030]))[0, 2]; v = [A(0, 0, 1)]; f = []
    for i in range(1, m + 1): t = np.pi * .62 * i / m; a = 2 * np.pi * np.arange(n) / n; v += [A(np.sin(t) * np.cos(q), np.sin(t) * np.sin(q), np.cos(t)) for q in a]
    for j in range(n): f.append([0, 1 + j, 1 + (j + 1) % n])
    for i in range(m - 1):
        for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; f += [[a, a + n, b + n], [a, b + n, b]]
    u = np.array(v); v = u * A(.0170, .0085, .0150) + A(0, .8860 + AGY, z0 - .0295); c = kar(np.tile(ren("ee8683"), (len(v), 1)), ren("b94f54"), ss(-.1, -.7, u[:, 2]) + .55 * np.exp(-(u[:, 0] / .10) ** 2) * ss(-.2, .5, u[:, 1])); return v, np.array(f), c
def parcalar(eski):
    V, F, konum, R, mer = yuz_agi(); sek = sekiller(V, konum); L = [P_("yuz", V, F, yuz_rengi(V, R, mer), None, sek)]
    if (nokta_normali(V, F) * birim(V - M)).sum(-1).mean() < 0: raise SystemExit("yüz ters")
    # göz küreleri, parıltılar
    v, f, c, uv = goz_parca(None)
    def geri(v, yan): return {k: v - A(0, 0, d) for k, d in GERI.items() if k != "kirp_L"} | {"kirp_L" if yan > 0 else "kirp_R": v - A(0, 0, GERI["kirp_L"])}
    f = onden(v[:, :2], f)
    for yan in (1, -1):
        e = A(yan, 1, 1); w = v * e; u = uv.copy(); u[:, 0] = (GOZ_K[0] + GOZ_K[2]) / 2 / N + yan * (uv[:, 0] - (GOZ_K[0] + GOZ_K[2]) / 2 / N); L.append(P_("goz" + ("L" if yan > 0 else "R"), w, f if yan > 0 else f[:, ::-1], c, u, geri(w, yan)))
        for cx, cy, r in ((-.0050, .0054, .0044), (.0056, -.0050, .0019)):
            pv, pf = parilti(cx * yan, cy, r); pv = pv * e; pf = onden(pv[:, :2], pf); L.append(P_("parilti", pv, pf, np.ones((len(pv), 3)), None, geri(pv, yan), np.tile(birim(A(.35, .75, .6)), (len(pv), 1))))
    # üst kirpik
    k0 = kirpik(TABAN); f = kirpik_ucgen(); f[:-8] = onden(k0[:, :2], f[:-8]); s = {}
    for k in SIRA:
        if k == "kirp_R": continue
        if k in ("gulum_R", "kas_R"): continue
        e = ifade({"kirp_L": "goz_kirp", "gulum_L": "gulum", "kas_L": "kas_tek"}.get(k, k)); s[k] = kirpik(e)
    kp = P_("kirpik", k0, f, np.tile(ren("20130f"), (len(k0), 1)), None, s, birim(k0 - A(GOZ[0], GOZ[1], GOZ[2]))); L += [kp, aynala(kp, L)]
    # kaş: yumuşak, düze yakın
    def yapistir(ad, xy, f, kal, renk, ayna=True, icer=0.):
        f = onden(xy, f); v, s, n = yapis(xy, V, F, sek, kal); s.update({k: s[k] - n * icer for k in ('goz_kirp', 'kirp_L', 'kirp_R')}); p = P_(ad, v, f, renk, None, s, n); L.append(p)
        if ayna: L.append(aynala(p, L))
    x = np.linspace(.0165, .0680, 16); u = kas_u(x); ort = np.stack([x, kas_y(x)], -1); yari = .0039 * np.interp(u, [0, .10, .35, .70, 1], [.42, .84, 1, .72, .10]); xy, f = serit(ort, yari, (-1, -.55, .55, 1)); kc = np.tile(np.stack([kar(TEN[None], ren("7a5540"), q)[0] for q in (.30, .90, .95, .38)]), (len(x), 1)); yapistir("kas", xy, f, np.tile([.0005, .0011, .0011, .0005], len(x)), kc)
    # burun delikleri ve burun altı yumuşak çizgi
    a = 2 * np.pi * np.arange(14) / 14; cs, sn = np.cos(-.35), np.sin(-.35); q = np.stack([.0027 * np.cos(a), .0011 * np.sin(a)], -1) @ np.array([[cs, sn], [-sn, cs]]).T; xy = np.concatenate([[[0, 0]], q]) + A(.0068, .9327); f = np.array([[0, 1 + j, 1 + (j + 1) % 14] for j in range(14)]); yapistir("delik", xy, f, np.full(15, .0006), np.concatenate([[ren("b06a58")], np.tile(ren("cd8a74"), (14, 1))]))
    # burun kanadı kıvrımı
    t = np.linspace(-1.05, 1.0, 9); ort = np.stack([.0150 + .0080 * np.cos(t), .9378 + .0076 * np.sin(t)], -1); yari = .00085 * np.sin(np.linspace(.12, np.pi - .12, 9)); xy, f = serit(ort, yari, (-1, 0, 1)); yapistir("kanat", xy, f, np.full(len(xy), .0004), np.tile([kar(TEN[None], ren("c07560"), q)[0] for q in (.45, .8, .45)], (9, 1)))
    # üst göz kapağı kıvrımı
    t = np.linspace(.42, 2.60, 13); g = .0245; ort = np.stack([GOZ[0] + g * np.cos(t) * 1.02, GOZ[1] + (TABAN["ust"] + .0052) * (1 - np.abs(np.cos(t)) ** 2.6) * (1 + .1 * np.cos(t)) + .0015 * np.cos(t) + .0006], -1); yari = .00075 * np.sin(np.linspace(.15, np.pi - .15, 13)); xy, f = serit(ort, yari, (-1, 0, 1)); yapistir("kivrim", xy, f, np.full(len(xy), .0004), np.tile([kar(TEN[None], ren("b06a55"), q)[0] for q in (.12, .34, .12)], (13, 1)), icer=.003)
    # dişler, dil
    v, f, c = disler(True); L.append(P_("dis", v, f, c, None, {"sasirma": v + A(0, .008, -.014), "dudak_o": v + A(0, .006, -.012)}, birim(nokta_normali(v, f) + A(0, 1.4, .5))))
    ce = lambda k: ifade({"gulum_L": "gulum", "gulum_R": "gulum"}.get(k, k)).get("cene", 0)      # alt dişler yok: gülüşte tek yumuşak bant daha temiz
    v, f, c = dil(); L.append(P_("dil", v, f, c, None, {k: v - A(0, ce(k) * .92, 0) for k in SIRA if ce(k)}))
    # eski modelden: kulak, boyun (renk köşeye), eller (aynen)
    E = prim(eski, 1); Bi = bilesen(E["POSITION"], E["idx"]); tex = np.asarray(eski.resim(1).convert("RGB"), float) / 255
    for b in np.unique(Bi):
        t = E["idx"][Bi == b]; k, f = np.unique(t, return_inverse=True); f = f.reshape(-1, 3); v = E["POSITION"][k].astype(float); uv = E["TEXCOORD_0"][k].astype(float); ax = np.abs(v[:, 0]).mean(); w = (E["JOINTS_0"][k], E["WEIGHTS_0"][k]); nn = E["NORMAL"][k].astype(float)
        if len(t) == 639: L.append(P_("el", v, f, np.ones((len(v), 3)), uv, None, nn, w))
        elif len(t) == 260 and ax > .08:
            px = tex[np.clip((uv[:, 1] * N).astype(int), 0, N - 1), np.clip((uv[:, 0] * N).astype(int), 0, N - 1)]; l = px @ A(.3, .6, .1); m = v.mean(0); g = ss(np.quantile(l, .75), np.quantile(l, .10), l); c = kar(np.tile(TEN, (len(v), 1)), ren("e58f7c"), .25 + .5 * g); v = (v - m) * A(.95, .86, .90) + m + A(np.sign(m[0]) * KULAK, .0215, .001); L.append(P_("kulak", v, f, c, None, None, nn))
        elif len(t) == 260: c = kar(np.tile(TEN, (len(v), 1)), ren("e8a083"), .65 * ss(.84, .88, v[:, 1]) + .15); q = ss(.872, .840, v[:, 1]) * ss(-.030, .012, v[:, 2]); v[:, 0] *= 1 + .07 * q; v[:, 2] += .0085 * q; L.append(P_("boyun", v, f, c, None, None, nn, w))
    return L
KULAK = .0035
def doku(eski):
    """Yüzün eski doku alanını boşalt: iri göz dokusu + beyaz alan."""
    img = np.asarray(eski.resim(1).convert("RGB"), np.float64) / 255; yy, xx = np.mgrid[0:N, 0:N].astype(float); sol = (xx < 556) & (yy < 596) | (xx < 322) & (yy >= 590); img = np.where(sol[..., None], 1., img)
    x0, y0, x1, y1 = GOZ_K; S = (x1 - x0) / GOZ_M; X, Y = (xx + .5 - (x0 + x1) / 2) / S, -(yy + .5 - (y0 + y1) / 2) / S; r = np.hypot(X, Y); th = np.arctan2(Y, X); I = .0160; pu = .0082; b = .5 / S
    y_ = lambda R0: ss(R0 + b, R0 - b, r); e = np.ones((N, N, 3)); e = kar(e, ren("1c0f0c"), y_(I)); tel = .5 + .5 * np.sin(th * 34 + 2.5 * np.sin(th * 5)) * np.sin(th * 19 + 1.3)
    ir = kar(np.tile(ren("24110b"), (N, N, 1)), ren("5c3018"), np.clip(ss(.004, -.0125, Y) * (.70 + .30 * tel), 0, 1)); ir = kar(ir, ren("85502c"), .55 * np.exp(-((Y + .0088) / .0030) ** 2 - (X / .0075) ** 2)); ir = kar(ir, ren("150a08"), ss(.0120, .0146, r) * .8)
    e = kar(e, ir, y_(I - .0011)); e = kar(e, ren("0e0707"), y_(pu)); m = (xx < 552) & (yy < 560); return np.where(m[..., None], e, img)
def sikistir(g):
    """Kullanılmayan verileri at."""
    j = g.json; kul = set(); gez = []
    for m in j["meshes"]:
        for p in m["primitives"]: gez += [(p["attributes"], k) for k in p["attributes"]] + [(p, "indices")] + [(t, k) for t in p.get("targets", []) for k in t]
    for s in j["skins"]: gez.append((s, "inverseBindMatrices"))
    ids = sorted({d[k] for d, k in gez}); yeni = {o: n for n, o in enumerate(ids)}
    for d, k in gez: d[k] = yeni[d[k]]
    j["accessors"] = [j["accessors"][i] for i in ids]; bv = [(a, "bufferView") for a in j["accessors"] if "bufferView" in a] + [(a["sparse"][q], "bufferView") for a in j["accessors"] if "sparse" in a for q in ("indices", "values")] + [(i, "bufferView") for i in j["images"]]
    ids = sorted({d[k] for d, k in bv}); yeni = {o: n for n, o in enumerate(ids)}; veri = []
    for i in ids: v = j["bufferViews"][i]; veri.append(g.yeni.get(i) or bytes(g.bin[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]))
    for d, k in bv: d[k] = yeni[d[k]]
    j["bufferViews"] = [j["bufferViews"][i] for i in ids]; g.bin = bytearray(); g.yeni = {}
    for v, d in zip(j["bufferViews"], veri):
        while len(g.bin) % 4: g.bin.append(0)
        v["byteOffset"] = len(g.bin); v["byteLength"] = len(d); g.bin += d
def yaz_acc(g, a, tur, bilesen_, norm=False, hedef=34962):
    j = g.json; a = np.ascontiguousarray(a)
    while len(g.bin) % 4: g.bin.append(0)
    j["bufferViews"].append(dict(buffer=0, byteOffset=len(g.bin), byteLength=a.nbytes, target=hedef)); g.bin += a.tobytes(); d = dict(bufferView=len(j["bufferViews"]) - 1, componentType=bilesen_, count=len(a), type=tur)
    if norm: d["normalized"] = True
    j["accessors"].append(d); return len(j["accessors"]) - 1
def kur(kaynak, cikti, sac=None):
    g = glb.oku(os.path.basename(kaynak)[:-3], os.path.dirname(kaynak)); g.bin = bytearray(g.bin); j = g.json; L = parcalar(g); print({p.ad: len(p.F) for p in L}, "toplam", sum(len(p.F) for p in L))
    J = [j["nodes"][i]["name"] for i in j["skins"][0]["joints"]]; n = np.cumsum([0] + [len(p.V) for p in L]); V = np.concatenate([p.V for p in L]); F = np.concatenate([p.F + a for p, a in zip(L, n)])
    nor = lambda p, X: nokta_normali(X, p.F); NO = np.concatenate([p.nor if p.nor is not None else nor(p, p.V) for p in L]); UV = np.concatenate([p.uv if p.uv is not None else BEYAZ + (p.V[:, :2] - A(0, .97)) * .12 for p in L]); C = lin(np.clip(np.concatenate([p.renk for p in L]), 0, 1))
    jo = np.zeros((len(V), 4), np.uint8); jo[:, 0] = J.index("bas"); we = np.zeros((len(V), 4), np.float32); we[:, 0] = 1
    for p, a in zip(L, n):
        if p.w: jo[a:a + len(p.V)] = p.w[0]; we[a:a + len(p.V)] = p.w[1]
    pr = j["meshes"][1]["primitives"][0]; i = yaz_acc(g, V.astype(np.float32), "VEC3", 5126); j["accessors"][i]["min"] = V.astype(np.float32).min(0).tolist(); j["accessors"][i]["max"] = V.astype(np.float32).max(0).tolist()
    pr["attributes"] = dict(POSITION=i, NORMAL=yaz_acc(g, NO.astype(np.float32), "VEC3", 5126), TEXCOORD_0=yaz_acc(g, UV.astype(np.float32), "VEC2", 5126), COLOR_0=yaz_acc(g, (np.c_[C, np.ones(len(C))] * 65535).round().astype(np.uint16), "VEC4", 5123, True), JOINTS_0=yaz_acc(g, jo, "VEC4", 5121), WEIGHTS_0=yaz_acc(g, we, "VEC4", 5126))
    pr["indices"] = yaz_acc(g, F.astype(np.uint16).reshape(-1), "SCALAR", 5123, hedef=34963); pr["targets"] = []
    for ad in SIRA:      # seyrek: yalnız kıpırdayan noktalar
        D = np.concatenate([p.sekil[ad] - p.V if ad in p.sekil else 0 * p.V for p in L]); Dn = np.concatenate([(nor(p, p.sekil[ad]) - nor(p, p.V)) if ad in p.sekil and p.ad not in ("dis", "dis_alt", "parilti") else 0 * p.V for p in L]); ii = np.nonzero(np.abs(D).max(1) > 5e-5)[0]; t = {}
        for ad2, X, q in (("POSITION", D, np.int16), ("NORMAL", Dn, np.int8)):
            mx = 32767 if q == np.int16 else 127; val = np.clip((X[ii] * mx).round(), -mx, mx).astype(q); bi = yaz_acc(g, ii.astype(np.uint16), "SCALAR", 5123); vi = yaz_acc(g, val, "VEC3", 5122 if q == np.int16 else 5120); ac = j["accessors"]; b1, b2 = ac[bi]["bufferView"], ac[vi]["bufferView"]
            for b_ in (b1, b2): j["bufferViews"][b_].pop("target", None)
            del ac[bi:]; ac.append(dict(componentType=5122 if q == np.int16 else 5120, count=len(V), type="VEC3", normalized=True, sparse=dict(count=len(ii), indices=dict(bufferView=b1, componentType=5123), values=dict(bufferView=b2)))); t[ad2] = len(ac) - 1
            if ad2 == "POSITION": ac[-1]["min"] = np.minimum(X.min(0), 0).tolist(); ac[-1]["max"] = np.maximum(X.max(0), 0).tolist()
        pr["targets"].append(t)
    j["meshes"][1]["extras"] = dict(targetNames=SIRA); j["meshes"][1]["weights"] = [0] * len(SIRA); j["extensionsUsed"] = sorted(set(j.get("extensionsUsed", [])) | {"KHR_mesh_quantization"})
    img = doku(g)
    if sac: img = sac(g, img)
    g.resim_koy(1, Image.fromarray((np.clip(img, 0, 1) * 255).round().astype(np.uint8)), 93); nm = np.asarray(g.resim(0).convert("RGB")).copy(); nm[:596, :556] = (128, 128, 255); nm[590:, :322] = (128, 128, 255); g.resim_koy(0, Image.fromarray(nm), 90)
    # göz köşeleri nerede (yuz.js iris kaydırması için)
    yer = {p.ad: [int(a), len(p.V)] for p, a in zip(L, n) if p.ad in ("gozL", "gozR")}; j["meshes"][1]["extras"]["goz"] = yer; j["meshes"][1]["extras"]["kapak"] = {k: round(float(((TABAN["ust"] - e["ust"]) + (e["alt"] - TABAN["alt"])) / (TABAN["ust"] - TABAN["alt"])), 3) for k in SIRA for e in [ifade({"gulum_L": "gulum", "gulum_R": "gulum", "kas_L": "kas_tek", "kas_R": "kas_tek", "kirp_L": "goz_kirp", "kirp_R": "goz_kirp"}.get(k, k))]}; j["meshes"][1]["extras"]["gozOlcek"] = (GOZ_K[2] - GOZ_K[0]) / N / GOZ_M; j["nodes"][next(i for i, q in enumerate(j["nodes"]) if q.get("mesh") == 1)].pop("weights", None)
    sikistir(g); b = glb.yaz(g, os.path.basename(cikti)[:-3], os.path.dirname(cikti)); print("GLB", round(b / 1e6, 2), "MB; js", round(os.path.getsize(cikti) / 1e6, 2), "MB; üçgen", len(F), "nokta", len(V)); return L
if __name__ == "__main__":
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass
    ar = sys.argv; al = lambda k, v: ar[ar.index(k) + 1] if k in ar else v
    try: import sac_kur; s = sac_kur.takis
    except ImportError: s = None
    kur(al("--kaynak", ATOLYE + r"\feza_once.js"), al("--cikti", ATOLYE + r"\oyun\model\feza.js"), s)
