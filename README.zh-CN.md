<div align="center">
  <img src="icons/icon-96.png" width="84" height="84" alt="YouTube Native Speed 图标">

  # YouTube Native Speed

  **解锁 YouTube 原生 Premium 风格倍速面板，突破 2x 限制 — 支持 Firefox、Zen、Floorp、LibreWolf、Chrome、Edge、Brave、Opera 与 Vivaldi。**

  [![Release](https://img.shields.io/github/v/release/marodriguezd/youtube-native-speed?style=flat-square)](https://github.com/marodriguezd/youtube-native-speed/releases)
  [![Firefox / Gecko](https://img.shields.io/badge/Firefox_%2F_Zen_%2F_Floorp-MV2-FF7139?style=flat-square&logo=firefox-browser&logoColor=white)](#firefox-及-gecko-内核浏览器zenfloorplibrewolfwaterfox)
  [![Chrome / Chromium](https://img.shields.io/badge/Chrome_%2F_Edge_%2F_Brave_%2F_Opera-MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)](#chrome-及-chromium-内核浏览器edgebraveoperavivaldiarc)
  [![零依赖](https://img.shields.io/badge/%E4%BE%9D%E8%B5%96-%E9%9B%B6%E4%BE%9D%E8%B5%96-2ea44f?style=flat-square)](#本地开发)
  [![许可证: GPL-3.0](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-GPL--3.0-blue?style=flat-square)](LICENSE)

  [主要特性](#主要特性) · [为什么选择它](#为什么选择-youtube-native-speed) · [安装指南](#安装指南) · [操作与设置](#操作与设置) · [本地开发](#本地开发)

  [English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · **简体中文**
</div>

<p align="center">
  <img src="assets/preview.jpg" alt="YouTube 原生播放器中以 3.10x 运行的 YouTube Native Speed 倍速面板" width="860">
</p>

## 为什么选择 YouTube Native Speed

大多数倍速扩展都会在视频画面上方注入悬浮角标或额外控制条。实际上 YouTube 设置菜单里自带的倍速滑块已经非常美观好用——只是对免费账号锁定了 `2.00x` 上限，并塞入了一个 `[P] 3.0` Premium 付费引导按钮。

**YouTube Native Speed** 直接原地升级 YouTube 原生的**播放速度**面板：

- **100% 原生观感** — 复用 YouTube 深色毛玻璃面板、白色进度滑块（为 Gecko 和 Blink/WebKit 同步定制样式）、`−` / `+` 微调按钮与胶囊快捷档位，绝不遮挡视频画面。
- **突破 2x 上限，移除付费引导** — 默认提供 `0.25x – 4.00x`（与 YouTube Premium 一致），通过设置或直接输入最高可达 `16.00x`。
- **双内核原生构建** — 为 Gecko 浏览器提供 **Manifest V2** `.xpi`（安装即自动获得 YouTube 权限，无需手动逐站授权），为 Chromium 浏览器提供 **Manifest V3** `.zip`，零外部依赖、无后台常驻进程、无遥测数据。

## 主要特性

- **原生面板无缝升级（常规视频与 Shorts）** — 同时解锁标准播放器的倍速面板（`.ytp-variable-speed-panel-content`）与 YouTube Shorts 的弹出倍速面板（`variable-speed-controller-view-model`，自动适配浅色与深色主题），同步主设置菜单与 Shorts 三点菜单中的当前倍速，并自动兼容 YouTube 旧版倍速菜单和自定义滑块。
- **行内直接输入任意倍速** — 点击面板中央的大号倍速数值（如 `2.00x`），输入任意精确数值（`2.35`、`3,5`、`6`、`10`…）后按 `Enter`；输入期间自动隔离 YouTube 视频快捷键。
- **精细控制** — 默认 `0.05x` 步进，支持拖动滑块、点击或长按 `−` / `+` 按钮，以及在面板上滚动鼠标滚轮微调。
- **可自定义快捷档位** — 默认单行展示 `1.0`（正常）、`1.25`、`1.5`、`2.0`、`3.0`、`4.0`；可在工具栏弹窗中自定义最多 8 个常用倍速。
- **解锁原生键盘快捷键** — `Shift + >` / `Shift + <`（及 ISO 键盘的 `>` / `<`）可顺畅突破 `2x` 上限，并在播放器上方显示原生风格的倍速提示。
- **兼容 SPA 切页与广告场景** — 新建 YouTube 会话默认从 `1x` 开始，并在当前活动会话内跨视频和刷新保留倍速（可切换为每个视频重置或全局记住），同步更新主设置菜单中的当前倍速显示，播放广告时自动暂停干预并在广告结束后恢复，同时尊重长按 2 倍速（*Speedmaster*）。
- **全场景覆盖** — 支持 `youtube.com`、`m.youtube.com`、Shorts、直播以及 `youtube-nocookie.com` 嵌入播放器。

> [!NOTE]
> **超过 4x 时的音频表现（Gecko 与 Chromium 差异）：** Chromium 内核浏览器（Chrome、Edge、Brave、Opera、Vivaldi）在 `0.10x – 16.00x` 整个范围内均可正常出声。Gecko 内核浏览器（Firefox、Zen、Floorp、LibreWolf）会在超出 `0.25x – 4.00x` 时自动静音 HTML5 音频；在 Gecko 上本扩展依然支持最高 `16.00x`，并在超出有声范围时于数值旁显示轻量的静音提示图标。

## 安装指南

请前往 [GitHub 最新 Release](https://github.com/marodriguezd/youtube-native-speed/releases/latest) 下载对应浏览器内核的安装包（或运行 `./scripts/build.sh` 在本地同时构建两个版本）。

### Chrome 及 Chromium 内核浏览器（Edge、Brave、Opera、Vivaldi、Arc）

1. 从最新 Release 下载 **`yt-native-speed-chromium.zip`**，将其解压到一个长期保留的文件夹中（加载后请勿删除该文件夹）。
2. 在地址栏打开浏览器的扩展管理页面：
   - **Chrome / Chromium：** `chrome://extensions`
   - **Microsoft Edge：** `edge://extensions`
   - **Brave：** `brave://extensions`
   - **Opera：** `opera://extensions`
   - **Vivaldi：** `vivaldi://extensions`
   - **Arc：** `arc://extensions`
3. 开启**开发者模式**（Developer mode）。
4. 点击**加载已解压的扩展程序**（Load unpacked），选择刚才解压出的包含 `manifest.json` 的文件夹（本地构建则选择 `dist/chromium`）。
5. 刷新已打开的 YouTube 标签页，点击播放器齿轮图标 → **播放速度**即可使用。

### Firefox 及 Gecko 内核浏览器（Zen、Floorp、LibreWolf、Waterfox）

#### Zen Browser、Floorp、LibreWolf、Waterfox、Firefox Developer / Nightly（永久本地安装）

这些 Gecko 内核浏览器支持通过 `about:config` 永久安装未签名的 `.xpi` 扩展：

1. 打开 `about:config`，搜索 `xpinstall.signatures.required`，将其设为 **`false`** *（仅需设置一次）*。
2. 从最新 Release 下载 **`yt-native-speed-firefox.xpi`**（或通过 `./scripts/build.sh firefox` 本地构建）。
3. 将 `.xpi` 文件直接拖入浏览器标签页——或打开 `about:addons` → 点击右上角齿轮 → **从文件安装附加组件…**——然后点击**添加**。
4. 刷新已打开的 YouTube 标签页，点击播放器齿轮图标 → **播放速度**即可使用。

#### Firefox 正式版（Standard Release）

Firefox 官方正式版要求永久安装的扩展必须经过 Mozilla 签名：

- **临时加载（测试 / 开发）：** 打开 `about:debugging#/runtime/this-firefox` → **临时载入附加组件…** → 选择 [`manifest.json`](manifest.json)。
- **永久个人安装（非公开签名 / unlisted）：** 可通过 Mozilla Add-ons Developer Hub 免费私密签名，无需公开发布到商店：
  ```bash
  ./scripts/build.sh firefox
  npx web-ext sign --source-dir dist/firefox --channel unlisted --api-key "$AMO_JWT_ISSUER" --api-secret "$AMO_JWT_SECRET"
  ```

## 操作与设置

| 操作 | 使用方式 |
| :--- | :--- |
| 平滑调节倍速 | 拖动原生滑块、点击或长按 `−` / `+` 按钮，或在面板上滚动鼠标滚轮 |
| 输入任意精确倍速（`0.10x – 16.00x`） | 点击居中的倍速数字（如 `2.00x`），输入数值（支持 `.` 或 `,`），按 `Enter` 生效 |
| 键盘快捷键调速 | `Shift + >` / `Shift + <`（ISO 键盘亦支持 `>` / `<`） |
| 自定义滑块上限、步进、快捷档位与开关 | 点击浏览器工具栏中的 **YouTube Native Speed** 图标 |

> [!TIP]
> 如果你手动输入了高于当前滑块上限的倍速（例如滑块上限为 `4.0` 时输入 `5.5`），滑块上限会临时自动扩展至 `5.5`，方便你直接微调。

## 项目结构

```text
.
├── manifest.json            # 与 Firefox MV2 同步的根目录清单（便于 about:debugging 快捷加载）
├── manifests/
│   ├── firefox.json         # Gecko MV2 清单（Firefox、Zen、Floorp、LibreWolf、Waterfox）
│   └── chromium.json        # Chromium MV3 清单（Chrome、Edge、Brave、Opera、Vivaldi、Arc）
├── icons/                   # SVG 源文件及 16/32/48/96/128 px PNG 图标
├── src/
│   ├── shared.js            # 默认配置、数值解析、边界限制、内核检测与存储封装
│   ├── content.js           # 原生面板接管、快捷键、SPA/广告/长按 2x 兼容逻辑
│   └── content.css          # 原生暗色面板与倍速提示样式（兼容 Gecko 与 WebKit）
├── popup/                   # 工具栏弹窗（实时控速与偏好设置）
├── scripts/build.sh         # 构建 dist/yt-native-speed-firefox.xpi 与 dist/yt-native-speed-chromium.zip
└── tests/test_logic.mjs     # 覆盖 Gecko 与 Chromium 的单元测试与模拟 DOM 测试（Node.js）
```

## 本地开发

仅需 **Node.js**（运行测试）和 **`zip`**（打包 `.xpi` / `.zip`），无需 `npm install`。

```bash
# 语法检查 + 单元测试与模拟 DOM 测试（Gecko + Chromium）
node --check src/shared.js && node --check src/content.js && node --check popup/popup.js
node tests/test_logic.mjs

# 同时构建 Firefox (.xpi) 和 Chromium (.zip + 解压目录)
./scripts/build.sh

# 或仅构建单个目标
./scripts/build.sh firefox
./scripts/build.sh chromium
```
