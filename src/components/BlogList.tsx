import { useEffect, useState } from "react";
import { BLOG_CONFIG } from "../config/blog";
import { useBlogData } from "../hooks/useBlogData";
import { POSTS_PER_PAGE } from "../hooks/useGitHubIssues";
import { calculateCategoryStats, formatRelativeTime } from "../utils/github";
import {
  ArticleList,
  ArticleMeta,
  ArticleTag,
  BrowseAction,
  BrowseHeading,
  BrowseState,
  CategoryBar,
  CategoryPill,
  ListFooter,
} from "./styles/Mobile.styled";
const LIST_KEY = "foxiv-blog-list-v1";
function readListState(): { category: string; count: number } {
  try {
    const value = JSON.parse(sessionStorage.getItem(LIST_KEY) || "null");
    if (
      typeof value?.category === "string" &&
      Number.isSafeInteger(value?.count) &&
      value.count >= POSTS_PER_PAGE
    ) {
      return { category: value.category, count: Math.min(value.count, 10000) };
    }
  } catch {
    /* Start with the default filter if storage is unavailable. */
  }
  return { category: "All", count: POSTS_PER_PAGE };
}

export default function BlogList({
  follow,
}: {
  follow: import("../hooks/useBrowseNavigation").BrowseNavigation["follow"];
}) {
  const { posts, loading, error, refresh } = useBlogData(BLOG_CONFIG);
  const categoryStats = calculateCategoryStats(posts);
  const [list, setList] = useState(readListState);
  const filtered =
    list.category === "All"
      ? posts
      : posts.filter(post => post.labels.includes(list.category));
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
                setList({
                  category: category.name,
                  count: POSTS_PER_PAGE,
                });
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
                onClick={() =>
                  setList(previous => ({
                    ...previous,
                    count: previous.count + POSTS_PER_PAGE,
                  }))
                }
              >
                [ Load more ↓ ]
              </BrowseAction>
            ) : (
              <p>
                {filtered.length
                  ? "— You’re all caught up —"
                  : "No posts in this category yet."}
              </p>
            )}
            <p role="status">
              Showing {visible.length} of {filtered.length}
            </p>
          </ListFooter>
          {error && (
            <p role="alert">
              Unable to refresh posts. Showing previously loaded content.
            </p>
          )}
        </>
      )}
    </section>
  );
}
