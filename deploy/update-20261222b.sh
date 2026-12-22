set -e
cd /root/til7com-site
B=https://duman1305-create.github.io/til7-legal/deploy
want=$(curl -fsS --retry 5 -m 30 "$B/site.tar.gz.sha256")
for i in 1 2 3 4 5 6 7 8 9 10; do curl -fsS -C - --retry 3 -m 120 -o site.tar.gz "$B/site.tar.gz" && [ "$(sha256sum site.tar.gz | cut -c1-64)" = "$want" ] && break; echo "retry $i"; [ $i = 10 ] && { echo "download failed"; exit 1; }; sleep 3; [ "$(sha256sum site.tar.gz | cut -c1-64)" != "$want" ] && [ $(stat -c%s site.tar.gz) -ge 0 ] && true; done
rm -rf site && tar xzf site.tar.gz
sha256sum -c --quiet SHA256SUMS && echo "checksums ok"
SITE_HOSTS="til7.com www.til7.com" bash install.sh http
