# Colate · 个人站

零依赖、零构建的个人站点。手写 HTML + CSS，双击 `index.html` 就能看，
也可以原样丢到任何静态托管上。

线上地址：<https://xudongli-cmss.github.io/>

设计基调是「纸墨编辑风」：暖纸底 + 墨色文字 + 衬线展示字（自托管 Newsreader）
+ 发丝分隔线 + 少量强调色。深浅两套主题、滚动显现、跨页转场、阅读进度条
都是纯 CSS/原生 JS，没有框架、没有构建步骤。

## 目录结构

```
mynetwork/
├── index.html              首页
├── 404.html                错误页（GitHub Pages / Cloudflare Pages 会自动识别）
├── robots.txt              爬虫规则 + sitemap 地址
├── sitemap.xml             站点地图（加新页面时记得补一条）
├── favicon.ico             16/32/48/64 多尺寸图标（旧浏览器兜底）
├── _headers                Cloudflare Pages 的响应头配置（GitHub Pages 会忽略）
├── assets/
│   ├── css/style.css       全站样式（顶部 :root 变量换肤）
│   ├── js/theme.js         首屏前决定浅色/深色，避免闪烁
│   ├── js/main.js          年份、导航高亮、外链、主题切换、滚动显现、阅读进度
│   ├── fonts/              自托管 Newsreader（OFL 授权，含许可文本）
│   ├── favicon.svg         站标（C 字标）
│   ├── apple-touch-icon.png  iOS 主屏图标（180×180）
│   ├── og-cover.jpg        分享卡片图（1200×630）
│   └── resume.txt          简历占位文件
├── pages/
│   ├── work.html           作品
│   ├── blog.html           文章索引
│   └── about.html          关于
└── posts/
    ├── hello-world.html    示例文章
    └── static-site-guide.html
```

## 本地预览

直接双击 `index.html` 也可以，但用一个本地服务器更接近线上环境（`404.html` 用的是绝对路径，双击打开会缺样式）：

```powershell
# Python（本机已装 3.13）
python -m http.server 8080

# 或者 Node
npx serve .
```

然后访问 <http://localhost:8080>。

## 换成你自己的内容

按顺序改这几处，10 分钟能成型：

1. **文字**：`index.html` 的姓名、简介、`pages/about.html` 的自我介绍
2. **联系方式**：全站搜 `18392085065@163.com` 和 `https://github.com/xudongLi-cmss`，替换成你的
3. **配色**：`assets/css/style.css` 顶部 `:root` 里的 `--paper` / `--ink` / `--accent`，暗色模式在同文件的 `[data-theme="dark"]` 块里
4. **站标**：`assets/favicon.svg`，改成你名字的首字母或图形
5. **简历**：`assets/resume.txt` 换成你的（或放一个 PDF，改掉 `download` 链接的 `href`）
6. **作品**：`pages/work.html`，每个项目一个 `.card`，标题上的 `id` 就是首页跳转用的锚点
7. **标题与 SEO**：每页的 `<title>`、`<meta name="description">`、`og:` 标签

## 设计说明

- **主题**：默认跟随系统；点页头右上角的按钮可手动切换，选择存进 `localStorage`，
  且由 `assets/js/theme.js` 在首屏绘制前写入 `data-theme`，不会闪一下白。
- **字体**：标题用自托管的 Newsreader（变体字重 200–700，仅拉丁子集，132 KB，
  OFL 授权见 `assets/fonts/OFL-Newsreader.txt`）；中文回落到系统宋体。
  正文用系统无衬线，不额外下载。
- **动效**：滚动显现（`IntersectionObserver`）、首页入场、页头细线、跨页
  View Transitions（`@view-transition`）、文章阅读进度条。
  全部尊重 `prefers-reduced-motion`，关掉动画时内容照常可见。
- **换配色**：改 `:root` 里的 `--paper`（纸）、`--ink`（墨）、`--accent`（强调色）
  三个值，暗色模式在 `[data-theme="dark"]` 里同步改一次即可。
- **加新页面**：复制任一页面，记得把 `<head>` 里的 `theme.js`、字体 preload、
  `#main` 锚点和主题切换按钮一起带上（目前没有模板引擎，导航仍是手写的）。

## SEO 与分享

- 每个内容页都带 `canonical`、`og:*`、`twitter:card` 和一段 JSON-LD
  （首页是 `Person` + `WebSite`，文章是 `BlogPosting`，其余是 `WebPage`）。
- 分享图是 `assets/og-cover.jpg`（1200×630）；改标题文案后如需重新生成，
  可用一个 1200×630 的 HTML 页面加无头 Chrome 截图。
- `robots.txt` 指向 `sitemap.xml`。**加新页面时记得在 sitemap 里补一条**。
- 图标：`favicon.svg` 为主，`favicon.ico` 兜底旧浏览器，`apple-touch-icon.png` 给
  iOS 加到主屏用。

## 加一篇新文章

复制 `posts/hello-world.html`，改标题、日期、正文，然后：

- 在 `pages/blog.html` 的列表里加一行 `<li>`
- 想让它出现在首页就同步改 `index.html` 的「最近在写」

导航是每个页面手写的（只有 4 个链接），加新栏目时记得全站一起改。
如果页面数超过十个，就值得换成 Astro 用布局文件生成——在那之前，重复比抽象便宜。

## 部署：Cloudflare Pages（推荐，免费且国内可访问）

1. 把整个目录推到 GitHub 仓库
2. Cloudflare 控制台 → Workers & Pages → Create → Pages → 连接仓库
3. 构建设置：**Framework preset** 选 `None`，**Build command** 留空，**Build output directory** 填 `/`
4. 部署完成后拿到 `xxx.pages.dev`，之后每次 push 自动更新
5. 买好域名后在 Custom domains 里绑定，HTTPS 自动签发

### 其他托管

| 平台 | 配置方式 | 说明 |
|---|---|---|
| GitHub Pages | Settings → Pages → 分支根目录 | 仓库名会成为子路径，站内链接已是相对路径，无需改动 |
| Netlify | 直接拖拽文件夹到 app.netlify.com/drop | 最快的一次性部署 |
| Vercel | 导入仓库，Output 填 `./` | 国内访问不稳定 |
| 任意 VPS | 把文件放进 nginx 的 `root` 目录 | 需要自己配 HTTPS（用 Let's Encrypt） |

## 关于 `404.html` 的路径

`404.html` 会在任意层级被返回，所以它里面的链接用的是根绝对路径（`/assets/...`）。
这意味着：**根域名部署时正确，子目录部署时（如 GitHub Pages 的 `user.github.io/repo/`）会失效**。
如果打算用 GitHub Pages 项目站，把该文件里的 `/` 前缀改成 `/repo-name/`，或者干脆改回相对路径并接受深层路径下的样式丢失。

## 刻意没有做的事

- 没有统计脚本（Cloudflare 后台自带访问统计，不用往页面里塞 JS）
- 没有 RSS（文章多了再手写静态 XML）
- 没有评论（想讨论直接邮件）
- 没有第三方字体请求（Newsreader 自托管，正文用系统字体；除本站外不发起任何网络请求）

这些都是可逆的决定。内容长起来之后按需再加。
