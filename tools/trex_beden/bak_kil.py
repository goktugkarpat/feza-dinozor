import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, heykel, bak
ar = sys.argv[sys.argv.index("--") + 1:]; h = float(ar[0]); adlar = ar[1].split(",")
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
g = heykel.kur(h); V, Q = heykel.ag(g); print("ag", len(V), len(Q)); import numpy as np, parca
T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.stack([sum(np.bincount(T[:, i], n[:, a], len(V)) for i in range(3)) for a in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; V = heykel.ayrinti(V, N)
for A, Fc, kem, tur in parca.disler() + parca.pence_hepsi() + parca.kapak():
    for s in (1, -1):
        me = bpy.data.meshes.new(tur); me.from_pydata([(p[0] * s, -p[2], p[1]) for p in A], [], [f if s > 0 else f[::-1] for f in Fc]); q = bpy.data.objects.new(tur, me); bpy.context.scene.collection.objects.link(q); bak.kil(q, (.2, .15, .1) if tur != "kapak" else (.45, .38, .32)); me.shade_smooth()
o = heykel.blender_ag("ham", V, Q); bak.kil(o); bak.isik(True)
import numpy as np
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=heykel.GOZ_R, location=bak.v(heykel.GOZ)); bak.kil(bpy.context.object, (.05, .03, .02)); bpy.ops.object.shade_smooth()
bak.cek(r"C:\Users\gktgk\dino-atolye\modeller\trex_beden\kil", adlar, olcek=70)
