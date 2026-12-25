#!/bin/sh
# rebuild layer + harness index: mz-2154.js = mz-2153.js + mz-2154-add.js
cd "$(dirname $0)"
cat mz-2152.js mz-2153-add.js > mz-2153.js
cat mz-2153.js mz-2154-add.js > mz-2154.js
cp mz-2154.js /tmp/v130w/mz-2154.js
python3 build_v133.py /tmp/v130w/index-base.html mz-2154.js mz-2154-early.js deal-art/apk /tmp/v130w/index-133.html
