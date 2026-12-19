import { renderToStaticMarkup } from "react-dom/server";
import ArticleMarkdown from "../src/components/ArticleMarkdown";
import PageMetadata, {
  authorName,
  pageTitle,
} from "../src/components/PageMetadata";
import { getSiteData } from "../src/content/siteData";
import { enMessages } from "../src/i18n/en";
import type { BlogPost } from "../src/types/github";
import {
  articleLanguage,
  stripDuplicateLeadingTitle,
} from "../src/utils/article";
import { blogTags, PI_FULL_NAME } from "../src/utils/github";
import { articlePath, markdownPath, pagePaths } from "../src/utils/pagePaths";

type Section = keyof typeof pagePaths;
export type PublicPage = {
  section: Section;
  post?: BlogPost;
  posts: BlogPost[];
};

function PostLinks({ posts }: { posts: BlogPost[] }) {
  return (
    <ol>
      {posts.map(post => (
        <li key={post.number}>
          <a href={articlePath(post.number)}>{post.title}</a>{" "}
          <time dateTime={post.createdAt}>{post.createdAt.slice(0, 10)}</time>
        </li>
      ))}
    </ol>
  );
}

function Article({ post }: { post: BlogPost }) {
  const body = stripDuplicateLeadingTitle(post.content, post.title);
  const language = articleLanguage(post.title, body);
  return (
    <article lang={language}>
      <h1>{post.title}</h1>
      <p>
        {authorName(post)} ·{" "}
        <time dateTime={post.createdAt}>{post.createdAt.slice(0, 10)}</time>
        {post.updatedAt !== post.createdAt && (
          <>
            {" "}
            · {language === "en" ? "Updated" : "更新于"}{" "}
            <time dateTime={post.updatedAt}>{post.updatedAt.slice(0, 10)}</time>
          </>
        )}
        {blogTags(post.labels).map(tag => (
          <span key={tag}> · {tag === "PI" ? PI_FULL_NAME : tag}</span>
        ))}
      </p>
      <ArticleMarkdown>{body}</ArticleMarkdown>
      <footer>
        <a href={post.url}>{language === "en" ? "Original post" : "原文"}</a> ·{" "}
        <a href={markdownPath(post.number)}>Markdown</a>
      </footer>
    </article>
  );
}

function Profile({
  section,
  locale,
}: {
  section: Section;
  locale: "en" | "zh-CN";
}) {
  const { about, welcome, projects, uses } = getSiteData(locale);
  if (section === "projects")
    return (
      <>
        <p>{projects.intro}</p>
        {projects.items.map(item => (
          <section key={item.id}>
            <h2>
              <a href={item.url}>{item.title}</a>
            </h2>
            <p>{item.desc}</p>
            {item.albumGroups?.map(group => (
              <p key={group.id}>
                {group.title} ·{" "}
                {group.imageIds.map(id => {
                  const image = projects.images.find(img => img.id === id);
                  return (
                    image && (
                      <a key={id} href={image.src}>
                        {image.alt}{" "}
                      </a>
                    )
                  );
                })}
              </p>
            ))}
          </section>
        ))}
      </>
    );
  if (section === "uses")
    return (
      <>
        <p>{uses.intro}</p>
        {uses.categories.map(category => (
          <section key={category.id}>
            <h2>{category.title}</h2>
            <ul>
              {category.items.map(item => (
                <li key={item.id}>
                  <a href={item.url}>{item.fullName ?? item.name}</a>{" "}
                  {item.meta}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </>
    );
  return (
    <>
      <p>{welcome.headline}</p>
      {about.paragraphs.map(line => (
        <p key={line}>{line}</p>
      ))}
      <p>{welcome.philosophy}</p>
    </>
  );
}

function StaticPage({ section, post, posts }: PublicPage) {
  const { about, contact } = getSiteData("en");
  return (
    <div id="static-page">
      <nav>
        {Object.entries(pagePaths).map(([key, href]) => (
          <a key={key} href={href}>
            {enMessages.pages[key as Section]}
          </a>
        ))}
      </nav>
      <main>
        {post ? (
          <Article post={post} />
        ) : (
          <>
            <h1>
              {section === "home"
                ? about.displayName
                : enMessages.pages[section]}
            </h1>
            {section === "blogs" ? (
              <>
                <p>{enMessages.blog.subtitle}</p>
                <PostLinks posts={posts} />
              </>
            ) : (
              <>
                <Profile section={section} locale="en" />
                <details lang="zh-CN">
                  <summary>简体中文</summary>
                  <Profile section={section} locale="zh-CN" />
                </details>
              </>
            )}
            {section === "home" && (
              <>
                <p>
                  {contact.items.map(item => (
                    <a key={item.kind} href={item.url}>
                      {item.title}{" "}
                    </a>
                  ))}
                </p>
                <h2>{enMessages.home.recentWriting}</h2>
                <PostLinks posts={posts.slice(0, 3)} />
              </>
            )}
          </>
        )}
      </main>
      <footer>
        <a href="/rss.xml">RSS</a> · <a href="/llms.txt">Site index</a> ·{" "}
        <a href="https://github.com/parallelarc/parallelarc.github.io/blob/main/docs/READING_GUIDE.md">
          For agents
        </a>
      </footer>
    </div>
  );
}

// The interactive app replaces this content on mount. Give it a moment to
// start without flashing a different locale or the home page on a hash link.
const style = `<style>
#static-page{color-scheme:light dark;background:Canvas;color:CanvasText;max-width:46rem;margin:auto;padding:2rem 1rem;font:1rem/1.75 system-ui,sans-serif;overflow-wrap:anywhere}
#static-page nav{display:flex;gap:1.5rem}
#static-page a{color:light-dark(#066e72,#77dbc8);text-underline-offset:.2em}
#static-page :is(pre,table){display:block;overflow:auto}
#static-page img{max-width:100%;height:auto}
#static-page footer{margin-top:2rem}
@media (scripting:enabled){#static-page{animation:static-start 0s .8s backwards}}
@keyframes static-start{from{visibility:hidden;max-height:0;overflow:hidden}}
</style>`;

export function renderPage(template: string, origin: string, page: PublicPage) {
  const { section, post } = page;
  const head = renderToStaticMarkup(
    <>
      <title>{pageTitle(section, post)}</title>
      <PageMetadata origin={origin} section={section} post={post} initial />
    </>
  );
  const body = renderToStaticMarkup(<StaticPage {...page} />);
  if (
    !template.includes("<!-- page-head -->") ||
    !template.includes('<div id="root"></div>')
  )
    throw new Error("Missing static page slots in index.html");
  const lang = post ? articleLanguage(post.title, post.content) : "en";
  return template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace("<!-- page-head -->", () => head + style)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}
