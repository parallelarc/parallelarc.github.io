# Architecture and ownership

The website uses React and native browser behavior for both browsing and terminal
interaction.

## Repository map

```text
src/
├── commands/        # Terminal command definitions & views (/about, /blogs, /fox, ...)
├── components/      # Shell, terminal composer, article reader, albums, Steam mosaic
│   └── styles/      # styled-components primitives and dark/light theme tokens
├── config/          # Shared blog and terminal configuration
├── content/siteData/# Single source of truth for authored bio, projects, Uses, contact & media (EN + ZH)
├── core/            # CommandRegistry (lookup, aliases, fuzzy suggestions)
├── hooks/           # Hash navigation, block caret, keyboard shortcuts & photo gestures
├── i18n/            # Browse-mode EN/ZH dictionaries and Terminal English override context
├── stores/          # Zustand stores (terminal, blog, theme, locale)
└── utils/           # GitHub/blog fetchers, Steam cascade layout & storage helpers
scripts/             # Build-time static generators (blog + RSS, Steam library)
```

## Entry points

| Responsibility                            | Implementation                                                                                      |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Startup and command definitions           | `src/main.tsx`, `src/commands/index.ts`                                                             |
| Theme and global styles                   | `src/App.tsx`, `src/hooks/useTheme.ts`, `src/components/styles/themes.ts`                           |
| Screen-size detection and route owner     | `src/components/Portfolio.tsx`                                                                      |
| Shared browse/terminal shell              | `src/components/PortfolioShell.tsx`                                                                 |
| Browse editorial homepage                 | `src/components/BrowseHome.tsx`                                                                     |
| Uses page and terminal command            | `src/components/UsesGallery.tsx`, `src/commands/uses/index.tsx`                                     |
| Locale store and EN/ZH dictionaries       | `src/stores/localeStore.ts`, `src/i18n/`                                                            |
| Theme & mode View Transitions             | `src/utils/themeTransition.ts`, `src/utils/modeTransition.ts`                                       |
| Hash URLs and page scroll restoration     | `src/hooks/useBrowseNavigation.ts`                                                                  |
| Blog article rendering                    | `src/components/ArticleReader.tsx`                                                                  |
| Interactive Steam game wall               | `src/components/SteamMosaic.tsx`, `src/utils/steamMosaicLayout.ts`                                  |
| Masonry fox photo gallery                 | `src/commands/fox/index.tsx`                                                                        |
| Terminal output/history                   | `src/components/Terminal.tsx`, `src/components/CommandHistoryItem.tsx`, `src/components/Output.tsx` |
| Prompt and command menu                   | `src/components/TerminalComposer.tsx`                                                               |
| Caret measurement, selection, composition | `src/hooks/useBlockCaret.ts`                                                                        |
| Input shortcuts and command submission    | `src/hooks/useKeyboardShortcuts.ts`, `src/hooks/useCommandSubmission.ts`                            |
| Command state                             | `src/stores/terminalStore.ts`                                                                       |
| Visual styling                            | `src/components/styles/`                                                                            |

## Modes and navigation

`Portfolio` detects a compact layout with
`(max-width: 767px), (max-width: 1023px) and (pointer: coarse)`.
Browse mode is the default across both desktop and compact viewports when the
URL has no hash or `#/`. `#/terminal` explicitly enters terminal mode.
An explicit route survives viewport changes.

Browse mode supports English / Simplified Chinese switching via
`src/stores/localeStore.ts` (auto-detected from browser language on first visit
and persisted in `localStorage`), `src/i18n/`, and `src/content/siteData/zh.ts`.
The browse header renders a spring-animated `中 | EN` segmented switch
(`LocaleSwitch`), while translated text blocks use `LocaleInk` mask reveals so
images and the Steam wall stay steady. `<Terminal />` is wrapped in
`<LocaleOverrideProvider locale="en">` (with `lang="en" translate="no"`) so
shared content components always stay pure English inside terminal mode.

`useBrowseNavigation` owns hash parsing, browser history, and page scroll
positions. Hash routes work on static hosting without server rewrites.
The four tabs (`Home / Blog / Craft / Uses` in English and
`首页 / 博客 / 造物 / 器用` in Chinese) link to `#/`, `#/blogs`, `#/craft`, and
`#/uses`. The compatibility deep links `#/projects`, `#/about`, and `#/contact`
remain supported.
`BlogList` owns the browse list's category and loaded count; those and
page scroll positions are saved in session storage. `ArticleReader` restores
scroll after its lazy-loaded content mounts.

Terminal commands are resolved and executed through the command registry and
terminal store. They do not call browse navigation. Only explicit mode controls
cross between the two modes. Browse mode renders `BrowseHome` (flowing `Foxiv`
heading, bio, `FIND ME ON` links, latest 3 blog posts, and full-width
`SteamMosaic`), and clicking the top-left `❯ ~/foxiv` crumb opens the hidden
`#/fox` gallery. Terminal mode renders `Welcome` (with ASCII art, fox
illustration above 1200px, and clickable command shortcuts) plus `/about`,
`/craft` (with `/projects` aliased), `/uses`, `/blogs`, `/contact`, `/fox`,
`/help`, and `/clear`.

