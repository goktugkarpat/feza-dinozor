"""Düğmeler ve el simgesi. blender -b --factory-startup -P dugme.py -- KLASOR [ornek] [ad,ad...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
arg = sys.argv[sys.argv.index('--') + 1:]; KL = arg[0]; ORN = int(arg[1]) if len(arg) > 1 else 48; SEC = arg[2].split(',') if len(arg) > 2 else None
DIK = Matrix.Rotation(radians(90), 4, 'X')
def nesne(q, derin, z0, mal, voksel=.008, tur=14, M=DIK):
    o = bpy.data.objects.new('s', prizma(q, derin, z0)); bpy.context.collection.objects.link(o); o.data.materials.append(mal); yont(o, voksel, tur); o.matrix_world = M; return o
def coklu(p):  # dışbükey çokgen → dörtgenler
    m = (sum(x for x, _ in p) / len(p), sum(y for _, y in p) / len(p)); n = len(p)
    return [(p[i], p[(i + 1) % n], ((p[(i + 1) % n][0] + m[0]) / 2, (p[(i + 1) % n][1] + m[1]) / 2), m) for i in range(n)]
def ucgen(cx, cy, r, aci=0, yu=.26):  # yu: köşe yuvarlaklığı
    y = r * yu; q = r - y * 1.55; P = []
    for a in (0, 120, 240): P += [(cx + q * cos(radians(aci + a)) + y * cos(radians(aci + a + b)), cy + q * sin(radians(aci + a)) + y * sin(radians(aci + a + b))) for b in range(-60, 61, 12)]
    return coklu(P)
def simge(ad):
    if ad in ('oynat', 'devam'): return ucgen(.055, 0, .52)
    if ad == 'duraklat': return duz((-.21, -.36), (-.21, .36), .27) + duz((.21, -.36), (.21, .36), .27)
    if ad == 'yeniden': return yay(0, 0, .31, .31, 65, 350, .155) + ucgen(.12, .315, .25, -8)
    if ad == 'ev': return coklu([(-.47, .02), (.47, .02), (.05, .43), (-.05, .43)]) + duz((-.24, -.36), (-.24, .1), .20) + duz((.24, -.36), (.24, .1), .20) + duz((-.3, .0), (.3, .0), .24)
    h = duz((-.40, 0), (-.18, 0), .27) + coklu([(-.26, -.12), (-.26, .12), (.02, .37), (.02, -.37)])
    if ad == 'ses_acik': return h + yay(.02, 0, .22, .22, -48, 48, .10) + yay(.02, 0, .40, .40, -50, 50, .10)
    return h + duz((.17, -.15), (.45, .15), .11) + duz((.17, .15), (.45, -.15), .11)
RENK = {'oynat': ((.10, .40, .02), (.30, .66, .05)), 'devam': ((.10, .40, .02), (.30, .66, .05)), 'duraklat': ((.10, .40, .02), (.30, .66, .05)), 'yeniden': ((.80, .27, .01), (1, .52, .04)), 'ev': ((.02, .25, .33), (.05, .47, .55)),
        'ses_acik': ((.30, .13, .04), (.52, .27, .10)), 'ses_kapali': ((.16, .14, .12), (.30, .28, .25))}
def isiklar():
    isik('ana', 'AREA', (-3, -4, 5), (0, 0, 0), 300, (1, .92, .8), 1.6); isik('kenar', 'AREA', (4, 2.5, 3), (0, 0, 0), 330, (1, .7, .35), 2); isik('on', 'AREA', (1, -6, 0), (0, 0, 0), 60, (.85, .95, 1), 4); ortam((.6, .72, .8), .5)
def dugme(ad):
    buyuk = ad == 'oynat'; temizle(640 if buyuk else 440, 640 if buyuk else 440, ORN); random.seed(3)
    a, b = RENK[ad]
    # bombeli, yaprak damarlı orta
    m = bpy.data.materials.new('orta'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; bs = n.get('Principled BSDF')
    tc = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], s.inputs[0]); r = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; L.new(s.outputs['Y'], mr.inputs[0]); L.new(mr.outputs[0], r.inputs[0])
    r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].color = (*b, 1); L.new(r.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .34; bs.inputs['Coat Weight'].default_value = .6; bs.inputs['Coat Roughness'].default_value = .12
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48); o = bpy.context.object; o.matrix_world = DIK @ Matrix.Diagonal((.80, .80, .17, 1)); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    t = tas('halka', (.16, .11, .06), (.34, .25, .14), (.60, .47, .29), yosun=.80, olcek=1.5, puruz=.8)
    N = 11
    for i in range(N):  # taşlardan örülü halka
        x0 = i * 360 / N + random.uniform(-3, 3); x1 = (i + 1) * 360 / N - 3.5
        nesne(yay(0, 0, .885, .885, x0, x1, .20 + random.uniform(-.02, .03), .20 + random.uniform(-.02, .03), .23, 14), .30, -.18 + random.uniform(-.02, .03), t, .012, 12)
    nesne(yay(0, 0, .88, .88, 0, 360, .16, n=80), .2, -.22, duz_malzeme('derz', (.03, .035, .015), .9), .02, 4)
    nesne(simge(ad), .13, .12, duz_malzeme('simge', (1, .93, .74), .42, 0, .10, .3), .007, 24)
    if buyuk:
        Y = [yaprak('y1', (.13, .38, .03)), yaprak('y2', (.05, .22, .025)), yaprak('y3', (.28, .50, .05))]
        for i in range(24):
            ac = i * 15 + random.uniform(-4, 4); ic = i % 2
            egrelti(DIK @ Matrix.Translation((0, 0, -.34 - .12 * ic)) @ Matrix.Rotation(radians(ac), 4, 'Z') @ Matrix.Translation((0, .74, 0)), .62 + .13 * ic + random.uniform(-.04, .04), random.choice((-30, 30)), Y[(1, 0, 1, 2)[i % 4]], .42, 13, .10)
    isiklar(); kamera((0, -10, .9), (0, 0, 0), 3.06 if buyuk else 2.12); cek(os.path.join(KL, ad + '.png'))
def el():
    temizle(420, 420, ORN)
    P = []  # (a, b, ra, rb): kapsüller; parmak yukarıyı gösterir
    P += [((-.02, .10, 0), (-.05, .92, .03), .135, .115)]                                      # işaret parmağı
    P += [((.22, .16, .03), (.24, .30, .13), .125, .12), ((.44, .10, .02), (.46, .22, .12), .12, .115), ((.63, .02, 0), (.65, .11, .10), .11, .10)]   # kıvrık parmaklar
    P += [((-.12, -.42, .02), (-.34, -.08, .10), .15, .125), ((-.34, -.08, .10), (-.36, .10, .12), .125, .11)]   # başparmak
    P += [((.05, -.02, 0), (.08, -.42, 0), .22, .24), ((.30, -.02, 0), (.28, -.45, 0), .23, .24), ((.50, -.06, 0), (.42, -.45, 0), .20, .22)]   # ayaya
    bm = []
    for (p, q, ra, rb) in P:
        for i in range(16):
            t = i / 15; bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=ra + (rb - ra) * t, location=Vector(p).lerp(Vector(q), t)); bm.append(bpy.context.object)
    for o in bm: o.select_set(True)
    bpy.context.view_layer.objects.active = bm[0]; bpy.ops.object.join(); o = bpy.context.object; o.data.materials.clear(); o.data.materials.append(duz_malzeme('el', (1, .93, .82), .45, 0, .12, .2)); yont(o, .012, 14)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.matrix_world = DIK @ Matrix.Rotation(radians(14), 4, 'Z')
    # kol ağzı
    k = nesne(duz((-.12, -.80), (.60, -.80), .26), .5, -.25, duz_malzeme('kol', (.30, .62, .06), .5), .02, 26); k.matrix_world = DIK @ Matrix.Rotation(radians(14), 4, 'Z') @ Matrix.Translation((.02, .08, 0))
    isiklar(); kamera((0, -10, .9), (.12, 0, .02), 2.35); cek(os.path.join(KL, 'el.png'))
for ad in SEC or list(RENK) + ['el']: el() if ad == 'el' else dugme(ad)
