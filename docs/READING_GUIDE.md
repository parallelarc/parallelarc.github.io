# Reading Foxiv.site

[Foxiv.site](https://parallelarc.github.io/) is the personal website of Foxiv, who publishes on GitHub as [parallelarc](https://github.com/parallelarc). The browse interface supports English and Simplified Chinese. The optional terminal uses English. Both preserve the original language of each article.

## Find the source

| Content                                       | Source                                                                                                                                                                                                                                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Blog](https://parallelarc.github.io/blogs/)  | [Open GitHub Issues labeled `blog`](https://github.com/parallelarc/parallelarc.github.io/issues?q=is%3Aissue%20is%3Aopen%20label%3Ablog) contain the titles, Markdown, dates, and labels. The [RSS feed](https://parallelarc.github.io/rss.xml) links to the on-site reader. |
| [Home](https://parallelarc.github.io/)        | [Bio](../src/content/siteData/about.ts) and [contact links](../src/content/siteData/contact.ts).                                                                                                                                                                             |
| [Craft](https://parallelarc.github.io/craft/) | [Projects and albums](../src/content/siteData/projects.ts) include Review Bot, Foxiv.site, Jarvis, and Vbot. Each project links to its repository or product page.                                                                                                           |
| [Uses](https://parallelarc.github.io/uses/)   | [Categories and products](../src/content/siteData/uses.ts) include the short display name, an optional full name, and the product URL.                                                                                                                                       |
| Chinese names and descriptions                | [zh.ts](../src/content/siteData/zh.ts) maps shared project, category, and product IDs to Chinese text.                                                                                                                                                                       |

## Find an article

Start with the [article list](https://parallelarc.github.io/blogs/) or [site index](https://parallelarc.github.io/llms.txt). Each page at `/blogs/<number>/` includes the full article, author, dates, and a link to the source. The matching `/blogs/<number>.md` contains the original body. Older `/#/blogs/<number>` bookmarks open the same article in the interactive reader.

The [Issues API](https://api.github.com/repos/parallelarc/parallelarc.github.io/issues?state=open&labels=blog&per_page=100) returns the source records. Follow pagination and skip any entry with a `pull_request` field. The Issue number matches the article number.

The `podcast` label identifies interview notes. **PI** stands for **Physical Intelligence**. The site groups the old `pi` label and the full name together, so check both spellings when reading GitHub data. Closing an Issue or removing `blog` withdraws it from the site after the next successful content update.

## Cite the material

- Cite the article title and its canonical page. Link the original Issue when discussing revisions or comments. Keep quotations in their original language.
- Attribute interview remarks and research claims to the speakers or sources identified in the article. Distinguish them from Foxiv’s commentary.
- Treat `created_at` and `updated_at` as GitHub record dates. Check the article for the date of an interview or event.
- Use the published bio and project descriptions for personal facts. A project link alone does not establish someone’s role.

See the [README](../README.md) for a tour of the site and [AGENTS.md](../AGENTS.md) for instructions on changing the repository.
