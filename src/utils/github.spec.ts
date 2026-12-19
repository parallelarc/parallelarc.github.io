import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchIssues,
  fetchBlogPosts,
  fetchBlogContent,
  fetchBlogSearch,
  formatDate,
  formatRelativeTime,
} from "./github";
/* eslint camelcase: "off" */

afterEach(() => vi.unstubAllGlobals());

describe("blog publication dates", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 26, 0, 5));
  });
  afterEach(() => vi.useRealTimers());

  it("keeps a publication day fixed across local time zones", () => {
    expect(formatDate("2026-02-14")).toBe("Feb 14, 2026");
    expect(formatRelativeTime("2026-11-26")).toBe("today");
    expect(formatRelativeTime("2026-11-25", "zh-CN")).toBe("1 天前");
  });

  it.each([
    [26, "today"],
    [25, "1 day ago"],
    [20, "6 days ago"],
    [19, "Nov 19, 2026"],
    [1, "Nov 1, 2026"],
    [27, "Nov 27, 2026"],
  ])("formats November %s as %s", (day, expected) => {
    expect(formatRelativeTime(new Date(2026, 10, day).toISOString())).toBe(
      expected
    );
  });

  it("counts calendar days across midnight rather than elapsed hours", () => {
    expect(
      formatRelativeTime(new Date(2026, 10, 25, 23, 55).toISOString())
    ).toBe("1 day ago");
    expect(
      formatRelativeTime(new Date(2026, 10, 19, 23, 55).toISOString())
    ).toBe("Nov 19, 2026");
  });

  it.each([
    [26, "今天"],
    [25, "1 天前"],
    [20, "6 天前"],
    [19, "Nov 19, 2026"],
    [1, "Nov 1, 2026"],
  ])("formats November %s in zh-CN as %s", (day, expected) => {
    expect(
      formatRelativeTime(new Date(2026, 10, day).toISOString(), "zh-CN")
    ).toBe(expected);
  });
});

it("loads all raw issue pages and filters PRs after pagination", async () => {
  const issues = Array.from({ length: 100 }, (_, index) => ({
    number: index + 1,
  }));
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(JSON.stringify(issues)))
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify([{ number: 101 }, { number: 102, pull_request: {} }])
      )
    );
  vi.stubGlobal("fetch", fetch);
  const posts = await fetchIssues({
    owner: "test",
    repo: "blog",
    labels: ["blog"],
  });
  expect(posts).toHaveLength(101);
  expect(posts.at(-1)?.number).toBe(101);
  expect(fetch.mock.calls[1][0]).toContain("page=2");
});

it("rejects a failed later page rather than returning an incomplete archive", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(
            Array.from({ length: 100 }, (_, index) => ({ number: index + 1 }))
          )
        )
      )
      .mockResolvedValueOnce(new Response("rate limited", { status: 403 }))
  );
  await expect(fetchIssues({ owner: "test", repo: "blog" })).rejects.toThrow(
    "rate limit"
  );
  vi.restoreAllMocks();
});

it("returns only public fields from either the API or an older static snapshot", async () => {
  const common = {
    number: 12,
    title: "Post",
    id: 12345,
    labels: ["blog", "pi"],
  };
  const created = "2026-04-11T22:31:56Z";
  const updated = "2026-04-15T03:04:05Z";
  const url = "https://github.com/test/blog/issues/12";
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        Response.json([
          {
            ...common,
            created_at: created,
            updated_at: updated,
            html_url: url,
            body: "Text",
            user: { login: "test", avatar_url: "private" },
            comments: 7,
          },
        ])
      )
      .mockResolvedValueOnce(
        Response.json({
          posts: [
            {
              ...common,
              createdAt: created,
              updatedAt: updated,
              url,
              content: "Text",
              author: "test",
              authorAvatar: "private",
              commentsCount: 7,
            },
          ],
        })
      )
  );
  for (const dataSource of ["api", "static"] as const) {
    const posts = await fetchBlogPosts({
      owner: "test",
      repo: "blog",
      dataSource,
    });
    expect(posts).toEqual([
      {
        number: 12,
        title: "Post",
        content: "Text",
        excerpt: "Text...",
        url,
        createdAt: "2026-04-12",
        updatedAt: "2026-04-15",
        author: "Foxiv",
        labels: ["pi"],
      },
    ]);
  }
});

it("loads metadata separately and fetches a versioned body once", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          posts: [
            {
              number: 13,
              title: "Title",
              createdAt: "2026-11-20",
              contentUrl: "posts/13-version.json",
            },
          ],
          searchUrl: "search-version.json",
        })
      )
    )
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ content: "Full article" }))
    );
  vi.stubGlobal("fetch", fetch);
  const posts = await fetchBlogPosts({
    owner: "test",
    repo: "blog",
    dataSource: "static",
    staticUrl: "/test-blog/index.json",
  });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(posts[0].content).toBe("");
  expect(posts[0].searchUrl).toContain("/test-blog/search-version.json");
  const results = await Promise.all([
    fetchBlogContent(posts[0]),
    fetchBlogContent(posts[0]),
  ]);
  expect(results).toEqual(["Full article", "Full article"]);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[1][0]).toContain("/test-blog/posts/13-version.json");
});

it("retries failed body and search requests and preserves Chinese search text", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response("missing", { status: 404 }))
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ content: "恢复正文" }))
    )
    .mockResolvedValueOnce(new Response("offline", { status: 503 }))
    .mockResolvedValueOnce(
      new Response(JSON.stringify([{ number: 13, text: "电力交易与ai" }]))
    );
  vi.stubGlobal("fetch", fetch);
  const post = {
    contentUrl: "/retry-body",
    content: "",
  } as import("../types/github").BlogPost;
  await expect(fetchBlogContent(post)).rejects.toThrow();
  await expect(fetchBlogContent(post)).resolves.toBe("恢复正文");
  await expect(fetchBlogSearch("/retry-search")).rejects.toThrow();
  const index = await fetchBlogSearch("/retry-search");
  expect(index.get(13)).toContain("电力交易");
});
