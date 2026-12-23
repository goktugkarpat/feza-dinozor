"""Heykel → oyun modeli. blender -b --factory-startup -P uret.py -- voxel ucgen(yarım) doku [bakış,listesi]"""
import sys, os, time, math, numpy as np
B = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [B, os.path.join(B, "..", "blender")]
import bpy, bmesh, heykel, agirlik, parca, doku, ortak, bak
from sdf import *
from agirlik import K, KEM
ar = sys.argv[sys.argv.index("--") + 1:]; H = float(ar[0]); UC = int(ar[1]); TX = int(ar[2]); BK = [a for a in (ar[3] if len(ar) > 3 else "").split(",") if a]
CIK = r"C:\Users\gktgk\dino-atolye\modeller\trex_beden"; t0 = time.time()
def sure(a): print(f"[{time.time()-t0:5.1f}] {a}", flush=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene
def three(co): return np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1)
def oku_ag(o):
    m = o.data; v = np.empty(len(m.vertices) * 3, F); m.vertices.foreach_get("co", v); m.calc_loop_triangles(); f = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get("vertices", f); return three(v.reshape(-1, 3)), f.reshape(-1, 3)
def vnorm(V, T):
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for i in range(3):
        for a in range(3): N[:, a] += np.bincount(T[:, i], n[:, a], len(V))
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
from concurrent.futures import ThreadPoolExecutor
def kos(fn, n, parca_=60000):
    """fn(dilim) → dizi (ya da dizi demeti); parçaları iş parçacıklarında hesapla"""
    d = [slice(i, min(i + parca_, n)) for i in range(0, n, parca_)]
    with ThreadPoolExecutor(12) as h: q = list(h.map(fn, d))
    return tuple(np.concatenate(x) for x in zip(*q)) if isinstance(q[0], tuple) else np.concatenate(q)
# ---- 1. yüksek ayrıntı
g = heykel.kur(H); V, Q = heykel.ag(g); T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
if hasattr(heykel, "ayrinti"): V = heykel.ayrinti(V, vnorm(V, T))
hi = heykel.blender_ag("yuksek", V, Q); sure(f"yuksek {len(V)}")
# ---- 2. sade ağ (yarım)
lo = hi.copy(); lo.data = hi.data.copy(); lo.name = "sade"; sc.collection.objects.link(lo); bm = bmesh.new(); bm.from_mesh(lo.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True, dist=1e-5); bm.to_mesh(lo.data); bm.free()
v3, f3 = oku_ag(lo); vg = lo.vertex_groups.new(name="yog"); b = doku.bolge(v3); ic = doku.ic_agiz(v3)
yog = .46 + .24 * b["kafa"] + .16 * b["ayak"] + .42 * doku.yakin(v3, heykel.GOZ + np.array([.06, .02, .02]), (.16, .16, .19)) + .4 * doku.yakin(v3, (.55, 2.6, 2.6), (.2, .3, .3)); dudak = np.exp(-((v3[:, 1] - heykel.agiz_y(v3[:, 2])) / .07) ** 2) * (v3[:, 2] > 3.8) * (v3[:, 1] > 4.2); yog = np.clip(np.maximum(yog, dudak * .88), 0, 1) * (1 - ic) + .30 * ic; yog = np.where(np.linalg.norm(v3 - heykel.GOZ, axis=1) < heykel.GOZ_R + .008, .04, yog); yog = np.round(np.maximum(yog, .01), 2)
for q in np.unique(yog): vg.add(np.nonzero(yog == q)[0].tolist(), float(q), "REPLACE")
bpy.context.view_layer.objects.active = lo; md = lo.modifiers.new("d", "DECIMATE"); md.ratio = UC / len(f3); md.vertex_group = "yog"; md.invert_vertex_group = True; md.vertex_group_factor = 1.0; md.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d")
bm = bmesh.new(); bm.from_mesh(lo.data)
for e in bm.edges:
    if e.is_boundary:
        for q in e.verts: q.co.x = 0
bmesh.ops.dissolve_degenerate(bm, dist=1e-4, edges=bm.edges[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:])
gor = set(); sil = []                                  # kopuk minik parçaları at
for q in bm.verts:
    if q in gor: continue
    yg = [q]; gor.add(q); par = []
    while yg:
        a = yg.pop(); par.append(a)
        for e in a.link_edges:
            c_ = e.other_vert(a)
            if c_ not in gor: gor.add(c_); yg.append(c_)
    if len(par) < 200: sil += par
