import type { BlogPost, GitHubIssue } from "../../types/github";

export const BLOG_AUTHOR: string;
export function publicationDay(value: string): string;
export function publicLabels(labels: unknown): string[];
export function blogMetadata(
  post: BlogPost | Record<string, unknown>
): Omit<BlogPost, "content">;
export function postFromIssue(issue: GitHubIssue): BlogPost;
