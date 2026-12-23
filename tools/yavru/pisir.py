"""Yarım gövde + sekil.py → dokular, tüy tutamları, göz, kapak, yumurta → model/yavru.js   (python tools/yavru/pisir.py)"""
import os, sys, json, math, numpy as np
from PIL import Image, ImageDraw
sys.path.append(os.path.dirname(os.path.abspath(__file__))); import sekil as S; from glb import Glb, KOK
CIK = os.path.join(os.path.expanduser("~"), "dino-atolye", "yavru"); R = np.random.default_rng(7); A = S.A
d = np.load(os.path.join(CIK, "govde.npz")); V, I, UV = d["V"], d["I"], d["UV"]; W0, GH, FH = 512, 424, 80   # gövde 424, tüy şeridi 80, boş 8
def birim(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
VN = S.normal(V, .0022); VN[V[:, 0] == 0, 0] = 0; VN = birim(VN)
UVp = UV.copy(); UVp[..., 1] = (1 - UV[..., 1]) * GH / W0                                          # gltf: v aşağı
# --- texel başına konum
harita = -np.ones((GH, W0), int); bar = np.zeros((GH, W0, 3)); px = UVp * W0
for t in range(len(I)):
    a, b, c = px[t]; x0, y0 = np.maximum(np.floor(px[t].min(0) - 1.5), 0).astype(int); x1, y1 = np.ceil(px[t].max(0) + 1.5).astype(int); x1 = min(x1, W0 - 1); y1 = min(y1, GH - 1)
    X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); q = np.stack([X + .5, Y + .5], -1); det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(det) < 1e-9: continue
    l0 = ((b[1] - c[1]) * (q[..., 0] - c[0]) + (c[0] - b[0]) * (q[..., 1] - c[1])) / det; l1 = ((c[1] - a[1]) * (q[..., 0] - c[0]) + (a[0] - c[0]) * (q[..., 1] - c[1])) / det; l = np.stack([l0, l1, 1 - l0 - l1], -1)
    ic = l.min(-1) >= -.001; yk = (l.min(-1) * abs(det) ** .5 > -1.6) & (harita[Y, X] < 0); m = ic | yk
    harita[Y[m], X[m]] = t; bar[Y[m], X[m]] = np.clip(l[m], -.3, 1.3)
dolu = harita >= 0; T = harita[dolu]; L = bar[dolu]; P = (V[I[T]] * L[..., None]).sum(1); N = birim((VN[I[T]] * L[..., None]).sum(1)); print("dolu texel", dolu.mean())
Pi = P.copy()
for _ in range(3): Pi -= S.normal(Pi, .0007) * np.clip(S.sdf(Pi), -.002, .002)[:, None]
Nd = S.normal(Pi, .0007); kotu = (Nd * N).sum(1) < .25; Nd[kotu] = N[kotu]
bl = S.bolge(Pi); D = S.tuy_yon(Pi, N); Y_ = np.cross(N, D)
def yukseklik(P): # ince kabartma: ayak pulu, tüy çizgisi
    r = S.bolge(P); f1, f2 = S.hucre(P, 210, 5); pul = S.yum(0, .28, f2 - f1) * np.maximum(np.maximum(r["ayak"], r["el"]), .30 * r["burun"]) * .0007
    q = np.stack([(P * Y_).sum(-1) * 5, (P * D).sum(-1), (P * N).sum(-1) * .5], -1); return pul + (S.gur(q, 95, 7) - .5) * .0009 * S.yum(0, .008, S.tuy_boy(P))
