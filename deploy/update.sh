# til7.com 网站更新：在服务器上 sudo bash update.sh [update|http|cert]
# 一次下载 site.tar.gz（国内逐个文件从 GitHub Pages 下载会超时），校验后再交给 install.sh。
set -e
mkdir -p /root/til7com-site && cd /root/til7com-site
B=https://duman1305-create.github.io/til7-legal/deploy
get() { for i in $(seq 1 15); do curl -sS -C - -m 120 -o "$1.part" "$B/$1" && return 0; echo "retry $1 $i"; sleep 3; done; return 1; }
rm -f *.part
for f in SHA256SUMS install.sh README.md site.tar.gz.sha256; do curl -fsS --retry 5 -m 30 -o "$f.part" "$B/$f"; done
for f in install.sh README.md; do
  [ "$(sha256sum $f.part | cut -c1-64)" = "$(grep " ./$f\$" SHA256SUMS.part | cut -c1-64)" ] || { echo "$f 校验不一致"; exit 1; }
done
want=$(cut -c1-64 site.tar.gz.sha256.part)
for i in 1 2 3; do get site.tar.gz || true; [ "$(sha256sum site.tar.gz.part | cut -c1-64)" = "$want" ] && break; rm -f site.tar.gz.part; [ $i = 3 ] && { echo "site.tar.gz 下载失败"; exit 1; }; done
echo "下载完成，校验一致"
for f in SHA256SUMS install.sh README.md site.tar.gz.sha256 site.tar.gz; do mv "$f.part" "$f"; done
rm -rf site && tar xzf site.tar.gz
sha256sum -c --quiet SHA256SUMS && echo "全部文件校验一致"
bash install.sh "${1:-update}"
