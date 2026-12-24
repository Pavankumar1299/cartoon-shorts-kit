"""Generate all crisp 2D canvas textures for Blender 5.3 pink_cell using host Python + Pillow."""
import math
import os
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
TEX_DIR = os.path.join(OUT_DIR, "tex")
os.makedirs(TEX_DIR, exist_ok=True)


def save_tex(name, w, h, fn):
    path = os.path.join(TEX_DIR, name)
    im = Image.new("RGBA", (w, h), (255, 255, 255, 255))
    fn(ImageDraw.Draw(im), w, h)
    im.save(path)


def make_cinder_tex(name, base_rgb, mortar_rgb, rows=6, cols=4):
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=base_rgb + (255,))
        rw, rh = W // cols, H // rows
        for r in range(rows):
            off = (rw // 2) if (r % 2) else 0
            for c in range(-1, cols + 1):
                s = 0.96 + ((r * 7 + c * 11) % 5) * 0.015
                col = tuple(min(255, int(v * s)) for v in base_rgb) + (255,)
                x0 = c * rw - off + 3
                y0 = r * rh + 3
                d.rectangle([x0, y0, x0 + rw - 6, y0 + rh - 6], fill=col)
        for r in range(rows + 1):
            y = r * rh
            d.line([(0, y), (W, y)], fill=mortar_rgb + (255,), width=4)
    save_tex(name, 512, 512, draw)


def make_face_tex(name, eyes="calm", mouth="smirk", brows=(0, 0)):
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(253, 252, 250, 255))
        ink = (28, 22, 26, 255)
        cx, cy = W // 2, int(H * 0.50)
        for sx in (-1, 1):
            ex = cx + sx * 52
            ey = cy - 8
            if eyes == "calm":
                d.ellipse([ex - 22, ey - 18, ex + 22, ey + 18], fill=(255, 255, 255, 255), outline=ink, width=6)
                d.rectangle([ex - 24, ey - 22, ex + 24, ey - 2], fill=(253, 252, 250, 255))
                d.line([(ex - 23, ey - 2), (ex + 23, ey - 2)], fill=ink, width=6)
                d.ellipse([ex - 7, ey + 2, ex + 7, ey + 14], fill=ink)
            elif eyes == "shock":
                d.ellipse([ex - 22, ey - 24, ex + 22, ey + 24], fill=(255, 255, 255, 255), outline=ink, width=6)
                d.ellipse([ex - 6, ey - 6, ex + 6, ey + 6], fill=ink)
            ang, bh = brows
            by = ey - 36 - bh
            dy = int(sx * ang * 22)
            d.line([(ex - 22, by + dy), (ex + 22, by - dy)], fill=ink, width=7)
        my = cy + 58
        if mouth == "smirk":
            d.arc([cx - 30, my - 16, cx + 30, my + 18], start=10, end=165, fill=ink, width=6)
        elif mouth == "line":
            d.line([(cx - 22, my), (cx + 22, my)], fill=ink, width=6)
        elif mouth == "wavy":
            d.arc([cx - 28, my - 8, cx, my + 14], start=190, end=350, fill=ink, width=6)
            d.arc([cx, my - 8, cx + 28, my + 14], start=190, end=350, fill=ink, width=6)
    save_tex(name, 512, 512, draw)


def make_scientist_shirt_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(248, 247, 243, 255))
        ink = (30, 26, 30, 255)
        tie = (186, 124, 58, 255)
        cx = W // 2
        d.polygon([(cx - 48, 45), (cx, 125), (cx + 48, 45)], fill=(255, 255, 255, 255), outline=ink)
        d.polygon([(cx - 20, 100), (cx + 20, 100), (cx + 12, 138), (cx - 12, 138)], fill=tie, outline=ink)
        pts = [(cx - 12, 138), (cx + 12, 138), (cx + 24, 385), (cx, 438), (cx - 24, 385)]
        d.polygon(pts, fill=tie, outline=ink)
        for y in range(155, 405, 42):
            d.line([(cx - 22, y + 16), (cx + 22, y - 6)], fill=(248, 242, 232, 255), width=7)
        d.line(pts + [pts[0]], fill=ink, width=5)
    save_tex("sci_shirt.png", 512, 512, draw)


def make_guard_shirt_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(40, 66, 104, 255))
        ink = (20, 24, 34, 255)
        cx = W // 2
        d.rectangle([0, 385, W, 445], fill=(26, 32, 42, 255))
        d.rectangle([cx - 24, 392, cx + 24, 438], fill=(230, 192, 52, 255), outline=ink, width=4)
        for y in (155, 230, 305):
            d.ellipse([cx - 9, y - 9, cx + 9, y + 9], fill=(230, 192, 52, 255), outline=ink, width=3)
        d.rectangle([cx + 42, 135, cx + 115, 210], fill=(34, 56, 90, 255), outline=ink, width=4)
        d.ellipse([cx - 102, 145, cx - 54, 195], fill=(236, 198, 56, 255), outline=ink, width=4)
    save_tex("guard_shirt.png", 512, 512, draw)


