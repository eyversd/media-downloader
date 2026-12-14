<p align="center">
  <img src="./.github/banner-zh.png" alt="Media Downloader" width="100%">
</p>

<p align="center">
  <b>看到的一切，直接下载。</b><br>
  <i>任意网页上的图片、GIF 和视频，先从屏幕上打开的内容开始。</i><br>
  <sub>版本 1.4.0 · <a href="https://github.com/eyversd/media-downloader/releases/latest">下载</a></sub>
</p>

<p align="center">
  <a href="#功能">功能</a> ·
  <a href="#品牌">品牌</a> ·
  <a href="#技术栈">技术栈</a> ·
  <a href="#安装">安装</a>
</p>

<p align="center"><sub><a href="README.md">English</a> · <a href="README-ES.md">Español</a> · 中文</sub></p>

<p align="center">
  <img src="./docs/imagenes/portada-zh.png" alt="Media Downloader 侧边栏，旁边是 Wikipedia 图片查看器和 YouTube 视频" width="900">
</p>

## 功能

Media Downloader 是一个带 **侧边栏** 的 Chrome 扩展。点击图标或按 `Alt+Shift+A` 打开后，它会列出当前标签页的图片、GIF 和视频，**先列出此刻已打开且可见的内容**，一键即可下载。它在你的浏览器中运行，没有自己的服务器，无需账号，也没有统计。界面为西班牙语。

<p align="center">
  <img src="./docs/imagenes/pantallas-zh.png" alt="三个真实场景：Wikipedia 图片查看器、YouTube 视频和 Wikimedia Commons 上的 GIF 动图" width="900">
</p>

### 使用

- **屏幕上（默认）**：**Lo que estás viendo**（你正在看的）显示遮住页面中心的内容：Instagram 短视频或轮播的预览、Wikipedia 的图片查看器、YouTube 播放器。它默认已勾选。**También en pantalla**（屏幕上的其他内容）列出其余可见内容。
- **筛选**：En pantalla（屏幕上）· Todo（全部）· Imágenes（图片）· GIF · Vídeo（视频）。隐藏的内容只在 *Todo* 中出现。
- **图片、GIF 和直链视频** 保存到 `下载/Media Downloader/<网站>/`。图片取 `srcset` 中最大的候选。GIF 包括 X 用作 GIF 的 mp4 文件。
- **视频**：任何网站的视频（不限社交网络）都交给自带的引擎（yt-dlp + ffmpeg），由浏览器自动启动和关闭。支持直链文件、HLS 和 DASH 流、嵌入的外站播放器，以及 YouTube、Instagram、TikTok、X、Facebook、Vimeo、Twitch、Reddit、Pinterest、Threads、Dailymotion 和 yt-dlp 支持的其他网站。每个视频最多分 16 段并行下载，同时下载三个视频，最后合并。**Instagram** 使用标签页中已登录的会话。
- **画质**（Calidad）：默认最高画质，也可限制为 4K 至 360p，并会记住选择。
- **选择**：勾选想要的缩略图，按 **Descargar (N)**（下载）；缩略图上的 **↓** 只下载这一项。**Elegir**（选择）可一键勾选已打开的、全部、仅视频、仅图片或全不选。
- **刷新**：切换标签页、URL 变化以及鼠标回到面板时，面板会自动重新读取。**↻ Leer**（读取）可强制刷新。
- **快捷键**：`Alt+Shift+A`（可在 `chrome://extensions/shortcuts` 修改）。

### 工作原理

