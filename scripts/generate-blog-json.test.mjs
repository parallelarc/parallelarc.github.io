/* eslint-env node */
/* eslint camelcase: "off" */
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  buildRssFeed,
  fetchBlogSnapshot,
  sanitizeBlogFiles,
  writeBlogArtifacts,
} from "./generate-blog-json.mjs";

const issue = number => ({
  id: number + 1000,
  number,
  title: `Post ${number}`,
  body: "Source Markdown.",
  created_at: "2026-04-12T06:56:49Z",
  updated_at: "2026-04-15T09:24:19Z",
  html_url: `https://github.com/test/blog/issues/${number}`,
  user: { login: "test", html_url: "https://github.com/test" },
  labels: [{ name: "blog" }],
  comments: 0,
});
const options = {
  owner: "test",
  repoName: "blog",
  label: "blog",
  token: "fake-local-test-token",
};

test("fetches beyond 100 raw issues, excludes PRs, and deduplicates page overlaps", async () => {
  const calls = [];
  const first = Array.from({ length: 100 }, (_, index) => issue(index + 1));
  first[20].pull_request = { url: "https://github.com/test/blog/pull/21" };
  const posts = await fetchBlogSnapshot({
    ...options,
    fetchImpl: async (input, init) => {
      const url = new URL(input);
      calls.push(url);
      assert.equal(url.searchParams.get("state"), "open");
      assert.equal(url.searchParams.get("labels"), "blog");
      assert.equal(url.searchParams.get("per_page"), "100");
      assert.equal(init.headers.Authorization, "Bearer fake-local-test-token");
      return new Response(
        JSON.stringify(
          url.searchParams.get("page") === "1"
            ? first
            : [issue(100), issue(101)]
        )
      );
    },
  });
  assert.deepEqual(
    calls.map(url => url.searchParams.get("page")),
    ["1", "2"]
  );
  assert.equal(posts.length, 100);
  assert.ok(posts.some(post => post.number === 101));
  assert.ok(posts.every(post => post.number !== 21));
  assert.equal(posts[0].content, "Source Markdown.");
});

test("keeps publication order while projecting issues to public dates and topics", async () => {
  const posts = await fetchBlogSnapshot({
    ...options,
    fetchImpl: async () =>
      Response.json([
        { ...issue(2), created_at: "2026-04-11T23:51:02Z" },
        { ...issue(3), labels: ["Blog", { name: "Physical Intelligence" }] },
      ]),
  });
  assert.deepEqual(
    posts.map(post => post.number),
    [3, 2]
  );
  assert.equal(posts[1].createdAt, "2026-04-12");
  assert.deepEqual(posts[0], {
    number: 3,
    title: "Post 3",
    content: "Source Markdown.",
    excerpt: "Source Markdown....",
    createdAt: "2026-04-12",
    updatedAt: "2026-04-15",
    author: "Foxiv",
    labels: ["Physical Intelligence"],
    url: "https://github.com/test/blog/issues/3",
  });
});

test("aborts on an invalid later page rather than returning a truncated snapshot", async () => {
  for (const secondPage of [
    new Response("rate limited", { status: 403 }),
    new Response(JSON.stringify({ message: "bad response" })),
  ]) {
    let calls = 0;
    await assert.rejects(
      fetchBlogSnapshot({
        ...options,
        fetchImpl: async () => {
          calls += 1;
          return calls === 1
            ? new Response(
                JSON.stringify(
                  Array.from({ length: 100 }, (_, index) => issue(index + 1))
                )
              )
            : secondPage;
        },
      })
    );
    assert.equal(calls, 2);
  }
});

test("supports an empty published set", async () => {
  assert.deepEqual(
    await fetchBlogSnapshot({
      ...options,
      fetchImpl: async () => new Response("[]"),
    }),
    []
  );
});

