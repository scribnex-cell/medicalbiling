"""Make the link-preview image (WhatsApp, LinkedIn, Facebook, X, iMessage).

Run after changing the hero photo:  python tools/share-image.py
Needs Pillow. Writes site/assets/share-card.jpg (1200x630).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PHOTO = ROOT / "site/assets/muhammad-ans-hero.webp"
OUT = ROOT / "site/assets/share-card.jpg"
FONTS = Path("C:/Windows/Fonts")

W, H = 1200, 630
BG = (11, 17, 28)
TEXT = (240, 244, 248)
MUTED = (152, 165, 184)
ACCENT = (79, 214, 208)

card = Image.new("RGB", (W, H), BG)

# Photo on the right: crop the portrait around his head and shoulders.
pw = 540
photo = Image.open(PHOTO).convert("RGB")
sw, sh = photo.size
cw = min(sw, int(sh * pw / H))  # widest crop that still fills the panel
ch = int(cw * H / pw)
x0 = sw - cw
y0 = 0
photo = photo.crop((x0, y0, x0 + cw, y0 + ch)).resize((pw, H), Image.LANCZOS)
card.paste(photo, (W - pw, 0))

# Blend the photo's left edge into the dark panel.
fade = 160
grad = Image.new("L", (fade, H))
gd = ImageDraw.Draw(grad)
for x in range(fade):
    gd.line([(x, 0), (x, H)], fill=int(255 * (1 - x / fade) ** 1.6))
card.paste(Image.new("RGB", (fade, H), BG), (W - pw, 0), grad)

d = ImageDraw.Draw(card)
font = lambda name, size: ImageFont.truetype(str(FONTS / name), size)

x = 72
d.text((x, 168), "PHARM-D  ·  FREELANCE SPECIALIST", font=font("seguisb.ttf", 20), fill=ACCENT)
d.text((x, 206), "Muhammad Ans", font=font("seguisb.ttf", 64), fill=TEXT)
d.text((x, 296), "Medical Documentation", font=font("segoeui.ttf", 34), fill=ACCENT)
d.text((x, 340), "& RCM Support", font=font("segoeui.ttf", 34), fill=ACCENT)
d.text((x, 408), "Independent, HIPAA-certified support", font=font("segoeui.ttf", 24), fill=MUTED)
d.text((x, 440), "for U.S. healthcare practices", font=font("segoeui.ttf", 24), fill=MUTED)
d.rounded_rectangle((x, 500, x + 64, 504), radius=2, fill=ACCENT)
d.text((x, 524), "muhammadanss.com", font=font("segoeui.ttf", 20), fill=MUTED)

card.save(OUT, "JPEG", quality=86, optimize=True, progressive=True)
print(f"Wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")
