/**
 * Custom Hook: Fetch and manage GitHub Issues blog data
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import type { GitHubConfig } from "../types/github";
import { useBlogStore } from "../stores/blogStore";
import { useBlogData } from "./useBlogData";
import {
  blogLabelName,
  calculateCategoryStats,
  filterBlogPosts,
} from "../utils/github";

export const POSTS_PER_PAGE = 10;

export function useGitHubIssues(config: GitHubConfig, initialCategory = "All") {
  const { posts, loading, error, refresh: refreshPosts } = useBlogData(config);

  // List state
  const [activeCategory, setActiveCategoryState] = useState(() =>
    blogLabelName(initialCategory)
  );
  const [searchQuery, setSearchQueryState] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { loadSearch, searchLoading, searchError } = useBlogStore();
  useEffect(() => {
    if (searchQuery) void loadSearch(config).catch(() => undefined);
  }, [searchQuery, loadSearch, config]);
  const refresh = useCallback(async () => {
    await refreshPosts();
    if (searchQuery) await loadSearch(config).catch(() => undefined);
  }, [refreshPosts, searchQuery, loadSearch, config]);

  // Calculate category stats
  const categoryStats = useMemo(() => calculateCategoryStats(posts), [posts]);

  // Filter posts
  const filteredPosts = useMemo(
    () => filterBlogPosts(posts, activeCategory, searchQuery),
    [posts, activeCategory, searchQuery]
  );

  // Pagination
  const totalPages = useMemo(
    () => Math.ceil(filteredPosts.length / POSTS_PER_PAGE),
    [filteredPosts.length]
  );

  // Operations
  const setActiveCategory = useCallback((category: string) => {
    setActiveCategoryState(blogLabelName(category));
    setCurrentPage(1);
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    setSearchQueryState(query);
    setCurrentPage(1);
  }, []);

  const setCurrentPageSafe = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
      }
    },
    [totalPages]
  );

  // List state summary
  const listState = {
    posts,
    filteredPosts,
    currentPage,
    totalPages,
    searchQuery,
    activeCategory,
  };

  return {
    posts,
    loading: loading || Boolean(searchQuery && searchLoading),
    error: error || (searchQuery ? searchError : null),
    listState,
    categoryStats,
    refresh,
    setActiveCategory,
    setSearchQuery,
    setCurrentPage: setCurrentPageSafe,
  };
}
