#!/bin/bash
# til7.com 网站（隐私政策、协议、帮助页）部署到阿里云 121.43.35.237，root 运行
#
# 用法（在解压后的部署包目录里）：
#   bash install.sh fetch      （没有 zip 时）从 GitHub Pages 下载网页文件，按 SHA256SUMS 校验
#   bash install.sh precheck   只检查，不改任何东西
#   bash install.sh http       装 nginx，放网页，先用 http 打开（DNS 还没改也能做）
#   bash install.sh cert       申请 HTTPS 证书并开启 https（要先把 til7.com、www 解析到本机）
#   bash install.sh update     只更新网页文件
#   bash install.sh check      检查网页能不能打开
#
# 只新增 /etc/nginx/conf.d/til7-site.conf 和 /var/www/til7.com。
# 2026-12-22 起网站是一对一平台（index.html + assets/），运营后台 admin.til7.com 打开同一目录的 admin.html。
# 不会动：拆词服务（8080）、课堂的 til7-classroom.conf、LiveKit。
set -euo pipefail

SITE_HOSTS="${SITE_HOSTS:-til7.com www.til7.com admin.til7.com}"
PUBLIC_IP="${PUBLIC_IP:-121.43.35.237}"
CERT_EMAIL="${CERT_EMAIL:-support@til7.com}"
PIP_INDEX="${PIP_INDEX:-https://mirrors.aliyun.com/pypi/simple/}"
HERE="$(cd "$(dirname "$0")" && pwd)"
WEBROOT=/var/www/til7.com
CONF=/etc/nginx/conf.d/til7-site.conf
CERT_NAME=til7.com
SRC_BASE="${SRC_BASE:-https://duman1305-create.github.io/til7-legal}"

say()  { printf '\n== %s\n' "$*"; }
ok()   { printf '   [好] %s\n' "$*"; }
warn() { printf '   [注意] %s\n' "$*"; }
die()  { printf '   [停止] %s\n' "$*" >&2; exit 1; }
need_root() { [ "$(id -u)" = 0 ] || die "请用 root 运行（sudo -i 后再执行）"; }
resolve() { getent ahostsv4 "$1" 2>/dev/null | awk 'NR==1{print $1}'; }

precheck() {
  say "检查"
  (cd "$HERE" && sha256sum -c --quiet SHA256SUMS) && ok "部署包文件校验一致" || die "部署包文件校验不一致"
  [ -f "$HERE/site/index.html" ] && ok "网页文件齐全（$(find "$HERE/site" -type f | wc -l) 个）" || die "缺 site/"
  command -v nginx >/dev/null && ok "nginx 已安装" || warn "nginx 还没装（http 步骤会自动装）"
  if ss -ltnp 2>/dev/null | grep -E ':(80|443) ' | grep -vq nginx; then warn "80/443 被别的程序占用：$(ss -ltnp | grep -E ':(80|443) ' | awk '{print $NF}' | sort -u | tr '\n' ' ')"; else ok "80/443 没有被其他程序占用"; fi
  for h in $SITE_HOSTS; do ip=$(resolve "$h" || true); [ "$ip" = "$PUBLIC_IP" ] && ok "$h → $ip" || warn "$h 解析为「${ip:-无}」，应为 $PUBLIC_IP（DNS 还没改或没生效）"; done
  echo "   还需要在阿里云控制台确认：轻量服务器「防火墙」放行 TCP 80 和 443。"
}

fetch() {
  say "从 $SRC_BASE 下载网页文件"
  [ -f "$HERE/SHA256SUMS" ] || die "缺 SHA256SUMS"
  rm -rf "$HERE/site"
  awk '{print $2}' "$HERE/SHA256SUMS" | grep '^\./site/' | while read -r f; do
    rel="${f#./site/}"; mkdir -p "$HERE/site/$(dirname "$rel")"
    curl -fsS --retry 3 -m 30 -o "$HERE/site/$rel" "$SRC_BASE/$rel" || die "下载失败：$rel"
  done
  (cd "$HERE" && sha256sum -c --quiet SHA256SUMS) && ok "下载完成，校验一致" || die "校验不一致（GitHub Pages 可能还没更新完，等几分钟再试）"
}

install_nginx() { command -v nginx >/dev/null || dnf install -y nginx; mkdir -p /var/www/acme "$WEBROOT"; systemctl enable --now nginx; }

put_files() {
  local stage="$WEBROOT.new"; rm -rf "$stage"; cp -r "$HERE/site" "$stage"
  chown -R root:root "$stage"; find "$stage" -type d -exec chmod 755 {} +; find "$stage" -type f -exec chmod 644 {} +
  [ -d "$WEBROOT" ] && rm -rf "$WEBROOT.old" && mv "$WEBROOT" "$WEBROOT.old"
  mv "$stage" "$WEBROOT"; ok "网页已放到 $WEBROOT（上一版留在 $WEBROOT.old）"
}

site_block() { cat <<EOF
  root $WEBROOT;
  index index.html;
  charset utf-8;
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;
  location /.well-known/acme-challenge/ { root /var/www/acme; }
  gzip on; gzip_comp_level 5; gzip_min_length 1024; gzip_vary on;
  gzip_types text/css application/javascript text/javascript application/json image/svg+xml;
  location /assets/ { add_header Cache-Control "public, max-age=3600" always; add_header X-Content-Type-Options nosniff always; try_files \$uri =404; }
  if (\$host = admin.til7.com) { rewrite ^/\$ /admin.html last; }
  location = /config.js { add_header Cache-Control "no-cache" always; add_header X-Content-Type-Options nosniff always; }
  location ~* \.(html)\$ { add_header Cache-Control "no-cache" always; add_header X-Content-Type-Options nosniff always; }
  location / { try_files \$uri \$uri/ =404; }
EOF
}

