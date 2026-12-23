"""Dekor geometri yardımcıları (Blender python'u içinde çalışır). Eksen: three.js (y yukarı, ileri -z)."""
import json, struct, numpy as np, bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
KAT = dict(kabuk=0, icodun=1, kaya=2, dokuntu=3, yosun=4, duz=5, yumurta=6)
def renk(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def yum(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nrm(a): return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
def gur(p, tohum=0):
    """3B gradyan gürültüsü, yaklaşık -1..1"""
    p = np.asarray(p, float); i = np.floor(p).astype(np.int64); f = p - i; s = f * f * f * (f * (f * 6 - 15) + 10); o = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = ((i[..., 0] + dx) * 73856093) ^ ((i[..., 1] + dy) * 19349663) ^ ((i[..., 2] + dz) * 83492791) ^ (tohum * 2654435)
                h = (h ^ (h >> 13)) * 1274126177 & 0x7fffffff; h ^= h >> 16; a = (h & 1023) / 1023 * 2 * np.pi; z = ((h >> 10) & 1023) / 511.5 - 1; r = np.sqrt(1 - z * z)
                g = r * np.cos(a) * (f[..., 0] - dx) + r * np.sin(a) * (f[..., 1] - dy) + z * (f[..., 2] - dz)
                w = (s[..., 0] if dx else 1 - s[..., 0]) * (s[..., 1] if dy else 1 - s[..., 1]) * (s[..., 2] if dz else 1 - s[..., 2]); o = o + w * g
    return o * 1.6
def fbm(p, okt=4, tohum=0, k=.5):
    p = np.asarray(p, float); o = 0; a = 1; n = 0
    for i in range(okt): o = o + a * gur(p * 2 ** i, tohum + i); n += a; a *= k
    return o / n
def ucgenle(F): F = np.asarray(F); return np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]) if F.shape[1] == 4 else F
def bmesh_yap(P, F, mat=None):
    me = bpy.data.meshes.new("g"); me.from_pydata([tuple(p) for p in P], [], [tuple(int(i) for i in f) for f in F])
    if mat is not None:
        for _ in range(int(max(mat)) + 1): me.materials.append(bpy.data.materials.new("m"))
        me.polygons.foreach_set("material_index", np.asarray(mat, np.int32))
    me.update(); ob = bpy.data.objects.new("g", me); bpy.context.scene.collection.objects.link(ob); return ob
def oku(ob):
    dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles()
    P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", P); n = len(me.loop_triangles); F = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get("vertices", F)
    m = np.empty(n, np.int32); me.loop_triangles.foreach_get("material_index", m); e.to_mesh_clear(); return P.reshape(-1, 3), F.reshape(-1, 3), m
def azalt(P, F, hedef, mat=None, voksel=0, yumusat=0, koru=None):
    ob = bmesh_yap(P, F, mat)
    if voksel: m = ob.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voksel
    if yumusat: m = ob.modifiers.new("s", "SMOOTH"); m.factor = .5; m.iterations = yumusat
    P, F, M = oku(ob); bpy.data.objects.remove(ob)
    if hedef and len(F) > hedef:
        ob = bmesh_yap(P, F, M if mat is not None else None); m = ob.modifiers.new("d", "DECIMATE"); m.ratio = hedef / len(F)
        if koru is not None: # koru 0..1: 1 olan yerler sık kalır
            g = ob.vertex_groups.new(name="k"); kv = np.round(1 - np.asarray(koru), 1)
            for d in np.unique(kv): g.add([int(i) for i in np.nonzero(kv == d)[0]], float(d), "REPLACE")
            m.vertex_group = "k"; m.vertex_group_factor = 3.
        P, F, M = oku(ob); bpy.data.objects.remove(ob)
    return P, F, M
def kose_normal(P, F, aci=55):
    a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; fn = np.cross(b - a, c - a); u = nrm(fn); n = len(F)
    v = F.reshape(-1); fi = np.repeat(np.arange(n), 3); s = np.argsort(v, kind="stable"); vs = v[s]; bas = np.searchsorted(vs, v); say = np.searchsorted(vs, v, "right") - bas
    kc = np.repeat(np.arange(n * 3), say); of = np.arange(say.sum()) - np.repeat(np.cumsum(say) - say, say); kom = fi[s][bas[kc] + of]
    iyi = (u[fi[kc]] * u[kom]).sum(1) > np.cos(np.radians(aci)); o = np.zeros((n * 3, 3)); np.add.at(o, kc[iyi], fn[kom[iyi]]); return nrm(o).reshape(n, 3, 3)