Browse mode renders bottom navigation on compact screens and pill navigation in
the header on desktop, with no prompt. Terminal mode renders a prompt without
browse navigation. `/blogs` opens an interactive panel inside the terminal; its
escape/back control returns to the prompt, not to browse mode.

## Content and blog data

Personal content has one source: `src/content/siteData/` (English modules plus
`zh.ts` for Chinese browse mode). `BrowseHome`, `About`, `Projects`, `Contact`,
`Fox`, and `Welcome` consume `getSiteData(locale)` so both browse and terminal
interfaces stay aligned without duplicating content. Exact publication dates
stay in concise English monospace format (`Nov 20, 2026`) in both locales.

`UsesGallery` and the terminal's `/uses` command share the categories and
product URLs in `src/content/siteData/uses.ts`. The Chinese browse view
maps category and item IDs to translated names in `zh.ts`. When a
product has a `fullName`, the list shows its short name and keeps the full
name in the link tooltip, accessible label, and terminal output.

`ProjectAlbum` owns the four-photo preview. `PhotoViewer` is the shared modal
used by project albums and contact galleries, with `TransitionPhoto` handling
load-aware crossfades.
`previewImageIds` in site data selects the lead photo and thumbnails; remaining
images come from the existing album groups. Fixed proportions reserve space before
images load. The viewer uses a native modal `dialog` for focus containment and
Escape, and restores the opener and scroll lock on close or unmount. Navigation
and swipe state stay inside the album rather than changing the page or mode.
`usePhotoGestures` handles horizontal trackpad and mouse drag navigation on the
preview cover and viewer, while leaving vertical scrolling and pinch zoom alone.
Photos crossfade after the incoming image loads. The viewer keeps a blurred,
translucent backdrop; reduced-motion preferences disable the fade.

Blog configuration is shared in `src/config/blog.ts`:

```mermaid
flowchart TD
  Issues[GitHub Issues] --> Generator[scripts/generate-blog-json.mjs]
  Generator --> Snapshot[public/blog/index.json]
  Generator --> Bodies[Per-article bodies]
  Generator --> Search[Search data]
  Generator --> RSS[public/rss.xml]
  Issues -->|API mode| Fetch[src/utils/github.ts]
  Snapshot -->|Static mode| Fetch
  Bodies -->|Open article| Browse
  Search -->|First search query| Terminal
  Fetch --> Store[Shared blog store]
  Store --> Browse[Browse list and reader]
  Store --> Terminal[Terminal list]
```

`VITE_BLOG_DATA_SOURCE=static` selects generated assets under `public/blog/`.
The index contains metadata and content URLs; article bodies load on demand.
Full-text search loads its own data on the first query, and `public/rss.xml`
publishes an RSS 2.0 feed. These files are generated during deployment and
excluded from Git. Issue events dispatch deployment without committing
generated content. Otherwise the browser reads the API. CI explicitly selects
static mode. The generator requires a build-time token and paginates all open
issues with the configured blog label. The browser API mode also paginates.
Closing an issue or removing its label withdraws it on the next successful
content deployment.

The Steam game wall follows a similar build-time snapshot pattern:
`scripts/generate-steam-json.mjs` queries the Steam Web API, merges curated
entries and personal ratings from `src/content/siteData/extraGames.json`, and
writes `public/steam/games.json` (excluded from Git and refreshed weekly by
`.github/workflows/update-steam.yml`). `SteamMosaic` renders the cascading
layout computed by `src/utils/steamMosaicLayout.ts` and falls back cleanly to
`public/profile-media/steam_mosaic.webp` when no generated snapshot is available.

The header's For agents link opens [the GitHub reading guide](READING_GUIDE.md).
`public/llms.txt` points directly to GitHub content and the guide. `index.html`
advertises it with `rel="describedby"` and includes a no-JavaScript guide link.
There is no additional content generator: Issues remain the original articles,
and Copy link shares the existing hash URL. Only root navigation can fall back
to the PWA app shell; text resources and unknown real paths reach the host.

`ArticleReader` uses react-markdown and remark-gfm. Preserve authored content and
keep links, images, tables, and code usable on small screens. Do not introduce
raw HTML execution merely to support an article's formatting.

## Extending behavior

- **Content:** change `src/content/siteData/` only when content edits are requested.
- **Command:** add an entry to `src/commands/index.ts` and a component under
  `src/commands/`. This static table owns names, descriptions, argument support,
  visibility, and components. `CommandRegistry` only resolves input and looks
  up these definitions. History keeps the original command input.
- **Browse page:** extend the route parser/type, shell rendering, navigation,
  and route tests together. Keep command execution independent.
- **Input behavior:** work through the native textarea and its existing hooks;
  verify IME, selection, history editing, and mobile focus in addition to unit tests.

There is no plugin runtime or secondary command context. Native textarea
editing owns text and selection; the terminal store owns command history.
The theme store is the sole source for theme initialization.
