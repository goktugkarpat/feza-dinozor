"""Ortak hesap araçları: yumuşak biçim (SDF), ağ çıkarma, doku alanına serme. Eksen three.js: +Y yukarı, +Z ileri."""
import os, sys, json, time
import numpy as np, bpy, bmesh
from mathutils.bvhtree import BVHTree
BURASI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [BURASI, os.path.join(os.path.dirname(BURASI), "blender")]
ATOLYE = r"C:\Users\gktgk\dino-atolye"; CIKTI = ATOLYE + r"\modeller\feza"
A = lambda *p: np.array(p, dtype=np.float64)
def durum(y, s, bitti=False):
    json.dump({"yuzde": y, "is": s, "bitti": bitti}, open(ATOLYE + r"\durum\feza_beden.json", "w", encoding="utf-8"), ensure_ascii=False)
# --- SDF ---
def boy(v): return np.sqrt((v * v).sum(-1))
def kure(p, c, r): return boy(p - A(*c)) - r
def elips(p, c, r):
    q = p - A(*c); r = A(*r); k0 = boy(q / r); k1 = boy(q / (r * r)) + 1e-9; return k0 * (k0 - 1) / k1
def kapsul(p, a, b, ra, rb=None):
    a, b = A(*a), A(*b); rb = ra if rb is None else rb; ab = b - a
    h = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return boy(p - a - h[:, None] * ab) - (ra + (rb - ra) * h)
def kutu(p, c, yari, r, R=None):
    q = p - A(*c)
    if R is not None: q = q @ R
    q = np.abs(q) - (A(*yari) - r); return boy(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def birim(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def grad(f, p, e=4e-4):
    g = np.stack([f(p + A(*d)) - f(p - A(*d)) for d in ((e, 0, 0), (0, e, 0), (0, 0, e))], -1); return birim(g)
def sirala(x, f): return f(x)
def gurultu(p, s, tohum=0):
    """Basit yumuşak 3B gürültü (-1..1)."""
    q = p * s + tohum * 17.31; i = np.floor(q).astype(np.int64); f = q - i; f = f * f * (3 - 2 * f); out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                n = (i[:, 0] + dx) * 374761393 + (i[:, 1] + dy) * 668265263 + (i[:, 2] + dz) * 2147483647 + tohum * 1013
                n = (n ^ (n >> 13)) * 1274126177; n = (n ^ (n >> 16)) & 0xffff
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2]); out = out + w * (n / 32767.5 - 1)
    return out
def ag(f, lo, hi, h):
    """SDF → dörtgen ağ (v, dörtgenler)."""
    import openvdb as vdb
    lo, hi = A(*lo), A(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]; out = np.empty(n, np.float32)
    Y, Z = np.meshgrid(ax[1], ax[2], indexing="ij")
    for i, x in enumerate(ax[0]): out[i] = f(np.stack([np.full(Y.size, x), Y.ravel(), Z.ravel()], -1)).reshape(Y.shape)
    g = vdb.FloatGrid(background=float(3 * h)); g.copyFromArray(np.clip(out, -3 * h, 3 * h)); g.transform = vdb.createLinearTransform(h); g.gridClass = vdb.GridClass.LEVEL_SET
    r = g.convertToPolygons(isovalue=0.0, adaptivity=0.0); v, q = r[0], r[-1]; v = np.asarray(v, np.float64) + lo
    q = np.asarray(q)
    # yön: dışa baksın
    c = v[q].mean(1); nn = np.cross(v[q[:, 1]] - v[q[:, 0]], v[q[:, 2]] - v[q[:, 0]])
    if (np.einsum("ij,ij->i", birim(nn), grad(f, c))).mean() < 0: q = q[:, ::-1]
    return v, q
def y2b(v): v = np.asarray(v); return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)
def b2y(v): v = np.asarray(v); return np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1)
def nesne(ad, v, f, yumusak=True):
    m = bpy.data.meshes.new(ad); m.from_pydata(y2b(v).tolist(), [], np.asarray(f).tolist() if not isinstance(f, list) else f); m.update()
    if yumusak: m.polygons.foreach_set("use_smooth", np.ones(len(m.polygons), bool))
    o = bpy.data.objects.new(ad, m); bpy.context.scene.collection.objects.link(o); return o
