"""Dokular: renk + çukur/tümsek (normal) + pürüz, her noktanın 3B yerinden hesapla boyanır. Fotoğraf KULLANILMAZ."""
from temel import *
import bas, giysi, parcalar
from giysi import sl, BL, EX, DR, OM
R = lambda r, g, b: A(r, g, b) / 255
TEN, PEMBE = R(243, 186, 157), R(232, 118, 98); YESIL, TURUNCU, BEJ, KUM = R(42, 88, 68), R(244, 122, 32), R(186, 172, 148), R(204, 164, 110)
def kar(c, d, m): return c * (1 - m[:, None]) + d * m[:, None]
def gz(x, s): return np.exp(-(x / s) ** 2)
def cizgi(p, a, b): ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); d = p - a - t[:, None] * ab; return np.sqrt((d * d).sum(-1)), t
def yuz(p, uv, o):
    x, y, z = p.T; ax = np.abs(x); n = len(p); c = np.tile(TEN, (n, 1)); h = np.zeros(n); r = np.full(n, .50)
    c = kar(c, R(244, 192, 158), .5 * ss(1.0, 1.07, y)); c *= (1 + .018 * gurultu(p, 60, 1))[:, None]
    c = kar(c, PEMBE, .31 * np.exp(-((ax - .053) / .024) ** 2 - ((y - .9400) / .0170) ** 2)); c = kar(c, PEMBE, .30 * np.exp(-(x / .012) ** 2 - ((y - .957) / .010) ** 2) * ss(.09, .1, z)); c = kar(c, PEMBE, .14 * np.exp(-(x / .018) ** 2 - ((y - .884) / .012) ** 2))
    k = o["kapak"]; c = kar(c, R(206, 134, 112), .42 * ss(.05, .9, k)); ex = ax - bas.GOZ[0]; ey = y - bas.GOZ[1]
    on_ = z > .05
    # üst kapak kıvrımı ve alt kapak yumuşak çizgisi
    W = .0290; g = np.clip(1 - np.abs(ex / W) ** 2.3, 0, 1); kv = (ey - ex * .07 - (.0205 * g - .0010)); m = gz(kv, .0011) * ss(0, .25, g) * on_; c = kar(c, R(196, 128, 102), .45 * m); h -= .00055 * m
    kv = (ey - ex * .07 + (.0168 * g + .001)); m = gz(kv, .0020) * ss(.1, .7, g) * on_; c = kar(c, R(214, 146, 124), .28 * m); h -= .00025 * m
    # dudak
    d = ss(.25, .80, o["dudak"]); c = kar(c, R(180, 90, 82), .74 * d); r = r * (1 - d) + .46 * d
    a_ = o["agiz"]; c = kar(c, R(150, 52, 50), ss(.15, .6, a_)); c = kar(c, R(56, 14, 16), ss(.6, 1., a_)); r = r * (1 - ss(.05, .5, a_)) + ss(.05, .5, a_)
    # burun delikleri + kanat kıvrımı
    m = np.exp(-((ax - .0082) / .0034) ** 2 - ((y - .9514) / .0021) ** 2 - ((z - .098) / .010) ** 2); c = kar(c, R(120, 58, 48), .80 * m); h -= .0014 * m
    m = np.exp(-(((np.hypot(ax - .0140, y - .9583)) - .0090) / .0014) ** 2) * ss(.0145, .0195, ax) * ss(.968, .960, y) * on_; c = kar(c, R(204, 134, 110), .32 * m); h -= .0003 * m
    # ben (sağ yanak)
    m = ss(.00135, .0008, np.sqrt((x + .0690) ** 2 + (y - .9655) ** 2)) * on_; c = kar(c, R(120, 78, 60), .75 * m)
    # kaş: tek tek kıllar
    i = np.nonzero((np.abs(y - 1.0225) < .016) & (ax < .074) & (ax > .008) & on_)[0]; rng = np.random.default_rng(4); q = np.stack([ax[i], y[i]], -1); M = np.zeros(len(i)); bx = q[:, 0]; u = np.clip((bx - .0145) / .0495, 0, 1); ky = bas.kas_y(bx); yari = .0040 * np.interp(u, [0, .12, .45, .8, 1], [.40, .85, 1, .66, .2]); M = .50 * ss(1.15, .35, np.abs(q[:, 1] - ky) / yari) * ss(.0120, .0170, bx) * ss(.0665, .061, bx); H = np.zeros(len(i))
    for _ in range(230):
        t = rng.uniform(0, 1) ** .9; bx0 = .0140 + .0480 * t; ya = .0040 * np.interp(t, [0, .12, .45, .8, 1], [.6, 1, 1, .6, .2]); s = rng.uniform(-1, 1); a0 = A(bx0, bas.kas_y(bx0) + s * ya * .85); aci = np.interp(t, [0, .2, .6, 1], [1.15, .60, .10, -.35]) - s * .22 + rng.normal(0, .12); L = rng.uniform(.0045, .0075) * (1 - .25 * t); dd, tt = cizgi(q, a0, a0 + L * A(np.cos(aci), np.sin(aci))); g = np.exp(-(dd / (.00042 * (1.15 - .8 * tt))) ** 2); M = np.maximum(M, .92 * g); H = np.maximum(H, g)
    cc = np.zeros(n); cc[i] = M; c = kar(c, R(82, 58, 45), np.clip(cc, 0, 1) * .80); hh = np.zeros(n); hh[i] = H * .00022 + M * .0003; h += hh; r = np.where(cc > .4, .65, r)
    h += .000016 * gurultu(p, 1500, 9); return c, h, r
