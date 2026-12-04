#!/usr/bin/env python3
"""Open Graph card, 1200x630, the size LinkedIn and X expect.
Big type only: this is read at roughly 550px wide in a feed."""
from PIL import Image, ImageDraw, ImageFont
W,H=1200,630
BG=(13,27,42); FG=(241,245,249); MUT=(148,163,184); ACC=(56,189,166); WARN=(251,191,36)
img=Image.new("RGB",(W,H),BG); d=ImageDraw.Draw(img)
F="/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"
def f(s,b=False): return ImageFont.truetype(F%("-Bold" if b else ""),s)
def tw(t,ft): return d.textlength(t,font=ft)
d.rectangle([0,0,W,9],fill=ACC)
PAD=74; y=104
d.text((PAD,y),"Road to KAUST",font=f(86,True),fill=FG); y+=116
d.text((PAD,y),"Every route in. Official links. Verified deadlines.",font=f(34),fill=MUT); y+=84
chips=[("Funded internship","$1,000/mo + flights"),("MS / MS-PhD / PhD","funding is automatic"),("Research visits","email a professor")]
x=PAD
for t,s in chips:
    w=338
    d.rounded_rectangle([x,y,x+w-24,y+98],radius=14,fill=(23,42,60))
    d.text((x+20,y+19),t,font=f(25,True),fill=FG)
    d.text((x+20,y+56),s,font=f(21),fill=MUT)
    x+=w
y+=140
txt="MS / MS-PhD / PhD close 3 January 2027"; ft=f(29,True)
d.rounded_rectangle([PAD,y,PAD+56+tw(txt,ft)+28,y+62],radius=11,fill=(60,42,12))
d.ellipse([PAD+24,y+24,PAD+38,y+38],fill=WARN)
d.text((PAD+56,y+17),txt,font=ft,fill=WARN)
d.text((PAD,H-56),"molkaat.github.io/road-to-kaust",font=f(24),fill=MUT)
img.save("assets/social-preview.png","PNG",optimize=True)
print("wrote assets/social-preview.png", img.size)
