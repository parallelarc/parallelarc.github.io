<div align="center">

# Foxiv.site

我的个人网站，收录平时写的文章、做过的项目和常用的工具。

[![访问网站](https://img.shields.io/badge/Live-parallelarc.github.io-05CE91?style=flat-square)](https://parallelarc.github.io/)
[![部署状态](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml)
[![技术栈](https://img.shields.io/badge/Stack-React%2018%20·%20TypeScript%20·%20Vite%20·%20Zustand-1D2A35?style=flat-square)](#实现方式)
[![MIT 许可](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[首页](https://parallelarc.github.io/) · [博客](https://parallelarc.github.io/#/blogs) · [造物](https://parallelarc.github.io/#/craft) · [器用](https://parallelarc.github.io/#/uses) · [终端](https://parallelarc.github.io/#/terminal) · [RSS](https://parallelarc.github.io/rss.xml) · [English](README.md)

[![Foxiv 首页，展示个人简介、最近写作与 Steam 游戏墙](docs/assets/browse-home-desktop.jpg)](https://parallelarc.github.io/)

</div>

## 逛逛网站

电脑和手机默认进入浏览模式。点击顶栏的 `中 | EN` 可以切换简体中文和英文。网站会记住你的选择，文章保留原文。

| 页面                                          | 内容                                                                                                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [首页](https://parallelarc.github.io/)        | 个人简介、联系方式、最近写的三篇文章，以及最近在 Steam 上玩的游戏。                                                                                   |
| [博客](https://parallelarc.github.io/#/blogs) | 访谈笔记，以及关于 AI、软件和电力市场的文章。可以按标签筛选，也可以点击「搜索」或按 `/` 查找标题、标签和正文。                                        |
| [造物](https://parallelarc.github.io/#/craft) | [Review Bot](https://github.com/parallelarc/review-bot)、Foxiv.site、Jarvis 和 [Vbot](https://www.vbot.cn/Detail)。点开 Vbot 的照片可以浏览完整相册。 |
| [器用](https://parallelarc.github.io/#/uses)  | 一份纯文字清单，分为硬件、EDC（随身物品）、外设、软件、桌游和老婆。点击名称可打开对应产品页。                                                         |

在博客里，把鼠标移到 **PI** 上、用键盘聚焦或在手机上点选这个分类，就能看到全称 **Physical Intelligence**。缩写和全称都能搜到相关文章。阅读时点击「复制链接」可分享 `#/blogs/<issue-number>` 格式的文章地址。返回列表后，筛选条件、已加载的文章和阅读位置都会保留。

## 终端

点击 [`>_ terminal`](https://parallelarc.github.io/#/terminal) 可以进入受 Claude Code 启发的英文终端。试试用 `/blogs tag:pi` 按标签筛选，或用 `/blogs 电力` 搜索文章。选中文章后，阅读页会在新标签页打开。

<details>
<summary>查看终端预览和命令</summary>

![英文终端中的 ASCII 狐狸、快捷命令和方块光标](docs/assets/terminal-desktop.png)

| 命令       | 用途                           |
| ---------- | ------------------------------ |
| `/welcome` | 显示欢迎页和可点击的快捷命令   |
| `/about`   | 查看个人简介                   |
| `/blogs`   | 用键盘或触屏浏览文章           |
| `/craft`   | 查看项目和 Vbot 相册           |
| `/uses`    | 查看物品和软件的完整名称与链接 |
| `/contact` | 查看联系方式和 Steam 游戏墙    |
| `/fox`     | 打开狐狸画廊                   |
| `/help`    | 列出可用命令                   |
| `/clear`   | 清空终端历史                   |

命令开头的斜杠可以省略。`/blog` 是 `/blogs` 的别名，`/project` 和 `/projects` 都指向 `/craft`。输入 `/` 打开命令菜单，在空输入框按 `?` 查看快捷键。`Enter` 执行命令，`Shift+Enter` 换行，`Esc` 退出博客面板。

</details>

在浏览模式下，点击首页左上角的 `❯ ~/foxiv` 也能找到[狐狸画廊](https://parallelarc.github.io/#/fox)。旧链接 `#/projects`、`#/about` 和 `#/contact` 仍然可用。

## 实现方式

- 浏览页和终端共用[站点数据](src/content/siteData/)，包括项目链接、相册选图和器用分类。中文名称和说明集中在 [zh.ts](src/content/siteData/zh.ts)。
- 我在 [GitHub Issues](https://github.com/parallelarc/parallelarc.github.io/issues?q=is%3Aissue%20is%3Aopen%20label%3Ablog) 上写文章。构建时，网站从带有 `blog` 标签的开放 Issue 生成文章目录、单篇正文、两种模式共用的全文搜索数据和 [RSS 订阅源](https://parallelarc.github.io/rss.xml)。打开文章时才加载对应正文。
- 网站使用 React、TypeScript、Vite 和 Zustand，通过 Hash 路由支持在 GitHub Pages 上直接打开各个页面。网站会记住主题偏好，遵循系统的「减少动态效果」设置，并缓存页面框架和部分媒体资源。
- 推送到 `main` 会触发 [Pages 部署](.github/workflows/deploy.yml)。[Issue 变更](.github/workflows/update-blog.yml)和[每周更新 Steam 游戏库](.github/workflows/update-steam.yml)也会触发构建。没有 Steam 数据时，游戏墙显示静态图片。

## 本地运行

使用 Node.js 20.x（至少 20.19）和 npm。开发服务器默认直接读取公开的 GitHub Issues，调试界面无需配置令牌。

```bash
git clone https://github.com/parallelarc/parallelarc.github.io.git
cd parallelarc.github.io
npm ci
npm run dev
```

<details>
<summary>预览 GitHub Pages 使用的静态构建</summary>

先在终端环境中设置 `GITHUB_TOKEN` 或 `BLOG_GITHUB_TOKEN`，再生成博客数据。Steam 数据可选，未设置 `STEAM_API_KEY` 时自动跳过。

```bash
npm run blog:generate
npm run steam:generate
VITE_BLOG_DATA_SOURCE=static npm run build
npm run preview
```

Git 会忽略生成的 `public/blog/`、`public/rss.xml` 和 `public/steam/`。详细配置见[本地预览指南](CONTRIBUTING.md#setup-and-local-preview)。

</details>

## 定制自己的站点

1. 替换[个人内容](src/content/siteData/)、[界面文案](src/i18n/)和[图片](public/profile-media/)。
2. 在 [blog.ts](src/config/blog.ts) 设置本地开发读取的仓库。[Pages 工作流](.github/workflows/deploy.yml)默认从运行工作流的仓库读取文章。在生成博客的步骤中设置 `SITE_URL`，让 RSS 链接指向自己的域名。
3. 更新[网页元数据](index.html)、[阅读指南](docs/READING_GUIDE.md)、[站点索引](public/llms.txt)和[页面框架](src/components/PortfolioShell.tsx)中的站点与仓库链接。当前资源路径按域名根目录部署。
4. 在 Pages 设置中将发布来源选为 GitHub Actions。如果要同步自己的 Steam 游戏库，请在工作流中修改 `STEAM_VANITY_URL`，在仓库 Secrets 中添加 `STEAM_API_KEY`，也可以指定 `STEAM_ID`。

## 参与贡献

欢迎反馈问题，或提交改进界面、无障碍体验、内容脚本、测试和文档的 PR。反馈问题时请勿添加 `blog` 标签，以免网站把 Issue 当作文章发布。

[贡献指南](CONTRIBUTING.md)介绍了检查流程和[提交规范](CONTRIBUTING.md#commit-messages)，[架构说明](docs/ARCHITECTURE.md)介绍了各模块的职责。[AGENTS.md](AGENTS.md) 记录仓库协作约定。[阅读指南](docs/READING_GUIDE.md)和 [llms.txt](https://parallelarc.github.io/llms.txt) 提供文章与站点内容的原始出处。