e = .0006; g = np.stack([yukseklik(Pi + v) - yukseklik(Pi - v) for v in np.eye(3) * e], -1) / (2 * e); g -= N * (g * N).sum(1, keepdims=True); g[(bl["pence"] > .2) | (bl["agiz"] > .2)] = 0; Nd = birim(Nd - g * .9)
# three.js'in türevden kurduğu çerçevenin aynısı (normalScale 1,1 ile doğru)
a, b, c = V[I[T, 0]], V[I[T, 1]], V[I[T, 2]]; u = UVp[T]; q0, q1, s0, s1 = b - a, c - a, u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]
yz = np.sign((np.cross(q0, q1) * N).sum(1, keepdims=True)); q1p = np.cross(q1, N) * yz; q0p = np.cross(N, q0) * yz
Tn = q1p * s0[:, :1] + q0p * s1[:, :1]; Bn = q1p * s0[:, 1:] + q0p * s1[:, 1:]; o = np.sqrt(np.maximum((Tn ** 2).sum(1), (Bn ** 2).sum(1)))[:, None] + 1e-20; Tn /= o; Bn /= o
M = np.stack([Tn, Bn, N], -1) + np.eye(3) * 1e-4; ts = birim(np.linalg.solve(M, Nd[..., None])[..., 0]); ts[ts[:, 2] < .15] = [0, 0, 1]
oc = 0
for k, h in enumerate((.004, .009, .018, .035)): oc = oc + np.maximum(h - S.sdf(Pi + N * h), 0) / h * (.36, .3, .22, .16)[k]
ao = np.clip(1 - oc, .25, 1); C = S.renk(Pi, N); C = C * (ao[:, None] ** np.array([.75, .95, 1.1]))
def yay(img, dolu, n=6): # kenar taşırma
    img = img.copy(); m = dolu.copy()
    for _ in range(n):
        to = np.zeros_like(img); s = np.zeros(m.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): mm = np.roll(m, (dy, dx), (0, 1)); to += np.roll(img, (dy, dx), (0, 1)) * mm[..., None]; s += mm
        y = (~m) & (s > 0); img[y] = to[y] / s[y][:, None]; m |= y
    img[~m] = img[dolu].mean(0); return img
a1 = np.zeros((GH, W0, 3)); a1[dolu] = C; a1 = yay(a1, dolu); n1 = np.zeros((GH, W0, 3)); n1[dolu] = ts * .5 + .5; n1 = yay(n1, dolu)
renk = np.ones((W0, W0, 4)); renk[GH:W0 - 4] = [1, 1, 1, 0];  renk[:GH, :, :3] = a1; norm = np.ones((W0, W0, 3)) * [.5, .5, 1]; norm[:GH] = n1
# --- tüy şeridi: 5 tutam, her biri ince kıllardan
SS = 6; TN = 5; tw = W0 // TN; sA = Image.new("L", (W0 * SS, FH * SS), 0); sC = Image.new("L", (W0 * SS, FH * SS), 200); da, dc = ImageDraw.Draw(sA), ImageDraw.Draw(sC)
for t in range(TN):
    kil = 38
    for i in R.permutation(kil):
        s = (i + .5) / kil * 2 - 1; bx = (t + .5) * tw + s * tw * .40; boy = FH * (.88 - .42 * abs(s) ** 1.6) * R.uniform(.72, 1); uc = (t + .5) * tw + s * tw * (.30 + .12 * R.random()) + R.normal() * 5; kal = R.uniform(3.0, 4.8); ton = int(R.uniform(205, 252)); eg = R.normal() * 4
        pts = [(bx + (uc - bx) * u ** 1.5 + eg * math.sin(u * 3.1), u * boy, kal * (1 - u) ** .7 + .35) for u in np.linspace(0, 1, 9)]
        poly = [((x - w / 2) * SS, y * SS) for x, y, w in pts] + [((x + w / 2) * SS, y * SS) for x, y, w in pts[::-1]]; da.polygon(poly, fill=255); dc.polygon(poly, fill=ton); dc.line([(x * SS, y * SS) for x, y, w in pts], fill=min(255, ton + 26), width=SS)
