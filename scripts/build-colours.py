"""Recolours the silver product photo into the other four finishes (needs Pillow).

These are approximations for the page; the 3D viewer shows the real finishes.
"""
from PIL import Image, ImageDraw, ImageFilter

photo = Image.open("src/ModelImages/HeroSectionModelImage-Photoroom.png").convert("RGBA")
FINISHES = {
    "silver": None,
    "navy": ((52, 62, 102), 180),
    "pink": ((246, 196, 200), 185),
    "black": ((58, 59, 62), 175),
    "white": ((250, 249, 246), 196),
}

# Leave the inner screen and the flash as they are.
keep = Image.new("L", photo.size, 255)
draw = ImageDraw.Draw(keep)
draw.polygon([(722, 268), (934, 233), (655, 554), (497, 554)], fill=0)
draw.ellipse((411, 182, 437, 208), fill=0)
keep = keep.filter(ImageFilter.GaussianBlur(1.2))
light = photo.convert("L")

for name, finish in FINISHES.items():
    out = photo.copy()
    if finish:
        colour, white_point = finish
        bands = [light.point(lambda v, c=c: min(255, round(c * v / white_point))) for c in colour]
        out.paste(Image.merge("RGB", bands), (0, 0), keep)
        out.putalpha(photo.getchannel("A"))
    out.save(f"src/assets/images/finish-{name}.webp", quality=84, method=6)
