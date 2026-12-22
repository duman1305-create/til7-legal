set -e
cd /root/til7com-site
B=https://duman1305-create.github.io/til7-legal/deploy
want=$(curl -fsS --retry 5 -m 30 "$B/site.tar.gz.sha256")
rm -f site.tar.gz
for i in $(seq 1 15); do
  curl -sS -C - -m 120 -o site.tar.gz "$B/site.tar.gz" || true
  [ -f site.tar.gz ] && [ "$(sha256sum site.tar.gz | cut -c1-64)" = "$want" ] && { echo "download ok ($i)"; break; }
  [ $i = 15 ] && { echo "download failed"; exit 1; }
  echo "retry $i ($(stat -c%s site.tar.gz 2>/dev/null || echo 0) bytes)"; sleep 3
done
rm -rf site && tar xzf site.tar.gz
sha256sum -c --quiet SHA256SUMS && echo "checksums ok"
SITE_HOSTS="til7.com www.til7.com" bash install.sh http
