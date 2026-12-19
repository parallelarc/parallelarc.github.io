# Architecture and ownership

Foxiv.site has two interfaces. Visitors start in the bilingual browser view
and can switch to an English terminal. Both share the same articles, projects,
albums, and Uses list.

## Repository map

```text
src/
├── commands/        # Terminal command definitions & views (/about, /blogs, /fox, ...)
├── components/      # Shell, terminal composer, article reader, albums, Steam mosaic
│   └── styles/      # Shared styles and dark/light theme tokens
├── config/          # Shared blog and terminal configuration
├── content/siteData/# Single source of truth for authored bio, projects, Uses, contact & media (EN + ZH)
├── core/            # CommandRegistry (lookup, aliases, fuzzy suggestions)
├── hooks/           # Hash navigation, block caret, keyboard shortcuts & photo gestures
├── i18n/            # Browse-mode EN/ZH dictionaries and Terminal English override context
├── stores/          # Terminal, blog, theme, and locale state
└── utils/           # GitHub/blog fetchers, Steam cascade layout & storage helpers
scripts/             # Static pages, blog snapshots, feeds, and Steam library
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
| Page URLs and scroll restoration          | `src/hooks/useBrowseNavigation.ts`                                                                     |
| Blog article rendering                    | `src/components/ArticleReader.tsx`, `src/components/ArticleMarkdown.tsx`                               |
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

`useBrowseNavigation` handles public paths, legacy hash links, browser history,
and scroll positions. The four tabs open `/`, `/blogs/`, `/craft/`, and `/uses/`.
The article reader opens `/blogs/<number>/`. Old `#/` links for these views,
`#/projects`, `#/about`, and `#/contact` remain valid. Each view uses the same
scroll key for its original bookmark and public path. Ordinary fragments on
an article, such as footnotes, keep the reader open.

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
`BlogLabel` shows the abbreviation and exposes the full name. Public topic
labels and RSS categories keep their source spelling and omit the publishing
label `blog`.

`src/content/siteData/blog.mjs` selects the public article fields for both
data paths. Posts use the site's byline and calendar dates in Asia/Shanghai.
The generator sorts posts before discarding exact times. RSS uses midnight
GMT for each date. Development and production builds also clean older local
snapshots before the site serves them.

Both data paths paginate open Issues and exclude pull requests. After an Issue
is closed or loses its `blog` label, the next successful build removes it
from the published index, static pages, and site map. Generated artifacts stay
out of Git.

### Public pages

`scripts/publicPages.ts` uses the same blog snapshot as the reader and feed.
It adds a page for each public path from `src/utils/pagePaths.ts` to the build
before the service worker is generated. `scripts/StaticPage.tsx` renders
semantic HTML into the app root, including ordinary navigation links and every
post on the blog list. Each article uses the same `ArticleMarkdown` component
as the interactive reader. The app takes over on startup. Visitors without
scripts keep the readable page.

`PageMetadata` supplies the canonical URL, social previews and structured
data in both the initial response and subsequent browser navigation.
Each article links to a verbatim Markdown file. The generator appends these
pairs to the maintained `public/llms.txt` introduction and lists the canonical
HTML pages in `sitemap.xml`. The generated `robots.txt` advertises that site map.
RSS links open the public paths and each entry keeps its previous identifier
so subscribers can recognize existing posts.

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
The page head links to `/llms.txt` with `rel="describedby"`.
**Copy link** shares the canonical article path even from an old bookmark.
Only root navigation can fall back to the cached app shell. The host serves
article pages, discovery files, and genuine 404 responses for missing paths.

`ArticleReader` preserves the original text and formatting. Keep links, images,
tables, and code usable on small screens. Keep raw HTML execution disabled.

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
