"""renk.png + norm.png → webp (model/dekor.js içine girer)"""
from PIL import Image; import os
A = r"C:\Users\gktgk\dino-atolye\dekor"
for a, k in (("renk", 80), ("norm", 72)): Image.open(f"{A}/{a}.png").save(  # ikisi de 1024; iPad normal dizisini yüklerken 512 yapar
    f"{A}/{a}.webp", quality=k, method=6); print(a, os.path.getsize(f"{A}/{a}.webp") // 1024, "KB")
# yuvadaki kardeş yumurtalar: yavru ajanının yumurta rengi (saydamlık kanalı çatlak bilgisi, alınmaz)
Image.open(r"C:\Users\gktgk\dino-atolye\yavru\yumurta.png").convert("RGBA").convert("RGB").save(f"{A}/yumurta.webp", quality=88, method=6)
