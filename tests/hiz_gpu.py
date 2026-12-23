#!/usr/bin/env python3
"""Bilgisayardaki ekran kartlarını (DXGI) ve LUID'lerini listeler; işlemci içi zayıf kartı bulur. Hiçbir ayarı değiştirmez."""
import ctypes as C, sys
from ctypes import wintypes as W

class GUID(C.Structure): _fields_ = [("a", C.c_uint32), ("b", C.c_uint16), ("c", C.c_uint16), ("d", C.c_ubyte * 8)]
class LUID(C.Structure): _fields_ = [("dusuk", C.c_uint32), ("yuksek", C.c_int32)]
class DESC1(C.Structure):
    _fields_ = [("ad", C.c_wchar * 128), ("satici", C.c_uint), ("aygit", C.c_uint), ("alt", C.c_uint), ("rev", C.c_uint),
                ("vram", C.c_size_t), ("sis", C.c_size_t), ("ortak", C.c_size_t), ("luid", LUID), ("bayrak", C.c_uint)]

def _yontem(nesne, sira, *tipler):
    vt = C.cast(C.cast(nesne, C.POINTER(C.c_void_p))[0], C.POINTER(C.c_void_p))
    return C.WINFUNCTYPE(C.c_long, C.c_void_p, *tipler)(vt[sira])

def kartlar():
    """[{ad, satici, vram_mb, luid:(yuksek,dusuk), yazilim}]"""
    iid = GUID(0x770aae78, 0xf26f, 0x4dba, (C.c_ubyte * 8)(0xa8, 0x29, 0x25, 0x3c, 0x83, 0xd1, 0xb3, 0x87))  # IDXGIFactory1
    f = C.c_void_p()
    if C.windll.dxgi.CreateDXGIFactory1(C.byref(iid), C.byref(f)) != 0: return []
    cikti, i = [], 0
    while True:
        a = C.c_void_p()
        if _yontem(f, 12, C.c_uint, C.POINTER(C.c_void_p))(f, i, C.byref(a)) != 0: break  # EnumAdapters1
        d = DESC1(); _yontem(a, 10, C.POINTER(DESC1))(a, C.byref(d)); _yontem(a, 2)(a)     # GetDesc1, Release
        cikti.append(dict(ad=d.ad, satici=d.satici, vram_mb=d.vram >> 20, luid=(d.luid.yuksek, d.luid.dusuk), yazilim=bool(d.bayrak & 2))); i += 1
    _yontem(f, 2)(f)
    return cikti

def zayif():
    """NVIDIA olmayan, yazılım olmayan ilk kart; yoksa None"""
    return next((k for k in kartlar() if k["satici"] in (0x1002, 0x1022, 0x8086) and not k["yazilim"]), None)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for k in kartlar(): print(k)