renk[GH:GH + FH, :, 3] = np.asarray(sA.resize((W0, FH), Image.BOX)) / 255.; renk[GH:GH + FH, :, :3] = (np.asarray(sC.resize((W0, FH), Image.BOX)) / 255.)[..., None]
Image.fromarray((np.clip(renk, 0, 1) * 255 + .5).astype(np.uint8), "RGBA").save(CIK + "/yavru_renk.png", optimize=True); Image.fromarray((np.clip(norm, 0, 1) * 255 + .5).astype(np.uint8)).save(CIK + "/yavru_normal.jpg", quality=90)
# --- ağ parçaları (konum, normal, uv, renk, ağırlık, yüz)
par = []
def ekle(P, N, U, C, W, F): par.append((np.asarray(P, float), np.asarray(N, float), np.asarray(U, float), np.asarray(C, float), np.asarray(W, float), np.asarray(F, int)))
ku, ki = np.unique(np.concatenate([I.reshape(-1, 1), np.round(UVp.reshape(-1, 2) * 1e5).astype(int)], 1), axis=0, return_inverse=True); vi = ku[:, 0]; uu = ku[:, 1:] / 1e5; F = ki.reshape(-1, 3)
fn = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); ters = (fn * VN[I].mean(1)).sum(1) < 0; print("ters yuz", ters.sum())
if ters.mean() > .5: F = F[:, ::-1]
Pv, Nv = V[vi], VN[vi]; ayna = A(-1, 1, 1); beyaz = np.ones((len(Pv), 3)); ekle(Pv, Nv, uu, beyaz, S.agirlik(Pv + [1e-9, 0, 0]), F); ekle(Pv * ayna, Nv * ayna, uu, beyaz, S.agirlik(Pv * ayna - [1e-9, 0, 0]), F[:, ::-1]); print("govde ucgen", len(F) * 2)
# tüy tutamları
ta = V[I]; alan = np.linalg.norm(np.cross(ta[:, 1] - ta[:, 0], ta[:, 2] - ta[:, 0]), axis=1) / 2; K = 60000; s = R.choice(len(I), K, p=alan / alan.sum()); r1, r2 = R.random(K) ** .5, R.random(K); b = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1)
Pt = (ta[s] * b[..., None]).sum(1); Nt = birim((VN[I[s]] * b[..., None]).sum(1)); yon = np.where(np.arange(K) % 2, 1, -1); Pt[:, 0] *= yon; Nt[:, 0] *= yon; L_ = S.tuy_boy(Pt); ok = (L_ > .0045) & (S.sdf(Pt - Nt * .004, False) < 0)
Pt, Nt, L_ = Pt[ok], Nt[ok], L_[ok]; sec = []; TUTAM = int(os.environ.get("TUTAM", "1465")); izg = {}
for i in range(len(Pt)): # en az aralık
    g = .0042 + L_[i] * .16; k = tuple(np.floor(Pt[i] / .012).astype(int)); uy = True
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                for j in izg.get((k[0] + dx, k[1] + dy, k[2] + dz), ()):
                    if ((Pt[j] - Pt[i]) ** 2).sum() < g * g: uy = False
    if uy: izg.setdefault(k, []).append(i); sec.append(i)
    if len(sec) >= TUTAM: break
