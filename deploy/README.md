# SUGARGOO PC · 阿里云 ECS 部署操作手册

同一台 ECS 更新代码，直接看 [三、发布新版本](#三发布新版本)。换服务器或重装系统，从 [二、首次部署](#二首次部署) 开始。

## 一、上次做了什么

2026 年 12 月 10 日，在阿里云杭州 ECS（2 核、2 GiB，Alibaba Cloud Linux 3，x86_64）部署了当时的本地工作区版本。

1. 在本机运行 `npm run build`，用阿里云 Workbench 将构建产物和 API 文件上传到 ECS。
2. 在 ECS 安装 Nginx 和 Node.js 22.18.0。Nginx 提供首页和静态资源，将 `/api/` 转发到 `127.0.0.1:3001`，并为 Vue Router 提供刷新回退。
3. 启用 Nginx 和 `sugargoo-api` 的开机启动。在 ECS 安全组添加 TCP 80 入方向规则，Node API 只监听本机。
4. 从公网 IP 检查了首页和 `/api/home`，两者均返回 HTTP 200。此次验证使用 HTTP，域名、备案与 HTTPS 留待正式上线配置。

| 内容 | 位置 |
| --- | --- |
| 前端构建产物 | `/opt/sugargoo-pc/dist/` |
| Node API 与演示数据 | `/opt/sugargoo-pc/server/` |
| 商品详情演示数据 | `/opt/sugargoo-pc/details.json` |
| Nginx 原始配置 | 仓库 [nginx.conf](nginx.conf) → ECS `/etc/nginx/conf.d/sugargoo.conf` |
| API 服务定义 | 仓库 [sugargoo-api.service](sugargoo-api.service) → ECS `/etc/systemd/system/sugargoo-api.service` |

当前 API 读取本地 JSON 文件。商品、运费和汇率使用演示数据，部署后仍是演示站。

## 二、首次部署

### 1. 在本机打包

在仓库根目录执行。`nvm use` 需要本机已安装 nvm，项目的 `.nvmrc` 指定 Node 24。构建从当前工作区读取文件，包括未提交的修改，打包前用 `git status --short` 确认它们都属于本次发布。

```bash
(
  set -e
  nvm use
  node -v
  npm ci
  VITE_API_BASE_URL=/api npm run build

  COPYFILE_DISABLE=1 tar -czf /tmp/sugargoo-release.tgz \
    dist server details.json deploy/nginx.conf deploy/sugargoo-api.service
  tar -tzf /tmp/sugargoo-release.tgz | sed -n '1,15p'
)
```

压缩包包含前端产物、API 及配置。前端构建时固定使用同源 `/api`，因此部署后换成域名仍可沿用同一份构建产物。

### 2. 登录并上传文件

1. 打开阿里云 ECS 控制台，选择目标地域和实例，核对实例名称与公网 IP。
2. 打开 **远程连接 → 通过 Workbench 远程连接**。本次使用 `root` 和 Workbench 免密连接。首次使用时可能提示创建 Workbench 服务关联角色。
3. 打开左侧 **文件管理**，右键 `root` 目录，选 **上传**，选择本机 `/tmp/sugargoo-release.tgz`。等任务显示成功后，在 ECS 终端执行 `ls -lh /root/sugargoo-release.tgz`。如果使用普通账号，上传到该账号可写的目录，再用 `sudo` 将包放到 `/root/`，以下服务器命令均以 `root` 执行。 [Workbench 文件管理说明](https://help.aliyun.com/zh/ecs/user-guide/manage-files)

### 3. 安装运行环境并启动

以下命令适用于和上次相同的 Alibaba Cloud Linux 3 x86_64。用于空白 ECS。如果服务器已经运行了其他网站，先通过 `ss -lntp` 和 `nginx -T` 检查 80 端口及现有站点，再为本项目安排站点配置。

在 ECS 上执行 `uname -m`，确认输出 `x86_64`。下面以 `v22.24.0` 为例，新装时可以在 Node.js 官网选择更新的 22.x 补丁版本并修改 `node_version`。安装命令会校验下载包，并让 `ExecStart` 指向本次安装的 Node。 [Node.js 22 下载目录](https://nodejs.org/dist/latest-v22.x/)

```bash
(
  set -e
  yum install -y nginx xz

  node_version=v22.24.0
  node_dir="node-${node_version}-linux-x64"
  node_archive="${node_dir}.tar.xz"
  node_url="https://nodejs.org/dist/${node_version}"
  cd "$(mktemp -d)"
  curl -fsSLO "$node_url/$node_archive"
  curl -fsSLO "$node_url/SHASUMS256.txt"
  awk -v name="$node_archive" '$2 == name' SHASUMS256.txt | sha256sum -c -
  tar -xJf "$node_archive" -C /opt
  "/opt/$node_dir/bin/node" -v

  install -d -m 0755 /opt/sugargoo-pc
  tar --no-same-owner -xzf /root/sugargoo-release.tgz -C /opt/sugargoo-pc
  cd /opt/sugargoo-pc
  chmod -R a+rX dist server details.json
  install -m 0644 deploy/nginx.conf /etc/nginx/conf.d/sugargoo.conf
  sed "s|/opt/node-v22.18.0-linux-x64/bin/node|/opt/$node_dir/bin/node|" \
    deploy/sugargoo-api.service > /etc/systemd/system/sugargoo-api.service

  nginx -t
  systemctl daemon-reload
  systemctl enable --now sugargoo-api nginx
)
```

先执行 [四、验收与故障处理](#四验收与故障处理) 中的服务器本机检查，通过后再开通访问入口。临时远程验收时，可以在实例详情的 **安全组 → 入方向 → 增加规则** 中允许 TCP 80，来源填写验收电脑的公网 IPv4 `/32`。正式对外提供 HTTPS 后，按需向公众开放 TCP 443 和用于跳转的 TCP 80。3001 由 Nginx 在服务器内访问，安全组无需添加。 [阿里云安全组配置说明](https://help.aliyun.com/zh/ecs/user-guide/security-groups-for-different-use-cases)

### 4. 配置域名与 HTTPS

部署和服务器本机验收可以先做。杭州属于中国内地地域，正式公开提供网站服务前需要完成相应备案，直接用公网 IP 对外提供服务同样适用。阿里云代备案系统支持域名备案，正式上线可使用已有且符合条件的域名，或注册一个域名。 [阿里云网站备案要求](https://help.aliyun.com/zh/icp-filing/basic-icp-service/product-overview/icp-filing-requirements-for-a-regular-website)

1. 核对 ECS 和域名的备案资格，完成域名实名认证及 ICP 备案。备案完成后，按要求展示备案号并办理公安联网备案。 [阿里云备案快速入门](https://help.aliyun.com/zh/icp-filing/basic-icp-service/getting-started/quick-start-for-icp-filing-for-personal-websites)
2. 在域名的 DNS 管理页添加 `A` 记录，指向 ECS 公网 IPv4。只用根域名就添加 `@`，需要 `www` 则另加一条。 [阿里云建站指南](https://help.aliyun.com/zh/ecs/user-guide/build-a-website/)
3. 为实际使用的域名申请证书。在 Nginx 的 HTTPS 站点中设置域名、证书和私钥，并保留现有 `root`、`/api/` 转发及路由回退。执行 `nginx -t && systemctl reload nginx`，在安全组放通 TCP 443。HTTPS 验证通过后，可将 HTTP 重定向到 HTTPS。 [阿里云 Nginx 证书配置说明](https://help.aliyun.com/zh/ssl-certificate/install-ssl-certificates-on-nginx-servers-or-tengine-servers)

## 三、发布新版本

在本机按「在本机打包」生成新包，用 Workbench 上传并替换 `/root/sugargoo-release.tgz`。以下命令适用于现有 ECS。它先在独立目录解包，再把旧的 `dist`、`server` 及已有的 `details.json` 移到备份目录，最后启用新文件，过程会有短暂切换时间。

```bash
(
  set -e
  app=/opt/sugargoo-pc
  stage=$(mktemp -d /opt/sugargoo-stage.XXXXXX)

  tar --no-same-owner -xzf /root/sugargoo-release.tgz -C "$stage"
  test -s "$stage/dist/index.html"
  test -s "$stage/server/index.js"
  test -s "$stage/details.json"
  test -d "$app/dist"
  test -d "$app/server"
  chmod -R a+rX "$stage/dist" "$stage/server" "$stage/details.json"

  backup=$(mktemp -d /opt/sugargoo-backup.XXXXXX)
  printf '本次备份目录：%s\n' "$backup"
  mv "$app/dist" "$app/server" "$backup/"
  if [ -f "$app/details.json" ]; then
    mv "$app/details.json" "$backup/"
  fi
  mv "$stage/dist" "$stage/server" "$stage/details.json" "$app/"
  systemctl restart sugargoo-api
)
```

记录命令输出的备份目录，再执行下节验收。以上步骤只发布应用文件，因此同一台服务器上已经配置好的域名和证书可继续使用。若本次确实改了 Nginx 或 systemd 配置，先备份线上配置，再单独合并。改 Nginx 后运行 `nginx -t && systemctl reload nginx`。改服务定义后运行 `systemctl daemon-reload && systemctl restart sugargoo-api`，核对 `ExecStart` 仍指向该服务器实际安装的 Node。

## 四、验收与故障处理

**先在 ECS 终端检查。** 如果已切换到仅域名访问或 HTTP 跳转，下面首页和代理检查改用实际 HTTPS 域名，或加正确的 `Host` 请求头检查对应站点。

```bash
nginx -t
systemctl is-active nginx sugargoo-api
systemctl is-enabled nginx sugargoo-api
curl -fsSI http://127.0.0.1/
curl -fsS -o /dev/null -w 'Node API HTTP %{http_code}\n' \
  http://127.0.0.1:3001/api/home
curl -fsS -o /dev/null -w 'Nginx API HTTP %{http_code}\n' \
  http://127.0.0.1/api/home
curl -fsS -o /dev/null -w '商品详情 API HTTP %{http_code}\n' \
  http://127.0.0.1/api/products/detail
```

两个服务应显示 `active` 和 `enabled`，首页及 API 检查都应返回 200。若首页显示 Nginx 欢迎页，检查 `nginx -T` 中当前站点的 `listen` 和 `root` 是否匹配本项目。

**再从本机验收。** 在已配置的验收网络使用 ECS 公网 IP，正式上线时使用 HTTPS 域名。把下面示例地址替换为实际地址。

```bash
site_url=https://example.com
curl -fsSI "$site_url/"
curl -fsS -D - -o /dev/null "$site_url/api/home"
curl -fsS -D - -o /dev/null "$site_url/api/products/detail"
```

API 应返回 `200` 且 `Content-Type` 为 `application/json`。在浏览器打开首页，检查商品图片和列表是否加载，确认页面变化确实来自本次发布。

| 现象 | 排查方法 |
| --- | --- |
| 服务器本机正常，外部超时 | 核对公网 IP 或 DNS、ECS 安全组入方向规则，以及系统防火墙对应端口。 |
| 首页正常，`/api/home` 返回 502 | 先请求本机 `127.0.0.1:3001/api/home`，再看 `journalctl -u sugargoo-api -n 60 --no-pager`。检查 Node 路径和 `server/` 文件权限。 |
| 首页能打开，但白屏或图片缺失 | 打开浏览器开发者工具的「网络」页，检查 JS、CSS、图片请求。确认上传的是本次构建生成的完整 `dist/`，检查 `curl` 返回的首页是否为项目页面。 |
| Nginx 配置报错或出现站点冲突警告 | 用 `nginx -t` 查看报错，用 `nginx -T` 定位重复的 `listen`、`default_server` 或 `server_name`。确认正确站点接管后再重载。 |

## 五、回退到上一版

如果新版本验收失败，在 ECS 上将 `backup=` 替换为发布时记录的旧版本目录。下面会将失败版本移到另一个目录，供后续排查。

```bash
(
  set -e
  app=/opt/sugargoo-pc
  backup=/opt/sugargoo-backup.XXXXXX
  test -s "$backup/dist/index.html"
  test -s "$backup/server/index.js"

  retired=$(mktemp -d /opt/sugargoo-retired.XXXXXX)
  for entry in dist server details.json; do
    if [ -e "$app/$entry" ]; then
      mv "$app/$entry" "$retired/"
    fi
    if [ -e "$backup/$entry" ]; then
      cp -a "$backup/$entry" "$app/"
    fi
  done
  systemctl restart sugargoo-api
)
```

完成后重新验收首页与 API。如果本次还更改了 Nginx 或 systemd 配置，也恢复各自的备份并按上节说明重载。
