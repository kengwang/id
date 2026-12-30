# Kengwang 个人主页

Nuxt 4、Vue 3、Bun。首页、项目、GitHub 公开动态、友链和公钥目录均预渲染为静态页面。

## 本地运行

需要 Bun 1.4.2 和 Node.js 24。依赖版本与锁文件一同提交。

```sh
bun install --frozen-lockfile
bun run dev
```

```sh
bun test
bun run check
bun run generate
bun run verify:static
bun run preview
```

预览地址为 `http://127.0.0.1:3000/`。`PORT` 可改变端口。部署目录是 `.output/public`。

## 内容

| 内容 | 文件 | 更新方式 |
| --- | --- | --- |
| 个人资料与社交链接 | `content/site.ts` | 手动编辑 |
| 精选项目与贡献 | `content/projects.ts` | 手动编辑，保留归属 |
| 友链 | `content/friends.json` | 手动编辑；`bun scripts/import-friends.ts` 重新导入博客公开友链 |
| GitHub 仓库与动态 | `content/github.json` | `bun run sync:github` |
| 公钥注册表 | `content/keys.ts` | 添加注册记录后 `bun run keys:build` |
| 公钥原始材料 | `content/key-material/` | 仅放公开导出 |

GitHub 数据有构建时快照；浏览器访问时尝试刷新，缓存 15 分钟，超时或限流保留已有内容。`GITHUB_TOKEN` 仅可供构建脚本使用，不能改成 `NUXT_PUBLIC_` 环境变量。快照只包含公开 API 数据。

头像和项目截图来源见 `content/assets/SOURCES.md`。友链来自公开博客，其存在不表示对方已确认本站地址。页面使用 WebP 与响应式尺寸；安装 ImageMagick 后可用 `bun run assets:build` 重新生成。部署直接使用提交的图片，无需安装图片工具。

## 首页交互

- `app/utils/voxel.ts` 定义头像模型，`usePortrait.ts` 处理操作，`portraitGL.ts` 用 Three.js 批量绘制。拖动或按左右方向键旋转，Home 键复位。拆解和组装仅通过右下角图层按钮触发。按住 Shift、双指触摸或点击扫描图标透视电路。
- 在首页按 F2 或连点三次 KW 进入调试视图，点选体素查看部件、模型坐标和颜色，Esc 退出。统计值来自当前画面。减少动态效果时停用自动运动和解体，保留手动旋转和拆解。
- WebGL 2 不可用时回退到 Canvas 2D，保留表情、组装和旋转。关闭 JavaScript 时显示原头像。
- `shared/activity.ts` 按上海时区把公开事件归入日历。着色只表示当前数据里有对应的事件，未着色的日期不能用于推断当天没有贡献。
- `app/components/KeyArt.vue` 根据公开指纹生成装饰图案。核对身份时请比对完整指纹。

### 维护面板与彩蛋

轻点护目镜的左眼或右眼会眨眼，来回摸红色头顶会比心。在头顶按住约 0.3 秒再拖动，可以拎起头像。点击头像只触发表情或当前模式的操作，长按不会让体素散开。需要 WebGL 2 才能显示完整的机械手和分区交互。

悬浮头像可以沿屏幕边缘躲藏，快速拖动并松手会反弹。启用减少动态效果后保留回顶、拖动停靠和手动旋转。浏览器的 `kw-portrait-v1` 仅保存访问次数、摸头次数和上次访问日，数据不上传。禁用存储时仍可使用。

把头像转到背面后点 KW 盖板，或聚焦头像按 End。时钟使用访客本地时间，二维码编码构建时的站点地址和子路径。点下方接口可展开静态数据入口，Reset 只重播启动动画。电源键让头像落地熄屏并停用悬浮小人，点右下角电源键可重新开机。站内导航保留关机状态，整页刷新恢复开机。点击 404 头像可修复并回首页。

拖动 KW 可散开像素。首页输入 ↑ ↑ ↓ ↓ ← → ← → B A 可开启十秒低分辨率模式。头像还会响应空闲、快速旋转、网络与主题变化。

### 贡献城市

点击播放可从 2017 年开始回放，时间轴支持逐日定位，年份选择器定位到所选年份的最后一个已收录日期。切换夜景后可按当前视角导出 3840×2160 PNG。地标和页脚方块下的地下开发史共用 `content/milestones.ts`，日期采用 GitHub 仓库的创建时间、版本发布时间或博客发表时间（UTC）。`/data/milestones.json` 提供同一份记录。最早可见仓库按目前仍公开的仓库排序，包含 Fork。

### 本地工具与彩蛋

