"""Arayüz çizimlerinin ortak Blender parçaları: kendi çizdiğimiz taş harfler, taş/yosun/yaprak malzemeleri, ışık, çekim."""
import bpy, math, random
from math import sin, cos, pi, radians
from mathutils import Vector, Matrix

# ---------- sahne ----------
def temizle(en, boy, ornek=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = bpy.context.preferences.addons['cycles'].preferences
    for tur in ('OPTIX', 'CUDA'):
        try:
            c.compute_device_type = tur; c.get_devices()
            for d in c.devices: d.use = d.type == tur
            s.cycles.device = 'GPU'; break
        except Exception as e: print('gpu', tur, e)
    s.cycles.samples = ornek; s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = en, boy, 100
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    return s

def isik(ad, tur, yer, hedef, guc, renk, boy=2):
    l = bpy.data.lights.new(ad, tur); l.energy = guc; l.color = renk
    if tur == 'AREA': l.size = boy
    o = bpy.data.objects.new(ad, l); o.location = yer
    o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o); return o

def ortam(renk, guc):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value = (*renk, 1); b.inputs[1].default_value = guc
    o = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld')
    w.node_tree.links.new(b.outputs[0], o.inputs[0])

def kamera(yer, hedef, en, orto=True, mercek=85):
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o)
    o.location = yer; o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    if orto: c.type = 'ORTHO'; c.ortho_scale = en
    else: c.lens = mercek
    bpy.context.scene.camera = o; return o

def cek(yol):
    bpy.context.scene.render.filepath = yol; bpy.ops.render.render(write_still=True)

# ---------- malzeme ----------
def tas(ad, koyu, orta, acik, yosun=0.0, olcek=1.0, puruz=0.75, damar=0.0, dalga=None):
    """Oyma taş: çukurlar koyu, kenarlar aydınlık; yosun 0..1; damar 0..1 = ince taş çatlakları; dalga=(alt renk çarpanı) harfin altına doğru koyulaşır."""
    m = bpy.data.materials.new(ad); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputMaterial'); b = n.new('ShaderNodeBsdfPrincipled'); L.new(b.outputs[0], out.inputs[0])
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (olcek,) * 3
    L.new(tc.outputs['Object'], mp.inputs[0]); v = mp.outputs[0]
    def gur(s, d=5, r=.55):
        x = n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = s; x.inputs['Detail'].default_value = d; x.inputs['Roughness'].default_value = r
        L.new(v, x.inputs['Vector']); return x.outputs[0]
    def rampa(g, *d):
        x = n.new('ShaderNodeValToRGB'); e = x.color_ramp.elements
        while len(e) < len(d): e.new(.5)
        for i, (p, c) in enumerate(d): e[i].position = p; e[i].color = (*c, 1)
        L.new(g, x.inputs[0]); return x.outputs[0]
    def kar(f, a, c, tur='MIX'):
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = tur
        if isinstance(f, (int, float)): x.inputs[0].default_value = f
        else: L.new(f, x.inputs[0])
        for i, k in ((6, a), (7, c)):
            if isinstance(k, tuple): x.inputs[i].default_value = (*k, 1)
            else: L.new(k, x.inputs[i])
        return x.outputs[2]
    renk = rampa(gur(2.2), (.3, koyu), (.52, orta), (.74, acik))
    renk = kar(.35, renk, rampa(gur(14, 8, .7), (.3, (.45,) * 3), (.7, (1,) * 3)), 'MULTIPLY')
    if dalga:
        sy = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sy.inputs[0]); renk = kar(1.0, renk, rampa(sy.outputs['Y'], (.0, dalga), (.62, (1, 1, 1))), 'MULTIPLY')
    if damar:
        bz = n.new('ShaderNodeVectorMath'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; L.new(v, nz.inputs['Vector'])
        bz.operation = 'MULTIPLY_ADD'; L.new(nz.outputs['Color'], bz.inputs[0]); bz.inputs[1].default_value = (.35,) * 3; L.new(v, bz.inputs[2])
        dv = n.new('ShaderNodeTexVoronoi'); dv.feature = 'DISTANCE_TO_EDGE'; dv.inputs['Scale'].default_value = 1.7; L.new(bz.outputs[0], dv.inputs['Vector'])
        cat = rampa(dv.outputs[0], (.0, (1 - damar,) * 3), (.022, (1,) * 3)); renk = kar(1.0, renk, cat, 'MULTIPLY')
    geo = n.new('ShaderNodeNewGeometry')
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .22; ao.samples = 8
    renk = kar(1.0, renk, rampa(ao.outputs['AO'], (.25, (.26, .18, .13)), (.85, (1, 1, 1))), 'MULTIPLY')
    kenar = rampa(geo.outputs['Pointiness'], (.505, (0,) * 3), (.56, (1,) * 3))
    renk = kar(kenar, renk, tuple(min(1, c * 1.25 + .06) for c in acik))
    if yosun:
        s = n.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], s.inputs[0])
        a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L.new(gur(4.5, 6, .65), a.inputs[0]); a.inputs[1].default_value = 1.5; L.new(s.outputs['Z'], a.inputs[2])
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = 1.75 - .75 * yosun; r.inputs[2].default_value = 1.95 - .7 * yosun
        L.new(a.outputs[0], r.inputs[0])
        renk = kar(r.outputs[0], renk, rampa(gur(26, 4), (.35, (.035, .10, .012)), (.65, (.17, .33, .035))))
    L.new(renk, b.inputs['Base Color']); b.inputs['Roughness'].default_value = puruz
    # yontulmuş yüzey
    vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'SMOOTH_F1'; vo.inputs['Scale'].default_value = 4.2; L.new(v, vo.inputs['Vector'])
    b1 = n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .55; b1.inputs['Distance'].default_value = .09; L.new(vo.outputs[0], b1.inputs['Height'])
    b2 = n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .5; b2.inputs['Distance'].default_value = .02; L.new(gur(18, 8, .7), b2.inputs['Height']); L.new(b1.outputs[0], b2.inputs['Normal'])
    son = b2
    if damar:
        b3 = n.new('ShaderNodeBump'); b3.inputs['Strength'].default_value = .8; b3.inputs['Distance'].default_value = .05; L.new(cat, b3.inputs['Height']); L.new(b2.outputs[0], b3.inputs['Normal']); son = b3
    L.new(son.outputs[0], b.inputs['Normal']); return m

