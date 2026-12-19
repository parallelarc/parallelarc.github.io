// Shared by the snapshot generator, static pages and interactive reader.
export const BLOG_AUTHOR = "Foxiv";

const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function publicationDay(value) {
  if (typeof value !== "string") return "";
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "";
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : calendar.format(time);
}

export function publicLabels(labels) {
  if (!Array.isArray(labels)) return [];
  return labels
    .map(label => (typeof label === "string" ? label : label?.name))
    .filter(label => typeof label === "string")
    .map(label => label.trim())
    .filter(label => label && label.toLowerCase() !== "blog");
}

// Select public fields explicitly, including when reading an older snapshot.
export function blogMetadata(post) {
  const createdAt = publicationDay(post.createdAt);
  const excerpt =
    typeof post.content === "string"
      ? post.content
          .replace(/[#*`[\]]/g, "")
          .replace(/\n+/g, " ")
          .trim()
          .slice(0, 150) + "..."
      : typeof post.excerpt === "string"
      ? post.excerpt
      : "";
  return {
    number: typeof post.number === "string" ? Number(post.number) : post.number,
    title: typeof post.title === "string" ? post.title : "Untitled",
    createdAt,
    updatedAt: publicationDay(post.updatedAt) || createdAt,
    author: BLOG_AUTHOR,
    labels: publicLabels(post.labels),
    url: typeof post.url === "string" ? post.url : "",
    excerpt,
  };
}

export function postFromIssue(issue) {
  const content = typeof issue.body === "string" ? issue.body : "";
  return {
    ...blogMetadata({
      number: issue.number,
      title: issue.title,
      createdAt: issue.created_at,
      updatedAt: issue.updated_at,
      labels: issue.labels,
      url: issue.html_url,
      content,
    }),
    content,
  };
}
