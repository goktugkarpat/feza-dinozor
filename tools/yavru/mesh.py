"""Blender: sekil.py'deki biçimden az üçgenli yarım gövde + UV çıkarır → dino-atolye/yavru/govde.npz
  blender -b --factory-startup -P tools/yavru/mesh.py"""
import sys, os, bpy, bmesh, numpy as np, openvdb
sys.path.append(os.path.dirname(os.path.abspath(__file__))); import sekil as S
CIK = os.path.join(os.path.expanduser("~"), "dino-atolye", "yavru"); HEDEF = int(os.environ.get("UCGEN", "4300")); h = .0014
o = np.array([-.112, -.006, -.325]); n = np.ceil((np.array([.112, .460, .310]) - o) / h).astype(int); o[0] = -h * round(.112 / h); n[0] = 2 * round(.112 / h) + 1
g = np.stack(np.meshgrid(*[o[i] + h * np.arange(n[i]) for i in range(3)], indexing="ij"), -1); D = np.concatenate([S.sdf(g[i:i + 16]) for i in range(0, n[0], 16)]).astype(np.float32)
v = openvdb.FloatGrid(1.0); v.copyFromArray(np.clip(D / h, -4, 4)); P, T, Q = v.convertToPolygons(0.0, 0.0); P = P * h + o; print("ham", len(P), len(Q), "alt-ust", P.min(0), P.max(0))
F = [tuple(int(i) for i in f) for f in Q] + [tuple(int(i) for i in f) for f in T]
bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new("g"); me.from_pydata([(p[0], -p[2], p[1]) for p in P], [], F); ob = bpy.data.objects.new("g", me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
# yüz ve ayaklarda daha çok üçgen: grup ağırlığı
vg = ob.vertex_groups.new(name="w"); yz = np.clip(1 - .85 * S.yum(.29, .31, P[:, 1]) * S.yum(.12, .17, P[:, 2]) - .55 * S.yum(.06, .04, P[:, 1]) - .5 * S.yum(.20, .18, P[:, 1]) * S.yum(.12, .13, P[:, 2]), .1, 1)
for a in np.unique(np.round(yz, 1)): vg.add([int(i) for i in np.nonzero(np.round(yz, 1) == a)[0]], float(a), "REPLACE")
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT")
tri = sum(len(p.vertices) - 2 for p in me.polygons); m = ob.modifiers.new("d", "DECIMATE"); m.ratio = HEDEF / tri; m.vertex_group = "w"; m.vertex_group_factor = 3.0; m.use_symmetry = True; m.symmetry_axis = "X"; m.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier="d"); print("ucgen", len(me.polygons))
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=.0006, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
for w in bm.verts:
    if abs(w.co.x) < .0008: w.co.x = 0
bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=np.radians(72), island_margin=.004, area_weight=0.3)
bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=.006); bpy.ops.object.mode_set(mode="OBJECT")
V = np.array([(w.co.x, w.co.z, -w.co.y) for w in me.vertices]); U = np.array([l.uv for l in me.uv_layers.active.data]); L = np.array([[i for i in p.loop_indices] for p in me.polygons]); I = np.array([list(p.vertices) for p in me.polygons])
np.savez(os.path.join(CIK, "govde.npz"), V=V, I=I, UV=U[L]); print("yarim", len(V), len(I), "uv", U.min(0), U.max(0))
