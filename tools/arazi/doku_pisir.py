"""Zemin dokularını sıfırdan üretir (Blender, Cycles): 3 boyutlu yaprak, çakıl, ot... saçılır, tepeden döşenebilir (kenarları birleşen) resim alınır.
  blender -b --factory-startup -P doku_pisir.py -- toprak|ot|kaya|cakil|camur|kum|orman CIKTI_KLASORU [boy]
Çıktı: <ad>_renk.png <ad>_normal.png <ad>_yuk.png <ad>_ao.png"""
import bpy, sys, math, os, random
import numpy as np
from mathutils import Vector, Euler, Matrix
arg = sys.argv[sys.argv.index("--") + 1:]; AD, CIK = arg[0], arg[1]; BOY = int(arg[2]) if len(arg) > 2 else 1024
T = {"toprak": 3.0, "ot": 2.4, "kaya": 6.0, "cakil": 2.4, "camur": 3.0, "kum": 2.6, "orman": 3.0}[AD]   # döşemenin metresi
rnd = random.Random(hash(AD) % 1000 if False else sum(map(ord, AD))); np.random.seed(rnd.randrange(9999))
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
N = 768
def gurultu(us, lo=1, hi=200, tohum=0, sx=1, sy=1):
    """kenarları birleşen gürültü (spektral), ort 0, std 1"""
    r = np.random.RandomState(tohum); f = np.fft.fft2(r.randn(N, N)); k = np.fft.fftfreq(N) * N
    kx, ky = np.meshgrid(k, k); q = np.hypot(kx * sx, ky * sy); g = np.where((q >= lo) & (q <= hi), 1 / np.maximum(q, 1) ** us, 0); a = np.fft.ifft2(f * g).real
    return (a - a.mean()) / a.std()
