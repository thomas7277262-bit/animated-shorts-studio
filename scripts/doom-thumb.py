# Compose the YouTube thumbnail: 3D render + grade + bold text.  python3 scripts/doom-thumb.py in.jpg out.jpg
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1280, 720), Image.LANCZOS)
im = ImageEnhance.Contrast(im).enhance(1.18); im = ImageEnhance.Color(im).enhance(1.35)
# darken the left side so the text pops
grad = Image.new('L', (1280, 720))
for x in range(1280): grad.paste(int(max(0, 170 - x * 0.28)), (x, 0, x + 1, 720))
im = Image.composite(Image.new('RGB', im.size, (0, 0, 0)), im, grad)
d = ImageDraw.Draw(im)
F = 'assets/fonts/Inter-ExtraBold.otf'
def text(xy, s, size, fill, stroke=10, glow=None):
    f = ImageFont.truetype(F, size)
    if glow:
        g = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(g).text(xy, s, font=f, fill=glow, stroke_width=stroke + 8, stroke_fill=glow)
        im.paste(g.filter(ImageFilter.GaussianBlur(14)), (0, 0), g.filter(ImageFilter.GaussianBlur(14)))
    ImageDraw.Draw(im).text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
text((48, 150), 'HE BECAME', 112, (255, 255, 255))
text((40, 262), 'GOD', 300, (255, 214, 0), stroke=14, glow=(255, 140, 0, 200))
# badge
d = ImageDraw.Draw(im)
d.rounded_rectangle((52, 600, 520, 672), radius=14, fill=(20, 170, 80))
d.text((74, 609), 'FULL HISTORY', font=ImageFont.truetype(F, 50), fill=(255, 255, 255))
im.save(out, quality=94)
print('saved', out)
