# 逐文件改动说明

> 本文件分两段：**第一段**是 2026-11-26 这一轮的改动（背景主题重设计 + RSS 收敛 + 清理）；**第二段**起为更早一次改动的历史归档，保留原文。

---

# 一、2026-11-26：背景主题重设计 · RSS 收敛 · 仓库清理

统计口径 `git diff --stat --ignore-cr-at-eol`，基线为上一提交 `40fd618`：**25 个已跟踪文件改动 + 5 个新增资产**，合计 **+288 / −830 行**（行尾差异已排除）。

## 1. 新增：背景主题资产（`images/`）

| 文件 | 大小 | 说明 |
|---|---|---|
| `green-paper.svg` | 6.7 KB | **浅色桌面**竹影宣纸。1440×900。真实青山竹叶结构（披针形叶 + 主脉 + 4–5 条平行细脉 + 短叶柄），分近/远两层：近层 `blur 2.1`、远层 `blur 7`，再套左右上角的径向 mask 逐渐淡出，使其"融进纸面"而非贴图；另有洇水痕干刷线与浮尘点。 |
| `green-paper-mobile.svg` | 3.5 KB | **浅色移动**（390×844）。中央留白扩到 70%，竹影只守左下/右上两角，同样去描边、去叶脉、纯柔边；雾改为纵向柔带。 |
| `green-paper-dark.svg` | 6.5 KB | **深色桌面**。类推特深色模式的扁平面：近黑墨绿底 `#050C08`，无光团、无塑料高光；竹影为玉色失焦叶团（`#1B422F`/`#2A6348`），`blur 3.6/8` + 角落 mask；纸面只有极淡颗粒点与柔边雾弧。 |
| `green-paper-dark-mobile.svg` | 3.7 KB | **深色移动**。同上去描边减模糊，叶团更小更靠边，浮尘透明度压到 0.07–0.12。 |
| `paper-fiber-tile.svg` | 0.7 KB | **240×240 无缝纸纹平铺层**。双层 `feTurbulence`（纤维 + 颗粒）合成灰度，`background-repeat: repeat`，只贡献纸质感，不含任何横线（早期版本的 4 条横路径已删，避免"横格纸"观感）。 |

## 2. 样式（`css/style.css`，+183 行改动）

| 区域 | 改动 |
|---|---|
| `:root` 令牌 | 新增 `--paper-art`、`--paper-art-mobile` 两个背景资产变量（浅色指向 light 版）；`--bg` 调为 `#f1f6ee` 宣纸米绿。 |
| `[data-theme="dark"]` 令牌 | 整组重写为 Twitter 式：`--bg:#050c08`、`--text:#f2f8f4`（正文对比度约 17:1）、`--border:rgba(190,230,205,.14)`、`--glass-border:.16`、`--bg-card:rgba(11,22,16,.86)`（扁平近实心）、`--shadow-card` 改为 1px 硬投影而非大面积柔光；`--paper-art` 指向 dark 版。 |
| `body::before` | 浅色：中央暖白径向光带（`ellipse 58% 46% at 50% 45%`）+ 124° 斜向柔光，形成"光落纸中央"。深色：改为纯线性墨绿渐变，去掉所有径向光团。 |
| `body::after` | 承载纸纹层：`var(--paper-art)` cover + `paper-fiber-tile.svg` 240px repeat + 边缘薄雾。深色改为 `mix-blend-mode:normal`、`opacity:1`、`animation:none`（推特式静态扁平）。移动端媒体查询切换到 mobile 资产并单独设置 `background-size`。 |
| 雾动画 | `@media (prefers-reduced-motion:no-preference)` 下 `mistDrift` 84s 极慢位移；暗色显式禁用。 |
| `.hero-section::before` | **删除**原 48px 方格网（`content:none`），方格纸质感与宣纸冲突；同时删掉残留的 `[data-theme="dark"]` 覆盖规则。 |
| 暗色扁平化覆盖 | 新增一组 `[data-theme="dark"]` 规则：导航 `blur(10px)`、卡片 `blur(8px)`（原 18px）、卡片近实心底色、hover 边框 `rgba(accent,.4)`，去掉塑料感。 |

## 3. 功能（+180 行）

