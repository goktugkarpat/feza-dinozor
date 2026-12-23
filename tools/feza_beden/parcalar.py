"""Bütün parçaları oyun ağına çevirir: üçgen, doku yeri, kemik ağırlığı, yüz ifadeleri."""
from temel import *
import bas, giysi, sac
from giysi import BL, OM, DR, EU, EX, EN, EZ, sl
YER = dict(yuz=(0, 0, 560, 600), kazak=(560, 0, 1024, 464), pantolon=(724, 464, 1024, 764), canta=(724, 764, 1024, 1024), bot=(560, 464, 724, 664), el=(560, 664, 724, 830), serit=(560, 830, 724, 900), kayis=(560, 900, 724, 940),
    sac=(330, 600, 560, 1024), goz=(0, 600, 170, 770), kulak=(170, 600, 330, 770), boyun=(0, 770, 160, 900), dis=(160, 770, 330, 850), dil=(160, 850, 240, 920), kirpik=(240, 850, 330, 890), dudak=(0, 924, 330, 1020), corap=(560, 940, 724, 985), paca=(560, 985, 724, 1024))
MAT = dict(yuz=0, kulak=0, boyun=0, el=0, goz=1, dis=2, dil=3, kirpik=4, sac=5, kazak=6, serit=7, pantolon=8, bot=9, canta=10, kayis=11, corap=12, paca=8)
def ac(o, sinif, pay=.012):
    """Sınıf sınırlarını dikiş yapıp açar → uv 0-1."""
    sec(o); m = o.data; m.uv_layers.new(name="uv") if not m.uv_layers else None; bm = bmesh.new(); bm.from_mesh(m); bm.faces.ensure_lookup_table()
    for e in bm.edges: e.seam = bool(len(e.link_faces) != 2 or sinif[e.link_faces[0].index] != sinif[e.link_faces[1].index])
    bm.to_mesh(m); bm.free(); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=pay); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=pay, rotate=True); bpy.ops.object.mode_set(mode="OBJECT")
def zeki(o, aci=60):
    sec(o); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=np.radians(aci), island_margin=.012); bpy.ops.object.mode_set(mode="OBJECT")
def tekbicim(uv): a, b = uv.reshape(-1, 2).min(0), uv.reshape(-1, 2).max(0); return (uv - a) / (b - a)
def yuzey(o): m = o.data; n = np.empty(len(m.polygons) * 3); c = n.copy(); m.polygons.foreach_get("normal", n); m.polygons.foreach_get("center", c); return b2y(c.reshape(-1, 3)), b2y(n.reshape(-1, 3))
def seyrek(v, q, ucgen):
    o = nesne("g", v, q); seyrelt(o, ucgen); vv, ff, _ = oku_ag(o); bpy.data.objects.remove(o); return nesne("g", vv, ff)
def bitir(ad, o, w, tur, **k): v, f, uv = oku_ag(o); bpy.data.objects.remove(o); return Parca(ad, v, f, yer(tekbicim(uv), *YER[tur]), w(v) if callable(w) else w, tur=MAT[tur], **k)
def halka(kes, nf, uv_tekrar, ters=False):
    """kes(φ dizisi) → (nf, m, 3) kesit noktaları; dikişte uv için son sütun tekrar edilir."""
    P = kes(np.arange(nf + 1) * 2 * np.pi / nf); m = P.shape[1]; v = P.reshape(-1, 3); f = []; u = np.arange(nf + 1) / nf * uv_tekrar; uv = []
    for i in range(nf):
        for j in range(m - 1):
            a, b, c, d = i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1; u0 = u[i] - np.floor(u[i] + 1e-6); u1 = u0 + u[1] - u[0]; k = lambda x: 1 - abs(1 - x) if x > 1 else x
            for t, tu in (((a, b, c), ((u0, j), (u1, j), (u1, j + 1))), ((a, c, d), ((u0, j), (u1, j + 1), (u0, j + 1)))):
                if ters: t, tu = t[::-1], tu[::-1]
                f.append(t); uv.append([(x, y / (m - 1)) for x, y in tu])
    return v, np.array(f), np.array(uv)
def kaynak(v, f):   # dikişteki çift noktaların normali aynı olsun
    k = np.round(v, 6); _, i, t = np.unique(k, axis=0, return_index=True, return_inverse=True); t = t.ravel(); n = nokta_normali(v[i], t[f]); return n[t]