- **读取**：每次读取时，`panel.js` 会把 `medios.js` 和 `recolector.js` 注入当前标签页。收集器会收集 `<img>`（含 `srcset` 和 `<picture>`）、`<video>` 及其封面、嵌入播放器、CSS 背景、指向媒体文件的链接以及 `og:image`/`og:video` 标签。小于 64 px 的图标和头像以及重复的 URL 会被丢弃。
- **已打开的内容**：遮住屏幕中心的可见对话框（Instagram 预览、灯箱），否则取位于中心、含有媒体的区块。其中只有落在其边框内的内容才算可见，因此轮播中的其他照片不会计入。Cookie 提示不算已打开。
- **排序**：先已打开，再可见，然后是离中心更近、尺寸更大的。每个页面最多 800 项。
- **文件名**：取自 URL，去掉特殊字符和控制字符。只保留媒体扩展名（`jpg`、`png`、`gif`、`webp`、`avif`、`bmp`、`mp4`、`webm`、`mov`、`m4v`、`ogv`）；其他扩展名（如 `.exe`）会被替换为其类型对应的扩展名。
- **流媒体**：`background.js` 在内存中记录每个标签页请求的 HLS/DASH 列表；当 yt-dlp 不认识该网站时，引擎会下载这些列表。引擎通过 Native Messaging 通信：不开放任何端口，只有本扩展能使用它。
- **安全**：收集器会丢弃指向内网的 URL（`localhost`、`127.*`、`10.*`、`192.168.*`、`172.16-31.*`、`169.254.*` 以及不含点的主机名），除非它与页面是同一主机；过大的 URL（超过 8,192 个字符，`data:` 图片为 2 MB）也会被丢弃。网页无法让 Media Downloader 去请求你的路由器或云元数据服务。只接受 `http`、`https` 和 `data:image` 的 URL。
- **权限**：
  - `sidePanel`：侧边栏。
  - `scripting`：把收集器注入当前标签页。
  - `downloads`：把文件保存到 `下载/Media Downloader/`。
  - `nativeMessaging`：与你电脑上的引擎通信。
  - `webRequest`：查看页面请求了哪些视频列表。只观察，不修改也不拦截。
  - `storage`：在内存中保存这些列表，直到页面变化或浏览器关闭。
  - `<all_urls>`（站点访问）：标签页变化时无需你点击即可重新读取当前标签页，因此需要它。代价是：安装期间 Media Downloader 可以读取你访问的任何页面；它只列出媒体和视频流，除了你自己电脑上的引擎，以及在下载 Instagram 视频时把其编号发给 Instagram 本身（均仅在你按下按钮时）之外，不会向任何地方发送任何内容。
  - 不请求 `tabs` 权限。

### 限制

- 引擎需要 Windows、Python、ffmpeg，并运行一次 `motor\instalar.bat`。没有它时，图片、GIF 和 mp4/webm 直链文件仍可下载，面板会提示缺少什么。
- 无法下载受 DRM 保护的视频（Netflix、Disney+ 等）、直播，以及需要登录网站才能观看的视频（Instagram 除外）。Vimeo 的许多视频现在也要求登录。
- Chrome 不允许读取某些页面：设置页、应用商店、PDF 和新标签页。面板会给出提示。
- Media Downloader 列出的是页面已经加载的内容。只在滚动或点击后才加载的内容，需要再次读取（**↻ Leer**）后才会出现。
- Instagram 需要已登录的会话，否则返回 401。自动测试使用模拟页面；真实网站已用两个短视频手动验证，可能随时变动。
- 侧边栏与 Edge：端到端测试和截图是在 Edge 中加载扩展完成的。

### 文件

| 文件 | 作用 |
| --- | --- |
| `manifest.json` | Manifest V3：侧边栏、`Alt+Shift+A` 快捷键和权限 |
| `background.js` | 让图标打开侧边栏，并记录每个标签页的视频列表 |
| `motor/` | 视频引擎（`motor.py`）、安装程序和测试 |
| `panel.html/css/js` | 面板：筛选、缩略图、选择、下载以及对引擎的调用 |
| `medios.js` | 纯函数：平台、最佳 `srcset`、类型、流媒体、内网、排序和文件名 |
| `recolector.js` | 注入页面：定位已打开的媒体并收集所有项目 |
| `ui.css` | ui 基础样式 |
| `fonts/` | Archivo 800 和 Chivo Mono |
| `iconos/` | `media-downloader.svg` 和 PNG 图标 |
| `marca/` | Logo 和标志 |
| `test/` | 单元测试、端到端测试、真实网站测试和截图脚本 |
| `docs/` | README 图片（`docs/imagenes/`）及生成它们的源文件（`docs/fuente/`） |

## 品牌

<p align="center">
  <img src="./marca/imagenes/marca-portada-zh.png" alt="Media Downloader" width="900">
</p>