def ten(p, uv, o, ad):
    c = np.tile(TEN, (len(p), 1)); h = np.zeros(len(p)); r = np.full(len(p), .5)
    if ad == "kulak": c = kar(c, PEMBE, .20 * np.ones(len(p)))
    if ad == "boyun": c = kar(c, R(228, 168, 138), .20 * ss(.90, .84, p[:, 1]))
    if ad == "el": t = (sl(p) - BL) @ EX; c = kar(c, PEMBE, .26 * ss(.055, .085, t) + .06); 
    return c, h, r
def goz(p, uv, o):
    x, y = (uv - .5).T * 2 * bas.GR; rr = np.hypot(x, y); th = np.arctan2(y, x); n = len(x); c = np.tile(R(242, 234, 227), (n, 1)); c = kar(c, R(226, 180, 168), .55 * ss(.017, .028, np.abs(x))); I = .0138; pu = .0068
    lif = .5 + .5 * np.sin(th * 46 + 3 * np.sin(th * 7)) * np.sin(th * 23 + 1.7); ir = kar(np.tile(R(52, 29, 19), (n, 1)), R(122, 70, 38), np.clip((.35 + .65 * ss(.004, -.010, y)) * ss(pu, .0112, rr) * (.55 + .45 * lif), 0, 1) * .85); ir = kar(ir, R(30, 16, 12), ss(I - .0030, I - .0004, rr)); ir = kar(ir, R(12, 8, 8), ss(pu + .0007, pu - .0007, rr))
    c = kar(c, ir, ss(I + .0005, I - .0005, rr)); c = kar(c, c * R(120, 104, 110), .72 * ss(.0040, .0150, y + .10 * np.abs(x)))   # üst kapak gölgesi
    c = kar(c, np.ones((n, 3)), ss(.0034, .0026, np.hypot((x + .0050) * 1.0, y - .0058))); c = kar(c, np.ones((n, 3)), .75 * ss(.0017, .0010, np.hypot(x - .0052, y + .0050))); return c, np.zeros(n), np.full(n, .10)
def dis(p, uv, o): n = len(p); u = (uv[:, 0] * 8) % 1; v = (uv[:, 1] * 2) % 1; c = np.tile(R(255, 246, 230), (n, 1)); c = kar(c, R(244, 214, 198), .5 * ss(.72, .98, v)); c = kar(c, R(196, 160, 146), .55 * np.maximum(ss(.06, .0, u), ss(.94, 1, u))); return c, np.zeros(n), np.full(n, .22)
def dil(p, uv, o): n = len(p); return kar(np.tile(R(214, 104, 104), (n, 1)), R(150, 56, 58), ss(.5, 0, uv[:, 1])), np.zeros(n), np.full(n, .4)
def sac(p, uv, o):
    u, v = uv.T; n = len(u); rng = np.random.default_rng(2); s = np.zeros(n); h = np.zeros(n)
    for f, a in ((7, .5), (19, .5), (47, .8), (88, .8), (140, .5)):
        fz = rng.uniform(0, 6.28, 4); e = u + .010 * np.sin(v * 5 + fz[0]) + .004 * np.sin(v * 13 + fz[1]); q = np.sin(e * f * 6.283 + fz[2] + 1.6 * np.sin(e * f * 2.1 + fz[3])); s += a * q; h += a * q / f
    s /= 3.1; c = kar(np.tile(R(76, 56, 44), (n, 1)), R(116, 90, 70), np.clip(.40 + .38 * s, 0, 1)); c = kar(c, R(56, 41, 33), np.clip(-.40 * s - .05, 0, 1)); return c, h * .0035, .92 + .04 * s
