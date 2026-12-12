#!/usr/bin/env node
/* eslint-env node */

import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

// Parse owner/repo from environment variables
const ownerEnv =
  process.env.VITE_GITHUB_OWNER ||
  process.env.BLOG_GITHUB_OWNER ||
  "parallelarc";
const repoEnv =
  process.env.VITE_GITHUB_BLOG_REPO ||
  process.env.BLOG_GITHUB_REPO ||
  "parallelarc.github.io";

// Handle both "owner" and "owner/repo" formats
const [owner, repoName] = repoEnv.includes("/")
  ? repoEnv.split("/")
  : [ownerEnv, repoEnv];

const label =
  process.env.VITE_GITHUB_BLOG_LABEL || process.env.BLOG_GITHUB_LABEL || "blog";
const token =
  process.env.BLOG_GITHUB_TOKEN ||
  process.env.GITHUB_TOKEN ||
  process.env.VITE_GITHUB_TOKEN;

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

  const posts = [
    ...new Map(issues.map(issue => [issue.number, issue])).values(),
  ]
    .filter(issue => !issue.pull_request)
    .map(issue => {
      const body = issue.body || "";
      const excerpt =
        body
          .replace(/[#*`[\]]/g, "")
          .replace(/\n+/g, " ")
          .trim()
          .slice(0, 150) + "...";

      const labels = Array.isArray(issue.labels)
        ? issue.labels.map(item =>
            typeof item === "string" ? item : item.name
          )
        : [];

      return {
        id: issue.id,
        number: issue.number,
        title: issue.title,
        content: body,
        createdAt: issue.created_at,
        updatedAt: issue.updated_at,
        author: issue.user?.login || "unknown",
        authorAvatar: issue.user?.avatar_url || "",
        authorUrl: issue.user?.html_url || "",
        labels,
        url: issue.html_url,
        commentsCount: issue.comments,
        excerpt,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  return posts;
}

const DEFAULT_SITE_URL = (
  process.env.SITE_URL || "https://parallelarc.github.io"
).replace(/\/+$/, "");
const DEFAULT_FEED_TITLE = "Foxiv's Blog";
const DEFAULT_FEED_DESCRIPTION =
  "Foxiv's terminal-style portfolio for robotics, algorithms, and AI explorations.";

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
  const latestTimestamp = posts
    .map(post => Date.parse(post.createdAt || ""))
    .find(ts => !Number.isNaN(ts));
  const lastBuildDate = new Date(latestTimestamp ?? Date.now()).toUTCString();

  const items = posts
    .map(post => {
      const postUrl = `${normalizedSiteUrl}/#/blogs/${post.number}`;
      const pubTimestamp = Date.parse(post.createdAt || "");
      const pubDateLine = Number.isNaN(pubTimestamp)
        ? ""
        : `\n      <pubDate>${new Date(pubTimestamp).toUTCString()}</pubDate>`;
      const categories = Array.isArray(post.labels)
        ? post.labels
            .map(
              item =>
                `\n      <category>${escapeXml(
                  typeof item === "string" ? item : item.name
                )}</category>`
            )
            .join("")
        : "";
      const body = post.content || "";
      const excerpt = post.excerpt || "";
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(postUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>${pubDateLine}${categories}`,
        `      <description>${escapeXml(excerpt)}</description>`,
        `      <content:encoded><![CDATA[${escapeCdata(body)}]]></content:encoded>`,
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
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <lastBuildDate>${lastBuildDate}</lastBuildDate>${itemsBlock}
  </channel>
</rss>
`;
}

export async function writeBlogArtifacts(
  posts,
  publicDir = "public",
  feedOptions
) {
  const outputDir = path.join(publicDir, "blog");
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(path.join(outputDir, "posts"), { recursive: true });
  const hash = value =>
    createHash("sha256").update(value).digest("hex").slice(0, 16);
  const search = JSON.stringify(
    posts.map(post => ({
      number: post.number,
      text: post.content.toLowerCase(),
    }))
  );
  const searchUrl = `search-${hash(search)}.json`;
  await writeFile(path.join(outputDir, searchUrl), search, "utf8");
  const entries = [];
  for (const { content, ...metadata } of posts) {
    const body = JSON.stringify({ content });
    const contentUrl = `posts/${metadata.number}-${hash(body)}.json`;
    await writeFile(path.join(outputDir, contentUrl), body, "utf8");
    entries.push({ ...metadata, contentUrl });
  }
  await writeFile(
    path.join(outputDir, "index.json"),
    JSON.stringify({ posts: entries, searchUrl }),
    "utf8"
  );
  await writeFile(
    path.join(publicDir, "rss.xml"),
    buildRssFeed(posts, feedOptions),
    "utf8"
  );
}

async function main() {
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
