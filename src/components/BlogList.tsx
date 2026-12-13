import { useEffect, useMemo, useState } from "react";
import { BLOG_CONFIG } from "../config/blog";
import { useBlogData } from "../hooks/useBlogData";
import { POSTS_PER_PAGE } from "../hooks/useGitHubIssues";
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
    <section aria-label="Blog posts" data-testid="browse-blog-list">
      <BrowseHeading>
        <h1>Blog</h1>
        <p>Interview notes, technical writing, and a few thoughts.</p>
      </BrowseHeading>
      <BlogSearchRow>
        <BlogSearchPrompt aria-hidden="true">/</BlogSearchPrompt>
        <BlogSearchInput
          type="search"
          value={list.query}
          aria-label="Search blog posts"
          placeholder="Search posts, tags, or topics…"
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
            aria-label="Clear search"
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
      <CategoryBar role="group" aria-label="Blog categories">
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
              {category.name === "All" ? "All posts" : category.name}
              <span>{category.count}</span>
            </CategoryPill>
          );
        })}
      </CategoryBar>
      {loading && posts.length === 0 ? (
        <BrowseState role="status">Loading posts…</BrowseState>
      ) : error && posts.length === 0 ? (
        <BrowseState>
          <p role="alert">Unable to load posts. Please try again.</p>
          <BrowseAction type="button" onClick={() => void refresh()}>
            [retry]
          </BrowseAction>
        </BrowseState>
      ) : (
        <>
          {trimmedQuery && searchLoading && (
            <BrowseState role="status">Searching full text…</BrowseState>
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
                      {formatRelativeTime(item.createdAt)}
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
                Load more ↓
              </BrowseAction>
            ) : (
              <p>
                {filtered.length
                  ? "— You’re all caught up —"
                  : trimmedQuery
                  ? "No posts match your search."
                  : "No posts in this category yet."}
              </p>
            )}
            <p role="status">
              Showing {visible.length} of {filtered.length}
            </p>
          </ListFooter>
          {(error || (trimmedQuery && searchError)) && (
            <p role="alert">
              {error
                ? "Unable to refresh posts. Showing previously loaded content."
                : searchError}
            </p>
          )}
        </>
      )}
    </section>
  );
}