bmesh.ops.delete(bm, geom=sil, context="VERTS"); bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(abs(q.co.x) < 1e-6 for q in f.verts)], context="FACES")
for q in bm.verts:                                     # dudakları kapat: yarık 1 cm yerine 3 mm
    Yq, Zq = q.co.z, -q.co.y
    if Zq > heykel.AGIZ_KOSE + .01 and Zq < 5.3 and q.co.x > 0:
        ay_ = float(heykel.agiz_y(np.array([Zq]))[0]); dq = Yq - ay_; g0 = max(heykel.YARIK, H)
        if abs(dq) < .055 and q.co.x > float(heykel.bos_w(np.array([Zq]))[0]) - .012: s_ = 1 if dq > 0 else -1; q.co.z = ay_ + s_ * (abs(dq) - (g0 - .0015) * max(0, 1 - max(0, abs(dq) - g0) / .040))
def altta(q): return q.co.z < float(heykel.agiz_y(np.array([-q.co.y]))[0])
kop = [f for f in bm.faces if all(-q.co.y > heykel.AGIZ_KOSE + .03 and q.co.z > 4.2 for q in f.verts) and len({altta(q) for q in f.verts}) == 2]     # yarığı köprüleyen yüzler
soket = [f for f in bm.faces if all((q.co - bak.v(heykel.GOZ)).length < heykel.GOZ_R + .0095 and (q.co - bak.v(heykel.GOZ)).normalized().dot(bak.v(heykel.BAKIS)) < .42 for q in f.verts)]                                       # göz küresinin arkası görünmez
bmesh.ops.delete(bm, geom=list(set(kop + soket)), context="FACES"); acik = [e for e in bm.edges if e.is_boundary and max(abs(q.co.x) for q in e.verts) > 1e-6]; print("kopru", len(kop), "soket", len(soket), "acik kenar", len(acik), [tuple(round(c, 2) for c in e.verts[0].co) for e in acik if (e.verts[0].co - bak.v(heykel.GOZ)).length > .15][:12])
bm.to_mesh(lo.data); bm.free(); lo.data.validate(); Vd, Td = oku_ag(lo); sure(f"sade yarim {len(Td)} ucgen")
# ---- 3. ağırlık
E = np.unique(np.sort(np.concatenate([Td[:, [0, 1]], Td[:, [1, 2]], Td[:, [2, 0]]]), 1), axis=0); cen = (Vd[:, 1] < heykel.agiz_y(Vd[:, 2])) & (Vd[:, 2] > 3.6); Wd = agirlik.hesap(Vd.astype(float), E, cen)
# ---- 4. UV adaları
C = Vd[Td].mean(1); FN = np.cross(Vd[Td[:, 1]] - Vd[Td[:, 0]], Vd[Td[:, 2]] - Vd[Td[:, 0]]); FN /= np.maximum(np.linalg.norm(FN, axis=1, keepdims=True), 1e-12); x, y, z = C.T; wf = Wd[Td].mean(1)
bacak = wf[:, [K["uyluk_L"], K["baldir_L"], K["tarak_L"], K["ayak_L"], K["parmak_L"]]].sum(1) > .5; kol = wf[:, [K["kol_L"], K["onkol_L"], K["el_L"]]].sum(1) > .5; kafa = z > 3.42 - .5 * (y - 4.7); icf = doku.ic_agiz(C) > .5; altc = (y < heykel.agiz_y(z)) & kafa
rgz = np.linalg.norm(C - heykel.GOZ, axis=1); L = np.where(z < -1.3, 5, np.where(z > 2.35 - .25 * (y - 3.6), np.where(FN @ np.array([0, -.55, .83]) > .50, 16, 14), 4)); L = np.where(kafa, np.where(altc, 1, np.where((y > pchip([3.3, 3.9, 4.1, 4.3, 4.6, 4.9, 5.1, 5.27], [5.02, 5.125, 5.150, 5.150, 5.075, 5.03, 4.985, 4.9], z)) & (FN[:, 1] > -.55), 13, 0)), L); L = np.where(icf & kafa, np.where(altc, 3, 2), L); L = np.where((L == 13) & (z > 4.40), 12, L); L = np.where(kafa & (rgz < .215) & np.isin(L, (0, 12, 13)), 15, L)
L = np.where(kol, np.where(x > .545, 10, 11), L); eks = np.where(y > 2.1, .56 + (3.3 - y) * .06, .68); L = np.where(bacak, np.where(x > eks, 6, 7), L); L = np.where(bacak & (y < .62), 8, L); L = np.where(bacak & (y < .20) & (FN[:, 1] < -.35), 9, L)
ek = {}
for i, t in enumerate(Td):
    for a, c_ in ((0, 1), (1, 2), (2, 0)): ek.setdefault((min(t[a], t[c_]), max(t[a], t[c_])), []).append(i)
kom = np.array([q for q in ek.values() if len(q) == 2])
for _ in range(12):   # çoğunluk: tırtıklı sınır düzelsin
    S = np.zeros((len(Td), 17)); np.add.at(S, (kom[:, 0], L[kom[:, 1]]), 1); np.add.at(S, (kom[:, 1], L[kom[:, 0]]), 1); S[np.arange(len(Td)), L] += .9; L = S.argmax(1)
