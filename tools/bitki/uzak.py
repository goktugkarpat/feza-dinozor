"""4. adım (Blender): gerçek ağaç modelini önden çekip uzak ağaç karolarına koyar; ayrıca --onizle ile modellerin resmini çeker.
blender -b --factory-startup -P uzak.py [-- onizle]"""
import bpy, sys, os, math, numpy as np
D = r"C:\Users\gktgk\dino-atolye\bitki" + "\\"; sys.path.append(os.path.dirname(os.path.abspath(__file__))); from karolar import KARO
UZ = {'uzakA': (15.0, 34.0, -.6, 'agacA0'), 'uzakB': (17.0, 35.0, -.6, 'agacB0'), 'uzakC': (11.5, 14.2, -.4, 'agacC0')}
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=D + "bitki.glb"); sc = bpy.context.scene; ob = {o.name: o for o in sc.objects if o.type == "MESH"}
def kur(m, normal):
    t = m.node_tree; img = next(n for n in t.nodes if n.type == "TEX_IMAGE" and n.image.colorspace_settings.name == "sRGB"); out = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL"); e = t.nodes.new("ShaderNodeEmission"); tr = t.nodes.new("ShaderNodeBsdfTransparent"); mx = t.nodes.new("ShaderNodeMixShader")
    if normal:
        g = t.nodes.new("ShaderNodeNewGeometry"); s = t.nodes.new("ShaderNodeSeparateXYZ"); c = t.nodes.new("ShaderNodeCombineXYZ"); bf = t.nodes.new("ShaderNodeMath"); bf.operation = "MULTIPLY_ADD"; bf.inputs[1].default_value = -2; bf.inputs[2].default_value = 1; t.links.new(g.outputs["Backfacing"], bf.inputs[0])
        sv = t.nodes.new("ShaderNodeVectorMath"); sv.operation = "SCALE"; t.links.new(g.outputs["Normal"], sv.inputs[0]); t.links.new(bf.outputs[0], sv.inputs["Scale"]); t.links.new(sv.outputs[0], s.inputs[0]); neg = t.nodes.new("ShaderNodeMath"); neg.operation = "MULTIPLY"; neg.inputs[1].default_value = -1; t.links.new(s.outputs[1], neg.inputs[0])
        t.links.new(s.outputs[0], c.inputs[0]); t.links.new(s.outputs[2], c.inputs[1]); t.links.new(neg.outputs[0], c.inputs[2]); v = t.nodes.new("ShaderNodeVectorMath"); v.operation = "MULTIPLY_ADD"; v.inputs[1].default_value = (.5,) * 3; v.inputs[2].default_value = (.5,) * 3; t.links.new(c.outputs[0], v.inputs[0]); t.links.new(v.outputs[0], e.inputs[0])
    else:
        a = t.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Color"; mu = t.nodes.new("ShaderNodeVectorMath"); mu.operation = "MULTIPLY"; t.links.new(img.outputs[0], mu.inputs[0]); t.links.new(a.outputs[0], mu.inputs[1]); t.links.new(mu.outputs[0], e.inputs[0])
    ma = t.nodes.new("ShaderNodeMath"); ma.operation = "GREATER_THAN"; ma.inputs[1].default_value = .45
    if m.name.startswith("yaprak"): t.links.new(img.outputs[1], ma.inputs[0])
    else: ma.inputs[0].default_value = 1
    t.links.new(ma.outputs[0], mx.inputs[0]); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(e.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
sc.render.engine = "CYCLES"; pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.get_devices(); [setattr(d, "use", True) for d in pr.devices]
sc.cycles.device = "GPU"; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.transparent_max_bounces = 64; sc.render.film_transparent = True; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
cam = bpy.data.cameras.new("k"); co = bpy.data.objects.new("k", cam); sc.collection.objects.link(co); sc.camera = co
print({m.name: [a.name for a in ob['agacA0_y'].data.color_attributes] for m in bpy.data.materials})
if "onizle" in sys.argv:
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = next((n for n in w.node_tree.nodes if n.type == "BACKGROUND"), None); bg.inputs[0].default_value = (.55, .7, .8, 1); bg.inputs[1].default_value = .7; sc.render.film_transparent = False
    for m in bpy.data.materials:  # renk × köşe rengi
        if not m.node_tree: continue
        t = m.node_tree; p = next((n for n in t.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not p: continue
        img = next(n for n in t.nodes if n.type == "TEX_IMAGE" and n.image.colorspace_settings.name == "sRGB"); a = t.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Color"; mu = t.nodes.new("ShaderNodeVectorMath"); mu.operation = "MULTIPLY"; t.links.new(img.outputs[0], mu.inputs[0]); t.links.new(a.outputs[0], mu.inputs[1]); t.links.new(mu.outputs[0], p.inputs["Base Color"])
    x = 0
    for grup, dx in ((("agacA0_g+agacA0_y", "agacB0_g+agacB0_y", "agacC0_g+agacC0_y"), 16), (("agacegr0", "manolya0", "cali0", "sikad0", "genisA0", "genisB0", "egrelti0", "uzun0", "atkuyruk0", "ot0", "basak0", "yosun0", "agacegr1", "cali1", "sikad1", "egrelti1"), 0)):
        for o in ob.values(): o.hide_render = True
        x = 0
        for i, g in enumerate(grup):
            for n in g.split("+"): o = ob[n]; o.hide_render = False; o.location = (i * 16 if dx else (i % 8) * 3.0 + (2.2 if i % 8 > 2 else i % 8), 0 if dx else -(i // 8) * 6, 0)
        s = bpy.data.lights.new("s", "SUN"); s.energy = 4; s.angle = .02; so = bpy.data.objects.new("s", s); so.rotation_euler = (.7, .3, .4); sc.collection.objects.link(so)
        pl = bpy.data.meshes.new("p"); pl.from_pydata([(-60, -60, 0), (90, -60, 0), (90, 60, 0), (-60, 60, 0)], [], [(0, 1, 2, 3)]); po = bpy.data.objects.new("p", pl); sc.collection.objects.link(po)
        cam.lens = 35; co.location = (16, -48, 13) if dx else (11, -19, 6); co.rotation_euler = (math.radians(92), 0, 0) if dx else (math.radians(77), 0, 0); sc.render.resolution_x = 1600; sc.render.resolution_y = 1000; sc.render.filepath = D + ("on_agac.png" if dx else "on_orta.png"); sc.cycles.samples = 32; bpy.ops.render.render(write_still=True)
else:
    cam.type = "ORTHO"; import tempfile
    for tur, normal in (("renk", False), ("normal", True)):
        for m in list(bpy.data.materials):
            if m.node_tree and any(n.type == "TEX_IMAGE" for n in m.node_tree.nodes): kur(m, normal)
        sc.view_settings.view_transform = "Raw" if normal else "Standard"; tuval = np.zeros((4096, 4096, 4), np.float32)
        for k, (W, H, y0, a) in UZ.items():
            for o in ob.values(): o.hide_render = not o.name.startswith(a)
            x, y, w, h = KARO[k]; sc.render.resolution_x = w * 256; sc.render.resolution_y = h * 256; boy = H - y0; cam.ortho_scale = boy; sc.render.pixel_aspect_x = 1; sc.render.pixel_aspect_y = 1
            # yatay oranı ayrı: nesneyi enine ölçekle
            for o in ob.values(): o.scale = ((boy * w / h) / W, 1, 1)
            co.location = (0, -60, y0 + boy / 2); co.rotation_euler = (math.pi / 2, 0, 0); f = D + "_uz.png"; sc.render.filepath = f; bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(f, check_existing=False); im.colorspace_settings.name = "Non-Color"; im.alpha_mode = "STRAIGHT"; px = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(px); px = px.reshape(h * 256, w * 256, 4); tuval[y * 256:(y + h) * 256, x * 256:(x + w) * 256] = px; bpy.data.images.remove(im)
        im = bpy.data.images.new("t", 4096, 4096, alpha=True); im.colorspace_settings.name = "Non-Color"; im.alpha_mode = "STRAIGHT"; im.pixels.foreach_set(tuval.ravel()); im.filepath_raw = D + f"uzak_{tur}.png"; im.file_format = "PNG"; im.save()
