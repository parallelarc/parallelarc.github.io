import {
  lazy,
  MouseEvent,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { BLOG_CONFIG } from "../config/blog";
import { getSiteData } from "../content/siteData";
import { useBlogData } from "../hooks/useBlogData";
import type { BrowseNavigation } from "../hooks/useBrowseNavigation";
import { enMessages, useI18n } from "../i18n";
import { useThemeStore } from "../stores/themeStore";
import {
  runModeTransition,
  supportsModeViewTransition,
  waitForHistoryCommit,
} from "../utils/modeTransition";
import { pagePaths } from "../utils/pagePaths";
import { runThemeTransition } from "../utils/themeTransition";
import PageMetadata from "./PageMetadata";
import BlogList from "./BlogList";
import BrowseHome from "./BrowseHome";
import UsesGallery from "./UsesGallery";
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
  CrumbFoxLink,
  LocaleInk,
  LocaleSwitch,
  LocaleSwitchOption,
  LocaleSwitchThumb,
  MobileNavIndicator,
  NavIndicator,
  PathCrumb,
  RouteStage,
  SectionDivider,
  TerminalStage,
} from "./styles/Mobile.styled";

const ArticleReader = lazy(() => import("./ArticleReader"));
type Props = { navigation: BrowseNavigation; compact: boolean };

