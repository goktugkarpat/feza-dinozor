"""Blender çıktılarını kırpar ve icons/arayuz/*.webp yapar: python paketle.py KAYNAK_KLASOR"""
import sys, os
from PIL import Image
kay = sys.argv[1]; hed = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "icons", "arayuz"); os.makedirs(hed, exist_ok=True)
for ad in "logo oynat devam duraklat yeniden ev ses_acik ses_kapali el".split():
    i = Image.open(os.path.join(kay, ad + ".png")).convert("RGBA")
    if ad in ("logo", "el"):
        k = i.getchannel("A").point(lambda a: 255 if a > 6 else 0).getbbox()
        if ad == "logo": m = max(0, min(k[0], i.width - k[2]) - 4); k = (m, max(0, k[1] - 4), i.width - m, min(i.height, k[3] + 4))
        i = i.crop(k)
    if ad == "duraklat": i = i.resize((224, 224), Image.LANCZOS)
    i.save(os.path.join(hed, ad + ".webp"), quality=88, method=6, alpha_quality=90); print(ad, i.size, os.path.getsize(os.path.join(hed, ad + ".webp")) // 1024, "KB")
# yükleme yumurtası: katmanlar + çatlakların yerleri (src/acilis.js içindeki CATLAK satırı)
import json, re
if os.path.exists(os.path.join(kay, "yum", "catlak.json")):
    for ad in "arka tam ic goz on kapak once".split():
        y = os.path.join(hed, "yum_" + ad + ".webp"); Image.open(os.path.join(kay, "yum", ad + ".png")).convert("RGBA").save(y, quality=84, method=6, alpha_quality=88); print("yum_" + ad, os.path.getsize(y) // 1024, "KB")
    c = json.load(open(os.path.join(kay, "yum", "catlak.json"))); js = os.path.join(hed, "..", "..", "src", "acilis.js"); s = open(js, encoding="utf-8").read()
    yol = {k: "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in p) for k, p in c.items()}
    s = re.sub(r"var CATLAK = .*?;", lambda _: "var CATLAK = " + json.dumps(yol) + ";", s, count=1); open(js, "w", encoding="utf-8", newline="\n").write(s)
