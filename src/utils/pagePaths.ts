export const pagePaths = {
  home: "/",
  blogs: "/blogs/",
  projects: "/craft/",
  uses: "/uses/",
} as const;

export const articlePath = (number: number) => `/blogs/${number}/`;
export const markdownPath = (number: number) => `/blogs/${number}.md`;