| 文件 | 行数 | 说明 |
|---|---|---|
| `js/app.js` | +64 | `theme.init()` 增加 `prefers-color-scheme` 跟随（无本地记录时用系统偏好）；`updateIcon` 补 `aria-pressed` 与动态 `aria-label`；新增 `readingTime()` 中文 420 字/分估算；`highlightNav` 补 `aria-current`；新增 `initAccessibility()`（动态插入"跳到正文"跳转链）与 `initReadingProgress()`（文章/小记页顶部进度条，`role="progressbar"` + rAF 节流）。 |
| `js/article-page.js` | +42 | 元信息由 emoji 前缀改为语义文字（"发表于/分类/标签/阅读约 N 分钟"）；新增"复制文章链接"按钮，`navigator.clipboard` 不可用时回退 `execCommand`，失败有提示文案。 |
| `articles.html` | +74 | 新增导航内搜索：放大镜按钮 + 下拉表单，支持标题/摘要/分类/标签/正文联合匹配；`aria-expanded`、Esc 关闭、点击外部关闭；标签筛选由 `span` 改为 `<button>` 并维护 `aria-pressed`；`tag-list` 由 `div` 改为 `<nav aria-label>`。 |

## 4. RSS 收敛为单一入口（−219 行）

| 文件 | 行数 | 说明 |
|---|---|---|
| `feed-notes.xml` | **删除** | 45 行小记专用 RSS。 |
| `feed-atom.xml` | **删除** | 59 行文章专用 Atom。 |
| `scripts/generate-feed.js` | +52 / −102 | 只输出 `feed.xml`（全部文章 + 小记，按时间倒序）；删除 `buildAtom()` 与 `iso8601()`；`outputs` 数组从 3 项收敛为 1 项。 |
| `scripts/check-feeds.js` | −54 | 删除 `checkAtom()` 整函数与两处调用，只校验 `feed.xml`。 |
| `scripts/generate-sitemap.js` | −2 | sitemap 中移除两条多余 feed 条目，现共 11 个 URL。 |
| `sitemap.xml` | −12 | 上条产物重新生成。 |
| `robots.txt` | −2 | 删除两行多余订阅源注释。 |
| `PUBLISHING.md` | +6 / −6 | 订阅源表格由 3 行收敛为 1 行；发布流程描述同步为"更新 RSS 订阅源（feed.xml）"。 |
| 页面与模板（8 个） | 各 −1~−3 | `index.html`、`articles.html`、`notes.html`、`about.html` 及 4 个详情页、`scripts/article-template.html`、`scripts/note-template.html` 中的 `<link rel="alternate">` 与小记 RSS 按钮全部移除，每页只剩 1 条 `feed.xml` 自动发现链接。 |

## 5. 仓库清理（−497 行）

| 文件 | 行数 | 说明 |
|---|---|---|
| `temp_check.js` | **删除** | 483 行一次性调试脚本，无任何引用。 |
| `articles.json`（根目录） | **删除** | 14 行 `data/articles.json` 的历史副本，全仓库无任何页面或脚本读取。官方数据始终是 `data/articles.json`。 |

> 另清理了未跟踪的工具残留：`.playwright-cli/`、`output/` 下的 12 张调试截图（只保留 5 张最终证据图）、`null`、`PowerShell 7.6.6/`、`.agents/`、`.idea/`（均在 `.gitignore` 内，未进入版本库）。

## 6. 本轮校验

- `node scripts/validate-data.js` → 数据校验通过
- `node scripts/check-feeds.js` → `feed.xml` 6 条 / 9795 bytes，通过
- `node scripts/check-pages.js` → **15 个页面全 OK**，每页 `rss=1 alternates=1`
- `git diff --check` → 无空白/冲突标记问题
- 全仓库检索 `feed-notes|feed-atom` → 0 命中

---

# 二、历史归档：上一次改动逐文件说明

对应提交 `ceef65b`（主要改动）与 `41a28cd`（编辑入口调整），基线为 `origin/main`。

统计口径为 `git diff origin/main...HEAD --ignore-cr-at-eol`，已排除 Windows 行尾归一化造成的假改动。总计 **50 个文件，+1859 / −475 行**；下表按类型分组，行数为真实内容差异。

---

## 一、新增：订阅源与生成脚本