Pt, Nt, L_ = Pt[sec], Nt[sec], L_[sec]; n = len(sec); print("tutam", n); Dt = S.tuy_yon(Pt, Nt); Yt = np.cross(Nt, Dt); ac = R.normal(0, .28, n)[:, None]; Dt = birim(Dt * np.cos(ac) + Yt * np.sin(ac)); Yt = np.cross(Nt, Dt)
kal = R.uniform(.24, .50, n)[:, None] + .25 * S.yum(.40, .42, Pt[:, 1])[:, None]; L2 = (L_ * R.uniform(.8, 1.2, n))[:, None]; en = (.0070 + L_[:, None] * .40) * R.uniform(.85, 1.15, n)[:, None]; uc = birim(Dt * np.cos(kal) + Nt * np.sin(kal)); kok = Pt - Nt * .0012 - Dt * L2 * .12; Ct = S.renk(Pt, Nt, False) * (1 + R.normal(0, .02, n))[:, None]; Wt = S.agirlik(Pt)
Pu = Pt + Dt * L2 * .95  # ucun üstüne geldiği yerin rengi ve yönü: tutamlar pul gibi ayrışmasın
for _ in range(4): Pu -= S.normal(Pu, .0015, lambda q: S.sdf(q, False)) * np.clip(S.sdf(Pu, False), -.01, .01)[:, None]
Nu = S.normal(Pu, .003, lambda q: S.sdf(q, False)); Cu = S.renk(Pu, Nu, False) * (1 + R.normal(0, .02, n))[:, None]
q = np.stack([kok - Yt * en / 2, kok + Yt * en / 2, kok + uc * L2 + Yt * en / 2, kok + uc * L2 - Yt * en / 2], 1).reshape(-1, 3); nn = birim(np.stack([Nt, Nt, Nu, Nu], 1)).reshape(-1, 3)
cc = np.stack([Ct * .97, Ct * .97, Cu * 1.08, Cu * 1.08], 1).reshape(-1, 3); v = R.integers(0, TN, n); u0, u1 = v * tw / W0 + .004, (v + 1) * tw / W0 - .004; z = 0 * u0; va, vb = GH / W0 + .002 + z, (GH + FH) / W0 + z
uv = np.stack([np.stack([u0, va], 1), np.stack([u1, va], 1), np.stack([u1, vb], 1), np.stack([u0, vb], 1)], 1).reshape(-1, 2); k = np.arange(n)[:, None] * 4; ekle(q, nn, uv, cc, np.repeat(Wt, 4, 0), np.concatenate([k + [0, 1, 2], k + [0, 2, 3]]))
# göz kapakları
def kure(yon, aci, seg, hal): # kutupsal başlık (birim küre)
    y = birim(yon); a = birim(np.cross([0, 1, 0], y)); b2 = np.cross(y, a); p = [y]; ts = [(0, 0)]
    for i in range(1, hal + 1):
        t = aci * i / hal
        for j in range(seg): f = 2 * np.pi * j / seg; p.append(y * math.cos(t) + (a * math.cos(f) + b2 * math.sin(f)) * math.sin(t)); ts.append((t, f))
    F = [(0, 1 + j, 1 + (j + 1) % seg) for j in range(seg)]
    for i in range(1, hal):
        a0, a1_ = 1 + (i - 1) * seg, 1 + i * seg
        for j in range(seg): k = (j + 1) % seg; F += [(a0 + j, a1_ + j, a1_ + k), (a0 + j, a1_ + k, a0 + k)]
    return np.array(p), np.array(ts), np.array(F)
G = S.BAKIS; EKS = birim(np.cross([0, 1, 0], G)); KAPAK_AC = 112 # duruşta kapak bu kadar yukarı çekik; EKS çevresinde +112° = tam kapalı
def don(v, eks, aci): c, s = math.cos(aci), math.sin(aci); return v * c + np.cross(eks, v) * s + eks * (v @ eks) * (1 - c)
for y in (1, -1):
    f = A(y, 1, 1); p, ts, F = kure(don(G, EKS, -math.radians(KAPAK_AC)), math.radians(67), 14, 4); w = np.zeros((len(p), len(S.KEMIK))); w[:, S.KEMIK.index("kapak_L" if y > 0 else "kapak_R")] = 1
    c = S.karis(S.RENK["yan"] * .55 + S.RENK["sirt"] * .40 + 0 * p, S.RENK["bant"] * .5, S.yum(math.radians(57), math.radians(66), ts[:, 0]))
    ekle((S.bas_dis(S.GOZ) + p * S.GR * S.OL * 1.075) * f, p * f, np.full((len(p), 2), [.5, (W0 - 1.5) / W0]), c, w, F if y > 0 else F[:, ::-1])
