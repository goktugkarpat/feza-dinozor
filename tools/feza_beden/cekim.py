"""Deneme çekimleri (Cycles, ekran kartı)."""
from temel import *
import addon_utils, math
from mathutils import Vector
def hazirla(w=900, h=900, ornek=48):
    addon_utils.enable("cycles"); c = bpy.context.preferences.addons["cycles"].preferences; c.compute_device_type = "OPTIX"; c.get_devices()
    for d in c.devices: d.use = d.type == "OPTIX"
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "GPU"; s.cycles.samples = ornek; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = w, h
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.view_settings.exposure = .25
    d = bpy.data.worlds.new("d"); s.world = d; d.use_nodes = True; d.node_tree.nodes["Background"].inputs[0].default_value = (.62, .74, .80, 1); d.node_tree.nodes["Background"].inputs[1].default_value = .75
    def isik(ad, en, renk, yon, aci):
        l = bpy.data.lights.new(ad, "SUN"); l.energy = en; l.color = renk; l.angle = aci; o = bpy.data.objects.new(ad, l); s.collection.objects.link(o); o.rotation_euler = Vector(y2b(A(*yon))).to_track_quat("-Z", "Y").to_euler()
    isik("gunes", 3.6, (1, .90, .76), (-.55, -.75, -.75), .10); isik("arka", 1.6, (1, .86, .70), (.6, -.35, .9), .2)
def cek(yol, hedef, yon, uzak, fov=28):
    s = bpy.context.scene; k = bpy.data.objects.get("kam")
    if not k: k = bpy.data.objects.new("kam", bpy.data.cameras.new("kam")); s.collection.objects.link(k); s.camera = k
    k.data.angle = math.radians(fov); k.data.clip_start = .01; g = Vector(y2b(A(*hedef))); d = Vector(y2b(birim(A(*yon)))); k.location = g + d * uzak; k.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = yol; bpy.ops.render.render(write_still=True)
def boya(ad, renk, puruz=.5, sss=0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*[(c / 255) ** 2.2 for c in renk], 1); b.inputs["Roughness"].default_value = puruz; return m
def yanyana(yollar, cikti):
    ims = [];
    for y in yollar: i = bpy.data.images.load(y); w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); ims.append(p.reshape(h, w, 4)); bpy.data.images.remove(i)
    p = np.concatenate(ims, 1); i = bpy.data.images.new("yy", p.shape[1], p.shape[0]); i.pixels.foreach_set(p.ravel()); i.filepath_raw = cikti; i.file_format = "PNG"; i.save()
