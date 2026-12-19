# Architecture and ownership

Foxiv.site is a React and TypeScript site with two interfaces. Visitors start
in the bilingual browser view and can switch to an English terminal. Both
interfaces read the same site data and GitHub Issues.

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

| Responsibility                            | Implementation                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Startup and command definitions           | `src/main.tsx`, `src/commands/index.ts`                                                                |
| Theme and global styles                   | `src/App.tsx`, `src/hooks/useTheme.ts`, `src/components/styles/themes.ts`                              |
| Screen-size detection and route owner     | `src/components/Portfolio.tsx`                                                                         |
| Shared browse/terminal shell              | `src/components/PortfolioShell.tsx`                                                                    |
| Home                                      | `src/components/BrowseHome.tsx`                                                                        |
| Blog list, search, and label hints        | `src/components/BlogList.tsx`, `src/components/BlogSearch.tsx`, `src/components/BlogLabel.tsx`         |
| Blog filtering and terminal panel         | `src/utils/github.ts`, `src/hooks/useGitHubIssues.ts`, `src/commands/blog/index.tsx`                   |
| Craft page and terminal command           | `src/commands/projects/index.tsx`, `src/components/ProjectAlbum.tsx`, `src/components/PhotoViewer.tsx` |
| Uses page and terminal command            | `src/components/UsesGallery.tsx`, `src/commands/uses/index.tsx`                                        |
| Locale store and EN/ZH dictionaries       | `src/stores/localeStore.ts`, `src/i18n/`                                                               |
| Theme & mode View Transitions             | `src/utils/themeTransition.ts`, `src/utils/modeTransition.ts`                                          |
| Hash URLs and page scroll restoration     | `src/hooks/useBrowseNavigation.ts`                                                                     |
| Blog article rendering                    | `src/components/ArticleReader.tsx`                                                                     |
| Interactive Steam game wall               | `src/components/SteamMosaic.tsx`, `src/utils/steamMosaicLayout.ts`                                     |
| Masonry fox photo gallery                 | `src/commands/fox/index.tsx`                                                                           |
| Terminal output/history                   | `src/components/Terminal.tsx`, `src/components/CommandHistoryItem.tsx`, `src/components/Output.tsx`    |
| Prompt and command menu                   | `src/components/TerminalComposer.tsx`                                                                  |
| Caret measurement, selection, composition | `src/hooks/useBlockCaret.ts`                                                                           |
| Input shortcuts and command submission    | `src/hooks/useKeyboardShortcuts.ts`, `src/hooks/useCommandSubmission.ts`                               |
| Command state                             | `src/stores/terminalStore.ts`                                                                          |
| Visual styling                            | `src/components/styles/`                                                                               |

## Modes and navigation

`Portfolio` detects a compact layout with
`(max-width: 767px), (max-width: 1023px) and (pointer: coarse)`.
Browse mode is the default across both desktop and compact viewports when the
URL has no hash or `#/`. `#/terminal` explicitly enters terminal mode.
An explicit route survives viewport changes.

Browse mode supports English / Simplified Chinese switching via
`src/stores/localeStore.ts` (auto-detected from browser language on first visit
and persisted in `localStorage`), `src/i18n/`, and `src/content/siteData/zh.ts`.
The header renders `LocaleSwitch` as `中 | EN`. `LocaleInk` animates text changes
while images and the Steam wall stay in place. The terminal uses
`<LocaleOverrideProvider locale="en">` and `lang="en" translate="no"` for its
interface. Both modes display article titles and bodies as published.

`useBrowseNavigation` owns hash parsing, browser history, and page scroll
positions. Hash routes work on static hosting without server rewrites.
The four tabs (`/home /blog /craft /uses` in English and
`首页 / 博客 / 造物 / 器用` in Chinese) link to `#/`, `#/blogs`, `#/craft`, and
`#/uses`. The compatibility deep links `#/projects`, `#/about`, and `#/contact`
remain supported.
`BlogList` saves the selected category, search query, and loaded count in
session storage. `BlogSearch` restores a saved query without taking focus.
`useBrowseNavigation` stores scroll positions separately. `ArticleReader`
requests scroll restoration after the article body mounts.

