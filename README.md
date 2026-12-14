<div align="center">

# Terminal Portfolio

**A dual-mode personal site engine — Claude Code-inspired terminal on desktop, click-first editorial browsing on mobile — powered by React, TypeScript & GitHub Issues.**

[![Live Site](https://img.shields.io/badge/Live-parallelarc.github.io-05CE91?style=flat-square)](https://parallelarc.github.io)
[![Deploy](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml)
[![React 18 + Vite](https://img.shields.io/badge/Stack-React%2018%20·%20TypeScript%20·%20Vite%20·%20Zustand-1D2A35?style=flat-square)](#engineering-highlights)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Live Demo](https://parallelarc.github.io) · [简体中文](README.zh-CN.md) · [Architecture](docs/ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [For Agents](docs/READING_GUIDE.md)

<br />

![Terminal mode in dark theme showing ASCII fox banner and Claude-style block-caret prompt](docs/assets/terminal-desktop.png)

</div>

---

## Visual Tour

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/browse-blogs-light.png" alt="Click-first browse mode in light theme showing blog search and category filters" />
      <br />
      <sub><b>Browse Mode (Light Theme)</b> — Zero-typing blog search, category pills, and instant hash routing</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/browse-steam-desktop.png" alt="Interactive cascading Steam game mosaic wall on the About page" />
      <br />
      <sub><b>Interactive Steam Mosaic</b> — Weighted cascading game wall with trophy detail modals &amp; weekly sync</sub>
    </td>
  </tr>
</table>

---

## Engineering Highlights

This repository powers [parallelarc.github.io](https://parallelarc.github.io), built with a strict separation between **personal content** (`src/content/siteData/`) and a **reusable interactive engine** you can fork or contribute to:

- **Native `<textarea>` + Block-Caret Terminal** — Keeps real browser selection, multiline input (`Shift+Enter`), command history recall, fuzzy suggestions, and full CJK/IME composition while rendering a blinking color-reversing block cursor (`src/hooks/useBlockCaret.ts`).
- **Dual Mode, Single Source of Truth** — Compact screens start in click-first browse mode (`#/`); desktop starts in terminal mode (`#/terminal`). Explicit header toggles (`>_ terminal` / `← browse`) switch modes cleanly without coupling command execution to hash navigation.
- **Zero-CMS Static Blog + RSS 2.0** — Open GitHub Issues labeled `blog` compile at build time into a metadata index, content-hashed article bodies (`posts/<n>-<hash>.json`), on-demand full-text search data (`search-<hash>.json`), and `/rss.xml` — with live GitHub API fallback for zero-config local development.
- **Interactive Media & Steam Mosaic** — A weighted cascading Steam game wall (`SteamMosaic`) refreshed weekly via GitHub Actions (with a static fallback when `STEAM_API_KEY` is unset), plus four-photo project albums and the `/fox` masonry gallery with horizontal trackpad/mouse-drag gestures, swipe support, and native `<dialog>` focus containment.
- **Dark & Light Themes + PWA** — System-aware dark/light theme persistence and offline-ready PWA caching that keeps text endpoints (`/llms.txt`, `/rss.xml`) out of the app fallback.
- **AI-Agent Friendly by Design** — Ships `/llms.txt`, `rel="describedby"`, a no-JS fallback, and [a dedicated reading guide](docs/READING_GUIDE.md) pointing agents directly to canonical GitHub Issues.

---

## 30-Second Quick Start

Requires **Node.js 20.19+** (20.x line) and `npm`. **No API tokens are needed** to run and hack on the UI — dev mode automatically falls back to reading public GitHub Issues:

```bash
git clone https://github.com/parallelarc/parallelarc.github.io.git
cd parallelarc.github.io
npm ci
npm run dev
```

<details>
<summary><b>Optional: Build with static blog snapshot &amp; Steam library data</b></summary>

To mirror the GitHub Pages production pipeline locally:

```bash
# 1. Generate public/blog/ and public/rss.xml (requires GITHUB_TOKEN or BLOG_GITHUB_TOKEN)
npm run blog:generate

# 2. (Optional) Generate public/steam/games.json (requires STEAM_API_KEY; skips cleanly if unset)
npm run steam:generate

# 3. Preview in static mode
VITE_BLOG_DATA_SOURCE=static npm run build
npm run preview
```

Generated files under `public/blog/`, `public/rss.xml`, and `public/steam/` are ignored by Git. See [CONTRIBUTING.md](CONTRIBUTING.md) for all environment variables and test commands.

</details>

---

## Make It Yours (Fork & Customize)

Because authored content is decoupled from the UI engine, you can turn a fork into your own portfolio in three steps:

1. **Swap authored content** in `src/content/siteData/` (`welcome.ts`, `about.ts`, `projects.ts`, `contact.ts`, `fox.ts`, `extraGames.json`) and replace images under `public/profile-media/`.
2. **Point blog config to your repo** in `src/config/blog.ts` (or via `VITE_GITHUB_OWNER` / `VITE_GITHUB_BLOG_REPO` / `VITE_GITHUB_BLOG_LABEL`).
3. **Enable GitHub Pages** (Source: GitHub Actions) and push to `main`. Optionally add `STEAM_API_KEY` and `STEAM_ID` repository secrets to enable the weekly Steam game wall sync.

---

## Commands & Hash Routes

Without a hash, compact screens open in browse mode and desktops open in terminal mode. Explicit URLs preserve the chosen mode across resizes:

<table>
  <tr>
    <td valign="top" width="50%">

### Terminal Commands

| Command     | Description                           |
| ----------- | ------------------------------------- |
| `/welcome`  | Welcome banner and clickable commands |
| `/about`    | Bio, links, and Steam game mosaic     |
| `/projects` | Projects with interactive photo album |
| `/blogs`    | Keyboard-driven terminal blog panel   |
| `/contact`  | Contact links and gallery             |
| `/fox`      | Masonry fox photo gallery             |
| `/help`     | List available commands               |
| `/clear`    | Clear terminal history                |

<sub>Commands also work without <code>/</code> (<code>blog</code> aliases <code>blogs</code>). Press <code>/</code> for the command menu, <code>?</code> on an empty prompt for shortcuts, <code>Enter</code> to run, and <code>Shift+Enter</code> for a newline.</sub>

</td>
    <td valign="top" width="50%">

### Browse Routes & Feeds

| Route                    | Destination                       |
| ------------------------ | --------------------------------- |
| `#/`                     | Browse home, including on desktop |
| `#/blogs`                | Blog list with search & filters   |
| `#/blogs/<issue-number>` | In-site Markdown article reader   |
| `#/projects`             | Projects & photo albums           |
| `#/about`                | About, contact & Steam mosaic     |
| `#/contact`              | Contact                           |
| `#/fox`                  | Fox photo gallery                 |
| `#/terminal`             | Terminal on any screen size       |
| `/rss.xml`               | RSS 2.0 blog feed                 |
| `/llms.txt`              | Machine-readable agent index      |

</td>
  </tr>
</table>

---

## Contributing & PR Ideas

Pull requests, bug reports, and ideas that improve the shared engine are warmly welcome!

### Great Areas to Contribute

- **Terminal UX & Commands** — New interactive commands, autocomplete/fuzzy-match enhancements, keyboard shortcuts, or tricky CJK/IME & mobile-keyboard edge cases.
- **Visual Craft & Accessibility** — Contrast/focus-ring polish, touch-target ergonomics, reduced-motion refinements, or subtle micro-interactions.
- **Media & Data Pipelines** — Improvements to `SteamMosaic` layout/details, `PhotoViewer` trackpad/swipe gestures, RSS/search snapshot generation, or build-time scripts.
- **Tests & Documentation** — Regression tests for routing, caret measurement, or content generators.

### Quick Ground Rules

- **Issues vs. Blog Posts**: This repository uses the `blog` label on GitHub Issues to publish blog articles. Please feel free to open Bug Reports or Feature Proposals as normal Issues — just **do not add the `blog` label**.
- **Scope**: Contribute freely to engine code, components, hooks, scripts, tests, and docs; leave personal bio/project copy in `src/content/siteData/` untouched unless requested.
- **Quality Checks**: Follow [Conventional Commits](CONTRIBUTING.md#commit-messages) and run `npm run test:once`, `npm run test:content`, and `npm run lint` before opening a PR.

---

## Documentation

| Document                                       | Purpose                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [CONTRIBUTING.md](CONTRIBUTING.md)             | First-PR walkthrough, env config, checks, UI review & deployment  |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | Directory map, state ownership, data pipelines & extension points |
| [AGENTS.md](AGENTS.md)                         | Engineering principles, product contracts & agent workflow        |
| [docs/READING_GUIDE.md](docs/READING_GUIDE.md) | Guide for AI agents reading published site and blog content       |

Deployed automatically to [GitHub Pages](.github/workflows/deploy.yml) on pushes to `main`, blog Issue updates ([`update-blog.yml`](.github/workflows/update-blog.yml)), and weekly Steam refreshes ([`update-steam.yml`](.github/workflows/update-steam.yml)).
