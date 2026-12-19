import { getSiteData } from "../content/siteData";
import { enMessages } from "../i18n/en";
import type { BlogPost } from "../types/github";
import { articleLanguage } from "../utils/article";
import { blogTags, PI_FULL_NAME } from "../utils/github";
import { articlePath, markdownPath, pagePaths } from "../utils/pagePaths";

type Section = keyof typeof pagePaths;
type Props = {
  section: Section;
  origin: string;
  post?: BlogPost;
  initial?: boolean;
};

const descriptions = {
  home: "Read Foxiv's notes on AI and electricity markets, browse projects and everyday tools, or try the terminal. The site supports English and Simplified Chinese.",
  blogs: enMessages.blog.subtitle,
  projects:
    "Projects by Foxiv, from Review Bot and this personal site to Jarvis and photos of Vbot.",
  uses: "Foxiv’s everyday tools, hardware, software, board games, and figures.",
};

const { about, contact, projects, uses } = getSiteData("en");
const profiles = contact.items.filter(item => item.kind !== "email");
const profile = profiles.find(item => item.kind === "github")?.url;
const handle = profile?.split("/").pop();

export function authorName(post: BlogPost) {
  return post.author === handle ? about.displayName : post.author;
}

export function pageTitle(section: Section, post?: BlogPost) {
  if (section === "home") return "Foxiv — Writing, Projects & Uses";
  return `${post?.title ?? enMessages.pages[section]} · Foxiv`;
}

function articleSummary({ title, excerpt }: BlogPost) {
  // The snapshot excerpt can start with the article's own Markdown heading.
  const text = excerpt.startsWith(title + " ")
    ? excerpt.slice(title.length)
    : excerpt;
  return text
    .replace(/\s+---+\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pageEntity(section: Section, personId: string, post?: BlogPost) {
  if (post) {
    return {
      "@type": "BlogPosting",
      headline: post.title,
      author:
        post.author === handle
          ? { "@id": personId }
          : { "@type": "Person", name: post.author, url: post.authorUrl },
      datePublished: post.createdAt,
      dateModified: post.updatedAt,
      inLanguage: articleLanguage(post.title, post.excerpt),
      isBasedOn: post.url,
      keywords: blogTags(post.labels).map(tag =>
        tag === "PI" ? PI_FULL_NAME : tag
      ),
    };
  }
  if (section === "home")
    return { "@type": "ProfilePage", mainEntity: { "@id": personId } };
  if (section === "blogs")
    return { "@type": "Blog", author: { "@id": personId } };
  const items =
    section === "projects"
      ? projects.items.map(project => ({
          "@type": "CreativeWork",
          name: project.title,
          description: project.desc,
          url: project.url,
        }))
      : uses.categories.flatMap(group =>
          group.items.map(item => ({
            "@type": "Thing",
            name: item.fullName ?? item.name,
            url: item.url,
          }))
        );
  return {
    "@type": "CollectionPage",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item,
      })),
    },
  };
}

// The same metadata is rendered into each file and on in-app navigation.
export default function PageMetadata({
  section,
  origin,
  post,
  initial,
}: Props) {
  const url = origin + (post ? articlePath(post.number) : pagePaths[section]);
  const title = pageTitle(section, post);
  const description = (post && articleSummary(post)) || descriptions[section];
  const personId = origin + "/#foxiv";
  const siteId = origin + "/#website";
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: about.displayName,
        alternateName: handle,
        url: origin + "/",
        sameAs: profiles.map(item => item.url),
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        name: "Foxiv.site",
        url: origin + "/",
        publisher: { "@id": personId },
        inLanguage: ["en", "zh-CN"],
      },
      {
        ...pageEntity(section, personId, post),
        "@id": url,
        url,
        name: title,
        description,
        isPartOf: { "@id": siteId },
      },
    ],
  };
  // Issue titles and excerpts are untrusted, including in a script data block.
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  const tag = initial ? { "data-initial-head": "" } : {};
  return (
    <>
      <link {...tag} rel="canonical" href={url} />
      {post && (
        <link
          {...tag}
          rel="alternate"
          type="text/markdown"
          href={origin + markdownPath(post.number)}
        />
      )}
      <meta {...tag} name="title" content={title} />
      <meta {...tag} name="description" content={description} />
      <meta
        {...tag}
        property="og:type"
        content={post ? "article" : "website"}
      />
      <meta {...tag} property="og:url" content={url} />
      <meta {...tag} property="og:title" content={title} />
      <meta {...tag} property="og:description" content={description} />
      <meta {...tag} property="twitter:url" content={url} />
      <meta {...tag} property="twitter:title" content={title} />
      <meta {...tag} property="twitter:description" content={description} />
      {post && (
        <>
          <meta {...tag} name="author" content={authorName(post)} />
          <meta
            {...tag}
            property="article:published_time"
            content={post.createdAt}
          />
          <meta
            {...tag}
            property="article:modified_time"
            content={post.updatedAt}
          />
        </>
      )}
      <script
        {...tag}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: json }}
      />
    </>
  );
}
