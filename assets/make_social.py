#!/usr/bin/env python3
"""Open Graph card, 1200x630.

LinkedIn displays this at roughly 550px wide and re-encodes it, so anything
under ~34px in this file is unreadable once posted. Rule: nothing smaller
than 34px, few elements, high contrast.
"""
from PIL import Image, ImageDraw, ImageFont
W, H = 1200, 630
BG=(13,27,42); FG=(255,255,255); MUT=(176,192,208); ACC=(56,189,166); WARN=(251,191,36)
img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"
def f(s, b=False): return ImageFont.truetype(F % ("-Bold" if b else ""), s)
def tw(t, ft): return d.textlength(t, font=ft)

d.rectangle([0, 0, W, 12], fill=ACC)
PAD = 76

d.text((PAD, 92), "Road to KAUST", font=f(104, True), fill=FG)
d.text((PAD, 218), "Every funded route in, with verified deadlines.", font=f(40), fill=MUT)

rows = [("Internships", "$1,000/mo"), ("MS & PhD", "fully funded"), ("Visits", "no deadline")]
y = 312
for i, (a, b) in enumerate(rows):
    x = PAD + i * 358
    d.text((x, y), a, font=f(38, True), fill=FG)
    d.text((x, y + 50), b, font=f(34), fill=ACC)

y = 468
txt = "Applications close 3 January 2027"
ft = f(40, True)
d.rounded_rectangle([PAD, y, PAD + 40 + tw(txt, ft) + 34, y + 78], radius=14, fill=(70, 48, 10))
d.text((PAD + 36, y + 17), txt, font=ft, fill=WARN)

img.save("assets/social-preview.png", "PNG", optimize=True)
print("wrote assets/social-preview.png", img.size)