def hepsi():
    P = []; YUK = {}
    # --- yüz ---
    V, F, uv, konum, oz, R = bas.yuz_agi(); sek = {k: konum(bas.ifade(k)) for k in bas.IFADE}
    U = yer(uv, *YER["yuz"])[F]; hal = R["agiz"][2:]; qa = np.full(len(V), -1.); ra = np.zeros(len(V)); ra[-1] = 0; qa[-1] = 1e3      # dudaklar kendi şeridinde (gerilince bozulmasın)
    for h, y in zip(hal, (1, .74, .52, .32, .17, .06, .02)): qa[h] = np.arange(bas.NA); ra[h] = y
    ic = (qa[F] >= 0).all(1); q = qa[F[ic]]; or_ = q > 900; w = np.where(or_, -1, q).max(1) - np.where(or_, 1e4, q).min(1) > bas.NA / 2; q = np.where(w[:, None] & (q < bas.NA / 2), q + bas.NA, q); q = np.where(or_, (np.where(or_, 0, q).sum(1) / np.maximum((~or_).sum(1), 1))[:, None], q); U[ic] = yer(np.stack([q / bas.NA, ra[F[ic]]], -1), *YER["dudak"])
    P.append(Parca("yuz", V, F, U, {"bas": 1.}, sek, oz=oz, tur=MAT["yuz"]))
    gv, gf, gu = bas.goz_agi()
    for s in (1, -1):
        e = A(s, 1, 1); u = yer(gu if s > 0 else gu * A(-1, 1) + A(1, 0), *YER["goz"]); f = gf if s > 0 else gf[:, ::-1]; P.append(Parca("goz", gv * e + bas.GOZ * e, f, u[f], {"bas": 1.}, tur=MAT["goz"]))
    for s in (1, -1):
        k0 = bas.kirpik(bas.TABAN); n = len(k0) // 3; q = np.arange(n - 1); f = np.concatenate([np.stack([q, q + 1, q + n + 1], -1), np.stack([q, q + n + 1, q + n], -1), np.stack([q + n, q + n + 1, q + 2 * n + 1], -1), np.stack([q + n, q + 2 * n + 1, q + 2 * n], -1)])
        u = np.stack([np.tile(np.linspace(0, 1, n), 3), np.repeat([0, .5, 1], n)], -1); f = f if s > 0 else f[:, ::-1]; e = A(s, 1, 1)
        P.append(Parca("kirpik", k0 * e, f, yer(u, *YER["kirpik"])[f], {"bas": 1.}, {k: bas.kirpik(bas.ifade(k)) * e for k in sek}, tur=MAT["kirpik"]))
    for ust in (True, False):
        v, f, u = bas.dis_agi(ust); v = v + (A(0, .9250, .0855) if ust else A(0, .9085, .0830)); s = {"sasirma": v + A(0, .0060, -.0130)} if ust else {k: v - A(0, bas.ifade(k)["cene"], .1 * bas.ifade(k)["cene"]) - (A(0, .0070, .0140) if k == "sasirma" else 0) for k in sek}
        P.append(Parca("dis", v, f, yer(u * A(1, .5) + (A(0, .5) if ust else A(0, 0)), *YER["dis"])[f], {"bas": 1.}, s, tur=MAT["dis"], yn=birim(nokta_normali(v, f) + A(0, 1.6, .5))))
    v, f, u = bas.dil_agi(); v = v + A(0, .9040, .0790); P.append(Parca("dil", v, f, yer(u, *YER["dil"])[f], {"bas": 1.}, {k: v - A(0, bas.ifade(k)["cene"] * .9, 0) for k in sek}, tur=MAT["dil"]))
    # kulak
    vv, qq = ag(bas.kulak_sdf, (-.012, -.034, -.024), (.016, .036, .024), .0008); a, b = np.radians(24), np.radians(-9)
    Ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); Rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]]); T = Ry @ Rx
    x0 = np.linspace(.12, .04, 400); s = bas.bas_sdf(np.stack([x0, 0 * x0 + .970, 0 * x0 - .006], -1)); ky = A(x0[np.argmax(s < 0)] + .0035, .970, -.008); hv = vv * 1.02 @ T.T + ky
    o = seyrek(hv, qq, 260); o.data.uv_layers.new(name="uv"); v, f, _ = oku_ag(o); yl = (v - ky) @ T; bpy.data.objects.remove(o); nn = np.cross(yl[f[:, 1]] - yl[f[:, 0]], yl[f[:, 2]] - yl[f[:, 0]]); dis_ = nn[:, 0] >= 0; u = np.stack([(yl[:, 2] + .021) / .042, (yl[:, 1] + .031) / .062], -1)[f]; u[dis_, :, 0] = .02 + .60 * (1 - u[dis_, :, 0]); u[~dis_, :, 0] = .66 + .32 * u[~dis_, :, 0]; u = np.clip(u, 0, 1)
    k = Parca("kulak", v, f, yer(u, *YER["kulak"]), {"bas": 1.}, tur=MAT["kulak"]); YUK["kulak"] = (hv, qq); P += [k, k.ayna()]
    # boyun
    vv, qq = ag(bas.boyun_sdf, (-.10, .70, -.08), (.10, .97, .06), .004); c = vv[qq].mean(1); qq = qq[(c[:, 1] > .752) & (c[:, 1] < .925)]
    o = seyrek(vv, qq, 260); v, f, _ = oku_ag(o); bpy.data.objects.remove(o); w = ss(.80, .905, v[:, 1]); g = 1 - ss(.775, .840, v[:, 1]); th = np.arctan2(v[:, 0], v[:, 2] + .006) / (2 * np.pi) + .5; uu = np.stack([th, tekbicim(v[:, 1:2] @ np.ones((1, 2)))[:, 0]], -1)[f]
    j = uu[..., 0].max(1) - uu[..., 0].min(1) > .5; uu[j, :, 0] = np.where(uu[j, :, 0] < .5, uu[j, :, 0] + 1, uu[j, :, 0]); uu[..., 0] = np.minimum(uu[..., 0], 1); wb = w * (1 - g)
    P.append(Parca("boyun", v, f, yer(uu, *YER["boyun"]), {"bas": wb, "gogus": g, "boyun": 1 - wb - g}, tur=MAT["boyun"]))
    # --- saç ---
    v, f, u, c, w = sac.kur(); P.append(Parca("sac", v, f, yer(u, *YER["sac"]), {"bas": 1 - w, "sac": w}, renk=c, tur=MAT["sac"], yn=birim(.40 * nokta_normali(v, f) + .65 * birim(v - sac.K))))
    # --- kazak ---
    hv, hf, (v0, f0) = giysi.kazak(); YUK["kazak"] = (hv, hf); o = nesne("kz", v0, f0); mm = o.modifiers.new("s", "SMOOTH"); mm.iterations = 3; mm.factor = .5; v, f, _ = oku_ag(o); bpy.data.objects.remove(o); o = seyrek(v, f, 2100)
    c, n = yuzey(o); q = sl(c); t = (q - A(.118, .748, 0)) @ EX; kol = (t > 0) & (giysi.seg_uzak(q, OM, BL) < .075) | (q[:, 0] > .18); on_ = np.where(kol, (c[:, 2] - .004 > 0), n[:, 2] > 0); ac(o, on_ * 1 + kol * 2 + (kol & (c[:, 0] < 0)) * 4)
    p = bitir("kazak", o, None or giysi.govde_agirlik, "kazak"); ag_ = bvh(hv, hf); p.v = np.array([np.array(ag_.find_nearest(tuple(x))[0]) for x in p.v]) * .8 + p.v * .2; giysi.yumusat(p.w, p.f, len(p.v)); P.append(p); kz = p
    # yaka, kol ucu, etek bantları (ribana)
    r0 = .0535
    def yuk(ph, r):
        x, z = r * np.sin(ph), -.009 + r * np.cos(ph) / .95; y = np.linspace(.89, .74, 600); out = []
        for a_, b_ in zip(x, z): s = giysi.govde_sdf(np.stack([0 * y + a_, y, 0 * y + b_], -1)); out.append(y[np.argmax(s < 0)])
        k = np.array(out); return k
    def yaka(ph):
        y = yuk(ph, r0); L = []
        for r, dy in ((.0605, -.0070), (.0585, .0015), (.0550, .0085), (.0505, .0118), (.0475, .0122), (.0450, .0090), (.0440, .0010)): L.append(np.stack([r * np.sin(ph), y + dy, -.009 + r * np.cos(ph) / .95], -1))
        return np.stack(L, 1)
    def bant(ad, kes, nf, tek, ters=False):
        v, f, u = halka(kes, nf, tek, ters); P.append(Parca(ad, v, f, yer(u, *YER["serit"]), giysi.govde_agirlik(v), tur=MAT["serit"], yn=kaynak(v, f)))
    bant("yaka", yaka, 28, 2, False)
    kk = birim(BL - DR); e1 = birim(np.cross(kk, A(0, 0, 1))); e2 = np.cross(kk, e1); bit = BL - kk * .020
    def kolu(ph): return np.stack([bit + kk * s + r * (np.cos(ph)[:, None] * e1 + np.sin(ph)[:, None] * e2) for s, r in ((-.0080, .0400), (-.0010, .0372), (.0070, .0318), (.0170, .0296), (.0270, .0290), (.0300, .0265), (.0270, .0225))], 1)
    bant("kol_ucu", kolu, 16, 1, False); P.append(P[-1].ayna())
    def etek(ph): return np.stack([np.stack([r * np.sin(ph), 0 * ph + y, r * .855 * np.cos(ph)], -1) for y, r in ((.4920, .1110), (.4810, .1170), (.4680, .1140), (.4520, .1090), (.4380, .1075), (.4345, .1050), (.4380, .1000))], 1)
    bant("etek", etek, 28, 4, True)
    # --- pantolon ---
    hv, hf, (v0, f0) = giysi.pantolon(); YUK["pantolon"] = (hv, hf); o = nesne("pn", v0, f0); mm = o.modifiers.new("s", "SMOOTH"); mm.iterations = 2; mm.factor = .5; v, f, _ = oku_ag(o); bpy.data.objects.remove(o); f = f[v[f].mean(1)[:, 1] < .520]; o = seyrek(v, f, 1300)
    c, n = yuzey(o); ac(o, (n[:, 2] > 0) * 1); p = bitir("pantolon", o, giysi.bacak_agirlik, "pantolon"); ag_ = bvh(hv, hf); p.v = np.array([np.array(ag_.find_nearest(tuple(x))[0]) for x in p.v]) * .8 + p.v * .2; p.v[:, [0, 2]] *= (1 - .13 * ss(.468, .500, p.v[:, 1]))[:, None]; giysi.yumusat(p.w, p.f, len(p.v), 3); P.append(p)
    # --- eller, bot, çorap ---
    hv, hq = ag(giysi.el_sdf, (.27, .45, -.03), (.42, .62, .07), .0009); c = hv[hq].mean(1); hq = hq[((c - BL) @ EX) > -.016]; YUK["el"] = (hv, hq); o = seyrek(hv, hq, 640); c, n = yuzey(o); ac(o, (n @ EN > -.1) * 1)
    p = bitir("el", o, lambda v: (lambda t: {"el_L": t, "onkol_L": 1 - t})(ss(-.014, .012, (v - BL) @ EX)), "el"); P += [p, p.ayna()]
    hv, hq = ag(giysi.bot_sdf, (.02, -.01, -.08), (.135, .14, .13), .0010); YUK["bot"] = (hv, hq); o = seyrek(hv, hq, 880); c, n = yuzey(o); ac(o, np.where((c[:, 1] < .010) & (n[:, 1] < -.6), 0, np.where(n[:, 0] > 0, 1, 2)))
    p = bitir("bot", o, lambda v: (lambda t: {"ayak_L": 1 - t, "baldir_L": t})(ss(.055, .105, v[:, 1])), "bot"); P += [p, p.ayna()]
    def corap(ph): return np.stack([np.stack([.0765 + r * np.sin(ph), 0 * ph + y, -.011 + r * np.cos(ph)], -1) for y, r in ((.100, .0290), (.112, .0312), (.121, .0318), (.131, .0300), (.144, .0265))], 1)
    v, f, u = halka(corap, 14, 1, True); p = Parca("corap", v, f, yer(u, *YER["corap"]), {"baldir_L": 1.}, tur=MAT["corap"], yn=kaynak(v, f)); P += [p, p.ayna()]
    def paca(ph): return np.stack([np.stack([.0752 + r * np.sin(ph), 0 * ph + y, -.0085 + r * np.cos(ph)], -1) for y, r in ((.1440, .0405), (.1420, .0452), (.1300, .0462), (.1190, .0452), (.1165, .0425), (.1190, .0385))], 1)
    v, f, u = halka(paca, 16, 1, True); p = Parca("paca", v, f, yer(u, *YER["paca"]), {"baldir_L": 1.}, tur=MAT["paca"], yn=kaynak(v, f)); P += [p, p.ayna()]
    # --- çanta ---
    hv, hq = ag(giysi.canta_sdf, (-.11, .59, -.23), (.11, .84, -.07), .0012); YUK["canta"] = (hv, hq); o = seyrek(hv, hq, 1050); zeki(o); P.append(bitir("canta", o, {"canta": 1.}, "canta"))
    # kayışlar: kazağın üstüne yatırılır
    yol = A((.046, .772, -.092), (.064, .806, -.062), (.076, .812, -.030), (.081, .804, .018), (.080, .772, .058), (.076, .725, .086), (.078, .670, .092), (.094, .630, .070), (.108, .610, .020), (.104, .612, -.040), (.076, .626, -.090)); t = np.linspace(0, len(yol) - 1, 30); i = np.clip(t.astype(int), 0, len(yol) - 2); fr = (t - i)[:, None]
    P0 = lambda k: yol[np.clip(i + k, 0, len(yol) - 1)]; c = .5 * (2 * P0(0) + (P0(1) - P0(-1)) * fr + (2 * P0(-1) - 5 * P0(0) + 4 * P0(1) - P0(2)) * fr ** 2 + (3 * P0(0) - P0(-1) - 3 * P0(1) + P0(2)) * fr ** 3)
    ag_ = bvh(kz.v, kz.f); N = np.empty_like(c); S = np.empty_like(c)
    for a_ in range(len(c)): y, n, _, _ = ag_.find_nearest(tuple(c[a_])); S[a_] = y; N[a_] = grad(giysi.govde_sdf, np.array([y]))[0]
    bagli = ss(0, .10, np.linspace(0, 1, 30)) * ss(1, .93, np.linspace(0, 1, 30)); c = c * (1 - bagli[:, None]) + (S + N * .0068) * bagli[:, None]
    for _ in range(2): c[1:-1] = .5 * c[1:-1] + .25 * (c[2:] + c[:-2])
    d = birim(np.gradient(c, axis=0)); yan = birim(np.cross(d, N)); N = np.cross(yan, d); kes = [(-.0125, -.0010), (-.0118, .0034), (0, .0050), (.0118, .0034), (.0125, -.0010)]; v = np.stack([c + yan * a_ + N * b_ for a_, b_ in kes], 1).reshape(-1, 3); m = 5; f, u = [], []
    for a_ in range(29):
        for b_ in range(4): p0, p1, p2, p3 = a_ * m + b_, (a_ + 1) * m + b_, (a_ + 1) * m + b_ + 1, a_ * m + b_ + 1; f += [[p0, p1, p2], [p0, p2, p3]]
    uv = np.stack([np.repeat(np.linspace(0, 1, 30), m), np.tile([0, .1, .5, .9, 1], 30)], -1); f = np.array(f)
    if (nokta_normali(v, f)[2::5] * N).sum(-1).mean() < 0: f = f[:, ::-1]
    W = giysi.govde_agirlik(c); W["gogus"] = W["gogus"] + .7 * W["bel"]; W["bel"] = .3 * W["bel"]; W = {k: np.repeat(x, m) for k, x in W.items()}; ca = np.repeat(np.maximum(ss(.12, .0, np.linspace(0, 1, 30)), ss(.82, .98, np.linspace(0, 1, 30))), m); W = {k: x * (1 - ca) for k, x in W.items()}; W["canta"] = ca
    p = Parca("kayis", v, f, yer(uv, *YER["kayis"])[f], W, tur=MAT["kayis"]); P += [p, p.ayna()]
    for p in P:   # dışa bakma denetimi
        if p.yn is not None and (p.yn * nokta_normali(p.v, p.f)).sum() < 0: print("ters?", p.ad)
    print({p.ad: len(p.f) for p in P}, "toplam", sum(len(p.f) for p in P)); return P, YUK