# göz küreleri ayrı parça
gp = []; GA = math.radians(82)
for y in (1, -1):
    f = A(y, 1, 1); p, ts, F = kure(G, GA, 18, 6); w = np.zeros((len(p), len(S.KEMIK))); w[:, 4] = 1; kab = 1 + .035 * np.maximum(0, 1 - (ts[:, 0] / math.radians(46)) ** 2); r = ts[:, 0] / GA * .5
    gp.append(((S.bas_dis(S.GOZ) + p * S.GR * S.OL * kab[:, None]) * f, p * f, np.stack([.5 + r * np.cos(ts[:, 1]), .5 - r * np.sin(ts[:, 1])], 1), np.ones((len(p), 3)), w, F if y > 0 else F[:, ::-1]))
g = 256; yy, xx = np.mgrid[0:g, 0:g]; xx = (xx + .5) / g * 2 - 1; yy = (yy + .5) / g * 2 - 1; rr = np.hypot(xx, yy) * 82; th = np.arctan2(yy, xx); PB, IR = 40., 57.; lif = np.zeros((g, g))
for k_, a_ in ((23, .5), (41, .35), (67, .3)): lif += a_ * np.sin(th * k_ + R.uniform(0, 6) + 1.5 * np.sin(th * 5 + k_))
t = np.clip((rr - PB) / (IR - PB), 0, 1); iris = S.karis(np.broadcast_to(S.hx("d98a2c"), (g, g, 3)), S.hx("c06a18"), S.yum(.1, .7, t)); iris = S.karis(iris, S.hx("6e300c"), S.yum(.55, 1.0, t)); iris = iris * (1 + .16 * lif * (1 - t * .4))[..., None]; iris = iris * (1 + .55 * yy)[..., None]
derin = S.hx("1c0d07") * (1 + .9 * np.clip(yy, 0, 1) * S.yum(8, 34, rr))[..., None]                    # koyu, altta hafif sıcak derinlik
goz = S.karis(iris, derin, S.yum(PB + 5, PB - 2, rr)); goz = S.karis(goz, S.hx("241008"), S.yum(IR - 6, IR + 3, rr))
Image.fromarray((np.clip(goz, 0, 1) * 255).astype(np.uint8)).save(CIK + "/yavru_goz.png", optimize=True)
# --- yumurta: alt kase, üst kapak, 6 orta parça; kesik çizgileri birebir uyar
YB, YR, NC, PN = .43, .158, 48, 6; eg = np.random.default_rng(3)
def yr(y): u = np.clip(y / YB, 0, 1); w = 2 * u - 1; return YR * np.sqrt(np.maximum(1 - w * w, 0)) * (1 - .16 * w)
zg = lambda oy, gen: (oy + gen * np.where(np.arange(NC) % 2, 1, -1) * eg.uniform(.35, 1, NC)) * YB
alt, ust = zg(.45, .035), zg(.66, .035); TT = 2 * np.pi * np.arange(NC) / NC
def dilim(sat, th, ad): # yükseklik ızgarası → yüz + kabuk kalınlığı
    H, C_ = sat.shape; r = yr(sat); P = np.stack([r * np.sin(th), sat, r * np.cos(th)], -1); eg_ = (yr(np.clip(sat + .002, 0, YB)) - yr(np.clip(sat - .002, 0, YB))) / .004; n = birim(np.stack([np.sin(th), -np.clip(eg_, -30, 30), np.cos(th)], -1))
    uv = np.stack([th / (2 * np.pi), 1 - sat / YB], -1); P_, N_, U_ = list(P.reshape(-1, 3)), list(n.reshape(-1, 3)), list(uv.reshape(-1, 2)); F = []
    for i in range(H - 1):
        for j in range(C_ - 1): a, b_, c, e_ = i * C_ + j, i * C_ + j + 1, (i + 1) * C_ + j + 1, (i + 1) * C_ + j; F += [(a, b_, c), (a, c, e_)] if (i + j) % 2 else [(a, b_, e_), (b_, c, e_)]
    ken = []
    if "u" in ad: ken.append([(H - 1) * C_ + j for j in range(C_)])
    if "a" in ad: ken.append(list(range(C_)))
    if "y" in ad: ken += [[i * C_ for i in range(H)], [i * C_ + C_ - 1 for i in range(H)]]
    for k in ken:
        t0 = len(P_)
        for v_ in k: P_ += [P_[v_], P_[v_] - N_[v_] * .006]; U_ += [np.array([-1., .5])] * 2; N_ += [N_[v_], N_[v_]]
        for j in range(len(k) - 1): a = t0 + 2 * j; F += [(a, a + 2, a + 1), (a + 1, a + 2, a + 3)]
    return np.array(P_), np.array(N_), np.array(U_), np.array(F)
