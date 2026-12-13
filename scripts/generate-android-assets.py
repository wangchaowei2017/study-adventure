"""Generate custom 小勇士 Android launcher icons & splash screens at exact res dimensions."""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES_DIR = os.path.join(ROOT, "android", "app", "src", "main", "res")


def draw_hero_emblem(size, with_bg=True, round_mask=False, scale=1.0):
    # Render at 2x for crisp anti-aliasing, then downsample with LANCZOS
    s = size * 2
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if with_bg:
        # Sky-blue to indigo-blue vertical gradient
        for y in range(s):
            t = y / max(1, s - 1)
            r = int(56 * (1 - t) + 37 * t)
            g = int(189 * (1 - t) + 99 * t)
            b = int(248 * (1 - t) + 235 * t)
            d.line([(0, y), (s, y)], fill=(r, g, b, 255))
        # Soft sunlit halo
        pad = int(s * 0.08)
        d.ellipse([pad, pad, s - pad, s - pad], fill=(254, 240, 138, 48))

    # Coordinate helper centered in canvas
    cx, cy = s / 2, s / 2
    u = (s / 120.0) * scale

    def pt(x, y):
        return (cx + (x - 60) * u, cy + (y - 60) * u)

    def box(x1, y1, x2, y2):
        return [cx + (x1 - 60) * u, cy + (y1 - 60) * u, cx + (x2 - 60) * u, cy + (y2 - 60) * u]

    lw = max(2, int(3 * u))

    # Red cape
    d.polygon([pt(35, 58), pt(18, 102), pt(54, 94)], fill="#ef4444")

    # Boots
    d.rounded_rectangle(box(42, 88, 55, 101), radius=int(4 * u), fill="#ea580c", outline="#1e293b", width=lw)
    d.rounded_rectangle(box(61, 88, 74, 101), radius=int(4 * u), fill="#ea580c", outline="#1e293b", width=lw)

    # Armor body
    d.rounded_rectangle(box(40, 58, 76, 93), radius=int(10 * u), fill="#2563eb", outline="#1e3a8a", width=lw)
    d.ellipse(box(51, 68, 65, 82), fill="#facc15", outline="#1e3a8a", width=max(1, lw // 2))

    # Head
    d.ellipse(box(37, 20, 79, 62), fill="#fde68a", outline="#92400e", width=lw)

    # Helmet dome + golden crest
    d.pieslice(box(35, 18, 81, 56), start=180, end=360, fill="#60a5fa", outline="#1e3a8a", width=lw)
    d.polygon([pt(58, 10), pt(65, 25), pt(51, 25)], fill="#f59e0b", outline="#92400e")

    # Eyes & smile
    d.ellipse(box(47, 39, 53, 45), fill="#1e293b")
    d.ellipse(box(63, 39, 69, 45), fill="#1e293b")
    d.arc(box(51, 45, 65, 55), start=15, end=165, fill="#92400e", width=lw)

    # Golden sword (right side)
    d.polygon([pt(84, 22), pt(93, 30), pt(88, 62), pt(80, 62)], fill="#facc15", outline="#1e293b")
    d.rounded_rectangle(box(75, 58, 95, 65), radius=int(2 * u), fill="#f59e0b", outline="#1e293b", width=max(1, lw // 2))
    d.rounded_rectangle(box(82, 65, 88, 76), radius=int(2 * u), fill="#78350f")

    # Golden shield (left side)
    d.polygon([pt(24, 62), pt(44, 62), pt(44, 80), pt(34, 92), pt(24, 80)], fill="#fbbf24", outline="#92400e")
    d.ellipse(box(30, 71, 38, 79), fill="#fef08a")

    if round_mask:
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, s - 1, s - 1], fill=255)
        out = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        img = out

    return img.resize((size, size), Image.LANCZOS)


def draw_splash(width, height):
    img = Image.new("RGBA", (width, height), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)
    for y in range(height):
        t = y / max(1, height - 1)
        if t < 0.62:
            r = int(147 * (1 - t) + 224 * t)
            g = int(197 * (1 - t) + 242 * t)
            b = int(253 * (1 - t) + 254 * t)
        else:
            k = (t - 0.62) / 0.38
            r = int(187 * (1 - k) + 74 * k)
            g = int(247 * (1 - k) + 222 * k)
            b = int(208 * (1 - k) + 128 * k)
        d.line([(0, y), (width, y)], fill=(r, g, b, 255))

    emblem_size = int(min(width, height) * 0.42)
    emblem = draw_hero_emblem(emblem_size, with_bg=True, round_mask=True, scale=0.86)
    img.paste(emblem, ((width - emblem_size) // 2, (height - emblem_size) // 2), emblem)
    return img.convert("RGB")


def main():
    updated = 0
    for root, _, files in os.walk(RES_DIR):
        for name in files:
            if not name.endswith(".png"):
                continue
            path = os.path.join(root, name)
            with Image.open(path) as orig:
                w, h = orig.size

            if name == "ic_launcher.png":
                draw_hero_emblem(w, with_bg=True, round_mask=False, scale=0.88).save(path)
                updated += 1
            elif name == "ic_launcher_round.png":
                draw_hero_emblem(w, with_bg=True, round_mask=True, scale=0.88).save(path)
                updated += 1
            elif name == "ic_launcher_foreground.png":
                draw_hero_emblem(w, with_bg=False, round_mask=False, scale=0.62).save(path)
                updated += 1
            elif name == "splash.png":
                draw_splash(w, h).save(path)
                updated += 1

    # Also update adaptive icon background color to bright sky blue
    bg_xml = os.path.join(RES_DIR, "values", "ic_launcher_background.xml")
    if os.path.exists(bg_xml):
        with open(bg_xml, "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#38BDF8</color>\n</resources>\n')

    print(f"Generated {updated} custom Android icons and splash screens.")


if __name__ == "__main__":
    main()