def adalar():
    p = np.arange(len(Td)); a, b_ = kom[L[kom[:, 0]] == L[kom[:, 1]]].T
    while True:
        q = p.copy(); np.minimum.at(q, a, p[b_]); np.minimum.at(q, b_, p[a]); q = q[q]
        if (q == p).all(): return p
        p = q
for _ in range(12):
    p = adalar(); u, inv, say = np.unique(p, return_inverse=True, return_counts=True)
    if not (say < 60).any(): break
    for i in np.nonzero(say < 60)[0]:
        me = inv == i; sin = kom[me[kom[:, 0]] != me[kom[:, 1]]]
        if len(sin): kk = L[np.where(me[sin[:, 0]], sin[:, 1], sin[:, 0])]; L[me] = np.bincount(kk).argmax()
sure("adalar " + str({int(a): int((L == a).sum()) for a in np.unique(L)}))
ODA = {16: 1.1, 25: 2.0, 15: 2.7, 24: 1.0, 13: 1.9, 14: 1.15, 0: 2.1, 1: 1.45, 2: .55, 3: .55, 4: 1.0, 5: .92, 6: 1.05, 7: .72, 8: 1.35, 9: .6, 10: 1.3, 11: 1.0, 12: 2.0, 20: 2.0, 21: 1.0, 22: 1.6, 23: 2.0}
bm = bmesh.new(); bm.from_mesh(lo.data); bm.edges.ensure_lookup_table(); bm.faces.ensure_lookup_table()
for e in bm.edges: e.seam = bool(len(e.link_faces) == 2 and L[e.link_faces[0].index] != L[e.link_faces[1].index])
uv = bm.loops.layers.uv.new("UVMap"); bm.to_mesh(lo.data); bm.free(); bpy.ops.object.select_all(action="DESELECT"); lo.select_set(True); bpy.context.view_layer.objects.active = lo
def ac(yontem, **k):
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.unwrap(method=yontem, margin=.002, **k); bpy.ops.object.mode_set(mode="OBJECT")
    q = np.empty(len(lo.data.loops) * 2, F); lo.data.uv_layers[0].data.foreach_get("uv", q); return q.reshape(-1, 3, 2).astype(float)