| 文件 | 行数 | 说明 |
|---|---|---|
| `feed.xml` | +57 | 全部内容 RSS 2.0，4 条（1 文章 + 3 小记），正文用 `<content:encoded>` CDATA |
| `feed-notes.xml` | +43 | 仅小记的 RSS 2.0，3 条 |
| `feed-atom.xml` | +25 | 仅文章的 Atom 1.0，1 条 |
| `scripts/generate-feed.js` | +230 | 生成上面三份订阅源；正文调用 `js/markdown.js` 渲染，图片与站内链接转绝对地址；日期锚定 `T12:00:00Z` 避免时区漂移 |
| `scripts/check-feeds.js` | +219 | 零依赖校验器：XML 良构、RSS/Atom 必填字段、绝对地址、`pubDate` 可解析、**严格倒序**。CI 中运行，失败即中止部署 |
| `scripts/generate-sitemap.js` | +57 | 生成 `sitemap.xml`，共 11 个 URL（含 3 个订阅源） |
| `sitemap.xml` | +69 | 上一条的产物 |
| `robots.txt` | +13 | 放行全站、声明 Sitemap，并注释说明三个订阅源 |

## 二、Markdown 解析器抽成共享模块

| 文件 | 行数 | 说明 |
|---|---|---|
| `js/markdown.js` | +220 / −0 | **新增**。UMD 包装，浏览器挂 `window.Markdown`、Node 走 `module.exports`。网页渲染与订阅源正文从此共用同一份实现 |
| `js/app.js` | +56 / −218 | **移出**约 196 行内联 `Markdown` 对象；**新增** 5 个抽出复用的方法：`escapeHtml`、`emptyStateHtml`、`articleCardHtml`、`noteCardHtml`、`renderPagination`。同时删除整段从未生效的 `initMobileMenu()` |
| `js/article-page.js` | +1 / −1 | `navigation.style.display='flex'` 改为 `navigation.hidden=false`，否则会被 `[hidden]{display:none!important}` 压住 |
| `editor.html` | +1 / −2 | 引入 `js/markdown.js`（必须在 `app.js` 之前）；移除失效的汉堡按钮、移除页脚「手机发布」 |
| `mobile-editor.html` | +6 / −0 | 引入 `js/markdown.js`；弹窗正文区加 `overflow-y:auto` 滚动 |
| `js/mobile-editor.js` | +10 / −6 | 主题切换原读 `localStorage['theme']`，与公开页的 `blog-theme` 键不一致，改为就地实现并对齐键名，同时补 `if (!toggle) return` 防空 |

## 三、页面与模板

| 文件 | 行数 | 说明 |
|---|---|---|
| `articles.html` | +55 / −94 | 加 canonical、feed 自动发现、og 标签；行内 `style` 抽成语义类 `.page-intro`；`style="display:none"` 改为 `hidden` 属性；删汉堡按钮；卡片渲染改用公共方法 |
| `notes.html` | +28 / −52 | 同上 |
| `index.html` | +25 / −38 | 同上；页脚移除「编辑」 |
| `about.html` | +27 / −18 | 顶部按钮「编辑后台 / 手机发布」→「RSS 订阅 / 小记 RSS」；页脚新增 `.footer-tools` 一行放编辑入口；补 canonical/og/feed |
| `article.html` | +26 / −7 | 旧跳转页重写：增加失败态提示与 `noindex`，去掉未使用的 pet 资源引用 |
| `404.html` | +10 / −14 | 行内样式抽成 `.error-page` 等类；补 `noindex` 与 description；删汉堡按钮 |
| `scripts/article-template.html` | +14 / −4 | 加 feed 自动发现、og/Twitter 卡片、`article:published_time`、页脚 RSS |
| `scripts/note-template.html` | +13 / −3 | 同上 |
| `scripts/generate-articles.js` | +1 / −0 | `.replaceAll('__DATE__', …)`，把日期真正写进模板 |

## 四、样式

| 文件 | 行数 | 说明 |
|---|---|---|
| `css/style.css` | +53 / −2 | 新增 `[hidden]{display:none!important}`、`.page-intro`、`.info-panel*`、`.error-*`、`.footer-tools` 系列及编辑器若干类；**删除**两处 `.menu-toggle` 规则（base 与 768px 媒体查询各一处，原本都是 `display:none`） |

