# Agent working agreement

This portfolio provides browse and terminal interfaces. Read
[CONTRIBUTING.md](CONTRIBUTING.md) for commands and verification, and
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for code ownership and data flow.

## Product contracts

- Preserve the terminal / Claude Code visual style and the separate browse and
  terminal modes. Browse mode is the default across desktop and mobile; only
  explicit mode controls or `#/terminal` enter terminal mode, and executing
  commands must stay in the terminal.
- Mobile browsing must work through taps without typing. Browse mode has 3-tab
  navigation (`首页 / 博客 / 造物` in Chinese, `/home /blog /craft` in English)
  — bottom nav on compact screens, pill nav in header on desktop — and no
  prompt; terminal mode has a prompt and no browse navigation. Navigation labels
  display once without duplicate captions.
- Preserve shareable hash URLs (`#/`, `#/blogs`, `#/craft`, compatibility
  `#/projects`, `#/about`, and `#/contact`, hidden `#/fox`, `#/terminal`),
  browser back/forward, article deep links, and restoration of blog category,
  loaded count, and scroll position.
- Browse mode supports English / Simplified Chinese switching (auto-detected
  from browser language on first visit and persisted in localStorage) while
  keeping `>_ terminal`, `FIND ME ON`, and exact publication dates (`Nov 20,
2026`) in English. Terminal mode stays strictly English without a language
  toggle. Preserve article titles/bodies in their original language. Do not
  rewrite personal introduction, project details, or other authored content
  unless the task requests it.
- Keep native textarea editing, IME composition, selection, and multiline input.
  The block caret blinks and reverses the covered character's colors; typing or
  moving the caret makes it visible immediately. Hide the custom caret during
  selection and IME composition.
- Preserve visible keyboard focus, accessible names, and usable touch targets
  (at least 44px for primary controls). Verify layout changes in a real browser.
- Keep copying explicit: native text selection/copy and the article's Copy link
  button remain available. Selecting text alone must not write to the clipboard.

## Engineering principles

- **Keep it simple:** use the existing React components, DOM behavior, hooks,
  Zustand stores, and styled-components. Prefer CSS for simple animation.
  Introduce a dependency or abstraction only to solve a demonstrated need in the
  current task. Extend React and native DOM behavior for interface needs.
- **One source of truth:** authored site data lives in `src/content/siteData/`;
  blog configuration lives in `src/config/blog.ts`. Share these with both UI
  modes instead of copying content or configuration.
- **Keep responsibilities separate:** hash navigation owns pages and mode
  changes; the terminal store owns command execution and history.
  Share content components without coupling command execution to navigation.
- **Keep changes focused:** preserve unrelated user edits. Avoid broad format
  changes, speculative extension points, and unrelated refactors. Use precise
  TypeScript types and short comments explaining non-obvious reasons.
- **Make failures visible:** show actionable loading/error/retry states. Keep
  previously loaded content usable where possible; do not present failures as
  successful empty results.
- **Test observable behavior:** cover meaningful state transitions, error paths,
  and boundary conditions. Avoid tests that merely repeat implementation details.
  Use browser review for spacing, focus, caret rendering, and touch behavior.

## Working process

1. Inspect Git status and the relevant entry points before editing. For changes
   spanning responsibilities, briefly state the intended behavior and affected
   contracts, then proceed within the user's authorized scope.
2. Implement the smallest complete change. Document assumptions and ask only
   when a missing decision blocks progress.
3. Run the relevant checks from [CONTRIBUTING.md](CONTRIBUTING.md). For code
   changes, include `npm run build`, lint/format checks on changed files,
   and relevant tests. For documentation-only changes, check formatting, links,
   and command/path accuracy; a frontend rebuild is unnecessary.
4. Report what changed, what was verified, and what remains unresolved. Separate
   existing failures from regressions. A passing focused suite is not a passing
   full suite; consult the documented baseline rather than hiding old failures.
5. Update docs only when requested or existing instructions become incorrect;
   marginal features need no documentation changes. Keep English and Chinese
   README facts aligned when changing them.

## Git commits and authorization

- Commit, push, or deploy only when authorized for the current task; permission
  to commit does not authorize pushing.
- Follow [commitlint.config.js](commitlint.config.js); local checks are in
  [CONTRIBUTING.md](CONTRIBUTING.md#commit-messages).
- Keep commits focused and stage explicit paths or hunks. Inspect the staged
  diff and run `git diff --cached --check` before committing.
- Verify the remote commit after pushing, and the workflow result and live site
  before claiming deployment success.
- **Every Git tag operation requires explicit user confirmation in advance.**
  Name the repository, exact tag, and target commit before creating, pushing,
  moving, overwriting, or deleting a tag. Approval to release or push does not
  authorize choosing a version or manipulating tags.

## Credentials, generated files, and publishing

- Keep internal implementation plans and scratch notes local. Do not include
  `plan/` in commits or documentation indexes.
- Treat frontend environment variables as public. Keep credentials in build-time
  secrets and ignored local configuration.
- Use locally generated blog assets or mocked network responses for routine UI
  checks.
- `public/blog/` is generated from Issues. Regenerate it only when needed
  for the task; do not hand-edit authored articles through the snapshot. Keep
  `dist/`, generated blog assets, credentials, local configuration, and temporary artifacts untracked.