def oku_ag(o):
    """Nesneyi (değiştiriciler uygulanmış) three ekseninde noktalar + üçgenler olarak okur."""
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles()
    v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get("co", v); t = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get("vertices", t)
    l = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get("loops", l); uv = None
    if m.uv_layers.active: u = np.empty(len(m.loops) * 2); m.uv_layers.active.uv.foreach_get("vector", u); uv = u.reshape(-1, 2)[l].reshape(-1, 3, 2)
    r = b2y(v.reshape(-1, 3)), t.reshape(-1, 3), uv; e.to_mesh_clear(); return r
def sec(o):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
def seyrelt(o, ucgen, simetri=False):
    m = o.modifiers.new("d", "DECIMATE"); n = sum(len(p.vertices) - 2 for p in o.data.polygons); m.ratio = min(1, ucgen / n); m.use_symmetry = simetri; m.symmetry_axis = "X"; return o
def nokta_normali(v, f):
    f = np.asarray(f); n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); o = np.zeros_like(v)
    for i in range(3): np.add.at(o, f[:, i], n)
    return birim(o)
class Parca:
    """Oyun parçası: v (N,3), f (F,3), uv (F,3,2 atlas 0-1, v aşağıdan), w {kemik: N}, sekil {ad: N,3 mutlak}, renk (N,3) köşe rengi, oz {ad: N}."""
    def __init__(s, ad, v, f, uv, w, sekil=None, renk=None, oz=None, tur=0, yn=None):
        s.ad, s.v, s.f, s.uv = ad, np.asarray(v, float), np.asarray(f, np.int64), np.asarray(uv, float); s.w = {k: (np.full(len(s.v), float(x)) if np.isscalar(x) else np.asarray(x, float)) for k, x in w.items()}
        s.sekil = sekil or {}; s.renk = np.ones((len(s.v), 3)) if renk is None else renk; s.oz = oz or {}; s.tur = tur; s.yn = yn
    def ayna(s):
        t = lambda k: k[:-2] + "_R" if k.endswith("_L") else k[:-2] + "_L" if k.endswith("_R") else k
        return Parca(s.ad + "_R", s.v * A(-1, 1, 1), s.f[:, ::-1], s.uv[:, ::-1], {t(k): x for k, x in s.w.items()}, {k: x * A(-1, 1, 1) for k, x in s.sekil.items()}, s.renk, s.oz, s.tur, None if s.yn is None else s.yn * A(-1, 1, 1))
def ser(parca, N):
    """Parçayı N×N doku alanına serer → texel listesi: (iy, ix, üçgen, bary). iy yukarıdan."""
    uv = parca.uv * A(N, N) - .5; ys, xs, ti, bc = [], [], [], []
    for i, t in enumerate(uv):
        x0, y0 = np.floor(t.min(0) - 1).astype(int); x1, y1 = np.ceil(t.max(0) + 1).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, N - 1), min(y1, N - 1)
        a, b, c = t; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); X, Y = X.ravel(), Y.ravel()
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2
        m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6); k = m.sum()
        if k: ys.append(Y[m]); xs.append(X[m]); ti.append(np.full(k, i)); bc.append(np.stack([w0, w1, w2], -1)[m])
    return N - 1 - np.concatenate(ys), np.concatenate(xs), np.concatenate(ti), np.concatenate(bc)
def ara(parca, dizi, ti, bc): d = dizi[parca.f[ti]]; return (d * bc[..., None]).sum(1) if d.ndim == 3 else (d * bc).sum(1)
def yer(uv, x0, y0, x1, y1, pay=4, N=1024):
    """0-1 uv → atlas dikdörtgeni (piksel, y yukarıdan)."""
    x0, y0, x1, y1 = x0 + pay, y0 + pay, x1 - pay, y1 - pay; return np.stack([(x0 + uv[..., 0] * (x1 - x0)) / N, 1 - (y1 - uv[..., 1] * (y1 - y0)) / N], -1)
def bvh(v, f): return BVHTree.FromPolygons([tuple(p) for p in v], [tuple(int(i) for i in q) for q in f])