def duz_malzeme(ad, renk, puruz=.35, metal=0, isilti=0, kaplama=0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = puruz; b.inputs['Metallic'].default_value = metal
    b.inputs['Emission Color'].default_value = (*renk, 1); b.inputs['Emission Strength'].default_value = isilti; b.inputs['Coat Weight'].default_value = kaplama
    return m

def yumurta_malzeme():
    m = bpy.data.materials.new('yumurta'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n.get('Principled BSDF')
    tc = n.new('ShaderNodeTexCoord'); vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 3.4; vo.inputs['Randomness'].default_value = 1
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; k = n.new('ShaderNodeVectorMath'); k.operation = 'MULTIPLY_ADD'; k.inputs[1].default_value = (.12,) * 3
    L.new(tc.outputs['Object'], nz.inputs['Vector']); L.new(nz.outputs['Color'], k.inputs[0]); L.new(tc.outputs['Object'], k.inputs[2]); L.new(k.outputs[0], vo.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .20; e[0].color = (.36, .16, .06, 1); e[1].position = .27; e[1].color = (.96, .87, .68, 1)
    L.new(vo.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .42; return m

def egrelti(M, boy, kivrim, mal, en=.30, cift=17, sarkma=.25):
    """eğrelti dalı: +Y yönünde uzar, kivrim (derece) kadar yana kıvrılır, ucu +Z'ye (seyirciye) doğru sarkar"""
    v, f = [], []
    def nokta(t):
        a = radians(kivrim) * t; k = radians(kivrim) or 1e-4
        return Vector((boy * (1 - cos(a)) / k, boy * sin(a) / k, sarkma * boy * t * t)), a
    N = 40
    for i in range(N + 1):
        t = i / N; p, a = nokta(t); w = .016 * boy ** .5 * (1 - .8 * t); s = Vector((cos(a), -sin(a), 0)) * w
        v += [tuple(p - s), tuple(p + Vector((0, 0, w))), tuple(p + s)]
        if i: q = len(v) - 6; f += [(q, q + 1, q + 4, q + 3), (q + 1, q + 2, q + 5, q + 4)]
    for i in range(cift):
        t = .10 + .90 * i / cift; p, a = nokta(t); L_ = en * boy * (sin(pi * (.17 + .80 * t)) ** .8) + .01
        for yn in (-1, 1):
            aci = a + yn * radians(66 - 26 * t); u = Vector((sin(aci), cos(aci), 0)); q = Vector((u.y, -u.x, 0)); g = boy * .9 / cift * .52
            z0 = len(v); K = 6
            for j in range(K + 1):
                x = j / K; w = g * (sin(pi * min(1, .16 + .84 * x)) ** .7) * (1 if j < K else 0); c = p + u * L_ * x + Vector((0, 0, .10 * L_ * sin(pi * x) - .22 * L_ * x * x))
                v += [tuple(c - q * w + Vector((0, 0, .25 * w))), tuple(c), tuple(c + q * w + Vector((0, 0, .25 * w)))]
                if j: o = len(v) - 6; f += [(o, o + 1, o + 4, o + 3), (o + 1, o + 2, o + 5, o + 4)]
    m = bpy.data.meshes.new('egrelti'); m.from_pydata(v, [], f); m.update(); m.materials.append(mal)
    for p in m.polygons: p.use_smooth = True
    o = bpy.data.objects.new('egrelti', m); o.matrix_world = M; bpy.context.collection.objects.link(o); return o

def yaprak(ad, renk, parlak=.38):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = parlak
    b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (.1, .2, .05)
    return m

# ---------- harf çizimi: her harf, uçları hafif açılan yassı fırça darbelerinden ----------
def darbe(p, w0, w1=None, orta=None):
    w1 = w0 if w1 is None else w1; orta = min(w0, w1) if orta is None else orta
    n = len(p); sol, sag = [], []
    for i, (x, y) in enumerate(p):
        a = p[max(0, i - 1)]; b = p[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1
        t = i / (n - 1); k = (2 * t - 1) ** 2; w = orta + ((w0 if t < .5 else w1) - orta) * k
        sol.append((x - dy / l * w / 2, y + dx / l * w / 2)); sag.append((x + dy / l * w / 2, y - dx / l * w / 2))
    return [(sol[i], sol[i + 1], sag[i + 1], sag[i]) for i in range(n - 1)]
def duz(a, b, w0, w1=None, orta=None, n=9): return darbe([(a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)) for i in range(n)], w0, w1, orta)
def yay(cx, cy, rx, ry, a0, a1, w0, w1=None, orta=None, n=34):
    return darbe([(cx + rx * cos(radians(a0 + (a1 - a0) * i / (n - 1))), cy + ry * sin(radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)], w0, w1, orta)

def HARF(h, e=0.0):
    """e: dışa büyütme (arka plaka için). Döner: (dörtgenler, genişlik)"""
    k = lambda w: w + 2 * e
    def d(a, b, w0, w1=None, orta=None):
        l = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / l * e, (b[1] - a[1]) / l * e)
        return duz((a[0] - u[0], a[1] - u[1]), (b[0] + u[0], b[1] + u[1]), k(w0), k(w1 or w0), k(orta if orta else min(w0, w1 or w0)))
    def y(cx, cy, rx, ry, a0, a1, w0, w1=None, orta=None):
        g = 0 if abs(a1 - a0) >= 360 else math.degrees(e / rx) * (1 if a1 > a0 else -1)
        return yay(cx, cy, rx, ry, a0 - g, a1 + g, k(w0), k(w1 or w0), k(orta if orta else min(w0, w1 or w0)))
    if h == 'F': return d((.17, 0), (.17, 1.0), .34, .30, .27) + d((.04, .87), (.72, .90), .25, .31, .24) + d((.1, .47), (.60, .49), .21, .27, .21), .74
    if h == 'D': return d((.17, 0), (.17, 1.0), .33, .33, .29) + y(.24, .5, .42, .365, -88, 88, .25, .25, .31), .84
    if h == 'V': return d((.13, 1.0), (.45, .06), .34, .27, .27) + d((.79, 1.0), (.45, .06), .34, .27, .27) + d((.34, .06), (.56, .06), .16), .92
    if h == 'e': return y(.36, .36, .262, .262, -3, 312, .17, .25, .20) + d((.16, .335), (.66, .335), .115), .73
    if h == 'z': return d((.05, .61), (.60, .61), .24, .22, .21) + d((.51, .60), (.14, .12), .24) + d((.06, .105), (.63, .105), .21, .26, .21), .67
    if h == 'a': return y(.33, .355, .22, .24, 0, 360, .235) + d((.58, .0), (.58, .72), .29, .27, .24), .74
    if h == 'v': return d((.10, .72), (.34, .07), .29, .24, .24) + d((.60, .72), (.34, .07), .29, .24, .24) + d((.25, .06), (.43, .06), .14), .70
    if h == 'i': return d((.16, 0), (.16, .70), .30, .28, .26), .32
    if h == 'n': return d((.16, 0), (.16, .72), .30, .29, .26) + y(.36, .40, .215, .21, 172, -4, .23, .26, .25) + d((.575, .42), (.575, 0), .26, .30, .26), .74
    if h == 'o': return y(.37, .36, .245, .24, 0, 360, .25), .74
    if h == 'r': return d((.16, 0), (.16, .72), .31, .29, .26) + y(.40, .36, .25, .245, 160, 62, .22, .30, .24), .60
    if h == 'd': return y(.33, .355, .22, .24, 0, 360, .235) + d((.58, 0), (.58, 1.02), .29, .32, .25), .74
    if h == 's': return y(.31, .505, .185, .135, 25, 268, .21, .2, .2) + y(.31, .215, .20, .14, 92, -155, .2, .22, .21), .62
    raise KeyError(h)

def prizma(dortgenler, derin, z0=0, ad='p'):
    v, f = [], []
    for q in dortgenler:
        i = len(v); v += [(x, y, z0) for x, y in q] + [(x, y, z0 + derin) for x, y in q]
        f += [(i, i + 1, i + 2, i + 3), (i + 7, i + 6, i + 5, i + 4)] + [(i + a, i + 4 + a, i + 4 + (a + 1) % 4, i + (a + 1) % 4) for a in range(4)]
    m = bpy.data.meshes.new(ad); m.from_pydata(v, [], f); m.update(); return m

def yont(o, voksel=.012, tur=10):
    """parçaları tek gövde yapar, köşeleri yumuşatır"""
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voksel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = tur

def harf_nesne(h, e, derin, z0, mal, donus, voksel=.012, tur=10):
    q, w = HARF(h, e); m = prizma(q, derin, z0, h); o = bpy.data.objects.new(h, m); bpy.context.collection.objects.link(o)
    m.materials.append(mal); yont(o, voksel, tur); o.matrix_world = donus; return o, w