<p align="center">
  <img src="./marca/imagenes/marca-paleta-zh.png" alt="Media Downloader: 品牌" width="900">
</p>

<p align="center">
  <a href="./marca/manual/manual-zh.pdf"><b>品牌手册 (PDF)</b></a> · <a href="./marca/logo">字标、图形标、组合标与徽章标</a> · <a href="./marca">图标、插画、图案与应用</a>
</p>

<p align="center">
  <a href="./marca/video/media-downloader-zh.mp4"><img src="./marca/video/media-downloader-zh.webp" alt="观看视频" width="900"></a>
  <br><a href="./marca/video/media-downloader-zh.mp4">▶ 观看视频</a>
</p>


**Media Downloader** 取名自阿耳戈斯·潘诺普忒斯（Media Downloader Panoptes），那位有一百只眼睛的巨人，他的眼睛最后落在了孔雀的尾巴上。标志是深色图块上的一只睁开的眼睛，虹膜是孔雀色（`iconos/media-downloader.svg`，128 中圆角半径 28）。界面采用 ui 体系：白色、墨色、细线和唯一的强调色。

<p align="center">
  <img src="./docs/imagenes/paleta-zh.png" alt="Media Downloader 调色板：夜、墨、孔雀、虹膜、灰、线和面板" width="760">
</p>

- **调色板**：Logo 图块 `#14161F`，虹膜 `#19B3A6`。Logo 和标志见 [`marca/`](marca/)。
- **界面**：背景 `#FFFFFF`，文字 `#2E2E30`（13.6:1），标题 `#1D1D1F`，强调色 **孔雀** `#0B7A75`（白底上 5.2:1），区块 `#F5F5F5`，细线 `#E6E6E6`。灰色 `#8A8A8E`（3.4:1）只用于次要标签。
- **字体**：标题和 Logo 用 Archivo 800 窄体；正文用 Chivo Mono。两者都在 [`fonts/`](fonts/) 中。

## 技术栈

| 层 | 选择 |
| --- | --- |
| 扩展 | Chrome Manifest V3，原生 JavaScript，无框架、无构建 |
| 界面 | 侧边栏、ui CSS、Archivo 和 Chivo Mono |
| 下载 | `chrome.downloads` 和通过 Native Messaging 通信的 Python 引擎（yt-dlp、ffmpeg），保存到 `下载/Media Downloader/<网站>/` |
| 单元测试 | `node --test test/`，无依赖 |
| 端到端 | Playwright，在 Edge 中加载真实扩展 |

## 安装

1. 从 [Releases](https://github.com/eyversd/media-downloader/releases/latest) 下载 `media-downloader-1.4.0.zip` 并解压（或克隆本仓库）。
2. 打开 `chrome://extensions` 并开启 **开发者模式**。
3. **加载已解压的扩展程序** → 选择解压后的文件夹。
4. 要下载视频，请运行一次 `motor\instalar.bat`（需要 [Python](https://www.python.org/downloads/)），然后重新加载扩展。无需保持任何程序运行。
5. 点击 Media Downloader 图标或按 `Alt+Shift+A` 打开面板。

从 1.4.0 升级：扩展现在使用固定 ID，请先移除旧版本，再重新加载文件夹。

纯函数测试：`node --test test/`。引擎：`python motor/test_motor.py`。端到端（在 Edge 中加载真实扩展并进行真实下载）：`PLAYWRIGHT_DIR=<含 playwright 的文件夹> node test/e2e.mjs`。在十个真实网站上测试：`PLAYWRIGHT_DIR=<含 playwright 的文件夹> node test/sitios.mjs`。截图：`PLAYWRIGHT_DIR=<含 playwright 的文件夹> node test/capturas.mjs`。README 图片用 `node docs/fuente/generar.mjs` 重新生成。

本仓库中没有任何密钥或账号：扩展没有自己的服务器。

## 致谢与许可

由 **eyversd**（[@eyversd](https://github.com/eyversd)）制作。Archivo 和 Chivo Mono 是开源字体（SIL OFL）。截图均为公开页面的真实截图：Wikipedia（Wilfredo Rodríguez 拍摄的孔雀照片，CC0）、YouTube（《Big Buck Bunny》，Blender Foundation）和 Wikimedia Commons。