def orgu(p, k=1.): return .00006 * k * (np.sin(p[:, 0] * 3300) * np.sin(p[:, 1] * 2600 + 1.2 * np.sin(p[:, 0] * 3300)) + np.sin(p[:, 2] * 3300) * .5)
def kazak(p, uv, o):
    q = sl(p); n = len(p); c = np.tile(YESIL, (n, 1)) * (1 + .05 * gurultu(p, 45, 5) + .045 * gurultu(p, 420, 6))[:, None]; h = orgu(p); t = (q - A(.106, .757, 0)) @ EX; m = (giysi.seg_uzak(q, OM, BL) < .066) * (q[:, 1] > .69); g = gz(t, .0014) * m; h -= .0011 * g; c = kar(c, YESIL * .55, .6 * g)
    d = np.minimum(np.abs(np.abs(t) - .0042), 1); dk = ss(.0007, .0003, d) * m * (np.sin((q[:, 2] + q[:, 1]) * 1500) > -.2); h += .0003 * dk; c = kar(c, YESIL * 1.45, .35 * dk); return c, h, np.full(n, .88)
def serit(p, uv, o): u, v = uv.T; n = len(u); s = np.sin(u * 2 * np.pi * 26); c = np.tile(YESIL * .90, (n, 1)) * (.86 + .16 * s)[:, None]; return c, .0007 * s, np.full(n, .88)
def pantolon(p, uv, o):
    n = len(p); q = sl(p); c = np.tile(BEJ, (n, 1)) * (1 + .045 * gurultu(p, 40, 7) + .05 * gurultu(p, 520, 8))[:, None]; h = .00005 * np.sin((p[:, 0] + p[:, 1] + p[:, 2]) * 2400); m = gz(p[:, 1] - .1300, .0011); h -= .0007 * m; c = kar(c, BEJ * .62, .55 * m)
    yan = gz(q[:, 2] - .012 + .02 * (q[:, 1] - .3), .0012) * (q[:, 0] > .085); h -= .0008 * yan; c = kar(c, BEJ * .6, .5 * yan)
    cep = np.abs((q[:, 0] - .052) * .75 + (q[:, 1] - .462) * .66) < .0012; cep = cep * (p[:, 2] > .02) * (q[:, 1] > .425); h -= .0007 * cep; c = kar(c, BEJ * .6, .55 * cep)
    c = kar(c, R(140, 118, 90), .22 * ss(.22, .12, p[:, 1]) * (.6 + .4 * gurultu(p, 70, 2))); return c, h, np.full(n, .86)
def bot(p, uv, o):
    q = sl(p); u, t, y, b, d = giysi.bot_par(q); n = len(p); c = np.tile(KUM, (n, 1)) * (1 + .06 * gurultu(p, 60, 3) + .03 * gurultu(p, 600, 4))[:, None]; h = .00004 * gurultu(p, 900, 5); r = np.full(n, .66); yy = q[:, 1]
    tb = (t < np.minimum(u, y) - .0002) & (yy < .0195); c = np.where(tb[:, None], R(236, 224, 198) * (1 + .03 * gurultu(p, 200, 1))[:, None], c); c = np.where((tb & (yy < .0075))[:, None], R(150, 104, 66), c); yk = (y < u + .0002) & ~tb; c = np.where(yk[:, None], R(150, 100, 62), c)
    bur = ss(.0335, .0325, yy + .10 * np.abs(q[:, 0] - .078) + .0 * yy) * ss(.052, .056, q[:, 2]) * ~tb; dk = gz(q[:, 2] - .0600 - 2.2 * (q[:, 0] - .080) ** 2 * 10 + .35 * (yy - .03), .0011) * ~tb * ~yk; h -= .0007 * dk; c = kar(c, KUM * .55, .6 * dk)
    di = (d < u - .0002) & ~yk & ~tb; c = kar(c, KUM * .82, .8 * di); bg = b < .0009; c = np.where(bg[:, None], TURUNCU * 1.02, c); r = np.where(bg, .8, r); c = kar(c, R(120, 88, 58), .25 * ss(.05, .018, yy) * ~tb * (.6 + .4 * gurultu(p, 90, 2))); return np.clip(c, 0, 1), h, r
