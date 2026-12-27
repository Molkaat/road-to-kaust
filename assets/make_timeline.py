from PIL import Image, ImageDraw, ImageFont
from datetime import date
import sys
OUT=sys.argv[1] if len(sys.argv)>1 else "kaust-timeline.png"
THEME=sys.argv[2] if len(sys.argv)>2 else "dark"
W,H=1600,930
if THEME=="light":
    BG=(255,255,255); FG=(15,34,51); MUT=(78,101,124); GRID=(224,233,241)
    GREEN=(10,107,67); AMBER=(146,98,0); GREY=(110,128,146); BLUE=(29,95,168)
    ACCENT=(12,122,105); BARTXT=(255,255,255)
else:
    BG=(13,27,42); FG=(241,245,249); MUT=(148,163,184); GRID=(31,51,71)
    GREEN=(52,199,123); AMBER=(251,191,36); GREY=(99,118,138); BLUE=(96,165,250)
    ACCENT=(56,189,166); BARTXT=(10,25,35)
img=Image.new("RGB",(W,H),BG); d=ImageDraw.Draw(img)
F="/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"
def f(s,b=False): return ImageFont.truetype(F%("-Bold" if b else ""),s)
def tw(t,ft): return d.textlength(t,font=ft)
L,R=430,W-80
t0,t1=date(2026,9,1),date(2027,8,31); span=(t1-t0).days
def x(dt): return L+int((dt-t0).days/span*(R-L))
d.rectangle([0,0,W,8],fill=ACCENT)
d.text((70,48),"The KAUST application year",font=f(52,True),fill=FG)
d.text((70,114),"Every route, every window, on one timeline",font=f(28),fill=MUT)
TOP=230; BOT=820
for (yy,m),nm in zip([(2026,9),(2026,10),(2026,11),(2026,12),(2027,1),(2027,2),(2027,3),(2027,4),(2027,5),(2027,6),(2027,7),(2027,8)],
                     ["Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug"]):
    px=x(date(yy,m,1)); d.line([px,TOP,px,BOT],fill=GRID,width=1)
    d.text((px+8,TOP-36),nm,font=f(23,True),fill=MUT)
    if m in (9,1): d.text((px+8,TOP-62),str(yy),font=f(19),fill=MUT)
def bar(a,b,yy,col,txt):
    x1,x2=x(a),x(b); d.rounded_rectangle([x1,yy+6,x2,yy+54],radius=11,fill=col)
    ft=f(20,True)
    if tw(txt,ft)+32<=x2-x1: d.text((x1+16,yy+20),txt,font=ft,fill=BARTXT)
    elif x2+16+tw(txt,ft)<R: d.text((x2+16,yy+20),txt,font=ft,fill=col)
    else: d.text((x1-16-tw(txt,ft),yy+20),txt,font=ft,fill=col)
def mark(dt,yy,txt,col,lvl=0):
    px=x(dt); off=62+lvl*30
    d.line([px,yy+2,px,yy+off-8],fill=col,width=3); d.ellipse([px-6,yy-6,px+6,yy+6],fill=col)
    ft=f(19,True); w=tw(txt,ft)
    d.text((px+12 if px+12+w<R else px-12-w, yy+off-10),txt,font=ft,fill=col)
y=TOP+26
def row(label,sub,draw):
    global y
    d.text((70,y+10),label,font=f(26,True),fill=FG); d.text((70,y+44),sub,font=f(21),fill=MUT)
    draw(y); y+=120
row("VSRP internship","3rd/4th yr BSc, MSc",lambda yy: bar(t0,t1,yy,GREEN,"OPEN ALL YEAR, rolling decisions"))
row("Visiting student","undergrad and grad",lambda yy: bar(t0,t1,yy,GREEN,"ROLLING, you email a professor"))
def g(yy):
    bar(date(2026,9,28),date(2027,1,3),yy,AMBER,"APPLICATIONS OPEN")
    mark(date(2027,1,3),yy,"deadline 3 Jan",AMBER,0); mark(date(2027,3,17),yy,"decisions 17 Mar",BLUE,1)
    mark(date(2027,8,29),yy,"semester starts 29 Aug",BLUE,0)
row("MS / MS-PhD / PhD","Fall 2027 intake",g)
def s(yy):
    mark(date(2026,9,27),yy,"closed 27 Sep",GREY,0); mark(date(2027,1,17),yy,"semester starts 17 Jan",GREY,1)
row("PhD, Spring 2027","this intake has closed",s)
def c(yy):
    bar(date(2027,1,4),date(2027,2,11),yy,BLUE,"CAMP RUNS")
    mark(date(2026,9,15),yy,"applications opened ~Sep",GREY,0)
row("Microelectronics camp","6 weeks, GPA 3.5+",c)
d.text((70,H-58),"All dates from official KAUST pages. Verified 27 December 2026.",font=f(22),fill=MUT)
s2="github.com/Molkaat/road-to-kaust"; d.text((W-80-tw(s2,f(22,True)),H-58),s2,font=f(22,True),fill=ACCENT)
img.save(OUT,"PNG",optimize=True); print("saved",OUT)
