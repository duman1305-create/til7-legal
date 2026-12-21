# til7.com 网站上线（备案通过后）

网页内容来自 `00_共用资料/til7-legal`，和 GitHub Pages 上的是同一份：一对一的隐私政策、服务协议和帮助页，词典和输入法的隐私页、帮助页。每页底部都有备案号「浙ICP备2026096685号」，链接到 beian.miit.gov.cn。
App 里和 App Store 里登记过的旧网址（til7.com/dict/privacy.html、/dict/support.html、/keyboard/privacy.html、/keyboard/#support、/privacy.html、/terms.html）全部能打开。

## 步骤（全部免费）

1. **阿里云控制台 → 轻量应用服务器 til7 → 防火墙**：确认放行 TCP 80 和 TCP 443。
2. **上传部署包**：在服务器的「远程连接（Workbench）」里把 zip 上传到 /root，然后执行：
   ```
   cd /root && unzip -o til7com-site_*.zip && cd til7com-site_*/ && bash install.sh precheck && bash install.sh http
   ```
3. **改 DNS**：til7.com 现在的 DNS 在 Hostinger（hPanel → 域名 → til7.com → DNS / Nameservers）。只新增或修改这两条，**MX、TXT（SPF/DKIM/DMARC）、autoconfig、autodiscover 都不要动**，否则邮箱会收不到信：
   | 类型 | 名称 | 值 | TTL |
   | --- | --- | --- | --- |
   | A | @ | 121.43.35.237 | 600 |
   | A | www | 121.43.35.237 | 600 |
   原来 @ 的 ALIAS 记录和 www 的 CNAME 记录指向 Hostinger CDN，要先删掉，A 记录才能加上。
4. **申请 HTTPS 证书**：DNS 生效后（一般 10 分钟到 1 小时），在 Workbench 执行：
   ```
   bash install.sh cert
   ```
5. 打开 https://til7.com 确认页面正常。

以后网页有改动：在本机运行 `bash pack.sh` 重新打包，上传后执行 `bash install.sh update`。

## 还要做

- **公安备案**：网站开通后 30 天内，在全国互联网安全管理服务平台（beian.mps.gov.cn）办理，拿到公安备案号后加到页面底部。
- 管局通知里如果写的网站备案号带后缀（比如「-2」），把页面底部的备案号改成带后缀的完整号码。