write_conf() {
  [ -f "$CONF" ] && cp -p "$CONF" "/etc/nginx/til7-site.conf.bak-$(date +%Y%m%d%H%M%S)"
  if [ -f "/etc/letsencrypt/live/$CERT_NAME/fullchain.pem" ]; then
    { echo "server {"; echo "  listen 80;"; echo "  server_name $SITE_HOSTS;"; echo "  location /.well-known/acme-challenge/ { root /var/www/acme; }"; echo "  location / { return 301 https://\$host\$request_uri; }"; echo "}"
      echo "server {"; echo "  listen 443 ssl;"; echo "  http2 on;"; echo "  server_name $SITE_HOSTS;"
      echo "  ssl_certificate /etc/letsencrypt/live/$CERT_NAME/fullchain.pem;"; echo "  ssl_certificate_key /etc/letsencrypt/live/$CERT_NAME/privkey.pem;"
      echo "  add_header Strict-Transport-Security \"max-age=31536000\" always;"; site_block; echo "}"; } > "$CONF"
  else
    { echo "server {"; echo "  listen 80;"; echo "  server_name $SITE_HOSTS;"; site_block; echo "}"; } > "$CONF"
  fi
  if ! nginx -t 2>/dev/null; then
    # 老版本 nginx 不认识 "http2 on"
    sed -i 's/^  http2 on;$//; s/listen 443 ssl;/listen 443 ssl http2;/' "$CONF"
  fi
  nginx -t || die "nginx 配置检查没通过，没有重载"
  systemctl reload nginx; ok "nginx 已重载（$CONF）"
}

http() { say "放网页（http）"; install_nginx; put_files; write_conf; check; }

cert() {
  say "申请 HTTPS 证书（Let's Encrypt，免费）"
  for h in $SITE_HOSTS; do [ "$(resolve "$h" || true)" = "$PUBLIC_IP" ] || die "$h 还没解析到 $PUBLIC_IP，先改 DNS，等几分钟再试"; done
  install_nginx; [ -f "$CONF" ] || { put_files; write_conf; }
  if [ ! -x /opt/certbot/bin/certbot ]; then python3 -m venv /opt/certbot; /opt/certbot/bin/pip install -q -i "$PIP_INDEX" --upgrade pip certbot; fi
  local args=(); for h in $SITE_HOSTS; do args+=(-d "$h"); done
  /opt/certbot/bin/certbot certonly --webroot -w /var/www/acme --cert-name "$CERT_NAME" "${args[@]}" \
    --non-interactive --agree-tos -m "$CERT_EMAIL" --keep-until-expiring --expand --deploy-hook "systemctl reload nginx"
  ok "证书到期：$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/$CERT_NAME/fullchain.pem" | cut -d= -f2)"
  if ! systemctl list-unit-files til7-certbot.timer >/dev/null 2>&1 || ! systemctl is-enabled --quiet til7-certbot.timer 2>/dev/null; then
    cat > /etc/systemd/system/til7-certbot.service <<'EOF'
[Unit]
Description=Renew til7 HTTPS certificates
[Service]
Type=oneshot
ExecStart=/opt/certbot/bin/certbot renew --quiet --deploy-hook "systemctl reload nginx"
EOF
    cat > /etc/systemd/system/til7-certbot.timer <<'EOF'
[Unit]
Description=Renew til7 HTTPS certificates twice a day
[Timer]
OnCalendar=*-*-* 03,15:17:00
RandomizedDelaySec=1h
Persistent=true
[Install]
WantedBy=timers.target
EOF
    systemctl daemon-reload; systemctl enable --now til7-certbot.timer
  fi
  ok "自动续期已开"
  write_conf; check
}

check() {
  say "检查网页"
  local scheme=http; [ -f "/etc/letsencrypt/live/$CERT_NAME/fullchain.pem" ] && scheme=https
  local first; first=$(echo $SITE_HOSTS | awk '{print $1}')
  for p in / /config.js /assets/app.mjs /assets/vendor/supabase-2.45.4/supabase.js /admin.html /privacy.html /terms.html /support.html /dict/privacy.html /dict/support.html /keyboard/ /keyboard/privacy.html; do
    code=$(curl -s -o /dev/null -w '%{http_code}' --resolve "$first:80:127.0.0.1" --resolve "$first:443:127.0.0.1" "$scheme://$first$p" || true)
    [ "$code" = 200 ] && ok "$scheme://$first$p 200" || warn "$scheme://$first$p 返回 $code"
  done
  curl -s --resolve "$first:80:127.0.0.1" --resolve "$first:443:127.0.0.1" "$scheme://$first/" | grep -q 'ICP' && ok "首页底部有备案号" || warn "首页没找到备案号"
}

need_root
case "${1:-}" in
  fetch) fetch;; precheck) precheck;; http) http;; cert) cert;; update) say "更新网页"; put_files; check;; check) check;;
  *) sed -n '2,13p' "$0"; exit 2;;
esac