def uvalan(U): e1 = U[:, 1] - U[:, 0]; e2 = U[:, 2] - U[:, 0]; return (e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
U = ac("MINIMUM_STRETCH", fill_holes=True, iterations=40); U2 = ac("ANGLE_BASED", fill_holes=True); pa = adalar(); a3 = np.linalg.norm(np.cross(Vd[Td[:, 1]] - Vd[Td[:, 0]], Vd[Td[:, 2]] - Vd[Td[:, 0]]), axis=1)
def bozuk(U, me):
    u = U[me]
    if not np.isfinite(u).all(): return 9
    q = uvalan(u); r = np.abs(q) / np.maximum(a3[me], 1e-9); r = r / max(np.median(r), 1e-12); return ((q < 0).mean() if q.sum() > 0 else (q > 0).mean()) * 8 + np.average(np.abs(np.log(np.clip(r, 1e-3, 1e3))), weights=a3[me])
for i in np.unique(pa):
    me = pa == i; k1, k2 = bozuk(U, me), bozuk(U2, me)
    if k2 < k1 * .85: U[me] = U2[me]
    if min(k1, k2) > .45 or me.sum() < 60:
        e_ = np.linalg.svd(Vd[Td[me]].reshape(-1, 3) - Vd[Td[me]].reshape(-1, 3).mean(0), full_matrices=False)[2]; print("  ada", L[me][0], me.sum(), "bozuk", round(k1, 2), round(k2, 2))
        if min(k1, k2) > 2 or me.sum() < 60: U[me] = Vd[Td[me]] @ e_[:2].T
lt = np.empty(len(lo.data.loops), np.int32); lo.data.loops.foreach_get("vertex_index", lt); Td = lt.reshape(-1, 3); sure("uv acildi")
for i in np.unique(pa):                               # katlanan / ezilen yüzleri raporla
    me = pa == i; q = uvalan(U[me]); q = q * (1 if q.sum() > 0 else -1); rr_ = q / np.maximum(a3[me], 1e-9); rr_ /= max(np.median(rr_), 1e-12); kt = rr_ < .12; c_ = Vd[Td[me]].mean(1)[kt]
    if kt.sum(): print("  uv", L[me][0], "yuz", me.sum(), "katli", int((q < 0).sum()), "ezik", int(kt.sum()), "yer", np.round(np.median(c_, 0), 2), np.round(c_[:4], 2).tolist())

# ---- 5. parçaları ekle
VV, TT, UU, WW, LL, TUR = [Vd], [Td], [U], [Wd], [L], [np.zeros(len(Td), int)]; AID = [adalar()]; n0 = len(Vd); ortakuv = {}; aid = len(Td) + 10
ps = parca.disler() + parca.pence_hepsi() + parca.dil() + parca.kapak() + parca.perde() + parca.goz_kenari(); TN = {"kenar": 6, "perde": 5, "dis": 1, "pence": 2, "dil": 3, "kapak": 4}; TL = {"kenar": 25, "perde": 24, "dis": 20, "pence": 21, "dil": 22, "kapak": 23}
for V1, F1, kem, tur in ps:
    tr = []; [tr.extend([(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]) for f in F1]; tr = np.array(tr); anahtar = (tur, len(V1)); paylas = tur in ("dis", "pence")
    if not paylas or anahtar not in ortakuv:
        if paylas:                                   # boru: açı × uzunluk
            nk = 6 if (len(V1) - 1) % 8 else 8; sir = np.minimum(np.arange(len(V1)) // nk, (len(V1) - 1) // nk); hal = np.arange(len(V1)) % nk; uz = np.linalg.norm(V1[-1] - V1[0]); cap = np.linalg.norm(V1[0] - V1[nk // 2]) * 3
            q = np.stack([hal[tr] / nk, sir[tr] / max(1, (len(V1) - 1) // nk)], 2).astype(float); mx = q[..., 0].max(1, keepdims=True); q[..., 0] = np.where((mx - q[..., 0] > .5), q[..., 0] + 1, q[..., 0]); uca = tr == len(V1) - 1; oth = np.where(uca, 0, q[..., 0]).sum(1) / 2; q[..., 0] = np.where(uca, oth[:, None], q[..., 0]); q[..., 0] *= cap; q[..., 1] *= uz
        elif tur == "dil": q = np.stack([.15 * (1 - (np.arange(len(V1)) % 9) / 8.0), V1[:, 2]], 1)[tr]
        elif tur == "kenar":
            ii, jj = np.divmod(np.arange(len(V1)), 6); q = np.stack([ii * .021, jj * .0125], 1)[tr]
            for ek_, per in ((0, .63), (1, .075)): mx = q[..., ek_].max(1, keepdims=True); q[..., ek_] = np.where(mx - q[..., ek_] > per / 2, q[..., ek_] + per, q[..., ek_])
        elif tur == "perde": jj, ii = np.divmod(np.arange(len(V1)) % 81, 9); q = np.stack([ii * .035, jj * .035], 1)[tr]; q[len(tr) // 2:, :, 0] += .32
        else: jj, ii = np.divmod(np.arange(len(V1)), 15); q = np.stack([ii * .0195, jj * .020], 1)[tr]
        ortakuv[anahtar] = (q, aid); aid += 1
    q, a_ = ortakuv[anahtar]; w = np.zeros((len(V1), len(KEM)))
    if isinstance(kem, tuple): w[:, K[kem[0]]] = 1 - kem[2]; w[:, K[kem[1]]] = kem[2]
    else: w[:, K[kem]] = 1
    VV.append(V1); TT.append(tr + n0); n0 += len(V1); UU.append(q.copy()); WW.append(w); LL.append(np.full(len(tr), TL[tur])); TUR.append(np.full(len(tr), TN[tur])); AID.append(np.full(len(tr), a_))
Va, Ta, Ua, Wa, La, Tu, Ai = [np.concatenate(q) for q in (VV, TT, UU, WW, LL, TUR, AID)]; Va = Va.astype(float)
# ada ölçekleri
al3 = np.linalg.norm(np.cross(Va[Ta[:, 1]] - Va[Ta[:, 0]], Va[Ta[:, 2]] - Va[Ta[:, 0]]), axis=1); e1 = Ua[:, 1] - Ua[:, 0]; e2 = Ua[:, 2] - Ua[:, 0]; al2 = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]); u, inv = np.unique(Ai, return_inverse=True)
for i in range(len(u)):
    if not np.isfinite(Ua[inv == i]).all(): print('NAN ada', La[inv == i][0], (inv == i).sum())
print('uv once', np.nanmin(Ua), np.nanmax(Ua))
sc_ = np.sqrt(np.bincount(inv, al3) / np.maximum(np.bincount(inv, al2), 1e-12)) * np.array([ODA[int(La[np.nonzero(inv == i)[0][0]])] for i in range(len(u))]); Ua = Ua * sc_[inv][:, None, None] * .1
# paketle: aynı uv'yi paylaşan parçaların yalnız ilki
ilk = np.zeros(len(Ta), bool); gor = set(); bas = 0
for q, tt in zip(AID, TT):
    if len(q) == len(Td) or q[0] not in gor: ilk[bas:bas + len(tt)] = True; gor.add(q[0])
    bas += len(tt)
def ag_yap(ad, V, T, U):
    m = bpy.data.meshes.new(ad); m.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).tolist(), [], T.tolist()); l = m.uv_layers.new(name="UVMap"); l.data.foreach_set("uv", U.astype(F).ravel()); o = bpy.data.objects.new(ad, m); sc.collection.objects.link(o); return o
pk = ag_yap("paket", Va, Ta[ilk], Ua[ilk]); assert len(pk.data.polygons) == ilk.sum(); bpy.ops.object.select_all(action="DESELECT"); pk.select_set(True); bpy.context.view_layer.objects.active = pk
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method="FRACTION", margin=.0035, shape_method="CONCAVE"); bpy.ops.object.mode_set(mode="OBJECT")
q = np.empty(ilk.sum() * 6, F); pk.data.uv_layers[0].data.foreach_get("uv", q); Ua[ilk] = q.reshape(-1, 3, 2); yer = {}
bas = 0
for qa, tt in zip(AID, TT):
    s = slice(bas, bas + len(tt)); bas += len(tt)
    if len(qa) != len(Td):
        if ilk[s][0]: yer[qa[0]] = Ua[s].copy()
        else: Ua[s] = yer[qa[0]]
bpy.data.objects.remove(pk); sure(f"paketlendi {np.nanmin(Ua):.3f} {np.nanmax(Ua):.3f} nan {np.isnan(Ua).sum()}")
# ---- 6. doku uzayına çiz
Na = vnorm(Va, Ta); Na[(np.abs(Va[:, 0]) < 1e-5), 0] = 0; Na /= np.maximum(np.linalg.norm(Na, axis=1, keepdims=True), 1e-9); YF = np.full((TX, TX), -1, np.int32); BR = np.zeros((TX, TX, 3), F); CAK = {}
for i in np.nonzero(ilk)[0]:
    p = Ua[i] * TX - .5; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int) + 2, TX); X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); a, b_, c_ = p; d = (b_[0] - a[0]) * (c_[1] - a[1]) - (c_[0] - a[0]) * (b_[1] - a[1])
    if abs(d) < 1e-9: continue
    w1 = ((X - a[0]) * (c_[1] - a[1]) - (c_[0] - a[0]) * (Y - a[1])) / d; w2 = ((b_[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b_[1] - a[1])) / d; w0 = 1 - w1 - w2; ii = (w0 >= -.02) & (w1 >= -.02) & (w2 >= -.02) & ((YF[y0:y1, x0:x1] < 0) | ((w0 >= 0) & (w1 >= 0) & (w2 >= 0)))
    es_ = YF[y0:y1, x0:x1]; kk = (w0 > .02) & (w1 > .02) & (w2 > .02) & (es_ >= 0); kk[kk] = (BR[y0:y1, x0:x1][kk] > .02).all(1)
    if kk.any(): CAK[int(La[i])] = CAK.get(int(La[i]), 0) + int(kk.sum())
    YF[y0:y1, x0:x1][ii] = i; BR[y0:y1, x0:x1][ii] = np.stack([w0, w1, w2], -1)[ii]
print('cakisan texel', CAK)
if '--uv' in sys.argv: sys.exit()
dolu = YF >= 0; fi = YF[dolu]; br = BR[dolu][:, :, None]; P = (Va[Ta[fi]] * br).sum(1).astype(F); NL = (Na[Ta[fi]] * br).sum(1); NL /= np.linalg.norm(NL, axis=1, keepdims=True); tu = Tu[fi]; sure(f"doku dolu %{100*dolu.mean():.0f}, mm/texel ~{1000*np.sqrt(al3.sum()/2/dolu.sum()):.1f}")
# ---- 7. yüksekten pişir (Cycles): nesne-uzayı normal + AO
sc.render.engine = "CYCLES"; sc.cycles.use_denoising = False
try:
    pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.get_devices(); [setattr(d, "use", True) for d in pr.devices]; sc.cycles.device = "GPU"
except Exception as e: print("gpu yok", e)
hd = ag_yap("hedef", Va, Ta[ilk], Ua[ilk]); hd.data.shade_smooth(); mt = bpy.data.materials.new("p"); mt.use_nodes = True; im = bpy.data.images.new("pis", TX, TX, float_buffer=True, alpha=True); im.colorspace_settings.name = "Non-Color"; nd = mt.node_tree.nodes.new("ShaderNodeTexImage"); nd.image = im; mt.node_tree.nodes.active = nd; hd.data.materials.append(mt)
gzv, gzf, gzu = parca.goz()
bpy.ops.object.select_all(action="DESELECT"); lo.hide_render = True; hi.select_set(True); hd.select_set(True); bpy.context.view_layer.objects.active = hd
def pisir(tip, n, **k): sc.cycles.samples = n; bpy.ops.object.bake(type=tip, use_selected_to_active=True, cage_extrusion=.012, max_ray_distance=.03, margin=0, use_clear=True, **k); q = np.empty(TX * TX * 4, F); im.pixels.foreach_get(q); return q.reshape(TX, TX, 4)[dolu]
n = pisir("NORMAL", 1, normal_space="OBJECT")[:, :3] * 2 - 1; NH = three(n); gec = (np.linalg.norm(n, axis=1) > .5) & ((NH * NL).sum(1) > np.where((P[:, 0] > .3) & (P[:, 1] < 3.5) & (P[:, 1] > 2.3) & (P[:, 2] > 1.9) & (P[:, 2] < 3.1), .70, .15)) & (tu == 0); NH = np.where(gec[:, None], NH, NL); NH /= np.linalg.norm(NH, axis=1, keepdims=True)
sc.world = sc.world or bpy.data.worlds.new("w"); sc.world.light_settings.distance = .9; AO = pisir("AO", 48)[:, 0]; AO = np.where(gec & (AO > .10), np.maximum(AO, .28), .8); hd.hide_render = True; sure(f"pisti gecerli %{100*gec.mean():.0f} ao {AO.mean():.2f}")
# ---- 8. deri
bl = doku.bolge(P); lb = La[fi]; bl["ic"] = doku.ic_agiz(P) * (tu == 0) * ((lb == 2) | (lb == 3) | (np.abs(P[:, 1] - heykel.agiz_y(P[:, 2])) < .04)); e1 = np.cross(NH, np.where(np.abs(NH[:, 1:2]) < .8, [[0, 1, 0]], [[1, 0, 0]])); e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 = np.cross(NH, e1); ep = .0016; yk = lambda Q: kos(lambda d: doku.yukseklik(Q[d].astype(F), {k: v[d] for k, v in bl.items()}), len(Q)); h0 = yk(P)
gr = (((yk(P + ep * e1) - h0) / ep)[:, None] * e1 + ((yk(P + ep * e2) - h0) / ep)[:, None] * e2); der2 = (tu == 0) | (tu == 4) | (tu == 6); ND = np.where(der2[:, None], NH - np.clip(gr, -1.3, 1.3), NH); ND /= np.linalg.norm(ND, axis=1, keepdims=True)
AO = np.where(bl['ic'] > .5, np.maximum(AO, .58), AO); hk = np.clip(h0 / .009, 0, 1); rk, pz = kos(lambda d: doku.renk(P[d], NH[d], {k: v[d] for k, v in bl.items()}, AO[d], hk[d]), len(P))
kp = tu == 4; az_, el_, tk = parca.kapak_yuk(P[kp]); kc = doku.R_YAN * .62 + (doku.R_KIREMIT * .70 - doku.R_YAN * .62) * (.50 * yumusak(.60, .15, tk))[:, None]; cev = np.maximum(yumusak(34, 58, np.abs(az_)), yumusak(.45, .12, tk)); kc = kc + (doku.R_BANT * .95 - kc) * (.72 * cev)[:, None]; kc = kc * (1 - .16 * np.exp(-((np.sin(tk * 26 + .8 * gurultu(P[kp], 30, 5)) - 1) / .25) ** 2))[:, None]; kc = kc + (doku.R_BANT * .45 - kc) * yumusak(.90, .955, tk)[:, None]; rk[kp] = kc * (.82 + .18 * hk[kp])[:, None]; pz[kp] = .6
n3 = fbm(P, 30, 3, 40); ay = heykel.agiz_y(P[:, 2]); q = tu == 1; kok = yumusak(.06, .10, np.abs(P[q, 1] - ay[q])); rk[q] = doku.R_DIS * (1 - .35 * kok + .06 * n3[q])[:, None]; pz[q] = .42; AO[q] = 1 - .5 * kok
q = tu == 2; rk[q] = doku.R_PENCE * (1 + .25 * n3[q] + .35 * yumusak(.5, 1.1, P[q, 2] + P[q, 0] * .5))[:, None]; pz[q] = .45; AO[q] = 1; q = tu == 3; rk[q] = doku.R_DIL * (.92 + .12 * n3[q])[:, None]; pz[q] = .38; AO[q] = .8
q = tu == 6; rk[q] = (doku.R_BANT * .80 + (doku.R_YAN * .5 - doku.R_BANT * .8) * .35) * (.80 + .20 * hk[q] + .15 * n3[q])[:, None]; pz[q] = .70; AO[q] = .85
q = tu == 5; rk[q] = (doku.R_AGIZ * .62 + (doku.R_SIRT - doku.R_AGIZ * .62) * .30) * (.85 + .15 * n3[q])[:, None]; pz[q] = .45; AO[q] = .75
# teğet uzayı (three'nin türev tabanıyla aynı: T=∇u, B=∇v)
A, Bb, Cc = [Va[Ta[:, i]] for i in range(3)]; e1, e2 = Bb - A, Cc - A; u1, u2 = Ua[:, 1] - Ua[:, 0], Ua[:, 2] - Ua[:, 0]; n = np.cross(e1, e2); nn = (n * n).sum(1, keepdims=True) + 1e-18; g1 = np.cross(e2, n) / nn; g2 = np.cross(n, e1) / nn; TG = (g1 * u1[:, :1] + g2 * u2[:, :1])[fi]; BG = (g1 * u1[:, 1:] + g2 * u2[:, 1:])[fi]
TG -= NL * (TG * NL).sum(1, keepdims=True); BG -= NL * (BG * NL).sum(1, keepdims=True); ol = np.maximum(np.linalg.norm(TG, axis=1), np.linalg.norm(BG, axis=1))[:, None] + 1e-12; M = np.stack([TG / ol, BG / ol, NL], 2) + np.eye(3)[None] * 1e-6; nt = np.linalg.solve(M, ND[:, :, None])[:, :, 0]; nt[:, 2] = np.maximum(nt[:, 2], .12); nt /= np.linalg.norm(nt, axis=1, keepdims=True); sure("deri hesaplandi")
def genislet(img, m, n=10):
    img = img.copy(); m = m.copy()
    for _ in range(n):
        S = np.zeros_like(img); c_ = np.zeros(m.shape, F)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): r = np.roll(m, (dy, dx), (0, 1)); S += np.roll(img, (dy, dx), (0, 1)) * r[..., None]; c_ += r
        y = (~m) & (c_ > 0); img[y] = S[y] / c_[y][:, None]; m |= y
    img[~m] = img[m].mean(0); return img
