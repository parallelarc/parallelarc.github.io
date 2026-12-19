function normalizeHeading(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

export function stripDuplicateLeadingTitle(
  markdown: string,
  title: string
): string {
  const match = markdown.match(/^\uFEFF?\s*#\s+([^\n]+)(?:\r?\n|$)/);
  if (!match) return markdown;
  const heading = match[1].replace(/\s+#+\s*$/, "");
  if (normalizeHeading(heading) !== normalizeHeading(title)) return markdown;
  return markdown.slice(match[0].length).replace(/^\s+/, "");
}

export function articleLanguage(title: string, content: string) {
  return /[\u4e00-\u9fff]/.test(`${title} ${content.slice(0, 200)}`)
    ? "zh-CN"
    : "en";
}
