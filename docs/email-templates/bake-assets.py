from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont
R='/home/user/studyo_topluluk/'
OUT=R+'apps/site/public/email/'
S=2
W,H=600*S,800*S
src=Image.open(R+'apps/site/src/assets/gorseller/giris-arka.jpg').convert('RGB')
# 3:4 already; resize
bg=src.resize((W,H),Image.LANCZOS)
# glass panel 40..560 x 300..740
x0,y0,x1,y1=40*S,300*S,560*S,700*S
reg=bg.crop((x0,y0,x1,y1))
reg=reg.filter(ImageFilter.GaussianBlur(14*S))
reg=ImageEnhance.Color(reg).enhance(1.8)
reg=ImageEnhance.Brightness(reg).enhance(0.70)
white=Image.new('RGB',reg.size,(255,255,255))
reg=Image.blend(reg,white,0.14)
mask=Image.new('L',reg.size,0)
ImageDraw.Draw(mask).rounded_rectangle((0,0,reg.size[0]-1,reg.size[1]-1),radius=12*S,fill=255)
bg.paste(reg,(x0,y0),mask)
# edge 1px white 38% and top inner highlight white 55%
ov=Image.new('RGBA',(W,H),(0,0,0,0))
d=ImageDraw.Draw(ov)
d.rounded_rectangle((x0,y0,x1-1,y1-1),radius=12*S,outline=(255,255,255,int(255*.38)),width=1*S)
d.line((x0+12*S,y0+1*S,x1-12*S,y0+1*S),fill=(255,255,255,int(255*.55)),width=1*S)
bg=Image.alpha_composite(bg.convert('RGBA'),ov).convert('RGB')
bg.save(OUT+'arka-giris@2x.jpg',quality=78,progressive=True)
# logo: white hand + wordmark
hand=Image.open(R+'packages/ui/src/assets/el-izi-beyaz.png').convert('RGBA')
h=40*S
hand=hand.resize((round(hand.width*h/hand.height),h),Image.LANCZOS)
f=ImageFont.truetype('/tmp/st/mont.ttf',round(h*0.6)); f.set_variation_by_name('Bold')
txt='stüdyo.'; size=round(h*0.6); track=0.32*size
widths=[f.getlength(c) for c in txt]
tw=int(sum(widths)+track*(len(txt)-1))+2
gap=12*S
logo=Image.new('RGBA',(hand.width+gap+tw,h),(0,0,0,0))
logo.paste(hand,(0,0),hand)
d=ImageDraw.Draw(logo)
x=hand.width+gap
asc,desc=f.getmetrics()
bbox=f.getbbox('stüdyo.')
y=(h-(bbox[3]-bbox[1]))//2-bbox[1]
for c,wc in zip(txt,widths):
    d.text((x,y),c,font=f,fill=(255,255,255,255)); x+=wc+track
logo.save(OUT+'logo-beyaz@2x.png',optimize=True)
print(logo.size)
