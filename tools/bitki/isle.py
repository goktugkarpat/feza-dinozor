"""2. adım (düz python): 4096 ham → 2048 renk+alfa, 1024 normal; kabuk dokusunu üretir. python isle.py"""
import numpy as np, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None; D = r"C:\Users\gktgk\dino-atolye\bitki" + "\\"
def ac(f): return np.asarray(Image.open(D + f).convert("RGBA")).astype(np.float32) / 255
def yari(a): return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
def doldur(rgb, a):  # saydam yerlere komşu rengi yay (mip kenarında koyu/ak hale olmasın)
    yig = [(rgb * a[..., None], a)]
    while yig[-1][0].shape[0] > 1: yig.append((yari(yig[-1][0]), yari(yig[-1][1])))
    r = yig[-1][0] / np.maximum(yig[-1][1], 1e-6)[..., None]
    for p, w in reversed(yig[:-1]): r = np.repeat(np.repeat(r, 2, 0), 2, 1); k = np.clip(w * 4, 0, 1)[..., None]; r = r * (1 - k) + p / np.maximum(w, 1e-6)[..., None] * k
    return r
def lin(c): return np.where(c < .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c < .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def yaz(a, f, **k): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(D + f, **k)
def atlas():
    r, n = ac("renk_ham.png"), ac("normal_ham.png")
    for f, i in (("uzak_renk.png", r), ("uzak_normal.png", n)):
        if os.path.exists(D + f): u = ac(f); m = u[..., 3:] > 0; i[:] = np.where(m, u, i)
    a = yari(r[..., 3]); c = yari(lin(r[..., :3]) * r[..., 3:]) / np.maximum(a, 1e-5)[..., None]; c = doldur(c, a)
    g = (c * [.25, .65, .1]).sum(-1, keepdims=True); yesil = np.clip((c[..., 1:2] - np.maximum(c[..., :1], c[..., 2:])) / np.maximum(c[..., 1:2], 1e-4) * 3, 0, 1)
    c = c * (1 - yesil * .16) + g * yesil * .16  # yeşilin plastik doygunluğunu kır
    yaz(np.concatenate([srgb(c), a[..., None]], -1), "renk.webp", quality=88, alpha_quality=90, method=6, exact=True)
    v = yari(yari((n[..., :3] * 2 - 1) * n[..., 3:])); a4 = yari(yari(n[..., 3])); v = doldur(v / np.maximum(a4, 1e-5)[..., None], a4); v[..., 2] = np.maximum(v[..., 2], .15); v /= np.linalg.norm(v, axis=-1, keepdims=True)
    yaz(v * .5 + .5, "normal.webp", quality=90, method=6)
def gur(N, fx, fy, s, tip=1.6):  # döşenebilir gürültü: fx,fy = karodaki yinelenme
    R = np.random.default_rng(s); f = np.fft.fftfreq(N, 1 / N); X, Y = np.meshgrid(f, f); k = np.sqrt((X / fx) ** 2 + (Y / fy) ** 2); G = np.exp(-(np.log(np.maximum(k, 1e-3))) ** 2 * tip)
    z = np.fft.ifft2(np.fft.fft2(R.normal(size=(N, N))) * G).real; return z / z.std()
def kabuk(N=1024):
    Y, X = np.meshgrid(np.arange(N), np.arange(N), indexing="ij"); w1, w2 = gur(N, 3, 2, 1), gur(N, 9, 4, 2)
    xs = (X + w1 * 7 + w2 * 5).astype(int) % N; ys = (Y + gur(N, 4, 3, 3) * 40).astype(int) % N
    a, b, c = gur(N, 13, 2.2, 4, 2.6)[ys, xs], gur(N, 30, 5, 5, 2)[ys, xs], gur(N, 90, 9, 6, 1)
    h = 1 - np.exp(-np.abs(a) * 1.9); h2 = 1 - np.exp(-np.abs(b) * 2.0); H = h * .68 + h2 * .24 + c * .035 + gur(N, 5, 7, 8) * .03; H = np.clip(H, 0, 1.1)
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * 9; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * 9; v = np.stack([-gx, gy, np.ones_like(H)], -1); v /= np.linalg.norm(v, axis=-1, keepdims=True)
    t = np.clip(H * 1.15, 0, 1)[..., None]; dip, orta, tepe = [lin(np.array(q) / 255) for q in ((52, 30, 22), (126, 80, 56), (182, 138, 106))]
    C = np.where(t < .55, dip + (orta - dip) * t / .55, orta + (tepe - orta) * (t - .55) / .45) * (1 + gur(N, 3, 2, 9)[..., None] * .07); C = C * (1 + gur(N, 4, 3, 10)[..., None] * np.array([.05, 0, -.05]))
    yaz(srgb(C), "kabuk.webp", quality=84, method=6); yaz(v * .5 + .5, "kabuk_n.webp", quality=88, method=6)
if __name__ == "__main__":
    atlas(); kabuk()
    for f in ("renk.webp", "normal.webp", "kabuk.webp", "kabuk_n.webp"): print(f, os.path.getsize(D + f) // 1024, "KB")
