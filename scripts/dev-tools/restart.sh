#!/bin/sh
# Rebuild everything and restart the local production server on :4400 (QA helper).
cd "$(dirname "$0")/../.."
pkill -f "node apps/api/dist/server[.]mjs" 2>/dev/null
node apps/web/scripts/build.mjs >/dev/null 2>&1 || { node apps/web/scripts/build.mjs; exit 1; }
(cd apps/api && node build.mjs >/dev/null 2>&1)
NODE_ENV=production PORT=4400 PUBLIC_SITE_URL=http://127.0.0.1:4400 nohup node apps/api/dist/server.mjs > /tmp/munchup-server.log 2>&1 &
sleep 0.8
curl -s -o /dev/null -w "server %{http_code}\n" http://127.0.0.1:4400/
