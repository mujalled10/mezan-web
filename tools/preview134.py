"""preview134.py : v134 previews per brand, rows dark/light; cols home banner, settings, theme, offers, product, island, history, drawer, dock close-up"""
from PIL import Image,ImageDraw,ImageFont
W='/workspace/projects/6cbf8eb2-6cb5-42ca-8a38-61df3de88200/work/'
C=W+'v134-final/capF/'
try: F=ImageFont.truetype('/tmp/v134apk/assets/www/fonts/ThmanyahSans-Bold.woff2',20)
except Exception: F=ImageFont.load_default()
cols=[('home banner','home'),('settings','89459'),('theme','89493'),('offers','89449'),('product','89488'),('island','89473'),('history','89451'),('drawer','89479'),('dock','home')]
cw,ch=393,852
for br in ['emerald','lavender']:
    out=Image.new('RGB',(len(cols)*(cw+10)+10,2*(ch+40)+50),'#0b0b10'); d=ImageDraw.Draw(out)
    d.text((12,10),f'Mezan v134 — {br} (built APK assets, native-injection index) — top: dark, bottom: light',fill='white',font=F)
    for r,md in enumerate(['dark','light']):
        y=50+r*(ch+40)
        for i,(lab,f) in enumerate(cols):
            x=10+i*(cw+10)
            im=Image.open(f'{C}{f}-{br}-{md}.png').convert('RGB')
            if lab=='home banner': im=im.crop((0,0,393,560)).resize((393,560)); 
            if lab=='dock':
                c=im.crop((0,852-160,393,852)); im=Image.new('RGB',(393,852),'#0b0b10'); im.paste(c,(0,0)); im.paste(c.crop((0,0,393,160)).resize((393*2,320)).crop((0,0,393,320)),(0,200)); im.paste(c.crop((0,0,393,160)).resize((393*2,320)).crop((393,0,786,320)),(0,540))
            if im.size!=(cw,ch) and lab not in('home banner','dock'): im=im.resize((cw,ch))
            out.paste(im,(x,y+26)); d.text((x+4,y+2),f'{lab} · {md}',fill='#ddd',font=F)
    out.save(W+f'v134-preview-{br}.png',optimize=True); print(br,out.size)
