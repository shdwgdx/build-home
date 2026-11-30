"""Создаёт продолжение спутникового снимка по краям исходного кадра.

Нужен, чтобы карта могла центрировать города у края изображения (Таганрог,
Аксай) без пустых полей. Края Continuing-изображения — зеркальные, стык
с исходным кадром безразрывный.

Запуск: python tools/extend_map.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "map" / "map-wide.jpg"
TARGET = ROOT / "assets" / "map" / "map-wide-ext.jpg"

PAD_X = 700
PAD_Y = 200

source = Image.open(SOURCE).convert("RGB")
w, h = source.size
mirror = source.transpose(Image.Transpose.FLIP_LEFT_RIGHT)

middle = Image.new("RGB", (w + PAD_X * 2, h))
middle.paste(mirror.crop((w - PAD_X, 0, w, h)), (0, 0))
middle.paste(source, (PAD_X, 0))
middle.paste(mirror.crop((0, 0, PAD_X, h)), (PAD_X + w, 0))

flipped = middle.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
extended = Image.new("RGB", (middle.width, h + PAD_Y * 2))
extended.paste(flipped.crop((0, h - PAD_Y, middle.width, h)), (0, 0))
extended.paste(middle, (0, PAD_Y))
extended.paste(flipped.crop((0, 0, middle.width, PAD_Y)), (0, h + PAD_Y))

extended.save(TARGET, quality=88, optimize=True)
print(f"{TARGET.name}: {extended.size[0]}x{extended.size[1]}")