test("generates a body-free index and changes asset URLs when content changes", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "blog-artifacts-"));
  try {
    const posts = [
      {
        number: 13,
        title: "Title",
        content: "电力交易 AI",
        excerpt: "Summary",
      },
    ];
    await writeBlogArtifacts(posts, dir);
    const first = JSON.parse(
      await readFile(path.join(dir, "blog/index.json"), "utf8")
    );
    assert.equal(first.posts[0].content, undefined);
    const body = JSON.parse(
      await readFile(path.join(dir, "blog", first.posts[0].contentUrl), "utf8")
    );
    assert.equal(body.content, posts[0].content);
    const search = JSON.parse(
      await readFile(path.join(dir, "blog", first.searchUrl), "utf8")
    );
    assert.equal(search[0].text, "电力交易 ai");
    await writeBlogArtifacts([{ ...posts[0], content: "Revised body" }], dir);
    const next = JSON.parse(
      await readFile(path.join(dir, "blog/index.json"), "utf8")
    );
    assert.notEqual(next.posts[0].contentUrl, first.posts[0].contentUrl);
    assert.notEqual(next.searchUrl, first.searchUrl);
    for (const stale of [first.posts[0].contentUrl, first.searchUrl]) {
      await assert.rejects(readFile(path.join(dir, "blog", stale)), {
        code: "ENOENT",
      });
    }
    await writeBlogArtifacts([], dir);
    const empty = JSON.parse(
      await readFile(path.join(dir, "blog/index.json"), "utf8")
    );
    assert.deepEqual(empty.posts, []);
    const emptyRss = await readFile(path.join(dir, "rss.xml"), "utf8");
    assert.match(emptyRss, /<rss version="2\.0"/);
    assert.doesNotMatch(emptyRss, /<item>/);
    assert.doesNotMatch(emptyRss, /<lastBuildDate>/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("cleans legacy public files offline without changing article or search URLs", async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "blog-legacy-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await sanitizeBlogFiles(dir);
  const post = {
    number: 13,
    title: "Title",
    content: "Public body",
    createdAt: "2026-04-11T18:57:12Z",
    updatedAt: "2026-04-14T22:13:46Z",
    labels: ["blog", "ai"],
    url: issue(13).html_url,
  };
  const privateFields = {
    id: 1013,
    author: "private-login",
    authorAvatar: "private-avatar",
    authorUrl: "private-profile",
    commentsCount: 12,
    excerpt: "private-notes",
    unexpected: "private-field",
  };
  await writeBlogArtifacts([{ ...post, ...privateFields }], dir);
  const indexPath = path.join(dir, "blog/index.json");
  const rssPath = path.join(dir, "rss.xml");
  const index = await readFile(indexPath, "utf8");
  const rss = await readFile(rssPath, "utf8");
  const { posts, searchUrl } = JSON.parse(index);
  const { contentUrl } = posts[0];
  assert.deepEqual(posts, [
    {
      number: 13,
      title: "Title",
      createdAt: "2026-04-12",
      updatedAt: "2026-04-15",
      author: "Foxiv",
      labels: ["ai"],
      url: post.url,
      excerpt: "Public body...",
      contentUrl,
    },
  ]);
  assert.doesNotMatch(rss, /private-|18:57:12|22:13:46/);
  const bodyPath = path.join(dir, "blog", contentUrl);
  const searchPath = path.join(dir, "blog", searchUrl);
  await writeFile(
    indexPath,
    JSON.stringify({
      posts: [{ ...post, ...privateFields, contentUrl }],
      searchUrl,
      privateFields,
    })
  );
  await writeFile(
    bodyPath,
    JSON.stringify({ content: post.content, privateFields })
  );
  await writeFile(searchPath, JSON.stringify([privateFields]));
  await writeFile(rssPath, "private-login");
  await sanitizeBlogFiles(dir);
  await sanitizeBlogFiles(dir);
  assert.equal(await readFile(indexPath, "utf8"), index);
  assert.equal(await readFile(rssPath, "utf8"), rss);
  assert.deepEqual(JSON.parse(await readFile(bodyPath, "utf8")), {
    content: post.content,
  });
  assert.deepEqual(JSON.parse(await readFile(searchPath, "utf8")), [
    { number: 13, text: "public body" },
  ]);
});

test("builds a valid RSS 2.0 feed with escaped XML and CDATA content", () => {
  const rss = buildRssFeed(
    [
      {
        number: 16,
        title: `Agent & <Memory> "Test" '1'`,
        content: "Body with ]]> sequence and <tag>.",
        excerpt: "Excerpt & <summary>",
        createdAt: "2026-12-11T09:59:38Z",
        labels: ["blog", "agent & ai"],
      },
    ],
    { siteUrl: "https://parallelarc.github.io/" }
  );
  assert.match(
    rss,
    /<atom:link href="https:\/\/parallelarc\.github\.io\/rss\.xml" rel="self" type="application\/rss\+xml" \/>/
  );
  assert.match(
    rss,
    /<title>Agent &amp; &lt;Memory&gt; &quot;Test&quot; &apos;1&apos;<\/title>/
  );
  assert.match(
    rss,
    /<link>https:\/\/parallelarc\.github\.io\/blogs\/16\/<\/link>/
  );
  assert.match(
    rss,
    /<guid isPermaLink="true">https:\/\/parallelarc\.github\.io\/#\/blogs\/16<\/guid>/
  );
  assert.match(rss, /<pubDate>Fri, 11 Dec 2026 00:00:00 GMT<\/pubDate>/);
  assert.match(
    rss,
    /<lastBuildDate>Fri, 11 Dec 2026 00:00:00 GMT<\/lastBuildDate>/
  );
  assert.doesNotMatch(rss, /<category>blog<\/category>|09:59:38/);
  assert.match(rss, /<category>agent &amp; ai<\/category>/);
  assert.match(
    rss,
    /<description>Excerpt &amp; &lt;summary&gt;<\/description>/
  );
  assert.match(
    rss,
    /<content:encoded><!\[CDATA\[Body with \]\]\]\]><!\[CDATA\[> sequence and <tag>\.\]\]><\/content:encoded>/
  );
});
