"""Pişmiş zemin dokularını oyun dosyasına çevirir:  python paketle.py DOKU_KLASORU  → model/arazi.js
katman i: renk = sRGB webp (karartma içine işlenmiş), detay = gri webp, üst üste 3 kare [normal x | normal y | yükseklik]"""
import sys, io, os, base64, subprocess, json
import numpy as np
from PIL import Image
D = sys.argv[1]; KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); N = 1024
AD = ["toprak", "ot", "kaya", "cakil", "camur", "kum", "orman"]
def oku(a, k):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{D}/{a}_{k}.png", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-"], capture_output=True).stdout
    return np.frombuffer(b, "<u2").reshape(N, N, 3).astype(np.float32) / 65535
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, "WEBP", quality=q, method=6); return b.getvalue()
def genis(a, n):  # döşenebilir çok geniş yumuşatma (en düşük n dalga)
    f = np.fft.fft2(a); k = np.fft.fftfreq(N) * N; q = np.hypot(*np.meshgrid(k, k)); return np.fft.ifft2(f * np.exp(-(q / n) ** 2)).real
out, top = [], 0
for a in AD:
    c, n, h, ao = oku(a, "renk"), oku(a, "normal") * 2 - 1, oku(a, "yuk")[..., 0], oku(a, "ao")[..., 0]
    c = c * (0.38 + 0.62 * ao[..., None])
    l = c.mean(-1); c = c * np.clip((l.mean() / genis(l, 2.5)) ** {"kaya": .5, "orman": .9}.get(a, .75), .5, 2)[..., None]   # tekrarı ele veren büyük lekeleri azalt
    s = np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-6, 1) ** (1 / 2.4) - .055); s = np.clip(s, 0, 1)
    lo, hi = np.percentile(h, [1, 99]); h = np.clip((h - lo) / (hi - lo), 0, 1)
    r = webp((s * 255 + .5).astype(np.uint8), 84 if a != "camur" else 80)
    g = np.vstack([np.clip(n[..., 0] * .5 + .5, 0, 1), np.clip(n[..., 1] * .5 + .5, 0, 1), h]); d = webp((g * 255 + .5).astype(np.uint8), 70)
    print(a, len(r) // 1024, len(d) // 1024, "KB ort", c.reshape(-1, 3).mean(0).round(3)); top += len(r) + len(d)
    out.append({"ad": a, "renk": base64.b64encode(r).decode(), "detay": base64.b64encode(d).decode()})
p = os.path.join(KOK, "model", "arazi.js"); open(p, "w", newline="\n").write('(window.DV_MODEL=window.DV_MODEL||{}).arazi=' + json.dumps(out, separators=(",", ":")) + ";\n"); print("toplam MB", top / 1e6, os.path.getsize(p) / 1e6)
