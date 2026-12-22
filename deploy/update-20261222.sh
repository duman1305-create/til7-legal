set -e
cd /root/til7com-site
B=https://duman1305-create.github.io/til7-legal
for f in SHA256SUMS install.sh README.md; do curl -fsS --retry 3 -m 30 -o "$f.new" "$B/deploy/$f"; done
[ "$(sha256sum install.sh.new | cut -c1-64)" = "$(grep ' ./install.sh$' SHA256SUMS.new | cut -c1-64)" ] || { echo "install.sh 校验不一致"; exit 1; }
[ "$(sha256sum README.md.new | cut -c1-64)" = "$(grep ' ./README.md$' SHA256SUMS.new | cut -c1-64)" ] || { echo "README 校验不一致"; exit 1; }
for f in SHA256SUMS install.sh README.md; do cp -p "$f" "$f.bak-20261222" 2>/dev/null || true; mv "$f.new" "$f"; done
bash install.sh fetch
SITE_HOSTS="til7.com www.til7.com" bash install.sh http