def make_swatch_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(247, 154, 190, 255))
        d.rectangle([0, H - 78, W, H], fill=(248, 246, 242, 255))
        d.rectangle([3, 3, W - 4, H - 4], outline=(28, 26, 32, 255), width=8)
        fnt = ImageFont.truetype("arialbd.ttf", 40) if os.path.exists(r"C:\Windows\Fonts\arialbd.ttf") else ImageFont.load_default()
        d.text((W // 2, H - 40), "P-618", fill=(24, 24, 28, 255), anchor="mm", font=fnt)
    save_tex("p618_swatch.png", 256, 360, draw)


def make_cutting_mat_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(42, 106, 74, 255))
        for i in range(17):
            p = int(i * W / 16)
            d.line([(p, 0), (p, H - 56)], fill=(215, 240, 224, 120), width=2)
            y = int(i * (H - 56) / 16)
            d.line([(0, y), (W, y)], fill=(215, 240, 224, 120), width=2)
        d.rectangle([12, H - 50, W - 12, H - 10], fill=(236, 240, 236, 255))
        fnt = ImageFont.truetype("arialbd.ttf", 21) if os.path.exists(r"C:\Windows\Fonts\arialbd.ttf") else ImageFont.load_default()
        d.text((W // 2, H - 30), "P-618 = 1 PT RED + 1 GAL WHITE", fill=(20, 32, 24, 255), anchor="mm", font=fnt)
    save_tex("cutting_mat.png", 512, 512, draw)


def make_swirl_paint_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(246, 244, 238, 255))
        cx, cy = W // 2, H // 2
        d.ellipse([cx - 140, cy - 120, cx + 140, cy + 120], fill=(224, 34, 40, 255))
        d.ellipse([cx - 60, cy - 45, cx + 105, cy + 85], fill=(236, 62, 74, 255))
        d.arc([cx - 180, cy - 170, cx + 180, cy + 170], 20, 175, fill=(226, 48, 60, 255), width=24)
        d.arc([cx - 155, cy - 150, cx + 155, cy + 150], 195, 340, fill=(242, 130, 165, 255), width=18)
    save_tex("swirl_paint.png", 512, 512, draw)


def make_stopwatch_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(248, 247, 244, 255))
        cx, cy, R = W // 2, H // 2, 224
        d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(250, 249, 246, 255), outline=(28, 30, 36, 255), width=12)
        d.pieslice([cx - R + 16, cy - R + 16, cx + R - 16, cy + R - 16], -90, 0, fill=(246, 198, 206, 255))
        for i in range(12):
            a = i * math.pi / 6 - math.pi / 2
            x0, y0 = cx + math.cos(a) * (R - 40), cy + math.sin(a) * (R - 40)
            x1, y1 = cx + math.cos(a) * (R - 14), cy + math.sin(a) * (R - 14)
            d.line([(x0, y0), (x1, y1)], fill=(28, 30, 36, 255), width=9 if i % 3 == 0 else 4)
        fnt = ImageFont.truetype("arialbd.ttf", 70) if os.path.exists(r"C:\Windows\Fonts\arialbd.ttf") else ImageFont.load_default()
        d.text((cx + 108, cy - 28), "15", fill=(218, 36, 36, 255), anchor="mm", font=fnt)
        d.line([(cx - 18, cy), (cx + R - 48, cy)], fill=(218, 36, 36, 255), width=14)
        d.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=(28, 30, 36, 255))
    save_tex("stopwatch.png", 512, 512, draw)


def make_scale_tex():
    def draw(d, W, H):
        d.rectangle([0, 0, W, H], fill=(214, 218, 224, 255))
        d.rectangle([8, 8, W - 8, H - 8], outline=(68, 76, 86, 255), width=8)
        d.rectangle([42, H - 90, W - 42, H - 24], fill=(28, 42, 34, 255))
        fnt = ImageFont.truetype("arialbd.ttf", 44) if os.path.exists(r"C:\Windows\Fonts\arialbd.ttf") else ImageFont.load_default()
        d.text((W // 2, H - 56), "0.0 g", fill=(140, 248, 172, 255), anchor="mm", font=fnt)
    save_tex("scale_top.png", 256, 320, draw)


if __name__ == "__main__":
    make_cinder_tex("cb.png", (52, 98, 118), (38, 72, 88), 5, 4)
    make_cinder_tex("pink_int.png", (245, 152, 192), (205, 118, 158), 4, 4)
    make_cinder_tex("wrong.png", (245, 69, 165), (204, 42, 128), 5, 4)
    make_face_tex("g_f.png", "calm", "line")
    make_face_tex("g_sh.png", "shock", "wavy", (-0.15, 10))
    make_face_tex("sci_f.png", "calm", "smirk")
    make_face_tex("sci_u.png", "calm", "line", (0.14, 0))
    make_scientist_shirt_tex()
    make_guard_shirt_tex()
    make_swatch_tex()
    make_cutting_mat_tex()
    make_swirl_paint_tex()
    make_stopwatch_tex()
    make_scale_tex()
    print("Generated all textures in", TEX_DIR)
