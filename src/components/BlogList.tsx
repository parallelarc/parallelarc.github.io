import { useEffect, useMemo, useState } from "react";
import { BLOG_CONFIG } from "../config/blog";
import { useBlogData } from "../hooks/useBlogData";
import { POSTS_PER_PAGE } from "../hooks/useGitHubIssues";
import { useI18n } from "../i18n";
import { useBlogStore } from "../stores/blogStore";
import { calculateCategoryStats, formatRelativeTime } from "../utils/github";
import {
  ArticleList,
  ArticleMeta,
  ArticleTag,
  BlogSearchClear,
  BlogSearchInput,
  BlogSearchPrompt,
  BlogSearchRow,
  BrowseAction,
  BrowseHeading,
  BrowseState,
  CategoryBar,
  CategoryPill,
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
        category: value.category,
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
  const trimmedQuery = list.query.trim().toLowerCase();

  useEffect(() => {
    if (trimmedQuery) {
      void loadSearch(BLOG_CONFIG).catch(() => undefined);
    }
  }, [trimmedQuery, loadSearch]);

  const filtered = useMemo(() => {
    return posts.filter(post => {
      if (list.category !== "All" && !post.labels.includes(list.category)) {
        return false;
      }
      if (!trimmedQuery) return true;
      const inTitle = post.title.toLowerCase().includes(trimmedQuery);
      const inLabels = post.labels.some(label =>
        label.toLowerCase().includes(trimmedQuery)
      );
      const inBody = (post.searchContent ?? post.content)
        .toLowerCase()
        .includes(trimmedQuery);
      return inTitle || inLabels || inBody;
    });
  }, [posts, list.category, trimmedQuery]);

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
      <LocaleInk key={`blog-h-${locale}`} $animate={switchCount > 0}>
        <BrowseHeading $zh={locale === "zh-CN"}>
          <h1>{t.blog.heading}</h1>
          <p>{t.blog.subtitle}</p>
        </BrowseHeading>
      </LocaleInk>
      <BlogSearchRow>
        <BlogSearchPrompt aria-hidden="true">/</BlogSearchPrompt>
        <BlogSearchInput
          type="search"
          value={list.query}
          aria-label={t.blog.searchAria}
          placeholder={t.blog.searchPlaceholder}
          onChange={event =>
            setList(prev => ({
              ...prev,
              query: event.target.value,
              count: POSTS_PER_PAGE,
            }))
          }
        />
        {list.query && (
          <BlogSearchClear
            type="button"
            aria-label={t.blog.clearSearchAria}
            onClick={() =>
              setList(prev => ({
                ...prev,
                query: "",
                count: POSTS_PER_PAGE,
              }))
            }
          >
            ×
          </BlogSearchClear>
        )}
      </BlogSearchRow>
      <CategoryBar role="group" aria-label={t.blog.categoriesAria}>
        {categoryStats.map(category => {
          const active = list.category === category.name;
          return (
            <CategoryPill
              key={category.name}
              type="button"
              $active={active}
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
              {category.name === "All" ? t.blog.allPosts : category.name}
              <span>{category.count}</span>
            </CategoryPill>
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
              const tags = item.labels.filter(
                label => label.toLowerCase() !== "blog"
              );
              return (
                <a
                  key={item.id}
                  href={`#/blogs/${item.number}`}
                  onClick={event => follow(event, `#/blogs/${item.number}`)}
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
                      <ArticleTag key={tag}>{tag}</ArticleTag>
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
