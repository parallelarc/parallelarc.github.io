import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { renderPage } from "./StaticPage";
import { publicResources } from "./publicPages";

const template = readFileSync("index.html", "utf8");
const post = {
  number: 12,
  title: "一次访谈 & notes",
  excerpt: "old-private-excerpt",
  createdAt: "2026-04-11T18:57:12Z",
  updatedAt: "2026-04-15T03:04:05Z",
  author: "old-login",
  authorUrl: "https://example.org/old-login",
  authorAvatar: "https://example.org/avatar/123",
  labels: ["blog", "pi"],
  contentUrl: "posts/12-abcdef.json",
  url: "https://github.com/parallelarc/parallelarc.github.io/issues/12",
};
const content = `# ${post.title}\n\n**正文** $&\n\n</script><script>unsafe()</script>`;
let dir: string;
beforeEach(() => {
  vi.stubEnv("SITE_URL", "https://example.com/");
  dir = mkdtempSync(join(tmpdir(), "foxiv-public-"));
  mkdirSync(join(dir, "blog/posts"), { recursive: true });
  writeFileSync(join(dir, "llms.txt"), readFileSync("public/llms.txt"));
  writeFileSync(
    join(dir, "blog/index.json"),
    JSON.stringify({ posts: [post] })
  );
  writeFileSync(
    join(dir, "blog", post.contentUrl),
    JSON.stringify({ content })
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

function page(path: string) {
  const { pages, origin } = publicResources(dir, true);
  const descriptor = pages.get(path);
  if (!descriptor) throw new Error("Missing page");
  return new DOMParser().parseFromString(
    renderPage(template, origin, descriptor),
    "text/html"
  );
}

it("exposes first-party navigation, all posts, and both sets of authored names before scripts run", () => {
  const home = page("/");
  expect(home.querySelector("main")?.textContent).toContain("Foxiv");
  expect(home.querySelector('a[href="/blogs/12/"]')?.textContent).toContain(
    post.title
  );
  expect(
    page("/blogs/").querySelector('a[href="/blogs/12/"]')?.textContent
  ).toContain(post.title);
  const craft = page("/craft/");
  expect(
    craft.querySelector('a[href="https://github.com/parallelarc/review-bot"]')
      ?.textContent
  ).toContain("Review Bot");
  expect(
    craft.querySelector('script[type="application/ld+json"]')?.textContent
  ).toContain("CreativeWork");
  const uses = page("/uses/");
  expect(uses.querySelector("main")?.textContent).toContain(
    "Hatsune Miku: Land of the Eternal"
  );
  expect(uses.querySelector("main")?.textContent).toContain(
    "初音未来「永恒之地」"
  );
});

it("renders the actual article once, with safe metadata, original source, and a plain Markdown alternate", () => {
  const doc = page("/blogs/12/");
  expect(doc.documentElement.lang).toBe("zh-CN");
  expect(doc.querySelectorAll("h1")).toHaveLength(1);
  expect(doc.querySelector("h1")?.textContent).toContain(post.title);
  expect(doc.querySelector("article strong")?.textContent).toContain("正文");
  expect(doc.querySelector("article")?.textContent).toContain("$&");
  expect(doc.querySelector("article")?.textContent).toContain(
    "Physical Intelligence"
  );
  expect(doc.querySelector("article footer a")?.getAttribute("href")).toBe(
    post.url
  );
  expect(doc.querySelectorAll("script:not([src])")).toHaveLength(1);
  const schema = JSON.parse(
    doc.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}"
  );
  expect(schema["@graph"]).toContainEqual(
    expect.objectContaining({
      "@type": "BlogPosting",
      headline: post.title,
      description: "正文 $& </script><script>unsafe()</script>...",
      datePublished: "2026-04-12",
      dateModified: "2026-04-15",
      isBasedOn: post.url,
      keywords: ["Physical Intelligence"],
      url: "https://example.com/blogs/12/",
      author: { "@id": "https://example.com/#foxiv" },
    })
  );
  const person = schema["@graph"].find(
    (item: { "@type": string }) => item["@type"] === "Person"
  );
  expect(person.name).toBe("Foxiv");
  expect(person.sameAs).toContain("https://github.com/parallelarc");
  expect(person).not.toHaveProperty("alternateName");
  expect(
    doc.querySelector('meta[name="author"]')?.getAttribute("content")
  ).toBe("Foxiv");
  expect(
    doc
      .querySelector('meta[property="article:published_time"]')
      ?.getAttribute("content")
  ).toBe("2026-04-12");
  expect(
    doc
      .querySelector('meta[property="article:modified_time"]')
      ?.getAttribute("content")
  ).toBe("2026-04-15");
  expect(
    Array.from(doc.querySelectorAll("time"), node => node.dateTime)
  ).toEqual(["2026-04-12", "2026-04-15"]);
  for (const path of ["/", "/blogs/", "/blogs/12/"]) {
    expect(page(path).documentElement.outerHTML).not.toMatch(
      /old-login|avatar\/123|18:57:12|03:04:05|old-private-excerpt/
    );
  }
  expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
    "https://example.com/blogs/12/"
  );
  expect(
    doc.querySelector('link[type="text/markdown"]')?.getAttribute("href")
  ).toBe("https://example.com/blogs/12.md");
  expect(publicResources(dir).files.get("/blogs/12.md")).toBe(content);
});

it("includes only current canonical pages in discovery files and withdraws old articles", () => {
  const { files, pages } = publicResources(dir);
  const sitemap = new DOMParser().parseFromString(
    files.get("/sitemap.xml") ?? "",
    "application/xml"
  );
  expect(
    Array.from(sitemap.querySelectorAll("loc"), node => node.textContent)
  ).toEqual([...pages.keys()].map(path => "https://example.com" + path));
  expect(sitemap.querySelector("lastmod")?.textContent).toBe("2026-04-15");
  expect(files.get("/robots.txt")).toContain(
    "Sitemap: https://example.com/sitemap.xml"
  );
  expect(files.get("/llms.txt")).toContain("https://example.com/blogs/12.md");
  writeFileSync(join(dir, "blog/index.json"), '{"posts":[]}');
  const empty = publicResources(dir, true);
  expect(empty.pages.size).toBe(4);
  expect(empty.files.has("/blogs/12.md")).toBe(false);
  expect(empty.files.get("/sitemap.xml")).not.toContain("/blogs/12/");
  expect(empty.files.get("/llms.txt")).not.toContain("/blogs/12");
});

it("rejects invalid snapshots and requires data for a production static build", () => {
  writeFileSync(
    join(dir, "blog/index.json"),
    JSON.stringify({ posts: [{ ...post, contentUrl: "../unrelated.json" }] })
  );
  expect(() => publicResources(dir, true)).toThrow("Invalid article path");
  rmSync(join(dir, "blog/index.json"));
  expect(() => publicResources(dir, true)).toThrow("blog:generate");
  expect(publicResources(dir).pages.size).toBe(4);
});
