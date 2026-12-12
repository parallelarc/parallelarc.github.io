/* eslint-env node */
/* eslint camelcase: "off" */
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  buildRssFeed,
  fetchBlogSnapshot,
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
    await writeBlogArtifacts([], dir);
    const empty = JSON.parse(
      await readFile(path.join(dir, "blog/index.json"), "utf8")
    );
    assert.deepEqual(empty.posts, []);
    const emptyRss = await readFile(path.join(dir, "rss.xml"), "utf8");
    assert.match(emptyRss, /<rss version="2\.0"/);
    assert.doesNotMatch(emptyRss, /<item>/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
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
    /<link>https:\/\/parallelarc\.github\.io\/#\/blogs\/16<\/link>/
  );
  assert.match(
    rss,
    /<guid isPermaLink="true">https:\/\/parallelarc\.github\.io\/#\/blogs\/16<\/guid>/
  );
  assert.match(rss, /<pubDate>Fri, 11 Dec 2026 09:59:38 GMT<\/pubDate>/);
  assert.match(rss, /<category>blog<\/category>/);
  assert.match(rss, /<category>agent &amp; ai<\/category>/);
  assert.match(rss, /<description>Excerpt &amp; &lt;summary&gt;<\/description>/);
  assert.match(
    rss,
    /<content:encoded><!\[CDATA\[Body with \]\]\]\]><!\[CDATA\[> sequence and <tag>\.\]\]><\/content:encoded>/
  );
});