def izgara(nu, nv, sar=False, ters=False):
    """(nu+1) x (nv veya nv+1) köşeli ızgara yüzleri; indeks i*(kolon)+j. sar: v yönünde kapalı"""
    k = nv if sar else nv + 1; i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij"); a = (i * k + j).ravel(); b = (i * k + (j + 1) % k).ravel(); c = ((i + 1) * k + (j + 1) % k).ravel(); d = ((i + 1) * k + j).ravel()
    f = np.stack([a, b, c, d] if not ters else [a, d, c, b], 1); return ucgenle(f)
def aktar_normal(Py, Fy, P, F, tur=4, aci=60):
    """yüksek ayrıntılı yüzeyin yumuşatılmış normallerini sade yüzeye taşır"""
    from mathutils.kdtree import KDTree
    K = kose_normal(Py, Fy, 180); N = np.zeros_like(Py); np.add.at(N, Fy.reshape(-1), K.reshape(-1, 3)); N = nrm(N); e = np.concatenate([Fy[:, [0, 1]], Fy[:, [1, 2]], Fy[:, [2, 0]]])
    for _ in range(tur): M = N.copy(); np.add.at(M, e[:, 0], N[e[:, 1]]); np.add.at(M, e[:, 1], N[e[:, 0]]); N = nrm(M)
    t = KDTree(len(Py)); [t.insert(p, i) for i, p in enumerate(Py)]; t.balance(); ix = np.array([t.find(p)[1] for p in P]); return N[ix][F]
class Parca:
    def __init__(s, ad): s.ad = ad; s.K = []; s.ek_bvh = []; s.extras = {}
    def ekle(s, P, F, kat, uv=None, renk_=(1, 1, 1), yosun=0., ozel=0., w=0., aci=55, N=None):
        """uv/renk_/yosun/ozel/w: sabit ya da f(Pk(n,3,3), Nk) → köşe dizisi"""
        P = np.asarray(P, float); F = np.asarray(F); Pk = P[F]; Nk = kose_normal(P, F, aci) if N is None else N; n = len(F)
        def d(x, k):
            x = x(Pk, Nk) if callable(x) else x; x = np.asarray(x, float)
            return np.broadcast_to(x[..., None] if k == 1 and x.ndim else x, (n, 3, k)).reshape(n * 3, k)
        s.K.append(np.concatenate([Pk.reshape(-1, 3), Nk.reshape(-1, 3), d(uv if uv is not None else np.zeros(2), 2), d(renk_, 3), np.full((n * 3, 1), float(KAT[kat])), d(yosun, 1), d(ozel, 1), d(w, 1)], 1)); return s
    def bitir(s, ao_mesafe=3., isin=48, zemin=None, ao=True, golge=0, ice=.03):
        """golge: gölgeye çizilecek sade kopyanın üçgen sayısı (asıl ağın arkasına eklenir; ice: yüzeyden içeri çekme, m)"""
        T = np.concatenate(s.K); T, ix = np.unique(np.round(T, 4), axis=0, return_inverse=True); ix = ix.reshape(-1, 3); a, b, c = T[ix[:, 0], :3], T[ix[:, 1], :3], T[ix[:, 2], :3]
        ix = ix[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-7]; s.T = T; s.F = ix; s.ao = np.ones(len(T))
        if ao:
            Pv = [Vector(p) for p in T[:, :3]]; Fv = [tuple(map(int, f)) for f in ix]
            if zemin is not None: i = len(Pv); Pv += [Vector(p) for p in zemin[0]]; Fv += [tuple(int(k) + i for k in f) for f in zemin[1]]
            t = BVHTree.FromPolygons(Pv, Fv); r = np.random.default_rng(3); k = np.arange(isin); z = np.sqrt(1 - (k + .5) / isin); fi = k * 2.39996; D = np.stack([np.sqrt(1 - z * z) * np.cos(fi), np.sqrt(1 - z * z) * np.sin(fi), z], 1)
            anah = {}
            for i in range(len(T)):
                key = tuple(np.round(T[i, :6], 2))
                if key in anah: s.ao[i] = anah[key]; continue
                n = T[i, 3:6]; h = np.array([1., 0, 0]) if abs(n[0]) < .8 else np.array([0, 1., 0]); x = nrm(np.cross(h, n)); y = np.cross(n, x); W = D @ np.stack([x, y, n]); o = Vector(T[i, :3] + n * .015); top = 0.
                for d in W:
                    q = t.ray_cast(o, Vector(d), ao_mesafe)[3]; top += 1. if q is None else (q / ao_mesafe) ** 2 * .6
                s.ao[i] = anah[key] = top / isin
        if golge:
            K, ix2 = np.unique(np.round(T[:, :3], 3), axis=0, return_inverse=True); F2 = ix2.reshape(-1)[ix]; F2 = F2[(F2[:, 0] != F2[:, 1]) & (F2[:, 1] != F2[:, 2]) & (F2[:, 0] != F2[:, 2])]; Pg, Fg, _ = azalt(K, F2, golge)
            Ng = np.zeros_like(Pg); np.add.at(Ng, Fg.reshape(-1), kose_normal(Pg, Fg, 180).reshape(-1, 3)); Pg = Pg - nrm(Ng) * ice; E = np.zeros((len(Pg), T.shape[1])); E[:, :3] = Pg; E[:, 4] = 1
            s.extras["asil"] = int(ix.size); s.F = np.concatenate([ix, Fg + len(T)]); s.T = np.concatenate([T, E]); s.ao = np.concatenate([s.ao, np.ones(len(Pg))])
        print("PARCA", s.ad, "kose", len(T), "ucgen", len(ix), "ao ort %.2f" % s.ao.mean(), flush=True); return s
