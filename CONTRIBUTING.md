# Development and maintenance

Use this guide for contributing, setup, verification, and deployment. Product
constraints and agent workflow live in [AGENTS.md](AGENTS.md); entry points and
data ownership live in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Your first PR

Contributions to the shared UI engine, terminal experience, accessibility,
content scripts, tests, and documentation are welcome.

- **Opening Issues:** GitHub Issues with the `blog` label publish blog articles
  on the site. Open Bug Reports or Feature Proposals as normal Issues **without**
  the `blog` label.
- **Content boundary:** Personal biography, project descriptions, and photo
  assets live in `src/content/siteData/` and `public/profile-media/`. Keep those
  unchanged unless a task specifically asks for content edits.
- **Adding a terminal command:** Create a component under
  `src/commands/<name>/index.tsx`, register it in `src/commands/index.ts`, and
  add a focused Vitest test in `src/test/Terminal.spec.tsx` or alongside the
  command.
- **Before opening a PR:** Run `npm run test:once`, `npm run test:content`,
  `npm run lint`, and `npm run format:check`, and follow the
  [commit message format](#commit-messages).

## Setup and local preview

Use Node.js 20.x (at least 20.19) and npm. The workflows select the 20.x line.

The development server reads public articles directly. You can preview
the interface without a token.

```bash
git clone https://github.com/parallelarc/parallelarc.github.io.git
cd parallelarc.github.io
npm ci
npm run dev
```

To test the production static snapshot pipeline locally, provide a build-time
GitHub token in `GITHUB_TOKEN` or `BLOG_GITHUB_TOKEN` (and optionally
`STEAM_API_KEY` for the Steam game mosaic):

```bash
npm run blog:generate
npm run steam:generate
VITE_BLOG_DATA_SOURCE=static npm run dev
```

The generated `public/blog/`, `public/rss.xml`, and `public/steam/` artifacts
stay local and untracked. Both browse and terminal interfaces run entirely in
the browser.

To build and serve the frontend with the existing snapshot:

```bash
VITE_BLOG_DATA_SOURCE=static npm run build
npm run preview
```

Restart the development server after changing environment settings. The values in
[`.env.local.example`](.env.local.example) select static mode, which requires
a generated `public/blog/index.json`. For API mode, leave
`VITE_BLOG_DATA_SOURCE` unset or set it to `api`.

## Customize a fork

1. Replace the [personal content](src/content/siteData/), [interface text](src/i18n/),
   and [images](public/profile-media/). The [content guide](#editing-content)
   maps each page to the files it reads.
2. Set the development repository in [blog.ts](src/config/blog.ts). The
   [publishing workflow](.github/workflows/deploy.yml) reads articles from
   the repository running it. Set `SITE_URL` to your origin for both
   blog generation and the site build to keep canonical and feed links aligned.
3. Update links in the [page metadata](src/components/PageMetadata.tsx), [reading guide](docs/READING_GUIDE.md),
   [site index](public/llms.txt), and [site shell](src/components/PortfolioShell.tsx).
   The current asset paths assume the site is served from the domain root.
4. Select GitHub Actions as the Pages source. To display your own Steam
   library, set `STEAM_VANITY_URL` in the workflow and add `STEAM_API_KEY`
   and optionally `STEAM_ID` as repository secrets.

## Configuration and content

### Frontend configuration

The frontend reads local settings from the ignored `.env.local` file or the
shell. Every `VITE_*` setting is visible in the browser. Supply credentials
only to the build process.

| Variable                 | Meaning / current default                                             |
| ------------------------ | --------------------------------------------------------------------- |
| `VITE_BLOG_DATA_SOURCE`  | `static` uses generated blog assets; otherwise the GitHub API is used |
| `VITE_BLOG_STATIC_URL`   | Index URL; `/blog/index.json`                                         |
| `VITE_GITHUB_OWNER`      | Issue owner; `parallelarc`                                            |
| `VITE_GITHUB_BLOG_REPO`  | Issue repository name; `parallelarc.github.io`                        |
| `VITE_GITHUB_BLOG_LABEL` | Required blog label; `blog`                                           |

See `src/config/blog.ts` for the implementation. Public GitHub Issues are read
without a browser token; keep GitHub credentials in build-time secrets only.

### Editing content

Both interfaces read [site data](src/content/siteData/). Change personal
content only when the task calls for it.

Write project descriptions in terms of what visitors can read, see, or do.
Keep implementation names and setup requirements in maintenance instructions.

| Area               | Where to edit                                                                                                                                                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Craft and `/craft` | Keep project IDs stable in [projects.ts](src/content/siteData/projects.ts). Array order determines display numbers. Add the Chinese description under the same ID in [zh.ts](src/content/siteData/zh.ts).                                                             |
| Uses and `/uses`   | Add each item to a category in [uses.ts](src/content/siteData/uses.ts) with a product URL. Set `fullName` for a short display name with a longer accessible label. Localize by ID in `zh.ts`.                                                                         |
| Blog and `/blogs`  | Edit open GitHub Issues labeled `blog`. Use `Physical Intelligence` for the topic displayed as `PI`. Existing `pi` labels still work. Preserve the original article language.                                                                                         |
| Site descriptions  | Keep the GitHub About text and both READMEs aligned. Check [page and social metadata](src/components/PageMetadata.tsx), the [web manifest](public/site.webmanifest), and the [RSS channel description](scripts/generate-blog-json.mjs) when the site's focus changes. |
| Steam              | Maintain extra games and personal ratings in [extraGames.json](src/content/siteData/extraGames.json).                                                                                                                                                                 |

Generated files in `public/blog/`, `public/rss.xml`, and `public/steam/` are
ignored by Git. Update the source records and regenerate them as needed.

### Regenerating blog and Steam snapshots

The blog generator requires `BLOG_GITHUB_TOKEN` or `GITHUB_TOKEN` in its process
environment. It is a Node script and does not load `.env.local` itself. With a
token already configured in the shell or CI:

```bash
BLOG_GITHUB_REPO=parallelarc/parallelarc.github.io \
BLOG_GITHUB_LABEL=blog \
npm run blog:generate
```

The Pages workflow passes the current repository as `BLOG_GITHUB_REPO`
and sets `BLOG_GITHUB_LABEL=blog`. The default origin is `https://parallelarc.github.io`.
The `VITE_GITHUB_*` variables configure the browser's API mode separately.

The Steam library generator (`npm run steam:generate`) reads `STEAM_API_KEY`
plus optional `STEAM_ID` / `STEAM_VANITY_URL` and merges overrides from
`src/content/siteData/extraGames.json` into `public/steam/games.json`. When
`STEAM_API_KEY` is unset, it exits cleanly and the UI falls back to the static
mosaic image.

`VITE_BLOG_DATA_SOURCE=static npm run build` uses the existing snapshot.
The reader fetches one body when opened. The first text query in either the
blog or the terminal loads a shared search index. Category filters work with
metadata alone. Body and search filenames include content hashes for cache
refresh. Run `npm run blog:generate` to refresh the index, bodies, search
data, and RSS feed locally. Each deployment generates them once before building.

The static build requires the blog snapshot. Both development and production
use that snapshot to generate readable pages, Markdown files, and a site map.
In API development mode, the interactive reader can also open newer posts.
Regenerate the snapshot to include those posts in static output.

Keep the introductory links in `public/llms.txt` and
[the reading guide](docs/READING_GUIDE.md) current. The build appends article
links to the generated copy. The **For agents** links in the browse footer,
desktop terminal, and static pages also point to the reading guide.

## Verification

### Commit messages

CI checks new non-merge commits with `commitlint.config.js`. Use
`type(scope): summary` or `type: summary`, optionally adding `!` before `:` for
breaking changes. Types are `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`,
`refactor`, `revert`, `style`, and `test`. Summaries can be English or Chinese;
the subject line must be at most 100 characters. For example:

```text
fix(terminal): restore focus when clicking page content
ci: 校验新增提交的格式
```

Run `npm run lint:commits -- --from HEAD^ --to HEAD` locally, or pass another
`--from <base> --to <head>` range. Merge commits are excluded by Git topology; ordinary commits
with fixup, squash, or release-only subjects still need the required format.
Existing history outside the checked range is not revalidated.

PRs check every commit between their base and head. Branch pushes check the full
pushed range; newly created branches compare with the default branch, falling
back to the latest commit when no earlier base exists. Main pushes and manual
deployments run the same check as a prerequisite of deployment. Failed checks
prevent deployment. To also block PR merging, require the `Commit message format`
status check in the repository's branch protection or ruleset settings.

### Checks by change

Choose checks that cover the changed behavior. Current scripts are defined in
`package.json`. Run checks explicitly before committing; there is no commit hook.

| Change                        | Checks                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------- |
| Documentation                 | Prettier on changed Markdown, local link/path checks, command accuracy       |
| Frontend code                 | `npm run build`, ESLint and Prettier on changed files, relevant Vitest tests |
| Navigation, input, or layout  | Frontend checks plus the browser review below                                |
| Shared code or broad refactor | Full `npm run test:once` and `npm run lint`, with baseline failures reported |
| Deployment                    | Validate workflow configuration and confirm the authorized workflow run.     |

Current regression suites:

```bash
npx vitest run \
  src/test/Terminal.spec.tsx \
  src/components/PortfolioShell.spec.tsx \
  src/components/BlogList.spec.tsx \
  src/components/ArticleReader.spec.tsx \
  src/stores/localeStore.spec.ts \
  src/hooks/useBrowseNavigation.spec.ts \
  src/components/TerminalComposer.spec.tsx \
  src/components/ProjectAlbum.spec.tsx \
  src/stores/blogStore.spec.ts
```

Examples of file-scoped checks (replace paths with the files you changed):

```bash
npx eslint src/components/TerminalComposer.tsx
npx prettier --check AGENTS.md CONTRIBUTING.md
```

`npm test` starts watch mode; `npm run test:once` is the full one-shot run.
Avoid whole-repository formatting when unrelated files would be rewritten.
Routine UI tests should use mocked network responses.

Keep `@testing-library/dom` compatible with `@testing-library/react` so React
Testing Library and user-event share one DOM configuration and its `act`
wrappers. Check `npm ls @testing-library/dom` when updating test dependencies.

### Browser review

With scripts disabled, open `/`, `/blogs/`, `/craft/`, `/uses/`, and an article
from the list. Check the matching Markdown, canonical link, `/llms.txt`,
`/robots.txt`, and `/sitemap.xml`. Confirm a missing file returns 404.
Re-enable scripts and check that a legacy article bookmark and its canonical
path open the same reader and restore the list on return.

Review at a compact width such as 390px and a desktop width such as 1440px;
include 320px when changing navigation or input layout. For mobile keyboard or
IME changes, also use an actual device/input method where available and state
the scope of any simulated checks.

| Area            | Expected behavior                                                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial mode    | No hash or `#/` opens browse mode across desktop and mobile; `#/terminal` enters terminal mode and survives resizes                                         |
| Mode controls   | Only header controls switch modes (`>_ terminal` stays English with `translate="no"`); terminal commands and welcome shortcuts stay in terminal mode        |
| Localization    | Browse auto-detects EN/ZH on first visit, persists via `中 \| EN` toggle, reveals text cleanly without flickering images; terminal stays strictly English   |
| Mobile controls | Browse has four bottom tabs (`首页/博客/造物/器用` or `/home /blog /craft /uses`). Only the terminal shows a prompt and hides the tabs.                     |
| Uses            | Check `~/uses` at 320px, compare product links across languages and `/uses`, then return from the terminal to `#/uses`.                                     |
| Blog            | Open search with the button or `/`. Check the PI hint, both label spellings, full-text search, load more, and Escape.                                       |
| Reader          | Check direct article links, refresh, Copy link, and back/forward. Returning restores the query, category, loaded count, and scroll position.                |
| Editing         | Selection, paste, multiline input, history recall followed by editing, completion, and IME confirmation work                                                |
| Caret           | Blinks with the covered character reversed; immediately visible after typing/moving; no extra bar during the off phase; hidden during selection/composition |
| Layout          | No horizontal page overflow, clipped controls, hidden focus, or unusable touch targets; Steam wall aligns cleanly to full browse width                      |
| Project albums  | Four-photo preview, full-image viewer, touch/keyboard navigation, modal focus containment, and focus/scroll restoration on close                            |
| Failures        | Loading, empty, not-found, and retry states remain usable; failed refresh preserves loaded content                                                          |

### Verification baseline

Checked on 2026-12-19. Recheck before treating these results as current status.

- The full `npm run test:once` run passes: 16 files, 134 tests. Suites cover
  browse default/locale switching/terminal isolation, locale detection and
  persistence, Craft and Uses links across languages and modes, terminal commands,
  unknown input, usage, clearing history, completion, draft restoration,
  touch commands, blog search, label aliases, filtering, retry and exit,
  album previews and gestures, Fox gallery, Steam mosaic layout/modals, article
  reader, public paths and hash links, generated pages, site discovery,
  and theme/mode View Transitions.
- `npm run test:content` passes: 12 tests covering blog/RSS snapshot pagination
  and Steam library snapshot generation with mocked HTTP responses.
- `npm run lint` and `npm run format:check` pass with no errors or warnings.
- Workflow changes should validate YAML and shell syntax and exercise changed
  generated assets, manual dispatch, and
  rejected deploy requests. Use an isolated Git remote and mocked HTTP endpoint
  for local checks; confirm a live Actions run after an authorized push.

## Deployment and delivery

| Workflow / command                   | Trigger and responsibility                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `.github/workflows/deploy.yml`       | Push to `main` or manual dispatch; regenerate blog and Steam data, build, and deploy to GitHub Pages |
| `.github/workflows/update-blog.yml`  | Issue events / manual dispatch; request a deployment that regenerates blog assets                    |
| `.github/workflows/update-steam.yml` | Weekly schedule / manual dispatch; request a deployment that regenerates Steam library data          |

Blog updates dispatch the deployment workflow. The deploy job checks out the
latest source, regenerates the index, article bodies, search data, and RSS feed, and
publishes them as build artifacts. A failed generation or dispatch fails the run.

The Pages deployment step makes at most three attempts, waiting 10 seconds and
then 30 seconds after failures. Only deployment is retried; generation, building,
and artifact upload run once. This allows a temporarily empty artifact lookup to
recover without uploading duplicate artifacts. A third failed deployment fails
the workflow; a successful attempt supplies the environment's site URL.

The Pages workflow sets `VITE_BLOG_DATA_SOURCE` and `VITE_BLOG_STATIC_URL`
in its build step. It supplies the GitHub workflow token to the blog generator
and reads Steam credentials from repository secrets.

When a commit/push is requested, review the staged diff and include only the
task's files. After pushing, verify the remote commit. To report a successful
deployment, verify the workflow's commit SHA and conclusion, then smoke-test the
live site. A successful local build does not prove that the live deployment succeeded. Follow the tag confirmation rule in [AGENTS.md](AGENTS.md).