def yumus(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def voronoi(n, tohum, w=0.0):
    """döşenebilir voronoi: (f1, f2-f1, hücre no)"""
    r = np.random.RandomState(tohum); p = r.rand(n, 2); y, x = np.mgrid[0:N, 0:N] / N
    if w: x = x + w * gurultu(1.6, 1, 30, tohum + 1); y = y + w * gurultu(1.6, 1, 30, tohum + 2)
    f1 = np.full((N, N), 9.0); f2 = f1.copy(); no = np.zeros((N, N), int)
    for i in range(n):
        dx = (x - p[i, 0] + .5) % 1 - .5; dy = (y - p[i, 1] + .5) % 1 - .5; d = np.hypot(dx, dy); m = d < f1
        f2 = np.where(m, f1, np.minimum(f2, d)); no = np.where(m, i, no); f1 = np.where(m, d, f1)
    return f1, f2 - f1, no
def karis(r1, r2, t): t = np.asarray(t)[..., None]; return np.array(r1) * (1 - t) + np.array(r2) * t
# ---- zemin yüzeyi (yükseklik h metre, renk c doğrusal) ----
if AD == "toprak":
    h = 0.012 * gurultu(2.0, 1, 12, 1) + 0.0035 * gurultu(1.2, 10, 120, 2) + 0.0012 * gurultu(.4, 60, 380, 3)
    c = karis((.17, .098, .052), (.29, .18, .098), yumus(-1.4, 1.4, gurultu(1.4, 1, 60, 4))); c *= (1 + .16 * gurultu(.5, 40, 380, 5))[..., None]
elif AD == "ot":
    h = 0.02 * gurultu(2.0, 2, 14, 1) + 0.004 * gurultu(1, 12, 200, 2)
    c = karis((.035, .06, .012), (.09, .13, .03), yumus(-1.2, 1.2, gurultu(1.2, 2, 90, 4)))
elif AD == "kaya":
    f1, k1, n1 = voronoi(13, 5, .035); f1b, k2, n2 = voronoi(46, 9, .03)
    r = np.random.RandomState(4); y, x = np.mgrid[0:N, 0:N] / N; ez = r.rand(26)
    # yatay tabakalar: x = yamaçta yukarı yön; basamaklı katmanlar (tekrar eder)
    kat = 7 * x + .55 * gurultu(2.0, 1, 14, 31) + .09 * gurultu(2.2, 6, 60, 32); kf = kat - np.floor(kat); ki = np.floor(kat).astype(int) % 7; kb = r.rand(7)
    bas = yumus(0, .16, kf) * (1 - .55 * kf) * (.5 + kb[ki]); ince = 31 * x + 1.6 * gurultu(1.9, 1, 20, 33); incf = ince - np.floor(ince)
    h = 0.16 * bas + 0.018 * yumus(0, .3, incf) * (1 - incf * .6) * yumus(-.5, 1, gurultu(1.5, 1, 20, 34)) + 0.06 * ez[n1] * yumus(0, .05, k1) + 0.03 * r.rand(120)[n2] * yumus(0, .02, k2) + 0.04 * gurultu(1.9, 2, 40, 1) + 0.006 * gurultu(1.0, 20, 380, 2, .5, 1)
    k2 = k2 * 1.6 + .02
    c = karis((.20, .185, .16), (.36, .33, .285), yumus(-1.6, 1.6, gurultu(1.3, 1, 90, 4) + (kb[ki] - .5) * 2.2 - (kf < .12) * .8)); c = c * (1 + .1 * gurultu(.4, 60, 380, 6))[..., None]
    c = c * (1 - .55 * (1 - yumus(0, .012, np.minimum(k1, k2 * 1.6))))[..., None]
    pas = yumus(.6, 1.8, gurultu(1.6, 2, 60, 8)); c = c * (1 - .6 * pas[..., None]) + np.array((.34, .22, .12)) * .6 * pas[..., None]
    yos = yumus(.3, 1.5, gurultu(1.5, 2, 80, 12) + .5 * gurultu(.5, 30, 300, 13)); c = c * (1 - .75 * yos[..., None]) + np.array((.10, .145, .035)) * .75 * yos[..., None]; h += .008 * yos
elif AD == "cakil":
    h = 0.01 * gurultu(2.0, 1, 10, 1) + 0.0016 * gurultu(.4, 60, 380, 3); c = karis((.15, .12, .085), (.25, .205, .15), yumus(-1.4, 1.4, gurultu(1, 2, 200, 4)))
elif AD == "camur":
    a = gurultu(2.2, 1, 9, 1); b = gurultu(2.0, 3, 26, 2, 1.6, .7)
    h = 0.030 * a + 0.014 * np.abs(b) + 0.0016 * gurultu(1.4, 12, 120, 7)
    c = karis((.115, .066, .036), (.215, .132, .075), yumus(-1.6, 1.6, gurultu(1.7, 1, 40, 4) + .4 * a)); c *= (1 + .05 * gurultu(.6, 40, 300, 5))[..., None]
elif AD == "kum":
    b = gurultu(2.0, 2, 14, 2); y, x = np.mgrid[0:N, 0:N] / N
    h = 0.010 * gurultu(2.1, 1, 10, 1) + 0.0022 * np.sin(2 * np.pi * (11 * y + 3 * x) + 3.2 * b + 1.2 * gurultu(1.8, 4, 40, 9)) * yumus(-.8, 1.2, gurultu(1.8, 1, 8, 22)) + 0.006 * gurultu(1.7, 3, 50, 23) + 0.0009 * gurultu(.3, 80, 380, 3)
    c = karis((.38, .265, .145), (.56, .42, .25), yumus(-1.5, 1.5, gurultu(1.2, 1, 90, 4))); c *= (1 + .1 * gurultu(.3, 80, 380, 5))[..., None]
elif AD == "orman":   # uzaktan tepeden orman: 3 birim = 60 m
    h = 0.03 * gurultu(2.0, 1, 8, 1); c = karis((.010, .020, .006), (.030, .045, .012), yumus(-1, 1, gurultu(1.2, 2, 90, 4)))
c = np.clip(c, 0.004, 1)
def zemin():
    n = N + 1 + 96; off = 48; i = (np.arange(n) - off); u = i / N * T; X, Y = np.meshgrid(u, u); Z = h[np.ix_(i % N, i % N)]
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); q = np.arange((n - 1) * n).reshape(n - 1, n)[:, :-1].ravel(); f = np.stack([q, q + 1, q + n + 1, q + n], 1)
    me = bpy.data.meshes.new("z"); me.vertices.add(len(v)); me.vertices.foreach_set("co", v.ravel()); me.loops.add(f.size); me.loops.foreach_set("vertex_index", f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4))
    me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    ca = me.color_attributes.new("renk", "FLOAT_COLOR", "POINT"); cc = np.ones((len(v), 4)); cc[:, :3] = c[np.ix_(i % N, i % N)].reshape(-1, 3); ca.data.foreach_set("color", cc.ravel())
    o = bpy.data.objects.new("z", me); S.collection.objects.link(o); o.data.materials.append(malz("zemin")); return o
