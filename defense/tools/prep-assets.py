# 守線射擊試玩版（062）素材入庫：art/out/063-defense/*.png → defense/assets/*.webp，再寫 assets/manifest.json（頁面只會載入清單有嘅檔）。
# 用法（喺 defense/ 入面）：python tools/prep-assets.py      來源檔唔會改。圖未到嘅就繼續用佔位圖。
import json, os
from PIL import Image

SRC, OUT = '../art/out/063-defense', 'assets'
SIZE = {'map': 1920, 'barricade': 1024, 'enemy-boss': 600}   # 最長邊（地圖 = 闊 1080 × 高 1920；直身嘅圖 = 高）；角色 400、其餘敵人 300
NAMES = ['map', 'barricade'] + [f'hero-{h}' for h in ('leader', 'homura', 'gen', 'hotaru')] + [f'enemy-{e}' for e in ('walker', 'runner', 'armor', 'bomber', 'boss')]
for n in NAMES:
    p = f'{SRC}/{n}.png'
    if not os.path.isfile(p): continue
    im = Image.open(p); im = im.convert('RGB' if n == 'map' else 'RGBA')
    k = SIZE.get(n, 400 if n.startswith('hero-') else 300) / max(im.size)
    if k < 1: im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
    im.save(f'{OUT}/{n}.webp', 'WEBP', quality=86 if n == 'map' else 88, method=6); print(n, im.size, os.path.getsize(f'{OUT}/{n}.webp') // 1024, 'KB')
files = sorted(f for f in os.listdir(OUT) if f.endswith('.webp'))
json.dump(files, open(f'{OUT}/manifest.json', 'w', encoding='utf-8', newline='\n'))
print('manifest', len(files), [f for f in NAMES if f + '.webp' not in files], '<- still placeholders')
