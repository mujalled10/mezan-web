"""v134: user v130 APK + mz-2155.js (= mz-2153.js + mz-2154-add.js) (tag before </body>) + early governor inline after <head> + hero/deals/*.webp.
usage: build_v132.py <src.apk> <mz-2153.js> <early.js> <deals_dir_with_webp> <out.apk> [index_out_for_harness]"""
import zipfile,re,sys,os,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from patch_user_layers import patch as uparch
src,layer,early,deals,out=sys.argv[1:6]
def patch_index(s):
    s=re.sub(r'<script src="/mz-215[2345]\.js[^"]*" defer></script>','',s)
    s=re.sub(r'<script id="mz153gov">.*?</script>','',s,flags=re.S)
    s=s.replace('<head>','<head><script id="mz153gov">'+open(early).read().strip()+'</script>',1)
    i=s.rfind('</body>'); return s[:i]+'<script src="/mz-2155.js?v=134" defer></script>'+s[i:]
if src.endswith('.html'):
    open(out,'w').write(patch_index(open(src).read())); print('index',out); sys.exit()
zin=zipfile.ZipFile(src); zout=zipfile.ZipFile(out,'w')
def put(name,data,ctype,dt,attr):
    zi=zipfile.ZipInfo(name,date_time=dt); zi.compress_type=ctype; zi.external_attr=attr
    if ctype==zipfile.ZIP_STORED:
        off=zout.fp.tell(); hdr=30+len(name.encode('utf8'))
        al=4096 if name.endswith('.so') else 4
        zi.extra=b'\x00'*((al-(off+hdr)%al)%al)
    zout.writestr(zi,data)
skip=set(['assets/www/mz-2152.js','assets/www/mz-2153.js','assets/www/mz-2154.js','assets/www/mz-2155.js'])
webps=sorted(glob.glob(os.path.join(deals,'*.webp')))
for w in webps: skip.add('assets/www/hero/deals/'+os.path.basename(w))
for it in zin.infolist():
    n=it.filename
    if n.startswith('META-INF/') and re.search(r'\.(SF|RSA|EC|DSA|MF)$',n): continue
    if n in skip: continue
    data=zin.read(n)
    if n=='assets/www/index.html': data=patch_index(data.decode('utf8')).encode('utf8')
    data=uparch(n,data)
    put(n,data,it.compress_type,it.date_time,it.external_attr)
dt=(2026,12,26,3,0,0)
put('assets/www/mz-2155.js',open(layer,'rb').read(),zipfile.ZIP_DEFLATED,dt,0)
for w in webps: put('assets/www/hero/deals/'+os.path.basename(w),open(w,'rb').read(),zipfile.ZIP_STORED,dt,0)
zout.close(); print('built',out,len(webps),'webp')