thk = np.append(TT, 2 * np.pi); kap = lambda a: np.append(a, a[0]); yum_ = []; ts_ = lambda H: np.broadcast_to(thk, (H, NC + 1))
yum_.append(("yumurta_alt", dilim(np.stack([kap(np.maximum(alt * (1 - math.cos(math.pi / 2 * i / 7)), .0002)) for i in range(8)]), ts_(8), "u")))
yum_.append(("yumurta_ust", dilim(np.stack([kap(YB - np.maximum((YB - ust) * (1 - math.cos(math.pi / 2 * (1 - i / 6))), .0002)) for i in range(7)]), ts_(7), "a")))
kayma = lambda i: .07 * math.sin(i * 2.3) * (1 if i % 2 else -1) if 0 < i < 4 else 0
for k in range(PN):
    j = np.arange(k * 8, k * 8 + 9); a_, b_ = alt[j % NC], ust[j % NC]; sat = np.stack([a_ + (b_ - a_) * i / 4 for i in range(5)]); th = np.broadcast_to(j * 2 * np.pi / NC, sat.shape).copy()
    for i in range(5): th[i, 0] += kayma(i); th[i, -1] += kayma(i)
    yum_.append(("yumurta_p%d" % k, dilim(sat, th, "uay")))
EW, EH = 512, 256; yy, xx = np.mgrid[0:EH, 0:EW]; th = (xx + .5) / EW * 2 * np.pi; h = (1 - (yy + .5) / EH) * YB; P = np.stack([yr(h) * np.sin(th), h, yr(h) * np.cos(th)], -1)
c = S.karis(np.broadcast_to(S.hx("efe0c2"), P.shape), S.hx("dcc096"), np.clip(S.gur(P, 9, 3) * 1.4 - .2, 0, 1)); c = S.karis(c, S.hx("c9a679"), S.yum(.30, .0, h / YB) * .5)
for fr, es, rk, g_ in ((19, .30, "a5653a", .8), (38, .27, "8a4e2c", .85), (75, .22, "6e4128", .7)):
    f1, _ = S.hucre(P + .004 * (S.gur(P, 60, 4)[..., None] - .5), fr, 11); c = S.karis(c, S.hx(rk), S.yum(es, es * .6, f1 + .25 * S.gur(P, 14, fr) - .08) * g_)
