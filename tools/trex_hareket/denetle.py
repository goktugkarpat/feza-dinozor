"""Klip denetimi: dönüş hızı / ani sıçrama, döngü kapanışı, başlangıç-bitiş duruşunun 'bekle'ye uzaklığı. python denetle.py"""
import klipler as K, numpy as np
for f in K.HEPSI: f()
def yerel(s):
    R, P = s.fk(); return {b: (np.swapaxes(R[K.isk.ust[b]], -1, -2) @ R[b] if K.isk.ust[b] else R[b]) for b in K.isk.ad}, P
def aci(A, B): return np.degrees(np.arccos(np.clip((np.einsum("...ij,...ij->...", A, B) - 1) / 2, -1, 1)))
B0, _ = yerel(K.KLIP["bekle"]); say = lambda b: not b.startswith(("kapak", "goz", "burun"))
for ad, s in K.KLIP.items():
    L, P = yerel(s); hiz = {b: aci(L[b][1:], L[b][:-1]) / s.dt for b in L if say(b)}
    iv = {b: np.abs(np.diff(v)).max() for b, v in hiz.items()}; h = sorted(hiz, key=lambda b: -hiz[b].max())[:3]; i = sorted(iv, key=lambda b: -iv[b])[:3]; mes = ""
    if s.dongu:
        d = max((aci(L[b][0], L[b][-1]).max(), b) for b in L); v0 = max((float(np.abs(aci(L[b][1], L[b][0]) - aci(L[b][-1], L[b][-2])) / s.dt), b) for b in L if say(b)); mes = "kapanis %.2f derece, hiz farki %.0f/sn %s" % (d[0], v0[0], v0[1])
    else:
        for nm, k in (("bas", 0), ("son", -1)): q = max((float(aci(L[b][k], B0[b][0])), b) for b in L if say(b)); mes += " %s-bekle farki %.0f %s" % (nm, q[0], q[1])
    print("%-9s hizli: %s | sicrama: %s |%s" % (ad, ", ".join("%s %.0f@%.2f" % (b, hiz[b].max(), hiz[b].argmax() * s.dt) for b in h), ", ".join("%s %.0f@%.2f" % (b, iv[b], np.abs(np.diff(hiz[b])).argmax() * s.dt) for b in i), mes))
