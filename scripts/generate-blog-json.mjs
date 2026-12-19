#!/usr/bin/env node
/* eslint-env node */

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import {
  blogMetadata,
  postFromIssue,
  publicationDay,
  publicLabels,
} from "../src/content/siteData/blog.mjs";
import { readBlogSnapshot } from "./blog-snapshot.mjs";

// Parse owner/repo from environment variables
const ownerEnv = process.env.BLOG_GITHUB_OWNER || "parallelarc";
const repoEnv = process.env.BLOG_GITHUB_REPO || "parallelarc.github.io";

// Handle both "owner" and "owner/repo" formats
const [owner, repoName] = repoEnv.includes("/")
  ? repoEnv.split("/")
  : [ownerEnv, repoEnv];

const label = process.env.BLOG_GITHUB_LABEL || "blog";
const token = process.env.BLOG_GITHUB_TOKEN || process.env.GITHUB_TOKEN;

export async function fetchBlogSnapshot({
  owner,
  repoName,
  label,
  token,
  fetchImpl = fetch,
}) {
  const url = new URL(
    `https://api.github.com/repos/${owner}/${repoName}/issues`
  );
  url.searchParams.set("state", "open");
  url.searchParams.set("per_page", "100");
  url.searchParams.set("sort", "created");
  url.searchParams.set("direction", "desc");
  if (label) {
    url.searchParams.set("labels", label);
  }

  const issues = [];
  for (let page = 1; ; page += 1) {
    url.searchParams.set("page", String(page));
    const response = await fetchImpl(url.href, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "terminal-portfolio",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        `GitHub API error: ${response.status} ${response.statusText}`
      );
    }

    const batch = await response.json();
    if (!Array.isArray(batch)) {
      throw new Error(
        "Unexpected GitHub API response. Expected an array of issues."
      );
    }
    issues.push(...batch);
    if (batch.length < 100) break;
  }

  // Sort before dropping the time of day, including for same-day posts.
  return [...new Map(issues.map(issue => [issue.number, issue])).values()]
    .filter(issue => !issue.pull_request)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .map(postFromIssue);
}

const DEFAULT_SITE_URL = (
  process.env.SITE_URL || "https://parallelarc.github.io"
).replace(/\/+$/, "");
const DEFAULT_FEED_TITLE = "Foxiv's Blog";
const DEFAULT_FEED_DESCRIPTION =
  "Interview notes and articles by Foxiv on AI, software, and electricity markets.";

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeCdata(value) {
  return String(value ?? "").replace(/]]>/g, "]]]]><![CDATA[>");
}

// RSS dates include a clock. Use a fixed midnight for the published day.
function rssDate(value) {
  const day = publicationDay(value);
  return day ? new Date(day).toUTCString() : "";
}

export function buildRssFeed(
  posts,
  {
    siteUrl = DEFAULT_SITE_URL,
    title = DEFAULT_FEED_TITLE,
    description = DEFAULT_FEED_DESCRIPTION,
  } = {}
) {
  const normalizedSiteUrl = siteUrl.replace(/\/+$/, "");
  const feedUrl = `${normalizedSiteUrl}/rss.xml`;
  const latest = posts.map(post => rssDate(post.createdAt)).find(Boolean);
  const lastBuildDate = latest
    ? `\n    <lastBuildDate>${latest}</lastBuildDate>`
    : "";

  const items = posts
    .map(post => {
      const postUrl = `${normalizedSiteUrl}/blogs/${post.number}/`;
      // Keep existing subscriber identities across the URL migration.
      const guid = `${normalizedSiteUrl}/#/blogs/${post.number}`;
      const date = rssDate(post.createdAt);
      const pubDateLine = date ? `\n      <pubDate>${date}</pubDate>` : "";
      const categories = publicLabels(post.labels)
        .map(label => `\n      <category>${escapeXml(label)}</category>`)
        .join("");
      const body = post.content || "";
      const excerpt = post.excerpt || "";
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(postUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(
          guid
        )}</guid>${pubDateLine}${categories}`,
        `      <description>${escapeXml(excerpt)}</description>`,
        `      <content:encoded><![CDATA[${escapeCdata(
          body
        )}]]></content:encoded>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const itemsBlock = items ? `\n${items}` : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(normalizedSiteUrl)}/</link>
    <description>${escapeXml(description)}</description>
    <atom:link href="${escapeXml(
      feedUrl
    )}" rel="self" type="application/rss+xml" />${lastBuildDate}${itemsBlock}
  </channel>
</rss>
`;
}

async function writeIfChanged(file, data) {
  try {
    if ((await readFile(file, "utf8")) === data) return;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await writeFile(file, data, "utf8");
}

export async function writeBlogArtifacts(
  posts,
  publicDir = "public",
  feedOptions
) {
  const outputDir = path.join(publicDir, "blog");
  const articles = posts.map(post => {
    const metadata = blogMetadata(post);
    if (
      !Number.isSafeInteger(metadata.number) ||
      metadata.number < 1 ||
      typeof post.content !== "string"
    )
      throw new Error("Invalid article in blog snapshot");
    return { ...metadata, content: post.content };
  });
  await mkdir(path.join(outputDir, "posts"), { recursive: true });
  const hash = value =>
    createHash("sha256").update(value).digest("hex").slice(0, 16);
  const search = JSON.stringify(
    articles.map(post => ({
      number: post.number,
      text: post.content.toLowerCase(),
    }))
  );
  const searchUrl = `search-${hash(search)}.json`;
  await writeIfChanged(path.join(outputDir, searchUrl), search);
  const entries = [];
  for (const { content, ...metadata } of articles) {
    const body = JSON.stringify({ content });
    const contentUrl = `posts/${metadata.number}-${hash(body)}.json`;
    await writeIfChanged(path.join(outputDir, contentUrl), body);
    entries.push({ ...metadata, contentUrl });
  }
  await writeIfChanged(
    path.join(outputDir, "index.json"),
    JSON.stringify({ posts: entries, searchUrl })
  );
  await writeIfChanged(
    path.join(publicDir, "rss.xml"),
    buildRssFeed(articles, feedOptions)
  );

  // Withdraw outdated search and article files after their replacements exist.
  const current = new Set([
    "index.json",
    searchUrl,
    ...entries.map(post => post.contentUrl),
  ]);
  for (const prefix of ["", "posts/"]) {
    for (const name of await readdir(path.join(outputDir, prefix))) {
      if (name.endsWith(".json") && !current.has(prefix + name))
        await rm(path.join(outputDir, prefix, name));
    }
  }
}

// Vite copies public/ verbatim. Also project cached snapshots from older builds.
export async function sanitizeBlogFiles(publicDir = "public") {
  const posts = readBlogSnapshot(publicDir);
  if (posts) await writeBlogArtifacts(posts, publicDir);
}

async function main() {
  if (process.argv.includes("--sanitize")) return sanitizeBlogFiles();
  if (!token) {
    throw new Error(
      "Missing GitHub token. Set BLOG_GITHUB_TOKEN or GITHUB_TOKEN for the build step."
    );
  }
  const posts = await fetchBlogSnapshot({ owner, repoName, label, token });
  await writeBlogArtifacts(posts);
  console.log(`Wrote ${posts.length} posts to public/blog/`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