def hz(x, y): return float(h[int((y % T) / T * N) % N, int((x % T) / T * N) % N])
# ---- malzeme: yayan (ışıksız); kip düğümü çıkışı seçer ----
KIP = []
def malz(ad, renkler=None, cizgi=0.0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    if renkler is None: r = nt.nodes.new("ShaderNodeVertexColor"); r.layer_name = "renk"; renk = r.outputs[0]
    else:
        inf = nt.nodes.new("ShaderNodeObjectInfo"); rp = nt.nodes.new("ShaderNodeValToRGB"); e = rp.color_ramp.elements
        for k, cr in enumerate(renkler):
            el = e[k] if k < 2 else e.new(1); el.position = k / (len(renkler) - 1); el.color = (*cr, 1)
        e_sorted = sorted(zip([k / (len(renkler) - 1) for k in range(len(renkler))], renkler)); 
        for el, (p, cr) in zip(sorted(list(e), key=lambda q: q.position), e_sorted): el.position = p; el.color = (*cr, 1)
        L(inf.outputs["Random"], rp.inputs[0]); tc = nt.nodes.new("ShaderNodeTexCoord"); no = nt.nodes.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 6; L(tc.outputs["Generated"], no.inputs["Vector"])
        mp = nt.nodes.new("ShaderNodeMapRange"); mp.inputs[1].default_value = .3; mp.inputs[2].default_value = .7; mp.inputs[3].default_value = .72; mp.inputs[4].default_value = 1.25; L(no.outputs[0], mp.inputs[0])
        mx = nt.nodes.new("ShaderNodeVectorMath"); mx.operation = "SCALE"; L(rp.outputs[0], mx.inputs[0]); L(mp.outputs[0], mx.inputs["Scale"]); renk = mx.outputs[0]
        va = nt.nodes.new("ShaderNodeVertexColor"); va.layer_name = "renk"; mm = nt.nodes.new("ShaderNodeVectorMath"); mm.operation = "MULTIPLY"; L(renk, mm.inputs[0]); L(va.outputs[0], mm.inputs[1]); renk = mm.outputs[0]
    nr = nt.nodes.new("ShaderNodeVectorMath"); nr.operation = "MULTIPLY_ADD"; nr.inputs[1].default_value = (.5, .5, .5); nr.inputs[2].default_value = (.5, .5, .5); L(geo.outputs["Normal"], nr.inputs[0])
    sp = nt.nodes.new("ShaderNodeSeparateXYZ"); L(geo.outputs["Position"], sp.inputs[0]); hh = nt.nodes.new("ShaderNodeMapRange"); hh.inputs[1].default_value = -.15; hh.inputs[2].default_value = .35; L(sp.outputs[2], hh.inputs[0])
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion"); ao.samples = 16; ao.inputs["Distance"].default_value = .12 if AD != "kaya" else .5
    em = nt.nodes.new("ShaderNodeEmission"); out = nt.nodes.new("ShaderNodeOutputMaterial"); L(em.outputs[0], out.inputs[0])
    KIP.append((nt, em, {"renk": renk, "normal": nr.outputs[0], "yuk": hh.outputs[0], "ao": ao.outputs["AO"]})); return m
def nesne(ad, v, f, vr=None, mat=None, duz=True):
    me = bpy.data.meshes.new(ad); me.from_pydata(v, [], f); me.update(); ca = me.color_attributes.new("renk", "FLOAT_COLOR", "POINT")
    ca.data.foreach_set("color", np.array([(*(x if hasattr(x, "__len__") else (x, x, x)), 1) for x in (vr or [1] * len(v))], float).ravel())
    if duz: me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    me.materials.append(mat); return me
def yaprak(L, W, uc, kiv, buk, loblu=0, mat=None):
    """kıvrık yaprak; loblu>0 kenar dalgası"""
    v, f, r = [], [], []; n = 14; k = 4
    for i in range(n + 1):
        t = i / n; w = W * (math.sin(math.pi * t ** uc) ** .8) * (1 + loblu * math.sin(t * 26)) + .0015
        for j in range(-k, k + 1):
            s = j / k; v.append((s * w, (t - .5) * L, buk * L * (t - .5) ** 2 * 2 + kiv * w * s * s + .0025 * math.cos(s * 9 + t * 40) * (abs(s) > .1)))
            r.append(.62 if j == 0 else 1.0 - .13 * (math.sin(t * 44 - abs(s) * 5) > .75) - .18 * (abs(s) > .8))
    m = 2 * k + 1
    for i in range(n):
        for j in range(m - 1): a = i * m + j; f.append((a, a + 1, a + m + 1, a + m))
    return nesne("y", v, f, r, mat)
def egrelti(L, mat, ad=16):
    """kuru/yeşil eğrelti dalı"""
    v, f, r = [], [], []
    for i in range(ad):
        t = (i + 1) / (ad + 1); w = L * .30 * math.sin(math.pi * min(1, t * .8 + .22)) * (1.05 - t * .5)
        for s in (-1, 1):
            b = len(v); y = (t - .5) * L
            v += [(0, y - L * .018, .004), (s * w * .5, y + w * .18 - L * .02, .012), (s * w, y + w * .42, .0), (s * w * .5, y + w * .18 + L * .025, .010), (0, y + L * .018, .004)]; r += [.7, 1, 1.1, .95, .7]
            f.append((b, b + 1, b + 3, b + 4)); f.append((b + 1, b + 2, b + 3))
    b = len(v); v += [(-.003, -.6 * L, .004), (.003, -.6 * L, .004), (.001, .5 * L, .008), (-.001, .5 * L, .008)]; r += [.5] * 4; f.append((b, b + 1, b + 2, b + 3)); return nesne("e", v, f, r, mat, False)
def cubuk(L, R, eg, mat, n=9, k=7, yan=True):
    v, f, r = [], [], []; rr = random.Random(int(L * 1e4)); ph = rr.random() * 6
    for i in range(n + 1):
        t = i / n; rad = R * (1 - .55 * t) * (1 + .18 * math.sin(i * 2.3))
        for j in range(k): a = j / k * 2 * math.pi; v.append((eg * L * math.sin(t * 3 + ph) * .2 + rad * math.cos(a), (t - .5) * L, rad * math.sin(a) + R)); r.append(.8 + .3 * rr.random())
    for i in range(n):
        for j in range(k): a = i * k + j; b = i * k + (j + 1) % k; f.append((a, b, b + k, a + k))
    return nesne("c", v, f, r, mat)
def tas(mat, tohum, yassi=.6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1); o = bpy.context.object; r = np.random.RandomState(tohum); co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    d = np.ones(len(co))
    for i in range(14): k = r.randn(3); k /= np.linalg.norm(k); d = np.minimum(d, (.72 + .3 * r.rand()) / np.maximum(co @ k, .2) * .35 + d * .65)
    for i in range(6): d += .03 * np.sin(co @ (r.randn(3) * 3) + r.rand() * 6)
    co = co * d[:, None] * np.array([1, .72 + .25 * r.rand(), yassi]); me = o.data.copy(); bpy.data.objects.remove(o); me.vertices.foreach_set("co", co.ravel()); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    ca = me.color_attributes.new("renk", "FLOAT_COLOR", "POINT"); dm = .9 + .12 * np.sin(co @ (r.randn(3) * 5)) + .05 * r.randn(len(co)); ca.data.foreach_set("color", np.concatenate([np.repeat(dm[:, None], 3, 1), np.ones((len(co), 1))], 1).ravel()); me.materials.clear(); me.materials.append(mat); return me
def ot(L, W, eg, mat, n=6):
    v, f, r = [], [], []
    for i in range(n + 1):
        t = i / n; w = W * (1 - t ** 1.6) + .0004; a = eg * t; y = L * (math.sin(a) / eg if eg else t); z = L * ((1 - math.cos(a)) / eg if eg else 0)
        v += [(-w, z, y), (0, z - w * .5, y), (w, z, y)]; r += [(.45 + .75 * t) * q for q in (.9, 1.12, .9)]
    for i in range(n): a = i * 3; f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    return nesne("o", v, f, r, mat)
def koy(me, x, y, z, rot, s):
    """kenara taşan parçayı karşı kenara da koyar → döşeme birleşir"""
    x %= T; y %= T; p = .32; dd = rnd.random()
    for ax in (-T, 0, T):
        for ay in (-T, 0, T):
            if -p < x + ax < T + p and -p < y + ay < T + p:
                o = bpy.data.objects.new("n", me); o.location = (x + ax, y + ay, z); o.rotation_euler = rot; o.scale = (s, s, s) if not hasattr(s, "__len__") else s
                S.collection.objects.link(o)
R = rnd.random; U = rnd.uniform
def sac(mler, n, zf, sr, egim=.25, yog=None, zorta=0.0):
    for i in range(n):
        while True:
            x, y = R() * T, R() * T
            if yog is None or R() < yog[int(y / T * N) % N, int(x / T * N) % N]: break
        koy(rnd.choice(mler), x, y, hz(x, y) + zf + U(0, zorta), (U(-egim, egim), U(-egim, egim), R() * 6.283), U(*sr))
if AD == "toprak":
    kuru = malz("kuru", [(.30, .13, .035), (.42, .22, .06), (.20, .085, .035), (.50, .30, .10), (.33, .10, .03), (.24, .15, .06), (.30, .27, .07)]); es = malz("es", [(.16, .10, .05), (.26, .17, .085), (.10, .065, .04)]); ks = malz("ks", [(.24, .22, .19), (.34, .30, .24), (.17, .14, .12)]); fe = malz("fe", [(.30, .16, .05), (.20, .17, .05), (.38, .24, .09)])
    Yp = [yaprak(U(.07, .13), U(.018, .034), U(.65, 1.1), U(.1, 1.1), U(.1, .9), U(0, .12), kuru) for _ in range(12)]; E = [egrelti(U(.18, .32), fe) for _ in range(4)]; C = [cubuk(U(.08, .3), U(.002, .006), U(.2, 1), es) for _ in range(8)]; K = [tas(ks, i) for i in range(6)]
    yo = yumus(-.6, 1.5, gurultu(1.5, 1, 14, 21)) * .95 + .05
    sac(K, 1500, -.002, (.003, .013)); sac(K, 26, -.004, (.018, .034)); sac(Yp, 760, .004, (.45, 1.1), .35, yo * .6 + .4, .012); sac(E, 20, .008, (.7, 1.1), .12, None, .008); sac(C, 190, .002, (.6, 1.2), .05, yo)
elif AD == "ot":
    y1 = malz("y1", [(.10, .20, .02), (.17, .28, .035), (.06, .14, .02), (.24, .33, .05), (.13, .25, .03)]); y2 = malz("y2", [(.09, .20, .04), (.15, .27, .05), (.07, .16, .05)]); kr = malz("kr", [(.36, .22, .07), (.25, .12, .04)]); ys = malz("ys", [(.12, .20, .025), (.20, .28, .04)]); ci = malz("ci", [(.75, .72, .62), (.80, .66, .25)])
    O = [ot(U(.05, .12), U(.0022, .0045), U(.5, 1.9), y1) for _ in range(16)]; Yo = [ot(U(.014, .03), U(.0018, .003), U(.2, 1.4), ys, 3) for _ in range(6)]
    yv = yaprak(.030, .013, .7, .4, .2, 0, y2); yo = yumus(-1.2, .8, gurultu(1.4, 2, 16, 21)) * .9 + .1
    sac(Yo, 11000, -.002, (.7, 1.4), .7, 1.1 - yo); sac(O, 9000, -.004, (.6, 1.15), .5, yo)
    for i in range(330):   # üçlü yonca
        x, y = R() * T, R() * T; z = hz(x, y) + U(.03, .06); a0 = R() * 6.28; s = U(.7, 1.3)
        for q in range(3): a = a0 + q * 2.094; koy(yv, x - math.sin(a) * .015 * s, y + math.cos(a) * .015 * s, z, (U(-.1, .25), U(-.1, .1), a), s)
    sac([egrelti(U(.14, .24), y2, 14) for _ in range(4)], 26, .055, (.7, 1.1), .25, yo); sac([yaprak(U(.05, .09), .02, .8, .6, .5, .05, kr) for _ in range(5)], 34, .045, (.6, 1), .5)
elif AD == "cakil":
    k = malz("k", [(.20, .19, .175), (.36, .33, .29), (.28, .20, .14), (.13, .125, .12), (.42, .38, .31), (.24, .25, .22), (.33, .25, .17)]); K = [tas(k, i, U(.45, .7)) for i in range(14)]
    # büyükten küçüğe, üst üste binmeden
    kn = []
    for n, a, b in ((70, .06, .115), (420, .028, .055), (2400, .011, .026)):
        for i in range(n):
            for dene in range(14):
                x, y, s = R() * T, R() * T, U(a, b)
                if all(((x - q[0] + T / 2) % T - T / 2) ** 2 + ((y - q[1] + T / 2) % T - T / 2) ** 2 > ((s + q[2]) * .72) ** 2 for q in kn): kn.append((x, y, s)); koy(rnd.choice(K), x, y, hz(x, y) + s * .1, (U(-.2, .2), U(-.2, .2), R() * 6.28), s); break
    sac(K, 7000, -.001, (.003, .009))
elif AD == "camur":
    k = malz("k", [(.20, .15, .11), (.14, .10, .07)]); K = [tas(k, i) for i in range(6)]; sac(K, 60, -.006, (.006, .018)); es = malz("es", [(.13, .08, .04), (.2, .12, .05)]); sac([cubuk(U(.06, .16), .003, .6, es) for _ in range(4)], 14, -.002, (.7, 1)); sac([yaprak(U(.05, .09), .02, .8, .1, .1, .05, es) for _ in range(4)], 20, .001, (.7, 1), .05)
elif AD == "kum":
    sm = malz("sm", [(.60, .44, .18), (.70, .55, .26), (.46, .31, .12), (.52, .45, .18)]); kr = malz("kr", [(.40, .22, .08), (.50, .32, .12)]); ks = malz("ks", [(.38, .32, .25), (.50, .43, .33)])
    C = [cubuk(U(.08, .24), U(.0014, .0028), U(.1, 1.2), sm, 9, 5) for _ in range(12)]; yo = yumus(-.9, 1.4, gurultu(1.5, 1, 12, 21)) * .95 + .05
    sac([tas(ks, i) for i in range(6)], 500, -.002, (.003, .012)); sac(C, 1500, .001, (.6, 1.3), .07, yo, .012); sac([yaprak(U(.05, .1), .018, .8, .6, .5, .05, kr) for _ in range(6)], 40, .004, (.6, 1), .3, yo); sac([egrelti(U(.16, .26), kr) for _ in range(3)], 7, .006, (.7, 1), .1, yo)
elif AD == "orman":
    g1 = malz("g1", [(.055, .115, .018), (.10, .17, .028), (.035, .085, .018), (.15, .20, .035), (.07, .14, .03), (.19, .20, .045)]); g2 = malz("g2", [(.030, .070, .024), (.045, .095, .030), (.024, .055, .022)]); g3 = malz("g3", [(.34, .20, .05), (.40, .16, .13), (.30, .27, .06)])
    def tac(mat, tohum):   # yuvarlak taç: üst üste yaprak topakları
        rr = random.Random(tohum); v, f, rk = [], [], []
        for b in range(26):
            a = rr.random() * 6.283; q = rr.random() ** .6; cx, cy, cz = math.cos(a) * q * .75, math.sin(a) * q * .75, .95 * math.sqrt(max(0, 1 - q * q * .8)) * .8; rad = rr.uniform(.24, .40); o = len(v); n, k = 7, 12; to = rr.uniform(.8, 1.2)
            for i in range(n + 1):
                for j in range(k):
                    t, p = i / n * math.pi * .62, j / k * 6.283; w = rad * (1 + .16 * math.sin(p * 5 + b) * math.sin(t * 7 + b) + .10 * rr.uniform(-1, 1)); v.append((cx + w * math.sin(t) * math.cos(p), cy + w * math.sin(t) * math.sin(p), cz + w * math.cos(t))); rk.append(to * (.62 + .5 * math.cos(t)) * rr.uniform(.85, 1.15))
            for i in range(n):
                for j in range(k): f.append((o + i * k + j, o + (i + 1) * k + j, o + (i + 1) * k + (j + 1) % k, o + i * k + (j + 1) % k))
        return nesne("t", v, f, rk, mat)
    def cam_(mat, tohum):  # iğne yapraklı: katlı yıldızlar
        rr = random.Random(tohum); v, f, rk = [], [], []
        for kat in range(9):
            z = .25 + kat * .26; R0 = 1.0 * (1 - kat / 9.3); n = 13; fz = rr.random() * 6
            for j in range(n):
                a = fz + j / n * 6.283 + rr.uniform(-.12, .12); L = R0 * rr.uniform(.8, 1.12); w = .17 * R0 + .03; o = len(v); ca, sa = math.cos(a), math.sin(a)
                v += [(0, 0, z + .16), (ca * L * .55 - sa * w, sa * L * .55 + ca * w, z + .02), (ca * L, sa * L, z - .14), (ca * L * .55 + sa * w, sa * L * .55 - ca * w, z + .02)]; rk += [.55, .95, 1.35, .95]; f += [(o, o + 3, o + 2), (o, o + 2, o + 1)]
        return nesne("k", v, f, rk, mat)
    TT = [tac(g1, i) for i in range(9)] + [tac(g3, 40)]; KK = [cam_(g2, i) for i in range(4)]; yo = gurultu(1.6, 1, 8, 21); kn = []
    for a, b, n in ((.17, .25, 210), (.10, .16, 420), (.06, .10, 900)):
        for i in range(n):
            for dene in range(20):
                x, y, s = R() * T, R() * T, U(a, b)
                if all(((x - q[0] + T / 2) % T - T / 2) ** 2 + ((y - q[1] + T / 2) % T - T / 2) ** 2 > ((s + q[2]) * .74) ** 2 for q in kn):
                    kn.append((x, y, s)); c_ = yo[int(y / T * N) % N, int(x / T * N) % N] > .75; me = rnd.choice(KK) if c_ else (TT[9] if R() < .035 else rnd.choice(TT[:9]))
                    koy(me, x, y, hz(x, y) - .02 + U(0, .05), (U(-.08, .08), U(-.08, .08), R() * 6.28), (s, s, s * (.62 if c_ else .8))); break
zemin()
cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = T; co = bpy.data.objects.new("c", cam); co.location = (T / 2, T / 2, 3); S.collection.objects.link(co); S.camera = co
S.render.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "OPTIX"; p.get_devices()
for d in p.devices: d.use = d.type == "OPTIX"
S.cycles.device = "GPU"; S.cycles.use_denoising = False; S.cycles.max_bounces = 0; S.cycles.pixel_filter_type = "BLACKMAN_HARRIS"; S.cycles.filter_width = 1.2
S.render.resolution_x = S.render.resolution_y = BOY; S.render.resolution_percentage = 100; S.view_settings.view_transform = "Raw"; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_depth = "16"; S.render.image_settings.color_mode = "RGB"
for kip in ("renk", "normal", "yuk", "ao"):
    for nt, em, c_ in KIP:
        for l in list(em.inputs[0].links): nt.links.remove(l)
        nt.links.new(c_[kip], em.inputs[0])
    S.cycles.samples = 96 if kip != "ao" else 64; S.render.filepath = os.path.join(CIK, f"{AD}_{kip}.png"); bpy.ops.render.render(write_still=True)
print("BITTI", AD, len(bpy.data.objects))
