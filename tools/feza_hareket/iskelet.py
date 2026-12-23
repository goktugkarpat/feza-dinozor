"""Blender: ortak iskeleti kurar, animasyonsuz GLB olarak atölyeye yazar (hareket.py bunun üstüne klipleri ekler).
  blender -b --factory-startup -P tools/feza_hareket/iskelet.py"""
import os, sys
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender"))
import bpy, ortak
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
ob = ortak.iskelet_kur("feza")
c = r"C:\Users\gktgk\dino-atolye\feza_hareket"; os.makedirs(c, exist_ok=True)
ortak.glb_yaz(os.path.join(c, "iskelet.glb"), [ob])
