import {
  lazy,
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
      <BrowseHeader $terminal={terminal}>
        <div>
          <span>
            ❯ <PathCrumb key={pathLabel}>{pathLabel}</PathCrumb>
          </span>
          {!terminal && !compact && (
            <BrowseHeaderNav ref={desktopNavRef} aria-label="Main navigation">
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
                $muted
              >
                For agents
              </BrowseAction>
            )}
            <BrowseAction
              type="button"
              onClick={cycleTheme}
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
              $muted
              $icon
            >
              <span data-theme-icon aria-hidden="true">
                {theme.name === "dark" ? "☀" : "☾"}
              </span>
            </BrowseAction>
            <BrowseAction
              as="a"
              href={terminalHref}
              aria-label={terminal ? "Back to browsing" : "Open terminal"}
              $pill
              onClick={event => {
                if (
                  terminal &&
                  event.button === 0 &&
                  !event.metaKey &&
                  !event.ctrlKey &&
                  !event.shiftKey &&
                  !event.altKey
                ) {
                  event.preventDefault();
                  closeTerminal();
                } else follow(event, terminalHref);
              }}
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
          <RouteStage key={`${route.section}-${route.article ?? ""}`}>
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
        {terminal && <Terminal embedded touchMode={compact} />}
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
        <BrowseNav aria-label="Main navigation">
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
