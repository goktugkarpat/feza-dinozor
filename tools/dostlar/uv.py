"""Blender: yarım ağa UV açar (az parça, büyütülmüş ölçüde: başta doku daha sık)."""
import bpy, sys, numpy as np
g = sys.argv[-1]; d = np.load(g + "/uvg.npz"); V, I = d["V"], d["I"]; bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new("g"); me.from_pydata([tuple(map(float, p)) for p in V], [], [tuple(map(int, f)) for f in I]); ob = bpy.data.objects.new("g", me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True); me.uv_layers.new(name="UVMap")
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=np.radians(75), island_margin=.004, area_weight=0.4); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=.005); bpy.ops.object.mode_set(mode="OBJECT")
U = np.zeros(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", U); U = U.reshape(-1, 2); L = np.array([list(p.loop_indices) for p in me.polygons]); K = np.array([list(p.vertices) for p in me.polygons])
assert (K == I).all(); np.savez(g + "/uvc.npz", UV=U[L]); print("UVTAMAM", U.min(0), U.max(0))
