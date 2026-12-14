import {
  lazy,
  MouseEvent,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { BLOG_CONFIG } from "../config/blog";
import { commandRegistry } from "../core/CommandRegistry";
import { useBlogData } from "../hooks/useBlogData";
import type { BrowseNavigation } from "../hooks/useBrowseNavigation";
import { useThemeStore } from "../stores/themeStore";
import {
  runModeTransition,
  supportsModeViewTransition,
  waitForHistoryCommit,
} from "../utils/modeTransition";
import { runThemeTransition } from "../utils/themeTransition";
import BlogList from "./BlogList";
import Welcome from "../commands/welcome";
import About from "../commands/about";
import Contact from "../commands/contact";
import Fox from "../commands/fox";
import Projects from "../commands/projects";
import Terminal from "./Terminal";
import {
  BrowseAction,
  BrowseFooter,
  BrowseHeader,
  BrowseHeaderActions,
  BrowseHeaderNav,
  BrowseHeading,
  BrowseMain,
  BrowseNav,
  BrowseShell,
  BrowseState,
  HomeActions,
  MobileHome,
  MobileNavIndicator,
  NavIndicator,
  PathCrumb,
  RouteStage,
  SectionDivider,
  TerminalStage,
} from "./styles/Mobile.styled";

const ArticleReader = lazy(() => import("./ArticleReader"));
type Props = { navigation: BrowseNavigation; compact: boolean };
const tabs = [
  { path: "#/", label: "Home", command: "home", section: "home" },
  { path: "#/blogs", label: "Blog", command: "blog", section: "blogs" },
  {
    path: "#/projects",
    label: "Projects",
    command: "projects",
    section: "projects",
  },
  { path: "#/about", label: "About", command: "about", section: "about" },
];

function PortfolioShell({ navigation, compact }: Props) {
  const { route, navigate, follow, backToBlogs, restoreScroll, closeTerminal } =
    navigation;
  const { posts, loading, error, refresh } = useBlogData(BLOG_CONFIG);
  const theme = useThemeStore(state => state.theme);
  const cycleTheme = useThemeStore(state => state.cycleTheme);
  const [themeSwitchCount, setThemeSwitchCount] = useState(0);
  // Skip inner mount keyframes when a View Transition already animated the mode switch,
  // preventing CSS animations from replaying once data-mode-switch is removed.
  const routeKey = `${route.path}:${route.implicit ? "1" : "0"}`;
  const modeSwitchPendingRef = useRef(false);
  const [animRoute, setAnimRoute] = useState({ key: routeKey, skip: false });
  if (animRoute.key !== routeKey) {
    setAnimRoute({ key: routeKey, skip: modeSwitchPendingRef.current });
    modeSwitchPendingRef.current = false;
  }
  const skipStageAnim = animRoute.skip;

  const handleToggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme = theme.name === "dark" ? "light" : "dark";
    runThemeTransition(
      () => {
        setThemeSwitchCount(count => count + 1);
        cycleTheme();
      },
      nextTheme,
      event.currentTarget
    );
  };

  const handleToggleMode = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    const useVT = supportsModeViewTransition();
    if (useVT) {
      modeSwitchPendingRef.current = true;
    }
    if (terminal) {
      runModeTransition(() => {
        if (window.history.state?.portfolioFrom) {
          return waitForHistoryCommit(closeTerminal);
        }
        closeTerminal();
      }, "to-browse");
    } else {
      runModeTransition(() => {
        navigate(terminalHref);
      }, "to-terminal");
    }
  };
  const post = posts.find(item => item.number === route.article);
  const terminal =
    route.section === "terminal" || (!compact && route.implicit === true);
  const terminalHref = terminal
    ? window.history.state?.portfolioFrom || "#/"
    : "#/terminal";

  useLayoutEffect(() => {
    if (route.section !== "blogs" || !loading) restoreScroll();
  }, [route.path, route.section, loading, restoreScroll]);

  useEffect(() => {
    const original = document.title;
    return () => {
      document.title = original;
    };
  }, []);
  useEffect(() => {
    const title =
      (terminal ? "Terminal" : post?.title) ||
      {
        home: "Home",
        blogs: "Blog",
        projects: "Projects",
        about: "About",
        contact: "Contact",
        fox: "Fox Gallery",
        terminal: "Terminal",
        "not-found": "Page not found",
      }[route.section];
    document.title = `${title} · Foxiv`;
  }, [route.section, post?.title, terminal]);

  const openBrowseSection = (input: string) => {
    const resolved = commandRegistry.resolveInput(input);
    if (resolved.args.length > 0) return false;
    const paths: Record<string, string> = {
      welcome: "#/",
      about: "#/about",
      contact: "#/contact",
      fox: "#/fox",
      projects: "#/projects",
      blogs: "#/blogs",
    };
    const path = paths[resolved.commandName];
    if (!path) return false;
    navigate(path);
    return true;
  };

  const pathLabel = terminal
    ? "~/terminal"
    : route.section === "home"
    ? "~/foxiv"
    : `~/${route.section === "blogs" ? "blog" : route.section}${
        route.article ? `/${route.article}` : ""
      }`;

  const activeTabIndex = tabs.findIndex(
    tab =>
      route.section === tab.section ||
      (tab.section === "about" && route.section === "contact")
  );
  const desktopNavRef = useRef<HTMLElement>(null);
  const [navPill, setNavPill] = useState({ left: 0, width: 0, visible: false });

  useLayoutEffect(() => {
    const updatePill = () => {
      const nav = desktopNavRef.current;
      if (!nav || activeTabIndex < 0) {
        setNavPill(prev => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const activeLink = nav.querySelector<HTMLAnchorElement>(
        'a[aria-current="page"]'
      );
      if (!activeLink) {
        setNavPill(prev => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      setNavPill({
        left: activeLink.offsetLeft,
        width: activeLink.offsetWidth,
        visible: true,
      });
    };

    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [activeTabIndex, terminal, compact]);

  const navLinks = tabs.map(tab => (
    <a
      key={tab.section}
      href={tab.path}
      aria-label={tab.label}
      aria-current={
        route.section === tab.section ||
        (tab.section === "about" && route.section === "contact")
          ? "page"
          : undefined
      }
      onClick={event => follow(event, tab.path)}
    >
      /{tab.command}
    </a>
  ));

  return (
    <BrowseShell
      $terminal={terminal}
      $compact={compact}
      data-testid="browse-shell"
    >
      <BrowseHeader $terminal={terminal} data-vt="site-header">
        <div>
          <span>
            <span data-vt="header-crumb">
              ❯{" "}
              <PathCrumb key={pathLabel} $animate={!skipStageAnim}>
                {pathLabel}
              </PathCrumb>
            </span>
          </span>
          {!terminal && !compact && (
            <BrowseHeaderNav
              ref={desktopNavRef}
              aria-label="Main navigation"
              data-vt="header-nav"
            >
              <NavIndicator
                aria-hidden="true"
                $left={navPill.left}
                $width={navPill.width}
                $visible={navPill.visible}
              />
              {navLinks}
            </BrowseHeaderNav>
          )}
          <BrowseHeaderActions>
            {terminal && !compact && (
              <BrowseAction
                as="a"
                href="https://github.com/parallelarc/parallelarc.github.io/blob/main/docs/READING_GUIDE.md"
                target="_blank"
                rel="noopener noreferrer"
                data-vt="header-agents"
                $muted
              >
                For agents
              </BrowseAction>
            )}
            <BrowseAction
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme.name === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              title={
                theme.name === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              data-vt="theme-toggle"
              $muted
              $icon
            >
              {themeSwitchCount > 0 && (
                <span
                  key={themeSwitchCount}
                  data-theme-ripple
                  aria-hidden="true"
                />
              )}
              <span data-theme-icon aria-hidden="true">
                <span
                  key={theme.name}
                  data-theme-glyph={
                    themeSwitchCount > 0
                      ? theme.name === "dark"
                        ? "sun"
                        : "moon"
                      : undefined
                  }
                >
                  {theme.name === "dark" ? (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
                    </svg>
                  ) : (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7Z" />
                    </svg>
                  )}
                </span>
              </span>
            </BrowseAction>
            <BrowseAction
              as="a"
              href={terminalHref}
              aria-label={terminal ? "Back to browsing" : "Open terminal"}
              data-vt="mode-switch"
              $pill
              $modeSwitch
              onClick={handleToggleMode}
            >
              {terminal ? (
                <>
                  <span data-glyph="back" aria-hidden="true">
                    ←
                  </span>
                  browse
                </>
              ) : (
                <>
                  <span data-glyph="forward" aria-hidden="true">
                    &gt;_
                  </span>
                  terminal
                </>
              )}
            </BrowseAction>
          </BrowseHeaderActions>
        </div>
      </BrowseHeader>
      <BrowseMain $terminal={terminal}>
        {!terminal && (
          <RouteStage
            data-route-stage
            $animate={!skipStageAnim}
            key={`${route.section}-${route.article ?? ""}`}
          >
            {route.section === "home" && (
              <MobileHome>
                <Welcome onCommand={openBrowseSection} />
                <HomeActions>
                  <BrowseAction
                    as="a"
                    href="#/blogs"
                    $pill
                    onClick={event => follow(event, "#/blogs")}
                  >
                    Read the blog
                    <span data-glyph="forward" aria-hidden="true">
                      →
                    </span>
                  </BrowseAction>
                  <BrowseAction
                    as="a"
                    href="#/fox"
                    $muted
                    onClick={event => follow(event, "#/fox")}
                  >
                    /fox · secret den
                    <span data-glyph="forward" aria-hidden="true">
                      →
                    </span>
                  </BrowseAction>
                </HomeActions>
              </MobileHome>
            )}
            {route.section === "blogs" &&
              (route.article ? (
                loading && !post ? (
                  <BrowseState role="status">Loading article…</BrowseState>
                ) : post ? (
                  <Suspense
                    fallback={
                      <BrowseState role="status">Opening article…</BrowseState>
                    }
                  >
                    <ArticleReader
                      key={post.number}
                      post={post}
                      onBack={backToBlogs}
                      onReady={restoreScroll}
                      onRefresh={refresh}
                    />
                  </Suspense>
                ) : (
                  <BrowseState>
                    <p role={error ? "alert" : undefined}>
                      {error
                        ? "Unable to load this article. Please try again."
                        : "Article not found."}
                    </p>
                    {error && (
                      <BrowseAction
                        type="button"
                        onClick={() => void refresh()}
                      >
                        [retry]
                      </BrowseAction>
                    )}
                    <BrowseAction type="button" onClick={backToBlogs}>
                      ← Back to blog
                    </BrowseAction>
                  </BrowseState>
                )
              ) : (
                <BlogList follow={follow} />
              ))}
            {route.section === "projects" && (
              <section aria-label="Projects">
                <BrowseHeading>
                  <h1>Projects</h1>
                </BrowseHeading>
                <Projects />
              </section>
            )}
            {route.section === "about" && (
              <section aria-label="About">
                <BrowseHeading>
                  <h1>About</h1>
                </BrowseHeading>
                <About showGreeting={!compact} />
                <SectionDivider />
                <Contact />
              </section>
            )}
            {route.section === "contact" && (
              <section aria-label="Contact">
                <BrowseHeading>
                  <h1>Contact</h1>
                </BrowseHeading>
                <Contact />
              </section>
            )}
            {route.section === "fox" && (
              <section aria-label="Fox Gallery">
                <BrowseHeading>
                  <h1>Fox Gallery</h1>
                </BrowseHeading>
                <Fox />
              </section>
            )}
            {route.section === "not-found" && (
              <BrowseState>
                <p>Page not found.</p>
                <BrowseAction
                  as="a"
                  href="#/blogs"
                  onClick={event => follow(event, "#/blogs")}
                >
                  Back to blog →
                </BrowseAction>
              </BrowseState>
            )}
          </RouteStage>
        )}
        {terminal && (
          <TerminalStage data-terminal-stage $animate={!skipStageAnim}>
            <Terminal embedded touchMode={compact} />
          </TerminalStage>
        )}
        {!terminal && (
          <BrowseFooter>
            <span>Foxiv · parallelarc.github.io</span>
            <a
              href="https://github.com/parallelarc/parallelarc.github.io/blob/main/docs/READING_GUIDE.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              For agents ↗
            </a>
          </BrowseFooter>
        )}
      </BrowseMain>
      {!terminal && compact && (
        <BrowseNav aria-label="Main navigation" data-vt="mobile-nav">
          <div>
            <MobileNavIndicator
              aria-hidden="true"
              $index={Math.max(0, activeTabIndex)}
              $visible={activeTabIndex >= 0}
            />
            {navLinks}
          </div>
        </BrowseNav>
      )}
    </BrowseShell>
  );
}

export default PortfolioShell;