## 五、本地开发与工具脚本（均为新增）

| 文件 | 行数 | 说明 |
|---|---|---|
| `scripts/serve.js` | +50 | 本地静态预览服务器（`node scripts/serve.js 8899`），绑定 127.0.0.1，带 MIME 表与路径穿越防护 |
| `scripts/check-pages.js` | +82 | Playwright 扫 9 个页面，收集 console/pageerror/请求失败，并检查 `<p>` 内是否错套 `ul/ol/blockquote/table` |
| `scripts/validate-data.js` | +94 | 校验 `data/*.json` 结构与字段，CI 首步执行 |
| `scripts/optimize-avatar.ps1` | +65 | 头像压图脚本；从内存流读入避免文件锁，先 `Remove-Item` 再 `Move-Item` |

## 六、发布流程

| 文件 | 行数 | 说明 |
|---|---|---|
| `.github/workflows/pages.yml` | +8 / −0 | 顺序改为：数据校验 → 生成页面/sitemap/订阅源 → 订阅源校验 → 上传 → 部署。任一步失败即中止 |
| `scripts/publish.ps1` | +8 / −1 | 接入 `validate-data.js`（失败即抛错中止）、`generate-sitemap.js`、`generate-feed.js` |

## 七、仓库配置（均为新增）

| 文件 | 行数 | 说明 |
|---|---|---|
| `.gitattributes` | +23 | `* text=auto eol=lf`，`.ps1` 用 CRLF，图片标记 `binary`。解决 Windows 下整文件 diff 噪音 |
| `.gitignore` | +24 | 忽略 IDE、系统文件、预览产物、临时文件，以及 `null/`、`PowerShell 7.6.6/` 这类工具误建目录 |

## 八、文档

| 文件 | 行数 | 说明 |
|---|---|---|
| `PUBLISHING.md` | +44 / −2 | 新增「订阅源」表格与「手动重新生成」5 步流程；补数据校验与自检脚本说明；标注编辑入口统一在关于页页脚 |
| `images/README.md` | +28 / −2 | 重写：目录结构表、Markdown 图片路径用前导 `/` 的说明、重复上传检测片段。原内容引用了不存在的 `images/photo.jpg` |

## 九、二进制

| 文件 | 变化 | 说明 |
|---|---|---|
| `images/touxiang.jpg` | 321,242 B → 59,256 B | 1767×2000 → 480×543。全站最大显示 120px，3x 屏下仍有余量 |
| `images/uploads/` 下 11 个 jpg | 删除 36.7 MB | 经逐个 SHA256 校验，与保留的 2 张**字节完全相同**，无独有内容丢失。`images/uploads/` 由 43.1 MB 降至 6.3 MB |

## 十、生成产物（随生成脚本自动更新）

| 文件 | 行数 | 说明 |
|---|---|---|
| `articles/26/09/article-01/index.html` | +77 / −0 | 文章详情页（新增） |
| `notes/26/07/note-01/index.html` | +13 / −4 | 小记详情页 |
| `notes/26/07/note-02/index.html` | +44 / −6 | 小记详情页 |
| `notes/26/10/note-01/index.html` | +39 / −0 | 小记详情页（新增） |

---

## 一个容易忽略的连带影响

`scripts/publish.ps1` 里删掉了 `Copy-Item … articles.json` 这一行（就是 `+8 / −1` 里的那 1 行删除）。该行原本把 `data/articles.json` 复制一份到仓库根目录，但根目录那份**没有被任何页面或脚本读取**，属于历史遗留。删除后根 `articles.json` 文件本身仍保留在仓库中，未被删除。

## 三个顺带修掉的既有 bug

都在 `js/markdown.js` 内，且已用重构前的原始代码做逐字节对比，确认是本次改动之前就存在的：

1. **引用块从未生效** —— `>` 在引用检测之前就被转义成 `&gt;`
2. **非法 HTML 嵌套** —— `</ul>`、`</h1>` 等闭合标签被包成 `<p></ul></p>`
3. **表格丢行** —— 末尾没有换行的表格会丢掉全部数据行，`<tbody>` 为空

第 2 条影响所有用列表排版的文章，属于实际渲染损坏。
