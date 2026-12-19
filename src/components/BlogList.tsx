import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BLOG_CONFIG } from "../config/blog";
import { useBlogData } from "../hooks/useBlogData";
import { POSTS_PER_PAGE } from "../hooks/useGitHubIssues";
import { useI18n } from "../i18n";
import { useBlogStore } from "../stores/blogStore";
import {
  blogLabelName,
  blogTags,
  calculateCategoryStats,
  filterBlogPosts,
  formatRelativeTime,
} from "../utils/github";
import { articlePath } from "../utils/pagePaths";
import BlogLabel from "./BlogLabel";
import BlogSearch from "./BlogSearch";
import {
  ArticleList,
  ArticleMeta,
  ArticleTag,
  BlogHeading,
  BrowseAction,
  BrowseState,
  CategoryBar,
  CategoryTab,
  ListFooter,
  LocaleInk,
} from "./styles/Mobile.styled";
const LIST_KEY = "foxiv-blog-list-v1";
function readListState(): { category: string; count: number; query: string } {
  try {
    const value = JSON.parse(sessionStorage.getItem(LIST_KEY) || "null");
    if (
      typeof value?.category === "string" &&
      Number.isSafeInteger(value?.count) &&
      value.count >= POSTS_PER_PAGE
    ) {
      return {
        category: blogLabelName(value.category),
        count: Math.min(value.count, 10000),
        query: typeof value?.query === "string" ? value.query : "",
      };
    }
  } catch {
    /* Start with the default filter if storage is unavailable. */
  }
  return { category: "All", count: POSTS_PER_PAGE, query: "" };
}

export default function BlogList({
  follow,
}: {
  follow: import("../hooks/useBrowseNavigation").BrowseNavigation["follow"];
}) {
  const { locale, switchCount, t } = useI18n();
  const { posts, loading, error, refresh } = useBlogData(BLOG_CONFIG);
  const { loadSearch, searchLoading, searchError } = useBlogStore();
  const categoryStats = calculateCategoryStats(posts);
  const [list, setList] = useState(readListState);
  const selected = useRef<HTMLButtonElement>(null);
  const trimmedQuery = list.query.trim();

  useLayoutEffect(() => {
    // Reveal the restored category without changing the list's vertical scroll.
    const tab = selected.current;
    const bar = tab?.parentElement;
    if (!tab || !bar) return;
    const left = tab.offsetLeft - bar.scrollLeft;
    if (left < 0 || left + tab.offsetWidth > bar.clientWidth)
      bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
  }, [list.category, categoryStats.length, locale]);

  useEffect(() => {
    if (trimmedQuery) {
      void loadSearch(BLOG_CONFIG).catch(() => undefined);
    }
  }, [trimmedQuery, loadSearch]);

  const filtered = useMemo(
    () => filterBlogPosts(posts, list.category, trimmedQuery),
    [posts, list.category, trimmedQuery]
  );

  const visible = filtered.slice(0, list.count);
  useEffect(() => {
    try {
      sessionStorage.setItem(LIST_KEY, JSON.stringify(list));
    } catch {
      /* Storage may be disabled. */
    }
  }, [list]);

  return (
    <section aria-label={t.blog.sectionAria} data-testid="browse-blog-list">
      <BlogHeading $zh={locale === "zh-CN"}>
        <LocaleInk as="h1" key={`blog-h-${locale}`} $animate={switchCount > 0}>
          {t.blog.heading}
        </LocaleInk>
        <BlogSearch
          query={list.query}
          onChange={query =>
            setList(prev => ({ ...prev, query, count: POSTS_PER_PAGE }))
          }
        />
        <LocaleInk as="p" key={`blog-p-${locale}`} $animate={switchCount > 0}>
          {t.blog.subtitle}
        </LocaleInk>
      </BlogHeading>
      <CategoryBar role="group" aria-label={t.blog.categoriesAria}>
        {categoryStats.map(category => {
          const active = list.category === category.name;
          return (
            <CategoryTab
              key={category.name}
              ref={active ? selected : undefined}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setList(prev => ({
                  ...prev,
                  category: category.name,
                  count: POSTS_PER_PAGE,
                }));
                window.scrollTo(0, 0);
              }}
            >
              {category.name === "All" ? (
                t.blog.allPosts
              ) : (
                <BlogLabel name={category.name} />
              )}
              <sup>{category.count}</sup>
            </CategoryTab>
          );
        })}
      </CategoryBar>
      {loading && posts.length === 0 ? (
        <BrowseState role="status">{t.blog.loadingPosts}</BrowseState>
      ) : error && posts.length === 0 ? (
        <BrowseState>
          <p role="alert">{t.blog.loadPostsError}</p>
          <BrowseAction type="button" onClick={() => void refresh()}>
            {t.shell.retry}
          </BrowseAction>
        </BrowseState>
      ) : (
        <>
          {trimmedQuery && searchLoading && (
            <BrowseState role="status">{t.blog.searchingFullText}</BrowseState>
          )}
          <ArticleList>
            {visible.map(item => {
              const tags = blogTags(item.labels);
              return (
                <a
                  key={item.number}
                  href={articlePath(item.number)}
                  onClick={event => follow(event, articlePath(item.number))}
                >
                  <h2>
                    <span aria-hidden="true">›</span>
                    {item.title}
                  </h2>
                  <ArticleMeta>
                    <time dateTime={item.createdAt}>
                      {formatRelativeTime(item.createdAt, locale)}
                    </time>
                    {tags.map(tag => (
                      <ArticleTag key={tag}>
                        <BlogLabel name={tag} />
                      </ArticleTag>
                    ))}
                  </ArticleMeta>
                </a>
              );
            })}
          </ArticleList>
          <ListFooter>
            {visible.length < filtered.length ? (
              <BrowseAction
                type="button"
                $pill
                onClick={() =>
                  setList(previous => ({
                    ...previous,
                    count: previous.count + POSTS_PER_PAGE,
                  }))
                }
              >
                {t.blog.loadMore}
              </BrowseAction>
            ) : (
              <p>
                {filtered.length
                  ? t.blog.allCaughtUp
                  : trimmedQuery
                  ? t.blog.noSearchResults
                  : t.blog.noCategoryPosts}
              </p>
            )}
            <p role="status">
              {t.blog.showingCount(visible.length, filtered.length)}
            </p>
          </ListFooter>
          {(error || (trimmedQuery && searchError)) && (
            <p role="alert">{error ? t.blog.refreshError : searchError}</p>
          )}
        </>
      )}
    </section>
  );
}