- 首页头像从顶部滚出后会缩成悬浮头像。拖动可停靠在左右两侧，键盘左右键也可切换。底部刻度显示阅读进度，点击头像回到顶部。
- 将照片拖到首页或点头像旁的图片图标，调节精度和深度，拖动旋转或按方向键，导出透明背景 PNG。图片、视频与音频均在浏览器中处理。
- 点击导航栏行星或按 G，按需加载 Rapier 2D，让可见元素的副本落下。拖放可抛掷，Esc 或恢复按钮退出。原页面保留表单和滚动状态。

### 日历数据

`bun run sync:calendar` 更新 GitHub 公开日历。加 `--all` 可重新抓取所有年份。每次 Pages 构建刷新当年数据，失败时保留已有年份。每栋楼代表一天，颜色和高度表示当天贡献数。点击后优先显示已有的当天公开事件，并提供 GitHub 当天链接。贡献日历和公开事件是两个数据源，日期及数量可能不同。

首批 2017–2025 年数据来自 GitHub 的公开贡献日历。2026 年截至 12 月 13 日的快照来自 [公开日历镜像](https://github-contributions-api.jogruber.de/v4/kengwang?y=2026)，总数与 GitHub GraphQL 核对一致。只保存每日计数。

## 公钥

已合并 GitHub 和个人 README 中公开的 OpenPGP 导出，核对主指纹，并保留来源文件。主指纹：

```text
74D0 0E59 16D4 6829 5114 CCDD 9ED4 CB8A 0CF4 2B18
```

OpenPGP 的两个有效子钥属于同一主钥，页面可展开查看。不会把重复导出当成新身份。SSH 目录包含本人明确提供的两份本地公钥：Kengwang SSH 与 Kengwang Agent。重新导入公开来源：`bun run keys:import`；SSH 导出会暂存于 `content/key-material/imported/`，审核后添加注册记录。

每份使用中的 SSH 认证公钥可一键复制 curl 授权命令，也可展开 `~/.ssh/authorized_keys` 查看完整命令。命令通过 `curl -fsSL` 获取本站对应公钥的固定原文地址，下载失败或响应为空时停止；下载成功后，为当前用户创建目录和文件、设置 700/600 权限、保留已有内容并避免重复追加同一公钥行，文件末尾没有换行也能安全追加。命令在 POSIX shell 中执行，URL 自动跟随构建时的源站与部署子路径。OpenPGP、签名专用或历史公钥不提供 SSH 授权操作。

| 地址 | 内容 |
| --- | --- |
| `/keys/` | 可搜索的公钥目录 |
| `/keys/index.json` | 完整元数据、指纹、状态、来源、SHA-256、直链与适用的 SSH 授权命令 |
| `/keys/gpg.asc` | 所有使用中的 OpenPGP 公钥 |
| `/keys/openpgp/74d00e5916d468295114ccdd9ed4cb8a0cf42b18.asc` | 固定 ID 的公钥原文 |
| `/keys/ssh/kengwang.pub` | Kengwang SSH 公钥原文 |
| `/keys/ssh/kengwang-agent.pub` | Kengwang Agent 公钥原文 |
| `/keys/ssh.pub` | 使用中的 SSH 认证集合 |
| `/keys/ssh-signing.pub` | 使用中的 SSH 签名集合，有记录时生成 |

新增示例，在 `content/keys.ts` 的数组中添加：

```ts
{
  id: 'laptop-2026',
  type: 'ssh',
  label: 'Laptop SSH',
  purposes: ['认证'],
  status: 'active',
  input: 'content/key-material/laptop.pub',
  sources: ['https://github.com/kengwang.keys'],
}
```

支持类型：`openpgp`（`.asc`）、`ssh`（`.pub`）、`age`（`.txt`）、`minisign`（`.pub`）、`x509`（`.pem`）、`wireguard`（`.pub`）。每个输入文件只放一份公钥；OpenPGP 可含主钥及其子钥。SSH 认证用途使用 `认证`，签名用途使用 `签名`，用于生成各自集合。其他用途名称可自定义。本地 `.pub` 仅在本人明确指定后手动导入，来源描述使用可选的 `provenance` 字段，`sources` 只放公开 URL；不发布本地绝对路径。

WireGuard 公私钥均为 32 字节，无法仅凭文本辨别；必须先核对公开来源，并在注册记录显式添加 `publicOnly: true`。校验通过仅表示格式和材料状态有效，不证明现实身份。核对指纹时应使用独立可信渠道。

ID 使用小写字母、数字和连字符，发布后保持不变。轮换时新增 ID，将旧记录标为 `retired` 或 `revoked` 并保留材料；历史直链继续有效，活动集合自动排除失效记录。OpenPGP/X.509 到期状态自动计算。构建拒绝私钥标记、混合材料、错误指纹与越界路径；不会扫描电脑上的密钥目录。

## 部署

`NUXT_PUBLIC_SITE_URL` 只填源站，例如 `https://id.kengwang.com.cn`，不含子路径。`NUXT_APP_BASE_URL` 填 `/` 或 `/repository/`。环境变量在生成前设置。页面、图片、公钥链接、canonical、站点地图和机器可读清单均使用相同前缀。

### 正式站

`https://id.kengwang.com.cn/` 使用独立的根路径构建。推送到 main、手动运行或每天 UTC 19:26 触发 `.github/workflows/production.yml`。工作流刷新公开数据、运行 Bun 检查并发布 GitHub Release。失败的构建不会替换当前站点。

`scripts/pack-site.ts` 输出逐文件 gzip 拼接的 `site.pack` 和带偏移、长度及 SHA-256 的 `manifest.json`。在生成根路径构建后设置 `GITHUB_SHA` 为当前提交，运行 `bun scripts/pack-site.ts` 和 `python3 -B deploy/test_pull.py` 可本地验证打包、增量复用、续传和回滚。

服务器通过 systemd 定时检查最新版，直接向 GitHub 请求发布摘要。可用 `RELEASE_RELAY` 指定下载中转域名后缀。只拉取变更区间，逐文件验证后原子切换并执行 HTTPS 检查。保留最近三个版本。站点包只包含公开静态文件，服务器不会从包内执行脚本。`deploy/` 中的更新器、服务单元和站点规则需单独安装或升级。

### GitHub Pages

仓库为 `kengwang/id`。`.github/workflows/pages.yml` 在推送到 `main` 或手动触发时运行测试、类型检查、静态构建和原文校验，再由独立部署任务发布到 Pages。工作流读取 Pages 配置中的站点 origin 和 base path，自定义域名在 Pages 设置中配置。`.github/workflows/ci.yml` 对 PR 执行检查，额外验证 `/id/` 子路径部署，也可手动触发。

### Cloudflare Pages

连接仓库，构建命令 `bun run generate`，输出目录 `.output/public`。设置 `BUN_VERSION=1.4.2`、`NODE_VERSION=24.18.0`，并按域名设置上述两个 Nuxt 变量。需要构建时更新 GitHub 时，命令改为 `bun run sync:github && bun run generate`。无需 Worker、数据库或运行时密钥。

保留生成的 `404.html`，不要加 SPA catch-all 重定向，避免不存在的 `/keys/...` 返回首页。Cloudflare 使用 `public/_headers` 的缓存、CORS 和 nosniff 配置；GitHub Pages 不支持自定义响应头，`.asc` 可能以下载内容类型返回，但正文仍是公钥原文。预览服务器将公钥作为纯文本返回。

## 机器读取与维护

`/me.txt` 为静态名片。Bun 预览、Nuxt 开发服务器及 Cloudflare Pages 的 `functions/index.ts` 还会为 curl 或显式请求 `text/plain` 的客户端在根路径返回名片。GitHub Pages 直接使用 `curl -fsSL https://站点/子路径/me.txt`。

`/me.json`、`/projects.json` 分别提供个人资料与项目。`/data/contributions.json` 按年份保存从 1 月 1 日起的逐日计数数组。

`/site.json` 提供资料、页面和数据入口；`/data/github.json`、`/data/friends.json` 与 `/keys/index.json` 提供结构化数据。另生成 `/llms.txt`、`/sitemap.xml` 和 `/robots.txt`。这些文件由 `bun run content:build` 生成，不要手动维护副本。

设计规则见 `DESIGN.md`，后续智能体开发入口见 `AGENTS.md`。所有交互保留可访问名称，动画尊重减少动态效果偏好；原文下载与内容浏览不依赖客户端 JavaScript。

## 验证记录

2026-11-20：16 项测试、83 次断言及类型检查通过。最新根路径构建通过 93 个站内 URL、3 份公钥哈希与预渲染内容校验。curl SSH 命令在临时 HOME 和本地 HTTP 服务中验证获取子路径公钥、创建文件、保留末尾无换行的条目、重复执行，以及下载失败或空响应时不修改文件；POSIX 权限断言在非 Windows 环境运行。Playwright 额外检查了两份 SSH 公钥与授权命令的实际剪贴板、原文地址、认证集合、名称搜索及 375px 布局。

初版完成审查的四项修正均已解决，最终结论为 ship；根路径和 `/identity/` 构建曾通过 88 个站内 URL、公钥哈希与预渲染内容校验。Playwright 检查了四个页面的桌面/手机、浅色/深色布局，以及搜索、筛选、分页、键盘页签、主题记忆、公钥复制下载、禁用 JavaScript 和 GitHub 限流回退。

本地 Bun 静态预览的 Lighthouse 手机模拟结果：性能 93，可访问性 100，最佳实践 96，SEO 100；LCP 2.7 秒，传输 293,913 字节。最佳实践扣分来自公开 GitHub API 返回 403，页面保留快照并呈现状态。预览支持 Brotli/gzip、ETag 和条件请求；线上结果仍取决于托管配置及网络。报告保存在本地 `output/qa/`，不提交生成报告。
