<div align="center">

# Foxiv.site

**A dual-mode personal site engine — bilingual editorial browsing by default, with a pure-English Claude Code-inspired geek terminal one click away — powered by React, TypeScript & GitHub Issues.**

[![Live Site](https://img.shields.io/badge/Live-parallelarc.github.io-05CE91?style=flat-square)](https://parallelarc.github.io)
[![Deploy](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/parallelarc/parallelarc.github.io/actions/workflows/deploy.yml)
[![React 18 + Vite](https://img.shields.io/badge/Stack-React%2018%20·%20TypeScript%20·%20Vite%20·%20Zustand-1D2A35?style=flat-square)](#engineering-highlights)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Live Demo](https://parallelarc.github.io) · [简体中文](README.zh-CN.md) · [Architecture](docs/ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [For Agents](docs/READING_GUIDE.md)

<br />

![Browse home in dark theme showing flowing Foxiv heading, bio, Find me on links, recent writing, and full-width Steam mosaic](docs/assets/browse-home-desktop.jpg)

</div>

---

## Visual Tour

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/assets/browse-blogs-light.jpg" alt="Browse blog list in light theme showing bilingual toggle, full-text search, and category filters" />
      <br />
      <sub><b>Browse Mode (Light Theme)</b> — Bilingual <code>中 | EN</code> toggle, zero-typing blog search, category pills, and instant hash routing</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/terminal-desktop.png" alt="Pure-English terminal mode in dark theme showing ASCII fox banner and Claude-style block-caret prompt" />
      <br />
      <sub><b>Geek Terminal Mode</b> — Pure-English Claude Code-inspired shell with block caret, slash commands, and interactive TUI</sub>
    </td>
  </tr>
</table>

---

## Engineering Highlights

This repository powers [parallelarc.github.io](https://parallelarc.github.io), built with a strict separation between **personal content** (`src/content/siteData/`) and a **reusable interactive engine** you can fork or contribute to:

- **Browsing and terminal mode** — Desktop and mobile open in browse mode (`#/`). The four tabs are `Home / Blog / Craft / Uses` (`首页 / 博客 / 造物 / 器用`). The homepage combines a flowing-gradient `Foxiv` heading, bio, `FIND ME ON`, recent writing, and a full-width Steam game wall. Uses links to individual products under Everyday and Pastimes. Click `>_ terminal` or visit `#/terminal` to enter the English terminal. Running commands keeps you in the terminal.
- **Browse EN / ZH Switching with Terminal Isolation** — Auto-detects browser language on first visit, persists choices in `localStorage`, and switches smoothly via a spring-animated `中 | EN` header capsule with text-only ink-reveal transitions (`LocaleInk`) so images and the Steam wall never flicker. `<Terminal />` stays strictly English via `<LocaleOverrideProvider locale="en">`.
- **Native `<textarea>` + Block-Caret Terminal** — Keeps real browser selection, multiline input (`Shift+Enter`), command history recall, fuzzy suggestions, and full CJK/IME composition while rendering a blinking color-reversing block cursor (`src/hooks/useBlockCaret.ts`).
- **Zero-CMS Static Blog + RSS 2.0** — Open GitHub Issues labeled `blog` compile at build time into a metadata index, content-hashed article bodies (`posts/<n>-<hash>.json`), on-demand full-text search data (`search-<hash>.json`), and `/rss.xml` — with live GitHub API fallback for zero-config local development.
- **Interactive Media, Steam Mosaic & Secret Fox Den** — A weighted cascading Steam game wall (`SteamMosaic`) refreshed weekly via GitHub Actions (with a static fallback when `STEAM_API_KEY` is unset), four-photo project albums, and the hidden `/fox` masonry gallery (accessible from the top-left `❯ ~/foxiv` crumb on browse home, or `/fox` / ASCII art in terminal) with trackpad/mouse-drag gestures, swipe support, and native `<dialog>` focus containment.
- **Dark & Light Themes + Tactile Transitions + PWA** — System-aware dark/light theme persistence with circular View Transition reveals, spatial Browse ↔ Terminal transitions, `prefers-reduced-motion` support, and offline-ready PWA caching that keeps text endpoints (`/llms.txt`, `/rss.xml`) out of the app fallback.
- **AI-Agent Friendly by Design** — Ships `/llms.txt`, `rel="describedby"`, a no-JS fallback, and [a dedicated reading guide](docs/READING_GUIDE.md) pointing agents directly to canonical GitHub Issues and site data.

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

Because authored content is decoupled from the UI engine, you can turn a fork into your own site in three steps:

1. **Swap authored content** in `src/content/siteData/` (`welcome.ts`, `about.ts`, `projects.ts`, `uses.ts`, `contact.ts`, `fox.ts`, `zh.ts`, `extraGames.json`), adjust UI copy in `src/i18n/` (`en.ts`, `zh.ts`), and replace images under `public/profile-media/`.
2. **Point blog config to your repo** in `src/config/blog.ts` (or via `VITE_GITHUB_OWNER` / `VITE_GITHUB_BLOG_REPO` / `VITE_GITHUB_BLOG_LABEL`).
3. **Enable GitHub Pages** (Source: GitHub Actions) and push to `main`. Optionally add `STEAM_API_KEY` and `STEAM_ID` repository secrets to enable the weekly Steam game wall sync.

---

## Commands & Hash Routes

Without a hash, all screen sizes open in browse mode (`#/`). Explicit URLs preserve the chosen mode across resizes:

<table>
  <tr>
    <td valign="top" width="50%">

### Terminal Commands (Pure English)

| Command    | Description                                 |
| ---------- | ------------------------------------------- |
| `/welcome` | Welcome banner and clickable commands       |
| `/about`   | Bio and background                          |
| `/craft`   | Craft (`造物`) with interactive photo album |
| `/uses`    | Everyday gear, board games, and figures     |
| `/blogs`   | Keyboard-driven terminal blog panel         |
| `/contact` | Contact links and Steam game mosaic         |
| `/fox`     | Masonry fox photo gallery                   |
| `/help`    | List available commands                     |
| `/clear`   | Clear terminal history                      |

<sub>Commands also work without <code>/</code> (<code>blog</code> aliases <code>blogs</code>; <code>projects</code> aliases <code>craft</code>). Press <code>/</code> for the command menu, <code>?</code> on an empty prompt for shortcuts, <code>Enter</code> to run, and <code>Shift+Enter</code> for a newline.</sub>

</td>
    <td valign="top" width="50%">

### Browse Routes & Feeds (EN / ZH)

| Route                    | Destination                                                      |
| ------------------------ | ---------------------------------------------------------------- |
| `#/`                     | Browse home (bio, links, recent posts, Steam wall)               |
| `#/blogs`                | Blog list with full-text search & category filters               |
| `#/blogs/<issue-number>` | In-site Markdown article reader                                  |
| `#/craft`                | Craft (`造物`) & interactive photo albums (`#/projects` aliased) |
| `#/uses`                 | Uses (`器用`) with links to product pages                        |
| `#/about`                | Compatibility deep link for bio & contact                        |
| `#/contact`              | Compatibility deep link for contact & Steam wall                 |
| `#/fox`                  | Hidden fox photo gallery (via `❯ ~/foxiv` crumb)                 |
| `#/terminal`             | Pure-English terminal on any screen size                         |
| `/rss.xml`               | RSS 2.0 blog feed                                                |
| `/llms.txt`              | Machine-readable agent index                                     |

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
- **Tests & Documentation** — Regression tests for routing, locale isolation, caret measurement, or content generators.

### Quick Ground Rules

- **Issues vs. Blog Posts**: This repository uses the `blog` label on GitHub Issues to publish blog articles. Please feel free to open Bug Reports or Feature Proposals as normal Issues — just **do not add the `blog` label**.
- **Scope**: Contribute freely to engine code, components, hooks, scripts, tests, and docs; leave personal bio/project copy in `src/content/siteData/` untouched unless requested.
- **Quality Checks**: Follow [Conventional Commits](CONTRIBUTING.md#commit-messages) and run `npm run test:once`, `npm run test:content`, `npm run lint`, and `npm run format:check` before opening a PR.

---

## Documentation

| Document                                       | Purpose                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [CONTRIBUTING.md](CONTRIBUTING.md)             | First-PR walkthrough, env config, checks, UI review & deployment  |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | Directory map, state ownership, data pipelines & extension points |
| [AGENTS.md](AGENTS.md)                         | Engineering principles, product contracts & agent workflow        |
| [docs/READING_GUIDE.md](docs/READING_GUIDE.md) | Guide for AI agents reading published site and blog content       |

Deployed automatically to [GitHub Pages](.github/workflows/deploy.yml) on pushes to `main`, blog Issue updates ([`update-blog.yml`](.github/workflows/update-blog.yml)), and weekly Steam refreshes ([`update-steam.yml`](.github/workflows/update-steam.yml)).