c = c * (.96 + .08 * S.gur(P, 260, 9))[..., None]
cat = Image.new("L", (EW * 4, EH * 4), 0); dr = ImageDraw.Draw(cat); pxy = lambda t_, h_: (t_ / (2 * np.pi) * EW * 4, (1 - h_ / YB) * EH * 4)
def zaman(t_, h_): dt = abs((t_ + np.pi) % (2 * np.pi) - np.pi); return int(255 * (.95 - .80 * min(1, math.hypot(dt / np.pi, (h_ - .24) / .5))))
def ciz(p): # çatlak: ön yüzden başlayıp arkaya yayılır (alfa = 1 - başlama anı)
    for a_, b_ in zip(p[:-1], p[1:]):
        for s_ in (-2 * np.pi, 0, 2 * np.pi): dr.line([pxy(a_[0] + s_, a_[1]), pxy(b_[0] + s_, b_[1])], fill=max(8, zaman((a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2)), width=6)
for L0 in (alt, ust): ciz([(j * 2 * np.pi / NC, L0[j % NC]) for j in range(NC + 1)])
for k in range(PN): a_, b_ = alt[k * 8], ust[k * 8]; ciz([(k * 8 * 2 * np.pi / NC + kayma(i), a_ + (b_ - a_) * i / 4) for i in range(5)])
for _ in range(16):
    t_, L0 = eg.integers(0, NC), (alt, ust)[eg.integers(0, 2)]; p = [(TT[t_], L0[t_])]; yn = eg.choice([-1, 1])
    for _ in range(eg.integers(2, 5)): p.append((p[-1][0] + eg.normal() * .10, p[-1][1] + yn * eg.uniform(.012, .03)))
    ciz(p)
ca = np.asarray(cat.resize((EW, EH), Image.LANCZOS)).astype(np.uint8); Image.fromarray(np.dstack([(np.clip(c, 0, 1) * 255).astype(np.uint8), 255 - ca]), "RGBA").save(CIK + "/yumurta.png", optimize=True)
# ot yuvacığı
op, on, oc_, of = [], [], [], []
for i in range(210):
    t_ = eg.uniform(0, 2 * np.pi); r_ = eg.uniform(.145, .27); y_ = .012 + .085 * math.exp(-((r_ - .205) / .045) ** 2) * eg.uniform(.3, 1.1); boy = eg.uniform(.10, .22); ac = eg.normal(0, .35); c_ = S.hx(["b9924e", "a47c3e", "8a6a35", "cbb06a", "7d7a3a", "6f5a30"][eg.integers(0, 6)]) * eg.uniform(.75, 1.15); w_ = eg.uniform(.0035, .0075); t0 = len(op)
    for s_ in (-1, -.33, .33, 1): a_ = t_ + s_ * boy / r_ / 2; rr_ = r_ + s_ * ac * boy * .5; m_ = A(math.sin(a_) * rr_, max(.004, y_ + .012 * (1 - s_ * s_) + eg.normal() * .006), math.cos(a_) * rr_); d_ = A(math.sin(a_), 0, math.cos(a_)); kk = w_ * (1 - .6 * abs(s_)); op += [m_ - d_ * kk + [0, -kk * .5, 0], m_ + [0, kk * .7, 0], m_ + d_ * kk + [0, -kk * .5, 0]]; on += [birim(A(0, .5, 0) - d_), A(0, 1, 0), birim(A(0, .5, 0) + d_)]; oc_ += [c_ * .55, c_, c_ * .55]
    for q in range(3):
        for e_ in range(2): a_ = t0 + q * 3 + e_; of += [(a_, a_ + 1, a_ + 4), (a_, a_ + 4, a_ + 3)]
# ==== GLB
gl = Glb(); G_ = gl.g; tr, tn, tg, ty = gl.resim(CIK + "/yavru_renk.png"), gl.resim(CIK + "/yavru_normal.jpg", "image/jpeg"), gl.resim(CIK + "/yavru_goz.png"), gl.resim(CIK + "/yumurta.png")
mt = lambda ad, rough, **k: dict(name=ad, pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=rough, **({"baseColorTexture": {"index": k["t"]}} if "t" in k else {})), doubleSided=True, **({"normalTexture": {"index": k["n"]}} if "n" in k else {}))
G_["materials"] = [mt("yavru", .85, t=tr, n=tn), mt("yavru_goz", .08, t=tg), mt("yumurta", .55, t=ty), mt("ot", .9)]; G_["materials"][0].update(alphaMode="MASK", alphaCutoff=.45)
lin = lambda c: np.where(np.clip(c, 0, 1) <= .04045, np.clip(c, 0, 1) / 12.92, ((np.clip(c, 0, 1) + .055) / 1.055) ** 2.4)
def prim(P, N, U, C, W, F, mat):
    at = dict(POSITION=gl.acc(P.astype("<f4"), "VEC3", hedef=34962, sinir=True), NORMAL=gl.acc(np.pad(np.round(birim(N) * 127).astype("i1"), ((0, 0), (0, 1))), "VEC3", True, 34962)); G_["bufferViews"][-1]["byteStride"] = 4
    if U is not None: at["TEXCOORD_0"] = gl.acc(U.astype("<f4"), "VEC2", hedef=34962)
    if C is not None: at["COLOR_0"] = gl.acc(np.pad((lin(C) * 65535).astype("<u2"), ((0, 0), (0, 1)), constant_values=65535), "VEC4", True, 34962)
    if W is not None:
        s_ = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, s_, 1); w[w < .01] = 0; w /= w.sum(1, keepdims=True); wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1); s_[wi == 0] = 0
        at["JOINTS_0"] = gl.acc(s_.astype("u1"), "VEC4", hedef=34962); at["WEIGHTS_0"] = gl.acc(wi.astype("u1"), "VEC4", True, 34962)
    return dict(attributes=at, indices=gl.acc(F.reshape(-1).astype("<u2"), "SCALAR", hedef=34963), material=mat)
