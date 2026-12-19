<div align="center">

# Foxiv.site

**双模个人站点引擎 —— 默认中英双语杂志风浏览主页，右上角一键切换 Claude Code 风格纯英文极客终端，基于 React、TypeScript 与 GitHub Issues 构建。**

[![在线演示](https://img.shields.io/badge/Live-parallelarc.github.io-05CE91?style=flat-square)](https://parallelarc.github.io)
[![部署状态](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml)
[![技术栈](https://img.shields.io/badge/Stack-React%2018%20·%20TypeScript%20·%20Vite%20·%20Zustand-1D2A35?style=flat-square)](#工程亮点)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[在线演示](https://parallelarc.github.io) · [English](README.md) · [架构说明](docs/ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [Agent 阅读指南](docs/READING_GUIDE.md)

<br />

![暗色主题下的浏览首页，展示彩色流动 Foxiv 主标题、个人简介、Find me on、最近写作与满宽 Steam 游戏墙](docs/assets/browse-home-desktop.jpg)

</div>

---

## 界面预览

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/browse-blogs-light.jpg" alt="亮色主题下的浏览模式博客列表，展示中英滑动切换开关、全文搜索与分类标签筛选" />
      <br />
      <sub><b>浏览模式（亮色主题）</b> —— 顶栏 <code>中 | EN</code> 滑动开关、无需输入命令的博客检索与分类筛选</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/terminal-desktop.png" alt="暗色主题下的纯英文极客终端模式，展示 ASCII 狐狸欢迎画与 Claude 风格方块反色光标输入框" />
      <br />
      <sub><b>纯英文极客终端模式</b> —— Claude Code 风格交互终端、闪烁反色方块光标与斜杠命令</sub>
    </td>
  </tr>
</table>

---

## 工程亮点

本仓库驱动 [parallelarc.github.io](https://parallelarc.github.io)，在架构上严格分离了**个人内容层**（`src/content/siteData/`）与**可复用交互引擎**——既可以直接 Fork 改成你的个人站点，也欢迎针对通用引擎能力提 PR：

- **浏览与终端模式** —— 桌面和移动端默认打开浏览首页（`#/`）。四个导航项为 `首页 / 博客 / 造物 / 器用`（英文 `Home / Blog / Craft / Uses`）。首页展示彩色流动的 `Foxiv` 标题、个人简介、`FIND ME ON`、最近写作与满宽 Steam 游戏墙。「器用」按类别列出物品和软件，点击名称可查看产品详情。点击 `>_ terminal` 或访问 `#/terminal` 可进入纯英文终端，执行命令时会留在终端内。
- **Browse 模式中英双语切换与终端隔离** —— 首次访问自动识别浏览器语言，手动切换持久化到 `localStorage`；顶栏内置弹簧滑块式 `中 | EN` 双态胶囊，配合仅作用于变动文字的柔光墨水显影（`LocaleInk`），图片与 Steam 游戏墙零闪烁。`<Terminal />` 通过 `<LocaleOverrideProvider locale="en">` 严格锁定纯英文极客风。
- **原生 `<textarea>` + 方块反色光标终端** —— 完整保留浏览器原生文本选区、多行编辑（`Shift+Enter`）、历史命令回溯、模糊建议与中文 IME 输入法组合态，同时实现闪烁反色方块光标（`src/hooks/useBlockCaret.ts`）。
- **零后端静态博客 + RSS 2.0** —— 以带 `blog` 标签的开放 GitHub Issues 为文章源，构建期拆分生成目录索引、内容哈希单篇正文（`posts/<n>-<hash>.json`）、按需加载的全文搜索数据（`search-<hash>.json`）以及 `/rss.xml`；本地开发自动回退到公开 GitHub API，零配置即可运行。
- **交互式媒体、Steam 游戏墙与隐藏狐狸画廊** —— 加权级联排布的 Steam 游戏马赛克墙（`SteamMosaic`），由 GitHub Actions 每周自动刷新（未配置 `STEAM_API_KEY` 时平滑降级为静态图）；另含四图预览项目相册与隐藏 `/fox` 瀑布流画廊（浏览首页点击左上角 `❯ ~/foxiv` 或终端执行 `/fox` 进入），支持触控板横滑、鼠标拖拽、手势切图与原生 `<dialog>` 焦点锁。
- **明暗双主题 + 细腻过渡动效 + PWA** —— 自动跟随系统配色并持久化，具备按钮中心圆形扩散主题切换、Browse ↔ Terminal 空间共享元素过渡、`prefers-reduced-motion` 适配，以及排除 `/llms.txt` 与 `/rss.xml` 的 PWA 离线缓存。
- **AI Agent 原生友好** —— 内置 `/llms.txt`、`rel="describedby"`、无 JS 降级链接与[阅读指南](docs/READING_GUIDE.md)，引导 Agent 直接读取 GitHub 原始 Issues 与站内双语资料。

---

## 30 秒本地启动

需要 **Node.js 20.19+**（20.x 分支）与 `npm`。**无需配置任何密钥**即可跑起前端调试（默认自动读取公开 GitHub Issues）：

```bash
git clone https://github.com/parallelarc/parallelarc.github.io.git
cd parallelarc.github.io
npm ci
npm run dev
```

<details>
<summary><b>可选：在本地生成静态博客快照与 Steam 数据</b></summary>

如需复现 GitHub Pages 线上静态构建流程：

```bash
# 1. 生成 public/blog/ 与 public/rss.xml（需设置 GITHUB_TOKEN 或 BLOG_GITHUB_TOKEN）
npm run blog:generate

# 2. （可选）生成 public/steam/games.json（需设置 STEAM_API_KEY；未设置时自动跳过）
npm run steam:generate

# 3. 以静态模式构建并预览
VITE_BLOG_DATA_SOURCE=static npm run build
npm run preview
```

`public/blog/`、`public/rss.xml`、`public/steam/` 均由 Git 忽略。完整环境变量与测试脚本见 [CONTRIBUTING.md](CONTRIBUTING.md)。

</details>

---

## 3 步 Fork 成你的个人网站

内容与引擎已解耦，Fork 后按以下 3 步即可部署成你自己的站点：

1. **替换个人内容**：修改 `src/content/siteData/`（`welcome.ts`、`about.ts`、`projects.ts`、`uses.ts`、`contact.ts`、`fox.ts`、`zh.ts`、`extraGames.json`），按需调整 `src/i18n/`（`en.ts`、`zh.ts`）中的界面词条，并替换 `public/profile-media/` 下的图片。
2. **指向你的博客仓库**：更新 `src/config/blog.ts`（或通过 `VITE_GITHUB_OWNER` / `VITE_GITHUB_BLOG_REPO` / `VITE_GITHUB_BLOG_LABEL` 指定）。
3. **开启 GitHub Pages**（Source 选择 GitHub Actions）并推送 `main`。如需开启 Steam 游戏墙周更，在仓库 Secrets 中配置 `STEAM_API_KEY` 与 `STEAM_ID` 即可。

---

## 终端命令与 Hash 路由

没有 Hash 时，桌面端与移动端均默认进入浏览模式（`#/`）；显式链接在窗口尺寸变化时会保留当前模式：

<table>
  <tr>
    <td valign="top" width="50%">

### 终端命令（纯英文）

| 命令       | 用途                       |
| ---------- | -------------------------- |
| `/welcome` | 欢迎横幅与可点击快捷命令   |
| `/about`   | 个人简介与经历             |
| `/craft`   | 造物列表与交互式项目相册   |
| `/uses`    | 装备、软件、桌游与老婆     |
| `/blogs`   | 终端内键盘可操作的博客面板 |
| `/contact` | 联系方式与 Steam 游戏墙    |
| `/fox`     | 瀑布流狐狸图片画廊         |
| `/help`    | 列出全部可用命令           |
| `/clear`   | 清空终端历史               |

<sub>命令可省略 <code>/</code>（<code>blog</code> 别名 <code>blogs</code>，<code>projects</code> 别名 <code>craft</code>）。输入 <code>/</code> 打开命令菜单，空输入框按 <code>?</code> 查看快捷键，<code>Enter</code> 执行，<code>Shift+Enter</code> 换行。</sub>

</td>
    <td valign="top" width="50%">

### 浏览路由与订阅端点（中 / EN）

| 路径                     | 页面                                      |
| ------------------------ | ----------------------------------------- |
| `#/`                     | 浏览首页（简介、社交、最近写作与游戏墙）  |
| `#/blogs`                | 博客列表、全文搜索与分类筛选              |
| `#/blogs/<issue-number>` | 站内 Markdown 文章阅读器                  |
| `#/craft`                | 造物列表与交互式相册（兼容 `#/projects`） |
| `#/uses`                 | 器用清单（含产品详情链接）                |
| `#/about`                | 兼容深链：个人介绍与联系                  |
| `#/contact`              | 兼容深链：联系方式与游戏墙                |
| `#/fox`                  | 隐藏狐狸画廊（首页点左上角 `❯ ~/foxiv`）  |
| `#/terminal`             | 任意屏幕尺寸下的纯英文极客终端            |
| `/rss.xml`               | RSS 2.0 博客订阅源                        |
| `/llms.txt`              | 面向 Agent 的站点索引                     |

</td>
  </tr>
</table>

---

## 参与贡献与 PR 方向

非常欢迎针对通用引擎、交互体验、构建脚本与文档提交 PR、Bug 反馈或功能建议！

### 特别欢迎的贡献方向

- **终端体验与命令**：新增有趣的交互式命令、补全与模糊匹配优化、快捷键增强，或中文 IME / 移动端软键盘边界修复。
- **视觉打磨与无障碍**：对比度与焦点环细节、触控热区优化、`prefers-reduced-motion` 适配或克制的微交互打磨。
- **媒体组件与数据流水线**：改进 `SteamMosaic` 布局与弹窗、`PhotoViewer` 触控板/手势体验、RSS 与全文检索生成脚本。
- **测试与文档**：为路由恢复、中英终端隔离、方块光标测量或内容生成脚本补充回归测试。

### 协作约定

- **关于 GitHub Issues**：本仓库使用带 `blog` 标签的 Issues 发布博客文章。反馈 Bug 或提功能建议时，**照常新建 Issue 即可，请勿添加 `blog` 标签**。
- **改动边界**：引擎代码、组件、Hooks、脚本、测试与文档均可自由贡献；除非任务需要，请保持 `src/content/siteData/` 中的个人简介与作品文案不变。
- **提交前自检**：遵循 [Conventional Commits](CONTRIBUTING.md#commit-messages)，并在提交 PR 前通过 `npm run test:once`、`npm run test:content`、`npm run lint` 与 `npm run format:check`。

---

## 文档导航

| 文档                                           | 说明                                             |
| ---------------------------------------------- | ------------------------------------------------ |
| [CONTRIBUTING.md](CONTRIBUTING.md)             | 首个 PR 指引、环境配置、测试验证、界面审查与部署 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | 目录速查、状态归属、数据流水线与扩展方式         |
| [AGENTS.md](AGENTS.md)                         | 工程原则、产品契约与 Agent 协作规范              |
| [docs/READING_GUIDE.md](docs/READING_GUIDE.md) | 供 AI Agent 阅读公开内容与引用文章的指南         |

推送 `main` 会自动触发 [GitHub Pages 部署](.github/workflows/deploy.yml)；博客 Issue 变更通过 [`update-blog.yml`](.github/workflows/update-blog.yml) 自动触发重建，Steam 游戏墙通过 [`update-steam.yml`](.github/workflows/update-steam.yml) 每周自动刷新。
