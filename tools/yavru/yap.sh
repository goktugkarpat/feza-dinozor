#!/bin/sh
# yavrunun modelini baştan üretir: biçim → ağ → doku/tüy/yumurta → model/yavru.js
cd "$(dirname "$0")"; "/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P mesh.py 2>&1 | grep -E "ham|ucgen|yarim|Error|error" ; python pisir.py