function PortfolioShell({ navigation, compact }: Props) {
  const { route, navigate, follow, backToBlogs, restoreScroll, closeTerminal } =
    navigation;
  const { locale, switchCount, t, toggleLocale } = useI18n();
  const siteData = getSiteData(locale);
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
  const [origin] = useState(
    () =>
      new URL(
        document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
          ?.href ?? window.location.href
      ).origin
  );
  const waitingForPost = route.article !== undefined && !post && loading;
  useLayoutEffect(() => {
    if (!waitingForPost) {
      document.head
        .querySelectorAll("[data-initial-head]")
        .forEach(tag => tag.remove());
    }
  }, [waitingForPost]);
  const terminal = route.section === "terminal";
  const terminalHref = terminal
    ? window.history.state?.portfolioFrom || "#/"
    : "#/terminal";
  const tabs = [
    {
      path: pagePaths.home,
      label: t.nav.homeAria,
      text: t.nav.home,
      section: "home",
    },
    {
      path: pagePaths.blogs,
      label: t.nav.blogsAria,
      text: t.nav.blogs,
      section: "blogs",
    },
    {
      path: pagePaths.projects,
      label: t.nav.projectsAria,
      text: t.nav.projects,
      section: "projects",
    },
    {
      path: pagePaths.uses,
      label: t.nav.usesAria,
      text: t.nav.uses,
      section: "uses",
    },
  ];
  const headerCopy = terminal ? enMessages.header : t.header;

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
      (terminal ? enMessages.pages.terminal : post?.title) ||
      {
        home: t.pages.home,
        blogs: t.pages.blogs,
        projects: t.pages.projects,
        uses: t.pages.uses,
        about: t.pages.about,
        contact: t.pages.contact,
        fox: t.pages.fox,
        terminal: enMessages.pages.terminal,
        "not-found": t.pages.notFound,
      }[route.section];
    document.title = `${title} · Foxiv`;
  }, [route.section, post?.title, terminal, t.pages]);

  useEffect(() => {
    document.documentElement.lang = terminal ? "en" : locale;
  }, [locale, terminal]);

  const pathLabel = terminal
    ? "~/terminal"
    : route.section === "home"
    ? "~/foxiv"
    : `~/${
        route.section === "blogs"
          ? "blog"
          : route.section === "projects"
          ? "craft"
          : route.section
      }${route.article ? `/${route.article}` : ""}`;

  const activeTabIndex = tabs.findIndex(
    tab =>
      route.section === tab.section ||
      (tab.section === "home" &&
        (route.section === "about" || route.section === "contact"))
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
  }, [activeTabIndex, terminal, compact, locale]);

  const navLinks = tabs.map(tab => (
    <a
      key={tab.section}
      href={tab.path}
      aria-label={tab.label}
      aria-current={
        route.section === tab.section ||
        (tab.section === "home" &&
          (route.section === "about" || route.section === "contact"))
          ? "page"
          : undefined
      }
      onClick={event => follow(event, tab.path)}
    >
      {tab.text}
    </a>
  ));

  return (
    <BrowseShell
      $terminal={terminal}
      $compact={compact}
      $tabCount={tabs.length}
      data-testid="browse-shell"
    >
      {!waitingForPost &&
        createPortal(
          <PageMetadata
            origin={origin}
            section={
              route.section === "blogs" ||
              route.section === "projects" ||
              route.section === "uses"
                ? route.section
                : "home"
            }
            post={post}
          />,
          document.head
        )}
      <BrowseHeader
        $terminal={terminal}
        data-vt="site-header"
        lang={terminal ? "en" : undefined}
        translate={terminal ? "no" : undefined}
        className={terminal ? "notranslate" : undefined}
      >
        <div>
          <span>
            {!terminal && route.section === "home" ? (
              <CrumbFoxLink
                href="#/fox"
                data-vt="header-crumb"
                aria-label={t.home.openFoxGalleryAria}
                title={t.home.foxTriggerTitle}
                onClick={event => follow(event, "#/fox")}
              >
                ❯{" "}
                <PathCrumb key={pathLabel} $animate={!skipStageAnim}>
                  {pathLabel}
                </PathCrumb>
              </CrumbFoxLink>
            ) : (
              <span data-vt="header-crumb">
                ❯{" "}
                <PathCrumb key={pathLabel} $animate={!skipStageAnim}>
                  {pathLabel}
                </PathCrumb>
              </span>
            )}
          </span>
          {!terminal && !compact && (
            <BrowseHeaderNav
              ref={desktopNavRef}
              aria-label={t.nav.ariaLabel}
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
                {enMessages.header.forAgents}
              </BrowseAction>
            )}
            {!terminal && (
              <LocaleSwitch
                type="button"
                onClick={toggleLocale}
                aria-label={t.header.switchLocaleAria}
                title={t.header.switchLocaleAria}
                data-vt="locale-toggle"
                lang="en"
                translate="no"
                className="notranslate"
              >
                <LocaleSwitchThumb
                  aria-hidden="true"
                  $activeRight={locale === "en"}
                />
                <LocaleSwitchOption
                  aria-hidden="true"
                  $active={locale === "zh-CN"}
                >
                  中
                </LocaleSwitchOption>
                <LocaleSwitchOption
                  aria-hidden="true"
                  $active={locale === "en"}
                >
                  EN
                </LocaleSwitchOption>
              </LocaleSwitch>
            )}
            <BrowseAction
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme.name === "dark"
                  ? headerCopy.switchToLight
                  : headerCopy.switchToDark
              }
              title={
                theme.name === "dark"
                  ? headerCopy.switchToLight
                  : headerCopy.switchToDark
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
              href={`/${terminalHref}`}
              aria-label={
                terminal
                  ? enMessages.header.backToBrowse
                  : enMessages.header.openTerminal
              }
              lang="en"
              translate="no"
              className="notranslate"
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
              <BrowseHome posts={posts} follow={follow} />
            )}
            {route.section === "blogs" &&
              (route.article ? (
                loading && !post ? (
                  <BrowseState role="status">
                    {t.shell.loadingArticle}
                  </BrowseState>
                ) : post ? (
                  <Suspense
                    fallback={
                      <BrowseState role="status">
                        {t.shell.openingArticle}
                      </BrowseState>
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
                        ? t.shell.articleLoadError
                        : t.shell.articleNotFound}
                    </p>
                    {error && (
                      <BrowseAction
                        type="button"
                        onClick={() => void refresh()}
                      >
                        {t.shell.retry}
                      </BrowseAction>
                    )}
                    <BrowseAction type="button" onClick={backToBlogs}>
                      ← {t.shell.backToBlog}
                    </BrowseAction>
                  </BrowseState>
                )
              ) : (
                <BlogList follow={follow} />
              ))}
            {route.section === "projects" && (
              <section aria-label={t.pages.projects}>
                <LocaleInk
                  key={`projects-h-${locale}`}
                  $animate={switchCount > 0}
                >
                  <BrowseHeading $zh={locale === "zh-CN"}>
                    <h1>{t.pages.projects}</h1>
                    <p>{siteData.projects.intro}</p>
                  </BrowseHeading>
                </LocaleInk>
                <Projects browse />
              </section>
            )}
            {route.section === "uses" && (
              <section aria-label={t.pages.uses}>
                <LocaleInk key={`uses-h-${locale}`} $animate={switchCount > 0}>
                  <BrowseHeading $zh={locale === "zh-CN"}>
                    <h1>{t.pages.uses}</h1>
                    <p>{siteData.uses.intro}</p>
                  </BrowseHeading>
                </LocaleInk>
                <UsesGallery />
              </section>
            )}
            {route.section === "about" && (
              <section aria-label={t.pages.about}>
                <LocaleInk key={`about-h-${locale}`} $animate={switchCount > 0}>
                  <BrowseHeading $zh={locale === "zh-CN"}>
                    <h1>{t.pages.about}</h1>
                  </BrowseHeading>
                </LocaleInk>
                <About showGreeting={!compact} />
                <SectionDivider />
                <Contact />
              </section>
            )}
            {route.section === "contact" && (
              <section aria-label={t.pages.contact}>
                <LocaleInk
                  key={`contact-h-${locale}`}
                  $animate={switchCount > 0}
                >
                  <BrowseHeading $zh={locale === "zh-CN"}>
                    <h1>{t.pages.contact}</h1>
                    <p>{siteData.contact.intro}</p>
                  </BrowseHeading>
                </LocaleInk>
                <Contact showIntro={false} />
              </section>
            )}
            {route.section === "fox" && (
              <section aria-label={t.pages.fox}>
                <LocaleInk key={`fox-h-${locale}`} $animate={switchCount > 0}>
                  <BrowseHeading $zh={locale === "zh-CN"}>
                    <h1>{t.pages.fox}</h1>
                    <p>{siteData.fox.intro}</p>
                  </BrowseHeading>
                </LocaleInk>
                <Fox />
              </section>
            )}
            {route.section === "not-found" && (
              <BrowseState>
                <p>{t.shell.pageNotFound}</p>
                <BrowseAction
                  as="a"
                  href={pagePaths.blogs}
                  onClick={event => follow(event, pagePaths.blogs)}
                >
                  {t.shell.backToBlog} →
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
        <BrowseNav aria-label={t.nav.ariaLabel} data-vt="mobile-nav">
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