def resim(ad, d, renk, bol=1):
    I = np.zeros((TX, TX, 3), F); I[dolu] = d; I = genislet(I, dolu); n = TX // bol; I = I.reshape(n, bol, n, bol, 3).mean((1, 3)); q = bpy.data.images.new(ad + "_", n, n, alpha=False); q.colorspace_settings.name = "sRGB" if renk else "Non-Color"; q.pixels.foreach_set(np.concatenate([np.clip(I, 0, 1), np.ones((n, n, 1), F)], 2).ravel()); q.filepath_raw = os.path.join(CIK, ad + ".png"); q.file_format = "PNG"; q.save(); q = bpy.data.images.load(q.filepath_raw, check_existing=False); q.name = ad; q.colorspace_settings.name = "sRGB" if renk else "Non-Color"; q.pack(); return q
i_r = resim("trex_renk", rk, True); i_n = resim("trex_normal", nt * .5 + .5, False); i_o = resim("trex_orm", np.stack([AO, pz, np.zeros_like(pz)], 1), False); sure("dokular")
# ---- 9. göz dokusu
n = 512; Y, X = np.mgrid[0:n, 0:n]; X = (X + .5) / n * 2 - 1; Y = (Y + .5) / n * 2 - 1; r = np.hypot(X, Y) / .98 * 110; f = np.arctan2(Y, X); q = np.stack([np.cos(f) * 3, np.sin(f) * 3, r * .05], -1).reshape(-1, 3); lif = (.6 * gurultu(q, 5, 1) + .4 * gurultu(q, 11, 2)).reshape(n, n); rI, rP = 37., 17.
a = lambda h: np.array(doku.srgb(h)); amb = a("#E08A1E") + (a("#F4B84A") - a("#E08A1E")) * yumusak(.7, .25, np.abs((r - rP) / (rI - rP) - .30))[..., None]; amb = amb * (.88 + .30 * lif)[..., None]; amb = amb + (a("#7A3A10") - amb) * yumusak(rI - 8, rI, r)[..., None]; amb = amb * (.62 + .38 * yumusak(1.0, -.8, Y / np.maximum(r / 110, .15) * .7))[..., None]
gc = a("#2A1A10") + (a("#6A4A30") - a("#2A1A10")) * yumusak(rI, 75, r)[..., None]; c_ = amb + (gc - amb) * yumusak(rI - 1.5, rI + 1.5, r)[..., None]; c_ = c_ * yumusak(rP - 1.2, rP + 1.2, r)[..., None] + a("#080504") * yumusak(rP + 1.2, rP - 1.2, r)[..., None]
q = bpy.data.images.new("trex_goz_", n, n, alpha=False); q.pixels.foreach_set(np.concatenate([np.clip(c_, 0, 1), np.ones((n, n, 1))], 2).astype(F).ravel()); q.filepath_raw = os.path.join(CIK, "trex_goz.png"); q.file_format = "PNG"; q.save(); i_g = bpy.data.images.load(q.filepath_raw); i_g.name = "trex_goz"; i_g.pack()
# ---- 10. aynala, birleştir, iskelete bağla
nv = len(Va); orta = (np.abs(Va[:, 0]) < 1e-5) & (np.arange(nv) < len(Vd)); es = np.arange(nv) + nv; es[orta] = np.nonzero(orta)[0]; Vf = np.concatenate([Va, Va * [-1, 1, 1]]); Tf = np.concatenate([Ta, es[Ta][:, ::-1]]); Uf = np.concatenate([Ua, Ua[:, ::-1]]); ng = len(gzv)
Tg = np.array([(f[0], f[i], f[i + 1]) for f in gzf for i in range(1, len(f) - 1)]); b0 = len(Vf); Vf = np.concatenate([Vf, gzv, gzv * [-1, 1, 1]]); nT = len(Tf); Tf = np.concatenate([Tf, Tg + b0, (Tg + b0 + ng)[:, ::-1]]); Uf = np.concatenate([Uf, gzu[Tg], gzu[Tg][:, ::-1]])
son = ag_yap("trex", Vf, Tf, Uf); assert len(son.data.polygons) == len(Tf); m = son.data; m.polygons.foreach_set("material_index", (np.arange(len(Tf)) >= nT).astype(np.int32)); m.shade_smooth()
if hasattr(doku, "tepe_renk"):
    ca = m.color_attributes.new("Color", "BYTE_COLOR", "POINT"); c_ = doku.tepe_renk(Vf.astype(F)); c_[b0:] = 1; ca.data.foreach_set("color", np.concatenate([c_, np.ones((len(c_), 1))], 1).astype(F).ravel()); m.color_attributes.render_color_index = 0
