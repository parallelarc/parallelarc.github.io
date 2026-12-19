/**
 * GitHub API 和博客相关的 TypeScript 类型定义
 */

// 博客使用的 GitHub Issue 字段
export interface GitHubIssue {
  number: number;
  title: string;
  body: string | null;
  created_at: string;
  updated_at: string;
  html_url: string;
  labels: (string | { name: string })[];
  pull_request?: {
    url: string;
  };
}

// 博客文章数据结构（应用内部使用）
export interface BlogPost {
  number: number;
  title: string;
  content: string;
  contentUrl?: string;
  searchUrl?: string;
  searchContent?: string;
  createdAt: string;
  updatedAt: string;
  author: string;
  labels: string[];
  url: string;
  excerpt: string;
}

// 分类统计信息
export interface CategoryStats {
  name: string;
  count: number;
  isActive: boolean;
}

// GitHub API 配置
export interface GitHubConfig {
  owner: string;
  repo: string;
  labels?: string[];
  dataSource?: "api" | "static";
  staticUrl?: string;
}
