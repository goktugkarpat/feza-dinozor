"""Blender'da hızlı bakış resimleri"""
import bpy, math
from mathutils import Vector
def v(p): return Vector((p[0], -p[2], p[1]))
ACI = {"yan": ((14, 3.2, -1.0), (0, 3.0, -1.0), 40, (1600, 800)), "uc": ((7.5, 3.0, 9.5), (0, 3.0, .8), 40, (1400, 1000)), "on": ((0.0, 3.6, 13), (0, 3.0, 0), 55, (900, 1000)), "yuz": ((2.6, 5.2, 6.9), (.05, 4.72, 4.25), 45, (1300, 1000)), "yuzyan": ((4.4, 4.75, 4.2), (0, 4.7, 4.2), 55, (1300, 1000)),
       "alt": ((1.6, 1.05, 9.2), (0, 3.6, 2.6), 30, (1200, 1000)), "ayak": ((2.6, 1.2, 2.4), (.6, .55, .1), 40, (1000, 900)), "arka": ((6.5, 4.5, -8.5), (0, 3.0, -.8), 40, (1400, 900)), "goz": ((1.25, 5.05, 4.85), (.33, 4.98, 4.15), 55, (1200, 900)), "govde": ((6.0, 3.2, 1.2), (0, 3.2, .8), 40, (1300, 1100))}
def isik(sert=False):
    s = bpy.context.scene; w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.55, .66, .8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .25 if sert else .55
    for yon, e, r, a in (((9, 9, 5) if sert else (-6, 9, 7), 3.6, (1, .9, .75), 2), ((7, 4, -6), 1.2, (.75, .85, 1), 10)):
        l = bpy.data.lights.new("g", "SUN"); l.energy = e; l.color = r; l.angle = math.radians(a); o = bpy.data.objects.new("g", l); s.collection.objects.link(o); o.rotation_euler = (-v(yon)).to_track_quat("-Z", "Y").to_euler()
def kil(o, renk=(.45, .38, .32)):
    m = bpy.data.materials.new("kil"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*renk, 1); b.inputs["Roughness"].default_value = .55; o.data.materials.clear(); o.data.materials.append(m)
def cek(yol, adlar, motor="BLENDER_EEVEE", olcek=100):
    s = bpy.context.scene; s.render.engine = motor; s.view_settings.view_transform = "AgX"
    if motor == "BLENDER_EEVEE": s.eevee.taa_render_samples = 24; s.eevee.use_raytracing = False
    c = bpy.data.cameras.new("k"); k = bpy.data.objects.new("k", c); s.collection.objects.link(k); s.camera = k
    for a in adlar:
        p, h, mm, (en, boy) = ACI[a]; k.location = v(p); k.rotation_euler = (v(h) - v(p)).to_track_quat("-Z", "Y").to_euler(); c.lens = mm; s.render.resolution_x = en; s.render.resolution_y = boy; s.render.resolution_percentage = olcek
        s.render.filepath = f"{yol}_{a}.png"; bpy.ops.render.render(write_still=True)
