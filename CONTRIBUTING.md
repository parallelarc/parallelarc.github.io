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

Use Node.js 20.x (at least 20.19, as required by Vite) and npm. The workflows
select the 20.x line.

For everyday UI and engine work, **no tokens are required** — dev mode reads
public GitHub Issues directly:

```bash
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

Restart Vite after changing environment configuration.

## Configuration and content

### Frontend configuration

Vite reads local frontend settings from ignored `.env.local` or the shell. All
client-exposed values must be safe to publish. Vite exposes `VITE_*` settings to the browser; this prefix is not a safe
place for a credential. Supply GitHub credentials only to the build process.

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

- Personal introduction, projects, Uses, contact, and welcome data:
  `src/content/siteData/`. Change this data only when the task calls for content
  edits. Browse and terminal interfaces both consume it.
- For `#/uses` and the `/uses` command, add items and product-specific URLs to
  `src/content/siteData/uses.ts`. Keep the same IDs in `zh.ts` when localizing
  names. Both modes share the links.
- Articles: GitHub Issues with the `blog` label. Preserve titles and bodies in
  their authored language.
- Generated assets: `public/blog/index.json` lists metadata, content-addressed
  `posts/*.json` files hold individual bodies, `search-*.json` supports full-text
  search, `public/rss.xml` provides an RSS 2.0 feed, and `public/steam/games.json`
  backs the interactive Steam mosaic. These files are ignored by Git. Edit the
  original Issues or `src/content/siteData/extraGames.json`.

### Regenerating blog and Steam snapshots

The blog generator requires `BLOG_GITHUB_TOKEN` or `GITHUB_TOKEN` in its process
environment. It is a Node script and does not load `.env.local` itself. With a
token already configured in the shell or CI:

```bash
BLOG_GITHUB_REPO=parallelarc/parallelarc.github.io \
BLOG_GITHUB_LABEL=blog \
npm run blog:generate
```

The Steam library generator (`npm run steam:generate`) reads `STEAM_API_KEY`
plus optional `STEAM_ID` / `STEAM_VANITY_URL` and merges overrides from
`src/content/siteData/extraGames.json` into `public/steam/games.json`. When
`STEAM_API_KEY` is unset, it exits cleanly and the UI falls back to the static
mosaic image.

`npm run build` compiles the frontend using the existing snapshot.
The reader fetches one body when opened; the terminal loads search data on its
first query. Body and search filenames include content hashes for cache refresh.
Run `npm run blog:generate` explicitly to refresh content. Each deployment
workflow generates once before building.

`public/llms.txt` is a short, maintained link list pointing to GitHub content and
[the reading guide](docs/READING_GUIDE.md). The header's For agents link and the
no-JavaScript fallback also point to that guide. Update these links together if
the repository or guide moves. No additional article representations are generated.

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
| Blog            | Category, full-text search, load more, onsite reading, direct article link, refresh, back/forward, and return-to-list position work                         |
| Editing         | Selection, paste, multiline input, history recall followed by editing, completion, and IME confirmation work                                                |
| Caret           | Blinks with the covered character reversed; immediately visible after typing/moving; no extra bar during the off phase; hidden during selection/composition |
| Layout          | No horizontal page overflow, clipped controls, hidden focus, or unusable touch targets; Steam wall aligns cleanly to full browse width                      |
| Project albums  | Four-photo preview, full-image viewer, touch/keyboard navigation, modal focus containment, and focus/scroll restoration on close                            |
| Failures        | Loading, empty, not-found, and retry states remain usable; failed refresh preserves loaded content                                                          |

### Verification baseline

Checked on 2026-12-19. Recheck before treating these results as current status.

- The full `npm run test:once` run passes: 15 files, 124 tests. Suites cover
  browse default/locale switching/terminal isolation, locale detection and
  persistence, Craft and Uses links across languages and modes, terminal commands,
  unknown input, usage, clearing history,
  completion, draft restoration, touch commands, blog search, label aliases,
  filtering, retry and exit,
  album previews and gestures, Fox gallery, Steam mosaic layout/modals, article
  reader, hash navigation, and theme/mode View Transitions.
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
latest source, regenerates the index, article bodies, and search data, and
publishes them as build artifacts. A failed generation or dispatch fails the run.

The Pages deployment step makes at most three attempts, waiting 10 seconds and
then 30 seconds after failures. Only deployment is retried; generation, building,
and artifact upload run once. This allows a temporarily empty artifact lookup to
recover without uploading duplicate artifacts. A third failed deployment fails
the workflow; a successful attempt supplies the environment's site URL.

The GitHub Pages workflow builds and deploys the static site. Run tests and lint
locally before delivery. Frontend settings use repository Variables with safe
`VITE_*` values. GitHub build credentials come from the workflow token.

When a commit/push is requested, review the staged diff and include only the
task's files. After pushing, verify the remote commit. To report a successful
deployment, verify the workflow's commit SHA and conclusion, then smoke-test the
live site. A successful local build does not prove that the live deployment succeeded. Follow the tag confirmation rule in [AGENTS.md](AGENTS.md).
