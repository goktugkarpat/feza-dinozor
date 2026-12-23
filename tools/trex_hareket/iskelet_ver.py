"""Blender: ortak.iskelet_kur('trex') iskeletini mesh'siz GLB olarak verir; klipler.py dinlenme duruşunu buradan okur.
blender -b --factory-startup -P iskelet_ver.py -- CIKTI.glb"""
import sys, os, bpy
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender")); import ortak
bpy.ops.wm.read_factory_settings(use_empty=True)
ob = ortak.iskelet_kur("trex"); ortak.glb_yaz(sys.argv[-1], [ob])