Terminal commands are resolved and executed through the command registry and
terminal store. They do not call browse navigation. Only explicit mode controls
cross between the two modes. Browse mode renders `BrowseHome` (flowing `Foxiv`
heading, bio, `FIND ME ON` links, latest 3 blog posts, and full-width
`SteamMosaic`), and clicking the top-left `❯ ~/foxiv` crumb opens the hidden
`#/fox` gallery. Terminal mode renders `Welcome` (with ASCII art, fox
illustration above 1200px, and clickable command shortcuts) plus `/about`,
`/craft` (also `/project` and `/projects`), `/uses`, `/blogs` (also `/blog`), `/contact`, `/fox`,
`/help`, and `/clear`.

Browse mode renders bottom navigation on compact screens and pill navigation in
the header on desktop, with no prompt. Terminal mode renders a prompt without
browse navigation. `/blogs` opens an interactive panel. Selecting a post
opens the on-site reader in a new tab. Escape returns to the prompt.

## Content and blog data

Personal content lives in `src/content/siteData/`. `getSiteData(locale)` selects
English modules or their Chinese counterparts in `zh.ts`. The terminal welcome
screen reads `WELCOME_CONTENT` directly. Exact publication dates use the same
English format (`Nov 20, 2026`) in both locales.

`Projects` reads the ordered items in `projects.ts`. The Craft page shows a
numbered list with link destinations and a photo strip for Vbot. The terminal
uses the same URLs and descriptions with a cover and thumbnail layout.

`UsesGallery` and the terminal's `/uses` command share the categories and
product URLs in `src/content/siteData/uses.ts`. The Chinese browse view
maps category and item IDs to translated names in `zh.ts`. When a
product has a `fullName`, the list shows its short name and keeps the full
name in the link tooltip, accessible label, and terminal output.

`ProjectAlbum` previews up to four photos. `previewImageIds` sets the initial
order. Remaining images come from the album groups, and `thumbPosition` adjusts
the crop in previews and thumbnails. Fixed proportions reserve space while
images load.

Project albums and contact galleries share `PhotoViewer`. Its native modal
`dialog` keeps focus inside the viewer and supports Escape. Closing or
unmounting the viewer restores focus and the previous scroll settings.
Browsing photos leaves the current page and mode intact.
`usePhotoGestures` handles horizontal trackpad and mouse drag navigation on the
preview cover and viewer, while leaving vertical scrolling and pinch zoom alone.
`TransitionPhoto` crossfades photos once the next image loads. The viewer keeps
a blurred, translucent backdrop. Reduced-motion preferences disable the fade.

### Blog publishing and search

The browser reads `src/config/blog.ts`. The static generator reads its own
build-time environment variables, described in the [contributing guide](../CONTRIBUTING.md#regenerating-blog-and-steam-snapshots).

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
  Search -->|First search query in either mode| Store
  Fetch --> Store[Shared blog store]
  Store --> Browse[Browse list and reader]
  Store --> Terminal[Terminal list]
```

Local development reads the public Issues API by default. The Pages workflow
sets `VITE_BLOG_DATA_SOURCE=static` and generates `public/blog/` and
`public/rss.xml` before building. The index contains metadata and content
URLs. The reader fetches individual bodies on demand. The first text query
loads a separate search index through `blogStore`, shared by both interfaces.
Selecting a category uses the labels already in the index.

`blogLabelName`, `blogTags`, and `filterBlogPosts` in `src/utils/github.ts`
handle both the original `pi` label and `Physical Intelligence`. They count a
post once per category and match the standalone acronym in full-text queries.
`BlogLabel` shows the abbreviation and exposes the full name. GitHub labels
and RSS categories keep their source spelling.

Both data paths paginate open Issues and exclude pull requests. After an Issue
is closed or loses its `blog` label, the next successful build removes it
from the published index. Generated artifacts stay out of Git.

### Steam and public resources

The Steam game wall follows a similar build-time snapshot pattern:
`scripts/generate-steam-json.mjs` queries the Steam Web API, merges curated
entries and personal ratings from `src/content/siteData/extraGames.json`, and
writes `public/steam/games.json` (excluded from Git and refreshed weekly by
`.github/workflows/update-steam.yml`). `SteamMosaic` renders the cascading
layout computed by `src/utils/steamMosaicLayout.ts` and falls back cleanly to
`public/profile-media/steam_mosaic.webp` when no generated snapshot is available.

The **For agents** links in the browse footer and desktop terminal header
open the [GitHub reading guide](READING_GUIDE.md).
`public/llms.txt` points directly to GitHub content and the guide. `index.html`
advertises it with `rel="describedby"` and includes a no-JavaScript guide link.
Issues remain the original articles. **Copy link** shares the reader's hash
URL. Only root navigation can fall back to the PWA app shell. Text resources
and unknown real paths reach the host.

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
