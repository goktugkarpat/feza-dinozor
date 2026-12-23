#!/bin/bash
# Bütün hattı çalıştırır (Git Bash): atlas → işle → model → uzak ağaç resimleri → model/bitki.js
cd "$(dirname "$0")"; B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; K="$(cygpath -m "$PWD")"
[ "$1" = "model" ] || "$B" -b --factory-startup -P "$K/atlas.py" 2>&1 | grep -i "error\|Traceback"
rm -f /c/Users/gktgk/dino-atolye/bitki/uzak_*.png
[ "$1" = "model" ] || python isle.py >/dev/null; python model.py >/dev/null && "$B" -b --factory-startup -P "$K/uzak.py" 2>&1 | grep -i "error\|Traceback"
python isle.py && python model.py --js
