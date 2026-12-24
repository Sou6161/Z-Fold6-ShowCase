"""Turns the source films into the WebP frame sequences the page scrubs on scroll.

Needs ffmpeg and Pillow. Run from the project root: python3 scripts/build-frames.py
If the frames change, bump VERSION here and in src/lib/frames.js (they are cached for a year).
"""
import pathlib, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

VERSION = "v1"
OUT = pathlib.Path("public/frames") / VERSION
FILM = "src/ModelVideos/UserScrollModelVideo.mp4"
GAME = "src/Videos/DarkAndDarkerFullVideo.mp4"
REEL = ["src/Videos/Video1.mp4", "src/Videos/Video2.webm", "src/Videos/Video3.webm", "src/Videos/Video4.webm"]


def extract(src):
    tmp = pathlib.Path(tempfile.mkdtemp())
    subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-fps_mode", "passthrough", str(tmp / "%05d.png")], check=True)
    return tmp, sorted(tmp.glob("*.png"))


def pick(files, n):
    return [files[round(i * (len(files) - 1) / (n - 1))] for i in range(n)]


def write(files, name, width, quality, crop=None):
    out = OUT / name
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)

    def one(job):
        i, f = job
        im = Image.open(f).convert("RGB")
        if crop:
            im = im.crop(crop)
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(out / f"{i:03d}.webp", quality=quality, method=6)
        return im.size

    with ThreadPoolExecutor() as ex:
        size = list(ex.map(one, enumerate(files)))[0]
    kb = sum(f.stat().st_size for f in out.iterdir()) // 1024
    print(f"{name}: {len(files)} frames {size} {kb} KB")


tmp, files = extract(FILM)
write(pick(files, 193), "film-wide", 1600, 74)
write(pick(files, 129), "film-tall", 900, 70, crop=(300, 0, 1620, 920))
shutil.rmtree(tmp)

reel = []
tmps = []
for clip in REEL:
    tmp, files = extract(clip)
    tmps.append(tmp)
    reel += pick(files, 45)
write(reel, "reel-wide", 988, 70)
write(reel, "reel-tall", 640, 62)
for tmp in tmps:
    shutil.rmtree(tmp)

tmp, files = extract(GAME)
write(pick(files, 60), "game-wide", 1600, 68)
write(pick(files, 60), "game-tall", 900, 62, crop=(240, 0, 1680, 940))
shutil.rmtree(tmp)