def glb_yaz(yol, parcalar, resimler=()):
    J = dict(asset=dict(version="2.0"), extensionsUsed=["KHR_mesh_quantization"], extensionsRequired=["KHR_mesh_quantization"], scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], buffers=[], materials=[], textures=[], images=[]); B = bytearray()
    def gorus(b, hedef=None, stride=None):
        while len(B) % 4: B.append(0)
        v = dict(buffer=0, byteOffset=len(B), byteLength=len(b))
        if hedef: v["target"] = hedef
        if stride: v["byteStride"] = stride
        B.extend(b); J["bufferViews"].append(v); return len(J["bufferViews"]) - 1
    def acc(b, ct, n, tip, norm=False, stride=None, hedef=34962, **k):
        a = dict(bufferView=gorus(b, hedef, stride), componentType=ct, count=n, type=tip, **k)
        if norm: a["normalized"] = True
        J["accessors"].append(a); return len(J["accessors"]) - 1
    for p in parcalar:
        T = p.T; n = len(T); ol = float(np.abs(T[:, :3]).max()) / 32000; P = np.zeros((n, 4), np.int16); P[:, :3] = np.round(T[:, :3] / ol); uo = max(float(np.abs(T[:, 6:8]).max()), 1e-6) / 32000; p.extras.update(ol=ol, uo=uo); N = np.zeros((n, 4), np.int8); N[:, :3] = np.round(T[:, 3:6] * 127)
        duz = T[:, 11:12] == KAT['duz']; R = np.concatenate([np.clip(np.where(duz, np.clip(T[:, 8:11], 0, 2) ** 2.2, T[:, 8:11]) * .5, 0, 1), np.sqrt(np.clip(p.ao, 0, 1))[:, None]], 1); E = np.stack([T[:, 11] / 25.5, T[:, 12], T[:, 13], T[:, 14]], 1)
        u8 = lambda a: np.round(np.clip(a, 0, 1) * 255).astype(np.uint8).tobytes(); at = dict(POSITION=acc(P.tobytes(), 5122, n, "VEC3", False, 8, min=P[:, :3].min(0).tolist(), max=P[:, :3].max(0).tolist()), NORMAL=acc(N.tobytes(), 5120, n, "VEC3", True, 4))
        if np.abs(T[:, 6:8]).max() > 0: at["TEXCOORD_0"] = acc(np.round(T[:, 6:8] / uo).astype(np.int16).tobytes(), 5122, n, "VEC2")
        at["COLOR_0"] = acc(u8(R), 5121, n, "VEC4", True); at["_EK"] = acc(u8(E), 5121, n, "VEC4", True); bt = np.uint16 if n < 65535 else np.uint32
        J["meshes"].append(dict(name=p.ad, primitives=[dict(attributes=at, indices=acc(p.F.astype(bt).tobytes(), 5123 if bt is np.uint16 else 5125, p.F.size, "SCALAR", hedef=34963))]))
        J["scenes"][0]["nodes"].append(len(J["nodes"])); J["nodes"].append(dict(name=p.ad, mesh=len(J["meshes"]) - 1, extras=p.extras))
    for r in resimler: J["images"].append(dict(bufferView=gorus(open(r, "rb").read()), mimeType="image/webp" if r.endswith("webp") else "image/jpeg")); J["textures"].append(dict(source=len(J["images"]) - 1))
    if resimler:
        J["materials"].append(dict(name="dokular", pbrMetallicRoughness=dict(baseColorTexture=dict(index=0)), normalTexture=dict(index=1), emissiveTexture=dict(index=2), emissiveFactor=[1, 1, 1])); J["meshes"][0]["primitives"][0]["material"] = 0
    while len(B) % 4: B.append(0)
    J["buffers"].append(dict(byteLength=len(B))); J = {k: v for k, v in J.items() if v != []}; j = json.dumps(J, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    open(yol, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(B)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(B), 0x004E4942) + bytes(B)); print("glb", round((28 + len(j) + len(B)) / 1e6, 2), "MB")