def birles(par): bs = np.cumsum([0] + [len(p[0]) for p in par]); return [np.concatenate([p[k] for p in par]) for k in range(5)] + [np.concatenate([p[5] + bs[i] for i, p in enumerate(par)])]
b_, g_ = birles(par), birles(gp); print("TOPLAM yavru ucgen", len(b_[5]) + len(g_[5]), "kose", len(b_[0]) + len(g_[0])); G_["meshes"].append(dict(name="yavru", primitives=[prim(*b_, 0), prim(*g_, 1)]))
kem = {}; js = json.load(open(KOK + "/iskelet/yavru.json", encoding="utf-8")); bas = {}
for a_, u_, p_, _ in js["kemikler"]:
    bas[a_] = (u_, A(*p_))
    if a_ == "kapak_L": bas[a_] = (u_, S.bas_dis(S.GOZ))
    if a_.endswith("_L"): bas[a_[:-2] + "_R"] = ((u_[:-2] + "_R") if u_.endswith("_L") else u_, bas[a_][1] * [-1, 1, 1])
for a_ in S.KEMIK: u_, p_ = bas[a_]; kem[a_] = gl.dugum(name=a_, translation=(p_ - (bas[u_][1] if u_ else 0)).round(5).tolist())
for a_ in S.KEMIK:
    if bas[a_][0]: G_["nodes"][kem[bas[a_][0]]].setdefault("children", []).append(kem[a_])
ib = np.stack([np.eye(4) for _ in S.KEMIK])
for i, a_ in enumerate(S.KEMIK): ib[i, 3, :3] = -bas[a_][1]
G_["skins"].append(dict(joints=[kem[a_] for a_ in S.KEMIK], inverseBindMatrices=gl.acc(ib.astype("<f4").reshape(-1, 16), "MAT4"), skeleton=kem["kok"])); m = gl.dugum(name="yavru_ag", mesh=0, skin=0); G_["scenes"][0]["nodes"] += [gl.dugum(name="yavru", children=[kem["kok"], m])]
yk = []; ut = 0
for ad, (p_, n_, u_, f_) in yum_:
    if ((np.cross(p_[f_[:, 1]] - p_[f_[:, 0]], p_[f_[:, 2]] - p_[f_[:, 0]]) * n_[f_[:, 0]]).sum(1)).mean() < 0: f_ = f_[:, ::-1]
    o_ = (p_.min(0) + p_.max(0)) / 2; ut += len(f_); G_["meshes"].append(dict(name=ad, primitives=[prim(p_ - o_, n_, u_, None, None, f_, 2)])); yk.append(gl.dugum(name=ad, mesh=len(G_["meshes"]) - 1, translation=o_.round(5).tolist()))
G_["meshes"].append(dict(name="ot", primitives=[prim(np.array(op), np.array(on), None, np.array(oc_), None, np.array(of), 3)])); yk.append(gl.dugum(name="yumurta_ot", mesh=len(G_["meshes"]) - 1)); G_["scenes"][0]["nodes"].append(gl.dugum(name="yumurta", children=yk)); print("yumurta ucgen", ut, "ot", len(of))
gl.yaz("yavru", CIK + "/yavru.glb")
