/* eslint-env node */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { blogMetadata } from "../src/content/siteData/blog.mjs";

export function readBlogSnapshot(publicDir) {
  const directory = join(publicDir, "blog");
  const file = join(directory, "index.json");
  if (!existsSync(file)) return undefined;
  const { posts } = JSON.parse(readFileSync(file, "utf8"));
  return posts.map(post => {
    if (
      !Number.isSafeInteger(post.number) ||
      post.number < 1 ||
      typeof post.contentUrl !== "string" ||
      !/^posts\/[0-9]+-[a-f0-9]+\.json$/.test(post.contentUrl) ||
      !post.contentUrl.startsWith(`posts/${post.number}-`)
    ) {
      throw new Error("Invalid article path in blog snapshot");
    }
    const { content } = JSON.parse(
      readFileSync(join(directory, post.contentUrl), "utf8")
    );
    if (typeof content !== "string")
      throw new Error(`Missing body for article ${post.number}`);
    // Derive previews from the published body, even if a cached excerpt differs.
    return { ...blogMetadata({ ...post, content }), content };
  });
}
