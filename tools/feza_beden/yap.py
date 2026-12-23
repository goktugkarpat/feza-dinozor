"""DİKKAT (23 Aralık 2026): oyundaki yüz ve saç artık yuz_kur.py + yuz_sekil.py + sac_kur.py ile yapılır (Blender gerekmez); bu betik model/feza.js'in üstüne ESKİ yüzü yazar.
Feza'yı baştan üretir: python yok, Blender ile:  blender -b --factory-startup -P yap.py -- [--taslak]
Çıktı: dino-atolye/modeller/feza/feza.glb, feza.blend ve oyundaki model/feza.js"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from temel import *
import ortak, parcalar, doku, cekim
def resim(ad, a, veri):
    N = a.shape[0]; i = bpy.data.images.new(ad, N, N, alpha=False, is_data=veri); p = np.ones((N, N, 4), np.float32); p[..., :3] = a if a.ndim == 3 else a[..., None]; i.pixels.foreach_set(p[::-1].ravel()); i.filepath_raw = CIKTI + rf"\{ad}.png"; i.file_format = "PNG"; i.save(); i.pack(); return i
def birlestir(ad, P, mal):
    n = np.cumsum([0] + [len(p.v) for p in P]); V = np.concatenate([p.v for p in P]); F = np.concatenate([p.f + a for p, a in zip(P, n)]); UV = np.concatenate([p.uv for p in P]); o = nesne(ad, V, F); m = o.data
    u = m.uv_layers.new(name="UVMap"); u.uv.foreach_set("vector", UV.reshape(-1).astype(np.float32)); m.materials.append(mal)
    if len(m.polygons) != len(F): raise SystemExit("üçgen sayısı değişti")
    kem = [k[0] for k in ortak.kemik_listesi("feza")]; W = np.zeros((len(V), len(kem)))
    for p, a in zip(P, n):
        for k, w in p.w.items(): W[a:a + len(p.v), kem.index(k)] += np.clip(w, 0, 1)
    ks = np.sort(W, 1)[:, -4][:, None]; W = np.where(W >= np.maximum(ks, .008), W, 0); W /= W.sum(1, keepdims=True)
    for j, k in enumerate(kem):
        i = np.nonzero(W[:, j] > 0)[0]
        if len(i):
            g = o.vertex_groups.new(name=k)
            for q in i: g.add([int(q)], float(W[q, j]), "REPLACE")
    adlar = sorted({k for p in P for k in p.sekil}, key=ortak.oku("feza")["sekiller"].index)
    if adlar:
        o.shape_key_add(name="Basis")
        for k in adlar: s = o.shape_key_add(name=k, from_mix=False); s.value = 0; s.points.foreach_set("co", y2b(np.concatenate([p.sekil.get(k, p.v) for p in P])).ravel())
    if any((p.renk != 1).any() for p in P): c = m.color_attributes.new("Renk", "FLOAT_COLOR", "POINT"); r = np.ones((len(V), 4)); r[:, :3] = np.concatenate([p.renk for p in P]); c.data.foreach_set("color", r.ravel()); m.color_attributes.active_color = c
    nn = np.concatenate([nokta_normali(p.v, p.f) if p.yn is None else p.yn for p in P]); m.normals_split_custom_set_from_vertices(y2b(nn).tolist()); return o
def ao_hesap(P, N=1024):
    """Kuytu gölgesi: bütün parçalar birlikte, Cycles ile."""
    t = [p for p in P if p.ad in ("yuz", "kazak", "pantolon", "canta", "boyun", "bot", "el", "kulak", "kayis")]; d = [p for p in P if p not in t]; mal = bpy.data.materials.new("ao"); mal.use_nodes = True; im = bpy.data.images.new("ao", N, N, is_data=True, float_buffer=True); im.pixels.foreach_set(np.ones(N * N * 4, np.float32)); nd = mal.node_tree.nodes.new("ShaderNodeTexImage"); nd.image = im; mal.node_tree.nodes.active = nd
    import copy
    def sade(ps): r = []; [r.append(Parca(p.ad, p.v, p.f, p.uv, p.w)) for p in ps]; return r
    a = birlestir("ao1", sade(t), mal); b = birlestir("ao2", sade(d), bpy.data.materials.new("x")); s = bpy.context.scene; s.world.light_settings.distance = .10; s.cycles.samples = 96; sec(a); bpy.ops.object.bake(type="AO", margin=6, use_clear=False); s.cycles.samples = 48
    p = np.empty(N * N * 4, np.float32); im.pixels.foreach_get(p); bpy.data.objects.remove(a); bpy.data.objects.remove(b); a = p.reshape(N, N, 4)[::-1, :, 0].copy(); np.save(CIKTI + r"\ao.npy", a); return np.clip(a, 0, 1) ** .85
def sac_ao(P):
    p = next(x for x in P if x.ad == "sac"); kv = [(q.v, q.f) for q in P if q.ad in ("sac", "yuz", "kulak", "kazak")]; n = 0; V, F = [], []
    for v, f in kv: V.append(v); F.append(f + n); n += len(v)
    t = bvh(np.concatenate(V), np.concatenate(F)); rng = np.random.default_rng(1); D = birim(rng.normal(size=(40, 3))); nn = nokta_normali(p.v, p.f); o = np.empty(len(p.v))
    for i, (v, n_) in enumerate(zip(p.v, nn)): d = D * np.sign(D @ n_)[:, None]; b = v + n_ * .0015; o[i] = np.mean([1 if (h := t.ray_cast(tuple(b), tuple(x), .06))[0] is None else min(1, h[3] / .06) ** .7 for x in d])
    p.renk = p.renk * np.maximum(.42 + .64 * o, np.where(np.arange(len(o)) < 183, 1., .60))[:, None]
def malzeme(ad, c, n, r):
    m = bpy.data.materials.new(ad); m.use_backface_culling = True; m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; y = lambda i: (lambda x: (setattr(x, "image", i), x)[1])(t.nodes.new("ShaderNodeTexImage")); a = y(c); k = t.nodes.new("ShaderNodeVertexColor"); k.layer_name = "Renk"
    x = t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs["Factor"].default_value = 1; t.links.new(a.outputs[0], x.inputs[6]); t.links.new(k.outputs[0], x.inputs[7]); t.links.new(x.outputs[2], b.inputs["Base Color"])
    q = y(n); nm = t.nodes.new("ShaderNodeNormalMap"); t.links.new(q.outputs[0], nm.inputs[1]); t.links.new(nm.outputs[0], b.inputs["Normal"]); q = y(r); sp = t.nodes.new("ShaderNodeSeparateColor"); t.links.new(q.outputs[0], sp.inputs[0]); t.links.new(sp.outputs[1], b.inputs["Roughness"]); t.links.new(sp.outputs[2], b.inputs["Metallic"]); return m
if __name__ == "__main__":
    ar = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []; bpy.ops.wm.read_factory_settings(use_empty=True); cekim.hazirla(); t0 = time.time(); P, YUK = parcalar.hepsi(); print("parçalar", round(time.time() - t0)); sac_ao(P); ao = ao_hesap(P); print("gölge", round(time.time() - t0))
    C, Nm, G = doku.boya(P, YUK, 1024 if "--taslak" in ar else 2048, ao); print("doku", round(time.time() - t0)); ci = resim("feza_renk", C, False); ni = resim("feza_normal", Nm * .5 + .5, True); k = G.reshape(512, 2, 512, 2).mean((1, 3)); ri = resim("feza_puruz", np.stack([np.ones_like(k), k, np.zeros_like(k)], -1), True)
    m = malzeme("feza", ci, ni, ri); mt = malzeme("ten", ci, ni, ri); arm = ortak.iskelet_kur("feza"); YZ = ("yuz", "goz", "kirpik", "dis", "dil", "kulak", "kulak_R", "boyun", "el", "el_R"); a = birlestir("feza_yuz", [p for p in P if p.ad in YZ], mt); b = birlestir("feza_govde", [p for p in P if p.ad not in YZ], m)
    c = a.data.color_attributes.new("Renk", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", np.ones(len(a.data.vertices) * 4)); 
    for o in (a, b): o.parent = arm; q = o.modifiers.new("iskelet", "ARMATURE"); q.object = arm
    bpy.ops.wm.save_as_mainfile(filepath=CIKTI + r"\feza.blend"); bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in (a, b, arm)]
    bpy.ops.export_scene.gltf(filepath=CIKTI + r"\feza.glb", export_format="GLB", use_selection=True, export_yup=True, export_apply=False, export_animations=False, export_skins=True, export_morph=True, export_morph_normal=True, export_image_format="JPEG", export_jpeg_quality=90, export_vertex_color="ACTIVE")
    print("GLB", os.path.getsize(CIKTI + r"\feza.glb") / 1e6, "MB", "sn", round(time.time() - t0)); ortak.js_yaz(CIKTI + r"\feza.glb", "feza")
