#!/bin/sh
# v134 layer: mz-2155.js = mz-2154.js + mz-2155-add.js ; stage harness tree /tmp/v134x (no APK)
set -e
cd "$(dirname $0)"
cat mz-2152.js mz-2153-add.js > mz-2153.js
cat mz-2153.js mz-2154-add.js > mz-2154.js
cat mz-2154.js mz-2155-add.js > mz-2155.js
node --check mz-2155.js
if [ ! -d /tmp/v134x ]; then mkdir -p /tmp/v134x && (cd /tmp/v134x && unzip -q "$OLDPWD/mezan-v133.apk" 'assets/*'); fi
python3 patch_user_layers.py /tmp/v130/assets/www /tmp/v134x/assets/www
cp mz-2155.js /tmp/v134x/assets/www/mz-2155.js; rm -f /tmp/v134x/assets/www/mz-2154.js
cp deal-art/apk/*.webp /tmp/v134x/assets/www/hero/deals/ 2>/dev/null || true
python3 build_v134.py /tmp/v130/assets/www/index.html mz-2155.js mz-2154-early.js deal-art/apk /tmp/v134x/assets/www/index.html
python3 - <<'PY'
base=open('/tmp/v130w/index-base.html').read()
i=base.find('<link rel="stylesheet" href="/mezan-unified.css">'); j=base.find('</head>',i)
apk=open('/tmp/v134x/assets/www/index.html').read(); k=apk.find('</head>')
open('/tmp/v134x/assets/www/index-native.html','w').write(apk[:k]+base[i:j]+apk[k:]); print('native index ok')
PY