def canta(p, uv, o):
    a, f, ce, k, y, hk, t = giysi.canta_par(p); n = len(p); c = np.tile(TURUNCU, (n, 1)) * (1 + .035 * gurultu(p, 50, 3))[:, None]; h = .00006 * np.sin(p[:, 0] * 2800) * np.sin(p[:, 1] * 2800); r = np.full(n, .70); koyu = R(206, 84, 22)
    m = k < np.minimum(a, ce) - .0003; c = np.where(m[:, None], R(66, 92, 84), c); m = (ce < a - .0003) & ~m; c = np.where(m[:, None], koyu * 1.08, c); m = (y < a - .0003); c = np.where(m[:, None], koyu, c); m = f < a - .0002; c = np.where(m[:, None], R(66, 92, 84), c); r = np.where(m, .45, r)
    m = hk < .0010; c = np.where(m[:, None], R(66, 92, 84), c); m = t < .0010; c = np.where(m[:, None], R(240, 226, 190), c); r = np.where(m, .4, r); return np.clip(c, 0, 1), h, r
def kayis(p, uv, o): u, v = uv.T; n = len(u); c = np.tile(R(214, 92, 26), (n, 1)); k = np.minimum(np.abs(v - .17), np.abs(v - .83)); dk = ss(.035, .015, k) * (np.sin(u * 2 * np.pi * 60) > -.3); c = kar(c, R(250, 200, 140), .7 * dk); m = np.abs(u - .60) < .018; c = np.where(m[:, None], R(66, 92, 84), c); return c, .0004 * dk + .0008 * m, np.full(n, .72)
def corap(p, uv, o): u, v = uv.T; s = np.sin(u * 2 * np.pi * 22); return np.tile(TURUNCU, (len(u), 1)) * (.86 + .16 * s)[:, None], .0006 * s, np.full(len(u), .88)
def paca(p, uv, o): v = uv[:, 1]; n = len(v); d = gz(v - .62, .02); return np.tile(BEJ * .97, (n, 1)) * (1 + .05 * gurultu(p, 520, 8) - .35 * d)[:, None], -.0006 * d + .00005 * np.sin((p[:, 0] + p[:, 1] + p[:, 2]) * 2400), np.full(n, .86)
def kirpik(p, uv, o): return np.tile(R(52, 34, 26), (len(uv), 1)), np.zeros(len(uv)), np.full(len(uv), .6)
def boya(P, YUK, N=2048, ao=None):
    """→ renk, normal, pürüz (N,N,3) [0-1], sRGB renk."""
    C = np.zeros((N, N, 3)); H = np.zeros((N, N)); G = np.full((N, N), .8); Nm = np.zeros((N, N, 3)); Nm[..., 2] = 1; dolu = np.zeros((N, N), bool); AOz = np.ones((N, N))
    isl = dict(kazak=kazak, pantolon=pantolon, bot=bot, canta=canta, goz=goz, dis=dis, dil=dil, sac=sac, kayis=kayis, corap=corap, paca=paca, kirpik=kirpik, yaka=serit); yapildi = set()
    for p in P:
        if p.ad.endswith("_R") or p.ad in ("kol_ucu", "etek") or (p.ad in ("goz", "kirpik") and p.ad in yapildi): continue
        yapildi.add(p.ad); t0 = time.time()
        if p.ad == "sac":   # doku karosu
            x0, y0, x1, y1 = [int(v * N / 1024) for v in parcalar.YER["sac"]]; iy, ix = np.meshgrid(np.arange(y0, y1), np.arange(x0, x1), indexing="ij"); iy, ix = iy.ravel(), ix.ravel(); s = N / 1024 * 4; uv = np.stack([(ix + .5 - x0 - s) / (x1 - x0 - 2 * s), 1 - (iy + .5 - y0 - s) / (y1 - y0 - 2 * s)], -1); c, h, r = sac(None, uv, None)
            gu = np.zeros((y1 - y0, x1 - x0)); gu.ravel()[:] = h; dx = np.gradient(gu, axis=1).ravel() / (.040 / (x1 - x0) * 3); C[iy, ix] = c; G[iy, ix] = r; n = np.stack([-dx, 0 * dx, 1 + 0 * dx], -1); Nm[iy, ix] = birim(n); dolu[iy, ix] = True; continue
        iy, ix, ti, bc = ser(p, N); pos = ara(p, p.v, ti, bc); x0, y0, x1, y1 = parcalar.YER["serit" if p.ad == "yaka" else p.ad]; auv = np.stack([(ix + .5) / N, 1 - (iy + .5) / N], -1); uv = np.stack([(auv[:, 0] * 1024 - x0 - 4) / (x1 - x0 - 8), ((1 - auv[:, 1]) * 1024 - y0 - 4) / (y1 - y0 - 8) * -1 + 1], -1); oz = {k: (v[p.f[ti]] * bc).sum(1) for k, v in p.oz.items()}
        fn = yuz if p.ad == "yuz" else (lambda a, b, c_: ten(a, b, c_, p.ad)) if p.ad in ("kulak", "boyun", "el") else isl[p.ad]
        vn = nokta_normali(p.v, p.f) if p.yn is None else p.yn; nl = birim(ara(p, vn, ti, bc)); hedef = nl; phi = pos
        if p.ad in YUK:
            hv, hf = YUK[p.ad]; hf = np.asarray(hf); hf = np.concatenate([hf[:, [0, 1, 2]], hf[:, [0, 2, 3]]]) if hf.shape[1] == 4 else hf; ht = bvh(hv, hf); hn = nokta_normali(hv, hf); loc = np.empty_like(pos); idx = np.empty(len(pos), int)
            for i, x in enumerate(pos.tolist()): a, _, j, _ = ht.find_nearest(x); loc[i] = a; idx[i] = j
            t = hv[hf[idx]]; e0, e1, e2 = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0], loc - t[:, 0]; d00, d01, d11, d20, d21 = (e0 * e0).sum(1), (e0 * e1).sum(1), (e1 * e1).sum(1), (e2 * e0).sum(1), (e2 * e1).sum(1); de = d00 * d11 - d01 * d01 + 1e-20; v_ = (d11 * d20 - d01 * d21) / de; w_ = (d00 * d21 - d01 * d20) / de; hedef = birim((hn[hf[idx]] * np.stack([1 - v_ - w_, v_, w_], -1)[..., None]).sum(1)); hedef = np.where((hedef * nl).sum(1, keepdims=True) < .1, nl, hedef); phi = loc
        c, h, r = fn(phi, uv, oz)
        # yüzey üstünde u,v yönleri (three.js'in türettiğiyle aynı)
        t = p.v[p.f[ti]]; U = p.uv[ti]; q0, q1 = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]; s0, s1 = U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]; a, b = np.cross(q1, nl), np.cross(nl, q0); T = a * s0[:, :1] + b * s1[:, :1]; B = a * s0[:, 1:] + b * s1[:, 1:]; det = np.abs((np.cross(q0, q1) * nl).sum(1)) + 1e-16
        gU, gV = T / det[:, None], B / det[:, None]      # du/dkonum, dv/dkonum
        hr = np.full((N, N), np.nan); hr[iy, ix] = h; hx = np.nan_to_num((np.roll(hr, -1, 1) - np.roll(hr, 1, 1)) / 2)[iy, ix] * N; hy = np.nan_to_num((np.roll(hr, 1, 0) - np.roll(hr, -1, 0)) / 2)[iy, ix] * N
        hedef = birim(hedef - np.clip(hx, -2e3, 2e3)[:, None] * gU - np.clip(hy, -2e3, 2e3)[:, None] * gV); sc = 1 / np.sqrt(np.maximum((T * T).sum(1), (B * B).sum(1)) + 1e-30)[:, None]
        Mx = np.stack([T * sc, B * sc, nl], -1); d = np.abs(np.linalg.det(Mx)) < 1e-3; Mx[d] = np.eye(3); k = np.linalg.solve(Mx, hedef[..., None])[..., 0]; k[d] = A(0, 0, 1); k[:, 2] = np.maximum(k[:, 2], .15)
        C[iy, ix] = c; G[iy, ix] = r
        if p.ad == "yuz": AOz[iy, ix] = .56 - .46 * np.clip(np.maximum(oz["dudak"], oz["agiz"]), 0, 1)
        if p.ad == "pantolon": AOz[iy, ix] = .34
        Nm[iy, ix] = birim(k); dolu[iy, ix] = True; print("doku", p.ad, len(ix), round(time.time() - t0, 1), "sn")
    if ao is not None: k = np.repeat(np.repeat(ao, N // ao.shape[0], 0), N // ao.shape[1], 1)[..., None]; C = C * (1 - (1 - k) * AOz[..., None] * A(.55, .80, .84))
    for _ in range(10):   # kenar payı
        bos = ~dolu; t = np.zeros((N, N, 7)); w = np.zeros((N, N))
        X = np.concatenate([C, Nm, G[..., None]], -1) * dolu[..., None]
        for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)): t += np.roll(X, s, ax); w += np.roll(dolu, s, ax)
        m = bos & (w > 0); t[m] /= w[m][:, None]; C[m], Nm[m], G[m] = t[m, :3], t[m, 3:6], t[m, 6]; dolu |= m
    k = N // 1024; y = lambda a: a.reshape(1024, k, 1024, k, -1).mean((1, 3)); return np.clip(y(C), 0, 1), birim(y(Nm)), np.clip(y(G)[..., 0], .04, 1)
