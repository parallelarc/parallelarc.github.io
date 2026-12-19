<div align="center">

# Foxiv.site

My personal site for writing, projects, and the tools I use.

[![Live site](https://img.shields.io/badge/Live-parallelarc.github.io-05CE91?style=flat-square)](https://parallelarc.github.io/)
[![Deploy](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml)
[![React, TypeScript, Vite, and Zustand](https://img.shields.io/badge/Stack-React%2018%20·%20TypeScript%20·%20Vite%20·%20Zustand-1D2A35?style=flat-square)](#how-it-works)
[![MIT license](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Home](https://parallelarc.github.io/) · [Blog](https://parallelarc.github.io/#/blogs) · [Craft](https://parallelarc.github.io/#/craft) · [Uses](https://parallelarc.github.io/#/uses) · [Terminal](https://parallelarc.github.io/#/terminal) · [RSS](https://parallelarc.github.io/rss.xml) · [简体中文](README.zh-CN.md)

[![Foxiv’s homepage with a short bio, recent writing, and a Steam game mosaic](docs/assets/browse-home-desktop.jpg)](https://parallelarc.github.io/)

</div>

## Explore the site

The site opens in browse mode on desktop and mobile. Use `中 | EN` to switch between Simplified Chinese and English. The site remembers your choice and keeps articles in their original language.

| Page                                           | What’s there                                                                                                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Home](https://parallelarc.github.io/)         | A short bio, contact links, the three latest posts, and what I’ve been playing on Steam.                                                                              |
| [Blog](https://parallelarc.github.io/#/blogs)  | Interview notes and articles on AI, software, and electricity markets. Pick a topic, click **Search**, or press `/` to search titles, labels, and full text.          |
| [Craft](https://parallelarc.github.io/#/craft) | [Review Bot](https://github.com/parallelarc/review-bot), Foxiv.site, Jarvis, and [Vbot](https://www.vbot.cn/Detail). Open the Vbot photo strip to see the full album. |
| [Uses](https://parallelarc.github.io/#/uses)   | A text list with product links, grouped into Hardware, EDC (everyday carry), Peripherals, Software, Board Games, and Waifus.                                          |

On the blog, hover over **PI**, focus it with the keyboard, or tap the filter to see **Physical Intelligence**. Both names work in search. Open an article and choose **Copy link** to share its `#/blogs/<issue-number>` URL. Returning to the list restores your filters, loaded posts, and reading position.

## Terminal

Choose [`>_ terminal`](https://parallelarc.github.io/#/terminal) for an English command interface inspired by Claude Code. Try `/blogs tag:pi` to filter by topic or `/blogs electricity` to search. Opening a post from the terminal launches the reader in a new tab.

<details>
<summary>Terminal preview and commands</summary>

![The English terminal with an ASCII fox, command shortcuts, and a block cursor](docs/assets/terminal-desktop.png)

| Command    | Action                                               |
| ---------- | ---------------------------------------------------- |
| `/welcome` | Show the welcome screen and clickable shortcuts      |
| `/about`   | Read my bio                                          |
| `/blogs`   | Browse posts with the keyboard or by touch           |
| `/craft`   | Explore projects and the Vbot album                  |
| `/uses`    | List products and software with full names and links |
| `/contact` | Show contact links and the Steam mosaic              |
| `/fox`     | Open the fox gallery                                 |
| `/help`    | List available commands                              |
| `/clear`   | Clear the terminal history                           |

The leading slash is optional. `/blog` opens `/blogs`, and `/project` and `/projects` open `/craft`. Type `/` for the command menu or `?` at an empty prompt for keyboard shortcuts. Press `Enter` to run a command, `Shift+Enter` for a new line, and `Esc` to leave the blog panel.

</details>

In browse mode, click `❯ ~/foxiv` on the homepage to find the [fox gallery](https://parallelarc.github.io/#/fox). Older links to `#/projects`, `#/about`, and `#/contact` still work.

## How it works

- Both interfaces read the same [site data](src/content/siteData/). They share project links, album selections, and Uses categories. [zh.ts](src/content/siteData/zh.ts) supplies the Chinese names and descriptions.
- I publish articles as [open GitHub Issues labeled `blog`](https://github.com/parallelarc/parallelarc.github.io/issues?q=is%3Aissue%20is%3Aopen%20label%3Ablog). The build generates an index, individual articles, a search file shared by both interfaces, and an [RSS feed](https://parallelarc.github.io/rss.xml). The reader loads each article on demand.
- React, TypeScript, Vite, and Zustand power both interfaces. Hash URLs work on GitHub Pages. The site remembers the chosen theme, respects reduced motion, and caches the app shell and selected media.
- Pushes to `main` run the [Pages workflow](.github/workflows/deploy.yml). [Issue changes](.github/workflows/update-blog.yml) and a [weekly Steam refresh](.github/workflows/update-steam.yml) also trigger builds. The game wall uses a static image when no Steam snapshot is available.

## Run locally

Use Node.js 20.19 or later in the 20.x line and npm. The default development server reads public GitHub Issues directly, so you can work on the UI without a token.

```bash
git clone https://github.com/parallelarc/parallelarc.github.io.git
cd parallelarc.github.io
npm ci
npm run dev
```

<details>
<summary>Preview the static build used on GitHub Pages</summary>

Set `GITHUB_TOKEN` or `BLOG_GITHUB_TOKEN` in your shell before generating the blog. The Steam step is optional and skips generation when `STEAM_API_KEY` is unset.

```bash
npm run blog:generate
npm run steam:generate
VITE_BLOG_DATA_SOURCE=static npm run build
npm run preview
```

Git ignores the generated files in `public/blog/`, `public/rss.xml`, and `public/steam/`. See the [setup guide](CONTRIBUTING.md#setup-and-local-preview) for details.

</details>

## Customize a fork

1. Replace the content in [siteData](src/content/siteData/), interface text in [i18n](src/i18n/), and images in [profile-media](public/profile-media/).
2. Set the development repository in [blog.ts](src/config/blog.ts). The [Pages workflow](.github/workflows/deploy.yml) reads Issues from the repository running the workflow. Set `SITE_URL` for the blog generation step so RSS links point to your domain.
3. Update the site and repository URLs in the [page metadata](index.html), [reading guide](docs/READING_GUIDE.md), [agent index](public/llms.txt), and [site shell](src/components/PortfolioShell.tsx). The current asset paths assume the site is served from the domain root.
4. Select GitHub Actions as the Pages source. For a live Steam library, set your `STEAM_VANITY_URL` in the workflow and add `STEAM_API_KEY` and optionally `STEAM_ID` as repository secrets.

## Contributing

Bug reports and pull requests for the interface, accessibility, content scripts, tests, and documentation are welcome. Leave the `blog` label off feedback Issues because it publishes them as articles.

See the [contributing guide](CONTRIBUTING.md) for checks and [commit conventions](CONTRIBUTING.md#commit-messages), the [architecture guide](docs/ARCHITECTURE.md) for code ownership, and [AGENTS.md](AGENTS.md) for repository instructions. The [reading guide](docs/READING_GUIDE.md) and [llms.txt](https://parallelarc.github.io/llms.txt) point to original sources for articles and site content.
