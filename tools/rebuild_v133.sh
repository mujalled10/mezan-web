#!/bin/sh
# full v133 build: layer concat -> unsigned APK -> sign+verify -> extract assets to /tmp/v133x + native-injection harness index
set -e
cd "$(dirname $0)"
./mk133.sh >/dev/null
python3 build_v133.py mezan-v130-user.apk mz-2154.js mz-2154-early.js deal-art/apk /tmp/v133-unsigned.apk
rm -f mezan-v133.apk mezan-v133.apk.idsig
./sign_v133.sh /tmp/v133-unsigned.apk mezan-v133.apk
rm -rf /tmp/v133x && mkdir -p /tmp/v133x && (cd /tmp/v133x && unzip -q "$OLDPWD/mezan-v133.apk" 'assets/*')
python3 - <<'PY'
base=open('/tmp/v130w/index-base.html').read()
i=base.find('<link rel="stylesheet" href="/mezan-unified.css">'); j=base.find('</head>',i)
apk=open('/tmp/v133x/assets/www/index.html').read(); k=apk.find('</head>')
open('/tmp/v133x/assets/www/index-native.html','w').write(apk[:k]+base[i:j]+apk[k:]); print('native index ok')
PY
