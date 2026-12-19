import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin, ResolvedConfig } from "vite";
import type { BlogPost } from "../src/types/github";
import { articlePath, markdownPath, pagePaths } from "../src/utils/pagePaths";
import { renderPage, type PublicPage } from "./StaticPage";

function snapshot(publicDir: string, required: boolean): BlogPost[] {
  const directory = join(publicDir, "blog");
  const file = join(directory, "index.json");
  if (!existsSync(file)) {
    if (required)
      throw new Error(
        "Run npm run blog:generate before building the static site."
      );
    return [];
  }
  const { posts } = JSON.parse(readFileSync(file, "utf8")) as {
    posts: BlogPost[];
  };
  for (const post of posts) {
    if (
      !Number.isSafeInteger(post.number) ||
      post.number < 1 ||
      !post.contentUrl ||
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
    post.content = content;
  }
  return posts;
}

export function publicResources(publicDir: string, requireSnapshot = false) {
  const origin = new URL(
    process.env.SITE_URL || "https://parallelarc.github.io"
  ).origin;
  const posts = snapshot(publicDir, requireSnapshot);
  const pages = new Map<string, PublicPage>();
  for (const section of Object.keys(pagePaths) as (keyof typeof pagePaths)[]) {
    pages.set(pagePaths[section], { section, posts });
  }
  const files = new Map<string, string>();
  const articleLinks: string[] = [];
  for (const post of posts) {
    const path = articlePath(post.number);
    const md = markdownPath(post.number);
    pages.set(path, { section: "blogs", posts, post });
    files.set(md, post.content);
    const title = post.title.replace(/\s+/g, " ").replace(/[\\[\]]/g, "\\$&");
    articleLinks.push(
      `- [${title}](${origin}${path}) · [Markdown](${origin}${md})`
    );
  }
  const guide = readFileSync(join(publicDir, "llms.txt"), "utf8")
    .replaceAll("https://parallelarc.github.io", origin)
    .trimEnd();
  files.set(
    "/llms.txt",
    guide +
      (articleLinks.length
        ? "\n\n## Articles\n\n" + articleLinks.join("\n")
        : "") +
      "\n"
  );
  files.set(
    "/robots.txt",
    `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
  );
  const urls = Array.from(pages, ([path, { post }]) => {
    const updated = post?.updatedAt
      ? `<lastmod>${new Date(post.updatedAt).toISOString()}</lastmod>`
      : "";
    return `  <url><loc>${origin}${path}</loc>${updated}</url>`;
  });
  files.set(
    "/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`
  );
  return { origin, files, pages };
}

// Render only known paths. The host remains responsible for real 404 responses.
export function publicPages(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "foxiv-public-pages",
    enforce: "post",
    configResolved(resolved) {
      config = resolved;
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          throw new Error("Expected a compiled index.html");
        }
        const { origin, pages, files } = publicResources(
          config.publicDir,
          config.env.VITE_BLOG_DATA_SOURCE === "static"
        );
        const template = index.source;
        for (const [path, page] of pages) {
          const html = renderPage(template, origin, page);
          if (path === "/") index.source = html;
          else files.set(path + "index.html", html);
        }
        for (const [path, source] of files) {
          this.emitFile({ type: "asset", fileName: path.slice(1), source });
        }
      },
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !["GET", "HEAD"].includes(req.method ?? ""))
          return next();
        const path = req.url.split("?")[0].replace(/\/index\.html$/, "/");
        if (
          !/^\/(?:blogs(?:\/[1-9]\d*)?|craft|uses)?\/?$/.test(path) &&
          !/^\/(?:blogs\/[1-9]\d*\.md|robots\.txt|sitemap\.xml|llms\.txt)$/.test(
            path
          )
        )
          return next();
        try {
          const { origin, pages, files } = publicResources(config.publicDir);
          let body = files.get(path);
          let mime = path.endsWith(".xml")
            ? "application/xml"
            : path.endsWith(".md")
            ? "text/markdown"
            : "text/plain";
          if (body === undefined) {
            const page = pages.get(path.endsWith("/") ? path : path + "/");
            if (!page) {
              // The development API can have newer posts than the local snapshot.
              if (
                config.env.VITE_BLOG_DATA_SOURCE === "static" ||
                path.endsWith(".md")
              )
                return next();
              req.url = "/index.html";
              return next();
            }
            const template = readFileSync(
              join(config.root, "index.html"),
              "utf8"
            );
            body = renderPage(
              await server.transformIndexHtml("/index.html", template),
              origin,
              page
            );
            mime = "text/html";
          }
          res.setHeader("Content-Type", mime + "; charset=utf-8");
          res.end(req.method === "HEAD" ? undefined : body);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
