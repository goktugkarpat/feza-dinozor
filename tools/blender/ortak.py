"""Blender ortak yardımcılar: iskelet kurma ve GLB → oyun dosyası. Kullanım (komut satırı):
  blender -b --factory-startup -P betik.py      betikte: sys.path.append(".../tools/blender"); import ortak
Eksen: json three.js (x,y,z) → Blender (x,-z,y). GLB dışa aktarımda export_yup=True ile aynı yere döner."""
import base64, json, math, os, bpy
from mathutils import Vector
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def b(p): return Vector((p[0], -p[2], p[1]))
def oku(ad): return json.load(open(os.path.join(KOK, "iskelet", ad + ".json"), encoding="utf-8"))
def kemik_listesi(ad):
    out = []
    for k in oku(ad)["kemikler"]:
        out.append(k)
        if k[0].endswith("_L"):
            ust = k[1][:-2] + "_R" if k[1] and k[1].endswith("_L") else k[1]
            out.append([k[0][:-2] + "_R", ust, [-k[2][0]] + k[2][1:], [-k[3][0]] + k[3][1:]])
    return out
def iskelet_kur(ad):
    """json'dan armature kurar (nesne adı 'iskelet'). Roll: kemiğin yerel X'i dünyanın +X'ine en yakın → bütün ajanlarda AYNI."""
    arm = bpy.data.armatures.new("iskelet"); ob = bpy.data.objects.new("iskelet", arm); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode="EDIT"); eb = {}
    for n, ust, bas, uc in kemik_listesi(ad):
        e = arm.edit_bones.new(n); e.head = b(bas); e.tail = b(uc); eb[n] = e
        y = (e.tail - e.head).normalized(); x = Vector((1, 0, 0)); x = x - y * x.dot(y)
        if x.length < 0.2: x = Vector((0, 0, 1)) - y * y.z
        e.align_roll(x.normalized().cross(y))
        if ust: e.parent = eb[ust]
    bpy.ops.object.mode_set(mode="OBJECT"); return ob
def glb_yaz(yol, secili=None, animasyon=False):
    if secili is not None:
        bpy.ops.object.select_all(action="DESELECT")
        for o in secili: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=yol, export_format="GLB", use_selection=secili is not None, export_yup=True, export_apply=False,
        export_animations=animasyon, export_animation_mode="ACTIONS", export_skins=True, export_morph=True, export_morph_normal=False, export_image_format="JPEG", export_jpeg_quality=88)
def js_yaz(glb, ad):
    """GLB'yi model/<ad>.js yapar (file:// ile de çalışsın diye base64)."""
    v = base64.b64encode(open(glb, "rb").read()).decode(); p = os.path.join(KOK, "model", ad + ".js")
    open(p, "w", encoding="ascii", newline="\n").write('(window.DV_MODEL=window.DV_MODEL||{})["%s"]="%s";\n' % (ad, v)); print("yazildi", p, round(len(v) / 1e6, 2), "MB")