adR = [k[:-2] + "_R" if k.endswith("_L") else k for k in KEM]; gr_ = {k: son.vertex_groups.new(name=k) for k in dict.fromkeys(KEM + adR)}
for j in range(len(KEM)):
    for i in np.nonzero(Wa[:, j])[0]:
        w = float(Wa[i, j]); L_ = KEM[j].endswith("_L"); w = w / 2 if orta[i] and L_ else w; gr_[KEM[j]].add([int(i)], w, "REPLACE")
        if es[i] != i: gr_[adR[j]].add([int(es[i])], w, "REPLACE")
        elif L_: gr_[adR[j]].add([int(i)], w, "REPLACE")
gr_["goz_L"].add(list(range(b0, b0 + ng)), 1, "REPLACE"); gr_["goz_R"].add(list(range(b0 + ng, b0 + 2 * ng)), 1, "REPLACE")
def malzeme(ad, renk, normal=None, orm=None, puruz=.1, tepe=False):
    mt = bpy.data.materials.new(ad); mt.use_nodes = True; nt_ = mt.node_tree; bs = nt_.nodes["Principled BSDF"]; bs.inputs["Roughness"].default_value = puruz; bs.inputs["Metallic"].default_value = 0; mt.use_backface_culling = True
    def tx(i): q = nt_.nodes.new("ShaderNodeTexImage"); q.image = i; return q
    rr = tx(renk).outputs[0]
    if tepe:
        q = nt_.nodes.new("ShaderNodeVertexColor"); q.layer_name = "Color"; mx = nt_.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1; nt_.links.new(rr, mx.inputs[6]); nt_.links.new(q.outputs[0], mx.inputs[7]); rr = mx.outputs[2]
    nt_.links.new(rr, bs.inputs["Base Color"])
    if normal: nm = nt_.nodes.new("ShaderNodeNormalMap"); nt_.links.new(tx(normal).outputs[0], nm.inputs["Color"]); nt_.links.new(nm.outputs[0], bs.inputs["Normal"])
    if orm:
        s = nt_.nodes.new("ShaderNodeSeparateColor"); o = tx(orm); nt_.links.new(o.outputs[0], s.inputs[0]); nt_.links.new(s.outputs["Green"], bs.inputs["Roughness"]); nt_.links.new(s.outputs["Blue"], bs.inputs["Metallic"])
        gt = bpy.data.node_groups.get("glTF Material Output") or bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
        if not gt.interface.items_tree: gt.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
        gn = nt_.nodes.new("ShaderNodeGroup"); gn.node_tree = gt; nt_.links.new(s.outputs["Red"], gn.inputs[0])
    return mt
m.materials.append(malzeme("trex_deri", i_r, i_n, i_o, tepe=True)); m.materials.append(malzeme("trex_goz", i_g, puruz=.06))
isk = ortak.iskelet_kur("trex"); son.parent = isk; md = son.modifiers.new("Armature", "ARMATURE"); md.object = isk
for o in (hi, lo, hd): bpy.data.objects.remove(o)
glb = os.path.join(CIK, "trex.glb"); ortak.glb_yaz(glb, [isk, son]); print("GLB", round(os.path.getsize(glb) / 1e6, 2), "MB, üçgen", len(Tf), "tepe", len(Vf)); ortak.js_yaz(glb, "trex"); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(CIK, "trex.blend")); sure("BITTI")
if BK: bak.isik(); bak.cek(os.path.join(CIK, "son"), BK, olcek=80)
