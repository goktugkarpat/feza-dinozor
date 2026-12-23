import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import oku, yaz
from PIL import Image
# boyamadan ONCEKI feza.js / yavru.js bu klasorde durur (boyama her zaman ozgun dosyadan baslar)
KOKY = os.environ.get('DINO_ESKI', r'C:\Users\gktgk\dino-atolye\murekkep_eski')
TIP = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5120: np.int8, 5125: np.uint32}
N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(g, i):
    a = g.json['accessors'][i]; v = g.json['bufferViews'][a['bufferView']]; t = TIP[a['componentType']]; n = N[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or n * t().itemsize; c = a['count']
    raw = np.frombuffer(bytes(g.bin[o:o + st * (c - 1) + n * t().itemsize]), np.uint8)
    idx = np.arange(c)[:, None] * st + np.arange(n * t().itemsize)[None, :]
    r = raw[idx].copy().view(t).reshape(c, n)
    if a.get('normalized'): r = r.astype(np.float32) / np.iinfo(t).max
    return r
def prim(g, mi, pi=0):
    p = g.json['meshes'][mi]["primitives"][pi]; A = {k: acc(g, i) for k, i in p['attributes'].items()}
    A['idx'] = acc(g, p['indices']).reshape(-1, 3).astype(np.int64); return A
def bilesen(P, T):
    _, w = np.unique(np.round(P * 20000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel()
    par = np.arange(w.max() + 1)
    def bul(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for a, b, c in w[T]:
        a = bul(a); par[bul(b)] = a; par[bul(c)] = a
    r = np.array([bul(x) for x in w[T[:, 0]]]); _, r = np.unique(r, return_inverse=True); return r.ravel()
def raster(uv, T, W, H, oz):
    """uv→doku; oz: (nverts,k) ara değer. döner: (H,W,k) ve üçgen no (-1 boş)"""
    out = np.zeros((H, W, oz.shape[1]), np.float32); tn = -np.ones((H, W), np.int64)
    p = uv * np.array([W, H]) - 0.5
    for i, t in enumerate(T):
        a, b, c = p[t]
        x0 = max(int(np.floor(min(a[0], b[0], c[0]) - 1)), 0); x1 = min(int(np.ceil(max(a[0], b[0], c[0]) + 1)), W - 1)
        y0 = max(int(np.floor(min(a[1], b[1], c[1]) - 1)), 0); y1 = min(int(np.ceil(max(a[1], b[1], c[1]) + 1)), H - 1)
        if x1 < x0 or y1 < y0: continue
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9: continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        l0 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / d
        l1 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / d
        l2 = 1 - l0 - l1; m = (l0 > -0.02) & (l1 > -0.02) & (l2 > -0.02)
        if not m.any(): continue
        ys, xs = ys[m], xs[m]
        out[ys, xs] = l0[m][:, None] * oz[t[0]] + l1[m][:, None] * oz[t[1]] + l2[m][:, None] * oz[t[2]]; tn[ys, xs] = i
    return out, tn
